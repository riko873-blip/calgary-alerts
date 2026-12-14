// /api/reps?lat=..&lon=.. : elected representatives for a point, from Open North's Represent API.
// Cached for a day per ~10 m spot.
export async function onRequestGet({ request, waitUntil }) {
  const u = new URL(request.url);
  const lat = (+u.searchParams.get('lat')).toFixed(4), lon = (+u.searchParams.get('lon')).toFixed(4);
  if (!isFinite(lat) || !isFinite(lon)) return new Response('{"error":"lat and lon required"}', { status: 400 });
  const key = new Request(`${u.origin}/api/reps?lat=${lat}&lon=${lon}`);
  const hit = await caches.default.match(key); if (hit) return hit;
  const r = await fetch(`https://represent.opennorth.ca/representatives/?point=${lat},${lon}&limit=50`, { headers: { 'User-Agent': 'CommunityInfoYYC/1.0' } });
  const res = new Response(await r.text(), { status: r.status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=86400', 'Access-Control-Allow-Origin': '*' } });
  if (r.ok) waitUntil(caches.default.put(key, res.clone()));
  return res;
}
