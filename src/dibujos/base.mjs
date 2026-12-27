/** Herramientas de dibujo que comparten todos los diseños: colores, curvas y piezas de SVG. */
export const f1=n=>(+n).toFixed(1).replace(/\.0$/,'');
export const azar=s=>()=>{s=(s*16807+11)%2147483647;return s/2147483647};
const hx=c=>{c=c.replace('#','');if(c.length===3)c=[...c].map(x=>x+x).join('');return[0,2,4].map(i=>parseInt(c.slice(i,i+2),16))};
export const mez=(a,b,t)=>{const A=hx(a),B=hx(b);return'#'+A.map((x,i)=>Math.round(x+(B[i]-x)*t).toString(16).padStart(2,'0')).join('')};
export const osc=(c,t=.25)=>mez(c,'#1a0f0a',t), cla=(c,t=.25)=>mez(c,'#ffffff',t);
export const lum=c=>{const[r,g,b]=hx(c);return(r*.3+g*.59+b*.11)/255};
// Curva cerrada suave por puntos
export const muestra=(p,k=8)=>{const n=p.length,o=[];for(let i=0;i<n;i++){const a=p[(i-1+n)%n],b=p[i],c=p[(i+1)%n],d=p[(i+2)%n];for(let j=0;j<k;j++){const t=j/k,t2=t*t,t3=t2*t;o.push([0,1].map(q=>.5*(2*b[q]+(c[q]-a[q])*t+(2*a[q]-5*b[q]+4*c[q]-d[q])*t2+(3*b[q]-a[q]-3*c[q]+d[q])*t3)))}}return o};
export const cur=p=>{const n=p.length;let s=`M${f1(p[0][0])} ${f1(p[0][1])}`;for(let i=0;i<n;i++){const a=p[(i-1+n)%n],b=p[i],c=p[(i+1)%n],d=p[(i+2)%n];s+=`C${f1(b[0]+(c[0]-a[0])/6)} ${f1(b[1]+(c[1]-a[1])/6)} ${f1(c[0]-(d[0]-b[0])/6)} ${f1(c[1]-(d[1]-b[1])/6)} ${f1(c[0])} ${f1(c[1])}`}return s+'Z'};
export const sim=h=>[...h.map(([x,y])=>[60+x,y]),...h.slice(1,-1).reverse().map(([x,y])=>[60-x,y])];
// Borde con mechones: largo, paso y cuánto caen
export const mech=(p,L=3,paso=5,cae=.6,s=7)=>{const q=muestra(p,14),r=azar(s);let area=0;for(let i=0;i<q.length;i++){const a=q[i],b=q[(i+1)%q.length];area+=a[0]*b[1]-b[0]*a[1]}const sg=area>0?1:-1;const pts=[q[0]];let ac=0;for(let i=1;i<q.length;i++){ac+=Math.hypot(q[i][0]-q[i-1][0],q[i][1]-q[i-1][1]);if(ac>=paso*(.7+r()*.6)){pts.push(q[i]);ac=0}}
let d=`M${f1(pts[0][0])} ${f1(pts[0][1])}`;for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,nx=dy/l*sg,ny=-dx/l*sg,k=L*(.6+r()*.8),m=[a[0]+dx*.62+nx*k,a[1]+dy*.62+ny*k+k*cae];d+=`Q${f1(a[0]+dx*.2+nx*k*.7)} ${f1(a[1]+dy*.2+ny*k*.7)} ${f1(m[0])} ${f1(m[1])}Q${f1(b[0]-dx*.12+nx*k*.15)} ${f1(b[1]-dy*.12+ny*k*.15)} ${f1(b[0])} ${f1(b[1])}`}return d+'Z'};
export const onda=(p,k=5,s=7)=>{const q=muestra(p,14),r=azar(s),t=[q[0]];let area=0,ac=0;for(let i=0;i<q.length;i++){const a=q[i],b=q[(i+1)%q.length];area+=a[0]*b[1]-b[0]*a[1];if(i){ac+=Math.hypot(a[0]-q[i-1][0],a[1]-q[i-1][1]);if(ac>=k*(.8+r()*.5)){t.push(a);ac=0}}}return`M${f1(t[0][0])} ${f1(t[0][1])}`+t.map((_,i)=>{const b=t[(i+1)%t.length],l=Math.hypot(b[0]-t[i][0],b[1]-t[i][1])*.56;return`A${f1(l)} ${f1(l)} 0 0 ${area>0?1:0} ${f1(b[0])} ${f1(b[1])}`}).join('')+'Z'};
export const P=(d,c,x='')=>`<path d="${d}" fill="${c}"${x}/>`, T=(d,c,w=1,x='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${x}/>`;
export const E=(x,y,a,b,c,z='')=>`<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(a)}" ry="${f1(b)}" fill="${c}"${z}/>`;
export const G=(s,t)=>`<g transform="${t}">${s}</g>`, esp=s=>s+G(s,'matrix(-1 0 0 1 120 0)');
let nid=0; export const clip=(d,s)=>{const i='c'+(nid++);return`<clipPath id="${i}"><path d="${d}"/></clipPath><g clip-path="url(#${i})">${s}</g>`};
export const DEFS=`<svg width="0" height="0" style="position:absolute"><defs>
<radialGradient id="luz" cx=".42" cy=".2" r=".6"><stop offset="0" stop-color="#fff" stop-opacity=".42"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
<radialGradient id="som" cx=".5" cy=".4" r=".62"><stop offset=".55" stop-color="#1c0e08" stop-opacity="0"/><stop offset="1" stop-color="#1c0e08" stop-opacity=".42"/></radialGradient>
<linearGradient id="baj" x1="0" y1="0" x2="0" y2="1"><stop offset=".45" stop-color="#1c0e08" stop-opacity="0"/><stop offset="1" stop-color="#1c0e08" stop-opacity=".3"/></linearGradient>
<radialGradient id="hue" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#1c0e08" stop-opacity=".5"/><stop offset="1" stop-color="#1c0e08" stop-opacity="0"/></radialGradient>
<radialGradient id="bri" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff" stop-opacity=".6"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
<radialGradient id="iri" cx=".5" cy=".85" r=".7"><stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></radialGradient>
<linearGradient id="aguita" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9f3ff" stop-opacity=".75"/><stop offset="1" stop-color="#1f6fa5" stop-opacity=".45"/></linearGradient></defs></svg>`;
export const bulto=(d,f=1)=>P(d,'url(#luz)',f<1?` opacity="${f}"`:'')+P(d,'url(#som)');
// Pelo: trazos que salen del centro de la cara
export const pelo=(n,L,c,{x=60,y=66,rx=44,ry=46,cy=58,s=3,o=.35,w=.8,cae=.25,hueco=12}={})=>{const r=azar(s);let a='',b='';for(let i=0;i<n;i++){const t=r()*6.283,k=Math.sqrt(r()),px=60+Math.cos(t)*k*rx,py=cy+Math.sin(t)*k*ry;let dx=px-x,dy=py-y;const l=Math.hypot(dx,dy);if(l<hueco)continue;dx/=l;dy=dy/l+cae;const u=L*(.6+r()*.8),z=(r()-.5)*L*.5,q=`M${f1(px)} ${f1(py)}q${f1(dx*u*.5+z*.5)} ${f1(dy*u*.5)} ${f1(dx*u)} ${f1(dy*u)}`;i%2?a+=q:b+=q}const cl=lum(c)>.75;return T(a,osc(c,cl?.22:.42),w,` opacity="${o}"`)+T(b,cla(c,cl?.8:lum(c)<.25?.3:.42),w,` opacity="${o}"`)};
export const rizos=(n,k,c,{rx=40,ry=44,cy=56,s=5,o=.5}={})=>{const r=azar(s);let a='',b='';for(let i=0;i<n;i++){const t=r()*6.283,q=Math.sqrt(r()),x=60+Math.cos(t)*q*rx,y=cy+Math.sin(t)*q*ry,u=k*(.7+r()*.6);const d=`M${f1(x-u)} ${f1(y)}a${f1(u)} ${f1(u)} 0 1 1 ${f1(u*1.5)} ${f1(u*.7)}`;i%2?a+=d:b+=d}return T(a,osc(c,lum(c)>.75?.2:.4),1.1,` opacity="${o}"`)+T(b,cla(c,lum(c)<.25?.25:.5),1.1,` opacity="${o}"`)};
// Ojos
export const ojo=(x,y,r,iris='#5b3216',{pup='o',borde='#17100d',blanco=0,inc=0,alto=1}={})=>{const u=60+x,k=r*1.22;let s=E(u,y,k*1.12,k*alto*1.02,borde);if(blanco)s+=E(u,y,k*.98,k*.88*alto,'#f7f3ee');s+=E(u,y,r,r*alto,iris)+E(u,y,r,r*alto,'url(#iri)')+(pup==='v'?E(u,y,r*.3,r*.82*alto,'#0d0908'):pup==='h'?E(u,y,r*.72,r*.32,'#0d0908'):E(u,y,r*.56,r*.56,'#0d0908'));s+=E(u-r*.32,y-r*.36,r*.3,r*.3,'#fff')+E(u+r*.32,y+r*.36,r*.14,r*.14,'#fff',' opacity=".75"');s+=T(`M${f1(u-k*1.15)} ${f1(y-k*.25*alto)}Q${f1(u)} ${f1(y-k*1.45*alto)} ${f1(u+k*1.15)} ${f1(y-k*.25*alto)}`,borde,r*.32);return inc?G(s,`rotate(${inc} ${u} ${y})`):s};
export const ojos=(x,y,r,iris,o={})=>{const[a,b]=Array.isArray(iris)?iris:[iris,iris];return ojo(-x,y,r,a,{...o,inc:-(o.inc??0)*-1})+ojo(x,y,r,b,{...o,inc:-(o.inc??0)})};
