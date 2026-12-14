// Shared data layer for the layout previews: geocoding, City of Calgary open data queries, newsroom feed.
(function(){
const SODA='https://data.calgary.ca/resource/';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const titleCase=s=>String(s||'').toLowerCase().replace(/\b([a-z])/g,m=>m.toUpperCase()).replace(/\b(Ne|Nw|Se|Sw)\b/g,m=>m.toUpperCase());
const dmap=n=>'https://dmap.calgary.ca/?p='+encodeURIComponent(n);
const gmaps=(la,lo)=>`https://www.google.com/maps/search/?api=1&query=${la},${lo}`;
const parseDate=(s,utc)=>s?new Date(utc&&!/Z$/.test(s)?s+'Z':s):null;
const fmt=d=>d&&!isNaN(d)?d.toLocaleDateString(undefined,{month:'short',day:'numeric',year:d.getFullYear()===new Date().getFullYear()?undefined:'numeric'}):'';
const ago=d=>{if(!d||isNaN(d))return'';const m=(Date.now()-d)/6e4;if(m<0)return fmt(d);if(m<60)return Math.round(m)+' min ago';if(m<1440)return Math.round(m/60)+' h ago';if(m<10080)return Math.round(m/1440)+' days ago';return fmt(d)};
const km=m=>m<1000?Math.round(m/10)*10+' m':(m/1000).toFixed(m<10000?1:0)+' km';
const money=v=>v&&+v?'$'+Math.round(+v).toLocaleString():'';
const ptOf=r=>{const c=r.point?.coordinates||r.multipoint?.coordinates?.[0];if(c)return[+c[1],+c[0]];const la=parseFloat(r.latitude),lo=parseFloat(r.longitude);return isFinite(la)&&isFinite(lo)?[la,lo]:null};
function dist(a,b){const R=6371e3,r=Math.PI/180,dLa=(b[0]-a[0])*r,dLo=(b[1]-a[1])*r,x=Math.sin(dLa/2)**2+Math.cos(a[0]*r)*Math.cos(b[0]*r)*Math.sin(dLo/2)**2;return 2*R*Math.asin(Math.sqrt(x))}
const floatTs=d=>new Date(d.getTime()-d.getTimezoneOffset()*6e4).toISOString().slice(0,19);
const TRAFFIC='https://calgary.ca/roads/conditions/traffic';

// sev: 3 = disruptive now, 2 = notable, 1 = informational
const SOURCES=[
 {key:'traffic',label:'Traffic incidents',short:'Traffic',icon:'⚠',sev:3,color:'#e0362c',id:'35ra-9556',date:'start_dt_utc',utc:true,
  row:r=>({title:r.incident_info,sub:r.description,links:[['City traffic report',TRAFFIC]]})},
 {key:'detour',label:'Construction detours',short:'Detours',icon:'↪',sev:3,color:'#f08a00',id:'w8zq-79bq',date:'start_dt',active:'end_dt',
  row:r=>({title:r.construction_info||'Construction detour',sub:[r.description,r.end_dt&&'Until '+fmt(parseDate(r.end_dt))].filter(Boolean).join(' · '),links:[['City traffic report',TRAFFIC]]})},
 {key:'roadproj',label:'Road projects',short:'Road work',icon:'⛏',sev:2,color:'#a8551b',id:'sizs-hgef',
  row:r=>({title:r.title,sub:[r.projecttype,r.completion&&'Completion: '+r.completion,r.budget&&'Budget: '+r.budget].filter(Boolean).join(' · '),body:r.description,links:r.url?[['Project page',r.url]]:[]})},
 {key:'notice',label:'Proposed developments',short:'Proposals',icon:'▣',sev:2,color:'#d6127e',id:'8rd9-gix2',date:'dp_ad_dt',
  row:r=>({title:`${r.xtrnl_file_no}: ${r.job_dscrn||'Development permit'}`,sub:[titleCase(r.posse_addr),r.job_sta_lng_dscrn,r.lud_cd&&'Zoning '+r.lud_cd,r.dp_ad_end_dt&&'Comments until '+fmt(parseDate(r.dp_ad_end_dt))].filter(Boolean).join(' · '),links:[['Open in DMap',dmap(r.xtrnl_file_no)]]})},
 {key:'dp',label:'Development permits',short:'Dev permits',icon:'▤',sev:1,color:'#7b2cbf',id:'6933-unw5',date:'applieddate',
  row:r=>({title:`${r.permitnum}: ${r.description||r.proposedusedescription||'Development permit'}`,sub:[titleCase(r.address),r.statuscurrent,r.decision&&'Decision: '+r.decision].filter(Boolean).join(' · '),links:[['Open in DMap',dmap(r.permitnum)]]})},
 {key:'landuse',label:'Land use / rezoning',short:'Rezoning',icon:'◧',sev:2,color:'#1b7f5a',id:'33vi-ew4s',date:'applieddate',clientGeo:true,
  row:r=>({title:`${r.permitnum}: ${r.description||'Land use redesignation'}`,sub:[titleCase(r.address),r.statuscurrent,r.fromlud&&`${r.fromlud} → ${r.proposedlud||'?'}`].filter(Boolean).join(' · '),links:[['Open in DMap',dmap(r.permitnum)]]})},
 {key:'bp',label:'Building permits',short:'Building',icon:'⌂',sev:1,color:'#3a6ea5',id:'c2es-76ed',date:'applieddate',off:true,
  row:r=>({title:`${r.permitnum}: ${r.description||r.workclass||'Building permit'}`,sub:[titleCase(r.originaladdress),r.permittype,r.statuscurrent,money(r.estprojectcost)&&'Est. '+money(r.estprojectcost)].filter(Boolean).join(' · '),links:[['Open in DMap',dmap(r.permitnum)]]})},
 {key:'water',label:'Water main breaks',short:'Water',icon:'💧',sev:3,color:'#0a84c6',id:'dpcu-jr23',date:'break_date',minDays:365,
  row:r=>({title:'Water main break',sub:[r.status&&titleCase(r.status),'Past year: this dataset updates slowly'].filter(Boolean).join(' · '),links:[['Water service info','https://www.calgary.ca/water.html']]})},
 {key:'311',label:'311 requests',short:'311',icon:'☎',sev:1,color:'#6b7b83',id:'iahh-g8bj',date:'requested_date',off:true,limit:400,
  row:r=>({title:r.service_name,sub:[titleCase(r.address),r.status_description,r.agency_responsible].filter(Boolean).join(' · '),links:[['311 online','https://www.calgary.ca/311.html']]})},
];

async function geocode(q){
 const qq=/calgary/i.test(q)?q:q+', Calgary, Alberta';
 const u='https://nominatim.openstreetmap.org/search?'+new URLSearchParams({q:qq,format:'jsonv2',addressdetails:1,limit:1,countrycodes:'ca',viewbox:'-114.32,51.22,-113.85,50.84',bounded:1});
 const r=await (await fetch(u)).json();if(!r.length)return null;
 return{center:[+r[0].lat,+r[0].lon],label:r[0].display_name,address:r[0].address}}
async function reverse(la,lo){try{const a=await (await fetch('https://nominatim.openstreetmap.org/reverse?'+new URLSearchParams({lat:la,lon:lo,format:'jsonv2',addressdetails:1,zoom:18}))).json();return a?.address?{label:a.display_name,address:a.address}:null}catch(e){return null}}
function areaKeys(a){const k=[];const c=(a?.neighbourhood||a?.suburb||a?.quarter||'').toLowerCase();if(c)k.push(c);
 if(a?.road)k.push(a.road.toLowerCase().replace(/\b(street|avenue|road|drive|trail|boulevard|way|crescent|close|court)\b.*$/,'').trim());return k.filter(x=>x.length>3)}

let runId=0;
// Calls onSource(src, items, error) as each source arrives. Resolves with all items.
async function fetchAll(center,radius,days,onSource){
 const id=++runId;const[la,lo]=center;
 const since=floatTs(new Date(Date.now()-days*864e5)),now=floatTs(new Date());const all=[];
 await Promise.all(SOURCES.map(async s=>{
  const where=[];
  if(!s.clientGeo)where.push(`within_circle(point, ${la}, ${lo}, ${radius})`);
  if(s.date&&!s.active)where.push(`${s.date} >= '${s.minDays>days?floatTs(new Date(Date.now()-s.minDays*864e5)):since}'`);
  if(s.active)where.push(`(${s.active} >= '${now}' OR ${s.active} IS NULL)`);
  const p={$limit:s.limit||(s.clientGeo?3000:500)};if(where.length)p.$where=where.join(' AND ');if(s.date)p.$order=s.date+' DESC';
  const url=SODA+s.id+'.json?'+new URLSearchParams(p);
  try{
   let res;for(let a=0;a<3;a++){try{res=await fetch(url);if(res.ok)break}catch(e){res=null}if(id!==runId)return;await new Promise(z=>setTimeout(z,1200*(a+1)))}
   if(!res||!res.ok)throw new Error(res?'HTTP '+res.status:'network error');
   const rows=await res.json();if(id!==runId)return;const items=[];let n=0;
   for(const row of rows){const pt=ptOf(row);if(!pt)continue;const d=dist(center,pt);if(d>radius)continue;
    items.push({...s.row(row),src:s,pt,d,date:s.date?parseDate(row[s.date],s.utc):null,uid:s.key+'-'+(n++),raw:row});}
   all.push(...items);onSource&&onSource(s,items,null);
  }catch(e){if(id===runId)onSource&&onSource(s,[],e.message||'failed')}
 }));
 return id===runId?all:null}

const FEEDS=['https://newsroom.calgary.ca/tagfeed/en/tags/city__news'];
let newsCache=null;
async function loadNews(){if(newsCache)return newsCache;
 for(const u of FEEDS){try{const t=await (await fetch(u)).text();const x=new DOMParser().parseFromString(t,'text/xml');
  const items=[...x.querySelectorAll('item')].map(n=>({title:n.querySelector('title')?.textContent||'',link:n.querySelector('link')?.textContent||'',date:new Date(n.querySelector('pubDate')?.textContent||''),desc:(n.querySelector('description')?.textContent||'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim()}));
  if(items.length)return newsCache=items}catch(e){}}
 return newsCache=[]}

const QUICK=[['ENMAX power outages','https://www.enmax.com/outages'],['Calgary Transit updates','https://calgarytransit.com/service-updates.html'],['City traffic report',TRAFFIC],['Plan your trip','https://calgary.ca/planyourtrip'],['Gas outage or leak','https://calgary.ca/emergencies/gas-outage-leak.html'],['City newsroom','https://newsroom.calgary.ca/']];

function store(k,v){try{if(v===undefined)return JSON.parse(localStorage.getItem(k)||'null');localStorage.setItem(k,JSON.stringify(v))}catch(e){return null}}

window.YYC={SOURCES,geocode,reverse,areaKeys,fetchAll,loadNews,QUICK,esc,titleCase,gmaps,fmt,ago,km,store};
})();
