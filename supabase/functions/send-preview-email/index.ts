import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const COURSE_ID = "a1b2c3d4-e5f6-7890-abcd-ef1234567890";
const SITE_URL = "https://alpoutdoorlivingsales.lovable.app";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { name, email } = await req.json();

    if (!email) {
      return new Response(JSON.stringify({ error: "email is required" }), {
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

    const previewUrl = `${SITE_URL}/course/${COURSE_ID}`;
    const enrollUrl = `${SITE_URL}/enroll`;
    const pdfUrl = `${supabaseUrl}/storage/v1/object/public/course-resources/ALP_15_Sales_Questions_v2.pdf`;

    // ─────────────────────────────────────────────────────────
    // EMAIL A — Free Preview Access + 15 Questions PDF + Course Info + Buy CTA
    // ─────────────────────────────────────────────────────────
    const emailHtml = `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; color: #1a1a1a;">
        <h2 style="margin-bottom: 4px;">Hey ${name || "there"},</h2>
        <p style="font-size: 16px; line-height: 1.6;">Your free preview of <strong>Module 1 — The Professional Sales Baseline</strong> is ready.</p>
        
        <p style="margin: 24px 0;">
          <a href="${previewUrl}" style="display: inline-block; padding: 14px 28px; background: #d4982a; color: #fff; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 16px;">Watch Your Free Preview →</a>
        </p>

        <p style="font-size: 14px; color: #666; line-height: 1.5;">
          If you had any trouble viewing the preview, <a href="${previewUrl}" style="color: #d4982a; text-decoration: underline;">click here</a> to go directly to the lesson.
        </p>

        <hr style="border: none; border-top: 1px solid #e5e5e5; margin: 28px 0;" />

        <h3 style="margin-bottom: 8px;">Bonus: 15 High-Ticket Sales Questions</h3>
        <p style="font-size: 15px; line-height: 1.6; color: #333;">
          While you're here — download the <strong>15 High-Ticket Sales Questions</strong> guide. These are the discovery questions used to close $100K+ outdoor living projects without competing on price.
        </p>
        <p style="margin: 16px 0;">
          <a href="${pdfUrl}" style="display: inline-block; padding: 10px 20px; background: #333; color: #fff; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 14px;">Download the 15 Questions (PDF)</a>
        </p>

        <hr style="border: none; border-top: 1px solid #e5e5e5; margin: 28px 0;" />

        <h3 style="margin-bottom: 8px;">What's in the Full 8-Module Course</h3>
        <p style="font-size: 15px; line-height: 1.6; color: #333;">
          You just previewed Module 1. The full <strong>ALP Outdoor Living Sales</strong> course covers the complete system behind <strong>$2.5B+ in closed projects</strong>:
        </p>
        <ul style="font-size: 15px; line-height: 1.8; color: #333; padding-left: 20px;">
          <li>How to control the sales conversation from the first call</li>
          <li>The discovery process that makes homeowners sell themselves on the premium option</li>
          <li>How to present pricing so you never compete on cost</li>
          <li>The closing framework that eliminates "let me think about it"</li>
          <li>Real scripts, field sheets, and proposal templates you can use immediately</li>
        </ul>

        <p style="font-size: 16px; font-weight: bold; margin-top: 20px; color: #1a1a1a;">
          Ready to unlock the full system?
        </p>

        <p style="margin: 20px 0 32px;">
          <a href="${enrollUrl}" style="display: inline-block; padding: 14px 28px; background: #d4982a; color: #fff; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 16px;">Get the Full Course — $297</a>
        </p>

        <p style="font-size: 13px; color: #999; line-height: 1.5;">
          — Marshall Wilkinson<br/>
          Founder, ALP Outdoor Living Sales
        </p>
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
        subject: "Your Free Preview Is Ready — Watch Now",
        html: emailHtml,
      }),
    });
    const deliveryBody = await deliveryRes.text();
    console.log("Preview email response:", deliveryRes.status, deliveryBody);

    // Update lead record with delivery status
    if (deliveryRes.status === 200) {
      try {
        const parsed = JSON.parse(deliveryBody);
        await admin
          .from("leads")
          .update({
            email_delivered: true,
            delivered_at: new Date().toISOString(),
            resend_id: parsed.id || null,
          })
          .eq("email", email)
          .eq("source", "free-preview");
        console.log(`Lead delivery status updated for ${email}`);
      } catch (updateErr) {
        console.error("Failed to update lead delivery status:", updateErr);
      }
    }

    // ─────────────────────────────────────────────────────────
    // DRIP — Send Step 1 immediately (same as send-lead-email)
    // ─────────────────────────────────────────────────────────
    await new Promise((r) => setTimeout(r, 800));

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

      // Record drip_sends for step 1
      let dripResendId: string | null = null;
      try {
        if (dripRes.status === 200) {
          const parsed = JSON.parse(dripBody);
          dripResendId = parsed.id || null;
        }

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
          console.log(`Drip step 1 recorded for ${email} at preview opt-in`);
        }
      } catch (dripErr) {
        console.error("Drip step 1 recording error:", dripErr);
      }
    } else {
      console.log("No active step 1 drip email configured — skipping");
    }

    // ─────────────────────────────────────────────────────────
    // NOTIFICATION — Alert Marshall
    // ─────────────────────────────────────────────────────────
    await new Promise((r) => setTimeout(r, 800));

    const notifyRes = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${resendApiKey}`,
      },
      body: JSON.stringify({
        from: "ALP Sales <info@alpsalestraining.com>",
        to: ["wilkinson.marshall@gmail.com"],
        subject: `🔔 New Lead: ${name || "Unknown"} — free-preview`,
        html: `
          <div style="font-family:sans-serif;max-width:500px;margin:0 auto;">
            <h3 style="color:#111;">🔔 New Free Preview Opt-In</h3>
            <table style="width:100%;border-collapse:collapse;">
              <tr><td style="padding:6px 0;color:#666;width:80px;"><strong>Name:</strong></td><td style="padding:6px 0;">${name || "—"}</td></tr>
              <tr><td style="padding:6px 0;color:#666;"><strong>Email:</strong></td><td style="padding:6px 0;"><a href="mailto:${email}">${email}</a></td></tr>
              <tr><td style="padding:6px 0;color:#666;"><strong>Source:</strong></td><td style="padding:6px 0;">free-preview</td></tr>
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
    console.error("send-preview-email error:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});
