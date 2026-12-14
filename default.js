// "Set as default address": saved on this device only (localStorage). Loaded in <head> so the
// page's own start-up code finds the default address and searches it automatically.
(function(){
const K='yycDefaultAddr';
const get=()=>{try{return localStorage.getItem(K)||''}catch(e){return''}};
const def=get();
if(def){try{
 localStorage.setItem('yycTaxAddr',def);
 const a=JSON.parse(localStorage.getItem('yycAlerts')||'{}');a.addr=def;localStorage.setItem('yycAlerts',JSON.stringify(a));
}catch(e){}}
const css=`.defrow{display:flex;flex-wrap:wrap;align-items:center;gap:4px 10px;font-size:13px;margin-top:6px;min-height:24px}
.defrow button{font:inherit;font-size:13px;font-weight:700;background:none;border:0;padding:2px 0;min-height:24px;color:var(--ink);cursor:pointer;text-decoration:underline;text-underline-offset:3px}
.defrow button{text-transform:capitalize}
.defrow .on{color:var(--mute)}`;
document.addEventListener('DOMContentLoaded',()=>{
 const box=document.querySelector('.sbox'),inp=document.getElementById('addr');if(!box||!inp)return;
 const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
 const row=document.createElement('div');row.className='defrow';box.after(row);
 const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function draw(){const d=get(),v=inp.value.trim();
  if(d&&d.toLowerCase()===v.toLowerCase())row.innerHTML=`<span class="on">★ This is your default address on this device</span><button type="button" data-a="clear">Clear default</button>`;
  else row.innerHTML=(v?`<button type="button" data-a="set">☆ Set “${esc(v.length>40?v.slice(0,40)+'…':v)}” as default</button>`:'')+(d?`<span class="on">Default: ${esc(d)}</span><button type="button" data-a="clear">Clear</button>`:'');
  for(const b of row.querySelectorAll('button'))b.onclick=()=>{try{b.dataset.a==='set'?localStorage.setItem(K,inp.value.trim()):localStorage.removeItem(K)}catch(e){}draw()}}
 inp.addEventListener('input',draw);inp.form&&inp.form.addEventListener('submit',()=>setTimeout(draw,0));
 setInterval(()=>{if(document.activeElement!==inp)draw()},2000);
 draw();
});
})();
