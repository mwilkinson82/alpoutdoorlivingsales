import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "npm:@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { session_id } = await req.json();
    if (!session_id) throw new Error("Missing session_id");

    const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY") || "", {
      apiVersion: "2025-08-27.basil",
    });

    const session = await stripe.checkout.sessions.retrieve(session_id);

    if (session.payment_status !== "paid") {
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

    // If the request includes an auth token, record the purchase now
    const authHeader = req.headers.get("Authorization");
    if (authHeader) {
      const supabase = createClient(
        Deno.env.get("SUPABASE_URL") ?? "",
        Deno.env.get("SUPABASE_ANON_KEY") ?? ""
      );

      const token = authHeader.replace("Bearer ", "");
      const { data: { user } } = await supabase.auth.getUser(token);

      if (user && courseId) {
        // Use service role to insert purchase (RLS might block anon)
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

        const hasProposalKit = session.metadata?.include_proposal_kit === "true";
        const isLiveQA = session.metadata?.is_live_qa_upsell === "true" || session.metadata?.include_live_qa === "true";
        let isNewPurchase = false;

        if (!existing) {
          await adminClient.from("user_purchases").insert({
            user_id: user.id,
            course_id: courseId,
            stripe_payment_id: paymentIntentId || null,
            has_proposal_kit: hasProposalKit,
          });
          isNewPurchase = true;
        } else if (hasProposalKit && !existing.has_proposal_kit) {
          await adminClient.from("user_purchases")
            .update({ has_proposal_kit: true })
            .eq("id", existing.id);
        }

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

        // Send purchase emails
        const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
        const shouldSendWelcome = isNewPurchase;
        const shouldSendProposalKit = hasProposalKit && (isNewPurchase || !existing?.has_proposal_kit);
        const shouldSendLiveQA = isLiveQA;

        try {
          await fetch(`${supabaseUrl}/functions/v1/send-purchase-emails`, {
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
        } catch (emailErr) {
          console.error("Failed to send purchase emails:", emailErr);
        }
      }
    } else {
      // Guest checkout — send welcome + receipt immediately
      const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
      const hasProposalKit = session.metadata?.include_proposal_kit === "true";
      const isLiveQA = session.metadata?.is_live_qa_upsell === "true" || session.metadata?.include_live_qa === "true";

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

      try {
        await fetch(`${supabaseUrl}/functions/v1/send-purchase-emails`, {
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
            has_account: false,
            line_items: lineItems,
            total_cents: totalCents,
            payment_date: paymentDate,
          }),
        });
      } catch (emailErr) {
        console.error("Failed to send guest purchase emails:", emailErr);
      }
    }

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
    console.error("Verify session error:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 500 }
    );
  }
});
