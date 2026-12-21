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
document.addEventListener('DOMContentLoaded',()=>{
 const b=document.getElementById('defbtn'),inp=document.getElementById('addr');if(!b||!inp)return;
 const say=t=>window.YYC_TOAST&&YYC_TOAST(t);
 function draw(){const v=inp.value.trim(),on=!!v&&get().toLowerCase()===v.toLowerCase();b.hidden=!v;b.setAttribute('aria-pressed',on);
  const l=on?'Clear Default Address':'Set As Default Address';b.title=l;b.setAttribute('aria-label',l)}
 b.onclick=()=>{const v=inp.value.trim(),on=get().toLowerCase()===v.toLowerCase();
  try{on?localStorage.removeItem(K):localStorage.setItem(K,v)}catch(e){}
  say(on?'Default address cleared':v+' will open first on this device');draw()};
 inp.addEventListener('input',draw);inp.addEventListener('yycset',draw);draw();
});
})();
