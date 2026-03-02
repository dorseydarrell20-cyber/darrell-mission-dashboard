import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const NOTION_API = "https://api.notion.com/v1";
const NOTION_VERSION = "2022-06-28";

const PACK_KEYWORDS: Record<string, string[]> = {
  builder: ["build", "code", "dev", "ship", "deploy", "fix", "bug", "feature", "engineer", "program", "debug", "refactor", "test", "api"],
  revenue: ["revenue", "money", "income", "monetize", "automat", "pipeline", "sell", "pricing", "profit", "finance", "fba", "amazon"],
  creator: ["content", "create", "hook", "angle", "post", "hermes", "social", "media", "newsletter", "blog", "video", "signal"],
  artist: ["music", "lyric", "freestyle", "write", "song", "beat", "rap", "scheme", "rhyme", "art", "listen", "practice"],
  body: ["workout", "exercise", "gym", "walk", "yoga", "stretch", "meal", "eat", "health", "body", "mobility", "fitness", "run"],
  systems: ["system", "review", "plan", "brief", "wrap", "organize", "journal", "reflect", "morning", "evening", "check-in", "admin"],
};

const DONE_STATUSES = ["done", "complete", "completed", "finished", "closed"];

function classifyPack(title: string, manualPack?: string): string {
  if (manualPack) {
    const lower = manualPack.toLowerCase();
    for (const [pack, _] of Object.entries(PACK_KEYWORDS)) {
      if (lower === pack) return pack;
    }
  }

  const lower = title.toLowerCase();
  let bestPack = "systems";
  let bestScore = 0;

  for (const [pack, keywords] of Object.entries(PACK_KEYWORDS)) {
    let score = 0;
    for (const kw of keywords) {
      if (lower.includes(kw)) score++;
    }
    if (score > bestScore) {
      bestScore = score;
      bestPack = pack;
    }
  }

  return bestPack;
}

function extractTitle(page: any, titlePropName: string): string {
  const prop = page.properties[titlePropName];
  if (!prop || !prop.title) return "Untitled";
  return prop.title.map((t: any) => t.plain_text).join("") || "Untitled";
}

function extractStatus(page: any, statusPropName: string | null): { status: string; done: boolean } {
  if (!statusPropName) {
    return { status: "unknown", done: false };
  }

  const prop = page.properties[statusPropName];
  if (!prop) return { status: "unknown", done: false };

  let statusName = "unknown";

  if (prop.type === "status" && prop.status) {
    statusName = prop.status.name || "unknown";
  } else if (prop.type === "select" && prop.select) {
    statusName = prop.select.name || "unknown";
  } else if (prop.type === "checkbox") {
    statusName = prop.checkbox ? "Done" : "Not started";
    return { status: statusName, done: prop.checkbox };
  }

  const done = DONE_STATUSES.includes(statusName.toLowerCase());
  return { status: statusName, done };
}

function extractManualPack(page: any): string | undefined {
  for (const [name, prop] of Object.entries(page.properties) as [string, any][]) {
    if (["pack", "category"].includes(name.toLowerCase())) {
      if (prop.type === "select" && prop.select) {
        return prop.select.name;
      }
    }
  }
  return undefined;
}

Deno.serve(async (req: Request) => {
  // CORS headers — restrict to allowed origins via env var, fallback to * for local dev
  const allowedOrigin = Deno.env.get("ALLOWED_ORIGIN") || "*";
  const corsHeaders = {
    "Access-Control-Allow-Origin": allowedOrigin,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
  };

  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  // Authenticate requests using a shared API key
  const API_KEY = Deno.env.get("SYNC_API_KEY");
  if (API_KEY) {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader || authHeader !== `Bearer ${API_KEY}`) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
  }

  const NOTION_TOKEN = Deno.env.get("NOTION_TOKEN");
  if (!NOTION_TOKEN) {
    return new Response(JSON.stringify({ error: "NOTION_TOKEN not configured" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  let databaseId: string;
  try {
    const body = await req.json();
    databaseId = body.database_id;
    if (!databaseId) throw new Error("missing database_id");
    // Validate format: 32 hex chars (with or without dashes)
    const stripped = databaseId.replace(/-/g, "");
    if (!/^[a-f0-9]{32}$/.test(stripped)) {
      throw new Error("invalid database_id format");
    }
    databaseId = stripped;
  } catch (e: any) {
    return new Response(JSON.stringify({ error: e?.message || "Request body must include a valid database_id" }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  try {
    // Fetch database schema to detect title and status properties
    const dbRes = await fetch(`${NOTION_API}/databases/${databaseId}`, {
      headers: {
        "Authorization": `Bearer ${NOTION_TOKEN}`,
        "Notion-Version": NOTION_VERSION,
      },
    });

    if (!dbRes.ok) {
      const err = await dbRes.text();
      return new Response(JSON.stringify({ error: `Notion DB fetch failed: ${dbRes.status}`, details: err }), {
        status: dbRes.status,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const dbData = await dbRes.json();
    const props = dbData.properties;

    // Auto-detect title property
    let titlePropName = "Name";
    for (const [name, prop] of Object.entries(props) as [string, any][]) {
      if (prop.type === "title") {
        titlePropName = name;
        break;
      }
    }

    // Auto-detect status property
    let statusPropName: string | null = null;
    for (const [name, prop] of Object.entries(props) as [string, any][]) {
      if (prop.type === "status" || (prop.type === "select" && name.toLowerCase().includes("status"))) {
        statusPropName = name;
        break;
      }
      if (prop.type === "checkbox" && name.toLowerCase().includes("done")) {
        statusPropName = name;
        break;
      }
    }

    // Query all pages with pagination
    const allPages: any[] = [];
    let startCursor: string | undefined = undefined;
    let hasMore = true;

    while (hasMore) {
      const queryBody: any = { page_size: 100 };
      if (startCursor) queryBody.start_cursor = startCursor;

      const queryRes = await fetch(`${NOTION_API}/databases/${databaseId}/query`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${NOTION_TOKEN}`,
          "Notion-Version": NOTION_VERSION,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(queryBody),
      });

      if (!queryRes.ok) {
        const err = await queryRes.text();
        return new Response(JSON.stringify({ error: `Notion query failed: ${queryRes.status}`, details: err }), {
          status: queryRes.status,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const queryData = await queryRes.json();
      allPages.push(...queryData.results);
      hasMore = queryData.has_more;
      startCursor = queryData.next_cursor;
    }

    // Transform pages into tasks
    const tasks = allPages.map((page: any) => {
      const name = extractTitle(page, titlePropName);
      const { status, done } = extractStatus(page, statusPropName);
      const manualPack = extractManualPack(page);
      const pack = classifyPack(name, manualPack);

      return {
        notionId: page.id,
        name,
        pack,
        status,
        done,
        lastEdited: page.last_edited_time,
        url: page.url,
      };
    });

    return new Response(JSON.stringify({ tasks, syncedAt: new Date().toISOString() }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json", "Connection": "keep-alive" },
    });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message || "Internal error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
