import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const resendApiKey = Deno.env.get("RESEND_API_KEY");

    if (!resendApiKey) {
      console.error("RESEND_API_KEY not configured");
      return new Response(JSON.stringify({ error: "Email service not configured" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 500,
      });
    }

    const admin = createClient(supabaseUrl, supabaseServiceKey);

    // Get all active drip emails ordered by step
    const { data: dripEmails, error: dripErr } = await admin
      .from("drip_emails")
      .select("*")
      .eq("is_active", true)
      .order("step", { ascending: true });

    if (dripErr) throw dripErr;
    if (!dripEmails || dripEmails.length === 0) {
      console.log("No active drip emails configured");
      return new Response(JSON.stringify({ processed: 0 }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Get all active (non-unsubscribed) leads
    const { data: allLeads, error: leadsErr } = await admin
      .from("leads")
      .select("*")
      .eq("unsubscribed", false);

    if (leadsErr) throw leadsErr;
    if (!allLeads || allLeads.length === 0) {
      console.log("No active leads");
      return new Response(JSON.stringify({ processed: 0 }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Get all existing drip_sends to know what's already been sent
    const { data: allSends, error: sendsErr } = await admin
      .from("drip_sends")
      .select("lead_id, step, status");

    if (sendsErr) throw sendsErr;

    // Build a set of "lead_id:step" for sent emails (only count successful sends)
    const sentSet = new Set<string>();
    for (const s of (allSends || [])) {
      if (s.status === "sent") {
        sentSet.add(`${s.lead_id}:${s.step}`);
      }
    }

    let totalSent = 0;
    const MAX_SENDS = 50;
    const now = Date.now();

    // Deduplicate leads by email — only process the first (oldest) entry per email
    const seenEmails = new Set<string>();
    const uniqueLeads = allLeads.filter((lead) => {
      const key = lead.email.toLowerCase();
      if (seenEmails.has(key)) return false;
      seenEmails.add(key);
      return true;
    });

    // For each lead, find their NEXT unsent step and send only that one
    for (const lead of uniqueLeads) {
      if (totalSent >= MAX_SENDS) break;

      const optedInAt = new Date(lead.opted_in_at).getTime();

      // Find the next step this lead hasn't received yet
      for (const drip of dripEmails) {
        // Skip if already sent
        if (sentSet.has(`${lead.id}:${drip.step}`)) continue;

        // Check if enough time has passed (delay_days from opt-in)
        const eligibleAt = optedInAt + drip.delay_days * 86400000;
        if (now < eligibleAt) {
          // Not eligible yet — and since steps are ordered, no later step will be eligible either
          break;
        }

        // This is the next unsent, eligible step — send it
        const result = await sendDripEmail(resendApiKey, lead, drip);

        await admin.from("drip_sends").insert({
          lead_id: lead.id,
          drip_email_id: drip.id,
          step: drip.step,
          resend_id: result.resendId,
          status: result.success ? "sent" : "failed",
          error_message: result.error || null,
        });

        if (result.success) {
          totalSent++;
          console.log(`Step ${drip.step} → ${lead.email} ✓`);
        } else {
          console.error(`Step ${drip.step} → ${lead.email} FAILED: ${result.error}`);
        }

        // Only ONE step per lead per run — break out of the drip loop
        await sleep(600); // throttle for Resend rate limit
        break;
      }
    }

    console.log(`Drip processing complete. Sent ${totalSent} emails.`);
    return new Response(JSON.stringify({ processed: totalSent }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error: any) {
    console.error("process-drip error:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});

async function sendDripEmail(
  resendApiKey: string,
  lead: { name: string; email: string },
  drip: { subject: string; body_html: string; step: number }
): Promise<{ success: boolean; resendId?: string; error?: string }> {
  try {
    const html = drip.body_html
      .replace(/\{\{name\}\}/g, lead.name || "there")
      .replace(/\{\{email\}\}/g, lead.email);

    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${resendApiKey}`,
      },
      body: JSON.stringify({
        from: "ALP Sales <info@alpsalestraining.com>",
        reply_to: "marshall@marshallwilkinson.com",
        to: [lead.email],
        subject: drip.subject,
        html,
      }),
    });

    const body = await res.text();

    if (res.status === 200) {
      const parsed = JSON.parse(body);
      return { success: true, resendId: parsed.id };
    } else {
      return { success: false, error: `Resend ${res.status}: ${body}` };
    }
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}
