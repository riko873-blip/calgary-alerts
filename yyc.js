// Small helpers shared by the newer pages.
window.YYC={
 // City of Calgary published tax rates [City, Province], from calgary.ca. Add each new year when it is set.
 RATES:{2026:{res:[0.0038906,0.0027593],non:[0.0179986,0.0041502]},2025:{res:[0.0038706,0.0023097]}},
 // Cart colours, and the next pickup date from the City's collection schedule.
 CART:{Black:['#1d1d1f','Garbage'],Blue:['#1565c0','Recycling'],Green:['#2e7d32','Food and yard waste']},
 nextPickup(dayName,interval,from){
  const want=['sunday','monday','tuesday','wednesday','thursday','friday','saturday'].indexOf(String(dayName||'').trim().toLowerCase());if(want<0)return null;
  const start=new Date(2017,6,17);// "Even" weeks count from the week of July 17, 2017 (City data notes)
  const d=new Date(from);d.setHours(0,0,0,0);
  for(let i=0;i<21;i++){const x=new Date(d.getFullYear(),d.getMonth(),d.getDate()+i);if(x.getDay()!==want)continue;
   if(/odd|even/i.test(interval||'')){const mon=new Date(x);mon.setDate(mon.getDate()-((mon.getDay()+6)%7));const wk=Math.round((mon-start)/(7*864e5));if((wk%2===0)!==/even/i.test(interval))continue}
   return x}
  return null},
 $:id=>document.getElementById(id),
 esc:s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),
 SODA:'https://data.calgary.ca/resource/',
 async soda(id,p){const r=await fetch(this.SODA+id+'.json?'+new URLSearchParams(p));if(!r.ok)throw new Error('HTTP '+r.status);return r.json()},
 // Address -> {lat,lon,label}. Uses the picked suggestion when there is one, else OpenStreetMap Nominatim.
 async locate(a){const pk=window.YYC_PICK;if(pk&&pk.label===a&&isFinite(pk.lat))return{lat:pk.lat,lon:pk.lon,label:a};
  const u='https://nominatim.openstreetmap.org/search?'+new URLSearchParams({q:/calgary/i.test(a)?a:a+', Calgary, Alberta',format:'jsonv2',limit:1,countrycodes:'ca',addressdetails:1,viewbox:'-114.32,51.22,-113.85,50.84',bounded:1});
  const r=await (await fetch(u)).json();if(!r.length)return null;return{lat:+r[0].lat,lon:+r[0].lon,label:r[0].display_name.split(',').slice(0,2).join(',').replace(/^(\d+\w?), /,'$1 '),osm:r[0].address}},
 // Community name for a point, from the City's community boundaries.
 async community(lat,lon){try{const r=await this.soda('surr-xmvs',{$select:'name',$where:`intersects(multipolygon,'POINT (${lon} ${lat})')`,$limit:1});return r[0]?.name||''}catch(e){return''}},
 // Clicking the map picks that spot, like searching an address there.
 mapPick(map,go){map.getContainer().style.cursor='crosshair';map.on('click',async e=>{const p={lat:e.latlng.lat,lon:e.latlng.lng,label:'The selected spot'};const st=this.$('status');if(st)st.textContent='Looking up the spot you picked…';
  try{const a=await (await fetch('https://nominatim.openstreetmap.org/reverse?'+new URLSearchParams({lat:p.lat,lon:p.lon,format:'jsonv2',zoom:18,addressdetails:1}))).json();const ad=a.address||{};const l=[ad.house_number,ad.road].filter(Boolean).join(' ');if(l)p.label=l;p.osm=ad}catch(x){}
  go(p)})},
 // Wire up the page's address form: remembers the address and runs go(place) on submit and on load.
 form(go){const $=this.$;$('f').addEventListener('submit',async e=>{e.preventDefault();const a=$('addr').value.trim();if(!a)return;
   try{localStorage.setItem('yycTaxAddr',a);const s=JSON.parse(localStorage.getItem('yycAlerts')||'{}');s.addr=a;localStorage.setItem('yycAlerts',JSON.stringify(s))}catch(x){}
   $('status').textContent='Finding '+a+'…';
   try{const p=await this.locate(a);if(!p){$('status').textContent='Could not find that address in Calgary. Pick one of the suggestions as you type.';return}go(p)}
   catch(x){$('status').textContent='Address lookup failed. Please try again.'}});
  window.YYC_SHARE&&YYC_SHARE.apply();
  let saved='';try{saved=localStorage.getItem('yycTaxAddr')||JSON.parse(localStorage.getItem('yycAlerts')||'{}').addr||''}catch(x){}
  if(saved){$('addr').value=saved;$('f').requestSubmit()}}
};
