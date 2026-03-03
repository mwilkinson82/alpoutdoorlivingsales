import { Resend } from "https://esm.sh/resend@4.0.0";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const RECIPIENT_EMAIL = "wilkinson.marshall@gmail.com";

interface AdvisoryApplicationData {
  full_name: string;
  company_name: string;
  annual_revenue: string;
  biggest_challenge: string;
  already_tried: string;
  service_applying_for: string;
  email: string;
  phone: string;
}

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const data: AdvisoryApplicationData = await req.json();

    if (!data.full_name || !data.email || !data.biggest_challenge) {
      return new Response(
        JSON.stringify({ error: "Missing required fields" }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    const revenueLabels: Record<string, string> = {
      "under-100k": "Under $100K",
      "100k-500k": "$100K – $500K",
      "500k-1m": "$500K – $1M",
      "1m-5m": "$1M – $5M",
      "5m-plus": "$5M+",
    };

    const serviceLabels: Record<string, string> = {
      "strategy-session": "Strategy Session",
      "private-advisory": "Private Advisory",
    };

    const timestamp = new Date().toLocaleString("en-US", {
      timeZone: "America/New_York",
      dateStyle: "full",
      timeStyle: "long",
    });

    const subject = `🔒 New Advisory Application from ${data.full_name} — ${serviceLabels[data.service_applying_for] || data.service_applying_for}`;

    const html = `
      <h2>New Advisory Application 🔒</h2>
      <p style="background: #fef3c7; padding: 10px; border-radius: 5px; font-weight: bold;">Applying for: ${serviceLabels[data.service_applying_for] || data.service_applying_for}</p>
      <hr style="margin: 20px 0; border: none; border-top: 2px solid #e5e7eb;">
      <p><strong>Name:</strong> ${data.full_name}</p>
      <p><strong>Email:</strong> <a href="mailto:${data.email}">${data.email}</a></p>
      <p><strong>Phone:</strong> <a href="tel:${data.phone}">${data.phone}</a></p>
      <p><strong>Company:</strong> ${data.company_name}</p>
      <p><strong>Annual Revenue:</strong> ${revenueLabels[data.annual_revenue] || data.annual_revenue}</p>
      <hr style="margin: 20px 0; border: none; border-top: 1px solid #e5e7eb;">
      <p><strong>Biggest Challenge:</strong></p>
      <p style="white-space: pre-wrap; background: #f9fafb; padding: 15px; border-radius: 5px;">${data.biggest_challenge}</p>
      <p><strong>What They've Already Tried:</strong></p>
      <p style="white-space: pre-wrap; background: #f9fafb; padding: 15px; border-radius: 5px;">${data.already_tried}</p>
      <hr style="margin: 20px 0; border: none; border-top: 1px solid #e5e7eb;">
      <p style="background: #dcfce7; padding: 12px; border-radius: 5px; font-weight: bold;">✅ Review this application and follow up manually within 48 hours if qualified.</p>
      <p style="color: #6b7280; font-size: 14px;"><small>Submitted: ${timestamp}</small></p>
      <p style="color: #9ca3af; font-size: 12px;"><small>Source: Course Platform</small></p>
    `;

    const emailResponse = await resend.emails.send({
      from: "ALP Courses <notifications@notifications.marshallwilkinson.com>",
      to: [RECIPIENT_EMAIL],
      subject,
      html,
      replyTo: data.email,
    });

    console.log("Email sent successfully:", emailResponse);

    return new Response(
      JSON.stringify({ success: true, id: emailResponse.data?.id }),
      { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  } catch (error: any) {
    console.error("Error in send-advisory-notification:", error);
    return new Response(
      JSON.stringify({ error: error.message || "An error occurred" }),
      { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  }
};

Deno.serve(handler);
