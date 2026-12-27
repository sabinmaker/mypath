// La calle del examen práctico, en perspectiva. Todo dibujado aquí.
import { mez, osc, cla } from './base.mjs';
export const VISTA_CALLE = '0 0 480 300';
const f = (n) => n.toFixed(1);
const rnd=s=>()=>((s=(s*16807)%2147483647)/2147483647); let N=0; const id=()=>'q'+(++N);
const W=480,H=300,F=330;let HZ=112,ALT=3.1,D=8.5;const cam=(a,b,c)=>{HZ=a;ALT=b;D=c}; // cámara
const P=(x,y,z)=>{const d=Math.max(.6,z+D);return[W/2+x*F/d,HZ+(ALT-y)*F/d]};
const pol=(ps,c,e='')=>`<path d="M${ps.map(q=>P(...q).map(f).join(' ')).join('L')}Z" fill="${c}" ${e}/>`;
const lg=(st,h=0)=>{const i=id();return[`url(#${i})`,`<linearGradient id="${i}" x1="0" y1="0" x2="${h?1:0}" y2="${h?0:1}">${st.map(([o,c,a=1])=>`<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient>`]};
const DEF=`<filter id="b2" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2"/></filter><filter id="b4" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="3.500"/></filter><linearGradient id="lz" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="#9dbbd0"/><stop offset=".45" stop-color="#3d5264"/><stop offset="1" stop-color="#18222c"/></linearGradient>`;
const LEJ=150, C0=-7.6;
const suelo=(z0,z1,x0,x1,c,e)=>pol([[x0,0,z0],[x1,0,z0],[x1,0,z1],[x0,0,z1]],c,e);
const FACH=['#d9b99a','#c98f74','#e4d6c0','#b7c0c4','#cdb27f','#b9806c','#d7dbd6'];
const casaL=(lado,z0,z1,h,k,r)=>{const x=lado*11.2;let o='';const c=lado<0?cla(k,.08):osc(k,.1);
 o+=pol([[x,0,z0],[x,h,z0],[x,h,z1],[x,0,z1]],c)+pol([[x,h,z0],[x-lado*.5,h+.3,z0],[x-lado*.5,h+.3,z1],[x,h,z1]],osc(k,.35))+pol([[x,h,z0],[x-lado*.5,h+.3,z0],[x-lado*.5,h-.2,z0],[x,h-.5,z0]],osc(k,.2));
 o+=pol([[x,0,z0],[x,h,z0],[x+lado*14,h,z0],[x+lado*14,0,z0]],lado<0?osc(k,.28):osc(k,.38));
 // bajos con escaparate y toldo
 o+=pol([[x,0,z0],[x,3,z0],[x,3,z1],[x,0,z1]],osc(k,.42));const n=Math.max(1,Math.round((z1-z0)/4)),p=(z1-z0)/n,t=['#b5453b','#2f6d62','#2f527d','#c98a2d'][Math.floor(r()*4)];
 for(let i=0;i<n;i++){const a=z0+i*p+.5,b=z0+(i+1)*p-.5;o+=pol([[x,.5,a],[x,2.4,a],[x,2.4,b],[x,.5,b]],'#33485a')+pol([[x,1.7,a],[x,2.4,a],[x,2.4,b],[x,1.7,b]],'#cfe0ea','opacity=".22"')+pol([[x,.5,a],[x,1,a],[x,1,b],[x,.5,b]],t,'opacity=".5"')+pol([[x,.5,(a+b)/2-.06],[x,2.4,(a+b)/2-.06],[x,2.4,(a+b)/2+.06],[x,.5,(a+b)/2+.06]],'#1f2c38')+pol([[x,2.75,a-.2],[x-lado*1.1,2.2,a-.2],[x-lado*1.1,2.2,b+.2],[x,2.75,b+.2]],t);
  for(let y=4;y<h-1.6;y+=3)o+=pol([[x,y-.2,a+.3],[x,y+1.7,a+.3],[x,y+1.7,b-.3],[x,y-.2,b-.3]],'#f1ece2')+pol([[x,y,a+.5],[x,y+1.5,a+.5],[x,y+1.5,b-.5],[x,y,b-.5]],r()>.8?'#f5d99a':'#5b7488')+pol([[x,y+.7,a+.5],[x,y+1.5,a+.5],[x,y+1.5,(a+b)/2],[x,y+.7,a+.9]],'#dcebf3','opacity=".45"')+pol([[x-lado*.35,y-.25,a+.1],[x-lado*.35,y-.02,a+.1],[x-lado*.35,y-.02,b-.1],[x-lado*.35,y-.25,b-.1]],osc(k,.4))}
 return o};
const arbol=(x,z,s=1)=>{const[a,b]=P(x,0,z),[,c]=P(x,2.3*s,z),u=F/(z+D)*s;const r=rnd(Math.round(z*7+x*13+99));r();let o=`<ellipse cx="${f(a+u*.6)}" cy="${f(b)}" rx="${f(u*1.500)}" ry="${f(u*.3)}" fill="#1b2630" opacity=".3"/><path d="M${f(a-u*.13)} ${f(b)}L${f(a-u*.08)} ${f(c-u*.5)}H${f(a+u*.08)}L${f(a+u*.13)} ${f(b)}Z" fill="#6a4e3a"/>`;const y=c-u*1.100;for(const[k,n,R]of[['#2f5f3f',16,1],['#437d4c',16,.88],['#6fa45d',12,.62]])for(let i=0;i<n;i++){const t=r()*6.28,q=Math.sqrt(r())*R;o+=`<circle cx="${f(a+Math.cos(t)*q*u*1.250-(1-R)*u*.6)}" cy="${f(y+Math.sin(t)*q*u*1.200-(1-R)*u*.8)}" r="${f(u*(.3+r()*.22))}" fill="${k}"/>`}return o};
const farola=(x,z)=>{const l=Math.sign(x),[a,b]=P(x,0,z),[c,d]=P(x,6,z),[e,g]=P(x-l*1.6,6.2,z),u=F/(z+D);return`<path d="M${f(a)} ${f(b)}L${f(c)} ${f(d)}Q${f(c)} ${f(g)} ${f(e)} ${f(g)}" fill="none" stroke="#39434c" stroke-width="${f(u*.12)}"/><ellipse cx="${f(e)}" cy="${f(g+u*.06)}" rx="${f(u*.35)}" ry="${f(u*.1)}" fill="#39434c"/>`};
// Coche por detrás. x metros, z metros
const coche=(x,z,k,{freno=false,int=0,mat='7241 KDX',alto=1.5,g=0,tipo=0}={})=>{const[a,b]=P(x,0,z),u=F/(z+D)*1.86/100;const[c,d]=lg([[0,cla(k,.45)],[.3,cla(k,.12)],[.6,k],[1,osc(k,.35)]]);const luz=freno?'#ff2b2b':'#b3151d',A=alto/1.5;
 return d+`<ellipse cx="${f(a)}" cy="${f(b)}" rx="${f(u*60)}" ry="${f(u*9)}" fill="#0c1218" opacity=".5" filter="url(#b2)"/><g transform="translate(${f(a)} ${f(b)}) rotate(${g}) scale(${u.toFixed(3)})">
 <rect x="-45" y="-17" width="17" height="18" rx="4" fill="#14181c"/><rect x="28" y="-17" width="17" height="18" rx="4" fill="#14181c"/>
 <path d="M-50 -14C-52 -34 -50 -46 -44 -50C-40 -66 -34 ${-78*A} -26 ${-81*A}C-10 ${-85*A} 10 ${-85*A} 26 ${-81*A}C34 ${-78*A} 40 -66 44 -50C50 -46 52 -34 50 -14C48 -9 -48 -9 -50 -14Z" fill="${c}" stroke="${osc(k,.55)}" stroke-width=".8"/>
 <path d="M-37 -52C-34 -64 -30 ${-73*A} -25 ${-75*A}C-9 ${-78*A} 9 ${-78*A} 25 ${-75*A}C30 ${-73*A} 34 -64 37 -52C12 -49 -12 -49 -37 -52Z" fill="url(#lz)" stroke="#11171d" stroke-width="1.200"/>
 <path d="M-20 ${-76*A}L-8 ${-77*A}L-20 -51L-33 -52Z" fill="#fff" opacity=".17"/><path d="M-19 -51V-58Q-13 -63 -7 -58V-50M7 -50V-58Q13 -63 19 -58V-51" fill="#121a22" opacity=".75"/>
 <path d="M-26 ${-81*A}C-10 ${-85*A} 10 ${-85*A} 26 ${-81*A}" stroke="#fff" stroke-width="1.600" opacity=".7" fill="none"/><path d="M-46 -45Q0 -40 46 -45" stroke="#fff" stroke-width="1.800" opacity=".55" fill="none"/>
 <path d="M-40 -49L-42 -22Q0 -18 42 -22L40 -49" fill="none" stroke="${osc(k,.6)}" stroke-width=".9" opacity=".8"/>
 ${[-1,1].map(s=>`<g transform="scale(${s} 1)">${freno?'<ellipse cx="41" cy="-38" rx="20" ry="13" fill="#ff3b30" opacity=".5" filter="url(#b2)"/>':''}<path d="M31 -44Q42 -46 48 -44Q51 -36 49 -31Q40 -31 32 -34Z" fill="${luz}" stroke="#5b0a0f" stroke-width=".7"/><path d="M33 -42Q42 -44 47 -42" stroke="#ff9d93" stroke-width="1" fill="none"/>${int===s?'<ellipse cx="45" cy="-30" rx="15" ry="11" fill="#ffb02e" opacity=".85" filter="url(#b2)"/><path d="M36 -34L49 -35Q50 -31 49 -28L38 -30Z" fill="#ffd45e"/>':'<path d="M37 -34L49 -35Q50 -31 49 -29L38 -31Z" fill="#e59a3a"/>'}</g>`).join('')}
 <rect x="-17" y="-37" width="34" height="9" rx="1.500" fill="#f6f7f4" stroke="#39434c" stroke-width=".7"/><rect x="-17" y="-37" width="4" height="9" rx="1" fill="#2952a3"/><text x="2" y="-30.200" font-size="6.400" font-weight="700" text-anchor="middle" fill="#1b2026">${mat}</text>
 <path d="M-49 -18Q0 -13 49 -18L48 -11Q0 -7 -48 -11Z" fill="#20262c"/><rect x="24" y="-12" width="9" height="3" rx="1.500" fill="#b9c3ca"/>
 ${tipo?`<g transform="translate(0 ${-84*A})"><path d="M-9 -9H9L10 1H-10Z" fill="#1f63b8" stroke="#0f3463" stroke-width=".7"/><text y="-1" font-size="9" font-weight="800" text-anchor="middle" fill="#fff">L</text></g>`:''}</g>`};
const viene=(x,z,k)=>{const[a,b]=P(x,0,z),u=F/(z+D)*1.8/100;const[c,d]=lg([[0,cla(k,.4)],[.5,k],[1,osc(k,.35)]]);return d+`<ellipse cx="${f(a)}" cy="${f(b)}" rx="${f(u*58)}" ry="${f(u*8)}" fill="#0c1218" opacity=".45" filter="url(#b2)"/><g transform="translate(${f(a)} ${f(b)}) scale(${u.toFixed(3)})"><rect x="-45" y="-15" width="15" height="16" rx="4" fill="#14181c"/><rect x="30" y="-15" width="15" height="16" rx="4" fill="#14181c"/><path d="M-50 -13C-52 -32 -50 -42 -43 -47L-31 -73Q0 -80 31 -73L43 -47C50 -42 52 -32 50 -13C48 -8 -48 -8 -50 -13Z" fill="${c}" stroke="${osc(k,.55)}" stroke-width=".8"/><path d="M-37 -48L-28 -69Q0 -74 28 -69L37 -48Q0 -44 -37 -48Z" fill="url(#lz)"/><path d="M-44 -38Q-32 -39 -27 -32Q-38 -29 -47 -31ZM44 -38Q32 -39 27 -32Q38 -29 47 -31Z" fill="#fdf8e0" stroke="#4a545c" stroke-width=".8"/><path d="M-22 -30H22L18 -18H-18Z" fill="#20262c"/><path d="M-20 -26H20M-19 -22H19" stroke="#7b868e" stroke-width="1"/></g>`};
const senal=(x,z,t,h=2.5)=>{const[a,b]=P(x,0,z),[,y]=P(x,h,z),u=F/(z+D)*.42;const q={ceda:`<path d="M${f(a-u)} ${f(y-u*.8)}H${f(a+u)}L${f(a)} ${f(y+u)}Z" fill="#fff" stroke="#c8202b" stroke-width="${f(u*.26)}" stroke-linejoin="round"/>`,rot:`<circle cx="${f(a)}" cy="${f(y)}" r="${f(u)}" fill="#1f5fb4" stroke="#fff" stroke-width="${f(u*.1)}"/>${[0,120,240].map(g=>`<path d="M0 ${f(-u*.55)}A${f(u*.55)} ${f(u*.55)} 0 0 1 ${f(u*.5)} ${f(u*.1)}l${f(u*.22)} ${f(-u*.05)}l${f(-u*.3)} ${f(u*.32)}l${f(-u*.25)} ${f(-u*.36)}l${f(u*.16)} ${f(u*.03)}" transform="translate(${f(a)} ${f(y)}) rotate(${g})" fill="none" stroke="#fff" stroke-width="${f(u*.15)}"/>`).join('')}`}[t]??`<circle cx="${f(a)}" cy="${f(y)}" r="${f(u)}" fill="#fff" stroke="#c8202b" stroke-width="${f(u*.26)}"/><text x="${f(a)}" y="${f(y+u*.35)}" font-size="${f(u*1)}" font-weight="800" text-anchor="middle" fill="#15191d">${t}</text>`;return`<path d="M${f(a)} ${f(b)}V${f(y)}" stroke="#7b868e" stroke-width="${f(u*.2)}"/>${q}`};
const semaforo=(x,z,on)=>{const[a,b]=P(x,0,z),[,y]=P(x,3.5,z),u=F/(z+D);const w=u*.42,h=u*1.15;return`<path d="M${f(a)} ${f(b)}V${f(y)}" stroke="#39434c" stroke-width="${f(u*.13)}"/><rect x="${f(a-w/2)}" y="${f(y-h)}" width="${f(w)}" height="${f(h)}" rx="${f(w*.2)}" fill="#1c2227" stroke="#e9c33a" stroke-width="${f(u*.03)}"/>${['#ff3b30','#ffb02e','#3ad16a'].map((c,i)=>{const cy=y-h+h*(.2+i*.3);return(on===i?`<circle cx="${f(a)}" cy="${f(cy)}" r="${f(w*.7)}" fill="${c}" opacity=".55" filter="url(#b2)"/>`:'')+`<circle cx="${f(a)}" cy="${f(cy)}" r="${f(w*.31)}" fill="${on===i?c:osc(c,.72)}"/>`}).join('')}`};
const peaton=(x,z,ro,pa,pe,s=1)=>{const[a,b]=P(x,0,z),u=F/(z+D)*1.7/100;return`<ellipse cx="${f(a)}" cy="${f(b)}" rx="${f(u*22)}" ry="${f(u*4)}" fill="#0c1218" opacity=".4"/><g transform="translate(${f(a)} ${f(b)}) scale(${(u*s).toFixed(3)} ${u.toFixed(3)})"><path d="M-2 -48L-15 -3L-8 -2L3 -30L12 -2L19 -4L9 -48Z" fill="${pa}"/><path d="M-17 -5h11v5h-13zM12 -5h9l4 5H12z" fill="#22282e"/><path d="M-7 -80Q3 -86 11 -79L12 -46H-6Z" fill="${ro}"/><path d="M-5 -77L-17 -56L-10 -44" fill="none" stroke="${osc(ro,.15)}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M9 -77L17 -58L25 -50" fill="none" stroke="${cla(ro,.1)}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="26" cy="-49" r="3" fill="#d9a17c"/><rect x="0" y="-86" width="6" height="8" fill="#c98f6c"/><ellipse cx="4" cy="-93" rx="7.500" ry="9" fill="#d9a17c"/><path d="M-5 -90Q-7 -104 5 -104Q13 -103 11 -96Q3 -99 0 -93L-2 -84Q-6 -85 -5 -90Z" fill="${pe}"/></g>`};
const cebra=z=>{let o='';for(let x=-7;x<7;x+=1.4)o+=suelo(z,z+3.4,x,x+.75,'#eef0ee','opacity=".92"');return o};
const calle=(s,{fin=LEJ,sin}={})=>{const r=rnd(s*911+17);r();r();const[a,b]=lg([[0,'#6fa9d8'],[.75,'#d6e7ef'],[1,'#f3efe4']]),[g,h]=lg([[0,'#8f979d'],[.35,'#6d757c'],[1,'#4c545b']]);let o=b+h+`<rect width="${W}" height="${H}" fill="${a}"/><g filter="url(#b2)"><ellipse cx="110" cy="40" rx="60" ry="8" fill="#fff" opacity=".75"/><ellipse cx="150" cy="47" rx="50" ry="6" fill="#fff" opacity=".6"/><ellipse cx="350" cy="26" rx="70" ry="7" fill="#fff" opacity=".6"/>${Array.from({length:18},(_,i)=>{const hh=10+r()*32;return`<rect x="${i*28-6}" y="${f(HZ+2-hh)}" width="25" height="${f(hh)}" fill="${mez('#a9bccb','#c9c6be',r())}"/>`}).join('')}</g><rect y="${HZ}" width="${W}" height="${H-HZ}" fill="#b9bdb9"/>`;
 o+=pol([[-7,0,-6],[7,0,-6],[7,0,fin],[-7,0,fin]],g);
 for(const l of[-1,1]){o+=pol([[l*7,0,-6],[l*7.35,.16,-6],[l*7.35,.16,LEJ],[l*7,0,LEJ]],'#d9dcd8')+pol([[l*7.35,.16,-6],[l*11.2,.16,-6],[l*11.2,.16,LEJ],[l*7.35,.16,LEJ]],'#c4c4bd');for(let z=-4;z<60;z+=2.5)o+=`<path d="M${P(l*7.35,.16,z).map(f).join(' ')}L${P(l*11.2,.16,z).map(f).join(' ')}" stroke="#a3a49d" stroke-width=".6"/>`}
 if(!sin){for(let z=-5;z<90;z+=6)o+=suelo(z,z+3,-.08,.08,'#f0f1ee','opacity=".9"');for(const l of[-1,1])o+=suelo(-6,fin,l*4.6-.05,l*4.6+.05,'#e4e6e2','opacity=".55"')}
 let l=[];for(const s2 of[-1,1]){let z=-3;while(z<110){const w=7+r()*6;l.push([s2,z,z+w,8+Math.floor(r()*3)*3,FACH[Math.floor(r()*7)]]);z+=w}}
 l.sort((x,y)=>y[1]-x[1]);o+=l.map(q=>casaL(...q,r)).join('');return o};
const verde=(zs)=>zs.sort((a,b)=>b-a).map(z=>arbol(-8.6,z)+arbol(8.6,z)).join('');
const brisa=`<path d="M0 0H${W}V${H}H0Z" fill="#ffdca8" opacity=".05"/>`;
const linea=ps=>'M'+ps.map(q=>P(...q).map(f).join(' ')).join('L');

const YO = '#d9a321';
const viaje = (o, x, z, moto) => (moto ? motorista(x, z, o) : coche(x, z, YO, { ...o, tipo: 1 }));
/** Quien se examina de moto, visto por detrás. */
function motorista(x, z, { freno = false, int = 0 } = {}) {
  const [a, b] = P(x, 0, z), u = (F / (z + D)) * 1.7 / 100, [c, d] = lg([[0, '#f0b83c'], [1, '#a8700f']]), [k, m] = lg([[0, '#f6f7f8'], [.55, '#c8ced4'], [1, '#7f8a94']]), [q, r] = lg([[0, '#3c4c5e'], [1, '#1b2632']], 1);
  return d + m + r + `<ellipse cx="${f(a)}" cy="${f(b)}" rx="${f(u * 34)}" ry="${f(u * 6)}" fill="#0c1218" opacity=".5" filter="url(#b2)"/><g transform="translate(${f(a)} ${f(b)}) scale(${u.toFixed(3)})">
<rect x="-7" y="-34" width="14" height="36" rx="6" fill="#14181c"/><rect x="-3" y="-34" width="6" height="36" rx="3" fill="#2b333a"/><path d="M12 -30H19V-6Q15 -2 12 -6Z" fill="#9aa5ad" stroke="#4d565d"/>
<path d="M-13 -50L-24 -30L-21 -10L-12 -9L-13 -28L-4 -44ZM13 -50L24 -30L21 -10L12 -9L13 -28L4 -44Z" fill="#26323f"/><path d="M-24 -12H-9V-5H-24ZM9 -12H24V-5H9Z" fill="#11161b"/>
<path d="M-15 -46Q0 -56 15 -46L11 -32Q0 -27 -11 -32Z" fill="${c}" stroke="#6e480b" stroke-width=".8"/>${freno ? '<ellipse cy="-39" rx="17" ry="10" fill="#ff3b30" opacity=".55" filter="url(#b2)"/>' : ''}<rect x="-8" y="-43" width="16" height="6" rx="3" fill="${freno ? '#ff2b2b' : '#b3151d'}"/><rect x="-7" y="-33" width="14" height="8" rx="1" fill="#f6f7f4" stroke="#39434c" stroke-width=".7"/>
<path d="M-34 -74H34" stroke="#20262c" stroke-width="4" stroke-linecap="round"/><path d="M-38 -84L-28 -86L-29 -77L-37 -76ZM38 -84L28 -86L29 -77L37 -76Z" fill="#33424f" stroke="#11171d"/>
${[-1, 1].map((s) => `<circle cx="${s * 19}" cy="-41" r="3.400" fill="${int === s ? '#ffd45e' : '#e59a3a'}"/>${int === s ? `<circle cx="${s * 19}" cy="-41" r="9" fill="#ffb02e" opacity=".7" filter="url(#b2)"/>` : ''}`).join('')}
<path d="M-18 -92Q0 -101 18 -92L15 -50Q0 -44 -15 -50Z" fill="${q}" stroke="#101820" stroke-width=".8"/><path d="M-17 -91Q-31 -84 -31 -73M17 -91Q31 -84 31 -73" fill="none" stroke="#2a3848" stroke-width="8" stroke-linecap="round"/><path d="M-14 -78H14L13 -70H-13Z" fill="#f1d04b"/><path d="M-6 -90V-52" stroke="#fff" stroke-width="1.500" opacity=".18"/>
<ellipse cy="-108" rx="13.500" ry="15.500" fill="${k}" stroke="#5a646d" stroke-width=".8"/><path d="M-13 -104Q0 -97 13 -104" fill="none" stroke="#c23c31" stroke-width="3.500"/><ellipse cx="-5" cy="-115" rx="4" ry="5" fill="#fff" opacity=".8"/></g>`;
}
const prohibido = (x, z) => { const [a, b] = P(x, 0, z), [, y] = P(x, 2.5, z), u = (F / (z + D)) * .5; return `<path d="M${f(a)} ${f(b)}V${f(y)}" stroke="#7b868e" stroke-width="${f(u * .2)}"/><circle cx="${f(a)}" cy="${f(y)}" r="${f(u)}" fill="#c8202b" stroke="#fff" stroke-width="${f(u * .1)}"/><rect x="${f(a - u * .65)}" y="${f(y - u * .18)}" width="${f(u * 1.3)}" height="${f(u * .36)}" fill="#fff"/>`; };
const stop = (x, z) => { const [a, b] = P(x, 0, z), [, y] = P(x, 2.5, z), u = (F / (z + D)) * .52; return `<path d="M${f(a)} ${f(b)}V${f(y)}" stroke="#7b868e" stroke-width="${f(u * .2)}"/><path d="M${[...Array(8)].map((_, i) => `${f(a + u * Math.cos((i + .5) * Math.PI / 4))} ${f(y + u * Math.sin((i + .5) * Math.PI / 4))}`).join('L')}Z" fill="#c8202b" stroke="#fff" stroke-width="${f(u * .12)}"/><text x="${f(a)}" y="${f(y + u * .2)}" font-size="${f(u * .62)}" font-weight="800" text-anchor="middle" fill="#fff">STOP</text>`; };
const cruza = (x, z, k) => { const [a, b] = P(x, 0, z), u = F / (z + D), [c, d] = lg([[0, cla(k, .4)], [.5, k], [1, osc(k, .45)]]); return d + `<ellipse cx="${f(a)}" cy="${f(b)}" rx="${f(u * 2.6)}" ry="${f(u * .3)}" fill="#0c1218" opacity=".5" filter="url(#b2)"/><g transform="translate(${f(a)} ${f(b)}) scale(${(u * 4.4 / 250).toFixed(3)}) translate(-160 -150)"><path d="M32 134C27 110 27 90 33 80C42 57 54 41 72 37C112 31 160 32 186 39C202 45 216 59 227 73C257 76 281 82 289 94C295 106 294 120 291 134Z" fill="${c}"/><path d="M46 75C50 60 60 49 76 46C112 41 156 42 180 48C194 53 206 64 214 76Z" fill="url(#lz)"/><path d="M122 44V76M168 46V76" stroke="${osc(k, .45)}" stroke-width="6"/><path d="M262 84L290 97L262 95Z" fill="#fdf8e0"/><path d="M32 82L45 82L42 98L29 97Z" fill="#c81e28"/>${[82, 240].map((x) => `<circle cx="${x}" cy="126" r="25" fill="#14181c"/><circle cx="${x}" cy="126" r="15" fill="#aab4bb"/><circle cx="${x}" cy="126" r="5" fill="#39434c"/>`).join('')}</g>`; };
const recta = (s, o, moto, medio) => (cam(112, 3.1, 7), calle(s) + verde([10, 24, 40, 60]) + farola(-7.7, 30) + farola(7.7, 30) + medio() + viaje(o, 2.3, 2.6, moto));
const cruce = (s, o, moto, { viene: v, signo }) => {
  cam(104, 3.6, 5);
  let d = calle(s, { sin: 0 }) + verde([34, 52]) + suelo(13, 22, -60, 60, '#6a7279');
  for (let x = -40; x < 40; x += 4) d += suelo(17.4, 17.6, x, x + 2, '#eef0ee');
  d += suelo(12, 12.5, .3, 6.6, '#eef0ee');
  if (signo === 'ceda') for (let i = 0; i < 5; i++) d += suelo(12, 12.5, .9 + i * 1.25, 1.35 + i * 1.25, '#6a7279');
  if (v) d += cruza(-4.6, 19.6, '#2f7466');
  return d + (signo === 'stop' ? stop(7.8, 11.5) : signo === 'prohibido' ? prohibido(9.8, 23) : senal(7.8, 11.5, 'ceda')) + viaje(o, 2.3, 2.6, moto);
};
const rotonda = (o, moto, viene2) => {
  cam(66, 9.5, 13);
  const el = (R, z, c, y = 0, k = 48) => `<path d="M${Array.from({ length: k }, (_, i) => P(Math.cos((i / k) * 6.283) * R, y, z + Math.sin((i / k) * 6.283) * R).map(f).join(' ')).join('L')}Z" fill="${c}"/>`, Z = 30;
  let d = calle(11, { sin: 1 }) + suelo(12, 60, -11.2, 11.2, '#737b82') + el(19, Z, '#6d757c') + el(11.4, Z, '#e9ebe7') + el(11.1, Z, '#6d757c') + el(7.8, Z, '#dcdfda') + el(7.4, Z, '#d0d3cd', .2) + el(6.9, Z, '#5f9455', .3) + el(4.2, Z, '#7fb069', .32);
  for (let i = 0; i < 16; i++) { const t = (i / 16) * 6.283, [a, b] = P(Math.cos(t) * 4.9, .4, Z + Math.sin(t) * 4.9); d += `<circle cx="${f(a)}" cy="${f(b)}" r="2.200" fill="${['#e86a5c', '#f3c545', '#f6f1ea'][i % 3]}"/>`; }
  d += arbol(0, Z, 1.25);
  for (let z = -5; z < 8; z += 5) d += suelo(z, z + 2.5, -.08, .08, '#f0f1ee');
  return d + (viene2 ? cruza(-6.5, 16.5, '#7b4a86') : viene(-9, 34, '#7b4a86')) + senal(8.4, 9, 'rot') + viaje(o, 2.3, 1.8, moto);
};
const aparcar = (o, moto) => {
  cam(70, 6.2, 7);
  let d = calle(14) + verde([14, 30, 48]) + viene(-2.3, 34, '#4a6d8c') + coche(5.9, 19, '#6d8a5b', { mat: '5512 JKL' }) + suelo(6.2, 13, 4.8, 6.95, '#2f8fff', 'opacity=".32"');
  d += `<path d="${linea([[4.8, .03, 6.2], [4.8, .03, 13], [6.95, .03, 13], [6.95, .03, 6.2]])}Z" fill="none" stroke="#fff" stroke-width="2.200" stroke-dasharray="6 4"/>`;
  const [a, b] = P(5.9, .03, 9);
  return d + `<text x="${f(a)}" y="${f(b + 5)}" font-size="17" font-weight="800" text-anchor="middle" fill="#fff">P</text>` + viaje(o, 2.4, 12.5, moto);
};
const E = {
  rojo: (o, m) => recta(3, o, m, () => cebra(14) + coche(-5.8, 34, '#5a6b78', { mat: '3308 LMN' }) + viene(-2.3, 30, '#a33a35') + semaforo(7.6, 13.5, 0) + semaforo(-7.6, 13.5, 0) + peaton(-1.6, 15.6, '#c8553d', '#2e3d52', '#4a3020') + peaton(3.9, 16, '#3a7d74', '#3d3a38', '#1d1816', -1)),
  ambar: (o, m) => recta(6, o, m, () => cebra(14) + viene(-2.3, 34, '#3d5f86') + semaforo(7.6, 13.5, 1) + semaforo(-7.6, 13.5, 1) + peaton(8.8, 15, '#d0a040', '#39434c', '#2c1d14', -1)),
  verde: (o, m) => recta(9, o, m, () => cebra(14) + viene(-2.3, 28, '#e8eaea') + semaforo(7.6, 13.5, 2) + semaforo(-7.6, 13.5, 2) + peaton(9.4, 16, '#6b5a94', '#2e3d52', '#4a3020')),
  verdegente: (o, m) => recta(12, o, m, () => cebra(14) + viene(-2.3, 36, '#a33a35') + semaforo(7.6, 13.5, 2) + semaforo(-7.6, 13.5, 2) + peaton(2.6, 15.6, '#d0a040', '#39434c', '#b9b4ac')),
  paso: (o, m) => recta(15, o, m, () => cebra(14) + viene(-2.3, 38, '#5a6b78') + peaton(-.6, 15.8, '#3a7d74', '#3d3a38', '#1d1816', -1) + peaton(.8, 16.2, '#c8553d', '#2e3d52', '#7a4a28', -1)),
  treinta: (o, m) => recta(5, o, m, () => senal(7.8, 12, '30') + viene(-2.3, 24, '#3d5f86') + peaton(-9.4, 16, '#d0a040', '#39434c', '#2c1d14')),
  cincuenta: (o, m) => recta(18, o, m, () => senal(7.8, 12, '50') + viene(-2.3, 30, '#6d8a5b')),
  averia: (o, m) => recta(21, o, m, () => coche(2.5, 15, '#5a6b78', { mat: '3308 LMN', int: 1 })),
  averiafrente: (o, m) => recta(24, o, m, () => coche(2.5, 17, '#5a6b78', { mat: '3308 LMN', int: 1 }) + viene(-2.3, 18, '#a33a35')),
  cedaviene: (o, m) => cruce(8, o, m, { viene: true, signo: 'ceda' }), cedalibre: (o, m) => cruce(27, o, m, { signo: 'ceda' }), stop: (o, m) => cruce(30, o, m, { signo: 'stop' }),
  prohibido: (o, m) => cruce(33, o, m, { signo: 'prohibido' }), girar: (o, m) => cruce(36, o, m, { signo: 'ceda' }),
  rotonda: (o, m) => rotonda(o, m, false), rotondaviene: (o, m) => rotonda(o, m, true), aparcar: (o, m) => aparcar(o, m),
};
export const LUCES_CALLE = DEF;
export const CALLES = Object.keys(E);
/** Una situación del examen, con lo que está haciendo quien conduce. */
export const situacion = (id, { freno = false, int = 0, moto = false } = {}) => { N = 0; return E[id]({ freno, int }, moto) + brisa; };
