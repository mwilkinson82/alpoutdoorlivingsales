import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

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
    const authHeader = req.headers.get("authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 401,
      });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;

    // Validate user
    const userClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const token = authHeader.replace("Bearer ", "");
    const { data, error: claimsError } = await userClient.auth.getClaims(token);
    if (claimsError || !data?.claims) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 401,
      });
    }

    const userEmail = data.claims.email as string;
    const allowedEmails = ["wilkinson.marshall@gmail.com"];
    if (!allowedEmails.includes(userEmail || "")) {
      return new Response(JSON.stringify({ error: "Forbidden" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 403,
      });
    }

    const admin = createClient(supabaseUrl, supabaseServiceKey);

    // Get drip emails config
    const { data: dripEmails, error: dripErr } = await admin
      .from("drip_emails")
      .select("*")
      .order("step", { ascending: true });
    if (dripErr) throw dripErr;

    // Get all drip sends
    const { data: dripSends, error: sendsErr } = await admin
      .from("drip_sends")
      .select("*")
      .order("sent_at", { ascending: false });
    if (sendsErr) throw sendsErr;

    // Get all leads
    const { data: leads, error: leadsErr } = await admin
      .from("leads")
      .select("*")
      .order("opted_in_at", { ascending: false })
      .limit(200);
    if (leadsErr) throw leadsErr;

    // Compute stats
    const totalLeads = leads?.length || 0;
    const totalSteps = dripEmails?.length || 0;
    const sentToday = (dripSends || []).filter(
      (s) => s.status === "sent" && new Date(s.sent_at).toDateString() === new Date().toDateString()
    ).length;
    const totalSent = (dripSends || []).filter((s) => s.status === "sent").length;
    const totalFailed = (dripSends || []).filter((s) => s.status === "failed").length;

    // Count leads who completed all steps
    const completedLeads = (leads || []).filter((lead) => {
      const leadSends = (dripSends || []).filter(
        (s) => s.lead_id === lead.id && s.status === "sent"
      );
      return leadSends.length >= totalSteps && totalSteps > 0;
    }).length;

    // Per-step stats
    const stepStats = (dripEmails || []).map((de) => {
      const sends = (dripSends || []).filter((s) => s.drip_email_id === de.id);
      return {
        ...de,
        sent_count: sends.filter((s) => s.status === "sent").length,
        failed_count: sends.filter((s) => s.status === "failed").length,
      };
    });

    // Per-lead progress
    const leadProgress = (leads || []).map((lead) => {
      const leadSends = (dripSends || []).filter((s) => s.lead_id === lead.id);
      const sentSteps = leadSends.filter((s) => s.status === "sent").length;
      const lastSend = leadSends.find((s) => s.status === "sent");
      return {
        id: lead.id,
        name: lead.name,
        email: lead.email,
        opted_in_at: lead.opted_in_at,
        steps_completed: sentSteps,
        total_steps: totalSteps,
        last_sent_at: lastSend?.sent_at || null,
        last_step: lastSend?.step || 0,
        has_failed: leadSends.some((s) => s.status === "failed"),
      };
    });

    return new Response(
      JSON.stringify({
        stats: {
          total_leads: totalLeads,
          sent_today: sentToday,
          total_sent: totalSent,
          total_failed: totalFailed,
          completed_leads: completedLeads,
          completion_rate: totalLeads > 0 ? Math.round((completedLeads / totalLeads) * 100) : 0,
        },
        step_stats: stepStats,
        lead_progress: leadProgress,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error: any) {
    console.error("list-drip-status error:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});
