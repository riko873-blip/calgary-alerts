// Address suggestions as you type, from the City of Calgary's Parcel Address open data.
// Picking one fills the box, records its coordinates in window.YYC_PICK and runs the search.
(function(){
const SODA='https://data.calgary.ca/resource/9zvu-p8uz.json?';
const SUFFIX={STREET:'ST',AVENUE:'AV',AVE:'AV',DRIVE:'DR',ROAD:'RD',BOULEVARD:'BV',BLVD:'BV',CRESCENT:'CR',CRES:'CR',CLOSE:'CL',PLACE:'PL',COURT:'CO',CT:'CO',WAY:'WY',BAY:'BA',TRAIL:'TR',GATE:'GA',GREEN:'GR',HEIGHTS:'HT',HILL:'HL',LANE:'LN',LINK:'LI',MEWS:'ME',PARK:'PA',PARKWAY:'PY',POINT:'PT',RISE:'RI',ROW:'RO',SQUARE:'SQ',TERRACE:'TC',VIEW:'VW',WALK:'WK',CIRCLE:'CI',COMMON:'CM',COVE:'CV',GARDENS:'GD',GROVE:'GV',LANDING:'LD',MANOR:'MR',MOUNT:'MT',PLAZA:'PZ',ESTATES:'ES',CENTRE:'CE',NORTHWEST:'NW',NORTHEAST:'NE',SOUTHWEST:'SW',SOUTHEAST:'SE'};
const norm=s=>s.toUpperCase().replace(/,.*$/,'').replace(/[.#']/g,'').trim().split(/\s+/).map((w,i,a)=>i<a.length-1||/\s$/.test(s)?(SUFFIX[w]||w.replace(/^(\d+)(ST|ND|RD|TH)$/,'$1')):w).join(' ');
const tc=s=>String(s||'').toLowerCase().replace(/\b([a-z])/g,m=>m.toUpperCase()).replace(/\b(Ne|Nw|Se|Sw)\b/g,m=>m.toUpperCase());
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const sq=s=>s.replace(/'/g,"''");
const css=`.sbox{position:relative}
.ac{position:absolute;left:0;right:0;top:calc(100% + 6px);z-index:3000;list-style:none;margin:0;padding:6px;background:var(--panel,#fff);color:var(--ink,#13242e);border:1px solid var(--line,#ddd);border-radius:12px;box-shadow:0 12px 30px #0003;max-height:320px;overflow:auto}
.ac li{padding:10px 12px;border-radius:8px;cursor:pointer;font-size:15px;display:flex;justify-content:space-between;gap:10px}
.ac li small{color:var(--mute,#5a6b73);white-space:nowrap}
.ac li[aria-selected=true],.ac li:hover{background:color-mix(in srgb,var(--accent,#d6127e) 14%,transparent)}
.ac .none{cursor:default;color:var(--mute,#5a6b73)}.ac .none:hover{background:none}`;
document.addEventListener('DOMContentLoaded',()=>{
 const inp=document.getElementById('addr'),box=inp&&inp.closest('.sbox');if(!box)return;
 const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
 const ul=document.createElement('ul');ul.className='ac';ul.id='acList';ul.setAttribute('role','listbox');ul.hidden=true;box.appendChild(ul);
 inp.setAttribute('role','combobox');inp.setAttribute('aria-autocomplete','list');inp.setAttribute('aria-controls','acList');inp.setAttribute('aria-expanded','false');inp.setAttribute('autocomplete','off');
 let items=[],sel=-1,timer,seq=0;
 const close=()=>{ul.hidden=true;inp.setAttribute('aria-expanded','false');sel=-1};
 function show(){if(!items.length){close();return}
  ul.innerHTML=items.map((x,i)=>x.none?`<li class="none">${esc(x.none)}</li>`:`<li role="option" id="ac${i}" aria-selected="${i===sel}" data-i="${i}"><span>${esc(tc(x.address))}</span><small>Calgary</small></li>`).join('');
  ul.hidden=false;inp.setAttribute('aria-expanded','true');inp.setAttribute('aria-activedescendant',sel>=0?'ac'+sel:'');
  for(const li of ul.querySelectorAll('li[data-i]'))li.onmousedown=e=>{e.preventDefault();pick(+li.dataset.i)}}
 function pick(i){const x=items[i];if(!x||x.none)return;
  const label=tc(x.address);inp.value=label;window.YYC_PICK={label,lat:+x.latitude,lon:+x.longitude};close();
  inp.dispatchEvent(new Event('input',{bubbles:true}));inp.form&&inp.form.requestSubmit()}
 async function fetchList(q){const id=++seq;const n=norm(q);if(n.length<3){items=[];close();return}
  const w=/^\d/.test(n)?`starts_with(address, '${sq(n)}')`:`address like '%${sq(n)}%'`;
  try{let r=await (await fetch(SODA+new URLSearchParams({$select:'address,latitude,longitude',$where:w,$order:'address',$limit:8}))).json();
   if(!Array.isArray(r))r=[];
   if(!r.length&&n.includes(' ')){const m=n.replace(/\s+\S+$/,'');r=await (await fetch(SODA+new URLSearchParams({$select:'address,latitude,longitude',$where:/^\d/.test(m)?`starts_with(address, '${sq(m)}')`:`address like '%${sq(m)}%'`,$order:'address',$limit:8}))).json();if(!Array.isArray(r))r=[]}
   if(id!==seq||document.activeElement!==inp)return;
   items=r.length?r:[{none:'No matching Calgary address. Press Search to look it up anyway.'}];sel=-1;show()}catch(e){items=[];close()}}
 inp.addEventListener('input',e=>{if(!e.isTrusted)return;window.YYC_PICK=null;clearTimeout(timer);timer=setTimeout(()=>fetchList(inp.value),220)});
 inp.addEventListener('keydown',e=>{if(ul.hidden)return;const real=items.filter(x=>!x.none).length;
  if(e.key==='ArrowDown'&&real){e.preventDefault();sel=(sel+1)%real;show()}
  else if(e.key==='ArrowUp'&&real){e.preventDefault();sel=(sel-1+real)%real;show()}
  else if(e.key==='Enter'&&sel>=0){e.preventDefault();pick(sel)}
  else if(e.key==='Escape'){close()}});
 inp.addEventListener('blur',()=>setTimeout(close,150));
 inp.form&&inp.form.addEventListener('submit',close);
});
})();
