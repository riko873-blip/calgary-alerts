// Community Info YYC service worker: lets the site install as an app and open offline.
// Pages and our own files: network first (always fresh), falling back to the last copy when offline.
// Live data (City open data, /api/*, maps, other sites) is never cached here.
const CACHE='yyc-shell-v2';
const SHELL=['/','/impacts','/events','/news','/services','/profile','/amenities','/officials','/property','/realestate','/links',
 '/site.js','/default.js','/yyc.js','/autocomplete.js','/info.js','/config.js','/app.css','/home.js','/notices.js','/fonts/atkinson-next.woff2','/icons/ui.svg','/icons/mark.svg','/manifest.webmanifest','/icons/icon-192.png','/icons/icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>Promise.all(SHELL.map(u=>fetch(u).then(r=>r.ok&&!r.redirected&&c.put(u,r)).catch(()=>{})))));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url);
 if(r.method!=='GET'||u.origin!==location.origin||u.pathname.startsWith('/api/'))return;
 e.respondWith(fetch(r).then(res=>{if(res.ok&&res.type==='basic'&&!res.redirected){const c=res.clone();caches.open(CACHE).then(k=>k.put(r,c))}return res})
  .catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||(r.mode==='navigate'?caches.match('/'):Response.error()))));
});
