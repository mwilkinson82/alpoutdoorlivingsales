import Stripe from "https://esm.sh/stripe@18.5.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const COURSE_PRICE_ID = "price_1T6hXuJdDAUSVXbNLtKvX2Nb";
const PROPOSAL_KIT_PRICE_ID = "price_1T82iqJdDAUSVXbNJiIeRTIR";
const LIVE_QA_PRICE_ID = "price_1T82kPJdDAUSVXbNwo96WYVT";
// Only these bump prices may be bought on their own via upsell_price_id.
const ALLOWED_UPSELL_PRICE_IDS = new Set<string>([PROPOSAL_KIT_PRICE_ID, LIVE_QA_PRICE_ID]);

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY") || "", {
      apiVersion: "2025-08-27.basil",
    });

    const origin = req.headers.get("origin") || "https://id-preview--beb5063a-40b6-4aa1-8c26-422ed9f7f363.lovable.app";

    let customerEmail: string | undefined;
    let includeProposalKit = false;
    let includeLiveQa = false;
    let upsellPriceId: string | undefined;
    let rawUpsellPriceId: unknown;
    try {
      const body = await req.json();
      customerEmail = body?.email;
      includeProposalKit = body?.include_proposal_kit === true;
      includeLiveQa = body?.include_live_qa === true;
      rawUpsellPriceId = body?.upsell_price_id;
    } catch {
      // No body is fine — guest checkout
    }

    // Reject any upsell price that isn't one of our bump prices — before any Stripe call.
    if (rawUpsellPriceId) {
      if (typeof rawUpsellPriceId !== "string" || !ALLOWED_UPSELL_PRICE_IDS.has(rawUpsellPriceId)) {
        console.warn("Checkout rejected: invalid upsell price", { upsell_price_id: String(rawUpsellPriceId) });
        return new Response(JSON.stringify({ error: "Invalid upsell price" }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 400,
        });
      }
      upsellPriceId = rawUpsellPriceId;
    }

    // Check for existing Stripe customer
    let customerId: string | undefined;
    if (customerEmail) {
      const customers = await stripe.customers.list({ email: customerEmail, limit: 1 });
      if (customers.data.length > 0) {
        customerId = customers.data[0].id;
      }
    }

    // Build line items
    const lineItems: Array<{ price: string; quantity: number }> = [];

    if (upsellPriceId) {
      // Upsell-only checkout (e.g. Live Q&A)
      lineItems.push({ price: upsellPriceId, quantity: 1 });
    } else {
      lineItems.push({ price: COURSE_PRICE_ID, quantity: 1 });
      if (includeProposalKit) {
        lineItems.push({ price: PROPOSAL_KIT_PRICE_ID, quantity: 1 });
      }
      if (includeLiveQa) {
        lineItems.push({ price: LIVE_QA_PRICE_ID, quantity: 1 });
      }
    }

    const isUpsell = !!upsellPriceId;

    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      customer_email: customerId ? undefined : customerEmail,
      line_items: lineItems,
      mode: "payment",
      allow_promotion_codes: true,
      success_url: isUpsell
        ? `${origin}/payment-success?session_id={CHECKOUT_SESSION_ID}&upsell=true`
        : `${origin}/payment-success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/course/a1b2c3d4-e5f6-7890-abcd-ef1234567890`,
      payment_intent_data: {
        metadata: {
          course_id: "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
          source: "alpsalestraining",
        },
      },
      metadata: {
        course_id: "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
        source: "alpsalestraining",
        include_proposal_kit: includeProposalKit ? "true" : "false",
        include_live_qa: includeLiveQa ? "true" : "false",
        is_live_qa_upsell: isUpsell ? "true" : "false",
      },
    });

    return new Response(JSON.stringify({ url: session.url }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (error: any) {
    console.error("Checkout error:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});
