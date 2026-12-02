// Question Bank: data-driven. Add worlds in WORLDS, generators in G, hand-written items in STAT.
import {rnd,shuffle} from './util.js';
export const WORLDS=[
{id:1,n:'اعداد اعشاری',i:'🌋',c:'#f97316'},{id:2,n:'ارزش مکانی',i:'🏰',c:'#3b82f6'},
{id:3,n:'محور اعداد',i:'🧭',c:'#14b8a6'},{id:4,n:'جمع و تفریق',i:'⚗️',c:'#a855f7'},
{id:5,n:'ضرب اعشار',i:'🐉',c:'#ef4444'},{id:6,n:'مقایسه',i:'⚖️',c:'#eab308'},
{id:7,n:'تقسیم بر صحیح',i:'🧊',c:'#06b6d4'},{id:8,n:'تقسیم بر اعشار',i:'👑',c:'#ec4899'}];
const S=(n,p)=>(n/10**p).toFixed(p), T=['دهم','صدم','هزارم'], XP=[10,15,25];
let uid=0;
const wrap=o=>/^[\d.]+$/.test(o)?`{{${o}}}`:o;
function mk(w,d,stem,ans,dis,ex,steps,raw){
  const set=[ans];
  for(const x of dis)if(!set.some(y=>parseFloat(y)===parseFloat(x)))set.push(x);
  const pl=(ans.split('.')[1]||'').length;
  for(let k=1;set.length<4;k++){const c=(parseFloat(ans)+k*10**-pl).toFixed(pl);if(!set.includes(c))set.push(c)}
  set.length=4;
  const b={id:'q'+(++uid),topic:w,difficulty:d,xp:XP[d-1],explanation:ex,solutionSteps:steps};
  if(!raw&&Math.random()<.25){const t=Math.random()<.5;
    return{...b,type:'tf',question:`آیا ${stem} برابر ${wrap(t?ans:set[1])} است؟`,options:['درست','نادرست'],answer:t?0:1}}
  const o=shuffle(set.slice());
  return{...b,type:'mc',question:raw||`${stem} کدام است؟`,options:o.map(wrap),answer:o.indexOf(ans)};
}
const st=(w,d,q,ans,dis,ex)=>{const o=shuffle([ans,...dis]);
  return{id:'s'+(++uid),topic:w,difficulty:d,type:'mc',question:q,options:o.map(wrap),answer:o.indexOf(ans),xp:XP[d-1],explanation:ex,solutionSteps:[ex]}};
const G={
1:d=>{const k=Math.min(d,3),n=rnd(1,10**k-1),a=S(n,k);
  return mk(1,d,`مقدار اعشاری کسر {{${n}/${10**k}}}`,a,[S(n,k+1),S(n,k+2),S(n,k+3)],
  `مخرج {{${10**k}}} یعنی ${k} رقم اعشار؛ پس جواب {{${a}}} است.`,[`مخرج {{${10**k}}} است`,`صورت را با ${k} رقم اعشار می‌نویسیم`,`جواب: {{${a}}}`])},
2:d=>{const dc=Math.min(d+1,3),ds=Array.from({length:dc},()=>rnd(0,9)),p=rnd(0,dc-1),x=rnd(1,d>1?99:9)+'.'+ds.join(''),a=String(ds[p]);
  const dis=shuffle([0,1,2,3,4,5,6,7,8,9].map(String).filter(v=>v!==a)).slice(0,3);
  return mk(2,d,`رقم ${T[p]} عدد {{${x}}}`,a,dis,`رقم ${T[p]} همان رقم شمارهٔ ${p+1} بعد از ممیز است: {{${a}}}.`,
  ['ارقام بعد از ممیز به ترتیب: دهم، صدم، هزارم',`رقم ${T[p]} برابر {{${a}}} است`])},
3:d=>{const k=rnd(1,9),p=d>1?2:1,b10=d>1?rnd(0,89):rnd(0,9),s=S(b10,d>1?1:0),e=S(b10+1,d>1?1:0),m=b10*10+k,stp=d>1?'0.01':'0.1';
  const ans=S(m,p),dis=[S(m+1,p),S(m-1,p),S(b10*10+10-k,p)];
  return mk(3,d,`در تقسیم فاصلهٔ {{${s}}} تا {{${e}}} به ۱۰ قسمت مساوی، نقطهٔ ${k}ام بعد از {{${s}}}`,ans,dis,
  `هر قسمت {{${stp}}} است؛ پس {{${s}}} + ${k} × {{${stp}}} = {{${ans}}}.`,[`طول هر قسمت: {{${stp}}}`,`${k} قسمت از {{${s}}} جلو می‌رویم`,`جواب: {{${ans}}}`])},
4:d=>{const p=d>1?2:1,mx=d>2?9999:d>1?999:99,add=Math.random()<.5;let a=rnd(11,mx),b=rnd(11,mx);
  if(a===b)a++;if(!add&&a<b)[a,b]=[b,a];const r=add?a+b:a-b,ans=S(r,p);
  return mk(4,d,`حاصل {{${S(a,p)} ${add?'+':'−'} ${S(b,p)}}}`,ans,[S(r+1,p),S(r-1,p),S(r+10,p)],
  `ممیزها را زیر هم می‌نویسیم و ارقام هم‌ارزش را ${add?'جمع':'تفریق'} می‌کنیم: {{${ans}}}.`,['ممیزها زیر هم قرار می‌گیرند',`ارقام را ${add?'جمع':'کم'} می‌کنیم`,`جواب: {{${ans}}}`])},
5:d=>{let a,b,p,L;
  if(d===1){a=rnd(12,99);b=rnd(2,9);p=1;L=`${S(a,1)} × ${b}`}
  else if(d===2){a=rnd(12,99);b=rnd(12,99);p=2;L=`${S(a,1)} × ${S(b,1)}`}
  else{a=rnd(101,999);b=rnd(12,99);p=3;L=`${S(a,2)} × ${S(b,1)}`}
  const r=a*b,ans=S(r,p);
  return mk(5,d,`حاصل {{${L}}}`,ans,[S(r,p+1),S(r,p-1),S(r+10,p)],
  `ابتدا بدون ممیز ضرب می‌کنیم ({{${a} × ${b} = ${r}}}) و سپس ${p} رقم از راست ممیز می‌گذاریم: {{${ans}}}.`,
  [`{{${a} × ${b} = ${r}}}`,`مجموع ارقام اعشار دو عدد: ${p}`,`جواب: {{${ans}}}`])},
6:d=>{const sc=d>1?1000:10,lo=d>1?100:10,hi=d>1?999:99,v=new Set();while(v.size<4)v.add(rnd(lo,hi));
  const nums=[...v].map(x=>String(x/sc)),big=d===1||Math.random()<.5,sr=[...nums].sort((x,y)=>x-y),ans=big?sr[3]:sr[0];
  return mk(6,d,'',ans,nums.filter(x=>x!==ans),`ابتدا قسمت صحیح، سپس رقم دهم، صدم و هزارم را مقایسه می‌کنیم؛ جواب {{${ans}}} است.`,
  ['اول قسمت صحیح را مقایسه می‌کنیم','اگر برابر بود رقم دهم، بعد صدم و ...',`جواب: {{${ans}}}`],`کدام عدد ${big?'بزرگ‌تر':'کوچک‌تر'} است؟`)},
7:d=>{const n=d===1?rnd(2,5):d===2?rnd(3,9):rnd(11,19),p=d===1?1:2,q=rnd(11,99),r=q*n,ans=S(q,p);
  return mk(7,d,`حاصل {{${S(r,p)} ÷ ${n}}}`,ans,[S(q,p+1),S(q,p-1),S(q+1,p)],
  `مثل تقسیم اعداد صحیح تقسیم می‌کنیم و ممیز خارج‌قسمت را زیر ممیز مقسوم می‌گذاریم: {{${ans}}}.`,
  [`{{${r} ÷ ${n} = ${q}}}`,`ممیز را سر جای خودش می‌گذاریم`,`جواب: {{${ans}}}`])},
8:d=>{let q,a,sa,sb,f;
  if(d===1){const b=rnd(2,9);q=rnd(2,12);a=q*b;sa=S(a,1);sb=S(b,1);f=10}
  else if(d===2){const b=rnd(2,9);q=rnd(3,25);a=q*b*10;sa=S(a,2);sb=S(b,1);f=10}
  else{const b=rnd(11,49);q=rnd(3,20);a=q*b;sa=S(a,2);sb=S(b,2);f=100}
  const ans=String(q);
  return mk(8,d,`حاصل {{${sa} ÷ ${sb}}}`,ans,[String(q*10),(q/10).toFixed(1),String(q+1)],
  `مقسوم و مقسوم‌علیه را در {{${f}}} ضرب می‌کنیم تا مقسوم‌علیه صحیح شود؛ جواب {{${ans}}} است.`,
  [`هر دو عدد را در {{${f}}} ضرب می‌کنیم`,'تقسیم صحیح انجام می‌دهیم',`جواب: {{${ans}}}`])}};
const STAT={
1:d=>st(1,d,'کدام عدد با {{0.5}} برابر است؟','{{0.50}}',['{{0.05}}','{{5.0}}','{{0.005}}'],'صفرهای سمت راست اعشار ارزش عدد را تغییر نمی‌دهند.'),
2:d=>st(2,d,'در عدد {{3.482}} رقم ۴ در کدام مرتبه است؟','دهم',['صدم','هزارم','یکان'],'اولین رقم بعد از ممیز، رقم دهم است.'),
3:d=>st(3,d,'وسط فاصلهٔ {{0}} تا {{1}} روی محور کدام عدد است؟','{{0.5}}',['{{0.1}}','{{0.25}}','{{1.5}}'],'وسط ۰ و ۱ همان {{0.5}} است.'),
4:d=>st(4,d,'حاصل {{0.1 + 0.9}} کدام است؟','{{1}}',['{{0.19}}','{{1.9}}','{{0.9}}'],'{{0.1 + 0.9 = 1}}'),
5:d=>st(5,d,'حاصل {{0.1 × 0.1}} کدام است؟','{{0.01}}',['{{0.1}}','{{0.2}}','{{1}}'],'{{1 × 1 = 1}} و جمعاً دو رقم اعشار؛ پس {{0.01}}.'),
6:d=>st(6,d,'کدام عبارت درست است؟','{{0.5 = 0.50}}',['{{0.5 < 0.05}}','{{0.3 > 0.30}}','{{0.45 > 0.5}}'],'افزودن صفر به سمت راست اعشار عدد را تغییر نمی‌دهد.'),
7:d=>st(7,d,'حاصل {{0.9 ÷ 3}} کدام است؟','{{0.3}}',['{{3}}','{{0.03}}','{{0.6}}'],'{{9 ÷ 3 = 3}} و ممیز یک رقم از راست: {{0.3}}.'),
8:d=>st(8,d,'حاصل {{1 ÷ 0.1}} کدام است؟','{{10}}',['{{0.1}}','{{1}}','{{100}}'],'هر دو را در {{10}} ضرب می‌کنیم: {{10 ÷ 1 = 10}}.')};
export const buildQ=(w,d)=>STAT[w]&&Math.random()<.15?STAT[w](d):G[w](d);
