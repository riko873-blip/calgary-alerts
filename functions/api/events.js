// Cloudflare Pages Function: /api/events?days=30
// Reads public event calendars that other Calgary organizations publish through
// The Events Calendar's public REST API, trims them, and caches the result for an hour.
const FEEDS = [
  { src: 'Downtown Calgary', base: 'https://exploredowntownyyc.com/wp-json/tribe/events/v1/events', maxPages: 20 },
  { src: 'UCalgary Students\' Union', base: 'https://su.ucalgary.ca/wp-json/tribe/events/v1/events', maxPages: 4 },
];
const clean = s => String(s || '').replace(/<[^>]*>/g, ' ').replace(/&#8211;|&ndash;/g, '–').replace(/&#8217;|&rsquo;/g, '’').replace(/&amp;/g, '&').replace(/&#0?38;/g, '&').replace(/&quot;/g, '"').replace(/&#039;|&#39;/g, "'").replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
const ymd = d => d.toISOString().slice(0, 10);

async function getJSON(url) {
  const r = await fetch(url, { headers: { Accept: 'application/json', 'User-Agent': 'CommunityInfoYYC/1.0 (event listing)' }, cf: { cacheTtl: 1800 } });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  return r.json();
}

async function readFeed(f, days) {
  const now = new Date(), end = new Date(Date.now() + days * 864e5);
  const q = p => `${f.base}?per_page=50&page=${p}&start_date=${ymd(now)}%2000:00:00&end_date=${ymd(end)}%2023:59:59`;
  const first = await getJSON(q(1));
  const pages = Math.min(first.total_pages || 1, f.maxPages);
  const rest = await Promise.all(Array.from({ length: pages - 1 }, (_, i) => getJSON(q(i + 2)).catch(() => ({ events: [] }))));
  const out = [];
  for (const e of [first, ...rest].flatMap(x => x.events || [])) {
    const v = e.venue && !Array.isArray(e.venue) ? e.venue : {};
    out.push({
      src: f.src, title: clean(e.title), start: e.start_date, end: e.end_date, allDay: !!e.all_day, url: e.url,
      venue: clean(v.venue), addr: clean(v.address), city: clean(v.city),
      lat: v.geo_lat ? +v.geo_lat : null, lon: v.geo_lng ? +v.geo_lng : null,
      cats: (e.categories || []).map(c => clean(c.name)), cost: clean(e.cost),
    });
  }
  return out;
}

export async function onRequestGet({ request, waitUntil }) {
  const u = new URL(request.url);
  const days = Math.min(Math.max(parseInt(u.searchParams.get('days')) || 30, 1), 90);
  const key = new Request(`${u.origin}/api/events?days=${days}`);
  const cache = caches.default;
  const hit = await cache.match(key);
  if (hit) return hit;
  const results = await Promise.all(FEEDS.map(f => readFeed(f, days).then(ev => ({ ok: true, f, ev })).catch(e => ({ ok: false, f, err: e.message }))));
  const body = JSON.stringify({
    updated: new Date().toISOString(),
    sources: results.map(r => ({ name: r.f.src, ok: r.ok, count: r.ok ? r.ev.length : 0, error: r.err })),
    events: results.flatMap(r => r.ok ? r.ev : []),
  });
  const res = new Response(body, { headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'public, max-age=3600', 'Access-Control-Allow-Origin': '*' } });
  if (results.some(r => r.ok)) waitUntil(cache.put(key, res.clone()));
  return res;
}
