// /api/alerts : citywide conditions for Calgary, cached for 10 minutes.
//  - Environment Canada weather warnings and current conditions (city RSS feed for Calgary, ab-52)
//  - Air Quality Health Index observations near Calgary (MSC GeoMet OGC API)
//  - City of Calgary fire ban / advisory status line (no open feed exists, so the public page is read)
const UA = { 'User-Agent': 'CommunityInfoYYC/1.0' };
const strip = s => String(s || '').replace(/<!\[CDATA\[|\]\]>/g, '').replace(/<[^>]*>/g, ' ').replace(/&nbsp;|&#160;/g, ' ').replace(/&deg;|&#176;|&#xB0;|&#xb0;/g, '°').replace(/&amp;/g, '&').replace(/&#8217;/g, '’').replace(/\s+/g, ' ').trim();
const pick = (o, ...ks) => { for (const k of ks) { const v = k.split('.').reduce((x, y) => x == null ? x : x[y], o); if (v != null && v !== '') return typeof v === 'object' && 'en' in v ? v.en : v; } return null; };
async function weather(debug) {
  const BB = 'bbox=-114.25,50.9,-113.9,51.2';
  const [cp, al] = await Promise.all([
    fetch('https://api.weather.gc.ca/collections/citypageweather-realtime/items?f=json&lang=en&limit=10&' + BB, { headers: UA }).then(r => r.ok ? r.json() : Promise.reject(new Error('citypage HTTP ' + r.status))),
    fetch('https://api.weather.gc.ca/collections/weather-alerts/items?f=json&lang=en&limit=50&' + BB, { headers: UA }).then(r => r.ok ? r.json() : null).catch(() => null)]);
  const feats = cp.features || [];
  const f = feats.find(x => /calgary/i.test(JSON.stringify(x.properties?.name || x.properties?.identifier || x.id || ''))) || feats[0];
  const p = f?.properties || {};
  const cc = p.currentConditions || {};
  const temp = pick(cc, 'temperature.value', 'temperature');
  const current = { title: temp != null ? `${Math.round(+(temp.en ?? temp))}°C` : '', summary: 'Condition: ' + (pick(cc, 'condition') || '') };
  let warnings = [];
  for (const a of (al?.features || [])) {
    const q = a.properties || {};
    const title = pick(q, 'alert_name_en', 'alert_name', 'headline', 'event');
    if (!title || /ended|cancel/i.test(pick(q, 'status_en', 'status') || '')) continue;
    warnings.push({ title: String(title).replace(/^\w/, c => c.toUpperCase()), summary: String(pick(q, 'descrip_en', 'description', 'alert_text_en') || '').replace(/\s+/g, ' ').slice(0, 500), link: 'https://weather.gc.ca/warnings/index_e.html?prov=ab', type: pick(q, 'alert_type', 'alert_type_en') || '' });
  }
  const seen = new Set(); warnings = warnings.filter(w => !seen.has(w.title) && seen.add(w.title));
  for (const w of (Array.isArray(p.warnings) ? p.warnings : [])) { const t = pick(w, 'description', 'type'); if (t && !seen.has(t)) { seen.add(t); warnings.push({ title: t, summary: '', link: pick(w, 'url') || '' }); } }
  const out = { warnings, current };
  if (debug) out.debug = { cpKeys: Object.keys(p), cc, sampleAlert: al?.features?.[0]?.properties, n: feats.length, names: feats.map(x => x.properties?.name) };
  return out;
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
async function fireban(debug) {
  const r = await fetch('https://www.calgary.ca/safety/fire-bans.html', { headers: UA });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  const t = strip((await r.text()).replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' '));
  const m = t.match(/(there is currently no fire[^.]{0,120}\.)/i) || t.match(/([^.]{0,80}\bfire (?:ban|advisory|restriction)s? (?:is |are )?(?:now |currently )?(?:in effect|in place|issued|declared)[^.]{0,80}\.)/i);
  if (m && /there is currently no/i.test(m[1])) return 'No fire ban or advisory in effect';
  if (debug && !m) { const i = t.search(/fire (ban|advisory|restriction)/i); return 'DEBUG: ' + t.slice(Math.max(0, i - 300), i + 500); }
  return m ? m[1].replace(/^.*?\b(?=(?:a|an|the)\s[^.]*fire)/i, '').trim() : null;
}
export async function onRequestGet({ request, waitUntil }) {
  const key = new Request(new URL('/api/alerts?v=2', request.url));
  const debug = new URL(request.url).searchParams.has('debug');
  const hit = !debug && await caches.default.match(key); if (hit) return hit;
  const [w, a, f] = await Promise.allSettled([weather(debug), aqhi(), fireban(debug)]);
  const body = {
    checked: new Date().toISOString(),
    weather: w.status === 'fulfilled' ? w.value : null, weatherError: w.reason?.message,
    aqhi: a.status === 'fulfilled' ? a.value : null, aqhiError: a.reason?.message,
    fireban: f.status === 'fulfilled' ? f.value : null, firebanError: f.reason?.message,
  };
  const res = new Response(JSON.stringify(body), { headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=600', 'Access-Control-Allow-Origin': '*' } });
  if (!debug && (body.weather || body.aqhi)) waitUntil(caches.default.put(key, res.clone()));
  return res;
}
