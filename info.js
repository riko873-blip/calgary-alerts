// Floating "i" button (bottom right) that opens a panel explaining each notice type and data source.
(function(){
const TYPES=[
 ['#e0362c','Traffic incidents','Collisions, stalls and other incidents reported by the City’s traffic operations centre.','City of Calgary Open Data, updated every few minutes.','Links to the City traffic report and Google Maps.'],
 ['#f08a00','Construction detours','Lane and road closures for construction that are still in effect today.','City of Calgary Open Data; the City updates this list every few weeks.','Shows the closure dates. Links to the City traffic report.'],
 ['#a8551b','Road projects','Major City road and transportation projects, such as interchanges, bridges and corridor upgrades.','City of Calgary Open Data. Projects have no dates, so they show regardless of the time window.','Links to the project’s page on calgary.ca with schedules and updates.'],
 ['#d6127e','Proposed developments','Development permits currently on public notice (being advertised). This is when neighbours can comment.','City of Calgary Open Data, updated daily.','Links to DMap, where you can read the plans and leave a comment.'],
 ['#7b2cbf','Development permits','All development permit applications, from new homes and garages to commercial buildings, with their status and decision.','City of Calgary Open Data, updated daily.','Details shows status, dates, decision, use, applicant and any appeal. DMap is linked only while the application is still in progress, because DMap drops finished ones.'],
 ['#1b7f5a','Land use / rezoning','Applications to change a site’s zoning (land use redesignation), for example from R-C1 to R-CG.','City of Calgary Open Data, updated daily.','Details shows the current and proposed zoning, status and applicant. DMap is linked while the application is active.'],
 ['#3a6ea5','Building permits','Building permits for construction and renovation, including estimated project cost and contractor. Hidden by default because there are many.','City of Calgary Open Data, updated daily.','Details shows status, applied, issued and completed dates, work type, cost, housing units, applicant and contractor. The City has no public page per building permit.'],
 ['#0a84c6','Water main breaks','Recorded breaks in City water mains. Always shows the past year, whatever time window you pick.','City of Calgary Open Data, updated weekly but often months behind. Live outages are on the City’s water outages map.','Details shows the break date, the type of break and whether the pipe is still in service. Links to the current water outages map.'],
 ['#6b7b83','311 requests','Service requests residents have made to 311, such as potholes, graffiti and snow. Hidden by default because there are many.','City of Calgary Open Data, updated daily. Many requests are placed at the community’s centre point, not the exact spot.','Details shows the request number, status, dates and department. There is no public page per request, but you can look up a number on 311 Online.'],
 ['#93a7b0','City news','The latest City of Calgary newsroom releases. Releases that mention your neighbourhood or street are listed first.','City newsroom feed. News isn’t tied to a location, so it isn’t filtered by distance.','Links to the full news release.'],
];
const PROP=[
 ['Assessed value','The City’s assessed market value for the property in the current assessment year, with the change from last year.'],
 ['Estimated property tax','Assessed value × the City and provincial tax rates for that year. It doesn’t include local improvement or BRZ levies, exemptions or phase-ins, so your tax notice and myTax are the official amounts.'],
 ['Assessment history','Past assessed values for the same roll number, from the City’s historical assessments data.'],
 ['Compared with nearby','Other properties within about 250 m with the same assessment class and use code. It shows the median, the range, and where this property ranks. On the map, green lots are lower and red lots are higher.'],
];
const css=`.ib{position:fixed;right:20px;bottom:20px;z-index:2000;width:52px;height:52px;border-radius:50%;border:0;background:#ff5fae;color:#fff;font:800 24px/1 Georgia,serif;cursor:pointer;box-shadow:0 0 0 3px #fff,0 6px 18px #d6127e66}
.ib:hover{background:#ff7dbe}
.ib{text-transform:none}
.ib:focus-visible{outline:3px solid #d6127e;outline-offset:3px}
dialog.ip{border:0;border-radius:16px;padding:0;width:min(720px,calc(100vw - 24px));max-height:min(86vh,900px);background:var(--panel,#fff);color:var(--ink,#13242e);box-shadow:0 20px 60px #0006}
dialog.ip::backdrop{background:#0008}
.ip .hd{position:sticky;top:0;background:inherit;display:flex;justify-content:space-between;align-items:center;gap:10px;padding:16px 20px;border-bottom:1px solid var(--line,#ddd)}
.ip h2{margin:0;font-size:22px}
.ip .x{min-width:44px;min-height:44px;border-radius:10px;border:1px solid var(--line,#ddd);background:transparent;color:inherit;font-size:20px;cursor:pointer}
.ip .bd{padding:6px 20px 20px;overflow:auto}
.ip h3{font-size:16px;margin:18px 0 6px}
.ip .t{display:grid;grid-template-columns:14px minmax(0,1fr);gap:10px;padding:10px 0;border-bottom:1px solid var(--line,#ddd)}
.ip .t:last-child{border:0}
.ip .t i{width:12px;height:12px;border-radius:50%;margin-top:6px}
.ip .t b{display:block}
.ip .t p{margin:2px 0;font-size:14px}
.ip .t .m{color:var(--mute,#5a6b73)}
.ip h2,.ip h3,.ip .t b{text-transform:capitalize}
.ip .lead{font-size:14px;color:var(--mute,#5a6b73);margin:10px 0 0}`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
const e=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const d=document.createElement('dialog');d.className='ip';d.setAttribute('aria-labelledby','ipT');
const isProp=/\/property(\.html)?\/?$/i.test(location.pathname),isRE=/\/realestate(\.html)?\/?$/i.test(location.pathname),isEV=/\/events(\.html)?\/?$/i.test(location.pathname);
const EV=[['Saddledome banner','Upcoming concerts, games and shows at the Scotiabank Saddledome from Ticketmaster, soonest first. Click one for tickets and details. 2026–27 is the Saddledome’s farewell season; the Flames move to Scotia Place in 2027.'],['City events and programs','Events, drop-in programs and activities published by the City of Calgary, such as recreation centre programs, festivals and community events, filtered to your area and time window. Source: City of Calgary Open Data, updated daily. Links go to the City’s details or registration page.'],['Concerts, sports and shows','Ticketed events at venues in your area from Ticketmaster, when a Ticketmaster key is set up. Links go to the Ticketmaster event page.'],['Downtown, bars and restaurants','Concerts, comedy, food and drink events, theatre and more that venues, bars, restaurants and organizers list on the Downtown Calgary events calendar (exploredowntownyyc.com), plus UCalgary Students’ Union events. Updated hourly. Bars & Restaurants marks events at pubs, breweries, lounges and restaurants. Links go to the organizer’s listing. Things like weekly trivia or drink specials are only here if a venue lists them; there is no open citywide source for those.'],['Area and time window','Area sets how far from your address to look (up to all of Calgary); the time window sets how far ahead. Use the chips to show or hide each type.']];
const RE=[['Area values','The median and range of City-assessed values for properties of the chosen type in your area, and the median change from last year’s assessment. Assessments estimate market value as of July 1 of the previous year, so they’re a guide, not sale prices.'],['Nearby properties','Every assessed property in the area with its value, change from last year and year built. Click a column to sort, or a row to zoom the map to it. Your own property is highlighted when the address matches a lot.'],['Map shading','Lots are shaded from green (lower value) to red (higher value) within the type you’ve picked.']];
const PAGES={
 news:['About City news','Headlines come from the City of Calgary newsroom, refreshed every 15 minutes.',[['Topics','Each release is sorted into a topic (roads and transit, safety, water and utilities, parks and recreation, council and planning) by the words in its headline and summary, so a few may land in the wrong group.'],['Mentions your area','After you enter an address, releases that name your community or street are flagged and listed first.']]],
 services:['About City services info','Everything here comes from City of Calgary open data and public City pages for the address you enter.',[['Waste and recycling','Your black, blue and green cart days and the next pickup date, from the City’s collection schedule. Holiday changes aren’t included; check the holiday schedule link around holidays. Apartments and businesses often use private collection and won’t show a schedule.'],['Snow and street cleaning','The citywide snow route parking ban status, whether your street is a snow route, its plowing priority, and the most recent street cleaning dates for streets at your address.'],['Transit','The closest active bus and CTrain stops, the routes that serve them and live departure times from Calgary Transit’s real-time feed, refreshed every 45 seconds.']]],
 profile:['About the community profile','The community is found from the City’s community boundaries.',[['People and housing','Population, homes, people per home, ownership, ages and housing types from the City’s civic census. The last civic census was in 2019, so these numbers are older than the rest of the site.'],['Social disorder','Monthly calls to police about disorder (disturbances, suspicious people, drug or alcohol activity and similar), not reported crime. The per-1,000-residents figure compares your community with Calgary as a whole.']]],
 amenities:['About local amenities','Everything here is City of Calgary open data, measured from your address.',[['Schools','Public, Catholic, charter and private schools with grades and board. Your designated school depends on your address and grade; check with the school board.'],['Parks, playgrounds and off-leash areas','City parks larger than 0.3 hectares, playgrounds (grouped from the City’s play equipment list) and designated off-leash areas. Distances are to the nearest edge.'],['Rinks, courts and facilities','Outdoor rinks (often flooded by community associations in winter), tennis, pickleball and basketball courts, skate parks and toboggan hills, plus recreation centres, pools, arenas, libraries and community centres.']]],
 officials:['About elected officials','Representatives come from Open North’s Represent service, which compiles official City, Legislature and House of Commons lists; the ward outline comes from City open data.',[['City','Your ward councillor and the mayor. Councillors are reached through the City’s contact form or 311.'],['Province and Canada','Your MLA (Legislative Assembly of Alberta) and MP (House of Commons), with emails and office phone numbers.']]]};
const pgKey=Object.keys(PAGES).find(k=>new RegExp('/'+k+'(\\.html)?/?$','i').test(location.pathname));
const body=pgKey?`<p class="lead">${e(PAGES[pgKey][1])}</p><h3>What each section shows</h3>${PAGES[pgKey][2].map(([n,w])=>`<div class="t"><i style="background:#ff5fae"></i><div><b>${e(n)}</b><p>${e(w)}</p></div></div>`).join('')}`:isEV?`<p class="lead">Events come live from the City of Calgary’s open data, the Downtown Calgary and UCalgary Students’ Union event calendars and, for ticketed shows, Ticketmaster.</p>
<h3>What each section shows</h3>
${EV.map(([n,w])=>`<div class="t"><i style="background:#ff5fae"></i><div><b>${e(n)}</b><p>${e(w)}</p></div></div>`).join('')}`:isRE?`<p class="lead">Values on this page come live from the City of Calgary's public assessment data. </p>
<h3>What each section shows</h3>
${RE.map(([n,w])=>`<div class="t"><i style="background:#ff5fae"></i><div><b>${e(n)}</b><p>${e(w)}</p></div></div>`).join('')}`:isProp?`<p class="lead">Everything on this page comes live from the City of Calgary's public assessment data when you look up an address.</p>
<h3>What each section shows</h3>
${PROP.map(([n,w])=>`<div class="t"><i style="background:#ff5fae"></i><div><b>${e(n)}</b><p>${e(w)}</p></div></div>`).join('')}
<h3>Official City tools</h3><p style="font-size:14px;margin:0">myTax shows your official assessment and tax notice. Assessment Search lets you compare properties. The payment and TIPP links explain how and when to pay.</p>`
:`<p class="lead">Everything here comes live from public City of Calgary sources when you search. Distances are measured from your address, and each notice links to the most specific official page available.</p>
<h3>Notice types</h3>
${TYPES.map(([c,n,w,s,l])=>`<div class="t"><i style="background:${c}"></i><div><b>${e(n)}</b><p>${e(w)}</p><p class="m"><strong>Source:</strong> ${e(s)}</p><p class="m"><strong>Links and Details:</strong> ${e(l)}</p></div></div>`).join('')}
<h3>Air quality, weather and safety</h3><p style="font-size:14px;margin:0 0 10px">Weather warnings and current conditions come from Environment Canada, the Air Quality Health Index from Environment Canada’s Calgary stations, and the fire ban status from the City’s fire ban page, all refreshed every 10 minutes. A red banner appears when a warning or fire ban is in effect. The nearest fire station and police district are from City open data.</p>
<h3>Outages and service changes</h3><p style="font-size:14px;margin:0">ENMAX power outages, Calgary Transit service changes and gas outages don’t publish location data this site can read, so they’re offered as quick links to the official pages.</p>`;
d.innerHTML=`<div class="hd"><h2 id="ipT">${pgKey?PAGES[pgKey][0]:isEV?'About live events':isRE?'About local property assessments':isProp?'About property tax lookup':'About the notice types'}</h2><button class="x" type="button" aria-label="Close">✕</button></div><div class="bd">${body}
<p class="lead">Not an official City of Calgary product. Address lookup uses OpenStreetMap (Nominatim).</p></div>`;
const b=document.createElement('button');b.className='ib';b.type='button';b.textContent='i';b.setAttribute('aria-label','About the notice types and data');b.title='About the notice types and data';
document.body.append(b,d);
b.onclick=()=>{try{d.showModal()}catch(x){d.setAttribute('open','')}};
d.querySelector('.x').onclick=()=>d.close();
d.addEventListener('click',ev=>{if(ev.target===d)d.close()});
})();
