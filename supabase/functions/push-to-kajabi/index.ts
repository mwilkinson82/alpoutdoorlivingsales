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

    const kajabiClientId = Deno.env.get("KAJABI_CLIENT_ID");
    const kajabiClientSecret = Deno.env.get("KAJABI_CLIENT_SECRET");

    if (kajabiClientId && kajabiClientSecret) {
      try {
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
          const sitesRes = await fetch("https://app.kajabi.com/api/v1/sites", {
            headers: { Authorization: `Bearer ${accessToken}` },
          });
          const sitesData = await sitesRes.json();
          const siteId = sitesData?.data?.[0]?.id;

          if (siteId) {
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
      }
    } else {
      console.warn("Kajabi credentials not configured — skipping");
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
