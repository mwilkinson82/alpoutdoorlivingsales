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
    const url = new URL(req.url);
    const email = url.searchParams.get("email");

    if (!email) {
      return new Response(renderPage("Missing email parameter.", false), {
        headers: { "Content-Type": "text/html" },
        status: 400,
      });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const admin = createClient(supabaseUrl, supabaseServiceKey);

    const { error } = await admin
      .from("leads")
      .update({ unsubscribed: true })
      .eq("email", email);

    if (error) {
      console.error("Unsubscribe error:", error);
      return new Response(renderPage("Something went wrong. Please try again.", false), {
        headers: { "Content-Type": "text/html" },
        status: 500,
      });
    }

    console.log(`Unsubscribed: ${email}`);
    return new Response(
      renderPage("You've been successfully unsubscribed. You will no longer receive emails from this sequence.", true),
      { headers: { "Content-Type": "text/html" } }
    );
  } catch (err: any) {
    console.error("Unsubscribe error:", err);
    return new Response(renderPage("Something went wrong. Please try again.", false), {
      headers: { "Content-Type": "text/html" },
      status: 500,
    });
  }
});

function renderPage(message: string, success: boolean): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${success ? "Unsubscribed" : "Error"} — ALP Sales Training</title>
  <style>
    body { font-family: Georgia, serif; background: #f9f7f4; color: #1a1a1a; display: flex; align-items: center; justify-content: center; min-height: 100vh; margin: 0; padding: 24px; }
    .card { background: #fff; border-radius: 12px; padding: 48px 40px; max-width: 480px; text-align: center; box-shadow: 0 4px 24px rgba(0,0,0,0.08); }
    h1 { font-size: 24px; margin: 0 0 16px; color: ${success ? "#1a1a1a" : "#b91c1c"}; }
    p { font-size: 16px; line-height: 1.6; color: #555; margin: 0; }
  </style>
</head>
<body>
  <div class="card">
    <h1>${success ? "You're Unsubscribed" : "Oops"}</h1>
    <p>${message}</p>
  </div>
</body>
</html>`;
}
