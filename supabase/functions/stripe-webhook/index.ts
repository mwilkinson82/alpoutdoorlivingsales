import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "npm:@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

// This Stripe account is shared with other apps — only process sessions that belong to THIS site.
const SITE_COURSE_ID = "a1b2c3d4-e5f6-7890-abcd-ef1234567890";
const SITE_SOURCE = "alpsalestraining";
const COURSE_PRICE_ID = "price_1T6hXuJdDAUSVXbNLtKvX2Nb";
const PROPOSAL_KIT_PRICE_ID = "price_1T82iqJdDAUSVXbNJiIeRTIR";
const LIVE_QA_PRICE_ID = "price_1T82kPJdDAUSVXbNwo96WYVT";
const ALLOWED_PRICE_IDS = new Set<string>([COURSE_PRICE_ID, PROPOSAL_KIT_PRICE_ID, LIVE_QA_PRICE_ID]);

const log = (step: string, details?: any) => {
  const d = details ? ` — ${JSON.stringify(details)}` : "";
  console.log(`[STRIPE-WEBHOOK] ${step}${d}`);
};

const jsonResponse = (payload: Record<string, unknown>, status = 200) =>
  new Response(JSON.stringify(payload), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

interface ReceiptLine {
  description: string;
  amount: number;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY") || "", {
      apiVersion: "2025-08-27.basil",
    });

    const body = await req.text();
    const signature = req.headers.get("stripe-signature");

    if (!signature) {
      log("Missing stripe-signature header");
      return new Response(JSON.stringify({ error: "Missing signature" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const webhookSecret = Deno.env.get("STRIPE_WEBHOOK_SECRET");
    if (!webhookSecret) {
      log("STRIPE_WEBHOOK_SECRET not configured");
      return new Response(JSON.stringify({ error: "Webhook secret not configured" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Verify the webhook signature
    let event: Stripe.Event;
    try {
      event = await stripe.webhooks.constructEventAsync(body, signature, webhookSecret);
    } catch (err: any) {
      log("Signature verification failed", { error: err.message });
      return new Response(JSON.stringify({ error: "Invalid signature" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    log("Event received", { type: event.type, id: event.id });

    // Only handle checkout.session.completed
    if (event.type !== "checkout.session.completed") {
      log("Ignoring event type", { type: event.type });
      return new Response(JSON.stringify({ received: true }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const session = event.data.object as Stripe.Checkout.Session;

    // Accept both "paid" and "no_payment_required" (100% coupon)
    if (session.payment_status !== "paid" && session.payment_status !== "no_payment_required") {
      log("Payment not completed", { payment_status: session.payment_status });
      return new Response(JSON.stringify({ received: true, skipped: "not_paid" }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // ---- Ownership check: BEFORE any DB access or email ----
    let stripeLines: Stripe.LineItem[] | null = null;
    try {
      const res = await stripe.checkout.sessions.listLineItems(session.id, { limit: 100 });
      stripeLines = res.data;
    } catch (lineErr: any) {
      log("Could not fetch line items — treating as unknown", { session_id: session.id, error: lineErr?.message });
      stripeLines = null;
    }

    const linePriceIds: string[] = (stripeLines ?? [])
      .map((l) => l.price?.id)
      .filter((id): id is string => typeof id === "string");

    const metaSource = session.metadata?.source;
    const metaCourseId = session.metadata?.course_id;
    const sourceMatches = metaSource === SITE_SOURCE;
    const courseMatches = metaCourseId === SITE_COURSE_ID;
    const priceMatches = linePriceIds.some((id) => ALLOWED_PRICE_IDS.has(id));
    const foreignCourseId = !!metaCourseId && !courseMatches && !sourceMatches;

    const isOurs = !foreignCourseId && (sourceMatches || courseMatches || priceMatches);

    if (!isOurs) {
      log("Session does not belong to this site — skipping (no DB, no emails)", {
        session_id: session.id,
        metaSource: metaSource ?? null,
        metaCourseId: metaCourseId ?? null,
        linePriceIds,
        lineItemsFetched: stripeLines !== null,
      });
      return jsonResponse({ received: true, skipped: "not_this_site" }, 200);
    }

    // Never trust other metadata course ids downstream
    const courseId = SITE_COURSE_ID;

    const customerEmail = session.customer_details?.email;
    const paymentIntentId = typeof session.payment_intent === "string"
      ? session.payment_intent
      : session.payment_intent?.id;

    const hasProposalKit =
      session.metadata?.include_proposal_kit === "true" || linePriceIds.includes(PROPOSAL_KIT_PRICE_ID);
    const isLiveQA =
      session.metadata?.is_live_qa_upsell === "true" ||
      session.metadata?.include_live_qa === "true" ||
      linePriceIds.includes(LIVE_QA_PRICE_ID);
    const isUpsellOnly = session.metadata?.is_live_qa_upsell === "true";

    log("Session details", { courseId, customerEmail, hasProposalKit, isLiveQA, isUpsellOnly, paymentIntentId, session_id: session.id });

    if (!customerEmail) {
      log("No customer email found — skipping");
      return new Response(JSON.stringify({ received: true, skipped: "no_email" }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // ---- Receipt line items from real Stripe amounts ----
    const totalCents = typeof session.amount_total === "number" ? session.amount_total : 0;
    const lineItems: ReceiptLine[] = [];

    if (stripeLines !== null) {
      for (const line of stripeLines) {
        const product = line.price?.product;
        const productName = product && typeof product === "object" && "name" in product
          ? (product as Stripe.Product).name
          : undefined;
        const description = line.description || line.price?.nickname || productName || "ALP Outdoor Living Sales item";
        lineItems.push({ description, amount: line.amount_subtotal ?? 0 });
      }
      const discount = session.total_details?.amount_discount ?? 0;
      if (discount > 0) {
        lineItems.push({ description: "Discount", amount: -discount });
      }
      const tax = session.total_details?.amount_tax ?? 0;
      if (tax > 0) {
        lineItems.push({ description: "Tax", amount: tax });
      }
    } else {
      lineItems.push({ description: "ALP Outdoor Living Sales order", amount: totalCents });
    }

    const paymentDate = new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
    const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";

    const callEmailFunction = async (payload: Record<string, unknown>) => {
      try {
        const emailRes = await fetch(`${supabaseUrl}/functions/v1/send-purchase-emails`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")}`,
          },
          body: JSON.stringify(payload),
        });
        const emailBody = await emailRes.text();
        log("Email function response", { status: emailRes.status, body: emailBody });
      } catch (emailErr) {
        log("Email function FAILED", { error: String(emailErr) });
      }
    };

    // Check if this payment was already processed (idempotency)
    const adminClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    const normalizedEmail = customerEmail.toLowerCase();

    if (paymentIntentId) {
      const [{ data: existingPurchase }, { data: existingPending }] = await Promise.all([
        adminClient
          .from("user_purchases")
          .select("id")
          .eq("stripe_payment_id", paymentIntentId)
          .maybeSingle(),
        adminClient
          .from("pending_purchases")
          .select("id")
          .eq("stripe_payment_id", paymentIntentId)
          .maybeSingle(),
      ]);

      if (existingPurchase || existingPending) {
        log("Payment already processed", {
          paymentIntentId,
          hasUserPurchase: !!existingPurchase,
          hasPendingPurchase: !!existingPending,
        });
        return new Response(JSON.stringify({ received: true, skipped: "already_processed" }), {
          status: 200,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
    }

    // Match existing account by email without pagination issues
    const { data: matchedUser, error: matchedUserError } = await adminClient
      .schema("auth")
      .from("users")
      .select("id, email")
      .eq("email", normalizedEmail)
      .maybeSingle();

    if (matchedUserError) {
      log("Auth lookup error", { message: matchedUserError.message });
    }

    const hasAccount = !!matchedUser;
    let dbOk = true;
    let dbErrorMessage = "";

    if (matchedUser) {
      log("Matched existing user", { userId: matchedUser.id });

      // Check for existing purchase
      const { data: existing, error: existingError } = await adminClient
        .from("user_purchases")
        .select("id, has_proposal_kit")
        .eq("user_id", matchedUser.id)
        .eq("course_id", courseId)
        .maybeSingle();

      if (existingError) {
        log("Existing purchase lookup error", { message: existingError.message });
      }

      if (!existing) {
        log("Recording purchase via webhook");
        const { error: insertError } = await adminClient.from("user_purchases").insert({
          user_id: matchedUser.id,
          course_id: courseId,
          stripe_payment_id: paymentIntentId || null,
          has_proposal_kit: hasProposalKit,
        });
        if (insertError) {
          dbOk = false;
          dbErrorMessage = `user_purchases insert failed: ${insertError.message}`;
        }
      } else if (hasProposalKit && !existing.has_proposal_kit) {
        log("Updating existing purchase with proposal kit");
        const { error: updateError } = await adminClient.from("user_purchases")
          .update({ has_proposal_kit: true })
          .eq("id", existing.id);
        if (updateError) {
          dbOk = false;
          dbErrorMessage = `user_purchases update failed: ${updateError.message}`;
        }
      }
    } else {
      const purchasedAt = session.created
        ? new Date(session.created * 1000).toISOString()
        : new Date().toISOString();

      log("No account found, storing pending purchase", { normalizedEmail, courseId });

      const { error: pendingError } = await adminClient.from("pending_purchases").upsert(
        {
          email: normalizedEmail,
          course_id: courseId,
          stripe_payment_id: paymentIntentId || null,
          checkout_session_id: session.id,
          has_proposal_kit: hasProposalKit,
          has_live_qa: isLiveQA,
          source: "stripe_webhook",
          purchased_at: purchasedAt,
        },
        { onConflict: "checkout_session_id" }
      );
      if (pendingError) {
        dbOk = false;
        dbErrorMessage = `pending_purchases upsert failed: ${pendingError.message}`;
      }
    }

    if (!dbOk) {
      if (matchedUserError) {
        dbErrorMessage += ` (auth lookup error: ${matchedUserError.message})`;
      }
      log("PURCHASE DB WRITE FAILED — sending admin alert only, no customer emails", {
        error: dbErrorMessage,
        email: customerEmail,
        paymentIntentId,
        session_id: session.id,
      });

      await callEmailFunction({
        email: customerEmail,
        name: session.customer_details?.name || "",
        send_welcome: false,
        send_proposal_kit: false,
        send_live_qa: false,
        send_receipt: false,
        has_account: hasAccount,
        line_items: lineItems,
        total_cents: totalCents,
        payment_date: paymentDate,
        stripe_payment_intent_id: paymentIntentId || null,
        checkout_session_id: session.id,
        db_error: dbErrorMessage,
      });

      // 500 so Stripe retries; idempotency check on stripe_payment_id keeps retries safe
      return jsonResponse({ error: "Purchase DB write failed", details: dbErrorMessage }, 500);
    }

    // Send purchase emails
    log("Triggering purchase emails", {
      email: customerEmail,
      welcome: !isUpsellOnly,
      proposalKit: hasProposalKit,
      liveQA: isLiveQA,
      receipt: true,
      hasAccount,
    });

    await callEmailFunction({
      email: customerEmail,
      name: session.customer_details?.name || "",
      send_welcome: !isUpsellOnly,
      send_proposal_kit: hasProposalKit,
      send_live_qa: isLiveQA,
      send_receipt: true,
      has_account: hasAccount,
      line_items: lineItems,
      total_cents: totalCents,
      payment_date: paymentDate,
      stripe_payment_intent_id: paymentIntentId || null,
      checkout_session_id: session.id,
    });

    // Mark lead as converted if they exist
    try {
      await adminClient
        .from("leads")
        .update({ converted: true })
        .eq("email", customerEmail.toLowerCase());
      log("Lead marked as converted");
    } catch {
      // Not a lead, that's fine
    }

    log("Webhook processing complete");
    return new Response(JSON.stringify({ received: true, processed: true }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error: any) {
    log("FATAL ERROR", { message: error.message, stack: error.stack });
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
