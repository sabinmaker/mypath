import {v,add,sub,mul,mix,nor,len,cl,sm,hex,rn,ruido,C,E,ojo,giro,tubo,curva} from './motor.mjs';
const NG='#241f1e',FU='#b0622c',BL='#f6f2ec',NZ='#161213';
export function perro(o){
 const {c,H=60,B=58,D=26,W=.78,tk=.25,lg=4.2,nk=17,na=52,hr=9.5,mz=11,mh=5,caen=1.5,or='caida',os=1,oc=c,oi='#c98f84',cola='sable',cl_=1,iris='#6b3c18',L={},rz=0,labio=.3,cn=NZ,pinta,giraC=.42,incl=-.12,lengua,ojoR=1,cp,lomo=0,gordo=1,cejas,pecho=1,barba}=o;
 const l={b:2.6,p:1.7,t:3,c:3,h:1.7,o:2,...L}, xr=-B/2,xf=B/2,hc=hex(c),W0=D*.5*W, bu=rz?{bu:1.5,bf:.5,rz}:{}, F=(L,x)=>({c,L,...bu,...x}), z=[0,0,1];
 const cj=(p)=>p, P=[];
 // tronco
 P.push(C([xf-D*.48,H-D*.52,0],[xr+B*.45,H-D*.47-lomo,0],D*.51,D*.46*gordo,F(l.b,{u:z,f:W,fl:[-1,-.35,0]})),C([xr+B*.45,H-D*.47-lomo,0],[xr+D*.42,H-D*.40,0],D*.45*gordo,D*.39*(1-tk*.45),F(l.b,{u:z,f:W*.98,fl:[-1,-.3,0],k:5})),
  E([xf-D*.2,H-D*.62,0],[D*.3,D*.42*pecho,D*.3*W],F(l.c,{k:5,fl:[-.2,-1,0]})));
 // patas
 const pata=(s,at)=>{const Z=s*W0*.66,Q=(x,y,dz=0)=>[x,y,Z+dz*s],k=s<0?.0:0;
  if(at){const dx=s<0?lg*2.1:0,hip=Q(xr+D*.42,H-D*.45),ro=Q(xr+D*.62+dx*.6,H*.44,1),co=Q(xr+D*.06+dx,H*.235),pi=Q(xr+D*.12+dx,lg*.8);
   P.push(C(hip,ro,D*.36,lg*1.35,F(l.p*1.1,{k:4,fl:[-.4,-1,0]})),C(ro,co,lg*1.35,lg*.78,F(l.p,{k:3})),C(co,pi,lg*.74,lg*.66,F(l.p*.9,{k:1.5})));pie(pi[0]+lg*.55,Z)}
  else{const dx=s<0?lg*1.7:0,ho=Q(xf-D*.42,H-D*.42),cod=Q(xf-D*.56+dx*.4,H-D*.98),mu=Q(xf-D*.44+dx,H*.15),pi=Q(xf-D*.4+dx,lg*.8);
   P.push(C(ho,cod,D*.3,lg*1.2,F(l.p*1.1,{k:4,fl:[-.3,-1,0]})),C(cod,mu,lg*1.12,lg*.74,F(l.p,{k:2.5})),C(mu,pi,lg*.74,lg*.7,F(l.p*.9,{k:1.5})));pie(pi[0]+lg*.55,Z)}};
 const pie=(x,Z)=>{P.push(E([x-lg*.15,lg*.62,Z],[lg*1.1,lg*.62,lg*.86],F(l.p*.7,{k:1.5})));for(const i of[-1.1,-.38,.38,1.1])P.push(E([x+lg*(.78-Math.abs(i)*.18),lg*.44,Z+i*lg*.42],[lg*.42,lg*.42,lg*.26],F(l.p*.5,{k:.35})),E([x+lg*(1.18-Math.abs(i)*.18),lg*.3,Z+i*lg*.42],[lg*.16,lg*.12,lg*.1],{c:'#2a2321',k:.05,duro:1}))};
 pata(-1,1);pata(-1,0);pata(1,1);pata(1,0);
 // cola
 const b=[xr+D*.1,H-D*.16,0],ct={sable:[[0,0],[-7,-3],[-12,-13],[-13,-25],[-18,-32]],alta:[[0,0],[-7,4],[-13,13],[-15,23]],rosca:[[0,-1],[-6,6],[-4,15],[5,17],[9,10],[5,5]],corta:[[0,0],[-4,3],[-6,6]],latigo:[[0,0],[-7,-6],[-10,-20],[-14,-32],[-22,-36]],recta:[[0,0],[-9,0],[-19,2],[-28,5]],pompon:[[0,0],[-3,8],[-5,15]]}[cola].map(([x,y],i)=>[b[0]+x*cl_,b[1]+y*cl_,cola==='rosca'?i*1.300:0]),pc=curva(ct,cola==='rosca'?14:9),gr=(o.cg??1)*lg*(cola==='rosca'?.95:.8);
 P.push(...tubo(pc,pc.map((_,i)=>gr*(1-.6*i/pc.length)),F(l.t,{k:1.6,fl:undefined})));if(cola==='pompon')P.push(E(ct.at(-1),5.5,F(2.4,{k:1.5})));
 // cuello y cabeza
 const a=na*Math.PI/180,n0=[xf-D*.42,H-D*.32,0],N=[xf-D*.3+Math.cos(a)*nk,H-D*.18+Math.sin(a)*nk,0];
 P.push(C(n0,N,D*.37,hr*.74,F(l.c,{k:6,fl:nor([-.55,-1,0]),u:z,f:.86})));if(o.gola)P.push(C(add(N,[-1,-2,0]),[xf-D*.12,H-D*.45,0],hr*.95,D*.38*o.gola,F(l.c*1.15,{k:5,fl:[-.35,-1,0]})));
 const O=add(N,[hr*.32,hr*.4,0]),g=giro(O,-giraC,incl),T=(x,y,z=0)=>g.T([x*hr,y*hr,z*hr]),R=(x,y,z=0)=>g.R([x,y,z]),HF=(L,x={})=>({c:o.cc??c,L,fl:R(-1,-.35,0),B:undefined,...(rz&&!o.caralisa?{bu:1,bf:.5,rz}:{}),...x}),el=(p,r,x)=>E(T(...p),r.map(q=>q*hr),{...x,B:g.B.map(x=>x)});
 const m=mz/hr,h=mh/hr,dr=caen/hr,cr=o.craneo??1,tip=[.72+m,-.36-dr];
 P.push(el([0,0],[1.08,.93*cr,.92*(o.ancho??1)],HF(l.h,{k:3})));
 P.push(C(T(.42,-.2),T(...tip),h*hr*1.2,h*hr*(o.punta??.8),HF(l.h*.55,{k:2.6,u:R(0,0,1),f:o.mf??.9,c:o.cm??o.cc??c})));
 P.push(C(T(.25,-.56),T(tip[0]-.12,tip[1]-h*.72),h*hr*.72,h*hr*.42,HF(l.h*.5,{k:1.100,c:o.cm??o.cc??c})));
 if(o.convexo)P.push(el([.62,-.02],[.75,.42,.45],HF(l.h*.6,{k:4})));
 for(const s of[-1,1]){P.push(el([.1,-.32,s*.52],[.55,.5,.36*(o.cach??1)],HF(l.h,{k:2.5})));if(labio>.2)P.push(C(T(.5,-.5-h*.2,s*h*.55),T(tip[0]-.16,tip[1]-h*.35-labio*.35,s*h*.5),h*hr*.5,h*hr*(.34+labio*.3),HF(l.h*.45,{k:1.4,c:o.cm??o.cc??c})));P.push(el([.5,.34,s*.42],[.34,.24,.3],HF(l.h*.7,{k:1.8})))}
 P.push(E(T(tip[0]+h*(o.punta??.8)*.78,tip[1]+h*.42),[h*hr*.3,h*hr*.3,h*hr*.42].map(q=>q*(o.nr??1)),{c:cn,k:.35,br:.75,duro:1,B:g.B}));
 const er=hr*.2*ojoR,ez=o.ez??.6,ey=o.ey??.1,ex=o.ex??.66;for(const s of[-1,1]){const c0=T(ex,ey,s*ez),gz=R(.62,.02,s*.78);P.push(E(add(c0,mul(gz,-er*.3)),er*1.32,{c:o.par??'#1c1412',k:.8,L:0}),ojo(add(c0,mul(gz,er*.28)),er,Array.isArray(iris)?iris[s>0?1:0]:iris,add(gz,R(.1,.05,.1*s))))}
 // orejas
 for(const s of[-1,1]){const u=(x,y,z)=>nor(R(x,y,z*s)),Tz=(x,y,z)=>T(x,y,z*s),co=HF(l.o,{c:oc,k:1.300,bu:0});const cono=(a,b,ra,rb,ax,x={})=>C(Tz(...a),Tz(...b),ra*hr,rb*hr,{...co,u:ax,f:.34,...x});
  if(or==='tiesa'||or==='murci'||or==='mari'){const mu=or==='murci',ma=or==='mari',A=[-.18,.62,.48],B1=ma?[-.55,1.5*os,1.45]:[-.22,.72+1.12*os,mu?.95:.72],ax=u(.9,.05,.42),ra=(mu?.46:.42)*(o.ow??1),rb=mu?.26:ma?.3:.09;P.push(cono(A,B1,ra,rb,ax,{fl:nor(sub(Tz(...B1),Tz(...A)))}),cono([A[0]+.17,A[1]+.2,A[2]+.05],[B1[0]+.13,B1[1]-.2,B1[2]],ra*.6,rb*.55,ax,{neg:1,c:oi,k:.5,f:.42}))}
  else if(or==='dobla'){P.push(cono([-.15,.6,.5],[-.12,1.22*os,.86],.38,.3,u(.9,0,.45),{k:1.500}),cono([-.05,1.2*os,.86],[.42,.78*os,1.06],.3,.12,u(.5,.8,.35),{k:.8,f:.4}))}
  else if(or==='rosa'){P.push(cono([-.25,.52,.66],[-.72,.6*os,1.0],.3,.2,u(.2,.7,.6),{k:1.200}),cono([-.72,.6,1.0],[-.5,.22,1.14],.2,.1,u(.2,.2,.9),{k:.8}))}
  else{const la=or==='larga',b1=la?[-.2,-.55*os,1.08]:[.12,-.42*os,1.04];P.push(cono([-.28,.56,.66],[-.2,.36,.94],.3,.34,u(.05,.5,.85),{k:1.600,f:.42}),cono([-.2,.36,.94],b1,.34,la?.42:.34,u(.08,.12,.98),{k:1,f:.3,fl:R(-.1,-1,0)}));if(!la)P.push(cono(b1,[b1[0]+.14,b1[1]-.22,b1[2]-.04],.3,.14,u(.05,.1,1),{k:.8}));}}
 if(lengua)P.push(C(T(tip[0]-.25,tip[1]-h*.62),T(tip[0]+.02,tip[1]-h*1.75),h*hr*.34,h*hr*.3,{u:R(.9,.3,0),f:.35,c:'#e2707c',k:.3,duro:1,br:.35}));
 if(cejas)for(const s of[-1,1])P.push(el([.74,.42,s*.4],[.26,.16,.26],HF(5,{c:cejas,k:.8,fl:R(1,-.5,0)})));
 if(barba)P.push(C(T(.6,-.62),T(tip[0]-.05,tip[1]-h*.9),h*hr*.85,h*hr*.72,HF(6.500,{c:barba,k:2,fl:R(.35,-1,0)})));
 if(o.mono)P.push(E(T(.12,1.12),[hr*.24,hr*.2,hr*.24],{c:o.mono,k:.1,duro:1,br:.3}),C(T(.05,1.15),T(-.12,1.5),hr*.12,hr*.3,HF(6,{k:.8,fl:R(-.3,1,0)})));
 if(o.mas)P.push(...o.mas({T,R,F,HF,hr,H,B,D,xr,xf,lg,N,el,C,E,W0}));
 const bocaA=T(tip[0]+h*.35,tip[1]-h*.42),im=p=>g.I(p).map(q=>q/hr);
 return{p:P,yaw:.3,ox:-(Math.cos(a)*nk+mz)*.42*Math.cos(.3)+(cola==='recta'?6:3),pinta:(p,I)=>{const q=im(p),enC=q[0]>-1.2&&q[1]>-1.45&&Math.abs(q[2])<1.8&&p[0]>xf-D*.2&&(q[0]>-.55||q[1]>-.2);let k=I.c;const n=rn(p,.28,2)+rn(p,.8,4)*.4;if(pinta){const r=pinta({p,q,I,n,enC,u:(p[0]-xr)/B,w:p[1]/H,H,B,D,xr,xf,hx:hex,oreja:I.q?.c===hex(oc)&&I.q.f<.45&&enC,W0});if(r)k=hex(r)}
  // boca y labios
  if(enC){const yb=tip[1]-h*.5-(labio>.4?labio*.3*sm(tip[0],.5,q[0]):0);if(q[0]>.36&&q[0]<tip[0]+h*.5&&Math.abs(q[1]-yb-(tip[0]-q[0])*-.04-(q[0]<.55?(.55-q[0])*.5:0))<.028&&Math.abs(q[2])>.02){k=mix(k,[.06,.04,.04],.85);I.L=0}if(I.q?.c===hex(cn)&&I.br>.4&&q[0]>tip[0]){const zz=Math.abs(q[2]);if(Math.hypot(zz-h*.22,(q[1]-tip[1]-h*.38))<h*.09)k=[.01,.01,.01]}}
  const vv=1+rn(p,.12,7)*.16+rn(p,.5,3)*.1;return k.map(x=>x*vv)}}
}
const en=(a,b,x)=>x>a&&x<b;
// dibujos del manto
const pies=(c,h=.2)=>d=>d.w<h+d.n*.08&&!d.enC?c:0, pechera=c=>d=>!d.enC&&d.p[0]>d.xf-d.D*.42+d.n*5&&d.w>.3&&d.w<1.25&&(d.I.n[0]>.35+d.n*.5)?c:0, lista=(c,k=.16)=>d=>d.enC&&Math.abs(d.q[2])<k+(d.q[0]>.55?.28:0)+d.n*.12&&d.q[0]>.2&&!d.oreja?c:0, morro=(c,x=.78)=>d=>d.enC&&!d.oreja&&d.q[0]>x+d.n*.2&&d.q[1]<.28?c:0;
const fuego=(f,ng)=>d=>{if(d.enC){if(d.oreja)return ng;if(d.q[0]>.5&&d.q[1]<-.38+d.n*.1)return f;if(Math.hypot(d.q[0]-.72,d.q[1]-.42,Math.abs(d.q[2])-.42)<.17)return f;return 0}if(d.w<.36+d.n*.12&&(d.I.n[0]>-.45||d.w<.14))return f;if(d.p[0]>d.xf-d.D*.25&&d.w>.55&&d.w<.76&&Math.abs(Math.abs(d.p[2])-d.W0*.45)<3)return f;return 0};
const silla=(s,cl2)=>d=>{if(d.enC)return d.oreja?s:d.q[0]>.62+d.n*.2&&d.q[1]<.2?s:0;if(d.p[1]>d.H-d.D*.52+d.n*9&&d.u<.95&&d.w<1.15)return s;return 0};
const varios=(...f)=>d=>{for(const g of f){const r=g(d);if(r)return r}return 0};
const parches=(c,l)=>d=>l.some(([x,y,r])=>Math.hypot((d.u-x)*d.B,(d.p[1]/d.H-y)*d.H)<r*d.D+d.n*5&&!d.enC)?c:0, lados=c=>d=>d.enC&&Math.abs(d.q[2])>.24+d.n*.14&&d.q[0]<.95+d.n*.1&&d.q[1]>-.42+d.n*.2?c:0;
const manto=(c,y=.4)=>d=>!d.enC&&d.p[1]>d.H-d.D*y+d.n*8&&d.u<.98?c:0;
const cuello=c=>d=>!d.enC&&d.p[0]>d.xf-d.D*.62+d.n*4&&d.p[0]<d.xf+3&&d.w>.72?c:0;
const urajiro=c=>d=>{if(d.enC)return !d.oreja&&((d.q[1]<-.28+d.n*.12&&d.q[0]>-.2)||Math.hypot(d.q[0]-.7,d.q[1]-.44,Math.abs(d.q[2])-.4)<.16)?c:0;return d.I.n[1]<-.35||(d.I.n[0]>.55&&d.w>.4)||d.w<.14||(d.u<0&&d.I.n[0]>.2&&d.w>1)?c:0};
export const PERROS={
 Mestizo:{c:'#b98650',or:'dobla',cola:'alta',L:{b:3.4,c:4.500,t:5,p:2},pinta:varios(pies('#f3e6d2',.16),pechera('#f3e6d2'),lista('#f3e6d2',.1),morro('#f3e6d2',.95)),lengua:1},
 Labrador:{c:'#dcb878',oc:'#c99f5e',cola:'recta',cg:1.500,cl_:.9,D:28,lg:4.800,hr:10.500,mz:11,mh:6,labio:.5,lengua:1,nk:15},
 'Pastor alemán':{c:'#b98249',or:'tiesa',oc:'#2d2522',os:1.0,ow:1.3,cola:'sable',L:{b:3.800,c:5.500,t:6,p:2.200},H:62,B:62,mz:14,mh:5,hr:9.500,pinta:silla('#2b2422'),iris:'#6a3c12',nk:18},
 Caniche:{c:'#f1ece3',rz:.9,L:{b:2.600,c:2.600,p:2.200,t:2.500,h:1.300,o:3},or:'larga',os:.9,cola:'pompon',H:58,B:44,D:23,lg:3.400,hr:8,mz:13,mh:3.500,na:66,nk:19,caralisa:1,labio:.2,mas:({T,F,xr,xf,lg,E,H,D,W0,N})=>[E(T(-.15,.85),[7.500,7,7.500],F(2.500,{k:2.500})),...[1,-1].flatMap(s=>[E([xr+D*.14+(s<0?lg*2:0)+1,12,s*W0*.66],[5.600,7,5.300],F(2.500,{k:2})),E([xf-D*.42+(s<0?lg*1.700:0),12,s*W0*.66],[5.600,7,5.300],F(2.500,{k:2}))]),E([xf-D*.35,H-D*.45,0],[D*.62,D*.62,D*.55],F(2.600,{k:4}))]},
 'Bulldog francés':{c:'#4c4745',or:'murci',os:.72,ow:1.15,cola:'corta',cl_:.4,H:40,B:42,D:26,W:.95,lg:5,hr:12.500,mz:2.500,mh:7.500,punta:.92,labio:.75,nk:10,na:48,L:{b:1.300,c:1.300,p:1.200,h:1,o:1},pinta:varios(pechera(BL),lista(BL,.07)),ojoR:.95,ez:.7,ancho:1.080,nr:.8,oi:'#c99086',incl:.02},
 'Golden retriever':{c:'#cf934a',oc:'#b97a34',cola:'recta',cg:1.300,L:{b:5,c:8,t:12,p:3.200,h:2,o:4},hr:10.300,mz:11.500,mh:5.800,labio:.45,D:27,lg:4.600,lengua:1,gola:.9},
 Beagle:{c:'#fbf8f3',or:'larga',os:.8,oc:'#a9652f',cc:'#b9733a',cola:'alta',H:45,B:47,D:22,lg:3.900,hr:9.500,mz:10,mh:5,labio:.5,ojoR:1.200,nk:13,L:{b:1.600,c:1.800,p:1.200,t:2},pinta:varios(d=>d.enC?0:d.p[0]<d.xr-9?BL:0,lista(BL,.12),morro(BL,.85),d=>!d.enC&&d.p[1]>d.H-d.D*.55+d.n*7&&d.u<.8&&d.w<1.15?'#2a2321':0,d=>!d.enC&&(d.p[1]>d.H-d.D*.72+d.n*7||d.w>1.05)&&d.w<1.6&&d.I.n[0]<.55?'#b06a34':0)},
 'Border collie':{c:'#242325',or:'dobla',cola:'sable',L:{b:6,c:9,t:12,p:3.500,h:2,o:4},H:54,B:58,D:24,mz:12,mh:4.500,hr:9.300,gola:1,iris:'#8a5520',pinta:varios(lista(BL,.12),morro(BL,.95),cuello(BL),pechera(BL),pies(BL,.28),d=>d.p[0]<d.xr-11&&d.w<.45?BL:0)},
 Yorkshire:{c:'#5b5a62',cc:'#c48a4a',oc:'#b0763a',or:'tiesa',os:.72,cola:'corta',H:33,B:36,D:18,lg:3,hr:8,mz:5,mh:3.400,nk:9,na:62,L:{b:13,c:11,t:7,p:7,h:5,o:4},ojoR:1.150,mono:'#d8415a',barba:'#c48a4a',pinta:d=>!d.enC&&d.w<.3?'#b9803f':0},
 Husky:{c:'#5c6067',cc:'#5c6067',or:'tiesa',os:.85,oc:'#4a4d54',cola:'rosca',cg:1.700,L:{b:5.500,c:7,t:8,p:2.500,h:2.400,o:2.500},H:58,B:57,D:25,hr:10,mz:10.500,mh:5,iris:'#6cc4ee',gola:.95,pinta:varios(d=>d.enC&&!d.oreja&&(d.q[1]<.12+d.n*.1&&d.q[0]>-.3||Math.hypot(d.q[0]-.72,d.q[1]-.4,Math.abs(d.q[2])-.4)<.2)&&!(Math.abs(d.q[2])<.1&&d.q[0]<1)?'#f7f6f4':0,d=>!d.enC&&(d.p[1]<d.H-d.D*.62+d.n*7||d.I.n[0]>.5&&d.w>.4)&&d.w<1.1?'#f4f3f1':0)},
 Chihuahua:{c:'#c98f55',or:'murci',os:1.050,cola:'alta',cl_:.8,H:32,B:33,D:16,lg:2.500,hr:9.300,mz:5,mh:3.500,nk:10,na:64,ojoR:1.550,L:{b:1.300,c:1.600,p:1,t:1.800,h:1,o:1},pinta:varios(pechera('#f2dfc4'),morro('#f2dfc4',.95),pies('#f2dfc4',.16)),labio:.1,craneo:1.080},
 Dálmata:{c:'#f8f6f2',oc:'#26242a',cola:'sable',H:64,B:59,D:26,lg:4.200,hr:9.800,mz:12,mh:5.300,L:{b:1.300,c:1.400,p:1.100,t:1.600},pinta:d=>{const p=d.p,f=.21,X=p[0]*f+(p[2]>0?0:4),Y=p[1]*f,Z=0;let m=9;for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const a=Math.floor(X)+i,b=Math.floor(Y)+j,r=ruido(a*3.700+.5,b*5.300+.5,2.500),s=ruido(a*7.100+.5,b*2.300+.5,8.500);if(ruido(a*1.900+.5,b*4.100+.5,.5)<.2)continue;m=Math.min(m,Math.hypot(X-a-r,Y-b-s)-(.17+s*.16)*(d.enC?.6:1))}return m<d.n*.1?'#29262b':0}},
 Galgo:{c:'#a39d94',or:'rosa',cola:'latigo',H:68,B:60,D:27,W:.62,tk:1.100,lg:3.100,nk:22,na:56,hr:7,mz:15,mh:3.900,L:{b:1,c:1,p:.9,t:1.300,h:.8,o:1},gordo:.72,lomo:-1.500,labio:.15,pinta:varios(pechera('#efeae2'),pies('#efeae2',.09)),giraC:.3},
 Mastín:{c:'#bb8f58',or:'caida',oc:'#5a4030',cola:'sable',H:69,B:68,D:36,W:.88,lg:6.600,nk:16,na:42,hr:13.500,mz:11,mh:8.500,labio:1.100,ancho:1.050,gordo:1.050,L:{b:2.600,c:4,p:2},pinta:d=>d.enC&&(d.q[0]>.72+d.n*.2&&d.q[1]<.1)?'#33261f':0,mas:({N,F,C,xf,H,D})=>[C(add(N,[2,-5,0]),[xf-2,H-D*.5,0],7,9,F(3,{k:6}))]},
 'Bodeguero andaluz':{c:'#f8f5f0',cc:'#27211f',oc:'#1f1a19',or:'dobla',cola:'corta',H:46,B:42,D:19,lg:3.100,hr:8.200,mz:9.500,mh:3.900,nk:14,na:60,L:{b:1.300,c:1.300,p:1,h:1},pinta:varios(lista(BL,.12),morro(BL,.95),d=>d.enC&&!d.oreja&&(Math.hypot(d.q[0]-.7,d.q[1]-.4,Math.abs(d.q[2])-.42)<.16||d.q[1]<-.25)?'#b0682f':0)},
 'Cocker spaniel':{c:'#b0682c',or:'larga',os:1.050,oc:'#9a5722',cola:'corta',H:44,B:45,D:23,lg:4,hr:9.600,mz:9.500,mh:5.200,labio:.65,nk:13,na:58,L:{b:4,c:7,t:4,p:7.500,h:1.600,o:8},ojoR:1.200,craneo:1.050},
 'Jack Russell':{c:'#faf8f3',cc:'#b2723c',oc:'#9c602e',or:'dobla',cola:'corta',cl_:1.200,H:39,B:42,D:19,lg:3.200,hr:8.400,mz:8.500,mh:4.200,nk:11,L:{b:1.500,c:1.600,p:1.200,h:1.100},pinta:varios(lista(BL,.16),morro(BL,.85),parches('#b2723c',[[.1,.9,.35]]))},
 Teckel:{c:'#5a301c',or:'larga',os:.85,oc:'#4a2514',cola:'recta',cl_:.8,H:29,B:66,D:20,W:.85,lg:3.500,hr:8,mz:12.500,mh:4,nk:12,na:52,tk:.1,L:{b:1.100,c:1.200,p:1,t:1.400,h:.9,o:1},pinta:fuego('#b9753a','#4a2514')},
 Podenco:{c:'#bf6d35',or:'tiesa',os:1.450,cola:'sable',H:65,B:55,D:23,W:.64,tk:.9,lg:3.100,nk:20,na:60,hr:7.300,mz:14,mh:3.900,L:{b:1.100,c:1.100,p:1,h:.9,o:1},cn:'#a3604a',iris:'#c0842c',pinta:varios(pechera(BL),pies(BL,.18),lista(BL,.1),morro(BL,1.100)),labio:.1,gordo:.8},
 'Perro de agua':{c:'#5b3b2a',rz:1,L:{b:4,c:4,p:3.500,t:4,h:3.500,o:4},cola:'corta',H:49,B:49,D:26,lg:5.300,hr:10.500,mz:8.500,mh:5.500,cn:'#35211a',nk:13,iris:'#a8763a'},
 Bóxer:{c:'#b26d34',or:'caida',os:.8,oc:'#94562a',cola:'corta',cl_:.7,H:62,B:54,D:28,W:.76,tk:.6,lg:4.300,hr:11,mz:4.800,mh:7.300,punta:.95,labio:.95,nk:17,na:60,L:{b:1.100,c:1.200,p:1,h:.9},pinta:varios(d=>d.enC&&d.q[0]>.75+d.n*.15&&d.q[1]<.12&&Math.abs(d.q[2])>.1?'#2b1f1a':0,lista(BL,.07),pechera(BL),pies(BL,.14)),incl:0},
 Schnauzer:{c:'#6b6e72',or:'dobla',oc:'#55585c',cola:'corta',H:47,B:43,D:23,lg:4.600,hr:8.800,mz:10,mh:4.700,nk:14,na:62,L:{b:2.300,c:3,p:6,h:1.500},cejas:'#e4e5e4',barba:'#dcdddb',pinta:varios(d=>!d.enC&&d.w<.36+d.n*.1?'#d3d4d2':0,pechera('#c4c6c5'))},
 Carlino:{c:'#d8b583',oc:'#29211f',or:'rosa',cola:'rosca',cl_:.62,H:37,B:40,D:26,W:.98,lg:4.500,hr:12,mz:1.800,mh:6.600,punta:.92,labio:.7,nk:9,na:52,L:{b:1.400,c:1.500,p:1.100,h:1,o:1},ojoR:1.500,ez:.72,nr:.7,pinta:d=>d.enC&&!d.oreja&&(d.q[0]>.68+d.n*.12&&d.q[1]<.12||Math.hypot(d.q[0]-.66,d.q[1]-.08,Math.abs(d.q[2])-.62)<.36)?'#2a211f':0,incl:.04,tk:.05},
 'Shih tzu':{c:'#f7f2ea',cc:'#f7f2ea',oc:'#8b5c34',or:'larga',os:.9,cola:'rosca',cl_:.8,H:32,B:42,D:22,lg:4,hr:10,mz:2.600,mh:5,nk:10,na:58,L:{b:11,c:9,t:12,p:8,h:6,o:10},ojoR:1.300,mono:'#4a9fd6',barba:'#f7f2ea',nr:.8,pinta:varios(d=>d.enC&&!d.oreja&&d.q[0]<.7&&Math.abs(d.q[2])>.2+d.n*.1&&d.q[1]>-.3?'#a2713f':0,parches('#a2713f',[[.25,.75,.5],[.72,.85,.28]]))},
 'Bichón maltés':{c:'#fbf9f5',or:'larga',os:.85,cola:'rosca',cl_:.8,H:32,B:38,D:19,lg:3.500,hr:8.800,mz:5,mh:4,nk:10,na:60,L:{b:13,c:11,t:13,p:9,h:6,o:11},ojoR:1.200,mono:'#e2638f',barba:'#fbf9f5'},
 Pomerania:{c:'#d98a42',or:'tiesa',os:.55,cola:'rosca',cg:1.600,cl_:.8,H:32,B:33,D:21,W:.95,lg:2.900,hr:8.500,mz:4.600,mh:3.400,nk:8,na:60,gola:1.150,L:{b:9,c:10,t:13,p:3,h:3.500,o:2},ojoR:1.100,lengua:1,pinta:d=>!d.enC&&d.I.n[0]>.4&&d.w>.3?'#efc084':0},
 Papillón:{c:'#faf8f4',cc:'#a85c2a',oc:'#96491d',or:'mari',os:1,cola:'rosca',cl_:.95,H:36,B:38,D:17,lg:2.600,hr:7.600,mz:6,mh:3.100,nk:12,na:62,L:{b:5,c:8,t:12,p:2.500,h:1.500,o:8},ojoR:1.250,pinta:varios(lista(BL,.16),morro(BL,.9),parches('#a85c2a',[[.3,.92,.4]]))},
 Corgi:{c:'#cd8542',or:'tiesa',os:1.050,cola:'corta',cl_:.5,H:33,B:58,D:24,W:.86,lg:4.200,hr:10,mz:9,mh:4.600,nk:13,na:52,tk:.1,L:{b:3.500,c:6,p:2,h:1.800,o:1.800},lengua:1,pinta:varios(lista(BL,.1),morro(BL,.9),d=>d.enC&&d.q[1]<-.35&&!d.oreja?BL:0,cuello(BL),pechera(BL),pies(BL,.34),d=>!d.enC&&d.I.n[1]<-.45?BL:0)},
 'Shiba inu':{c:'#ca7a38',or:'tiesa',os:.68,cola:'rosca',cg:1.700,H:49,B:46,D:23,lg:3.900,hr:9.800,mz:8,mh:4.300,nk:13,na:60,L:{b:3.200,c:4,t:5,p:1.900,h:1.900},ojoR:.85,cach:1.250,pinta:urajiro('#f7ecdc')},
 Akita:{c:'#a9522c',or:'tiesa',os:.62,cola:'rosca',cg:2,H:64,B:58,D:29,lg:5.600,hr:12.300,mz:9,mh:5.900,nk:15,na:58,L:{b:4.200,c:5.500,t:7,p:2.500,h:2.200},ojoR:.72,cach:1.300,pinta:urajiro('#f8efe4')},
 Samoyedo:{c:'#fbfaf6',or:'tiesa',os:.65,cola:'rosca',cg:1.800,H:54,B:53,D:27,W:.92,lg:4.600,hr:10,mz:8.800,mh:4.700,nk:13,gola:1.150,L:{b:10,c:11,t:15,p:4,h:3,o:2.500},lengua:1},
 'Chow chow':{c:'#a8592a',or:'tiesa',os:.45,cola:'rosca',cg:1.900,H:50,B:48,D:29,W:.95,lg:5.600,hr:12,mz:5.500,mh:7,punta:.9,labio:.6,nk:9,gola:1.300,L:{b:9,c:12,t:12,p:4,h:4.500,o:2.500},ojoR:.72,incl:.02},
 'Pastor australiano':{c:'#7c8795',or:'dobla',oc:'#3b3f47',cola:'corta',H:54,B:56,D:25,lg:4.300,mz:11,mh:4.900,hr:9.700,gola:1,L:{b:6,c:9,p:4,h:2,o:4},iris:['#7a4a1e','#6cc4ee'],pinta:varios(lista(BL,.1),morro(BL,1),d=>d.enC&&d.q[1]<-.3?'#a9622e':0,cuello(BL),pechera(BL),d=>!d.enC&&d.w<.14?BL:!d.enC&&d.w<.36+d.n*.1?'#a9622e':0,d=>rn(d.p,.16,40)+rn(d.p,.4,11)*.4>.14?'#2f3238':0)},
 'Pastor belga':{c:'#a26c34',or:'tiesa',os:1.150,oc:'#251d1b',cola:'sable',H:62,B:56,D:24,W:.7,tk:.6,lg:3.700,hr:8.900,mz:13,mh:4.500,nk:19,na:60,L:{b:2.400,c:3.500,t:4,p:1.500,h:1.400},pinta:varios(d=>d.enC&&(d.q[0]>.5+d.n*.2&&d.q[1]<.25)?'#221a18':0,d=>d.w>.9&&d.w<1.080&&d.n>.05&&!d.enC?'#6e4826':0,d=>d.p[0]<d.xr-12?'#2b211d':0)},
 'Setter irlandés':{c:'#8a3a1a',or:'larga',os:.85,oc:'#77300f',cola:'recta',H:65,B:61,D:27,W:.7,tk:.6,lg:3.900,hr:8.800,mz:14.500,mh:5,labio:.5,nk:20,na:54,L:{b:3.500,c:7,t:13,p:5.500,h:1.400,o:7},cn:'#3b1e15'},
 'Basset hound':{c:'#faf6ef',cc:'#b0713a',oc:'#96582a',or:'larga',os:1.700,cola:'alta',H:34,B:67,D:26,W:.92,lg:5.200,hr:10.300,mz:11.500,mh:6.200,labio:1.250,nk:12,na:46,tk:0,L:{b:1.400,c:1.500,p:1.300,h:1,o:1.200},ey:.02,pinta:varios(lista(BL,.12),morro(BL,.8),d=>!d.enC&&d.u<.72&&d.p[1]>d.H-d.D*.5+d.n*8&&d.w<1.300?'#2c2422':0,d=>!d.enC&&d.p[1]>d.H-d.D*.58+d.n*8&&d.w<1.700?'#b0713a':0)},
 'Bull terrier':{c:'#faf7f2',or:'tiesa',os:.8,cola:'recta',cl_:.75,H:52,B:49,D:27,W:.92,lg:4.900,hr:8.800,mz:12.500,mh:6,punta:.72,caen:5,convexo:1,nk:14,na:52,L:{b:1,c:1,p:.9,h:.8,o:.8},ojoR:.68,ey:.2,ex:.6,oi:'#e2a79d',labio:.2,incl:-.05},
 'Pit bull':{c:'#76808b',or:'rosa',oc:'#656e79',cola:'latigo',cl_:.8,H:51,B:52,D:29,W:1,lg:5.400,hr:12,mz:7.200,mh:6.700,labio:.55,ancho:1.120,cach:1.400,nk:13,na:46,L:{b:1,c:1,p:.9,h:.8,o:.8},pinta:varios(pechera(BL),pies(BL,.12))},
 Rottweiler:{c:NG,or:'caida',os:.72,oc:'#1b1716',cola:'corta',cl_:.5,H:61,B:60,D:32,W:.94,lg:5.900,hr:12.300,mz:9.300,mh:6.900,labio:.7,ancho:1.080,nk:15,na:46,L:{b:1.500,c:1.700,p:1.300,h:1.100},pinta:fuego(FU,'#1b1716')},
 Dóberman:{c:'#2a1f1c',or:'tiesa',os:1.350,ow:.72,oi:'#7a5449',cola:'corta',cl_:.5,H:67,B:57,D:27,W:.7,tk:.85,lg:3.800,hr:8.400,mz:15.500,mh:4.700,nk:21,na:62,L:{b:1,c:1,p:.9,h:.8,o:.8},pinta:fuego(FU,'#211816'),labio:.25},
 'Bulldog inglés':{c:'#c3935a',or:'rosa',cola:'corta',cl_:.4,H:39,B:46,D:31,W:1.100,lg:6.200,hr:14,mz:3.200,mh:9.200,punta:.95,labio:1.300,ancho:1.100,cach:1.300,nk:9,na:36,L:{b:1.200,c:1.200,p:1.100,h:1,o:1},ez:.7,ojoR:.9,nr:.75,pinta:varios(lista('#faf4ea',.14),morro('#faf4ea',.78),pechera('#faf4ea'),pies('#faf4ea',.3),d=>!d.enC&&d.p[1]<d.H-d.D*.72+d.n*5?'#faf4ea':0),incl:.08,ey:.14},
 'Boyero de Berna':{c:'#252122',or:'caida',oc:'#1c1919',cola:'sable',H:64,B:62,D:31,W:.86,lg:5.500,hr:11.700,mz:10.500,mh:6.300,labio:.55,nk:15,gola:.95,L:{b:7,c:9,t:12,p:4,h:2,o:4},pinta:varios(lista(BL,.1),morro(BL,.95),pechera(BL),pies(BL,.12),fuego(FU,'#1c1919'))},
 'San Bernardo':{c:'#f8f4ec',cc:'#8a4d28',oc:'#5b3220',or:'caida',cola:'sable',H:69,B:68,D:36,W:.9,lg:6.600,hr:14,mz:9.500,mh:8.200,labio:1.150,ancho:1.050,nk:14,na:44,gola:.95,L:{b:5,c:6.500,t:9,p:3,h:2,o:3},pinta:varios(lista(BL,.14),morro(BL,.8),d=>!d.enC&&d.p[1]>d.H-d.D*.6+d.n*10&&d.u<.8&&d.w<1.150?'#a4602f':0)},
 Terranova:{c:'#262122',or:'caida',os:.9,cola:'sable',cg:1.300,H:65,B:66,D:34,W:.94,lg:6.400,hr:13.300,mz:9,mh:7.500,labio:.7,nk:13,gola:1,L:{b:8.500,c:10,t:12,p:5.500,h:2.300,o:4}},
 'Gran danés':{c:'#7f8b99',or:'caida',os:.85,oc:'#6a7583',cola:'latigo',H:80,B:66,D:31,W:.7,tk:.7,lg:4.700,hr:9.800,mz:15,mh:6.700,punta:.95,labio:.8,nk:22,na:58,L:{b:1,c:1,p:1,h:.8,o:.9},pinta:pechera('#c9d0d6')},
};
