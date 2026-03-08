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

    // --- Fetch the Step 1 drip email to use as the initial delivery email ---
    const { data: step1Drip } = await admin
      .from("drip_emails")
      .select("*")
      .eq("step", 1)
      .eq("is_active", true)
      .maybeSingle();

    let emailSubject: string;
    let emailHtml: string;

    if (step1Drip) {
      // Use the actual drip Email 1 content — this IS the delivery email
      emailSubject = step1Drip.subject;
      emailHtml = step1Drip.body_html
        .replace(/\{\{name\}\}/g, name || "there")
        .replace(/\{\{email\}\}/g, email);
    } else {
      // Fallback if no step 1 drip configured
      const pdfUrl = `${supabaseUrl}/storage/v1/object/public/course-resources/ALP_15_Sales_Questions_v2.pdf`;
      emailSubject = "Your Free Guide: 15 High-Ticket Sales Questions";
      emailHtml = `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
          <h2>Hey ${name || "there"},</h2>
          <p>Thanks for downloading the <strong>15 High-Ticket Sales Questions</strong> guide.</p>
          <p>This is the exact discovery framework used to close $100K+ outdoor living projects — without discounting or losing authority.</p>
          <p><a href="${pdfUrl}" style="display: inline-block; padding: 12px 24px; background: #d4982a; color: #fff; text-decoration: none; border-radius: 6px; font-weight: bold;">Download Your Guide</a></p>
          <p style="margin-top: 24px; color: #666;">— Marshall Wilkinson<br/>Founder, ALP Outdoor Living Sales</p>
        </div>
      `;
    }

    // --- Send Email 1 to lead ---
    const resendRes = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${resendApiKey}`,
      },
      body: JSON.stringify({
        from: "ALP Sales <info@alpsalestraining.com>",
        reply_to: "marshall@marshallwilkinson.com",
        to: [email],
        subject: emailSubject,
        html: emailHtml,
      }),
    });
    const resendBody = await resendRes.text();
    console.log("Lead email response:", resendRes.status, resendBody);

    let resendId: string | null = null;

    // Track delivery on leads table
    if (resendRes.status === 200) {
      try {
        const parsed = JSON.parse(resendBody);
        resendId = parsed.id || null;
        await admin
          .from("leads")
          .update({
            email_delivered: true,
            resend_id: resendId,
            delivered_at: new Date().toISOString(),
          })
          .eq("email", email);
      } catch (trackErr) {
        console.error("Delivery tracking error:", trackErr);
      }
    }

    // --- Record drip_sends for step 1 so cron skips it ---
    if (step1Drip && resendRes.status === 200) {
      try {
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
            resend_id: resendId,
            status: "sent",
          });
          console.log(`Drip step 1 recorded for ${email} at opt-in`);
        }
      } catch (dripErr) {
        console.error("Drip step 1 recording error:", dripErr);
      }
    }

    // --- Send notification to Marshall ---
    try {
      await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${resendApiKey}`,
        },
        body: JSON.stringify({
          from: "ALP Sales <info@alpsalestraining.com>",
          to: ["wilkinson.marshall@gmail.com"],
          subject: `New Lead: ${name || "Unknown"} opted in — ${tag}`,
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
    } catch (notifyErr) {
      console.error("Notification email error:", notifyErr);
    }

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
