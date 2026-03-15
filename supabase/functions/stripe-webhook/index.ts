import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "npm:@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const log = (step: string, details?: any) => {
  const d = details ? ` — ${JSON.stringify(details)}` : "";
  console.log(`[STRIPE-WEBHOOK] ${step}${d}`);
};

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

    const courseId = session.metadata?.course_id;

    // CRITICAL: Only process checkouts that originated from THIS site
    // (our create-checkout function always sets course_id in metadata)
    if (!courseId) {
      log("No course_id in metadata — not from this site, ignoring", { session_id: session.id });
      return new Response(JSON.stringify({ received: true, skipped: "no_course_id" }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const customerEmail = session.customer_details?.email;
    const paymentIntentId = typeof session.payment_intent === "string"
      ? session.payment_intent
      : session.payment_intent?.id;

    const hasProposalKit = session.metadata?.include_proposal_kit === "true";
    const isLiveQA = session.metadata?.is_live_qa_upsell === "true" || session.metadata?.include_live_qa === "true";

    log("Session details", { courseId, customerEmail, hasProposalKit, isLiveQA, paymentIntentId });

    if (!customerEmail) {
      log("No customer email found — skipping");
      return new Response(JSON.stringify({ received: true, skipped: "no_email" }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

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

    if (matchedUser && courseId) {
      log("Matched existing user", { userId: matchedUser.id });

      // Check for existing purchase
      const { data: existing } = await adminClient
        .from("user_purchases")
        .select("id, has_proposal_kit")
        .eq("user_id", matchedUser.id)
        .eq("course_id", courseId)
        .maybeSingle();

      if (!existing) {
        log("Recording purchase via webhook");
        await adminClient.from("user_purchases").insert({
          user_id: matchedUser.id,
          course_id: courseId,
          stripe_payment_id: paymentIntentId || null,
          has_proposal_kit: hasProposalKit,
        });
      } else if (hasProposalKit && !existing.has_proposal_kit) {
        log("Updating existing purchase with proposal kit");
        await adminClient.from("user_purchases")
          .update({ has_proposal_kit: true })
          .eq("id", existing.id);
      }
    } else if (!matchedUser && courseId) {
      const purchasedAt = session.created
        ? new Date(session.created * 1000).toISOString()
        : new Date().toISOString();

      log("No account found, storing pending purchase", { normalizedEmail, courseId });

      await adminClient.from("pending_purchases").upsert(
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
    }

    // Build line items for receipt
    const lineItems: { description: string; amount: number }[] = [];

    if (!session.metadata?.is_live_qa_upsell || session.metadata?.is_live_qa_upsell !== "true") {
      lineItems.push({ description: "Deal Making Dominance Course — Lifetime Access", amount: 29700 });
    }
    if (hasProposalKit) {
      lineItems.push({ description: "ALP Proposal Template Kit (38+ pages)", amount: 4700 });
    }
    if (isLiveQA) {
      lineItems.push({ description: "Live Q&A Group Call with Marshall — April 18th", amount: 19700 });
    }

    const totalCents = session.amount_total || lineItems.reduce((sum, i) => sum + i.amount, 0);
    const paymentDate = new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });

    const isUpsellOnly = session.metadata?.is_live_qa_upsell === "true";

    // Send purchase emails
    const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";

    log("Triggering purchase emails", {
      email: customerEmail,
      welcome: !isUpsellOnly,
      proposalKit: hasProposalKit,
      liveQA: isLiveQA,
      receipt: true,
      hasAccount,
    });

    try {
      const emailRes = await fetch(`${supabaseUrl}/functions/v1/send-purchase-emails`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")}`,
        },
        body: JSON.stringify({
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
        }),
      });
      const emailBody = await emailRes.text();
      log("Email function response", { status: emailRes.status, body: emailBody });
    } catch (emailErr) {
      log("Email function FAILED", { error: String(emailErr) });
    }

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
