import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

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

    // --- Send PDF via Resend ---
    const resendApiKey = Deno.env.get("RESEND_API_KEY");
    console.log("RESEND_API_KEY present:", !!resendApiKey);
    
    if (resendApiKey) {
      const supabaseUrl = Deno.env.get("SUPABASE_URL") || "";
      const pdfUrl = `${supabaseUrl}/storage/v1/object/public/course-resources/ALP_15_Sales_Questions_v2.pdf`;
      console.log("Sending email to:", email, "PDF URL:", pdfUrl);

      try {
        const resendRes = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${resendApiKey}`,
          },
          body: JSON.stringify({
            from: "ALP Sales <info@alpsalestraining.com>",
            to: [email],
            subject: "Your Free Guide: 15 High-Ticket Sales Questions",
            html: `
              <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
                <h2>Hey ${name || "there"},</h2>
                <p>Thanks for downloading the <strong>15 High-Ticket Sales Questions</strong> guide.</p>
                <p>This is the exact discovery framework used to close $100K+ outdoor living projects — without discounting or losing authority.</p>
                <p><a href="${pdfUrl}" style="display: inline-block; padding: 12px 24px; background: #d4982a; color: #fff; text-decoration: none; border-radius: 6px; font-weight: bold;">Download Your Guide</a></p>
                <p style="margin-top: 24px; color: #666;">— Marshall Wilkinson<br/>Founder, ALP Outdoor Living Sales</p>
              </div>
            `,
          }),
        });
        const resendBody = await resendRes.text();
        console.log("Resend response status:", resendRes.status, "body:", resendBody);

        // Track delivery in leads table
        if (resendRes.status === 200) {
          try {
            const parsed = JSON.parse(resendBody);
            const adminClient = createClient(
              Deno.env.get("SUPABASE_URL")!,
              Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
            );
            await adminClient
              .from("leads")
              .update({
                email_delivered: true,
                resend_id: parsed.id || null,
                delivered_at: new Date().toISOString(),
              })
              .eq("email", email);
          } catch (trackErr) {
            console.error("Delivery tracking error:", trackErr);
          }
        }
      } catch (resendErr) {
        console.error("Resend email error:", resendErr);
      }

      // Send notification to Marshall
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
    } else {
      console.warn("RESEND_API_KEY not configured — skipping email send");
    }

    // --- Push to Kajabi ---
    const kajabiClientId = Deno.env.get("KAJABI_CLIENT_ID");
    const kajabiClientSecret = Deno.env.get("KAJABI_CLIENT_SECRET");

    if (kajabiClientId && kajabiClientSecret) {
      try {
        // Get access token via client credentials
        const tokenRes = await fetch("https://access.kajabi.com/oauth/token", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            grant_type: "client_credentials",
            client_id: kajabiClientId,
            client_secret: kajabiClientSecret,
          }),
        });
        const tokenData = await tokenRes.json();
        const accessToken = tokenData.access_token;

        if (accessToken) {
          // Get site ID
          const sitesRes = await fetch("https://app.kajabi.com/api/v1/sites", {
            headers: { Authorization: `Bearer ${accessToken}` },
          });
          const sitesData = await sitesRes.json();
          const siteId = sitesData?.data?.[0]?.id;

          if (siteId) {
            // Create or update contact with tag
            await fetch(`https://app.kajabi.com/api/v1/sites/${siteId}/contacts`, {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${accessToken}`,
              },
              body: JSON.stringify({
                name: name || "",
                email,
                tags: [tag],
              }),
            });
          }
        }
      } catch (kajabiErr) {
        console.error("Kajabi push error:", kajabiErr);
        // Non-blocking — don't fail the request
      }
    } else {
      console.warn("Kajabi credentials not configured — skipping contact push");
    }

    return new Response(JSON.stringify({ success: true }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (error: any) {
    console.error("push-to-kajabi error:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});
