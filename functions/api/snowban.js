// /api/snowban : the "Current status" line from the City's snow and ice page (no open feed exists).
// Cached for 10 minutes.
export async function onRequestGet({ request, waitUntil }) {
  const key = new Request(new URL('/api/snowban', request.url));
  const hit = await caches.default.match(key); if (hit) return hit;
  let status = null, error = null;
  try {
    const r = await fetch('https://www.calgary.ca/roads/conditions/snow-ice.html', { headers: { 'User-Agent': 'CommunityInfoYYC/1.0' } });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const t = (await r.text()).replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ');
    const m = t.match(/Current status:?\s*([^.|]{3,80}?)(?=\s{0,2}(?:[A-Z][a-z]+ [a-z]|\.|$))/) || t.match(/(Parking ban (?:not )?(?:declared|in effect)[^.]{0,60})/i);
    status = m ? m[1].trim() : null;
    if (!status) error = 'status not found';
  } catch (e) { error = e.message; }
  const res = new Response(JSON.stringify({ status, error, checked: new Date().toISOString() }), { headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=600', 'Access-Control-Allow-Origin': '*' } });
  if (status) waitUntil(caches.default.put(key, res.clone()));
  return res;
}
