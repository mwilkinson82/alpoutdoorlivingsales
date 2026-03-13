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
  if (!res.ok) throw new Error(`Kajabi auth failed [${res.status}]: ${await res.text()}`);
  const data = await res.json();
  return data.access_token;
}

async function getSiteId(accessToken: string): Promise<string> {
  const res = await fetch(`${KAJABI_API}/sites`, {
    headers: { Authorization: `Bearer ${accessToken}`, Accept: "application/vnd.api+json" },
  });
  if (!res.ok) throw new Error(`Kajabi list sites failed [${res.status}]`);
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

async function findContactByEmail(accessToken: string, email: string, siteId: string): Promise<string | null> {
  const res = await fetch(
    `${KAJABI_API}/contacts?filter[site_id]=${siteId}&filter[search]=${encodeURIComponent(email)}`,
    { headers: { Authorization: `Bearer ${accessToken}`, Accept: "application/vnd.api+json" } }
  );
  if (!res.ok) return null;
  const data = await res.json();
  const match = data.data?.find((c: any) => c.attributes?.email?.toLowerCase() === email.toLowerCase());
  return match ? match.id : null;
}

async function findContactGlobalId(accessToken: string, email: string): Promise<string | null> {
  const res = await fetch(
    `${KAJABI_API}/contacts?filter[search]=${encodeURIComponent(email)}&page[size]=100`,
    { headers: { Authorization: `Bearer ${accessToken}`, Accept: "application/vnd.api+json" } }
  );
  if (!res.ok) return null;
  const data = await res.json();
  const match = data.data?.find((c: any) => c.attributes?.email?.toLowerCase() === email.toLowerCase());
  return match ? match.id : null;
}

async function ensureContactOnTargetSite(accessToken: string, contactId: string, siteId: string): Promise<void> {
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
        relationships: { site: { data: { id: siteId, type: "sites" } } },
      },
    }),
  });

  if (!res.ok) {
    console.warn(`Could not move/update contact ${contactId} [${res.status}]: ${await res.text()}`);
  }
}

async function createContact(accessToken: string, name: string, email: string, siteId: string): Promise<string> {
  const res = await fetch(`${KAJABI_API}/contacts`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/vnd.api+json",
      Accept: "application/vnd.api+json",
    },
    body: JSON.stringify({
      data: {
        type: "contacts",
        attributes: { name: name || "", email, subscribed: true },
        relationships: { site: { data: { id: siteId, type: "sites" } } },
      },
    }),
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Create contact failed [${res.status}]: ${body}`);
  }
  const data = await res.json();
  return data.data.id;
}

async function getAllTagIds(accessToken: string, tagNames: string[]): Promise<Record<string, string>> {
  const result: Record<string, string> = {};
  let page = 1;
  const lowerNames = tagNames.map(n => n.toLowerCase());

  while (page <= 20) {
    const res = await fetch(`${KAJABI_API}/contact_tags?page[number]=${page}&page[size]=100`, {
      headers: { Authorization: `Bearer ${accessToken}`, Accept: "application/vnd.api+json" },
    });
    if (!res.ok) break;
    const data = await res.json();
    if (!data.data?.length) break;

    for (const tag of data.data) {
      const name = tag.attributes?.name?.toLowerCase();
      if (name && lowerNames.includes(name)) {
        result[name] = tag.id;
      }
    }

    if (Object.keys(result).length >= tagNames.length) break;
    page++;
  }
  return result;
}

async function addTagsToContact(accessToken: string, contactId: string, tagIds: string[]): Promise<void> {
  if (!tagIds.length) return;
  const res = await fetch(`${KAJABI_API}/contacts/${contactId}/relationships/tags`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/vnd.api+json",
      Accept: "application/vnd.api+json",
    },
    body: JSON.stringify({
      data: tagIds.map(id => ({ type: "contact_tags", id })),
    }),
  });
  if (!res.ok) {
    console.error(`Add tags failed for contact ${contactId}: ${await res.text()}`);
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Auth check — accept service role key or admin JWT
    const authHeader = req.headers.get("authorization");
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    const token = authHeader?.replace("Bearer ", "") || "";
    const isServiceRole = token === serviceRoleKey;

    if (!isServiceRole) {
      const adminClient = createClient(supabaseUrl, serviceRoleKey);
      const { data: { user }, error } = await adminClient.auth.getUser(token);
      if (error || user?.email !== "wilkinson.marshall@gmail.com") {
        return new Response(JSON.stringify({ error: "Unauthorized" }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 403,
        });
      }
    }

    const kajabiClientId = Deno.env.get("KAJABI_CLIENT_ID")!;
    const kajabiClientSecret = Deno.env.get("KAJABI_CLIENT_SECRET")!;

    // Get Kajabi auth + site
    const accessToken = await getAccessToken(kajabiClientId, kajabiClientSecret);
    const siteId = await getSiteId(accessToken);
    console.log(`Kajabi site ID: ${siteId}`);

    // Pre-fetch all tag IDs we need
    const tagNames = ["alp-fifteen-questions", "alp-free-preview", "alp-marketing-subscribed"];
    const tagMap = await getAllTagIds(accessToken, tagNames);
    console.log(`Found tags:`, JSON.stringify(tagMap));

    const missingTags = tagNames.filter(t => !tagMap[t.toLowerCase()]);
    if (missingTags.length) {
      console.warn(`Tags not found in Kajabi (create them first): ${missingTags.join(", ")}`);
    }

    // Fetch all non-unsubscribed leads, deduplicate by email
    const db = createClient(supabaseUrl, serviceRoleKey);
    const { data: leads, error: dbError } = await db
      .from("leads")
      .select("name, email, source")
      .eq("unsubscribed", false)
      .order("opted_in_at", { ascending: true });

    if (dbError) throw dbError;

    // Deduplicate — keep first occurrence per email
    const seen = new Set<string>();
    const uniqueLeads = (leads || []).filter(l => {
      const key = l.email.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });

    console.log(`Found ${leads?.length || 0} leads, ${uniqueLeads.length} unique emails to process`);

    const results = { processed: 0, created: 0, existing: 0, failed: 0, errors: [] as string[] };

    for (const lead of uniqueLeads) {
      try {
        // Find or create contact
        let contactId = await findContactByEmail(accessToken, lead.email, siteId);
        if (contactId) {
          await ensureContactOnTargetSite(accessToken, contactId, siteId);
          results.existing++;
        } else {
          try {
            contactId = await createContact(accessToken, lead.name, lead.email, siteId);
            results.created++;
          } catch (createErr: any) {
            if (createErr.message.includes("already been taken")) {
              const globalId = await findContactGlobalId(accessToken, lead.email);
              if (globalId) {
                contactId = globalId;
                await ensureContactOnTargetSite(accessToken, contactId, siteId);
                results.existing++;
              } else {
                throw createErr;
              }
            } else {
              throw createErr;
            }
          }
        }
        }

        // Determine which tags to apply
        const applyTagIds: string[] = [];
        const marketingTagId = tagMap["alp-marketing-subscribed"];
        if (marketingTagId) applyTagIds.push(marketingTagId);

        const sourceTag = lead.source === "fifteenquestions"
          ? "alp-fifteen-questions"
          : lead.source === "free-preview"
            ? "alp-free-preview"
            : null;
        if (sourceTag && tagMap[sourceTag.toLowerCase()]) {
          applyTagIds.push(tagMap[sourceTag.toLowerCase()]);
        }

        if (applyTagIds.length && contactId) {
          await addTagsToContact(accessToken, contactId, applyTagIds);
        }

        results.processed++;
        console.log(`✓ ${lead.email} (${contactId ? "tagged" : "skipped"})`);

        // Small delay to avoid rate limiting
        await new Promise(r => setTimeout(r, 200));
      } catch (err: any) {
        results.failed++;
        results.errors.push(`${lead.email}: ${err.message}`);
        console.error(`✗ ${lead.email}: ${err.message}`);
      }
    }

    console.log(`Backfill complete:`, JSON.stringify(results));

    return new Response(JSON.stringify(results), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (error: any) {
    console.error("backfill-kajabi error:", error.message);
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});
