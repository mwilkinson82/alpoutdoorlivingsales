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

    // Get all active drip emails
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

    let totalSent = 0;
    const MAX_SENDS = 50;

    for (const drip of dripEmails) {
      if (totalSent >= MAX_SENDS) break;

      // Find leads who are due for this step but haven't received it yet
      // Due = opted_in_at + delay_days <= now()
      const { data: dueLeads, error: leadsErr } = await admin.rpc("get_due_drip_leads", {
        p_drip_email_id: drip.id,
        p_delay_days: drip.delay_days,
        p_limit: MAX_SENDS - totalSent,
      });

      // If the RPC doesn't exist yet, fall back to raw query approach
      if (leadsErr) {
        console.log(`Falling back to direct query for step ${drip.step}`);
        
        const { data: leads, error: fallbackErr } = await admin
          .from("leads")
          .select("*")
          .eq("unsubscribed", false)
          .lte("opted_in_at", new Date(Date.now() - drip.delay_days * 86400000).toISOString())
          .limit(MAX_SENDS - totalSent);

        if (fallbackErr) {
          console.error(`Error fetching leads for step ${drip.step}:`, fallbackErr);
          continue;
        }

        if (!leads || leads.length === 0) continue;

        for (const lead of leads) {
          if (totalSent >= MAX_SENDS) break;

          // Check if already sent
          const { data: existing } = await admin
            .from("drip_sends")
            .select("id")
            .eq("lead_id", lead.id)
            .eq("drip_email_id", drip.id)
            .maybeSingle();

          if (existing) continue;

          // Send email
          const result = await sendDripEmail(resendApiKey, lead, drip);
          
          // Log the send
          await admin.from("drip_sends").insert({
            lead_id: lead.id,
            drip_email_id: drip.id,
            step: drip.step,
            resend_id: result.resendId,
            status: result.success ? "sent" : "failed",
            error_message: result.error || null,
          });

          if (result.success) totalSent++;
          await sleep(600); // throttle to stay under Resend 2 req/s
        }
        continue;
      }

      if (!dueLeads || dueLeads.length === 0) continue;

      for (const lead of dueLeads) {
        if (totalSent >= MAX_SENDS) break;

        const result = await sendDripEmail(resendApiKey, lead, drip);

        await admin.from("drip_sends").insert({
          lead_id: lead.id,
          drip_email_id: drip.id,
          step: drip.step,
          resend_id: result.resendId,
          status: result.success ? "sent" : "failed",
          error_message: result.error || null,
        });

        if (result.success) totalSent++;
        await sleep(600); // throttle to stay under Resend 2 req/s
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

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function sendDripEmail(
  resendApiKey: string,
  lead: { name: string; email: string },
  drip: { subject: string; body_html: string; step: number }
): Promise<{ success: boolean; resendId?: string; error?: string }> {
  try {
    // Replace template variables in body_html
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
    console.log(`Drip step ${drip.step} to ${lead.email}: ${res.status}`);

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
