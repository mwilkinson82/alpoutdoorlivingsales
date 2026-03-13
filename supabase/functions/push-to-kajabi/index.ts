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
    const body = await res.text();
    throw new Error(`Kajabi auth failed [${res.status}]: ${body}`);
  }

  const data = await res.json();
  return data.access_token;
}

async function getSiteId(accessToken: string): Promise<string> {
  const res = await fetch(`${KAJABI_API}/sites`, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: "application/vnd.api+json",
    },
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Kajabi list sites failed [${res.status}]: ${body}`);
  }

  const data = await res.json();
  const sites = data.data || [];
  if (!sites.length) throw new Error("No Kajabi sites found");

  const configuredSiteId = Deno.env.get("KAJABI_SITE_ID");
  if (configuredSiteId) {
    const configured = sites.find((s: any) => s.id === configuredSiteId);
    if (!configured) {
      const available = sites.map((s: any) => `${s.id}:${s.attributes?.subdomain || s.attributes?.title || "unknown"}`).join(", ");
      throw new Error(`KAJABI_SITE_ID ${configuredSiteId} not found. Available sites: ${available}`);
    }
    return configured.id;
  }

  const marshallSite = sites.find(
    (s: any) => s.attributes?.subdomain === "marshallwilkinson" || s.attributes?.title === "Marshall Wilkinson"
  );
  if (marshallSite) return marshallSite.id;

  if (sites.length === 1) return sites[0].id;

  const available = sites.map((s: any) => `${s.id}:${s.attributes?.subdomain || s.attributes?.title || "unknown"}`).join(", ");
  throw new Error(`Multiple Kajabi sites found. Set KAJABI_SITE_ID. Available: ${available}`);
}

async function findContactGlobalId(accessToken: string, email: string): Promise<string | null> {
  const res = await fetch(
    `${KAJABI_API}/contacts?filter[search]=${encodeURIComponent(email)}&page[size]=100`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: "application/vnd.api+json",
      },
    }
  );

  if (!res.ok) return null;
  const data = await res.json();
  const match = data.data?.find((c: any) => c.attributes?.email?.toLowerCase() === email.toLowerCase());
  return match ? match.id : null;
}

async function ensureContactOnTargetSite(
  accessToken: string,
  contactId: string,
  siteId: string
): Promise<void> {
  const res = await fetch(`${KAJABI_API}/contacts/${contactId}`, {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/vnd.api+json",
      Accept: "application/vnd.api+json",
    },
    body: JSON.stringify({
      data: {
        type: "contacts",
        id: contactId,
        attributes: { subscribed: true },
        relationships: {
          site: { data: { id: siteId, type: "sites" } },
        },
      },
    }),
  });

  if (!res.ok) {
    console.warn(`Could not move/update contact ${contactId} [${res.status}]: ${await res.text()}`);
  }
}

async function findOrCreateContact(
  accessToken: string,
  name: string,
  email: string,
  siteId: string
): Promise<string> {
  // Try to find existing contact by email in target site
  const searchRes = await fetch(
    `${KAJABI_API}/contacts?filter[site_id]=${siteId}&filter[search]=${encodeURIComponent(email)}`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: "application/vnd.api+json",
      },
    }
  );

  if (searchRes.ok) {
    const searchData = await searchRes.json();
    const match = searchData.data?.find((c: any) => c.attributes?.email?.toLowerCase() === email.toLowerCase());
    if (match) {
      await ensureContactOnTargetSite(accessToken, match.id, siteId);
      console.log(`Found existing Kajabi contact: ${match.id}`);
      return match.id;
    }
  }

  // Create new contact with required site relationship
  const createRes = await fetch(`${KAJABI_API}/contacts`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/vnd.api+json",
      Accept: "application/vnd.api+json",
    },
    body: JSON.stringify({
      data: {
        type: "contacts",
        attributes: {
          name: name || "",
          email,
          subscribed: true,
        },
        relationships: {
          site: {
            data: { id: siteId, type: "sites" },
          },
        },
      },
    }),
  });

  if (!createRes.ok) {
    const body = await createRes.text();

    if (createRes.status === 422 && body.includes("already been taken")) {
      const existingId = await findContactGlobalId(accessToken, email);
      if (existingId) {
        await ensureContactOnTargetSite(accessToken, existingId, siteId);
        console.log(`Resolved cross-site contact: ${existingId}`);
        return existingId;
      }
    }

    throw new Error(`Kajabi create contact failed [${createRes.status}]: ${body}`);
  }

  const createData = await createRes.json();
  console.log(`Created Kajabi contact: ${createData.data.id}`);
  return createData.data.id;
}

async function findTagByName(accessToken: string, tagName: string): Promise<string | null> {
  let page = 1;
  while (page <= 10) {
    const res = await fetch(
      `${KAJABI_API}/contact_tags?page[number]=${page}&page[size]=100`,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          Accept: "application/vnd.api+json",
        },
      }
    );

    if (!res.ok) break;

    const data = await res.json();
    if (!data.data || data.data.length === 0) break;

    const found = data.data.find(
      (t: any) => t.attributes?.name?.toLowerCase() === tagName.toLowerCase()
    );
    if (found) return found.id;

    page++;
  }
  return null;
}

async function addTagToContact(
  accessToken: string,
  contactId: string,
  tagId: string
): Promise<void> {
  const res = await fetch(
    `${KAJABI_API}/contacts/${contactId}/relationships/tags`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/vnd.api+json",
        Accept: "application/vnd.api+json",
      },
      body: JSON.stringify({
        data: [{ type: "contact_tags", id: tagId }],
      }),
    }
  );

  if (!res.ok) {
    const body = await res.text();
    console.error(`Kajabi add tag failed [${res.status}]: ${body}`);
  } else {
    console.log(`Added tag ${tagId} to contact ${contactId}`);
  }
}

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

    if (!kajabiClientId || !kajabiClientSecret) {
      console.warn("Kajabi credentials not configured — skipping");
      return new Response(JSON.stringify({ success: false, reason: "no_credentials" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      });
    }

    const accessToken = await getAccessToken(kajabiClientId, kajabiClientSecret);
    const siteId = await getSiteId(accessToken);
    const contactId = await findOrCreateContact(accessToken, name || "", email, siteId);

    // Try to find and apply the tag
    const tagId = await findTagByName(accessToken, tag);
    if (tagId) {
      await addTagToContact(accessToken, contactId, tagId);
    } else {
      console.warn(`Kajabi tag "${tag}" not found — contact created without tag`);
    }

    return new Response(JSON.stringify({ success: true, contactId, siteId }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (error: any) {
    console.error("push-to-kajabi error:", error.message);
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});
