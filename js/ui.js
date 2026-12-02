// Router + screens + header + modals. Game logic lives in game.js / bank.js.
import {state,save,sub,reset} from './store.js';
import {fa,rich,$} from './util.js';
import {WORLDS} from './bank.js';
import {MISSIONS,session,points,level,newMedals,MEDALS,starsFor,canPlay,worldOpen,missionOpen,examOpen} from './game.js';
import {play,setVol,music} from './audio.js';
import {A} from './anim.js';
const app=$('#app'),S={};let last=null,cleanup=null;
const go=h=>{location.hash=h};
const sum=w=>[1,2,3].reduce((s,m)=>s+(state.progress[w+'-'+m]||0),0);
const stars=n=>'⭐'.repeat(n)+'☆'.repeat(3-n);
const hdr=()=>{const pc=(state.xp%150)/150*100;
  $('#hd').innerHTML=`<button class="ic" data-go="#/menu">🏠</button><div class="pf"><b>Lv ${fa(level(state.xp))}</b><div class="xb"><i style="width:${pc}%"></i></div></div><span>🪙 ${fa(state.coins)}</span><span>⭐ ${fa(state.score)}</span><button class="ic" data-act="mute">${state.settings.sfx?'🔊':'🔇'}</button><button class="ic" data-act="settings">⚙️</button>`};
function modal(h){const m=$('#modal');m.innerHTML=`<div class="card mdl">${h}</div>`;m.hidden=false;A.achieve('.mdl');
  m.onclick=e=>{if(e.target===m||e.target.closest('[data-x]'))m.hidden=true}}
const lockMsg=()=>modal('<h2>🔒 قفل است</h2><p>مرحلهٔ قبل را کامل کن (حداقل یک ⭐). برای آزمون نهایی، مأموریت آسان هر هشت دنیا را بگذران.</p><button class="btn gold" data-x>باشه</button>');
function settings(){const s=state.settings;
  modal(`<h2>⚙️ تنظیمات</h2><label>🔊 افکت‌های صوتی <input type="checkbox" id="s1" ${s.sfx?'checked':''}></label><label>🎵 موسیقی <input type="checkbox" id="s2" ${s.music?'checked':''}></label><label>🔈 بلندی صدا <input type="range" id="s3" min="0" max="1" step=".05" value="${s.vol}"></label><label>✨ انیمیشن‌ها <input type="checkbox" id="s4" ${s.motion?'checked':''}></label><button class="btn" id="s5">🗑️ پاک‌کردن پیشرفت</button><button class="btn gold" data-x>بستن</button>`);
  $('#s1').onchange=e=>{state.settings.sfx=e.target.checked;save()};
  $('#s2').onchange=e=>{state.settings.music=e.target.checked;save()};
  $('#s3').oninput=e=>{state.settings.vol=+e.target.value;setVol();save()};
  $('#s4').onchange=e=>{state.settings.motion=e.target.checked;save()};
  $('#s5').onclick=()=>{if(confirm('تمام پیشرفت پاک شود؟')){music(false);reset();$('#modal').hidden=true;go('#/menu')}}}
S.splash=()=>{app.innerHTML=`<section class="ctr"><div class="logo">⚔️</div><h1>Decimal Quest</h1><h2>نبرد اعشار</h2><p class="sub">ششم ابتدایی · فصل ۳ ریاضی</p><button class="btn gold" data-go="#/menu">شروع ماجراجویی 🚀</button></section>`;A.splash()};
S.menu=()=>{const ex=examOpen(state.progress);
  app.innerHTML=`<section class="ctr"><h1>منوی اصلی</h1><div class="col"><button class="btn gold" data-go="#/map">🗺️ نقشهٔ دنیاها</button><button class="btn" ${ex?'data-go="#/play/0/0"':'data-act="lock"'}>🎓 آزمون نهایی ${ex?'':'🔒'}</button><button class="btn" data-go="#/medals">🏅 مدال‌ها (${fa(state.medals.length)}/${fa(MEDALS.length)})</button><button class="btn" data-act="settings">⚙️ تنظیمات</button></div></section>`;A.enter('.col .btn')};
S.map=()=>{app.innerHTML=`<h1>نقشهٔ دنیاها</h1><div class="grid">${WORLDS.map(W=>{const o=worldOpen(state.progress,W.id);
  return`<div class="card wc ${o?'':'lk'}" style="--c:${W.c}" ${o?`data-go="#/world/${W.id}"`:'data-act="lock"'}><div class="em">${o?W.i:'🔒'}</div><b>${W.n}</b><small>دنیای ${fa(W.id)} · ${fa(sum(W.id))}/${fa(9)} ⭐</small></div>`}).join('')}</div><button class="btn" data-go="#/menu">↩️ بازگشت</button>`;A.reveal('.wc');A.hover('.wc')};
S.world=w=>{w=+w;const W=WORLDS[w-1];if(!W||!worldOpen(state.progress,w))return go('#/map');
  app.innerHTML=`<h1>${W.i} ${W.n}</h1><div class="col">${MISSIONS.map((M,i)=>{const m=i+1,o=missionOpen(state.progress,w,m);
  return`<div class="card mc ${o?'':'lk'}" ${o?`data-go="#/play/${w}/${m}"`:'data-act="lock"'}><div><b>${M.boss?'👹 ':''}${M.n}</b><small>${fa(M.c)} سؤال · ${fa(M.t)} ثانیه برای هر سؤال</small></div><span>${o?stars(state.progress[w+'-'+m]||0):'🔒'}</span></div>`}).join('')}</div><button class="btn" data-go="#/map">↩️ بازگشت</button>`;A.enter('.mc');A.hover('.mc')};
S.medals=()=>{app.innerHTML=`<h1>🏅 مدال‌ها</h1><div class="grid">${MEDALS.map(m=>{const e=state.medals.includes(m.id);
  return`<div class="card md ${e?'earned':'lk'}">${e?m.i:'🔒'}<b style="font-size:1rem">${m.n}</b><small>${m.t}</small></div>`}).join('')}</div><button class="btn" data-go="#/menu">↩️ بازگشت</button>`;A.reveal('.md')};
S.play=(w,m)=>{w=+w;m=+m;if(!canPlay(state.progress,w,m))return go('#/map');
  const Q=session(w,m),n=Q.qs.length,xp0=state.xp;let i=0,combo=0,sc=0,ok=0,mx=0,lock=false,tm=0,left=0;
  const show=()=>{const q=Q.qs[i];lock=false;
    app.innerHTML=`<div class="bar"><span>${Q.exam?'🎓':WORLDS[w-1].i} ${fa(i+1)}/${fa(n)}</span><span id="cb" class="cb"></span><span>⭐ <b id="sc">${fa(sc)}</b></span></div><div class="tm"><i id="tb"></i></div><div class="card q" id="qc">${rich(q.question)}</div><div class="ans">${q.options.map((o,k)=>`<button class="btn a" data-k="${k}">${rich(o)}</button>`).join('')}</div><div id="fb"></div>`;
    A.qIn('#qc');A.enter('.a');const t0=Date.now();left=Q.time;
    tm=setInterval(()=>{left=Math.max(0,Q.time-(Date.now()-t0)/1000);const tb=$('#tb');if(tb){tb.style.width=left/Q.time*100+'%';tb.classList.toggle('low',left/Q.time<.3)}if(left<=0)pick(-1)},100)};
  const pick=k=>{if(lock)return;lock=true;clearInterval(tm);
    const q=Q.qs[i],good=k===q.answer,L0=level(state.xp),btns=[...app.querySelectorAll('.a')];let msg;
    btns.forEach((b,x)=>{b.disabled=true;if(x===q.answer)b.classList.add('ok');else if(x===k)b.classList.add('bad')});
    if(good){combo++;mx=Math.max(mx,combo);ok++;const p=points(q,left,combo),s0=sc;sc+=p;
      state.score+=p;state.xp+=q.xp;state.coins+=combo>=3?2:1;state.stats.correct++;if(Q.time-left<4)state.stats.fast++;
      play('correct');play('coin');play('xp');A.correct(btns[k]);A.coin();A.count('#sc',s0,sc);
      if(combo>1){play('combo');$('#cb').textContent=`🔥 ×${fa(combo)}`;A.combo('#cb')}
      msg=`✅ آفرین! +${fa(p)} امتیاز · +${fa(q.xp)} XP`}
    else{combo=0;state.stats.wrong++;play('wrong');A.wrong(k<0?'#qc':btns[k]);msg=k<0?'⏰ زمان تمام شد!':'❌ این‌بار نشد'}
    if(level(state.xp)>L0)setTimeout(()=>play('levelup'),500);
    state.stats.maxCombo=Math.max(state.stats.maxCombo,mx);save();
    $('#fb').innerHTML=`<div class="card fb ${good?'g':'r'}"><b>${msg}</b><p>${rich(q.explanation)}</p><ol>${q.solutionSteps.map(s=>`<li>${rich(s)}</li>`).join('')}</ol><button class="btn gold" id="nx">${i+1>=n?'پایان 🏁':'سؤال بعدی ➡️'}</button></div>`;
    A.enter('.fb');$('.fb').scrollIntoView({behavior:'smooth',block:'nearest'});
    $('#nx').onclick=()=>{play('click');i++;i>=n?done():show()}};
  const done=()=>{const s=starsFor(ok,n),key=w+'-'+m,pr=state.progress;
    if(Q.exam)state.exam.best=Math.max(state.exam.best,Math.round(ok/n*100));else pr[key]=Math.max(pr[key]||0,s);
    if(ok===n)state.stats.perfect++;
    const nm=newMedals(state);state.medals.push(...nm.map(x=>x.id));save();
    last={w,m,s,ok,n,sc,mx,nm,xp0,exam:Q.exam};go('#/result')};
  app.onclick=e=>{const b=e.target.closest('.a');if(b)pick(+b.dataset.k)};
  if(Q.boss){play('combo');A.boss()}
  show();return()=>{clearInterval(tm);app.onclick=null}};
S.result=()=>{if(!last)return go('#/map');const r=last;last=null;let tid=0;
  const win=r.s>0,nx=!r.exam&&r.m<3&&win?`<button class="btn gold" data-go="#/play/${r.w}/${r.m+1}">مأموریت بعدی ➡️</button>`:'';
  play(win?(r.exam?'victory':'mission'):'defeat');
  app.innerHTML=`<section class="ctr"><div class="big" id="vi">${win?(r.exam?'🏆':'🎉'):'💔'}</div><h1>${win?(r.exam?'آزمون را گذراندی!':'مأموریت موفق!'):'دوباره تلاش کن!'}</h1><div class="st">${stars(r.s)}</div><div class="card rs"><p>پاسخ درست: <b>${fa(r.ok)}/${fa(r.n)}</b></p><p>امتیاز: <b id="rs">${fa(r.sc)}</b></p><p>بیشترین کمبو: <b>${fa(r.mx)}</b></p><p>XP کل: <b id="rx">${fa(state.xp)}</b></p></div><div class="col">${nx}<button class="btn" data-go="#/play/${r.w}/${r.m}">🔁 تلاش دوباره</button><button class="btn" data-go="${r.exam?'#/menu':'#/world/'+r.w}">↩️ بازگشت</button></div></section>`;
  A.victory(win);A.count('#rs',0,r.sc);A.count('#rx',r.xp0,state.xp);
  if(r.nm.length)tid=setTimeout(()=>{play('achieve');modal(`<h2>🏅 مدال جدید!</h2>${r.nm.map(x=>`<div class="md">${x.i}<b style="font-size:1rem">${x.n}</b><small>${x.t}</small></div>`).join('')}<button class="btn gold" data-x>عالی!</button>`)},1300);
  return()=>clearTimeout(tid)};
function route(){const [,n='splash',...a]=location.hash.slice(1).split('/');
  cleanup&&cleanup();cleanup=null;A.clear();$('#modal').hidden=true;
  try{cleanup=(S[n]||S.splash)(...a)||null}catch(err){console.error(err);app.innerHTML='<section class="ctr"><p>⚠️ خطایی رخ داد</p><button class="btn" data-go="#/menu">بازگشت</button></section>'}
  scrollTo(0,0)}
export function init(){hdr();sub(hdr);
  document.addEventListener('click',e=>{const t=e.target.closest('[data-go],[data-act]');if(!t)return;play('click');
    if(t.dataset.go)return go(t.dataset.go);const a=t.dataset.act;
    if(a==='settings')settings();else if(a==='lock')lockMsg();else if(a==='mute'){state.settings.sfx=!state.settings.sfx;save()}});
  document.addEventListener('pointerover',e=>{if(e.target.closest('.btn:not(:disabled),.wc,.mc'))play('hover')});
  addEventListener('hashchange',route);route()}
