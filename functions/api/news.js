// Cloudflare Pages Function: /api/news
// The City newsroom RSS can't be read cross-site from the browser, so this reads it here and caches it for 15 minutes.
const FEED = 'https://newsroom.calgary.ca/tagfeed/en/tags/city__news';
const pick = (x, t) => { const m = x.match(new RegExp(`<${t}[^>]*>([\\s\\S]*?)</${t}>`, 'i')); return m ? m[1].replace(/^<!\[CDATA\[|\]\]>$/g, '').trim() : ''; };
const text = s => s.replace(/<!\[CDATA\[|\]\]>/g, '').replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&#8217;|&rsquo;/g, '’').replace(/&#8211;|&ndash;/g, '–').replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' ').trim();
export async function onRequestGet({ request, waitUntil }) {
  const key = new Request(new URL('/api/news', request.url));
  const hit = await caches.default.match(key);
  if (hit) return hit;
  let items = [], error = null;
  try {
    const r = await fetch(FEED, { headers: { 'User-Agent': 'CommunityInfoYYC/1.0 (news reader)' } });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const xml = await r.text();
    items = (xml.match(/<item[\s>][\s\S]*?<\/item>/gi) || []).map(it => {
      const img = (it.match(/<(?:media:content|media:thumbnail|enclosure)[^>]*url="([^"]+)"/i) || [])[1] || (pick(it, 'description').match(/<img[^>]*src="([^"]+)"/i) || [])[1] || '';
      return { title: text(pick(it, 'title')), link: text(pick(it, 'link')), date: text(pick(it, 'pubDate')), desc: text(pick(it, 'description')).slice(0, 400), cats: (it.match(/<category[^>]*>[\s\S]*?<\/category>/gi) || []).map(c => text(c)), img };
    });
  } catch (e) { error = e.message; }
  const res = new Response(JSON.stringify({ updated: new Date().toISOString(), error, items }), { headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'public, max-age=900', 'Access-Control-Allow-Origin': '*' } });
  if (items.length) waitUntil(caches.default.put(key, res.clone()));
  return res;
}
