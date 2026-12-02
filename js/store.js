// Storage Manager + App State (LocalStorage, safe against failures)
import {DEF} from './game.js';
const K='decimalquest.v1',subs=[];
export let state=DEF();
const merge=(a,b)=>{for(const k in b)a[k]=b[k]&&typeof b[k]==='object'&&!Array.isArray(b[k])?merge(a[k]||{},b[k]):b[k];return a};
export function load(){try{state=merge(DEF(),JSON.parse(localStorage.getItem(K)||'{}'))}catch{state=DEF()}return state}
export function save(){try{localStorage.setItem(K,JSON.stringify(state))}catch{}subs.forEach(f=>f())}
export const sub=f=>subs.push(f);
export function reset(){state=DEF();save()}
