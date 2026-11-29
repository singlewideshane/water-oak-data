import { getStore } from "@netlify/blobs";
const ok = (id) => /^[a-z0-9-]{1,80}$/.test(id);
export default async (req) => {
  const store = getStore({ name: "video-views", consistency: "strong" });
  const url = new URL(req.url);
  const h = { "content-type": "application/json", "cache-control": "no-store" };
  if (req.method === "POST") {
    const id = url.searchParams.get("id") || "";
    if (!ok(id)) return new Response('{"error":"bad id"}', { status: 400, headers: h });
    const n = (parseInt(await store.get(id), 10) || 0) + 1;
    await store.set(id, String(n));
    return new Response(JSON.stringify({ id, views: n }), { headers: h });
  }
  const ids = (url.searchParams.get("ids") || "").split(",").filter(ok).slice(0, 50);
  const out = {};
  for (const id of ids) out[id] = parseInt(await store.get(id), 10) || 0;
  return new Response(JSON.stringify(out), { headers: h });
};
export const config = { path: "/api/video-views" };
