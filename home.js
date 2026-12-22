// Home: one address, what's new around it and quick answers about it. Each answer links to the page with the details.
{
const {$,esc}=YYC,Q=YYC.soda.bind(YYC),{SOURCES,load,ago,km,titleCase:tc}=YYC_NOTICES,icon=YYC_ICON;
const RADIUS=1000,DAYS=30;
const NEAR=['traffic','detour','notice','dp','landuse'].map(k=>SOURCES.find(s=>s.key===k));
const money=v=>'$'+Math.round(v).toLocaleString();
const m2=m=>m<1000?Math.round(m/10)*10+' m':(m/1000).toFixed(1)+' km';
let run=0;

// ---------- new near you ----------
async function whatsNew(p,id){
 $('tally').textContent='Looking for notices within 1 km…';
 $('new').innerHTML='<li><span class="sk"></span><span class="sk"></span></li>'.repeat(4);
 const failed=[];const all=(await Promise.all(NEAR.map(s=>load(s,[p.lat,p.lon],RADIUS,DAYS,()=>id!==run).catch(()=>{failed.push(s.label.toLowerCase());return[]})))).flat();
 if(id!==run)return;
 const n=NEAR.map(s=>[s,all.filter(i=>i.src===s).length]).filter(x=>x[1]);
 $('tally').innerHTML=(all.length?`<b>${all.length}</b> notice${all.length>1?'s':''} within 1 km in the last 30 days: `+n.map(([s,c])=>`<a href="impacts.html?${new URLSearchParams({addr:p.label,radius:RADIUS,days:DAYS,show:s.key})}">${c} ${esc(c===1?s.label.toLowerCase().replace(/s$/,''):s.label.toLowerCase())}</a>`).join(', ')+'.':failed.length?'':`No traffic incidents, detours or development notices within 1 km in the last 30 days. <a href="impacts.html?${new URLSearchParams({addr:p.label,radius:RADIUS,days:DAYS})}">Community Impacts</a> also has building permits and 311 requests.`)+(failed.length?` Could not load ${esc(failed.join(', '))}.`:'');
 // Traffic and detours affect people today, so they come first; then the newest of everything else.
 const now=k=>k==='traffic'||k==='detour';
 all.sort((a,b)=>now(b.src.key)-now(a.src.key)||(b.date||0)-(a.date||0));
 const live=all.filter(i=>now(i.src.key)).slice(0,3),rest=all.filter(i=>!now(i.src.key)).slice(0,6-live.length);
 $('new').hidden=!all.length;
 document.dispatchEvent(new CustomEvent('yyc:near',{detail:{p,items:all}}));
 $('new').innerHTML=[...live,...rest].map(i=>`<li style="--c:${i.src.color}"><span class="tile">${icon(i.src.icon)}</span><div class="b"><div class="t">${esc(i.title||'Untitled')}</div><div class="meta"><span class="k">${esc(i.src.label)}</span><span>${km(i.d)} away</span>${i.date?`<span>${esc(ago(i.date))}</span>`:''}</div>${i.sub?`<div class="s clip">${esc(i.sub)}</div>`:''}</div></li>`).join('');
}

// ---------- look it up ----------
const day=d=>{const t=new Date();t.setHours(0,0,0,0);const n=Math.round((d-t)/864e5);return n===0?'Today':n===1?'Tomorrow':d.toLocaleDateString(undefined,{weekday:'long',month:'short',day:'numeric'})};
const at=(p,m)=>`within_circle(point, ${p.lat}, ${p.lon}, ${m})`,dist=p=>`distance_in_meters(point, 'POINT (${p.lon} ${p.lat})') as dist`,inside=p=>`intersects(multipolygon, 'POINT (${p.lon} ${p.lat})')`;
const ANS=[
 {k:'cart',href:'services.html#waste',icon:'services',q:'Next Cart Pickup',go:async p=>{
  const rows=await Q('jq4t-b745',{$select:`*, ${dist(p)}`,$where:at(p,200),$order:'dist',$limit:30});
  if(!rows.length)return['No City pickup here','Apartments and businesses often use private collection'];
  const want=p.label.toUpperCase().replace(/,.*$/,'').trim(),addr=(rows.find(r=>String(r.address||'').toUpperCase()===want)||rows[0]).address;
  const c=['Black','Blue','Green'].map(n=>{const r=rows.find(x=>x.address===addr&&new RegExp(n,'i').test(x.commodity||''));if(!r)return null;const w=/winter/i.test(r.current_season||'');
   const d=YYC.nextPickup(w?r.collection_day_winter:r.collection_day_summer,w?r.clect_int_winter:r.clect_int_summer,new Date());return d&&{n,d}}).filter(Boolean).sort((a,b)=>a.d-b.d);
  if(!c.length)return['No schedule listed',''];
  const first=c.filter(x=>+x.d===+c[0].d),later=c.filter(x=>+x.d!==+c[0].d);
  return[day(c[0].d),`${first.map(x=>`<span class="bin sm" style="--c:${YYC.CART[x.n][0]}"></span><span class="cn">${x.n}</span>`).join('')}${later.length?`<span class="later">then ${later.map(x=>x.n.toLowerCase()+' '+x.d.toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric'})).join(', ')}</span>`:''}`,1]}},
 {k:'snow',href:'services.html#snow',icon:'snow',q:'Snow Route Parking Ban',go:async()=>{const j=await (await fetch('api/snowban')).json();if(!j.status)throw 0;return[esc(j.status),'Citywide status from the City',1]}},
 {k:'stop',href:'services.html#transit',icon:'bus',q:'Nearest Transit Stop',go:async p=>{
  const s=(await Q('muzh-c9qc',{$select:`teleride_number,stop_name,status,${dist(p)}`,$where:at(p,1000)+" AND upper(status)='ACTIVE'",$order:'dist',$limit:1}))[0];if(!s)return['None within 1 km',''];
  const r=await Q('pm3p-838w',{$select:'route_short_name',$where:`teleride_number = ${+s.teleride_number}`,$limit:40}).catch(()=>[]);const n=[...new Set(r.map(x=>x.route_short_name))].sort((a,b)=>parseInt(a)-parseInt(b));
  return[s.stop_name,`${m2(+s.dist)} away${n.length?` · Route${n.length>1?'s':''} ${n.slice(0,6).join(', ')}`:''} · live times`]}},
 {k:'rep',href:'officials.html',icon:'officials',q:'Your Councillor',go:async p=>{
  const [w,r]=await Promise.all([Q('tz8z-hyaz',{$select:'ward_num',$where:inside(p),$limit:1}).catch(()=>[]),fetch(`api/reps?lat=${p.lat}&lon=${p.lon}`).then(r=>r.json()).then(j=>j.objects||[]).catch(()=>[])]);
  const c=r.find(x=>/councillor/i.test(x.elected_office)),ward=w[0]?.ward_num;if(!c&&!ward)throw 0;
  const mla=r.find(x=>/legislative assembly of alberta/i.test(x.representative_set_name)),mp=r.find(x=>/house of commons/i.test(x.representative_set_name));
  return[c?c.name:'Ward '+ward,[c&&ward&&'Ward '+ward,mla&&'MLA '+mla.name,mp&&'MP '+mp.name].filter(Boolean).join(' · ')]}},
 {k:'tax',href:'property.html',icon:'tax',q:'Assessed Value',go:async p=>{
  const rows=await Q('4bsw-nn7w',{$select:'address,assessed_value,re_assessed_value,nr_assessed_value,fl_assessed_value,roll_year',$where:inside(p),$limit:20});
  if(!rows.length)return['No lot at that exact spot','Search it on Property Tax Lookup'];
  if(rows.length>1)return[`${rows.length}${rows.length===20?' or more':''} assessed units`,'Pick yours on Property Tax Lookup'];
  const r=rows[0],v=+r.assessed_value,t=YYC.RATES[+r.roll_year]||YYC.RATES[2026],non=(+r.nr_assessed_value||0)+(+r.fl_assessed_value||0);
  return[money(v),non?`${r.roll_year} City assessment`:`About ${money(v*(t.res[0]+t.res[1]))} in ${r.roll_year} property tax (estimate)`]}},
 {k:'lib',href:'amenities.html',icon:'library',q:'Nearest Library',go:async p=>{
  const s=(await Q('x34e-bcjz',{$select:`name,address,${dist(p)}`,$where:at(p,20000)+" AND type='Library'",$order:'dist',$limit:1}))[0];if(!s)throw 0;return[tc(s.name),`${m2(+s.dist)} away · see schools, parks and rinks too`]}},
 {k:'comm',href:'profile.html',icon:'profile',q:'Your Community',go:async(p,comm)=>{
  const c=await comm;if(!c)throw 0;const r=(await Q('jtpc-xgsh',{comm_code:c.comm_code,$order:'census_year DESC',$limit:1}).catch(()=>[]))[0];
  return[tc(c.name),r?`${(+r.population).toLocaleString()} residents in the ${r.census_year} census`:'People, housing and trends']}},
];
function lookup(p,id,comm){
 $('ans').innerHTML=ANS.map(a=>`<a href="${a.href}" id="a-${a.k}">${icon(a.icon)}<span class="q">${a.q}</span><span class="v"><span class="sk"></span></span><span class="x"></span>${icon('next')}</a>`).join('');
 for(const a of ANS)a.go(p,comm).then(([v,x,html])=>[html?v:esc(v),html?x:esc(x)],()=>['<span class="off">Could not load</span>','Open the page to try again']).then(([v,x])=>{
  if(id!==run)return;const el=$('a-'+a.k);el.querySelector('.v').innerHTML=v;el.querySelector('.x').innerHTML=x})}

// ---------- city news ----------
fetch('api/news').then(r=>r.json()).then(j=>{if(!j.items?.length)throw 0;
 $('heads').innerHTML=j.items.slice(0,4).map(n=>`<li><a href="${esc(n.link)}" target="_blank" rel="noopener">${esc(n.title)}</a><span>${new Date(n.date).toLocaleDateString(undefined,{month:'short',day:'numeric'})}</span></li>`).join('');
 document.dispatchEvent(new CustomEvent('yyc:news',{detail:j.items}))})
 .catch(()=>{$('heads').innerHTML='<li>City news could not be loaded right now.</li>'});

function go(p){
 const id=++run;$('start').hidden=true;$('two').hidden=false;$('status').textContent='';
 $('h1').textContent=p.label;$('h1').classList.add('is-addr');$('lede').textContent='Calgary';
 $('allNew').href='impacts.html?'+new URLSearchParams({addr:p.label,radius:RADIUS,days:DAYS});
 const comm=Q('surr-xmvs',{$select:'name,comm_code',$where:inside(p),$limit:1}).then(r=>r[0]).catch(()=>null);
 comm.then(c=>{if(id===run&&c)$('lede').textContent=tc(c.name)+', Calgary'});
 whatsNew(p,id);lookup(p,id,comm)}
// YYC.form writes its progress to #status; show it only until the answers appear.
new MutationObserver(()=>{$('status').hidden=!$('status').textContent}).observe($('status'),{childList:true});
$('me').onclick=()=>{const say=t=>{$('status').textContent=t};if(!navigator.geolocation)return say('Location is not available in this browser.');say('Finding your location…');
 navigator.geolocation.getCurrentPosition(async g=>{const lat=g.coords.latitude,lon=g.coords.longitude;let label='Your location';
  try{const r=await Q('9zvu-p8uz',{$select:'address,latitude,longitude',$where:`latitude between '${(lat-.0006).toFixed(6)}' and '${(lat+.0006).toFixed(6)}' AND longitude between '${(lon-.0009).toFixed(6)}' and '${(lon+.0009).toFixed(6)}'`,$limit:200});
   const d=x=>Math.hypot(+x.latitude-lat,(+x.longitude-lon)*.63);r.sort((a,b)=>d(a)-d(b));if(r[0]){label=tc(r[0].address);$('addr').value=label}}catch(e){}
  go({lat,lon,label})},()=>say('Could not get your location. Type an address instead.'),{timeout:10000})};
YYC.form(go);
}
