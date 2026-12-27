import fs from 'fs';import {hornea} from './hornea.mjs';import {hornea as hc} from './hcoche.mjs';
const E='chuta corre marca carga lanza remata recibe batea pitcher golpea saca guardia guardiam pega pegam esprinta nada golf putt esquia celebra lamenta vuela bota tacos bici'.split(' '),C='corre marca tapa remata recibe pitcher batea golpea guardia guardiam pega pegam celebra lamenta vuela carga chuta'.split(' ');
const L=[];for(const m of[0,1]){for(const k of E)L.push({s:`f/${k}-e${m?'m':'h'}.webp`,k,az:k==='nada'||k==='bici'||k==='tacos'?6:k==='golf'||k==='putt'?28:14,m});for(const k of C)L.push({s:`f/${k}-c${m?'m':'h'}.webp`,k,az:166,m})}
for(const l of L){l.n=256;l.aa=3;if(!/carga|golpea|saca|batea|golf|putt|esquia|bici/.test(l.k))l.x={util:0}}
const K=[0,13,-13].map((az,i)=>({s:`f/coche-${'cid'[i]}.webp`,k:'coche',az,m:0,n:256,aa:3}));
const ok=f=>fs.existsSync(f)&&fs.statSync(f).size>4500;
for(let v=0;v<6;v++)for(const[q,h]of[[K,hc],[L,hornea]]){const f=q.filter(l=>!ok(l.s));for(let i=0;i<f.length;i+=3){try{await h(f.slice(i,i+3))}catch(e){}}}
console.log('faltan',[...K,...L].filter(l=>!ok(l.s)).map(l=>l.s).join(' '),'total',[...K,...L].length);
