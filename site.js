// Shared by every page. Loaded in <head> after default.js.
// 1. Light/dark mode, remembered on this device (localStorage yycTheme).
// 2. The shell: address plate, Calgary conditions, alert banner, phone "Look Up" sheet, icons.
// 3. Shareable links: ?addr=…&radius=…&days=… (and &show=… on Community Impacts) open the page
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
 el.innerHTML=`<div class="selhint">${sel.size?`<b>${sel.size} selected</b><button type="button" data-clear="1">Clear Selection</button>`:'Showing everything. Pick one or more to narrow it down.'}</div>`+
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

const icon=n=>`<svg class="i" aria-hidden="true"><use href="icons/ui.svg#${n}"/></svg>`;
window.YYC_ICON=icon;

// --- Calgary conditions (Environment Canada weather + air quality, City fire ban) via /api/alerts ---
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const AQ=n=>n<=3?['Low','#2e7d32']:n<=6?['Moderate','#8a6d00']:n<=10?['High','#c2410c']:['Very High','#b3261e'];
async function conditions(){
 let j=null;try{const r=await fetch(new URL('api/alerts',ROOT));if(r.ok)j=await r.json()}catch(e){}
 const el=document.getElementById('wx');if(!j){if(el)el.hidden=true;return}
 const W=j.weather,A=j.aqhi,t=[],ban=[];
 const a=(u,h)=>`<a href="${esc(u)}" target="_blank" rel="noopener">${h}</a>`;
 const FC='https://weather.gc.ca/en/location/index.html?coords=51.046,-114.057',FB='https://www.calgary.ca/safety/fire-bans.html';
 if(W?.current?.title){const cond=(W.current.summary.match(/Condition:\s*([^:]+?)(?:\s+[A-Z][a-z]+:|$)/)||[])[1]||'';t.push(a(FC,esc(W.current.title.replace(/^Current Conditions:\s*/i,'').replace(/^-/,'−'))+' '+esc(cond)))}
 const aq=A?Math.round(A.aqhi):null;
 if(A){const [lab,col]=AQ(aq);t.push(a('https://weather.gc.ca/airquality/pages/abaq-002_e.html',`<span class="aq" style="--c:${col}">${aq}</span>Air Quality: ${lab} Risk`))}
 // Environment Canada can list one warning twice ("Snowfall warning" and "YELLOW WARNING - SNOWFALL"); keep the first.
 const seen=new Set(),warns=(W?.warnings||[]).filter(w=>{const k=(w.title.toLowerCase().replace(/,\s*calgary$/,'').match(/[a-z]+/g)||[]).filter(x=>!/^(yellow|orange|red|in|effect)$/.test(x)).sort().join(' ');return !seen.has(k)&&seen.add(k)})
  .map(w=>({...w,title:/[a-z]/.test(w.title)?w.title:w.title.charAt(0)+w.title.slice(1).toLowerCase()}));
 const cut=s=>s.length<=160?s:s.slice(0,160).replace(/\s+\S*$/,'')+'…';
 if(W)t.push(a(warns[0]?.link||FC,warns.length?`<span class="on">${warns.length>1?warns.length+' Weather Warnings':esc(warns[0].title.replace(/,\s*Calgary$/i,''))}</span>`:'No Weather Warnings'));
 const fb=j.fireban,on=fb&&!/^no\b|lifted|not in effect|^DEBUG/i.test(fb);
 t.push(a(FB,on?`<span class="on">${/ban/i.test(fb)?'Fire Ban':/restriction/i.test(fb)?'Fire Restriction':'Fire Advisory'}</span>`:fb&&!/^DEBUG/.test(fb)?'No Fire Ban':'Check Fire Ban Status'));
 if(el)el.innerHTML=t.join('');
 for(const w of warns)ban.push(`<div class="a"><b>${esc(w.title)}</b><span>${esc(cut(w.summary||''))}</span>${w.link?`<a class="ext" href="${esc(w.link)}" target="_blank" rel="noopener">Details</a>`:''}</div>`);
 if(on)ban.push(`<div class="a"><b>${esc(fb)}</b><a class="ext" href="${FB}" target="_blank" rel="noopener">Details</a></div>`);
 if(A&&aq>=7)ban.push(`<div class="a"><b>Air quality: ${AQ(aq)[0].toLowerCase()} risk (AQHI ${aq})</b><span>Consider reducing strenuous activity outdoors.</span></div>`);
 const b=document.getElementById('alertBanner');if(b&&ban.length){b.innerHTML=ban.join('');b.hidden=false}}

// --- the address plate: lights the quadrant (NW, NE, SW, SE) of whatever address is in the box ---
function plate(){
 const inp=document.getElementById('addr'),q=document.getElementById('quad');if(!inp||!q)return;
 const draw=()=>{document.body.classList.toggle('has-addr',!!inp.value.trim());const m=inp.value.toUpperCase().replace(/NORTH\s?/g,'N').replace(/SOUTH\s?/g,'S').replace(/WEST/g,'W').replace(/EAST/g,'E').match(/\b(NW|NE|SW|SE)\b/);
  if(m){q.dataset.q=m[1];q.querySelector('b').textContent=m[1]}else{delete q.dataset.q;q.querySelector('b').textContent=''}};
 // Pages also set the box from code, so watch that as well as typing.
 const d=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value');
 Object.defineProperty(inp,'value',{configurable:true,get(){return d.get.call(this)},set(v){d.set.call(this,v);draw();this.dispatchEvent(new Event('yycset'))}});
 inp.addEventListener('input',draw);inp.addEventListener('focus',()=>inp.select());draw()}
function sheet(){
 const d=document.getElementById('sheet'),b=document.getElementById('sheetBtn');if(!d||!b)return;
 b.onclick=()=>d.showModal();d.querySelector('button').onclick=()=>d.close();
 d.addEventListener('click',e=>{if(e.target===d)d.close()})}
if('serviceWorker' in navigator&&location.protocol==='https:')addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(()=>{}));
function toast(t){const d=document.createElement('div');d.className='sitetoast';d.setAttribute('role','status');d.textContent=t;document.body.appendChild(d);setTimeout(()=>d.remove(),t.length>30?4500:2200)}
window.YYC_TOAST=toast;
document.addEventListener('DOMContentLoaded',()=>{
 plate();sheet();conditions();
 const box=document.getElementById('tools');if(!box)return;
 const mk=(ic,label)=>{const b=document.createElement('button');b.type='button';b.innerHTML=icon(ic);b.title=label;b.setAttribute('aria-label',label);box.append(b);return b};
 const inst=mk('install','Install App');inst.hidden=true;
 const share=mk('share','Copy Link To This Page');
 const mode=mk('moon','Dark Mode');
 const drawMode=()=>{const d=isDark(),l=d?'Light Mode':'Dark Mode';mode.innerHTML=icon(d?'sun':'moon');mode.title=l;mode.setAttribute('aria-label',l)};
 mode.onclick=()=>{const t=isDark()?'light':'dark';root.dataset.theme=t;try{localStorage.setItem('yycTheme',t)}catch(e){}drawMode()};
 matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change',drawMode);drawMode();
 share.onclick=async()=>{const url=window.YYC_SHARE.link();
  try{await navigator.clipboard.writeText(url);toast('Link copied')}
  catch(e){history.replaceState(null,'',url);toast('Link is in the address bar. Copy it from there.')}};
 // Install as an app (Chrome, Edge, Android) or a hint for iPhone/iPad Safari
 const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
 if(!standalone){let ev=null;
  window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();ev=e;inst.hidden=false});
  window.addEventListener('appinstalled',()=>{inst.hidden=true;toast('Installed')});
  const ios=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  if(ios)inst.hidden=false;
  inst.onclick=async()=>{if(ev){ev.prompt();await ev.userChoice.catch(()=>{});ev=null;inst.hidden=true}
   else if(ios)toast('Tap Share, then “Add to Home Screen”')};
 }
});
})();
