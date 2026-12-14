// /api/boundary?path=/boundaries/<set>/<id>/ : an electoral boundary shape (GeoJSON) from Open North's Represent API.
// Cached for a week.
export async function onRequestGet({ request, waitUntil }) {
  const u = new URL(request.url);
  const path = u.searchParams.get('path') || '';
  if (!/^\/boundaries\/[a-z0-9-]+\/[a-z0-9-]+\/$/i.test(path)) return new Response('{"error":"bad path"}', { status: 400, headers: { 'Content-Type': 'application/json' } });
  const key = new Request(`${u.origin}/api/boundary?path=${encodeURIComponent(path)}`);
  const hit = await caches.default.match(key); if (hit) return hit;
  const r = await fetch(`https://represent.opennorth.ca${path}simple_shape`, { headers: { 'User-Agent': 'CommunityInfoYYC/1.0' } });
  const res = new Response(await r.text(), { status: r.status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=604800', 'Access-Control-Allow-Origin': '*' } });
  if (r.ok) waitUntil(caches.default.put(key, res.clone()));
  return res;
}
