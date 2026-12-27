import fs from 'fs'; let s; const R=(a,b)=>{if(!s.includes(a))throw 'NO '+a;s=s.replaceAll(a,()=>b)};
s=fs.readFileSync('util.mjs','utf8');
R("P,T,E,G,clip,cur,mech,onda,osc,cla,mez,f1,lum} from","P,T,E,G,clip,cur,muestra,onda,osc,cla,mez,f1,lum} from");
s+=`
/** Pelo largo: contorno liso en ondas suaves, sin picos */
export const mech=(p,L=3,paso=7)=>{const q=muestra(p,14),n=q.length;let area=0,tot=0;const ac=[0];for(let i=0;i<n;i++){const a=q[i],b=q[(i+1)%n];area+=a[0]*b[1]-b[0]*a[1];tot+=Math.hypot(b[0]-a[0],b[1]-a[1]);ac.push(tot)}
const sg=area>0?1:-1,w=Math.max(4,Math.round(tot/(paso*1.75))),N=w*4,o=[];let j=0;for(let k=0;k<N;k++){const t=tot*k/N;while(ac[j+1]<t)j++;const u=(t-ac[j])/((ac[j+1]-ac[j])||1),a=q[j],b=q[(j+1)%n],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,h=L*(.42*Math.sin(k*Math.PI/2)*(.75+.25*Math.sin(k*1.3))+.25);o.push([a[0]+dx*u+dy/l*sg*h,a[1]+dy*u-dx/l*sg*h])}return cur(o)};
`; fs.writeFileSync('util.mjs',s);
s=fs.readFileSync('perros.mjs','utf8');
R("'Bulldog francés':{c:'#5a5553',","'Bulldog francés':{os:.92,c:'#5a5553',");R("mz:2,r:1.02}","mz:2,r:.8,hy:1.25}");R("md:.84,r:.92,os:.8,","md:.8,r:.74,os:.9,hy:1.2,");
R("(i*.618)%1","(i*.7549)%1");R("(i*.383+.12)%1","(i*.5698+.12)%1"); fs.writeFileSync('perros.mjs',s);
s=fs.readFileSync('demas.mjs','utf8'); R("(i*.618)%1","(i*.7549)%1");R("(i*.383+.1)%1","(i*.5698+.1)%1");
const a=s.indexOf(" const L=[[[118,104]"),b=s.indexOf("export const TARANTULAS");
s=s.slice(0,a)+` const L=[[[122,108],[142,80],[164,96],[180,148]],[[114,111],[130,96],[144,114],[150,149]],[[104,112],[92,114],[84,126],[78,149]],[[98,110],[72,116],[44,122],[22,148]]],F=[[[118,102],[134,68],[156,82],[168,142]],[[110,102],[122,82],[134,104],[134,143]],[[100,104],[88,106],[100,124],[98,143]],[[94,100],[46,66],[24,84],[8,142]]];
 return suelo(100,84)+F.map(l=>pata(l,osc(c,.28),1)).join('')+S([[94,92],[78,72],[52,68],[32,80],[28,100],[44,114],[72,114],[92,108]],ab,{pl:2.2,s:7,h:5})+S([[88,100],[94,86],[112,82],[130,90],[134,104],[122,116],[100,115]],mez(c,m,.18),{pl:1.2,s:5,h:4})+T('M130 108Q140 114 138 126M124 112Q132 118 128 128',osc(c,.15),7)+T('M138 126L135 132M128 128L126 134','#1c1412',3)+L.map(l=>pata(l,c)).join('')+[[125,89],[130,92],[120,88]].map(([x,y],i)=>E(x,y,2.6-i*.4,2.6-i*.4,'#120c0a')+E(x+.8,y-.9,.8,.8,'#fff')).join('')}
`+s.slice(b); R("q,f?8:9.500)","q,f?6:7)");R("5.400,4.800,f?","4.600,4.200,f?");R("export function cobaya({c,m,b,","export function cobaya({pt,c,m,b,");R("liso?osc(c,.1):osc(m??c,.12)","pt??(liso?osc(c,.1):osc(m??c,.12))");R("Himalaya:{c:'#fbf7f0'}","Himalaya:{c:'#fbf7f0',pt:'#5a463c'}");R("+E(150,118,9,6,","+(pt?E(171,114,8,9,pt,' opacity=\".85\"'):'')+E(150,118,9,6,");fs.writeFileSync('demas.mjs',s);
