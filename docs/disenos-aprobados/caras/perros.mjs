import {P,T,E,G,esp,clip,cur,sim,mech,onda,bulto,pelo,rizos,ojos,osc,cla,lum,mez,f1} from './base.mjs';
const nariz=(y,k,c='#1d1715')=>P(`M${f1(60-k)} ${f1(y-k*.28)}Q${f1(60-k*.9)} ${f1(y-k*.78)} 60 ${f1(y-k*.78)}T${f1(60+k)} ${f1(y-k*.28)}Q${f1(60+k*.95)} ${f1(y+k*.4)} ${f1(60+k*.3)} ${f1(y+k*.72)}Q60 ${f1(y+k*.86)} ${f1(60-k*.3)} ${f1(y+k*.72)}Q${f1(60-k*.95)} ${f1(y+k*.4)} ${f1(60-k)} ${f1(y-k*.28)}Z`,c)+esp(E(60+k*.45,y+k*.08,k*.24,k*.17,'#000',' opacity=".75"'))+E(60-k*.05,y-k*.46,k*.52,k*.17,'#fff',' opacity=".45"');
const OR={ // cada oreja: puntos de la derecha, medidos desde el cráneo
 tiesa:(a,t,k)=>[[a*.22,t+8],[a*.5,t-10*k],[a*.78,t-22*k],[a*.98,t-20*k],[a*1.1,t],[a*1.02,t+20]],
 murci:(a,t,k)=>[[a*.3,t+10],[a*.42,t-10*k],[a*.72,t-25*k],[a*1.08,t-26*k],[a*1.3,t-10*k],[a*1.18,t+10],[a*.98,t+22]],
 mari:(a,t,k)=>[[a*.3,t+9],[a*.6,t-14*k],[a*1.2,t-22*k],[a*1.75,t-10*k],[a*1.8,t+12],[a*1.45,t+28],[a*1,t+24]],
 caida:(a,t,k)=>[[a*.55,t+5],[a*.95,t+3],[a*1.28,t+14],[a*1.36,t+30*k],[a*1.18,t+42*k],[a*.98,t+34*k],[a*.86,t+18]],
 larga:(a,t,k)=>[[a*.66,t+10],[a*1.05,t+8],[a*1.36,t+24],[a*1.52,t+48*k],[a*1.4,t+66*k],[a*1.1,t+68*k],[a*.92,t+46*k],[a*.88,t+24]],
 dobla:(a,t,k)=>[[a*.3,t+7],[a*.55,t-8*k],[a*.86,t-13*k],[a*1.18,t-4*k],[a*1.36,t+12],[a*1.2,t+17],[a*.98,t+15],[a*.7,t+6]],
 rosa:(a,t,k)=>[[a*.62,t+6],[a*.92,t-2],[a*1.24,t+3],[a*1.32,t+15*k],[a*1.12,t+20*k],[a*.92,t+17]],
};
/* a ancho del cráneo · t alto · q ancho de mejilla · m barbilla · hw,hh,hy hocico · n nariz · ex,ey,er ojos */
export function can(o){
 const {c,a=26,t=22,q=25,m=100,hw=16,hh=14,hy=80,n=7,ex=13.5,ey=54,er=4.6,iris='#5a3015',or='caida',ok=1,oc=c,oi,pl='corto',mh=c,marcas=()=>'',lengua,inc=0,ceja,barba,flequi,arrug,mono,cachete=0,borde}=o;
 const hp=sim([[0,t],[a*.55,t+1],[a*.93,t+13],[a,ey],[q,hy-6],[q*.74,hy+hh*.55],[hw*.72,m-3],[0,m]]);
 const L={corto:0,medio:2.6,largo:5.5,lana:4,rizo:3}[pl], cab=pl==='rizo'?onda(hp,6):L?mech(hp,L,pl==='rizo'?5:pl==='largo'?6:4.2,pl==='rizo'?0:.7):cur(hp);
 const op=OR[or](a,t,ok).map(([x,y])=>[60+x,y]), opl=(o.ol??L)>0, od=opl&&o.orizo?onda(op,6.5):opl?mech(op,(o.ol??L)*1.1,5,.9,11):cur(op), tras=['tiesa','murci','mari'].includes(or);
 let ore=P(od,oc)+clip(od,(pl==='rizo'||o.orizo?rizos(60,3,oc,{rx:70,ry:60,cy:50}):pelo(70,opl?9:4,oc,{x:60,y:t+(tras?40:0),rx:60,ry:56,cy:50,s:9,cae:tras?0:1,o:.4})))+bulto(od,.7);
 if(tras){const g=op.reduce((s,p)=>[s[0]+p[0]/op.length,s[1]+p[1]/op.length],[0,0]),ip=op.map(p=>[g[0]+(p[0]-g[0])*.62+(-.4),g[1]+(p[1]-g[1])*.68+2]);const id=opl?mech(ip,2,4,.4,5):cur(ip);ore+=P(id,oi??mez(cla(oc,.25),'#d98d84',.55))+P(id,'url(#baj)')+T(`M${f1(ip[0][0]+1)} ${f1(ip[0][1])}L${f1(g[0])} ${f1(g[1]+2)}`,cla(oc,.4),1.2,' opacity=".5"')}
 else ore+=T(`M${f1(op[0][0])} ${f1(op[0][1])}Q${f1(op[op.length-1][0]+1)} ${f1(op[op.length-1][1]-6)} ${f1(op[op.length-2][0])} ${f1(op[op.length-2][1])}`,osc(oc,.6),1.2,' opacity=".35"');
 const orejas=esp(ore);
 const hoc=sim([[0,hy-hh*1.05],[hw*.55,hy-hh*.8],[hw,hy-hh*.05],[hw*.98,hy+hh*.5],[hw*.55,hy+hh*.88],[0,hy+hh*.7]]),hd=L>2?mech(hoc,L*.45,4,.5,4):cur(hoc),ny=hy-hh*.42,by=hy+hh*.34;
 const pel=pl==='rizo'?rizos(150,2.8,c,{rx:a+6,ry:44}):pelo(pl==='corto'?130:170,{corto:4,medio:7,largo:11,lana:8}[pl],c,{y:hy-6,rx:a+4,ry:42,s:o.s??3,o:.38});
 const ment=barba?'':P(cur(sim([[0,hy+hh*.45],[hw*.5,hy+hh*.55],[hw*.55,m-3.5],[0,m-1]])),osc(mh,.12));
 let boca=T(`M60 ${f1(ny+n*.7)}V${f1(by)}M60 ${f1(by)}Q${f1(60+hw*.3)} ${f1(by+hh*.42)} ${f1(60+hw*.8)} ${f1(by+hh*.12)}M60 ${f1(by)}Q${f1(60-hw*.3)} ${f1(by+hh*.42)} ${f1(60-hw*.8)} ${f1(by+hh*.12)}`,lum(mh)<.3?'#0c0807':osc(mh,.72),1.5);
 const len=lengua?P(`M${60-5} ${f1(by+3)}Q54 ${f1(by+15)} 60 ${f1(by+16)}Q66 ${f1(by+15)} 65 ${f1(by+3)}Q60 ${f1(by+1)} 55 ${f1(by+3)}Z`,'#ee7f88')+T(`M60 ${f1(by+4)}V${f1(by+12)}`,'#c9505f',1):'';
 const morro=ment+len+P(hd,mh)+clip(hd,pelo(50,3.4,mh,{y:ny,rx:hw,ry:hh,cy:hy,hueco:4,o:.35}))+E(60,ny+n*1.1,n*1.3,n*.9,'url(#hue)',' opacity=".55"')+P(hd,'url(#baj)')+E(60-hw*.45,hy-hh*.1,hw*.4,hh*.4,'url(#bri)',' opacity=".55"')+E(60+hw*.45,hy-hh*.1,hw*.4,hh*.4,'url(#bri)',' opacity=".4"')+boca+esp([[.45,.0],[.62,.22],[.38,.25]].map(([u,v])=>E(60+hw*u,hy+hh*v,.6,.6,osc(mh,.6))).join(''));
 const cuenca=esp(E(60+ex,ey+.5,er*2.2,er*1.9,'url(#hue)',` opacity="${lum(c)>.7?.35:.55}"`));
 const vol=E(60,(t+ey)/2+2,a*.42,(ey-t)*.42,'url(#bri)',' opacity=".35"')+T(`M60 ${f1(t+12)}V${f1(ey-2)}`,osc(c,.5),1.1,' opacity=".18"');
 const arr=arrug?T(`M50 ${ey-13}Q60 ${ey-18} 70 ${ey-13}M52 ${ey-8}Q60 ${ey-12} 68 ${ey-8}M${60-hw-2} ${hy-hh*.7}Q${60-hw*.4} ${hy-hh*1.5} 60 ${hy-hh*1.15}Q${60+hw*.4} ${hy-hh*1.5} ${60+hw+2} ${hy-hh*.7}`,osc(c,.7),1.5,' opacity=".5"'):'';
 const cej=ceja?esp(P(mech([[60+ex-8,ey-9],[60+ex,ey-12.5],[60+ex+9,ey-9],[60+ex+3,ey-7.5]],2.6,2.6,.9,6),ceja)):'';
 const bar=barba?P(mech(sim([[0,hy-hh*.6],[hw*.9,hy-hh*.5],[hw*1.35,hy+hh*.5],[hw*1.05,m+5],[0,m+9]]),5,4.5,1,8),barba)+clip(mech(sim([[0,hy-hh*.6],[hw*.9,hy-hh*.5],[hw*1.35,hy+hh*.5],[hw*1.05,m+5],[0,m+9]]),5,4.5,1,8),pelo(80,9,barba,{y:hy-10,rx:hw*1.4,ry:24,cy:hy+8,hueco:3,cae:.9,o:.5})):'';
 const fle=flequi?esp(P(mech([[60,t-3],[60+a*.7,t+2],[60+a*1.08,t+22],[60+a*.98,ey+2],[60+ex+4,ey-10],[60,ey-15]],4,4,1.1,12),flequi)+clip(mech([[60,t-3],[60+a*.7,t+2],[60+a*1.08,t+22],[60+a*.98,ey+2],[60+ex+4,ey-10],[60,ey-15]],4,4,1.1,12),pelo(40,9,flequi,{y:t-10,rx:a,ry:20,cy:t+14,cae:.6,hueco:0,o:.5}))):'';
 const mon=mono?P(mech([[54,t+4],[50,t-8],[57,t-13],[60,t-5],[64,t-13],[70,t-8],[66,t+4]],3,4,-.4,3),flequi??c)+P(`M60 ${t+1}l-8 -5v9zM60 ${t+1}l8 -5v9z`,mono)+E(60,t+1,2.2,2.2,osc(mono,.2)):'';
 return (tras?orejas:'')+(o.copete?P(onda(sim([[0,t-15],[15,t-13],[24,t-2],[21,t+10],[0,t+13]]),6.5,4),c)+clip(cur(sim([[0,t-15],[15,t-13],[24,t-2],[21,t+10],[0,t+13]])),rizos(60,2.8,c,{rx:24,ry:15,cy:t})):'')+(o.melena?P(mech(sim([[0,t+2],[a*1.05,t+14],[a*1.42,ey+6],[a*1.36,hy+6],[a*.9,m+8],[0,m+13]]),6,4.6,.7,21),o.melena)+clip(mech(sim([[0,t+2],[a*1.05,t+14],[a*1.42,ey+6],[a*1.36,hy+6],[a*.9,m+8],[0,m+13]]),6,4.6,.7,21),pelo(160,12,o.melena,{rx:56,ry:56,o:.45})+P(cur(sim([[0,t],[a*1.5,t+20],[a*1.5,hy+10],[0,m+16]])),'url(#som)')+marcas({z:'melena'})):'')+(borde?P(cab,borde,` stroke="${borde}" stroke-width="1.6"`):'')+P(cab,c)+clip(cab,marcas({a,t,ey,ex,hy,hh,hw,m,q})+pel)+vol+bulto(cab)+cuenca+(tras?'':orejas)+arr+bar+morro+cej+fle+mon+ojos(ex,ey,er,iris,{inc,borde:'#17100d'})+nariz(ny,n,o.cn);
}
// Dibujos del pelaje
const J=(p,c,L=2.2,s=4)=>P(mech(p,L,4,.3,s),c);
export const raya=(c,k=1)=>d=>J(sim([[0,d.t-2],[3.2*k,d.t+8],[4*k,d.ey-6],[7*k,d.ey+6],[d.hw*1.25,d.hy-6],[d.hw*1.3,d.m],[0,d.m+4]]),c);
export const mascara=(c,alto=0)=>d=>J(sim([[0,d.ey-2-alto],[8,d.ey-alto],[d.hw*1.15,d.hy-8-alto],[d.hw*1.35,d.hy+4],[d.hw,d.m+2],[0,d.m+4]]),c)+(alto?esp(E(60+d.ex,d.ey,8,7,c)):'');
export const fuego=c=>d=>esp(J([[60+d.hw*.4,d.hy-6],[60+d.q*.95,d.hy-8],[60+d.q*1.05,d.hy+12],[60+d.hw*.6,d.m+3],[60,d.m+3],[60,d.hy]],c)+E(60+d.ex-.5,d.ey-8.5,3.8,2.7,c));
export const capa=(c,pico=1)=>d=>J(sim([[0,d.t-6],[d.a*1.2,d.t-4],[d.a*1.25,d.ey+6],[d.a*.86,d.ey+4],[d.ex+4,d.ey-9],[7,d.ey-7],[3*pico,d.ey+6*pico],[0,d.ey+9*pico]]),c);
export const mejillas=c=>d=>esp(J([[60+d.hw*.2,d.ey+7],[60+d.a*.75,d.ey+6],[60+d.a*1.15,d.ey+12],[60+d.q*1.1,d.m],[60,d.m+4],[60,d.hy]],c)+E(60+d.ex-1,d.ey-9,4,2.6,c));
export const parche=(c,lados='ambos',alto=1)=>d=>{const z=J([[60+5,d.t-2],[60+d.a*.8,d.t-4],[60+d.a*1.2,d.ey],[60+d.a*.98,d.ey+13],[60+d.ex,d.ey+11],[60+6,d.ey+2]],c);return (lados!=='izq'?z:'')+(lados!=='der'?G(z,'matrix(-1 0 0 1 120 0)'):'')};
export const motas=(c,n=22)=>d=>{let s='';for(let i=0;i<n;i++){const t=i*2.4,k=Math.sqrt((i+.6)/n);s+=E(60+Math.cos(t)*k*30,60+Math.sin(t)*k*42,1.5+(i*7%4)*.55,1.4+(i*5%3)*.6,c)}return s};
const jun=(...f)=>d=>d.z?'':f.map(x=>x(d)).join('');
const una=f=>d=>d.z?'':f(d);
const N='#2a2422',B='#fbf8f3',FU='#b9672c';
export const PERROS={
 Mestizo:{c:'#bd8850',mh:'#f3e4cd',marcas:una(raya('#f3e4cd',.8)),or:'dobla',oc:'#99683a',pl:'medio',lengua:1},
 Labrador:{c:'#e6c589',oc:'#d3a963',mh:'#efd6a6',a:27,q:26,hw:17,hh:15,ok:.92,lengua:1},
 'Pastor alemán':{c:'#c6904f',mh:'#37291f',marcas:una(d=>mascara('#37291f')(d)+capa('#4a372a',.6)(d)),or:'tiesa',ok:1.12,oc:'#3a2d25',a:25,q:23,hw:14,m:102,hy:82,pl:'medio',ol:0,iris:'#6b3d14'},
 Caniche:{c:'#f3eee6',pl:'rizo',or:'larga',ok:.82,ol:3.5,orizo:1,a:24,q:19,hw:11,hh:12,m:99,n:5.5,t:26,copete:1,ex:11.5,flequi:null},
 'Bulldog francés':{c:'#55504d',mh:'#6a6360',or:'murci',ok:.92,a:29,q:32,t:28,hw:22,hh:13,hy:78,m:97,n:7,ex:17,ey:58,er:5.4,arrug:1,marcas:una(d=>J(sim([[0,d.t],[3,d.t+10],[4,d.ey],[0,d.ey+8]]),'#efe9e2'))},
 'Golden retriever':{c:'#dfa552',oc:'#c98a3a',mh:'#ecc079',pl:'medio',ol:5,a:27,q:26,hw:16.5,lengua:1},
 Beagle:{c:'#c98245',oc:'#a8622b',mh:B,marcas:una(raya(B,.9)),or:'larga',ok:.78,a:24,q:22,hw:15,er:5.2},
 'Border collie':{c:'#26272b',mh:B,marcas:una(raya(B,1.2)),or:'dobla',ok:1.2,ol:4,pl:'medio',oc:'#1f2023',hw:13.5,q:22,iris:'#8a5a22',melena:'#f6f3ee'},
 Yorkshire:{c:'#d39a54',oc:'#c08440',or:'tiesa',ok:.75,ol:4,a:21,q:20,hw:11,hh:9,hy:78,m:93,n:5,ex:11,ey:58,er:4.8,pl:'largo',melena:'#8a6a4a',flequi:'#cf9450',mono:'#d8415a',t:26},
 Husky:{c:'#f4f5f6',mh:'#fdfdfd',marcas:una(capa('#565d68',1.1)),or:'tiesa',ok:1,oc:'#4f5661',ol:2,iris:'#6cc0ee',pl:'medio',a:26,q:25,hw:14,inc:8,melena:'#d9dde1'},
 Chihuahua:{c:'#d9a267',mh:'#f3dfc1',or:'murci',ok:1.1,a:25,q:19,t:30,hw:10,hh:9,hy:80,m:96,n:5,ex:14.5,ey:62,er:6.6,oc:'#c58a4e'},
 Dálmata:{c:'#fbfaf8',oc:'#2b2a2c',mh:'#fbfaf8',marcas:una(motas('#29282a',26)),hw:15,q:23},
 Galgo:{c:'#a9a39b',mh:'#c6c0b7',or:'rosa',oc:'#8d877f',a:20,q:16,t:20,hw:10,hh:17,hy:84,m:106,n:6,ex:12.5,ey:50,er:4.6},
 Mastín:{c:'#cfa365',oc:'#5b4030',mh:'#4c372b',marcas:una(mascara('#4c372b')),a:32,q:34,t:20,hw:23,hh:19,hy:82,m:108,n:8.5,ex:15.5,er:4.4,arrug:1,ok:.9},
 'Bodeguero andaluz':{c:'#fbfaf6',oc:'#26211f',mh:'#fbfaf6',marcas:una(d=>parche('#26211f')(d)+esp(E(60+d.ex+1,d.ey-9,4,2.6,'#b9672c'))),or:'dobla',a:23,q:20,hw:12,n:5.8},
 'Cocker spaniel':{c:'#c67a33',oc:'#ad6224',or:'larga',ok:1,ol:6,pl:'medio',a:24,q:23,hw:15,hh:13,er:5.4,mh:'#d38d4a',flequi:null},
 'Jack Russell':{c:'#fdfbf6',mh:'#fdfbf6',oc:'#b67639',marcas:una(parche('#b67639')),or:'dobla',a:23,q:20,hw:12,n:5.8},
 Teckel:{c:'#6d3a20',mh:'#c98443',marcas:una(fuego('#c98443')),oc:'#54290f',or:'larga',ok:.85,a:21,q:18,hw:11,hh:15,hy:83,m:103,n:6},
 Podenco:{c:'#c8743a',mh:B,marcas:una(raya(B,.8)),or:'tiesa',ok:1.55,a:20,q:17,t:28,hw:10.5,hh:15,hy:84,m:104,n:6,ex:11.5,ey:56,iris:'#b97a2a',cn:'#a5614b'},
 'Perro de agua':{c:'#6a4632',mh:'#7d5640',oc:'#573826',pl:'rizo',or:'caida',ol:4,orizo:1,a:29,q:27,hw:16,t:18,cn:'#3a231a'},
 Bóxer:{c:'#c27d40',mh:'#33241d',oc:'#a6642c',marcas:una(d=>mascara('#33241d')(d)+J(sim([[0,d.t],[3.5,d.t+10],[3.5,d.ey+4],[0,d.ey+8]]),B)),a:27,q:29,hw:21,hh:15,hy:80,ok:.7,arrug:1,ex:14.5,er:5},
 Schnauzer:{c:'#6d7177',mh:'#d9dbdc',barba:'#dcdedf',ceja:'#e6e8e8',or:'dobla',ok:1,oc:'#565a60',pl:'medio',a:24,q:22,hw:15,hy:78},
 Carlino:{c:'#e3c598',mh:'#2f2725',marcas:una(mascara('#2f2725',3)),oc:'#2f2725',or:'rosa',ok:1.1,a:31,q:33,t:26,hw:19,hh:13,hy:77,m:99,ex:16.5,ey:58,er:6.8,arrug:1,n:6},
 'Shih tzu':{c:'#fbf6ee',mh:'#fdfaf5',marcas:una(parche('#a87747')),oc:'#96673a',or:'larga',ok:.75,ol:7,pl:'largo',a:27,q:27,hw:15,hh:10,hy:75,m:98,ex:15,ey:59,er:6,n:5.6,barba:'#fbf6ee',flequi:'#a87747',mono:'#4a9fd6'},
 'Bichón maltés':{c:'#fefdfb',mh:'#fffefc',oc:'#f1ebe0',or:'larga',ok:.85,ol:7,pl:'largo',a:25,q:26,hw:14,hh:10,hy:76,m:98,ex:13.5,ey:59,er:5.6,n:5.6,barba:'#fffefc',flequi:'#fdfbf6',mono:'#e2638f',borde:'#cfc6b8'},
 Pomerania:{c:'#e59a4d',mh:'#f3cb95',or:'tiesa',ok:.5,ol:3,pl:'lana',a:24,q:22,t:29,hw:11,hh:9,hy:77,m:91,n:4.8,ex:11.5,ey:60,er:5,melena:'#efab63',lengua:1},
 Papillón:{c:'#fcfaf6',mh:'#fff',marcas:una(parche('#b5642c')),oc:'#a4551f',or:'mari',ok:1,ol:6,a:20,q:17,t:30,hw:9.5,hh:10,hy:80,m:95,n:4.8,ex:11,ey:60,er:5,pl:'medio'},
 Corgi:{c:'#dd9148',mh:B,marcas:una(d=>raya(B,.9)(d)+mejillas(B)(d)),or:'tiesa',ok:1.25,a:26,q:23,hw:13,hh:13,pl:'medio',ol:0,lengua:1},
 'Shiba inu':{c:'#da8840',mh:'#fdf3e4',marcas:una(mejillas('#fdf3e4')),or:'tiesa',ok:.78,a:28,q:30,t:24,hw:14,hh:12,hy:79,m:98,pl:'medio',ol:0,er:4,inc:12,n:6},
 Akita:{c:'#b75a31',mh:'#fdf3e8',marcas:una(d=>mejillas('#fdf3e8')(d)+raya('#fdf3e8',.6)(d)),or:'tiesa',ok:.7,a:31,q:33,t:22,hw:16,hh:14,hy:81,m:102,pl:'medio',ol:0,er:3.8,inc:14},
 Samoyedo:{c:'#fdfcfa',mh:'#fff',or:'tiesa',ok:.7,oc:'#f7f3ec',ol:3,pl:'lana',a:27,q:26,hw:13.5,hy:80,m:98,melena:'#f3efe8',lengua:1,borde:'#d9d3ca'},
 'Chow chow':{c:'#bd6a2e',mh:'#d58d52',or:'tiesa',ok:.42,ol:3,pl:'lana',a:29,q:29,t:26,hw:18,hh:13,hy:79,m:99,er:3.6,ex:13,melena:'#a95a24',arrug:1},
 'Pastor australiano':{c:'#8794a5',mh:B,marcas:una(d=>motas('#3b424d',16)(d)+raya(B,.8)(d)+esp(E(60+d.q*.95,d.hy-4,5,8,'#b9672c'))),oc:'#414853',or:'dobla',ok:1.05,ol:4,pl:'medio',iris:['#6cc0ee','#7a4a1e'],hw:14,q:23},
 'Pastor belga':{c:'#b0793b',mh:'#231c1a',marcas:una(mascara('#231c1a',4)),oc:'#2b2220',or:'tiesa',ok:1.2,a:23,q:20,hw:12.5,hy:82,m:102,pl:'medio',ol:0},
 'Setter irlandés':{c:'#9a4520',mh:'#a95128',oc:'#873817',or:'larga',ok:.88,ol:6,pl:'medio',a:22,q:19,hw:13,hh:16,hy:83,m:104,cn:'#3a1d14'},
 'Basset hound':{c:'#c07a3e',mh:B,marcas:una(raya(B,.8)),oc:'#9a5626',or:'larga',ok:1.18,a:23,q:24,t:20,hw:18,hh:16,hy:82,m:106,er:4.6,ey:56,arrug:1,n:7.5},
 'Bull terrier':{c:'#fcfaf7',mh:'#fcfaf7',or:'tiesa',ok:.78,a:21,q:21,t:22,hw:16,hh:21,hy:80,m:106,ex:13,ey:49,er:3,n:7,borde:'#d8d0c6'},
 'Pit bull':{c:'#7d8894',mh:'#8d98a4',marcas:una(d=>J(sim([[0,d.t],[2.6,d.t+10],[3,d.ey],[0,d.ey+8]]),B)),or:'rosa',oc:'#66707c',a:30,q:33,t:23,hw:20,hh:15,hy:81,m:102,er:4.2,ex:15.5},
 Rottweiler:{c:N,mh:'#b9672c',marcas:una(fuego(FU)),oc:'#1f1a19',a:31,q:31,t:21,hw:19,hh:15,ok:.72,n:7.8,ex:14.5},
 Dóberman:{c:'#2b211e',mh:FU,marcas:una(fuego(FU)),oc:'#231a18',or:'tiesa',ok:1.35,oi:'#6b4a40',a:21,q:18,hw:11.5,hh:17,hy:83,m:106,n:6.3},
 'Bulldog inglés':{c:'#d3a263',mh:'#fbf3e6',marcas:una(raya('#fbf3e6',1.1)),or:'rosa',oc:'#bf8c4c',a:32,q:38,t:27,hw:26,hh:16,hy:80,m:104,er:4.6,ex:18,ey:57,arrug:1,n:8},
 'Boyero de Berna':{c:N,mh:B,marcas:una(d=>fuego(FU)(d)+raya(B,1)(d)),oc:'#1e1917',or:'caida',ol:4,pl:'medio',a:29,q:28,hw:16},
 'San Bernardo':{c:'#fdfaf4',mh:'#fdfaf4',marcas:una(d=>parche('#a85a2a')(d)+parche('#5b3322')({...d,t:d.ey-8,a:d.a*.9,ey:d.ey})),oc:'#8a4722',a:32,q:33,t:19,hw:21,hh:18,hy:82,m:107,pl:'medio',er:4.6,ex:15.5,n:8.4,ok:.95},
 Terranova:{c:'#272322',mh:'#302b29',oc:'#1d1a19',a:32,q:32,t:19,hw:19,hh:16,hy:81,m:105,pl:'largo',ol:5,ex:14.5},
 'Gran danés':{c:'#8691a0',mh:'#97a2b0',oc:'#6b7685',a:23,q:23,t:16,hw:16,hh:20,hy:82,m:110,ey:48,ok:.8,n:7.8},
};
