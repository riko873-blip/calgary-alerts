// City of Calgary notices around a point: the list of open datasets and how each row becomes a notice.
// Shared by Home and Community Impacts.
window.YYC_NOTICES=(function(){
const SODA='https://data.calgary.ca/resource/';
const titleCase=s=>String(s||'').toLowerCase().replace(/\b([a-z])/g,m=>m.toUpperCase()).replace(/\b(Ne|Nw|Se|Sw)\b/g,m=>m.toUpperCase());
const dmap=n=>'https://dmap.calgary.ca/?p='+encodeURIComponent(n);
// DMap only lists applications that are still active; finished, new or cancelled ones show "Application not found".
const onDmap=s=>/circulation|review|advertis|pending decision|pending appeal|^hold|submitted|received/i.test(s||'')&&!/cancel|refus|released|complet|closed|expired|revoked|withdrawn|approved|inactive/i.test(s||'');
const BT={A:'Full circular',B:'Split',C:'Corrosion',D:'Fitting',E:'Joint',F:'Diagonal crack',G:'Hole',S:'Saddle'};
const breakType=c=>(c||'').toUpperCase().replace(/[^A-Z]/g,'').split('').map(x=>BT[x]).filter(Boolean).join(', ');
const d8=v=>{const d=v&&new Date(v);return d&&!isNaN(d)?d.toLocaleDateString(undefined,{year:'numeric',month:'short',day:'numeric'}):''};
const gmaps=(la,lo)=>`https://www.google.com/maps/search/?api=1&query=${la},${lo}`;
const ptOf=r=>{const c=r.point?.coordinates||r.multipoint?.coordinates?.[0];if(c)return[+c[1],+c[0]];const la=parseFloat(r.latitude),lo=parseFloat(r.longitude);return isFinite(la)&&isFinite(lo)?[la,lo]:null};
const money=v=>v&&+v?'$'+Math.round(+v).toLocaleString():'';
const parseDate=(s,utc)=>s?new Date(utc&&!/Z$/.test(s)?s+'Z':s):null;

// Each source: Socrata dataset id, how to filter it, and how to turn a row into a card.
const SOURCES=[
 {key:'traffic',icon:'traffic',label:'Traffic incidents',color:'#cf2e25',id:'35ra-9556',date:'start_dt_utc',utc:true,
  row:r=>({title:r.incident_info,sub:r.description,links:[['City traffic report','https://calgary.ca/roads/conditions/traffic']]})},
 {key:'detour',icon:'detour',label:'Construction detours',color:'#b85f00',id:'w8zq-79bq',date:'start_dt',active:'end_dt',clientGeo:true,
  row:r=>({title:r.construction_info||'Construction detour',sub:[r.description,r.end_dt&&'Until '+fmt(parseDate(r.end_dt))].filter(Boolean).join(' · '),links:[['City traffic report','https://calgary.ca/roads/conditions/traffic']]})},
 {key:'roadproj',icon:'roadproj',label:'Road projects',color:'#8a4a1c',id:'sizs-hgef',
  row:r=>({title:r.title,sub:[r.projecttype,r.completion&&'Completion: '+r.completion,r.budget&&'Budget: '+r.budget].filter(Boolean).join(' · '),body:r.description,links:r.url?[['Project page',r.url]]:[]})},
 {key:'notice',icon:'notice',label:'Proposed developments',color:'#b8166f',id:'8rd9-gix2',date:'dp_ad_dt',
  row:r=>({title:`${r.xtrnl_file_no}: ${r.job_dscrn||'Development permit'}`,sub:[titleCase(r.posse_addr),r.job_sta_lng_dscrn,r.lud_cd&&'Zoning '+r.lud_cd,r.dp_ad_end_dt&&'Comments until '+fmt(parseDate(r.dp_ad_end_dt))].filter(Boolean).join(' · '),links:[['Open in DMap',dmap(r.xtrnl_file_no)]]})},
 {key:'dp',icon:'dp',label:'Development permits',color:'#7b2cbf',id:'6933-unw5',date:'applieddate',
  row:r=>({title:`${r.permitnum}: ${r.description||r.proposedusedescription||'Development permit'}`,sub:[titleCase(r.address),r.statuscurrent,r.decision&&'Decision: '+r.decision].filter(Boolean).join(' · '),
   details:[['Permit',r.permitnum],['Status',r.statuscurrent],['Applied',d8(r.applieddate)],['Decision',r.decision&&`${r.decision}${r.decisiondate?' ('+d8(r.decisiondate)+')':''}`],['Released',d8(r.releasedate)],['Type',r.permitteddiscretionary],['Category',r.category],['Proposed use',r.proposedusedescription],['Zoning',r.landusedistrict],['Applicant',r.applicant],['Community',titleCase(r.communityname)],['Appeal (SDAB)',r.sdabnumber&&`${r.sdabnumber}${r.sdabdecision?' · '+r.sdabdecision:''}`]],
   links:onDmap(r.statuscurrent)?[['Open in DMap',dmap(r.permitnum)]]:[]})},
 {key:'landuse',icon:'landuse',label:'Land use / rezoning',color:'#17795a',id:'33vi-ew4s',date:'applieddate',clientGeo:true,
  row:r=>({title:`${r.permitnum}: ${r.description||'Land use redesignation'}`,sub:[titleCase(r.address),r.statuscurrent,r.fromlud&&`${r.fromlud} → ${r.proposedlud||'?'}`].filter(Boolean).join(' · '),
   details:[['File',r.permitnum],['Status',r.statuscurrent],['Applied',d8(r.applieddate)],['Completed',d8(r.completeddate)],['From',r.fromlud],['Proposed',r.proposedlud],['Applicant',r.applicant],['Addresses',r.locationaddresses]],
   links:onDmap(r.statuscurrent)?[['Open in DMap',dmap(r.permitnum)]]:[]})},
 {key:'bp',icon:'bp',label:'Building permits',color:'#3a6ea5',id:'c2es-76ed',date:'applieddate',
  row:r=>({title:`${r.permitnum}: ${r.description||r.workclass||'Building permit'}`,sub:[titleCase(r.originaladdress),r.permittype,r.statuscurrent,money(r.estprojectcost)&&'Est. '+money(r.estprojectcost)].filter(Boolean).join(' · '),
   details:[['Permit',r.permitnum],['Status',r.statuscurrent],['Applied',d8(r.applieddate)],['Issued',d8(r.issueddate)],['Completed',d8(r.completeddate)],['Type',r.permittype],['Work',[r.workclassgroup,r.workclass].filter(Boolean).join(' · ')],['Est. cost',money(r.estprojectcost)],['Housing units',+r.housingunits?r.housingunits:''],['Floor area',+r.totalsqft?Math.round(+r.totalsqft).toLocaleString()+' sq ft':''],['Applicant',r.applicantname],['Contractor',r.contractorname],['Community',titleCase(r.communityname)]],
   links:[]})},
 {key:'water',icon:'water',label:'Water main breaks',color:'#0878b5',id:'dpcu-jr23',date:'break_date',minDays:365,
  row:r=>({title:'Water main break'+(breakType(r.break_type)?': '+breakType(r.break_type).toLowerCase():''),sub:'Shown for the past year: the City updates this record weekly, often months behind',
   details:[['Break date',d8(r.break_date)],['Type of break',breakType(r.break_type)&&`${breakType(r.break_type)} (code ${r.break_type})`],['Pipe',r.status==='ACTIVE'?'Still in service':r.status==='RETIRED'?'Since retired':r.status]],
   links:[['Current water outages map','https://www.calgary.ca/wateroutages']]})},
 {key:'311',icon:'r311',label:'311 requests',color:'#5d6d75',id:'iahh-g8bj',date:'requested_date',limit:400,
  row:r=>({title:r.service_name,sub:[r.address?titleCase(r.address):r.location_type==='Community Centrepoint'?'Location shown is the community centre point, not the exact spot':'',r.status_description,r.agency_responsible].filter(Boolean).join(' · '),
   details:[['Request #',r.service_request_id],['Status',r.status_description],['Requested',d8(r.requested_date)],['Last updated',d8(r.updated_date)],['Closed',d8(r.closed_date)],['Handled by',r.agency_responsible],['Reported via',r.source],['Community',titleCase(r.comm_name)],['Location',r.address?titleCase(r.address):r.location_type]],
   links:[['Look up on 311 Online','https://www.calgary.ca/311online']]})},
];

const fmt=d=>d&&!isNaN(d)?d.toLocaleDateString(undefined,{month:'short',day:'numeric',year:d.getFullYear()===new Date().getFullYear()?undefined:'numeric'}):'';
const ago=d=>{if(!d||isNaN(d))return'';const m=(Date.now()-d)/6e4;if(m<0)return fmt(d);if(m<60)return Math.round(m)+' min ago';if(m<1440)return Math.round(m/60)+' h ago';if(m<10080)return Math.round(m/1440)+' days ago';return fmt(d)};
const km0=m=>m<1000?Math.round(m/10)*10+' m':(m/1000).toFixed(m<10000?1:0)+' km';
const km=m=>km0(m).replace('.0 ',' ');
function dist(a,b){const R=6371e3,r=Math.PI/180,dLa=(b[0]-a[0])*r,dLo=(b[1]-a[1])*r,x=Math.sin(dLa/2)**2+Math.cos(a[0]*r)*Math.cos(b[0]*r)*Math.sin(dLo/2)**2;return 2*R*Math.asin(Math.sqrt(x))}
const floatTs=d=>new Date(d.getTime()-d.getTimezoneOffset()*6e4).toISOString().slice(0,19);

// Load one source around [lat, lon]. Returns notices, newest first as the City sends them.
async function load(s,[la,lo],r,days,stale=()=>false){
 const since=floatTs(new Date(Date.now()-days*864e5)),now=floatTs(new Date());
 const get=async geo=>{const where=[];
  if(geo)where.push(`within_circle(point, ${la}, ${lo}, ${r})`);
  if(s.date&&!s.active)where.push(`${s.date} >= '${s.minDays>days?floatTs(new Date(Date.now()-s.minDays*864e5)):since}'`);
  if(s.active)where.push(`(${s.active} >= '${now}' OR ${s.active} IS NULL)`);
  const p={$limit:s.limit||(geo?500:3000)};if(where.length)p.$where=where.join(' AND ');if(s.date)p.$order=s.date+' DESC';
  const url=SODA+s.id+'.json?'+new URLSearchParams(p);
  let res;for(let a=0;a<3;a++){try{res=await fetch(url);if(res.ok||res.status===400)break}catch(e){res=null}if(stale())return;await new Promise(z=>setTimeout(z,1200*(a+1)))}
  return res};
 // If the City changes a dataset's location column to text, the map query fails with 400; then filter by distance here instead.
 let res=await get(!s.clientGeo);if(res&&res.status===400&&!s.clientGeo)res=await get(false);if(stale())return[];
 if(!res||!res.ok)throw new Error(res?'HTTP '+res.status:'network error');
 const out=[];for(const row of await res.json()){const pt=ptOf(row);if(!pt)continue;const d=dist([la,lo],pt);if(d>r)continue;
  out.push({...s.row(row),src:s,pt,d,date:s.date?parseDate(row[s.date],s.utc):null,uid:s.key+'-'+(out.length+1)})}
 return out}
return{SOURCES,load,ago,km,fmt,gmaps,dist,titleCase}})();
