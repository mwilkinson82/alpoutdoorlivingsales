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
    const { name, email, tag } = await req.json();

    if (!email || !tag) {
      return new Response(JSON.stringify({ error: "email and tag are required" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 400,
      });
    }

    const resendApiKey = Deno.env.get("RESEND_API_KEY");
    if (!resendApiKey) {
      console.error("RESEND_API_KEY not configured");
      return new Response(JSON.stringify({ error: "Email service not configured" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 500,
      });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const admin = createClient(supabaseUrl, supabaseServiceKey);

    // ─────────────────────────────────────────────────────────
    // EMAIL A — Immediate resource delivery (generic template)
    // ─────────────────────────────────────────────────────────
    const pdfUrl = `${supabaseUrl}/storage/v1/object/public/course-resources/ALP_15_Sales_Questions_v2.pdf`;
    const deliverySubject = "Your Free Guide: 15 High-Ticket Sales Questions";
    const deliveryHtml = `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>Hey ${name || "there"},</h2>
        <p>Thanks for downloading the <strong>15 High-Ticket Sales Questions</strong> guide.</p>
        <p>This is the exact discovery framework used to close $100K+ outdoor living projects — without discounting or losing authority.</p>
        <p><a href="${pdfUrl}" style="display: inline-block; padding: 12px 24px; background: #d4982a; color: #fff; text-decoration: none; border-radius: 6px; font-weight: bold;">Download Your Guide</a></p>
        <p style="margin-top: 24px; color: #666;">— Marshall Wilkinson<br/>Founder, ALP Outdoor Living Sales</p>
      </div>
    `;

    const deliveryRes = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${resendApiKey}`,
      },
      body: JSON.stringify({
        from: "ALP Sales <info@alpsalestraining.com>",
        reply_to: "marshall@marshallwilkinson.com",
        to: [email],
        subject: deliverySubject,
        html: deliveryHtml,
      }),
    });
    const deliveryBody = await deliveryRes.text();
    console.log("Resource delivery email response:", deliveryRes.status, deliveryBody);

    let deliveryResendId: string | null = null;

    // Track delivery on leads table
    if (deliveryRes.status === 200) {
      try {
        const parsed = JSON.parse(deliveryBody);
        deliveryResendId = parsed.id || null;
        await admin
          .from("leads")
          .update({
            email_delivered: true,
            resend_id: deliveryResendId,
            delivered_at: new Date().toISOString(),
          })
          .eq("email", email);
      } catch (trackErr) {
        console.error("Delivery tracking error:", trackErr);
      }
    }

    // ─────────────────────────────────────────────────────────
    // EMAIL B — Email 1 from drip campaign (kicks off sequence)
    // ─────────────────────────────────────────────────────────
    const { data: step1Drip } = await admin
      .from("drip_emails")
      .select("*")
      .eq("step", 1)
      .eq("is_active", true)
      .maybeSingle();

    if (step1Drip) {
      const dripHtml = step1Drip.body_html
        .replace(/\{\{name\}\}/g, name || "there")
        .replace(/\{\{email\}\}/g, email);

      const dripRes = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${resendApiKey}`,
        },
        body: JSON.stringify({
          from: "ALP Sales <info@alpsalestraining.com>",
          reply_to: "marshall@marshallwilkinson.com",
          to: [email],
          subject: step1Drip.subject,
          html: dripHtml,
        }),
      });
      const dripBody = await dripRes.text();
      console.log("Drip Email 1 response:", dripRes.status, dripBody);

      // Record drip_sends for step 1 so cron skips it
      let dripResendId: string | null = null;
      try {
        if (dripRes.status === 200) {
          const parsed = JSON.parse(dripBody);
          dripResendId = parsed.id || null;
        }

        // Get the lead ID
        const { data: lead } = await admin
          .from("leads")
          .select("id")
          .eq("email", email)
          .maybeSingle();

        if (lead) {
          await admin.from("drip_sends").insert({
            lead_id: lead.id,
            drip_email_id: step1Drip.id,
            step: 1,
            resend_id: dripResendId,
            status: dripRes.status === 200 ? "sent" : "failed",
            error_message: dripRes.status !== 200 ? dripBody : null,
          });
          console.log(`Drip step 1 recorded for ${email} at opt-in`);
        }
      } catch (dripErr) {
        console.error("Drip step 1 recording error:", dripErr);
      }
    } else {
      console.log("No active step 1 drip email configured — skipping Email B");
    }

    // ─────────────────────────────────────────────────────────
    // NOTIFICATION — Alert Marshall of new opt-in (delayed slightly for Resend rate limit)
    // ─────────────────────────────────────────────────────────
    await new Promise((r) => setTimeout(r, 800)); // Rate limit buffer
    
    const notifyRes = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${resendApiKey}`,
      },
      body: JSON.stringify({
        from: "ALP Sales <info@alpsalestraining.com>",
        to: ["wilkinson.marshall@gmail.com"],
        subject: `🔔 New Lead: ${name || "Unknown"} — ${tag}`,
        html: `
          <div style="font-family:sans-serif;max-width:500px;margin:0 auto;">
            <h3 style="color:#111;">🔔 New Lead Magnet Opt-In</h3>
            <table style="width:100%;border-collapse:collapse;">
              <tr><td style="padding:6px 0;color:#666;width:80px;"><strong>Name:</strong></td><td style="padding:6px 0;">${name || "—"}</td></tr>
              <tr><td style="padding:6px 0;color:#666;"><strong>Email:</strong></td><td style="padding:6px 0;"><a href="mailto:${email}">${email}</a></td></tr>
              <tr><td style="padding:6px 0;color:#666;"><strong>Source:</strong></td><td style="padding:6px 0;">${tag}</td></tr>
              <tr><td style="padding:6px 0;color:#666;"><strong>Time:</strong></td><td style="padding:6px 0;">${new Date().toLocaleString("en-US", { timeZone: "America/New_York" })} ET</td></tr>
            </table>
          </div>
        `,
      }),
    });
    const notifyBody = await notifyRes.text();
    console.log("Notification email response:", notifyRes.status, notifyBody);

    return new Response(JSON.stringify({ success: true }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (error: any) {
    console.error("send-lead-email error:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});
