// Shared by every page. Loaded in <head> after default.js.
// 1. Light/dark mode, remembered on this device (localStorage yycTheme).
// 2. Shareable links: ?addr=…&radius=…&days=… (and &show=… on Community Impacts) open the page
//    already searched, and a "Copy Link" button builds that link from the current search.
(function(){
const root=document.documentElement;
const ROOT=(()=>{try{return new URL('.',document.currentScript.src)}catch(e){return new URL('./',location.href)}})();
let theme='';try{theme=localStorage.getItem('yycTheme')||''}catch(e){}
if(theme)root.dataset.theme=theme;
const isDark=()=>root.dataset.theme?root.dataset.theme==='dark':matchMedia('(prefers-color-scheme: dark)').matches;

// --- shared link in the address bar wins over the saved and default address for this visit ---
const P=new URLSearchParams(location.search);
const params={};for(const k of ['addr','radius','days','show','type'])if(P.get(k))params[k]=P.get(k);
if(params.addr){try{
 localStorage.setItem('yycTaxAddr',params.addr);
 const a=JSON.parse(localStorage.getItem('yycAlerts')||'{}');a.addr=params.addr;
 if(params.radius)a.radius=params.radius;if(params.days)a.days=params.days;
 localStorage.setItem('yycAlerts',JSON.stringify(a));
}catch(e){}}
// Shared "pick one or more" chips: nothing picked = show everything.
window.YYC_CHIPS=(el,items,sel,onChange)=>{
 const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 el.innerHTML=`<div class="selhint">${sel.size?`<b>${sel.size} selected</b><button type="button" data-clear="1">Clear Selection</button>`:'Showing everything. Click one or more to narrow it down.'}</div>`+
  items.map(i=>`<button type="button" class="selchip${sel.size&&!sel.has(i.k)?' dim':''}" data-k="${esc(i.k)}" aria-pressed="${sel.has(i.k)}" style="--c:${i.c}"><span class="ck">${sel.has(i.k)?'✓':''}</span>${esc(i.k)} <b>${i.n??''}</b></button>`).join('');
 for(const b of el.querySelectorAll('button'))b.onclick=()=>{if(b.dataset.clear)sel.clear();else sel.has(b.dataset.k)?sel.delete(b.dataset.k):sel.add(b.dataset.k);onChange()}};
window.YYC_SHARE={params,
 // Pages call this before their first automatic search so the link's area and time window apply.
 apply(){for(const k of ['radius','days','type']){const el=document.getElementById(k);if(el&&params[k]!=null){el.value=params[k];}}
  const a=document.getElementById('addr');if(a&&params.addr)a.value=params.addr},
 link(){const u=new URL(location.origin+location.pathname);const v=id=>{const el=document.getElementById(id);return el&&el.value?String(el.value).trim():''};
  if(v('addr'))u.searchParams.set('addr',v('addr'));
  for(const k of ['radius','days','type'])if(v(k))u.searchParams.set(k,v(k));
  if(typeof window.YYC_SHARE_EXTRA==='function'){const x=window.YYC_SHARE_EXTRA()||{};for(const k in x)if(x[k])u.searchParams.set(k,x[k])}
  return u.toString()}};

const css=`/* Higher-contrast light mode (dark values unchanged) */
html:root{--bg:light-dark(#eef0e6,#0d1c24);--panel:light-dark(#ffffff,#13262f);--ink:light-dark(#0c1a22,#e6eff2);--mute:light-dark(#3b4a52,#93a7b0);--line:light-dark(#b4bfb2,#23404c);--sea:light-dark(#a9d6e5,#123542);--accent:light-dark(#b00d67,#e0378f)}
:root:not([data-theme=dark]) body :is(.tile,.g,li.item,.card,.wxw,.quick a,.safe,.rep,.box,.panel){box-shadow:0 1px 2px #0c1a2214,0 1px 0 #0c1a220a}
@media(prefers-color-scheme:dark){:root:not([data-theme]) body :is(.tile,.g,li.item,.card,.wxw,.quick a,.safe,.rep,.box,.panel){box-shadow:none}}
/* Dark map tiles follow the page theme (one filter on the tiles only, never on their container) */
:root[data-theme=dark] .leaflet-tile{filter:invert(1) hue-rotate(180deg) brightness(.9) contrast(.9)!important}
@media(prefers-color-scheme:dark){:root:not([data-theme]) .leaflet-tile{filter:invert(1) hue-rotate(180deg) brightness(.9) contrast(.9)}}
:root[data-theme=light] .leaflet-tile{filter:none!important}
nav.tabs{align-items:center;gap:2px 4px!important}
nav.tabs>a{padding:6px 9px!important;font-size:13.5px!important}
.sitetools{margin-left:auto;display:flex;gap:6px}
.sitetools button{font:inherit;font-size:14px;font-weight:700;min-height:34px;padding:0 12px;border-radius:999px;border:1px solid color-mix(in srgb,var(--ink) 25%,transparent);background:transparent;color:var(--ink);cursor:pointer;display:flex;align-items:center;gap:6px;text-transform:capitalize}
.sitetools button:hover{background:color-mix(in srgb,var(--ink) 10%,transparent)}
.sitetoast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:var(--ink);color:var(--bg);padding:10px 16px;border-radius:999px;font-weight:700;font-size:14px;z-index:3000;box-shadow:0 6px 20px #0004}
@media(max-width:640px){.sitetools{margin-left:0;width:100%}}
.selchip{display:inline-flex!important;align-items:center;gap:7px;opacity:1!important;background:var(--panel)!important;color:var(--ink)!important;border:1px solid var(--line)!important}
.selchip .ck{width:16px;height:16px;border-radius:50%;background:var(--c);color:#fff;font-size:11px;font-weight:900;display:grid;place-items:center;line-height:1;transform:scale(.7)}
.selchip[aria-pressed=true]{background:color-mix(in srgb,var(--c) 18%,var(--panel))!important;border-color:var(--c)!important;font-weight:800}
.selchip[aria-pressed=true] .ck{transform:none}
.selchip.dim{color:var(--mute)!important}
.selhint{flex-basis:100%;font-size:13px;color:var(--mute);display:flex;gap:10px;align-items:center}
.selhint b{color:var(--ink)}
.selhint button{font:inherit;font-size:13px;font-weight:700;background:none!important;border:0!important;padding:0;min-height:0!important;color:var(--accent);text-decoration:underline;cursor:pointer}
/* Mobile: page tabs collapse into a menu button */
.navtoggle{display:none}
@media(max-width:700px){
 nav.tabs{flex-wrap:wrap}
 nav.tabs .navtoggle{display:flex;align-items:center;gap:8px;font:inherit;font-size:15px;font-weight:800;min-height:40px;padding:0 14px;border-radius:999px;border:1px solid color-mix(in srgb,var(--ink) 30%,transparent);background:var(--ink);color:var(--bg);cursor:pointer;text-transform:capitalize}
 nav.tabs>a{display:none}
 nav.tabs.open>a{display:block;flex-basis:100%;padding:10px 14px!important;font-size:16px!important;border-radius:10px}
 nav.tabs.open{background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:6px;box-shadow:0 8px 24px #0002}
 nav.tabs.open .navtoggle{order:-1}
 .sitetools{margin-left:auto!important;width:auto!important}
 .sitetools button .tx{display:none}
}
/* Header: page intro on the left, Calgary conditions on the right */
.hrow2{display:flex;flex-wrap:wrap;gap:10px 28px;align-items:flex-start}
.hrow2>.hmain{flex:1 1 560px;min-width:0}
.hrow2>.hside{flex:0 1 600px;margin-left:auto;padding-top:6px}
.wxw{display:grid;grid-template-columns:repeat(4,auto);gap:4px 18px;align-items:start;background:color-mix(in srgb,var(--panel) 70%,transparent);border:1px solid var(--line);border-radius:14px;padding:10px 14px}
.wxw .c{display:grid;gap:1px;min-width:0}
.wxw .l{font-size:12px;color:var(--mute);font-weight:700;text-transform:capitalize}
.wxw .v{font-size:19px;font-weight:800;line-height:1.15}
.wxw .s{font-size:12px;color:var(--mute)}
.wxw a{color:var(--accent);font-weight:700;font-size:12px}
.wxw .aq{display:inline-grid;place-items:center;min-width:26px;height:24px;border-radius:7px;color:#fff;font-size:15px;margin-right:6px;padding:0 5px}
@media(max-width:700px){.hrow2>.hside{flex-basis:100%;padding-top:0}.wxw{grid-template-columns:1fr 1fr;gap:6px 14px;padding:8px 12px}.wxw .v{font-size:16px}}
`;
const SUN='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/></svg>';
const MOON='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>';
const LINK='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1.2 1.2"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1.2-1.2"/></svg>';

// --- Calgary conditions (Environment Canada weather + air quality, City fire ban) via /api/alerts ---
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const AQ=n=>n<=3?['Low risk','#2e7d32']:n<=6?['Moderate risk','#b7950b']:n<=10?['High risk','#e65100']:['Very high risk','#b71c1c'];
async function conditions(el){
 let j=null;try{const r=await fetch(new URL('api/alerts',ROOT));if(r.ok)j=await r.json()}catch(e){}
 if(!j){el.hidden=true;return}
 const W=j.weather,A=j.aqhi,t=[];
 if(W?.current){const tt=W.current.title.replace(/^Current Conditions:\s*/i,'');const cond=(W.current.summary.match(/Condition:\s*([^:]+?)(?:\s+[A-Z][a-z]+:|$)/)||[])[1]||'';t.push(`<div class="c"><span class="l">Now in Calgary</span><span class="v">${esc(tt)}</span><span class="s">${esc(cond)}</span></div>`)}
 if(A){const aq=Math.round(A.aqhi),[lab,col]=AQ(aq);t.push(`<div class="c"><span class="l">Air quality (AQHI)</span><span class="v"><span class="aq" style="background:${col}">${esc(aq)}</span>${lab}</span><span class="s"><a href="https://weather.gc.ca/airquality/pages/abaq-002_e.html" target="_blank" rel="noopener">Details ↗</a></span></div>`)}
 const warns=W?.warnings||[];
 t.push(`<div class="c"><span class="l">Weather warnings</span>${warns.length?warns.map(w=>`<span class="v" style="color:#c62828">${esc(w.title.replace(/,\s*Calgary$/i,''))}</span>`).join(''):'<span class="v" style="color:#2e7d32">None</span>'}<span class="s"><a href="https://weather.gc.ca/en/location/index.html?coords=51.046,-114.057" target="_blank" rel="noopener">Forecast ↗</a></span></div>`);
 const fb=j.fireban,on=fb&&!/^no\b|lifted|not in effect|^DEBUG/i.test(fb);
 t.push(`<div class="c"><span class="l">Fire ban</span><span class="v" style="color:${on?'#c62828':'#2e7d32'}">${fb?(on?esc(/ban/i.test(fb)?'Fire ban':/restriction/i.test(fb)?'Restriction':'Advisory'):'None'):'?'}</span><span class="s"><a href="https://www.calgary.ca/safety/fire-bans.html" target="_blank" rel="noopener">Details ↗</a></span></div>`);
 el.innerHTML=t.join('')}
function headerLayout(){
 const wrap=document.querySelector('header>.wrap');if(!wrap||document.getElementById('wx'))return; // Community Impacts has its own
 const nav=wrap.querySelector('nav.tabs');const kids=[...wrap.children].filter(k=>k!==nav);if(!kids.length)return;
 const row=document.createElement('div');row.className='hrow2';const main=document.createElement('div');main.className='hmain';const side=document.createElement('aside');side.className='hside';side.setAttribute('aria-label','Calgary conditions');
 const w=document.createElement('div');w.className='wxw';w.id='wx';side.appendChild(w);
 main.append(...kids);row.append(main,side);wrap.appendChild(row);conditions(w)}
function mobileMenu(nav){
 const cur=nav.querySelector('a[aria-current=page]');const b=document.createElement('button');b.type='button';b.className='navtoggle';b.setAttribute('aria-expanded','false');
 b.innerHTML='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>'+esc(cur?cur.textContent:'Pages');
 b.onclick=()=>{const o=nav.classList.toggle('open');b.setAttribute('aria-expanded',String(o))};
 document.addEventListener('click',e=>{if(nav.classList.contains('open')&&!nav.contains(e.target)){nav.classList.remove('open');b.setAttribute('aria-expanded','false')}});
 nav.prepend(b)}
if('serviceWorker' in navigator&&location.protocol==='https:')addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(()=>{}));
function toast(t){const d=document.createElement('div');d.className='sitetoast';d.setAttribute('role','status');d.textContent=t;document.body.appendChild(d);setTimeout(()=>d.remove(),t.length>30?4500:2200)}
document.addEventListener('DOMContentLoaded',()=>{
 const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
 const nav=document.querySelector('nav.tabs');if(!nav)return;
 mobileMenu(nav);headerLayout();
 const box=document.createElement('div');box.className='sitetools';nav.appendChild(box);
 const share=document.createElement('button');share.type='button';share.innerHTML=LINK+'<span class="tx">Copy Link</span>';share.title='Copy a link to this page with your address and settings';share.setAttribute('aria-label','Copy link');
 const mode=document.createElement('button');mode.type='button';
 const drawMode=()=>{const d=isDark();mode.innerHTML=(d?SUN:MOON)+'<span class="tx">'+(d?'Light Mode':'Dark Mode')+'</span>';mode.setAttribute('aria-label',d?'Switch to light mode':'Switch to dark mode')};
 mode.onclick=()=>{const t=isDark()?'light':'dark';root.dataset.theme=t;try{localStorage.setItem('yycTheme',t)}catch(e){}drawMode()};
 matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change',drawMode);
 share.onclick=async()=>{const url=window.YYC_SHARE.link();
  try{await navigator.clipboard.writeText(url);toast('Link copied')}
  catch(e){history.replaceState(null,'',url);toast('Link is in the address bar. Copy it from there.')}};
 box.append(share,mode);drawMode();
 // Install as an app (Chrome, Edge, Android) or a hint for iPhone/iPad Safari
 const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
 if(!standalone){
  const inst=document.createElement('button');inst.type='button';inst.hidden=true;inst.setAttribute('aria-label','Install app');
  inst.innerHTML='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12M7 10l5 5 5-5M5 21h14"/></svg><span class="tx">Install App</span>';
  box.prepend(inst);let ev=null;
  window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();ev=e;inst.hidden=false});
  window.addEventListener('appinstalled',()=>{inst.hidden=true;toast('Installed')});
  const ios=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  if(ios)inst.hidden=false;
  inst.onclick=async()=>{if(ev){ev.prompt();await ev.userChoice.catch(()=>{});ev=null;inst.hidden=true}
   else if(ios)toast('Tap Share, then “Add to Home Screen”')};
 }
});
})();
