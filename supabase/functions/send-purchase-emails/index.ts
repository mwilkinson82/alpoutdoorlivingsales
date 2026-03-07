const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const PROPOSAL_KIT_FILES = [
  { label: "Kit Overview (PDF)", path: "ALP_Proposal_Template_Kit_Overview.pdf" },
  { label: "Comprehensive Project Proposal (DOCX)", path: "ALP_Proposal_Template_Comprehensive.docx" },
  { label: "Tiered Pricing Presentation (DOCX)", path: "ALP_Proposal_Template_Tiered_Pricing.docx" },
  { label: "Scope & Vision Summary (DOCX)", path: "ALP_Proposal_Template_Scope_Vision.docx" },
  { label: "Cover Letter & Company Intro (DOCX)", path: "ALP_Proposal_Template_Cover_Letter.docx" },
  { label: "Warranty, Process & Terms (DOCX)", path: "ALP_Proposal_Template_Warranty_Terms.docx" },
];

async function generateSignedUrls(supabaseUrl: string, serviceRoleKey: string): Promise<{ label: string; url: string }[]> {
  const results: { label: string; url: string }[] = [];

  for (const file of PROPOSAL_KIT_FILES) {
    const res = await fetch(
      `${supabaseUrl}/storage/v1/object/sign/proposal-kit/${file.path}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${serviceRoleKey}`,
          apikey: serviceRoleKey,
        },
        body: JSON.stringify({ expiresIn: 604800 }), // 7 days
      }
    );
    const data = await res.json();
    if (data.signedURL) {
      results.push({ label: file.label, url: `${supabaseUrl}/storage/v1${data.signedURL}` });
    }
  }

  return results;
}

function buildProposalKitEmail(name: string, downloadLinks: { label: string; url: string }[]): string {
  const linkRows = downloadLinks
    .map(
      (l) =>
        `<tr><td style="padding:8px 0;"><a href="${l.url}" style="color:#d4982a;text-decoration:none;font-weight:600;">${l.label}</a></td></tr>`
    )
    .join("");

  return `
    <div style="font-family:sans-serif;max-width:600px;margin:0 auto;color:#222;">
      <h2 style="color:#111;">Your ALP Proposal Template Kit is Ready</h2>
      <p>Hey ${name || "there"},</p>
      <p>Thanks for adding the <strong>ALP Proposal Template Kit</strong> to your order. Here are your 38+ pages of premium, conversion-focused proposal templates:</p>
      <table style="width:100%;border-collapse:collapse;margin:16px 0;">
        ${linkRows}
      </table>
      <p style="font-size:13px;color:#666;">These links expire in 7 days. You can always access your templates from the course player sidebar after logging in.</p>
      <hr style="border:none;border-top:1px solid #eee;margin:24px 0;" />
      <p style="color:#666;font-size:13px;">— Marshall Wilkinson<br/>Founder, ALP Outdoor Living Sales</p>
    </div>
  `;
}

function buildLiveQAEmail(name: string): string {
  return `
    <div style="font-family:sans-serif;max-width:600px;margin:0 auto;color:#222;">
      <h2 style="color:#111;">You're In — Live Q&A with Marshall</h2>
      <p>Hey ${name || "there"},</p>
      <p>You've secured your spot for the <strong>Live Q&A Group Call</strong> with Marshall Wilkinson.</p>
      <div style="background:#f9f5ed;border-left:4px solid #d4982a;padding:16px 20px;margin:20px 0;border-radius:4px;">
        <p style="margin:0 0 4px;font-weight:700;color:#111;">📅 Friday, April 18th, 2026</p>
        <p style="margin:0 0 4px;font-weight:700;color:#111;">🕙 10:00 AM Eastern Time</p>
        <p style="margin:0;font-weight:700;color:#111;">📍 Zoom — link will be sent before the call</p>
      </div>
      <p>During the session you'll be able to:</p>
      <ul style="color:#444;line-height:1.8;">
        <li>Review real deals with Marshall live</li>
        <li>Get personalized feedback on your sales conversations</li>
        <li>See the ALP Decision Ladder demonstrated in real time</li>
      </ul>
      <p>Keep an eye on your inbox — we'll send the Zoom link and any prep materials a few days before the call.</p>
      <hr style="border:none;border-top:1px solid #eee;margin:24px 0;" />
      <p style="color:#666;font-size:13px;">— Marshall Wilkinson<br/>Founder, ALP Outdoor Living Sales</p>
    </div>
  `;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { email, name, send_proposal_kit, send_live_qa } = await req.json();

    if (!email) {
      return new Response(JSON.stringify({ error: "email is required" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 400,
      });
    }

    const resendApiKey = Deno.env.get("RESEND_API_KEY");
    if (!resendApiKey) {
      console.warn("RESEND_API_KEY not configured");
      return new Response(JSON.stringify({ error: "Email service not configured" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 500,
      });
    }

    const results: string[] = [];

    // Send Proposal Kit email
    if (send_proposal_kit) {
      const supabaseUrl = Deno.env.get("SUPABASE_URL") || "";
      const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
      const downloadLinks = await generateSignedUrls(supabaseUrl, serviceRoleKey);

      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${resendApiKey}`,
        },
        body: JSON.stringify({
          from: "ALP Sales <onboarding@resend.dev>",
          to: [email],
          subject: "Your ALP Proposal Template Kit is Ready",
          html: buildProposalKitEmail(name, downloadLinks),
        }),
      });
      const body = await res.text();
      console.log("Proposal kit email:", res.status, body);
      results.push("proposal_kit_sent");
    }

    // Send Live Q&A confirmation
    if (send_live_qa) {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${resendApiKey}`,
        },
        body: JSON.stringify({
          from: "ALP Sales <onboarding@resend.dev>",
          to: [email],
          subject: "You're In — Live Q&A Call with Marshall (April 18th)",
          html: buildLiveQAEmail(name),
        }),
      });
      const body = await res.text();
      console.log("Live QA email:", res.status, body);
      results.push("live_qa_sent");
    }

    return new Response(JSON.stringify({ success: true, sent: results }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (error: any) {
    console.error("send-purchase-emails error:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});
