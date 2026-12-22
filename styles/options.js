// PREVIEW ONLY: lets Erik compare design options on the whole working app. Remove styles/ and its two tags
// from every page once one is chosen. ?style=tiles (or canola, paper, board, map) picks one and &mode=dark or light
// sets the mode; both are remembered.
(function(){
const root=document.documentElement,ST=[
 ['canola','Canola','#12503f','#f7d038','#ffffff','#f7d038','#102b25'],
 ['tiles','Tiles','#2d2a78','#ffb84d','#ffffff','#eeeefb','#14132b'],
 ['paper','Paper','#141414','#ff5a4a','#ffffff','#ffffff','#121212'],
 ['board','Board','#071021','#ffb627','#8fb4e8','#dfe6f0','#071021'],
 ['map','Map','#0b5cad','#ffffff','#9fd0ff','#ffffff','#0f1b27']];
const get=k=>{try{return localStorage.getItem(k)||''}catch(e){return''}},set=(k,v)=>{try{v?localStorage.setItem(k,v):localStorage.removeItem(k)}catch(e){}};
function choose(k){const was=get('yycStyle')||'canola';if(k===was)return;
 // The board is designed dark first. Leaving it puts back whatever mode was in use before.
 if(k==='board'){set('yycThemeBefore',get('yycTheme'));set('yycTheme','dark')}else if(was==='board')set('yycTheme',get('yycThemeBefore'));
 set('yycStyle',k)}
const u=new URL(location.href),want=u.searchParams.get('style');
const mode=u.searchParams.get('mode');
if(want||mode){if(ST.some(s=>s[0]===want))choose(want);if(mode==='dark'||mode==='light'){set('yycTheme',mode);set('yycThemeBefore',mode)}u.searchParams.delete('style');u.searchParams.delete('mode');history.replaceState(null,'',u)}
const now=ST.find(s=>s[0]===get('yycStyle'))||ST[0],[key,,c1,c2,c3,light,dark]=now;
if(key!=='canola')root.dataset.style=key;
window.YYC_STYLE=key;
document.querySelectorAll('meta[name=theme-color]').forEach(m=>{m.content=/dark/.test(m.media)?dark:light});
const mark='data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="${key==='paper'?0:14}" fill="${c1}"/><g fill="${c3}" fill-opacity=".45"><rect x="34" y="13" width="17" height="17" rx="3"/><rect x="13" y="34" width="17" height="17" rx="3"/><rect x="34" y="34" width="17" height="17" rx="3"/></g><rect x="13" y="13" width="17" height="17" rx="3" fill="${c2}"/></svg>`);

document.addEventListener('DOMContentLoaded',()=>{
 if(key!=='canola')document.querySelectorAll('.brand img').forEach(i=>{i.src=mark});
 const n=document.createElement('nav');n.className='styles';n.setAttribute('aria-label','Design options');
 n.innerHTML='<b>Style</b>'+ST.map((s,i)=>`<button type="button" data-k="${s[0]}"${s===now?' aria-current="true"':''}>${i+1}<span> ${s[1]}</span></button>`).join('');
 n.onclick=e=>{const b=e.target.closest('button');if(!b)return;choose(b.dataset.k);location.reload()};
 document.body.prepend(n);document.body.classList.add('styled');
 if(key==='map'&&document.body.classList.contains('home-pg'))homeMap();
});

// Paper: the newest City story leads the page with its picture and first lines.
document.addEventListener('yyc:news',e=>{if(key!=='paper')return;const n=e.detail[0],li=document.querySelector('#heads li');if(!n||!li)return;li.className='lead';
 if(n.img){const i=new Image();i.alt='';i.onload=()=>li.prepend(i);i.src=n.img}
 if(n.desc){const p=document.createElement('p');p.textContent=n.desc.length>230?n.desc.slice(0,230).replace(/\s+\S*$/,'')+'…':n.desc;li.append(p)}});

// Map: Home opens on a map of the area with every new notice on it.
let map,layer,last;
function homeMap(){
 const d=document.createElement('div');d.id='homeMap';d.setAttribute('role','region');d.setAttribute('aria-label','Map of what is new near this address');
 document.querySelector('header.top').after(d);
 const base='https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.',l=document.createElement('link'),s=document.createElement('script');
 l.rel='stylesheet';l.href=base+'css';document.head.append(l);
 s.src=base+'js';s.onload=()=>{
  map=L.map(d,{zoomControl:false,scrollWheelZoom:matchMedia('(min-width:1000px)').matches,dragging:true}).setView([51.045,-114.065],11);
  if(matchMedia('(min-width:1000px)').matches)L.control.zoom({position:'topright'}).addTo(map);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors'}).addTo(map);
  layer=L.layerGroup().addTo(map);if(last)draw(last)};
 document.head.append(s)}
function draw({p,items}){
 if(!map)return;layer.clearLayers();const c=[p.lat,p.lon],ring=L.circle(c,{radius:1000,weight:2,fillOpacity:.07,className:'ringp'}).addTo(layer);
 const phone=!matchMedia('(min-width:1000px)').matches;
 map.fitBounds(ring.getBounds(),phone?{paddingTopLeft:[0,118],paddingBottomRight:[0,30]}:{padding:[40,40]});
 for(const i of items){if(!i.pt)continue;const t=document.createElement('div'),b=document.createElement('b');b.textContent=i.title||'Notice';t.append(b,document.createElement('br'),i.src.label);
  L.marker(i.pt,{title:i.title,icon:L.divIcon({className:'',html:`<span class="tile pin" style="--c:${i.src.color}">${YYC_ICON(i.src.icon)}</span>`,iconSize:[32,32],iconAnchor:[16,16]})}).bindPopup(t).addTo(layer)}
 L.marker(c,{title:p.label,zIndexOffset:900,icon:L.divIcon({className:'',html:'<div class="home"></div>',iconSize:[24,24],iconAnchor:[12,12]})}).addTo(layer)}
document.addEventListener('yyc:near',e=>{last=e.detail;draw(last)});
})();
