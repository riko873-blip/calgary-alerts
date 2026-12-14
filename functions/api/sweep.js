// /api/sweep?lat=..&lon=.. : street cleaning schedule for streets within 60 m, from the City's
// public street sweeping map service (gis.calgary.ca SweepRoutes). Cached for an hour.
export async function onRequestGet({ request, waitUntil }) {
  const u = new URL(request.url);
  const lat = (+u.searchParams.get('lat')).toFixed(4), lon = (+u.searchParams.get('lon')).toFixed(4);
  if (!isFinite(lat) || !isFinite(lon)) return new Response('{"error":"lat and lon required"}', { status: 400 });
  const key = new Request(`${u.origin}/api/sweep?lat=${lat}&lon=${lon}`);
  const hit = await caches.default.match(key); if (hit) return hit;
  const q = new URLSearchParams({ geometry: `${lon},${lat}`, geometryType: 'esriGeometryPoint', inSR: '4326', spatialRel: 'esriSpatialRelIntersects', distance: '60', units: 'esriSRUnit_Meter', outFields: 'FULL_NAME,ROUTE_NM,SCHEDULED_DT,COMPLETED_DT,DAY_NIGHT,PARK_BAN_YN,DURATION,LAST_UPD_DT', returnGeometry: 'false', f: 'json' });
  const r = await fetch('https://gis.calgary.ca/arcgis/rest/services/pub_CalgaryDotCa/SweepRoutes/MapServer/0/query?' + q, { headers: { 'User-Agent': 'CommunityInfoYYC/1.0' } });
  const res = new Response(await r.text(), { status: r.status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=3600', 'Access-Control-Allow-Origin': '*' } });
  if (r.ok) waitUntil(caches.default.put(key, res.clone()));
  return res;
}
