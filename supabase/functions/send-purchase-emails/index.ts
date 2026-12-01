const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const COURSE_URL = "https://alpsalestraining.com";

// Google Docs "Make a Copy" links — no expiration, no signed URLs needed
const GOOGLE_DOC_TEMPLATES: { label: string; url: string }[] = [
  { label: "Comprehensive Proposal (Google Doc)", url: "https://docs.google.com/document/d/1KVxeX6dKVaOvcjMn_Q3M1MyQ8XdQnxZD/copy" },
  { label: "Tiered Pricing Presentation (Google Doc)", url: "https://docs.google.com/document/d/1wgPuRvVxaGS4IvH4pp-x6lC_RcSn2Otf/copy" },
  { label: "Cover Letter & Company Intro (Google Doc)", url: "https://docs.google.com/document/d/1CxuZi7ZBDGIOFFreadwHUJ5ZzQjTqUZW/copy" },
  { label: "Warranty, Process & Terms (Google Doc)", url: "https://docs.google.com/document/d/1WS4_23bhaVp9k7JlM5DOnsN_uBe8DMU7/copy" },
];

async function getProposalKitLinks(supabaseUrl: string, serviceRoleKey: string): Promise<{ label: string; url: string }[]> {
  const results: { label: string; url: string }[] = [];

  // Generate signed URL for the PDF overview only
  const res = await fetch(
    `${supabaseUrl}/storage/v1/object/sign/proposal-kit/ALP_Proposal_Template_Kit_Overview.pdf`,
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
    results.push({ label: "Kit Overview (PDF)", url: `${supabaseUrl}/storage/v1${data.signedURL}` });
  }

  // Add Google Docs links (no signing needed)
  results.push(...GOOGLE_DOC_TEMPLATES);

  return results;
}

function buildWelcomeEmail(name: string, hasAccount: boolean): string {
  const ctaUrl = hasAccount
    ? `${COURSE_URL}/course/a1b2c3d4-e5f6-7890-abcd-ef1234567890`
    : `${COURSE_URL}/signup`;
  const ctaText = hasAccount ? "Go to Your Course" : "Create Your Account & Start";

  return `
    <div style="font-family:sans-serif;max-width:600px;margin:0 auto;color:#222;">
      <div style="text-align:center;padding:24px 0;">
        <h1 style="color:#111;margin:0 0 8px;">Welcome to ALP Outdoor Living Sales</h1>
        <p style="color:#666;font-size:15px;margin:0;">You're officially in. Here's what happens next.</p>
      </div>

      <div style="background:#f9f5ed;border-radius:8px;padding:24px;margin:20px 0;">
        <p style="margin:0 0 12px;">Hey ${name || "there"},</p>
        <p style="margin:0 0 12px;">Thank you for investing in yourself and your business. You now have <strong>lifetime access</strong> to the complete ALP Outdoor Living Sales course — the same system that's helped contractors close more deals at higher margins.</p>
        <p style="margin:0 0 4px;font-weight:700;">Here's what you get:</p>
        <ul style="color:#444;line-height:1.9;margin:8px 0 0;">
          <li>8 video lessons covering the ALP sales system, including the Decision Ladder framework</li>
          <li>5 downloadable resources (15 Sales Questions, Deal Making Dominance, 5 Ways Contractors Destroy Authority, Sales Call Field Sheet & more)</li>
          <li>Certificate of completion</li>
        </ul>
      </div>

      <div style="text-align:center;margin:28px 0;">
        <a href="${ctaUrl}" style="display:inline-block;background:#d4982a;color:#fff;text-decoration:none;font-weight:700;font-size:16px;padding:14px 36px;border-radius:6px;">
          ${ctaText}
        </a>
      </div>

      ${!hasAccount ? `
      <div style="background:#fff4e5;border:1px solid #f0d9a0;border-radius:6px;padding:16px;margin:20px 0;">
        <p style="margin:0;font-size:14px;color:#8a6d3b;"><strong>⚡ Important:</strong> Create your account using the same email this was sent to so your purchase is automatically linked.</p>
      </div>
      ` : ""}

      <div style="background:#f9f5ed;border-radius:8px;padding:20px;margin:20px 0;text-align:center;">
        <p style="margin:0 0 8px;font-weight:700;color:#111;">Join the ALP Outdoor Living Sales Community</p>
        <p style="margin:0 0 14px;font-size:14px;color:#666;">Connect with fellow students, share wins, and get support from the group.</p>
        <a href="https://discord.gg/MyW5XaP8cJ" style="display:inline-block;background:#5865F2;color:#fff;text-decoration:none;font-weight:700;font-size:14px;padding:12px 28px;border-radius:6px;">Join the Discord Community</a>
      </div>

      <p style="color:#666;font-size:13px;">If you have any questions, email us at <a href="mailto:marshall@marshallwilkinson.com" style="color:#d4982a;">marshall@marshallwilkinson.com</a>.</p>
      <hr style="border:none;border-top:1px solid #eee;margin:24px 0;" />
      <p style="color:#666;font-size:13px;">— Marshall Wilkinson<br/>Founder, ALP Outdoor Living Sales</p>
    </div>
  `;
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
      <p style="font-size:13px;color:#666;">Google Doc links will prompt you to save a copy to your own Google Drive. The PDF link expires in 7 days — you can always access your templates from the course player sidebar after logging in.</p>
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

interface LineItem {
  description: string;
  amount: number;
}

function formatCents(cents: number): string {
  const abs = (Math.abs(cents) / 100).toFixed(2);
  return cents < 0 ? `-$${abs}` : `$${abs}`;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function buildReceiptEmail(name: string, lineItems: LineItem[], totalCents: number, paymentDate: string): string {
  const rows = lineItems
    .map(
      (item) =>
        `<tr>
          <td style="padding:10px 0;border-bottom:1px solid #eee;color:#333;">${item.description}</td>
          <td style="padding:10px 0;border-bottom:1px solid #eee;text-align:right;color:#333;font-weight:600;">${formatCents(item.amount)}</td>
        </tr>`
    )
    .join("");

  return `
    <div style="font-family:sans-serif;max-width:600px;margin:0 auto;color:#222;">
      <div style="text-align:center;padding:24px 0;border-bottom:2px solid #d4982a;">
        <h1 style="color:#111;margin:0;font-size:22px;">Order Confirmation</h1>
        <p style="color:#888;font-size:13px;margin:8px 0 0;">ALP Outdoor Living Sales</p>
      </div>

      <div style="padding:24px 0;">
        <p style="margin:0 0 16px;">Hey ${name || "there"},</p>
        <p style="margin:0 0 20px;">Here's your purchase receipt. Keep this for your records.</p>

        <table style="width:100%;border-collapse:collapse;">
          <tr style="border-bottom:2px solid #333;">
            <th style="padding:10px 0;text-align:left;color:#111;font-size:13px;text-transform:uppercase;letter-spacing:0.5px;">Item</th>
            <th style="padding:10px 0;text-align:right;color:#111;font-size:13px;text-transform:uppercase;letter-spacing:0.5px;">Amount</th>
          </tr>
          ${rows}
          <tr>
            <td style="padding:14px 0;font-weight:700;font-size:16px;color:#111;">Total</td>
            <td style="padding:14px 0;font-weight:700;font-size:16px;text-align:right;color:#d4982a;">${formatCents(totalCents)}</td>
          </tr>
        </table>
      </div>

      <div style="background:#f9f5ed;border-radius:6px;padding:16px;margin:16px 0;">
        <p style="margin:0;font-size:13px;color:#666;">
          <strong>Date:</strong> ${paymentDate}<br/>
          <strong>Payment method:</strong> Credit card via Stripe<br/>
          <strong>Access:</strong> Lifetime — log in anytime at <a href="${COURSE_URL}" style="color:#d4982a;">alpsalestraining.com</a>
        </p>
      </div>

      <p style="font-size:13px;color:#666;">If you have questions about your order, email us at <a href="mailto:marshall@marshallwilkinson.com" style="color:#d4982a;">marshall@marshallwilkinson.com</a>.</p>
      <hr style="border:none;border-top:1px solid #eee;margin:24px 0;" />
      <p style="color:#666;font-size:13px;">— Marshall Wilkinson<br/>Founder, ALP Outdoor Living Sales</p>
    </div>
  `;
}

// Constant-time comparison so the token can't be guessed byte-by-byte via response timing.
function timingSafeEqual(a: string, b: string): boolean {
  const enc = new TextEncoder();
  const aBytes = enc.encode(a);
  const bBytes = enc.encode(b);
  const len = Math.max(aBytes.length, bBytes.length);
  let diff = aBytes.length ^ bBytes.length;
  for (let i = 0; i < len; i++) {
    diff |= (aBytes[i] ?? 0) ^ (bBytes[i] ?? 0);
  }
  return diff === 0;
}

// Only internal callers (service role, or optional INTERNAL_EMAIL_SECRET) may send emails.
function isAuthorized(req: Request): boolean {
  const header = req.headers.get("Authorization") ?? "";
  if (!header.startsWith("Bearer ")) return false;
  const token = header.slice("Bearer ".length);
  if (!token) return false;

  let ok = false;
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
  if (serviceRoleKey && timingSafeEqual(token, serviceRoleKey)) ok = true;

  const internalSecret = Deno.env.get("INTERNAL_EMAIL_SECRET") ?? "";
  if (internalSecret && timingSafeEqual(token, internalSecret)) ok = true;

  return ok;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  if (!isAuthorized(req)) {
    console.warn("send-purchase-emails: unauthorized request rejected");
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 401,
    });
  }

  try {
    const body = await req.json();
    const { email, name, send_welcome, send_proposal_kit, send_live_qa, send_receipt, has_account, line_items, total_cents, payment_date } = body;
    const dbError: string | undefined = typeof body.db_error === "string" && body.db_error ? body.db_error : undefined;
    const paymentIntentId: string = typeof body.stripe_payment_intent_id === "string" ? body.stripe_payment_intent_id : "";
    const checkoutSessionId: string = typeof body.checkout_session_id === "string" ? body.checkout_session_id : "";
    const hasTotal = typeof total_cents === "number";
    const totalFormatted = hasTotal ? formatCents(total_cents) : "N/A";

    if (!email) {
      return new Response(JSON.stringify({ error: "email is required" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 400,
      });
    }

    // Direct send mode — send a custom email and return
    if (body.direct_send && body.subject && body.html) {
      const resendKey = Deno.env.get("RESEND_API_KEY");
      if (!resendKey) {
        return new Response(JSON.stringify({ error: "Email service not configured" }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 500,
        });
      }
      const fromName = body.from_name || "ALP Sales Tech Team";
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${resendKey}` },
        body: JSON.stringify({
          from: `${fromName} <support@alpsalestraining.com>`,
          to: [email],
          subject: body.subject,
          html: body.html,
        }),
      });
      const data = await res.text();
      console.log("Direct send:", res.status, data);
      return new Response(JSON.stringify({ success: true, direct_send: true, status: res.status }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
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
    const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

    const itemsList = (Array.isArray(line_items) ? line_items : [])
      .map((i: LineItem) => `• ${escapeHtml(String(i.description))} — ${formatCents(Number(i.amount) || 0)}`)
      .join("\n");

    // DB write failed upstream: send ONLY the admin alert, never customer emails
    if (dbError) {
      const failureHtml = `
        <div style="font-family:sans-serif;max-width:600px;margin:0 auto;color:#222;">
          <h2 style="color:#b91c1c;margin:0 0 16px;">⚠️ Purchase needs attention — DB write failed</h2>
          <p style="background:#fee2e2;border:1px solid #fca5a5;border-radius:6px;padding:12px;">
            The customer <strong>was charged</strong>, but their access record was <strong>NOT saved</strong>.
            <strong>No customer emails were sent.</strong> Stripe will retry the webhook automatically.
          </p>
          <p><strong>Customer:</strong> ${escapeHtml(name || "Guest")}</p>
          <p><strong>Email:</strong> <a href="mailto:${escapeHtml(email)}">${escapeHtml(email)}</a></p>
          <p><strong>Amount:</strong> ${totalFormatted}</p>
          <div style="background:#f9f5ed;border-radius:6px;padding:16px;margin:16px 0;">
            <p style="margin:0 0 8px;font-weight:700;">Items:</p>
            <pre style="margin:0;font-family:sans-serif;white-space:pre-wrap;color:#444;">${itemsList || "(line items unavailable)"}</pre>
          </div>
          <p><strong>Error:</strong></p>
          <pre style="background:#f3f4f6;padding:12px;border-radius:6px;white-space:pre-wrap;">${escapeHtml(dbError)}</pre>
          <p style="font-size:13px;color:#666;">
            Stripe payment intent: ${escapeHtml(paymentIntentId || "N/A")}<br/>
            Checkout session: ${escapeHtml(checkoutSessionId || "N/A")}
          </p>
        </div>
      `;

      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${resendApiKey}`,
        },
        body: JSON.stringify({
          from: "ALP Website <info@alpsalestraining.com>",
          to: ["wilkinson.marshall@gmail.com"],
          subject: `⚠️ PURCHASE NEEDS ATTENTION — DB write failed — ${name || email} — ${totalFormatted}`,
          html: failureHtml,
        }),
      });
      const resBody = await res.text();
      console.log("Admin DB-failure alert:", res.status, resBody);
      return new Response(JSON.stringify({ success: true, sent: ["admin_failure_alert"] }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      });
    }

    // Send Welcome email (always for new purchases)
    if (send_welcome) {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${resendApiKey}`,
        },
         body: JSON.stringify({
          from: "ALP Sales <info@alpsalestraining.com>",
          reply_to: "marshall@marshallwilkinson.com",
          to: [email],
          subject: "Welcome to ALP Outdoor Living Sales — You're In! 🎉",
          html: buildWelcomeEmail(name, !!has_account),
        }),
      });
      const body = await res.text();
      console.log("Welcome email:", res.status, body);
      results.push("welcome_sent");
    }

    // Send Proposal Kit email (delay to avoid rate limit)
    if (send_proposal_kit) {
      await delay(1500);
      const supabaseUrl = Deno.env.get("SUPABASE_URL") || "";
      const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
      const downloadLinks = await getProposalKitLinks(supabaseUrl, serviceRoleKey);

      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${resendApiKey}`,
        },
         body: JSON.stringify({
          from: "ALP Sales <info@alpsalestraining.com>",
          reply_to: "marshall@marshallwilkinson.com",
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
      await delay(1500);
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${resendApiKey}`,
        },
         body: JSON.stringify({
          from: "ALP Sales <info@alpsalestraining.com>",
          reply_to: "marshall@marshallwilkinson.com",
          to: [email],
          subject: "You're In — Live Q&A Call with Marshall (April 18th)",
          html: buildLiveQAEmail(name),
        }),
      });
      const body = await res.text();
      console.log("Live QA email:", res.status, body);
      results.push("live_qa_sent");
    }

    // Send Receipt/Invoice email
    if (send_receipt && line_items && hasTotal) {
      await delay(1500);
      const date = payment_date || new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${resendApiKey}`,
        },
         body: JSON.stringify({
          from: "ALP Sales <info@alpsalestraining.com>",
          reply_to: "marshall@marshallwilkinson.com",
          to: [email],
          subject: `Your ALP Order Receipt — ${totalFormatted}`,
          html: buildReceiptEmail(name, line_items, total_cents, date),
        }),
      });
      const body = await res.text();
      console.log("Receipt email:", res.status, body);
      results.push("receipt_sent");
    }

    // Send admin purchase notification
    try {
      await delay(1500);

      const adminHtml = `
        <div style="font-family:sans-serif;max-width:600px;margin:0 auto;color:#222;">
          <h2 style="color:#111;margin:0 0 16px;">💰 New Course Purchase</h2>
          <p><strong>Customer:</strong> ${name || "Guest"}</p>
          <p><strong>Email:</strong> <a href="mailto:${email}">${email}</a></p>
          <p><strong>Amount:</strong> ${totalFormatted}</p>
          <div style="background:#f9f5ed;border-radius:6px;padding:16px;margin:16px 0;">
            <p style="margin:0 0 8px;font-weight:700;">Items purchased:</p>
            <pre style="margin:0;font-family:sans-serif;white-space:pre-wrap;color:#444;">${itemsList || "(line items unavailable)"}</pre>
          </div>
          <p style="font-size:13px;color:#666;">
            Welcome email: ${send_welcome ? "✅ Sent" : "⏭️ Skipped"}<br/>
            Proposal Kit email: ${send_proposal_kit ? "✅ Sent" : "⏭️ Skipped"}<br/>
            Live Q&A email: ${send_live_qa ? "✅ Sent" : "⏭️ Skipped"}<br/>
            Receipt email: ${send_receipt ? "✅ Sent" : "⏭️ Skipped"}
          </p>
          <p style="font-size:13px;color:#666;">
            Stripe payment intent: ${escapeHtml(paymentIntentId || "N/A")}<br/>
            Checkout session: ${escapeHtml(checkoutSessionId || "N/A")}
          </p>
        </div>
      `;

      await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${resendApiKey}`,
        },
        body: JSON.stringify({
          from: "ALP Website <info@alpsalestraining.com>",
          to: ["wilkinson.marshall@gmail.com"],
          subject: `💰 New Purchase — ${name || email} — ${totalFormatted}`,
          html: adminHtml,
        }),
      });
      results.push("admin_notified");
    } catch (adminErr) {
      console.error("Admin notification failed:", adminErr);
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
