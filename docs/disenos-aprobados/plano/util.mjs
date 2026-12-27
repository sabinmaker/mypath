import {P,T,E,G,clip,cur,muestra,onda,osc,cla,mez,f1,lum} from '../caras/base.mjs'; export {P,T,E,G,clip,cur,onda,osc,cla,mez,f1,lum};
export const suelo=(x,a)=>E(x,150,a,4.5,'#5b6b7a',' opacity=".22"');
export const mv=(p,x,y,s=1)=>p.map(([a,b])=>[a*s+x,b*s+y]);
export const forma=(p,pl)=>!pl||pl==='corto'?cur(p):pl==='rizo'?onda(p,7):mech(p,{medio:1.25,largo:3.2,lana:3}[pl]??pl,{medio:8,largo:8.5,lana:7}[pl]??7,pl==='largo'?1:.7,6);
/** Forma lisa con luz arriba y sombra abajo */
export const sil=(p,c,{pl,m='',s=6,h=4,o=.2,q=.16,b}={})=>{const d=forma(p,pl),R='M-60 -60H280V240H-60Z',D=y=>cur(mv(p,0,y));return P(d,c,b?` stroke="${b}" stroke-width="1.2"`:'')+clip(d,m+(s?P(R+D(-s),osc(c,.6),` opacity="${o}" fill-rule="evenodd"`):'')+(h?P(R+D(h),'#fff',` opacity="${q}" fill-rule="evenodd"`):''))};
export const cola=(p,w0,w1)=>{const n=p.length,a=[],b=[];p.forEach((q,i)=>{const r=p[Math.max(0,i-1)],s=p[Math.min(n-1,i+1)],dx=s[0]-r[0],dy=s[1]-r[1],l=Math.hypot(dx,dy)||1,w=(typeof w0==='function')?w0(i/(n-1)):w0+(w1-w0)*i/(n-1);a.push([q[0]-dy/l*w,q[1]+dx/l*w]);b.unshift([q[0]+dy/l*w,q[1]-dx/l*w])});return[...a,...b]};
export const ojo=(x,y,a=3,c='#1d1614',iris)=>(iris?E(x,y,a*1.25,a*1.3,iris):'')+E(x,y,a*.92,a,c)+E(x+a*.32,y-a*.38,a*.34,a*.34,'#fff');
export const ojoB=(x,y,a,iris,v)=>E(x,y,a,a*1.08,iris)+E(x,y,v?a*.36:a*.6,v?a*.92:a*.62,'#17120f')+E(x+a*.32,y-a*.4,a*.28,a*.28,'#fff');

/** Pelo largo: contorno liso en ondas suaves, sin picos */
export const mech=(p,L=3,paso=7)=>{const q=muestra(p,14),n=q.length;let area=0,tot=0;const ac=[0];for(let i=0;i<n;i++){const a=q[i],b=q[(i+1)%n];area+=a[0]*b[1]-b[0]*a[1];tot+=Math.hypot(b[0]-a[0],b[1]-a[1]);ac.push(tot)}
const sg=area>0?1:-1,w=Math.max(4,Math.round(tot/(paso*1.75))),N=w*4,o=[];let j=0;for(let k=0;k<N;k++){const t=tot*k/N;while(ac[j+1]<t)j++;const u=(t-ac[j])/((ac[j+1]-ac[j])||1),a=q[j],b=q[(j+1)%n],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,h=L*(.42*Math.sin(k*Math.PI/2)*(.75+.25*Math.sin(k*1.3))+.25);o.push([a[0]+dx*u+dy/l*sg*h,a[1]+dy*u-dx/l*sg*h])}return cur(o)};
