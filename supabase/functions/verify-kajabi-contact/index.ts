import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const KAJABI_API = "https://api.kajabi.com/v1";

async function getAccessToken(clientId: string, clientSecret: string): Promise<string> {
  const res = await fetch(`${KAJABI_API}/oauth/token`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      grant_type: "client_credentials",
      client_id: clientId,
      client_secret: clientSecret,
    }),
  });

  if (!res.ok) {
    throw new Error(`Kajabi auth failed [${res.status}]: ${await res.text()}`);
  }

  const data = await res.json();
  return data.access_token;
}

async function getSites(accessToken: string) {
  const res = await fetch(`${KAJABI_API}/sites`, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: "application/vnd.api+json",
    },
  });

  if (!res.ok) {
    throw new Error(`Kajabi list sites failed [${res.status}]: ${await res.text()}`);
  }

  const data = await res.json();
  return data.data || [];
}

async function getTagMap(accessToken: string): Promise<Record<string, string>> {
  const tagMap: Record<string, string> = {};
  let page = 1;

  while (page <= 20) {
    const res = await fetch(`${KAJABI_API}/contact_tags?page[number]=${page}&page[size]=100`, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: "application/vnd.api+json",
      },
    });

    if (!res.ok) break;

    const data = await res.json();
    if (!data.data?.length) break;

    for (const tag of data.data) {
      tagMap[tag.id] = tag.attributes?.name || tag.id;
    }

    page++;
  }

  return tagMap;
}

async function findContactsByEmail(accessToken: string, siteId: string, email: string) {
  const res = await fetch(
    `${KAJABI_API}/contacts?filter[site_id]=${siteId}&filter[search]=${encodeURIComponent(email)}&page[size]=100`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: "application/vnd.api+json",
      },
    }
  );

  if (!res.ok) return [];

  const data = await res.json();
  return (data.data || []).filter(
    (c: any) => c.attributes?.email?.toLowerCase() === email.toLowerCase()
  );
}

async function getContactTagNames(accessToken: string, contactId: string, tagMap: Record<string, string>) {
  const res = await fetch(`${KAJABI_API}/contacts/${contactId}/relationships/tags`, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: "application/vnd.api+json",
    },
  });

  if (!res.ok) return [] as string[];

  const data = await res.json();
  const tagIds: string[] = (data.data || []).map((t: any) => t.id);
  return tagIds.map((id) => tagMap[id] || id);
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("authorization");
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    const token = authHeader?.replace("Bearer ", "") || "";
    const isServiceRole = token === serviceRoleKey;

    if (!isServiceRole) {
      const adminClient = createClient(supabaseUrl, serviceRoleKey);
      const {
        data: { user },
        error,
      } = await adminClient.auth.getUser(token);

      if (error || user?.email !== "wilkinson.marshall@gmail.com") {
        return new Response(JSON.stringify({ error: "Unauthorized" }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 403,
        });
      }
    }

    const { emails } = await req.json();
    const emailList: string[] = Array.isArray(emails)
      ? emails
      : typeof emails === "string"
        ? [emails]
        : [];

    if (!emailList.length) {
      return new Response(JSON.stringify({ error: "emails is required" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 400,
      });
    }

    const kajabiClientId = Deno.env.get("KAJABI_CLIENT_ID")!;
    const kajabiClientSecret = Deno.env.get("KAJABI_CLIENT_SECRET")!;

    const accessToken = await getAccessToken(kajabiClientId, kajabiClientSecret);
    const sites = await getSites(accessToken);
    const tagMap = await getTagMap(accessToken);

    const results = [];

    for (const rawEmail of emailList.slice(0, 10)) {
      const email = rawEmail.trim().toLowerCase();
      const matches: any[] = [];

      for (const site of sites) {
        const contacts = await findContactsByEmail(accessToken, site.id, email);

        for (const contact of contacts) {
          const tags = await getContactTagNames(accessToken, contact.id, tagMap);
          matches.push({
            site_id: site.id,
            site_title: site.attributes?.title || null,
            site_subdomain: site.attributes?.subdomain || null,
            contact_id: contact.id,
            subscribed: Boolean(contact.attributes?.subscribed),
            tags,
          });
        }
      }

      results.push({
        email,
        found: matches.length > 0,
        matches,
      });
    }

    return new Response(
      JSON.stringify({
        site_count: sites.length,
        sites: sites.map((s: any) => ({
          id: s.id,
          title: s.attributes?.title || null,
          subdomain: s.attributes?.subdomain || null,
        })),
        results,
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      }
    );
  } catch (error: any) {
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});
