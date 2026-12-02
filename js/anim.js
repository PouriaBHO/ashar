// GSAP animations. Each: trigger by screen/event; short durations; cleared on route change via A.clear(); respects reduced-motion + setting.
import {state} from './store.js';
import {fa} from './util.js';
const on=()=>window.gsap&&state.settings.motion&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
const fx=()=>document.getElementById('fx');
const spawn=(t,x,y)=>{const e=document.createElement('span');e.className='fxp';e.textContent=t;e.style.left=x+'px';e.style.top=y+'px';fx().appendChild(e);return e};
const burst=el=>{const r=el.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
  for(let i=0;i<8;i++){const e=spawn(['✨','⭐','🎉'][i%3],x,y);
    gsap.to(e,{x:(Math.random()-.5)*220,y:(Math.random()-.8)*180,opacity:0,rotation:Math.random()*360,duration:.8,ease:'power2.out',onComplete:()=>e.remove()})}};
export const A={
  clear(){if(window.gsap)gsap.globalTimeline.clear();fx().replaceChildren()},
  splash(){on()&&gsap.timeline().from('.logo',{scale:0,rotation:-25,duration:.8,ease:'back.out(1.7)'}).from('.ctr h1,.ctr h2,.sub,.ctr .btn',{y:20,opacity:0,stagger:.12,duration:.4,ease:'power2.out'},'-=.3')},
  enter(s){on()&&gsap.from(s,{y:24,opacity:0,duration:.4,stagger:.07,ease:'power2.out',clearProps:'all'})},
  reveal(s){on()&&gsap.from(s,{scale:.6,opacity:0,duration:.5,stagger:.06,ease:'back.out(1.5)',clearProps:'all'})},
  hover(s){if(!on())return;document.querySelectorAll(s).forEach(el=>{
    el.addEventListener('mouseenter',()=>gsap.to(el,{y:-6,scale:1.03,duration:.2,overwrite:'auto'}));
    el.addEventListener('mouseleave',()=>gsap.to(el,{y:0,scale:1,duration:.2,overwrite:'auto'}))})},
  qIn(s){on()&&gsap.from(s,{x:-40,opacity:0,duration:.35,ease:'power3.out',clearProps:'all'})},
  correct(el){if(!on())return;gsap.fromTo(el,{scale:1},{scale:1.08,yoyo:true,repeat:1,duration:.15});burst(el)},
  wrong(s){on()&&gsap.fromTo(s,{x:0},{x:10,duration:.06,repeat:5,yoyo:true,ease:'sine.inOut',clearProps:'x'})},
  combo(s){on()&&gsap.fromTo(s,{scale:.5,opacity:0},{scale:1.2,opacity:1,duration:.3,yoyo:true,repeat:1,ease:'back.out(2)'})},
  coin(){if(!on())return;const x=innerWidth/2,y=innerHeight*.6;
    for(let i=0;i<5;i++){const e=spawn('🪙',x,y);gsap.to(e,{x:(Math.random()-.5)*120,y:-y+20,duration:.8,delay:i*.06,ease:'power2.in',onComplete:()=>e.remove()})}},
  count(s,a,b){const el=document.querySelector(s);if(!el)return;if(!on()){el.textContent=fa(b);return}
    const o={v:a};gsap.to(o,{v:b,duration:.9,ease:'power1.out',onUpdate:()=>{el.textContent=fa(Math.round(o.v))}})},
  achieve(s){on()&&gsap.fromTo(s,{scale:.5,rotation:-10,opacity:0},{scale:1,rotation:0,opacity:1,duration:.6,ease:'back.out(1.8)'})},
  boss(){const e=document.createElement('div');e.className='boss';e.textContent='👹 نبرد باس!';fx().appendChild(e);
    if(!on()){setTimeout(()=>e.remove(),1000);return}
    gsap.timeline({onComplete:()=>e.remove()}).from(e,{scale:3,opacity:0,duration:.4,ease:'power3.out'}).to(e,{x:6,repeat:5,yoyo:true,duration:.05}).to(e,{opacity:0,duration:.4,delay:.2})},
  victory(win){if(!on())return;gsap.fromTo('#vi',{scale:0},{scale:1,duration:1,ease:'elastic.out(1,.5)'});
    if(win)for(let i=0;i<24;i++){const e=spawn(['🎊','🎉','⭐','✨'][i%4],Math.random()*innerWidth,-30);
      gsap.to(e,{y:innerHeight+60,rotation:360,duration:2+Math.random()*1.5,delay:Math.random()*.8,ease:'none',onComplete:()=>e.remove()})}}
};
