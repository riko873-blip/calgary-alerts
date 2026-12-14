// /api/transit : passes through Calgary Transit's GTFS-realtime trip updates (City of Calgary Open Data),
// cached for 30 seconds so every visitor shares one download. The browser decodes it.
const SRC = 'https://data.calgary.ca/download/gs4m-mdc2/application%2Foctet-stream';
export async function onRequestGet({ request, waitUntil }) {
  const key = new Request(new URL('/api/transit', request.url));
  const hit = await caches.default.match(key); if (hit) return hit;
  const r = await fetch(SRC, { headers: { 'User-Agent': 'CommunityInfoYYC/1.0' } });
  if (!r.ok) return new Response('upstream ' + r.status, { status: 502, headers: { 'Access-Control-Allow-Origin': '*' } });
  const res = new Response(r.body, { headers: { 'Content-Type': 'application/octet-stream', 'Cache-Control': 'public, max-age=30', 'Access-Control-Allow-Origin': '*' } });
  waitUntil(caches.default.put(key, res.clone()));
  return res;
}
