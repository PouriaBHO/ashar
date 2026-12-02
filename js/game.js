// Game logic: no DOM. Scoring, missions, progression, achievements, question sessions.
import {buildQ,WORLDS} from './bank.js';
export const MISSIONS=[{n:'مأموریت آسان',d:1,t:30,c:6},{n:'مأموریت متوسط',d:2,t:20,c:6},{n:'نبرد باس (چالش سرعت)',d:3,t:12,c:6,boss:true}];
export const DEF=()=>({xp:0,score:0,coins:0,stats:{correct:0,wrong:0,maxCombo:0,fast:0,perfect:0},progress:{},medals:[],exam:{best:0},settings:{sfx:true,music:false,vol:.7,motion:true}});
export const level=xp=>Math.floor(xp/150)+1;
export const points=(q,left,combo)=>q.difficulty*100+Math.round(left)*5+Math.min(combo,5)*20;
export const starsFor=(r,n)=>{const p=r/n;return p>=.9?3:p>=.7?2:p>=.5?1:0};
export const worldOpen=(p,w)=>w===1||p[(w-1)+'-1']>0;
export const missionOpen=(p,w,m)=>worldOpen(p,w)&&(m===1||p[w+'-'+(m-1)]>0);
export const examOpen=p=>WORLDS.every(W=>p[W.id+'-1']>0);
export const canPlay=(p,w,m)=>w===0?examOpen(p):(w>=1&&w<=8&&m>=1&&m<=3&&missionOpen(p,w,m));
export function session(w,m){
  const ex=w===0,cfg=ex?{t:25,c:16}:MISSIONS[m-1],qs=[],seen=new Set();
  for(let i=0;qs.length<cfg.c&&i<300;i++){
    const ww=ex?qs.length%8+1:w,d=ex?(qs.length<8?2:3):Math.max(1,cfg.d-(qs.length<2?1:0)),q=buildQ(ww,d);
    if(!seen.has(q.question)){seen.add(q.question);qs.push(q)}}
  return{qs,time:cfg.t,boss:!!cfg.boss,exam:ex,w,m};
}
export const MEDALS=[
{id:'first',n:'اولین گام',i:'🥇',t:'اولین پاسخ درست',ok:s=>s.stats.correct>=1},
{id:'combo5',n:'کمبوی آتشین',i:'🔥',t:'۵ پاسخ درست پیاپی',ok:s=>s.stats.maxCombo>=5},
{id:'fast',n:'برق‌آسا',i:'⚡',t:'پاسخ درست زیر ۴ ثانیه',ok:s=>s.stats.fast>=1},
{id:'perfect',n:'بی‌نقص',i:'💎',t:'مأموریت ۱۰۰٪',ok:s=>s.stats.perfect>=1},
{id:'world',n:'فاتح دنیا',i:'🗺️',t:'همهٔ مأموریت‌های یک دنیا',ok:s=>WORLDS.some(W=>[1,2,3].every(m=>s.progress[W.id+'-'+m]>0))},
{id:'rich',n:'ثروتمند',i:'🪙',t:'۱۰۰ سکه',ok:s=>s.coins>=100},
{id:'exam',n:'قهرمان اعشار',i:'👑',t:'قبولی در آزمون نهایی (۷۰٪)',ok:s=>s.exam.best>=70}];
export const newMedals=s=>MEDALS.filter(m=>!s.medals.includes(m.id)&&m.ok(s));
