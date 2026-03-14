import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "npm:@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const log = (step: string, details?: any) => {
  const d = details ? ` — ${JSON.stringify(details)}` : "";
  console.log(`[VERIFY-SESSION] ${step}${d}`);
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { session_id } = await req.json();
    if (!session_id) throw new Error("Missing session_id");
    log("Starting", { session_id });

    const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY") || "", {
      apiVersion: "2025-08-27.basil",
    });

    const session = await stripe.checkout.sessions.retrieve(session_id);
    log("Stripe session retrieved", { payment_status: session.payment_status, amount_total: session.amount_total });

    // Accept both "paid" and "no_payment_required" (100% coupon)
    if (session.payment_status !== "paid" && session.payment_status !== "no_payment_required") {
      log("Payment not completed", { payment_status: session.payment_status });
      return new Response(
        JSON.stringify({ error: "Payment not completed" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const courseId = session.metadata?.course_id;
    const customerEmail = session.customer_details?.email;
    const paymentIntentId = typeof session.payment_intent === "string"
      ? session.payment_intent
      : session.payment_intent?.id;

    const hasProposalKit = session.metadata?.include_proposal_kit === "true";
    const isLiveQA = session.metadata?.is_live_qa_upsell === "true" || session.metadata?.include_live_qa === "true";

    log("Session details", { courseId, customerEmail, hasProposalKit, isLiveQA });

    // Build line items for receipt
    const lineItems: { description: string; amount: number }[] = [
      { description: "Deal Making Dominance Course — Lifetime Access", amount: 29700 },
    ];
    if (hasProposalKit) {
      lineItems.push({ description: "ALP Proposal Template Kit (38+ pages)", amount: 4700 });
    }
    if (isLiveQA) {
      lineItems.push({ description: "Live Q&A Group Call with Marshall — April 18th", amount: 19700 });
    }
    const totalCents = session.amount_total || lineItems.reduce((sum, i) => sum + i.amount, 0);
    const paymentDate = new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });

    // If the request includes an auth token, record the purchase now
    const authHeader = req.headers.get("Authorization");
    if (authHeader) {
      log("Authenticated request — recording purchase");
      const supabase = createClient(
        Deno.env.get("SUPABASE_URL") ?? "",
        Deno.env.get("SUPABASE_ANON_KEY") ?? ""
      );

      const token = authHeader.replace("Bearer ", "");
      const { data: { user }, error: userError } = await supabase.auth.getUser(token);

      if (userError) {
        log("Auth error", { message: userError.message });
      }

      if (user && courseId) {
        log("User authenticated", { userId: user.id, email: user.email });

        const adminClient = createClient(
          Deno.env.get("SUPABASE_URL") ?? "",
          Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
        );

        // Check if purchase already exists
        const { data: existing } = await adminClient
          .from("user_purchases")
          .select("id, has_proposal_kit")
          .eq("user_id", user.id)
          .eq("course_id", courseId)
          .maybeSingle();

        let isNewPurchase = false;

        if (!existing) {
          log("Recording new purchase");
          await adminClient.from("user_purchases").insert({
            user_id: user.id,
            course_id: courseId,
            stripe_payment_id: paymentIntentId || null,
            has_proposal_kit: hasProposalKit,
          });
          isNewPurchase = true;
        } else if (hasProposalKit && !existing.has_proposal_kit) {
          log("Updating existing purchase with proposal kit");
          await adminClient.from("user_purchases")
            .update({ has_proposal_kit: true })
            .eq("id", existing.id);
        } else {
          log("Purchase already exists, skipping");
        }

        // Send purchase emails
        const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
        const shouldSendWelcome = isNewPurchase;
        const shouldSendProposalKit = hasProposalKit && (isNewPurchase || !existing?.has_proposal_kit);
        const shouldSendLiveQA = isLiveQA;

        log("Sending emails", { welcome: shouldSendWelcome, proposalKit: shouldSendProposalKit, liveQA: shouldSendLiveQA, receipt: isNewPurchase });

        try {
          const emailRes = await fetch(`${supabaseUrl}/functions/v1/send-purchase-emails`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")}`,
            },
            body: JSON.stringify({
              email: customerEmail || user.email,
              name: user.user_metadata?.full_name || "",
              send_welcome: shouldSendWelcome,
              send_proposal_kit: shouldSendProposalKit,
              send_live_qa: shouldSendLiveQA,
              send_receipt: isNewPurchase,
              has_account: true,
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
      } else {
        log("No user or courseId — skipping purchase recording");
      }
    } else {
      // Guest checkout: try immediate email-based linking; otherwise store as pending
      log("Guest checkout — attempting email-based linking");
      const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
      let hasAccount = false;

      if (customerEmail && courseId) {
        const normalizedEmail = customerEmail.toLowerCase();
        const adminClient = createClient(
          Deno.env.get("SUPABASE_URL") ?? "",
          Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
        );

        const { data: matchedUser, error: matchedUserError } = await adminClient
          .schema("auth")
          .from("users")
          .select("id, email")
          .eq("email", normalizedEmail)
          .maybeSingle();

        if (matchedUserError) {
          log("Guest email match lookup failed", { message: matchedUserError.message });
        }

        if (matchedUser) {
          hasAccount = true;
          const { data: existing } = await adminClient
            .from("user_purchases")
            .select("id, has_proposal_kit")
            .eq("user_id", matchedUser.id)
            .eq("course_id", courseId)
            .maybeSingle();

          if (!existing) {
            log("Guest purchase linked to existing account", { userId: matchedUser.id });
            await adminClient.from("user_purchases").insert({
              user_id: matchedUser.id,
              course_id: courseId,
              stripe_payment_id: paymentIntentId || null,
              has_proposal_kit: hasProposalKit,
            });
          } else if (hasProposalKit && !existing.has_proposal_kit) {
            log("Guest purchase upgraded with proposal kit", { purchaseId: existing.id });
            await adminClient.from("user_purchases")
              .update({ has_proposal_kit: true })
              .eq("id", existing.id);
          }
        } else {
          log("No account for guest purchase, storing pending", { normalizedEmail, courseId });
          await adminClient.from("pending_purchases").upsert(
            {
              email: normalizedEmail,
              course_id: courseId,
              stripe_payment_id: paymentIntentId || null,
              checkout_session_id: session_id,
              has_proposal_kit: hasProposalKit,
              has_live_qa: isLiveQA,
              source: "verify_session",
            },
            { onConflict: "checkout_session_id" }
          );
        }
      }

      try {
        const emailRes = await fetch(`${supabaseUrl}/functions/v1/send-purchase-emails`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")}`,
          },
          body: JSON.stringify({
            email: customerEmail,
            name: "",
            send_welcome: true,
            send_receipt: true,
            send_proposal_kit: hasProposalKit,
            send_live_qa: isLiveQA,
            has_account: hasAccount,
            line_items: lineItems,
            total_cents: totalCents,
            payment_date: paymentDate,
          }),
        });
        const emailBody = await emailRes.text();
        log("Guest email function response", { status: emailRes.status, body: emailBody });
      } catch (emailErr) {
        log("Guest email function FAILED", { error: String(emailErr) });
      }
    }

    log("Returning success");
    return new Response(
      JSON.stringify({
        paid: true,
        email: customerEmail,
        course_id: courseId,
        payment_intent_id: paymentIntentId,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 200 }
    );
  } catch (error: any) {
    log("FATAL ERROR", { message: error.message });
    return new Response(
      JSON.stringify({ error: error.message }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 500 }
    );
  }
});
