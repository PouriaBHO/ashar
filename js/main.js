import {load,state,sub} from './store.js';
import {unlock,setVol,music} from './audio.js';
import {init} from './ui.js';
load();
let mu;
sub(()=>{setVol();if(mu!==undefined&&mu!==state.settings.music){mu=state.settings.music;music(mu)}});
addEventListener('pointerdown',()=>{unlock();mu=state.settings.music;music(mu)},{once:true});
init();
