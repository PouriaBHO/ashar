// Procedural Web Audio: osc + gain envelopes, throttling, voice cap, independent sfx/music, unlock on gesture
import {state} from './store.js';
let ctx,mst,sfx,mus,vcs=0,seen={},timer=0,step=0;
const P={
click:[[660,'square',.06,0,.12]],hover:[[900,'sine',.03,0,.05]],
correct:[[523,'triangle',.12,0,.3],[659,'triangle',.12,.09,.3],[784,'triangle',.22,.18,.3]],
wrong:[[200,'sawtooth',.2,0,.18],[150,'sawtooth',.3,.16,.18]],
coin:[[988,'square',.07,0,.1],[1319,'square',.22,.07,.1]],
xp:[[600,'sine',.08,0,.2],[800,'sine',.08,.06,.2],[1000,'sine',.14,.12,.2]],
combo:[[440,'triangle',.08,0,.3],[554,'triangle',.08,.07,.3],[659,'triangle',.08,.14,.3],[880,'triangle',.25,.21,.3]],
levelup:[[392,'square',.1,0,.15],[523,'square',.1,.1,.15],[659,'square',.1,.2,.15],[784,'square',.1,.3,.15],[1046,'square',.35,.4,.15]],
mission:[[523,'triangle',.15,0,.3],[659,'triangle',.15,.15,.3],[784,'triangle',.15,.3,.3],[1046,'triangle',.4,.45,.3]],
achieve:[[784,'sine',.12,0,.3],[988,'sine',.12,.1,.3],[1319,'sine',.4,.2,.3],[1568,'sine',.4,.3,.15]],
victory:[[523,'square',.12,0,.15],[523,'square',.12,.15,.15],[523,'square',.12,.3,.15],[659,'square',.3,.45,.15],[784,'square',.5,.8,.15]],
defeat:[[330,'sawtooth',.25,0,.15],[262,'sawtooth',.25,.25,.15],[196,'sawtooth',.5,.5,.15]]};
const M=[262,330,392,330,294,349,440,349];
function ensure(){
  try{if(!ctx){const C=window.AudioContext||window.webkitAudioContext;if(!C)return false;
    ctx=new C();mst=ctx.createGain();mst.connect(ctx.destination);sfx=ctx.createGain();mus=ctx.createGain();mus.gain.value=.25;sfx.connect(mst);mus.connect(mst);setVol()}
  if(ctx.state==='suspended')ctx.resume();return true}catch{return false}}
export const unlock=()=>ensure();
export function setVol(){if(mst)mst.gain.value=state.settings.vol}
function tone(f,type,dur,at,vol,out){const t=ctx.currentTime+at,o=ctx.createOscillator(),g=ctx.createGain();
  o.type=type;o.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  o.connect(g);g.connect(out);vcs++;o.onended=()=>{o.disconnect();g.disconnect();vcs--};o.start(t);o.stop(t+dur+.05)}
export function play(n){
  if(!state.settings.sfx||!ctx||ctx.state==='closed'||!P[n])return;
  const now=performance.now();if(now-(seen[n]||0)<(n==='hover'?150:60)||vcs>14)return;seen[n]=now;
  P[n].forEach(a=>tone(...a,sfx))}
export function music(on){clearInterval(timer);timer=0;if(!on||!ensure())return;
  timer=setInterval(()=>{if(document.hidden||vcs>14)return;tone(M[step++%8],'sine',.35,0,.2,mus)},420)}
document.addEventListener('visibilitychange',()=>{if(ctx)document.hidden?ctx.suspend():ctx.resume()});
