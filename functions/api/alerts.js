// /api/alerts : citywide conditions for Calgary, cached for 10 minutes.
//  - Environment Canada weather warnings and current conditions (city RSS feed for Calgary, ab-52)
//  - Air Quality Health Index observations near Calgary (MSC GeoMet OGC API)
//  - City of Calgary fire ban / advisory status line (no open feed exists, so the public page is read)
const UA = { 'User-Agent': 'CommunityInfoYYC/1.0' };
const strip = s => String(s || '').replace(/<!\[CDATA\[|\]\]>/g, '').replace(/<[^>]*>/g, ' ').replace(/&nbsp;|&#160;/g, ' ').replace(/&deg;|&#176;|&#xB0;|&#xb0;/g, '°').replace(/&amp;/g, '&').replace(/&#8217;/g, '’').replace(/\s+/g, ' ').trim();
async function weather() {
  const r = await fetch('https://weather.gc.ca/rss/city/ab-52_e.xml', { headers: UA });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  const x = await r.text();
  const entries = (x.match(/<entry>[\s\S]*?<\/entry>/g) || []).map(e => ({
    title: strip((e.match(/<title[^>]*>([\s\S]*?)<\/title>/) || [])[1]),
    cat: (e.match(/<category[^>]*term="([^"]+)"/) || [])[1] || '',
    summary: strip((e.match(/<summary[^>]*>([\s\S]*?)<\/summary>/) || [])[1]).slice(0, 500),
    link: (e.match(/<link[^>]*href="([^"]+)"/) || [])[1] || '',
  }));
  const warnings = entries.filter(e => /warning|watch/i.test(e.cat)).filter(e => !/^no watches or warnings/i.test(e.title));
  const current = entries.find(e => /current conditions/i.test(e.cat));
  const forecast = entries.filter(e => /weather forecasts/i.test(e.cat)).slice(0, 2);
  return { warnings, current, forecast };
}
async function aqhi() {
  const q = new URLSearchParams({ f: 'json', bbox: '-114.35,50.85,-113.85,51.25', sortby: '-observation_datetime', limit: '20' });
  const r = await fetch('https://api.weather.gc.ca/collections/aqhi-observations-realtime/items?' + q, { headers: UA });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  const j = await r.json();
  const obs = (j.features || []).map(f => f.properties || {}).filter(p => p.aqhi != null);
  if (!obs.length) return null;
  const latest = obs[0].observation_datetime;
  const now = obs.filter(o => o.observation_datetime === latest);
  return { aqhi: Math.max(...now.map(o => +o.aqhi)), stations: now.map(o => ({ name: o.location_name_en, aqhi: +o.aqhi })), time: latest };
}
async function fireban() {
  const r = await fetch('https://www.calgary.ca/safety/fire-bans.html', { headers: UA });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  const t = strip((await r.text()).replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' '));
  const m = t.match(/(?:current status|status)\s*:?\s*((?:no |a )?fire (?:ban|restriction|advisory)[^.]{0,60}?(?:in effect|lifted|declared|issued)?)(?=[.\s])/i)
    || t.match(/((?:there is )?(?:currently )?(?:no )?fire (?:ban|restriction|advisory) (?:is )?(?:currently )?(?:in effect|in place|lifted))/i);
  return m ? m[1].trim() : null;
}
export async function onRequestGet({ request, waitUntil }) {
  const key = new Request(new URL('/api/alerts', request.url));
  const hit = await caches.default.match(key); if (hit) return hit;
  const [w, a, f] = await Promise.allSettled([weather(), aqhi(), fireban()]);
  const body = {
    checked: new Date().toISOString(),
    weather: w.status === 'fulfilled' ? w.value : null, weatherError: w.reason?.message,
    aqhi: a.status === 'fulfilled' ? a.value : null, aqhiError: a.reason?.message,
    fireban: f.status === 'fulfilled' ? f.value : null, firebanError: f.reason?.message,
  };
  const res = new Response(JSON.stringify(body), { headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=600', 'Access-Control-Allow-Origin': '*' } });
  if (body.weather || body.aqhi) waitUntil(caches.default.put(key, res.clone()));
  return res;
}
