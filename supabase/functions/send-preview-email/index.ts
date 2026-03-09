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

    const previewUrl = `${SITE_URL}/course/${COURSE_ID}`;
    const enrollUrl = `${SITE_URL}/enroll`;

    // ─────────────────────────────────────────────────────────
    // EMAIL — Free Preview Access + Course Info + Buy CTA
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
