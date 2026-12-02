const FA='۰۱۲۳۴۵۶۷۸۹';
export const fa=s=>String(s).replace(/\d/g,d=>FA[d]).replace(/\./g,'٫');
// {{...}} = math run: Persian digits + isolated LTR; prose digits -> Persian
export const rich=s=>String(s).split(/\{\{(.+?)\}\}/).map((t,i)=>i%2?`<bdi dir="ltr" class="m">${fa(t)}</bdi>`:t.replace(/\d/g,d=>FA[d])).join('');
export const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
export const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
export const $=(s,r=document)=>r.querySelector(s);
