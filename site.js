// Shared by every page. Loaded in <head> after default.js.
// 1. Light/dark mode, remembered on this device (localStorage yycTheme).
// 2. Shareable links: ?addr=…&radius=…&days=… (and &show=… on Community Impacts) open the page
//    already searched, and a "Copy Link" button builds that link from the current search.
(function(){
const root=document.documentElement;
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
nav.tabs a{padding:6px 11px!important;font-size:14px!important}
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
.selhint button{font:inherit;font-size:13px;font-weight:700;background:none!important;border:0!important;padding:0;min-height:0!important;color:var(--accent);text-decoration:underline;cursor:pointer}`;
const SUN='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/></svg>';
const MOON='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>';
const LINK='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1.2 1.2"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1.2-1.2"/></svg>';
function toast(t){const d=document.createElement('div');d.className='sitetoast';d.setAttribute('role','status');d.textContent=t;document.body.appendChild(d);setTimeout(()=>d.remove(),2200)}
document.addEventListener('DOMContentLoaded',()=>{
 const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
 const nav=document.querySelector('nav.tabs');if(!nav)return;
 const box=document.createElement('div');box.className='sitetools';nav.appendChild(box);
 const share=document.createElement('button');share.type='button';share.innerHTML=LINK+'Copy Link';share.title='Copy a link to this page with your address and settings';
 const mode=document.createElement('button');mode.type='button';
 const drawMode=()=>{const d=isDark();mode.innerHTML=(d?SUN:MOON)+(d?'Light Mode':'Dark Mode');mode.setAttribute('aria-label',d?'Switch to light mode':'Switch to dark mode')};
 mode.onclick=()=>{const t=isDark()?'light':'dark';root.dataset.theme=t;try{localStorage.setItem('yycTheme',t)}catch(e){}drawMode()};
 matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change',drawMode);
 share.onclick=async()=>{const url=window.YYC_SHARE.link();
  try{await navigator.clipboard.writeText(url);toast('Link copied')}
  catch(e){history.replaceState(null,'',url);toast('Link is in the address bar. Copy it from there.')}};
 box.append(share,mode);drawMode();
});
})();
