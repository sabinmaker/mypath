// Modelador: formas redondeadas que se funden, luz, y pelo trazado uno a uno.
import zlib from 'zlib'; import fs from 'fs';
export const v=(x,y,z=0)=>[x,y,z], add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]], sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]], mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k], dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2], len=a=>Math.sqrt(dot(a,a)), nor=a=>{const l=len(a)||1;return[a[0]/l,a[1]/l,a[2]/l]}, mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t], cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
export const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x, sm=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
const memo=new Map(); export const hex=c=>{if(typeof c!=='string')return c;let r=memo.get(c);if(!r){const n=parseInt(c.slice(1),16);r=[(n>>16&255)/255,(n>>8&255)/255,(n&255)/255];memo.set(c,r)}return r};
const h3=(x,y,z)=>{let n=Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(z,1274126177)|0;n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296};
export const ruido=(x,y,z)=>{const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z);let a=x-X,b=y-Y,c=z-Z;a=a*a*(3-2*a);b=b*b*(3-2*b);c=c*c*(3-2*c);const L=(p,q,t)=>p+(q-p)*t;return L(L(L(h3(X,Y,Z),h3(X+1,Y,Z),a),L(h3(X,Y+1,Z),h3(X+1,Y+1,Z),a),b),L(L(h3(X,Y,Z+1),h3(X+1,Y,Z+1),a),L(h3(X,Y+1,Z+1),h3(X+1,Y+1,Z+1),a),b),c)};
export const rn=(p,f,s=0)=>ruido(p[0]*f+s,p[1]*f+s*1.7,p[2]*f+s*.3)-.5;
/** cono redondeado: a,b extremos, ra,rb radios; u,f aplastado en una dirección */
export const C=(a,b,ra,rb,o={})=>({t:0,a,b,ra,rb,k:1.5,...o});
/** elipsoide: centro, radios, base girada opcional */
export const E=(c,r,o={})=>({t:1,a:c,r:typeof r==='number'?[r,r,r]:r,k:1.5,...o});
const prep=q=>{if(q.t===0){const ba=sub(q.b,q.a);q.l2=dot(ba,ba)||1e-6;q.ba=ba;q.rr=q.ra-q.rb;q.a2=q.l2-q.rr*q.rr;q.il2=1/q.l2;q.cen=mix(q.a,q.b,.5);q.R=Math.sqrt(q.l2)/2+Math.max(q.ra,q.rb);q.fl??=nor(ba)}else{q.cen=q.a;q.R=Math.max(...q.r);q.fl??=[-1,-.2,0]}q.k=Math.max(q.k,.01);q.f??=1;q.L??=0;q.c=hex(q.c??'#ffffff');return q};
const dist=(q,x,y,z)=>{let px=x-q.a[0],py=y-q.a[1],pz=z-q.a[2];if(q.t===0){if(q.u){const u=q.u,m=(px*u[0]+py*u[1]+pz*u[2])*(1/q.f-1);px+=u[0]*m;py+=u[1]*m;pz+=u[2]*m}
 const b=q.ba,Y=px*b[0]+py*b[1]+pz*b[2],Z=Y-q.l2,ax=px*q.l2-b[0]*Y,ay=py*q.l2-b[1]*Y,az=pz*q.l2-b[2]*Y,x2=ax*ax+ay*ay+az*az,y2=Y*Y*q.l2,z2=Z*Z*q.l2,k=Math.sign(q.rr)*q.rr*q.rr*x2;let d;
 if(Math.sign(Z)*q.a2*z2>k)d=Math.sqrt(x2+z2)*q.il2-q.rb;else if(Math.sign(Y)*q.a2*y2<k)d=Math.sqrt(x2+y2)*q.il2-q.ra;else d=(Math.sqrt(x2*q.a2*q.il2)+Y*q.rr)*q.il2-q.ra;return d*q.f}
 if(q.B){const B=q.B,a=px*B[0][0]+py*B[0][1]+pz*B[0][2],b=px*B[1][0]+py*B[1][1]+pz*B[1][2],c=px*B[2][0]+py*B[2][1]+pz*B[2][2];px=a;py=b;pz=c}
 const r=q.r,a=px/r[0],b=py/r[1],c=pz/r[2],k0=Math.sqrt(a*a+b*b+c*c);if(k0<1e-4)return -Math.min(r[0],r[1],r[2]);const A=a/r[0],Bb=b/r[1],D=c/r[2];return k0*(k0-1)/Math.sqrt(A*A+Bb*Bb+D*D)};
const campo=(l,x,y,z)=>{let d=1e3;for(let i=0;i<l.length;i++){const q=l[i],e=dist(q,x,y,z);if(q.neg){const h=cl(.5-.5*(d+e)/q.k);d=d+(-e-d)*h+q.k*h*(1-h)}else{const h=cl(.5+.5*(d-e)/q.k);d=d+(e-d)*h-q.k*h*(1-h)}if(q.bu){const s=e<1?1:e>4?0:(4-e)/3;if(s)d-=q.bu*(ruido(x*q.bf,y*q.bf,z*q.bf)-.4)*s}}return d};
export function render(M,{W=160,H=140,S=4,yaw=.33,pit=.1,ox=0,oy=4,semilla=3}={}){
 yaw=M.yaw??yaw;pit=M.pit??pit;ox=M.ox??ox;oy=M.oy??oy;
 const L=M.p.filter(Boolean).map(prep),cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pit),sp=Math.sin(pit);
 const ex=[cy,0,-sy].map(x=>x),ez0=[sy,0,cy],ez=[ez0[0]*cp,sp,ez0[2]*cp],ey=[-ez0[0]*sp,cp,-ez0[2]*sp];
 // encuadre: el animal llena el lienzo
 {let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const q of L){if(q.neg)continue;const pt=q.t===0?[[q.a,q.ra],[q.b,q.rb]]:[[q.a,0]];for(const[c,r]of pt){const X=dot(c,ex),Y=dot(c,ey);let rx=r,ry=r;if(!q.t){}else{const B=q.B??[[1,0,0],[0,1,0],[0,0,1]];rx=Math.hypot(...B.map((b,i)=>dot(b,ex)*q.r[i]));ry=Math.hypot(...B.map((b,i)=>dot(b,ey)*q.r[i]))}const m=q.L*.45;x0=Math.min(x0,X-rx-m);x1=Math.max(x1,X+rx+m);y0=Math.min(y0,Y-ry-m*.4);y1=Math.max(y1,Y+ry+m*.6)}}
 const PW=720,PH=630;S=Math.min((PW-36)/(x1-x0),(PH-44)/(y1-y0),M.maxS??9);W=PW/S;H=PH/S;ox=-(x0+x1)/2;oy=26/S-y0}
 const w=720,h=630;
 const X=new Float32Array(w*h).fill(-1e9),col=new Float32Array(w*h*4),N=w*h,info=new Array(N),out=new Float32Array(N*4);
 /*az*/let s=semilla;const az=()=>{s=(Math.imul(s,1664525)+1013904223)|0;return(s>>>0)/4294967296};
 const ld=nor([-.35,.85,.62]),key=nor(add(add(mul(ex,ld[0]),mul(ey,ld[1])),mul(ez,ld[2]))),T=16;
 const med=q=>[dot(q.cen,ex),dot(q.cen,ey),q.R+q.k*.6+(q.bu??0)];const P=L.map(med);
 for(let ty=0;ty<h;ty+=T)for(let tx=0;tx<w;tx+=T){const mx=(tx+T/2)/S-W/2-ox,my=(h-ty-T/2)/S-oy,dg=T/S*.72,l=L.filter((q,i)=>Math.hypot(P[i][0]-mx,P[i][1]-my)<P[i][2]+dg);if(!l.length)continue;let z0=-1e9,z1=1e9;for(const q of l){const c=dot(q.cen,ez);z0=Math.max(z0,c+q.R+q.k);z1=Math.min(z1,c-q.R-q.k)}
  for(let j=ty;j<Math.min(h,ty+T);j++)for(let i=tx;i<Math.min(w,tx+T);i++){const u=(i+.5)/S-W/2-ox,t=(h-j-.5)/S-oy;let z=z0,hit=false;const bx=ex[0]*u+ey[0]*t,by=ex[1]*u+ey[1]*t,bz=ex[2]*u+ey[2]*t;for(let n=0;n<90;n++){const d=campo(l,bx+ez[0]*z,by+ez[1]*z,bz+ez[2]*z);if(d<.03){hit=true;break}z-=d*.8;if(z<z1)break}
   if(!hit)continue;const p=[bx+ez[0]*z,by+ez[1]*z,bz+ez[2]*z],e=.12;const n=nor([campo(l,p[0]+e,p[1],p[2])-campo(l,p[0]-e,p[1],p[2]),campo(l,p[0],p[1]+e,p[2])-campo(l,p[0],p[1]-e,p[2]),campo(l,p[0],p[1],p[2]+e)-campo(l,p[0],p[1],p[2]-e)]);
   // material
   let d=1e3,c=[1,1,1],fl=[0,0,0],Lh=0,rz=0,br=0,ma=null;for(const q of l){const g=dist(q,...p);if(q.neg){const a=cl(.5-.5*(d+g)/q.k);if(a>.35){c=mix(c,q.c,sm(.35,.6,a));Lh*=1-a*.8}d=d+(-g-d)*a+q.k*a*(1-a);continue}const a=cl(.5+.5*(d-g)/q.k),b=q.duro||ma?.duro?(a>.5?1:0):a;c=mix(c,q.c,b);fl=mix(fl,q.fl,b);Lh+=(q.L-Lh)*b;rz+=((q.rz??0)-rz)*b;br+=((q.br??0)-br)*b;if(a>.5)ma=q;d=d+(g-d)*a-q.k*a*(1-a)}
   const I={p,n,c,L:Lh,fl,rz,br,q:ma,z};if(ma?.pinta){I.L=0;I.c=ma.pinta(p,n,ma)}else if(M.pinta){const r=M.pinta(p,I);if(r)I.c=r}
   // luz
   let ao=0,k=1;for(const a of [.8,2,4.5]){ao+=k*Math.max(0,a-campo(l,p[0]+n[0]*a,p[1]+n[1]*a,p[2]+n[2]*a))/a;k*=.6}ao=cl(1-ao*.42,.25);
   let so=1;for(let a=1.2;a<26;){const g=campo(L,p[0]+n[0]*.5+key[0]*a,p[1]+n[1]*.5+key[1]*a,p[2]+n[2]*.5+key[2]*a);so=Math.min(so,cl(.5+g*5/a));if(g<-.5){so=0;break}a+=Math.max(.9,g)}
   const di=cl(dot(n,key)*.72+.28)*(.35+.65*so),am=(.5+.5*n[1])*.34+.2,fr=Math.pow(1-cl(dot(n,ez)),3),hv=nor(add(key,ez)),spc=Math.pow(cl(dot(n,hv)),br>.5?60:14)*(br>0?br*.75:.05)*so;
   const o=j*w+i;I.sh=(am+di*.92)*ao;I.sp=spc+fr*.1*(.4+.6*cl(n[1]+.4));const lin=I.c.map((x,m)=>x*x*(I.sh*[1.03,1,.96][m]+(1-I.sh)*[.0,.01,.03][m])+I.sp);for(let m=0;m<3;m++)out[o*4+m]=lin[m];out[o*4+3]=1;X[o]=z;info[o]=I}}
 // bordes suaves del cuerpo ya vienen del muestreo doble; ahora el pelo
 const orden=[];for(let o=0;o<N;o++){const I=info[o];if(!I||I.L<=0)continue;const pr=cl(.62/Math.sqrt(I.L*S)*(I.L>4?1.5:1.15),.05,.6);if(az()<pr)orden.push(o)}
 for(let i=orden.length-1;i>0;i--){const j=az()*(i+1)|0;const t=orden[i];orden[i]=orden[j];orden[j]=t}
 orden.sort((a,b)=>((b/w|0)-(a/w|0))*1+(((a*7919)%97)-((b*7919)%97))*.35);
 for(const o of orden){const I=info[o],n=I.n,p=I.p;let f=[I.fl[0],I.fl[1]-.35-(I.L>5?.5:0),I.fl[2]];const g1=rn(p,.32,5),g2=rn(p,.32,31),g3=rn(p,.9,9);f=[f[0]+g1*.9,f[1]+g2*.9,f[2]+g3*.5];if(I.rz){const a=(ruido(p[0]*.55,p[1]*.55,p[2]*.55))*14;f=mix(f,[Math.cos(a),Math.sin(a),.3],I.rz)}
  const nd=dot(f,n);let t=nor(sub(f,mul(n,nd)));t=nor(add(t,mul(n,I.L>4?.42:.26)));const lar=I.L*(.55+az()*.75)*S;let sx=dot(t,ex)*1,syy=-dot(t,ey),sz=dot(t,ez)/S;const pl=Math.hypot(sx,syy);if(pl<.12)continue;
  const br=.80+az()*.42+(ruido(p[0]*.9,p[1]*.9,p[2]*.9)-.5)*.35,claro=lum(I.c)<.2?1.5:1.13;let x=o%w,y=o/w|0;const pas=Math.max(3,lar*pl|0),cur=(az()-.5)*.02*(I.rz?6:1),x0=x,y0=y;let dx=sx/pl,dy=syy/pl;const ab=I.L>4?.62:.5,b=I.c.map((q,m)=>q*q*I.sh*br*[1.03,1,.96][m]+I.sp);
  for(let i=0;i<pas;i++){const u=i/pas;x+=dx;y+=dy;dy+=(I.L>4?.012:.004);const c0=dx;dx-=dy*cur;dy+=c0*cur;const a=x|0,e=y|0;if(a<1||e<1||a>=w-1||e>=h-1)break;const z=I.z+i*sz/pl*1+.8;const al=ab*(1-u*u*.85);for(let q=0;q<(u<.6&&S>=4?2:1);q++){const A=Math.abs(dx)>Math.abs(dy)?a:a+q,B=Math.abs(dx)>Math.abs(dy)?e+q:e,r=B*w+A;if(X[r]>z+1.2)continue;const J=r*4,k=1+(claro-1)*u,A0=out[J+3],AA=al*(q?.55:1);for(let m=0;m<3;m++)out[J+m]=(out[J+m]*A0*(1-AA)+b[m]*k*AA)/(A0*(1-AA)+AA);out[J+3]=A0*(1-AA)+AA}}
  }
 if(M.despues)M.despues({out,w,h,S,X,pr:p=>[(dot(p,ex)+W/2+ox)*S,h-(dot(p,ey)+oy)*S,dot(p,ez)],az});
 // sombra del suelo y reducción a la mitad
 const W2=w>>1,H2=h>>1,px=Buffer.alloc((W2*4+1)*H2);const sueltos=M.sombra===false?[]:L.filter(q=>q.a[1]-(q.ra??q.r[1])<6||(q.b&&q.b[1]-q.rb<6));let gx0=1e9,gx1=-1e9;for(const q of sueltos){gx0=Math.min(gx0,dot(q.cen,ex)-q.R*.8);gx1=Math.max(gx1,dot(q.cen,ex)+q.R*.8)}const gc=((gx0+gx1)/2+W/2+ox)*S/2,ga=((gx1-gx0)/2+5)*S/2,gy=H2-(oy-1)*S/2-1,gb=4.6*S/2;
 for(let j=0;j<H2;j++)for(let i=0;i<W2;i++){let c=[0,0,0],a=0;for(const[x,y]of[[0,0],[1,0],[0,1],[1,1]]){const o=((j*2+y)*w+i*2+x)*4,A=out[o+3];a+=A;for(let m=0;m<3;m++)c[m]+=out[o+m]*A}if(a>0)c=c.map(q=>q/a);a/=4;const e=ga>0?Math.hypot((i-gc)/ga,(j-gy)/gb):9,sa=e<1?.34*Math.pow(1-e,.8):0,fa=a+sa*(1-a),o=j*(W2*4+1)+1+i*4;for(let m=0;m<3;m++)px[o+m]=fa?cl(Math.sqrt(cl(c[m]*a+.004*sa*(1-a)*1)/fa*1))*255:0;px[o+3]=fa*255}
 return png(px,W2,H2)}
const lum=c=>c[0]*.3+c[1]*.59+c[2]*.11; export{lum};
const crcT=Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=n&1?0xedb88320^n>>>1:n>>>1;return n>>>0}),crc=b=>{let c=~0;for(const x of b)c=crcT[(c^x)&255]^c>>>8;return~c>>>0};
const png=(d,w,h)=>{const K=(t,b)=>{const o=Buffer.alloc(b.length+12);o.writeUInt32BE(b.length,0);o.write(t,4);b.copy(o,8);o.writeUInt32BE(crc(o.subarray(4,b.length+8)),b.length+8);return o},i=Buffer.alloc(13);i.writeUInt32BE(w,0);i.writeUInt32BE(h,4);i[8]=8;i[9]=6;return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),K('IHDR',i),K('IDAT',zlib.deflateSync(d)),K('IEND',Buffer.alloc(0))])};
/** Ojo brillante. g: hacia dónde mira */
export const ojo=(c,r,iris,g,{pup=.5,raja,borde='#120c0a',esc}={})=>{g=nor(g);const up=nor(sub([0,1,0],mul(g,g[1]))),la=cross(up,g);return E(c,r,{k:.01,duro:1,pinta:(p)=>{const q=nor(sub(p,c)),a=dot(q,la),b=dot(q,up),f=dot(q,g),R=Math.hypot(a,b)*(f<0?9:1);const bri=Math.hypot(a+.3,b-.36)<.2||Math.hypot(a-.3,b+.32)<.09;if(bri)return[1.5,1.5,1.5];const pu=raja?Math.hypot(a/.24,b/.8)<1:R<pup;return pu?[.03,.025,.025]:R<.86?mix(hex(iris),[.05,.03,.02],sm(.55,.88,R)*.75+(b>.2?.25:0)):esc?hex(esc):hex(borde)}})};
/** Giro alrededor de un punto: cabeceo (z), giro (y) */
export const giro=(o,ry,rz=0,rx=0)=>{const a=Math.cos(ry),b=Math.sin(ry),c=Math.cos(rz),d=Math.sin(rz),e=Math.cos(rx),f=Math.sin(rx);const R=p=>{let[x,y,z]=p;[y,z]=[y*e-z*f,y*f+z*e];[x,y]=[x*c-y*d,x*d+y*c];return[x*a+z*b,y,-x*b+z*a]},T=p=>add(o,R(p)),I=p=>{let[x,y,z]=sub(p,o);[x,z]=[x*a-z*b,x*b+z*a];[x,y]=[x*c+y*d,-x*d+y*c];[y,z]=[y*e+z*f,-y*f+z*e];return[x,y,z]};return{T,R,I,B:[R([1,0,0]),R([0,1,0]),R([0,0,1])]}};
export const tubo=(pts,rs,o={})=>pts.slice(1).map((b,i)=>C(pts[i],b,rs[i],rs[i+1],{k:1,...o}));
export const curva=(pts,n)=>{const o=[];for(let i=0;i<=n;i++){const t=i/n*(pts.length-1),j=Math.min(pts.length-2,t|0),u=t-j,a=pts[Math.max(0,j-1)],b=pts[j],c=pts[j+1],d=pts[Math.min(pts.length-1,j+2)];o.push([0,1,2].map(k=>.5*(2*b[k]+(c[k]-a[k])*u+(2*a[k]-5*b[k]+4*c[k]-d[k])*u*u+(3*b[k]-a[k]-3*c[k]+d[k])*u*u*u)))}return o};
