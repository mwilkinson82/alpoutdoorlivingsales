import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const GOOGLE_DOC_LINKS = [
  { label: "Comprehensive Proposal", url: "https://docs.google.com/document/d/1KVxeX6dKVaOvcjMn_Q3M1MyQ8XdQnxZD/copy" },
  { label: "Tiered Pricing Presentation", url: "https://docs.google.com/document/d/1wgPuRvVxaGS4IvH4pp-x6lC_RcSn2Otf/copy" },
  { label: "Cover Letter & Company Intro", url: "https://docs.google.com/document/d/1CxuZi7ZBDGIOFFreadwHUJ5ZzQjTqUZW/copy" },
  { label: "Warranty, Process & Terms", url: "https://docs.google.com/document/d/1WS4_23bhaVp9k7JlM5DOnsN_uBe8DMU7/copy" },
];

function buildNotificationEmail(name: string): string {
  const linkRows = GOOGLE_DOC_LINKS
    .map(l => `<tr><td style="padding:10px 0;border-bottom:1px solid #f0e8d8;"><a href="${l.url}" style="color:#d4982a;text-decoration:none;font-weight:600;">${l.label}</a></td></tr>`)
    .join("");

  return `
    <div style="font-family:sans-serif;max-width:600px;margin:0 auto;color:#222;">
      <div style="text-align:center;padding:24px 0;">
        <h1 style="color:#111;margin:0 0 8px;font-size:22px;">Your Proposal Templates Have Been Updated</h1>
      </div>

      <div style="padding:0 0 20px;">
        <p>Hey ${name || "there"},</p>
        <p>We've made an important update to your <strong>ALP Proposal Template Kit</strong>.</p>
        <p>To ensure consistent formatting across all devices — whether you're on Mac, Windows, Word, or Pages — we've converted all templates to <strong>Google Docs</strong>. This means no more formatting issues regardless of what software you use.</p>
      </div>

      <div style="background:#f9f5ed;border-radius:8px;padding:20px;margin:0 0 20px;">
        <p style="margin:0 0 12px;font-weight:700;color:#111;">Your Updated Templates:</p>
        <p style="margin:0 0 12px;font-size:13px;color:#666;">Click any link below — Google will prompt you to save a copy directly to your Google Drive.</p>
        <table style="width:100%;border-collapse:collapse;">
          ${linkRows}
        </table>
      </div>

      <p style="font-size:14px;color:#444;">You can also access these anytime from your <a href="https://alpsalestraining.com/course/a1b2c3d4-e5f6-7890-abcd-ef1234567890" style="color:#d4982a;font-weight:600;">course player sidebar</a>.</p>

      <p style="font-size:14px;color:#444;">The Kit Overview PDF remains unchanged and is still available in your sidebar.</p>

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
    const authHeader = req.headers.get("authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 401,
      });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const resendApiKey = Deno.env.get("RESEND_API_KEY")!;

    // Validate caller is admin
    const userClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const token = authHeader.replace("Bearer ", "");
    const { data: claimsData, error: claimsError } = await userClient.auth.getClaims(token);
    if (claimsError || !claimsData?.claims) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 401,
      });
    }
    const userEmail = claimsData.claims.email as string;
    if (userEmail !== "wilkinson.marshall@gmail.com") {
      return new Response(JSON.stringify({ error: "Forbidden" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 403,
      });
    }

    // Fetch all users with proposal kit purchases
    const adminClient = createClient(supabaseUrl, serviceRoleKey);
    const { data: purchases, error: purchaseError } = await adminClient
      .from("user_purchases")
      .select("user_id")
      .eq("has_proposal_kit", true);

    if (purchaseError) throw purchaseError;
    if (!purchases || purchases.length === 0) {
      return new Response(JSON.stringify({ message: "No proposal kit purchasers found", sent: 0 }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      });
    }

    // Get user emails from auth
    const { data: authData } = await adminClient.auth.admin.listUsers();
    const userMap = new Map<string, { email: string; name: string }>();
    for (const u of authData?.users || []) {
      if (u.email) {
        userMap.set(u.id, {
          email: u.email,
          name: u.user_metadata?.full_name || "",
        });
      }
    }

    const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));
    const results: string[] = [];
    const errors: string[] = [];

    for (const purchase of purchases) {
      const user = userMap.get(purchase.user_id);
      if (!user) {
        errors.push(`No auth user found for ${purchase.user_id}`);
        continue;
      }

      try {
        await delay(1500); // Rate limit
        const res = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${resendApiKey}`,
          },
          body: JSON.stringify({
            from: "ALP Sales <info@alpsalestraining.com>",
            reply_to: "marshall@marshallwilkinson.com",
            to: [user.email],
            subject: "Your Proposal Templates Have Been Updated — Now in Google Docs",
            html: buildNotificationEmail(user.name),
          }),
        });
        const body = await res.text();
        console.log(`Sent to ${user.email}: ${res.status}`, body);
        results.push(user.email);
      } catch (err) {
        console.error(`Failed for ${user.email}:`, err);
        errors.push(user.email);
      }
    }

    return new Response(JSON.stringify({ sent: results.length, emails: results, errors }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (error: any) {
    console.error("notify-template-update error:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});
