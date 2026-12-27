import {P,T,E,G,clip,cur,mech,onda,osc,cla,mez,f1,lum,suelo,mv,forma,sil,cola} from './util.mjs'; import {PERROS as M3} from '../cuerpo/perros.mjs';
export const cuerpo=({xr,xf,H,D,g,tk=.2,hx,hy,at,ga,cz=.78})=>{const y=h=>150-h,w=y(H),b=w+D,be=b-D*tk,B=xf-xr,k=Math.min(y(H*.3),b+(H-D)*.38,127),t1=Math.min(137,y(H*.15)),t2=Math.min(136,y(H*.17)),c=H<70;return[
 [hx,hy],[hx-at[0]*.75,hy+at[1]-7],[hx-at[0],hy+at[1]+3],[(hx-at[0])*.5+(xf-D*cz)*.5,(hy+at[1]+3)*.42+w*.58],[xf-D*cz,w],[xr+B*.44,w+2.5],[xr+B*.25,w+2],[xr+D*.16,w+D*.12],[xr,w+D*.42],[xr+g*(c?.22:.15),w+D*.8],[xr+g*(c?.42:-.1),k],[xr+g*.3,t1],[xr+g*.45,143],[xr+g*.3,150],[xr+g*1.75,150.3],[xr+g*1.95,146],[xr+g*1.35,141],[xr+g*1.2,t2],[xr+g*(c?1.6:1.35),k],[xr+D*.62,w+D*.95],[xr+D*.8,be-1],[xr+B*.55,b-D*tk*.45],[xf-D*.62,b],[xf-D*.62+g*.1,y(H*.2)],[xf-D*.62,143],[xf-D*.62-g*.1,150],[xf-D*.62+g*1.45,150.3],[xf-D*.62+g*1.65,146],[xf-D*.62+g*1.05,141],[xf-D*.62+g*1.08,y(H*.2)],[xf-D*.27,b-D*.02],[xf-D*.05,b-D*.25],[xf+2,w+D*.5],[(xf+3)*.55+(hx+ga[0])*.45,(w+D*.34)*.55+(hy+ga[1])*.45],[hx+ga[0],hy+ga[1]]]};
export const lejos=({xr,xf,H,D,g})=>{const w=150-H,b=w+D,k=Math.min(150-H*.3,b+(H-D)*.38,127),x=xr+g*1.9,z=xf-D*.62+g*1.25,t1=Math.min(137,150-H*.15),t2=Math.min(136,150-H*.17);return[[[x+g*.5,w+D*.6],[x,k],[x+g*.3,t1],[x+g*.45,143],[x+g*.3,150],[x+g*1.7,150.2],[x+g*1.9,146],[x+g*1.3,141],[x+g*1.15,t2],[x+g*1.35,k],[x+D*.55,w+D*.8]],[[z-g*.2,b-D*.4],[z+g*.1,150-H*.2],[z,143],[z-g*.1,150],[z+g*1.4,150.2],[z+g*1.6,146],[z+g,141],[z+g*1.05,150-H*.2],[z+g*1.2,b-D*.4]]]};
/** Sombra y brillo del cuerpo, como en la muestra */
export const luces=(c,{xr,xf,H,D,hx,hy},r)=>{const w=150-H,B=xf-xr,o=lum(c)>.85?.13:.22;return P(cur([[xr-20,w+D*.72],[xr+B*.3,w+D*.74],[xr+B*.6,w+D*.82],[xf-D*.3,w+D*.66],[xf+20,w+D*.5],[xf+20,158],[xr-20,158]]),osc(c,.55),` opacity="${o}"`)+P(cur([[xr+6,w-6],[xf-D*.4,w-6],[xf-D*.5,w+D*.1],[xr+B*.5,w+D*.16],[xr+B*.2,w+D*.14]]),'#fff',' opacity=".16"')+E(hx+r*.55,hy+r*1.05,r*.8,r*.5,osc(c,.6),` opacity="${o}"`)};
export const musculos=(c,{xr,xf,H,D},o=.3)=>{const w=150-H;return T(`M${f1(xr+D*.62)} ${f1(w+D*.92)}Q${f1(xr+D*.86)} ${f1(w+D*.6)} ${f1(xr+D*.6)} ${f1(w+D*.34)}M${f1(xf-D*.62)} ${f1(w+D*.98)}Q${f1(xf-D*.86)} ${f1(w+D*.62)} ${f1(xf-D*.5)} ${f1(w+D*.36)}`,osc(c,.55),1.8,` opacity="${o}"`)};
export const dedos=(c,m)=>[m.xr+m.g*1.1,m.xf-m.D*.62+m.g*.8].map(x=>T(`M${f1(x+m.g*.2)} 150Q${f1(x+m.g*.1)} 147 ${f1(x+m.g*.3)} 145.5M${f1(x+m.g*.55)} 150Q${f1(x+m.g*.45)} 147 ${f1(x+m.g*.6)} 146`,osc(c,.6),1.2,' opacity=".6"')).join('');
const OR={caida:[[-9,-11],[0,-9],[5,0],[4,12],[-2,19],[-9,13],[-12,1]],larga:[[-11,-8],[-1,-9],[5,3],[7,18],[1,29],[-8,23],[-12,5]],tiesa:[[-12,-5],[-10,-20],[-3,-34],[3,-20],[4,-9]],murci:[[-12,-7],[-15,-22],[-11,-34],[-3,-32],[3,-18],[3,-9]],dobla:[[-11,-6],[-12,-20],[-4,-25],[6,-17],[9,-6],[3,-8],[-1,-6]],rosa:[[-12,-5],[-19,-9],[-15,-14],[-5,-14],[1,-9],[-3,-3]],mari:[[-8,-6],[-21,-14],[-24,-31],[-13,-37],[0,-24],[5,-9]]},
 O2={tiesa:[[3,-10],[5,-23],[10,-33],[13,-19],[11,-9]],murci:[[4,-11],[6,-24],[12,-34],[17,-27],[15,-10]],dobla:[[3,-12],[4,-23],[12,-24],[17,-13],[11,-10]],mari:[[4,-11],[7,-28],[17,-35],[22,-24],[13,-8]]};
const CT={sable:[[0,0],[-7,-3],[-13,-13],[-17,-25],[-23,-33]],alta:[[0,0],[-6,4],[-11,12],[-12,22],[-9,29]],rosca:[[1,-2],[-6,5],[-7,14],[1,20],[10,17],[11,10],[5,8]],corta:[[2,-1],[-3,2],[-6,6]],latigo:[[0,0],[-6,-7],[-9,-20],[-13,-31],[-21,-35]],recta:[[1,-1],[-8,1],[-18,-2],[-28,1]]};
/** Un perro de cuerpo entero a partir de las medidas de su raza */
export function perro(o){
 const a=o.m,k=Math.min(83/a.H,o.kB??104/a.B,1.95)*(o.k??1),H=a.H*k*(a.H*k<44?1.12:1),D=a.D*k*1.02,B=a.B*k*.98,g=Math.max(7,a.lg*k*1.42)*(o.g??1),r=a.hr*k*1.1*(o.r??1),mz=a.mz*k*1.18+(o.mz??0),md=a.mh*k*1.75*(o.md??1),cx=(o.cx??0),xr=90-B/2-r*.35+cx,xf=xr+B,w=150-H,hx=xf+r*(o.hx??.4),hy=w-(a.nk*k*.62+r*.32)*(o.hy??1),s=r/16;
 const m={xr,xf,H,D,g,tk:Math.min(.42,a.tk??.25),hx,hy,at:[r*.86,r*.26],ga:[r*.62,r*.86]},{c,pl}=o,oc=o.oc??osc(c,.14),ot=a.or??'caida',os=(a.os??1)*(o.os??1);
 // cuerpo
 const X=u=>xr+u*B,Y=t=>w+t*D,bl=lum(c)>.85?osc(c,.2):null;
 const mk={calzas:(q,h=.16)=>[g*.8+xr,xf-D*.62+g*.7].map(x=>P(cur([[x-g*2.3,150-h*H],[x,150-h*H*1.1],[x+g*2.3,150-h*H],[x+g*2.5,158],[x-g*2.5,158]]),q)).join(''),pecho:q=>P(cur([[hx-r*.1,hy],[hx+r*1.2,hy],[xf+16,Y(.6)],[xf-D*.12,Y(1.02)],[xf-D*.4,Y(.78)],[xf-D*.22,Y(.3)]]),q),collar:q=>P(cur([[hx-r*1.4,hy-4],[hx+r,hy],[xf+16,Y(.5)],[xf-D*.15,Y(1.03)],[xf-D*.62,Y(.8)],[xf-D*.66,Y(.2)],[xf-D*.75,Y(-.15)]]),q),manto:(q,b=.6)=>P(cur([[hx-r*.6,hy-6],[xf-D*.35,Y(.05)],[xf-D*.42,Y(b*.75)],[X(.55),Y(b*1.12)],[X(.26),Y(b)],[xr-6,Y(b*1.15)],[xr-8,Y(-.2)],[X(.5),Y(-.4)]]),q),barriga:(q,b=.74)=>P(cur([[xr-10,Y(b+.1)],[X(.3),Y(b)],[X(.6),Y(b+.06)],[xf-D*.3,Y(b-.1)],[xf+12,Y(b-.45)],[xf+12,160],[xr-10,160]]),q),mota:(q,u,t,a1,b1)=>P(cur([0,1,2,3,4,5,6].map(i=>{const e=i*.9,z=1+((i*5)%3-1)*.13;return[X(u)+Math.cos(e)*a1*k*z,Y(t)+Math.sin(e)*b1*k*z]})),q),pechito:q=>P(cur([[xf-D*.3,Y(.52)],[xf+4,Y(.38)],[xf+5,Y(.66)],[xf-D*.24,Y(.74)]]),q)};
 const ap=l=>(l??[]).map(([n,...z])=>mk[n](...z)).join('');
 const bp=cuerpo(m),bd=forma(bp,pl),mus=pl&&pl!=='medio'?'':musculos(c,m);
 const fc=osc(c,lum(c)>.85?.2:.28),lj=lejos(m).map(p=>{const d=forma(p,pl==='rizo'?'rizo':pl==='largo'||pl==='lana'?'medio':pl);return P(d,fc)+(o.cz?clip(d,P(`M0 ${f1(150-o.cz[1]*H)}H220V160H0Z`,osc(o.cz[0],.22))):'')}).join('');
 // cola
 let tail='';if(a.cola!=='pompon'){const e=a.cola==='rosca'?.98:1,bx=xr+D*.1,by=w+D*.17,q=(a.cl_??1)*k*e,p=CT[a.cola??'sable'].map(([x,y])=>[bx+x*q,by-y*q]),gr=(a.cg??1)*(o.cg??1)*a.lg*k*.62,plm=o.cp??(pl==='rizo'?'rizo':pl&&pl!=='medio'?'largo':pl),an=plm==='largo'?t=>gr*(.8+1.5*Math.sin(Math.min(1,t*1.15)*Math.PI)):t=>gr*(1-.62*t);const z=cola(p,an);tail=sil(z,o.cc??c,{pl:plm,s:4,h:2,m:o.cb?P(cur(mv([[-16,-12],[12,-12],[12,12],[-16,12]],...p.at(-1))),o.cb):''})}
 else tail=T(`M${xr+4} ${w+D*.15}L${xr-5} ${w-12}`,c,5)+sil([[-9,0],[-4,-9],[5,-9],[9,0],[4,8],[-5,8]].map(([x,y])=>[x+xr-7,y+w-19]),c,{pl:'rizo',s:3,h:2});
 // melena, faldones y flecos
 const gola=o.gola?sil([[hx-r*.95,hy-r*.35],[hx-r*1.75,hy+r*.7],[xf-D*.72*o.gola,Y(.3)],[xf-D*.5,Y(.78)],[xf-D*.06,Y(.98*o.gola)],[xf+D*.16*o.gola,Y(.55)],[hx+r*.95,hy+r*1.2],[hx+r*.75,hy+r*.3]],o.golaC??c,{pl:3.4,s:5,h:0,o:lum(o.golaC??c)>.85?.13:.2}):'';
 const fl=o.flecos?sil([[xr+D*.7,Y(.72)],[X(.5),Y(.8)],[xf-D*.5,Y(.75)],[xf-D*.3,Y(1.05)],[xf-D*.6,Y(1)+(H-D)*.35*o.flecos],[X(.5),Y(1.02)+(H-D)*.22*o.flecos],[xr+D*.85,Y(.98)]],c,{pl:3.6,s:5,h:0})+sil([[xr+2,Y(.45)],[xr+D*.35,Y(.6)],[xr+D*.36,Y(1)+(H-D)*.15],[xr-g*.35,Y(1)+(H-D)*.25*o.flecos]],c,{pl:3,s:3,h:0}):'';
 const fal=o.faldon?(()=>{const p=[[hx-r*.6,hy+r*.6],[xf-D*.7,w],[X(.4),w+1],[xr+D*.1,Y(.1)],[xr-5,Y(.6)],[xr-6,146],[X(.35),147.5],[X(.7),147],[xf+4,145],[xf+D*.2,Y(.6)],[hx+r*.5,hy+r]],d=mech(p,3,8,1.1,6);return P(d,c)+clip(d,ap(o.faldonM)+Array.from({length:11},(_,i)=>{const x=xr+i*(xf-xr)/10;return T(`M${f1(x)} ${f1(Y(.1+(i%3)*.1))}Q${f1(x-3)} ${f1(Y(.8))} ${f1(x-1+(i%2)*3)} 143`,osc(c,lum(c)>.8?.25:.5),1.5,' opacity=".38"')}).join('')+P(`M0 ${Y(.85)}H220V160H0Z`,osc(c,.55),` opacity="${lum(c)>.8?.1:.18}"`))})():'';
 const pomp=o.pompones?[[xr+g*.95+1,134],[xf-D*.62+g*.75,134]].map(([x,y])=>sil([[-10,1],[-6,-9],[5,-9],[10,1],[6,9],[-6,9]].map(([u,t])=>[u+x,t+y]),c,{pl:'rizo',s:3,h:2})).join('')+sil([[xf-D*1.35,Y(-.02)],[xf-D*.4,Y(-.2)],[xf+D*.2,Y(.3)],[xf-D*.02,Y(1)],[xf-D*.7,Y(1.12)],[xf-D*1.3,Y(.75)]],c,{pl:'rizo',s:6,h:3}):'';
 // cabeza
 const st=a.convexo?.95:.28+(o.stop??0),ny=-.25*r+(a.caen??1.5)*.5*k,x1=.97*r,X1=x1+mz,jo=(a.labio??.3)*r*.16;
 const hp=[[-r,.18*r],[-.76*r,-.7*r],[0,-r*(o.craneo??1)],[.62*r,-.82*r],[x1,-.42*r*(1-st)+ny*st],[x1+mz*.5,ny+.3-(a.convexo?r*.22:0)],[X1-1,ny],[X1+1.5,ny+md*.3],[X1-.5,ny+md*.85+jo*.4],[x1+mz*.45,ny+md+jo],[.88*r,ny+md+.14*r+jo*.7],[.1*r,1.1*r],[-.7*r,.92*r]],cc=o.cab??c;
 const hd=pl==='rizo'&&!o.caraLisa?onda(hp,6.5):o.hp?mech(hp,o.hp,7,.9,4):cur(hp),mo=P(cur([[x1*1.0-1,ny-4],[X1+6,ny-4],[X1+6,ny+md*2.4],[x1*.6,ny+md*2.4],[x1*.72,ny+md*.6]]),o.morro??'#000');
 const hm={lista:q=>P(cur([[.15*r,-1.15*r],[.7*r,-.95*r],[x1+2,-.35*r],[X1+4,ny-1],[X1+4,ny+2.5],[x1+1,ny+md*.18],[.78*r,-.45*r],[.3*r,-.8*r]]),q),careta:q=>P(cur([[.62*r,-.05*r],[x1,-.12*r],[X1+5,ny-4],[X1+6,ny+md*3],[-.2*r,ny+md*3],[.1*r,.75*r]]),q),mascara:q=>P(cur([[.5*r,-.62*r],[x1,-.5*r],[X1+6,ny-5],[X1+6,ny+md*3],[.35*r,ny+md*3],[.42*r,.2*r]]),q),papada:q=>P(cur([[-.5*r,.62*r],[.7*r,.3*r],[X1+6,ny+md*.62],[X1+6,ny+md*4],[-.5*r,2*r]]),q),frente:q=>P(cur([[-1.2*r,-.2*r],[-.4*r,-.1*r],[.42*r,-.3*r],[.9*r,-.42*r],[x1+3,ny],[x1,-r*1.2],[-1.2*r,-1.2*r]]),q),parche:q=>P(cur([[-1.2*r,-1.2*r],[.45*r,-1.1*r],[.98*r,-.4*r],[.85*r,.15*r],[.3*r,.4*r],[-.3*r,1.2*r],[-1.2*r,r]]),q),ceja:q=>E(.68*r,-.62*r,r*.16,r*.11,q),motas:q=>[[-.4,-.6],[.15,-.75],[.3,.3],[-.1,.7],[1.25,.02],[1.55,.3],[.55,.6]].map(([x,y],i)=>E(x*r,y*r,r*(.09+i%2*.03),r*.09,q)).join('')};
 const hcl=clip(hd,(o.morro?mo:'')+(o.hm??[]).map(([n,q])=>hm[n](q)).join('')+P(cur([[-2*r,.5*r],[-.4*r,.44*r],[.75*r,.44*r],[1.5*r,.5*r],[X1+9,.5*r],[X1+9,2.2*r],[-2*r,2.2*r]]),osc(cc,.55),` opacity="${lum(cc)>.85?.12:.2}"`)+E(.06*r,-.82*r*(o.craneo??1),.68*r,.24*r,'#fff',' opacity=".16"'));
 const oreja=(t,cl,q)=>{const p=t.map(([x,y])=>{const up=y<-8;return[x*s*(o.ow??1),(ot==='larga'||ot==='caida'?(-9+(y+9)*os):up?-8+(y+8)*os:y)*s]}),plo=o.ol??(pl==='rizo'?'rizo':pl==='largo'||pl==='lana'?'medio':undefined),ros=['tiesa','murci','mari'].includes(ot);let z=sil(p,cl,{pl:plo,s:0,h:0});if(ros){const G0=p.reduce((n,e)=>[n[0]+e[0]/p.length,n[1]+e[1]/p.length],[0,0]);z+=P(cur(p.map(e=>[G0[0]+(e[0]-G0[0])*.54+.8,G0[1]+(e[1]-G0[1])*.64+2])),o.oi??mez(cl,'#e79a98',.6))}else z+=clip(forma(p,plo),P(cur(p.map(e=>[e[0]-4*s,e[1]+6*s])),osc(cl,.5),' opacity=".22"'));return z};
 const ex=.7*r,ey=-.26*r,er=Math.max(2.3,2.9*Math.sqrt(s))*(a.ojoR?Math.min(1.35,.55+a.ojoR*.45):1),cn=a.cn&&a.cn!=='#161213'?a.cn:'#1f1817',osCara=o.hm?.some(z=>z[0]==='mascara'&&lum(z[1])<.3)||lum(cc)<.3||(o.morro&&lum(o.morro)<.3),lc=osCara?'#0d0a09':osc(cc,.72);
 const nr=Math.max(3,4.1*s)*(mz<8?.92:1);
 const cabeza=(O2[ot]?oreja(O2[ot],osc(oc,.2)):'')+(o.lengua?P(`M${f1(X1-mz*.42)} ${f1(ny+md*.8)}q-1 11 3.400 12q4.200 -1 3.200 -13Z`,'#ea7d87')+T(`M${f1(X1-mz*.42+3)} ${f1(ny+md*.95)}v6`,'#c9505f',.9):'')+P(hd,cc,bl?` stroke="${bl}" stroke-width=".8"`:'')+hcl+(o.arrugas?T(`M${f1(.95*r)} ${f1(-.5*r)}q3 3 2.500 7M${f1(.5*r)} ${f1(.1*r)}q4 4 3 8`,osc(cc,.7),1.300,' opacity=".45"'):'')
 +(mz<9?T(`M${f1(X1)} ${f1(ny+md*.55)}Q${f1(X1-5)} ${f1(ny+md*.5)} ${f1(x1+1)} ${f1(ny+md*.98)}Q${f1(x1-r*.25)} ${f1(ny+md*1.180)} ${f1(.5*r)} ${f1(ny+md*.95)}`,lc,1.500):T(`M${f1(X1-1)} ${f1(ny+md*.68)}Q${f1(x1+mz*.5)} ${f1(ny+md*.98)} ${f1(x1+mz*.08)} ${f1(ny+md*.66)}`,lc,1.500))
 +(o.barba?sil([[x1+mz*.05,ny+md*.45],[X1-2,ny+md*.5],[X1+1,ny+md*1.150],[X1-3,ny+md*2.100],[x1+mz*.1,ny+md*1.900],[x1-3,ny+md*1.150]],o.barba,{pl:3,s:3,h:0}):'')
 +(o.flequillo?sil([[-.85*r,-.35*r],[-.3*r,-1.150*r],[.6*r,-1.050*r],[.95*r,-.5*r],[.55*r,-.62*r],[.1*r,-.35*r]],o.flequillo,{pl:2.600,s:0,h:3}):'')+(o.copete?sil([[-15,-3],[-13,-17],[0,-24],[13,-17],[12,-6],[0,-2]].map(([x,y])=>[x*s*1.150-1,y*s*1.150]),c,{pl:'rizo',s:4,h:3}):'')
 +E(ex,ey,er,er*1.100,'#1d1614')+(o.iris?E(ex,ey,er*.8,er*.86,o.iris)+E(ex,ey,er*.42,er*.5,'#14100e'):'')+E(ex+er*.34,ey-er*.38,er*.36,er*.36,'#fff')+(o.ceja?sil([[ex-5,ey-4],[ex+1,ey-9],[ex+7,ey-4],[ex+4,ey-1.500]],o.ceja,{pl:2,s:0,h:0}):T(`M${f1(ex-er)} ${f1(ey-er*1.900)}Q${f1(ex)} ${f1(ey-er*2.500)} ${f1(ex+er*1.200)} ${f1(ey-er*1.900)}`,osc(cc,.55),1.300,' opacity=".5"'))
 +E(X1-.3,ny+md*.2,nr,nr*.82,cn)+E(X1-.5,ny+md*.2-nr*.3,nr*.45,nr*.24,'#fff',' opacity=".5"')+oreja(OR[ot],oc)+(o.mono?P(`M0 ${f1(-1.050*r)}l-8 -5v10zM0 ${f1(-1.050*r)}l8 -5v10z`,o.mono)+E(0,-1.050*r,2.300,2.300,osc(o.mono,.25)):'');
 return suelo((xr+xf)/2+5,B*.56)+(a.cola==='rosca'?'':tail)+lj+P(bd,c,bl?` stroke="${bl}" stroke-width=".8"`:'')+clip(bd,ap(o.bm)+luces(c,m,r))+mus+dedos(c,m)+fl+(a.cola==='rosca'?tail:'')+fal+pomp+gola+G(cabeza,`translate(${f1(hx)} ${f1(hy)})`);
}
const BL='#f7f2ea',N='#2b2624',F='#bd7135',d=(n,o)=>({m:{H:60,B:58,D:26,lg:4.2,nk:17,hr:9.5,mz:11,mh:5,tk:.25,...M3[n]},...o});
const fu=[['calzas',F,.3],['pechito',F]],fh=[['careta',F],['ceja',F]];
const DEF={
 Mestizo:{c:'#c08d55',oc:'#9c6b3a',pl:'medio',hm:[['lista','#f5e8d3']],morro:'#f5e8d3',bm:[['pecho','#f5e8d3'],['calzas','#f5e8d3',.17]],cz:['#f5e8d3',.17],lengua:1},
 Labrador:{c:'#e0b974',oc:'#c99b54',morro:'#f1d9a8',lengua:1},
 'Pastor alemán':{c:'#c98d4d',oc:'#4a3a31',cc:'#3a2e29',hm:[],morro:'#332a27',bm:[['manto','#332a27',.62]],ow:1.05},
 Caniche:{c:'#f4efe6',oc:'#e6ddd0',pompones:1,copete:1,caraLisa:1,ol:'rizo'},
 'Bulldog francés':{os:.92,c:'#5a5553',arrugas:1,hm:[['lista',BL]],morro:BL,bm:[['pecho',BL]],mz:2,r:.8,hy:1.25},
 'Golden retriever':{c:'#d59c4e',oc:'#b97f38',pl:'medio',flecos:1,cp:'largo',morro:'#e8c084',lengua:1,ol:'medio'},
 Beagle:{c:BL,cab:'#bd7a40',oc:'#a4622f',bm:[['manto','#bd7a40',.72],['manto','#332a27',.5]],hm:[['lista',BL]],morro:BL,cb:BL,cc:'#332a27'},
 'Border collie':{c:'#2f2e31',oc:'#262527',pl:'medio',bm:[['collar',BL],['calzas',BL,.3]],cz:[BL,.3],hm:[['lista',BL]],morro:BL,flecos:.8,gola:1,golaC:BL,cb:BL,cp:'largo',iris:'#8a5a28'},
 Yorkshire:{c:'#5f6470',cab:'#cf9450',oc:'#b87c3b',cc:'#5f6470',faldon:1,barba:'#d9a565',flequillo:'#cf9450',mono:'#d8415a',ol:'medio'},
 Husky:{c:'#666c76',oc:'#565b65',pl:'medio',bm:[['barriga',BL,.62],['pecho',BL]],cz:[BL,.7],hm:[['careta',BL],['ceja',BL]],cp:'largo',iris:'#62bdea'},
 Chihuahua:{c:'#cf995f',morro:'#f3e1c6',bm:[['pecho','#f3e1c6'],['calzas','#f3e1c6',.15]],os:.85},
 Dálmata:{c:'#faf8f4',oc:'#2d2a30',motas:1,hm:[['motas','#2d2a30']]},
 Galgo:{c:'#aaa49b',bm:[['pecho','#efe9e0'],['calzas','#efe9e0',.1]],cz:['#efe9e0',.1]},
 Mastín:{c:'#c79b62',oc:'#5a4132',morro:'#413128',arrugas:1},
 'Bodeguero andaluz':{c:BL,cab:'#2e2724',oc:'#241e1c',hm:[['careta',F],['lista',BL],['ceja',F]],morro:BL,cc:BL},
 'Cocker spaniel':{c:'#bb7234',oc:'#a05c26',pl:'medio',flecos:1.7,ol:3,morro:'#cb8a4c'},
 'Jack Russell':{c:BL,cab:'#bb7b42',oc:'#a36632',hm:[['lista',BL]],morro:BL,bm:[['mota','#bb7b42',.12,.2,11,8]]},
 Teckel:{c:'#7b4527',oc:'#5b2f17',hm:fh,bm:fu,cz:[F,.3],kB:116/1},
 Podenco:{c:'#c87840',hm:[['lista',BL]],morro:BL,bm:[['pecho',BL],['calzas',BL,.18]],cz:[BL,.18],iris:'#c0842c'},
 'Perro de agua':{c:'#69462f',oc:'#573826',pl:'rizo'},
 Bóxer:{c:'#bd7a40',oc:'#9c602f',hm:[],morro:'#33251e',bm:[['pecho',BL],['calzas',BL,.14]],cz:[BL,.14],arrugas:1,mz:3},
 Schnauzer:{c:'#74787d',oc:'#5d6166',pl:'medio',ceja:'#e6e7e6',barba:'#dfe0df',morro:'#cfd1d1',bm:[['calzas','#d3d5d4',.36],['pecho','#c5c8c8']],cz:['#d3d5d4',.36],flecos:.6},
 Carlino:{c:'#dfbe8e',oc:'#33292a',morro:'#33292a',arrugas:1,mz:3},
 'Shih tzu':{c:'#f8f3ea',oc:'#9a6a3e',cab:'#f8f3ea',hm:[['parche','#b07d4a']],faldon:1,faldonM:[['mota','#b07d4a',.3,.2,13,9]],barba:'#fffaf1',mono:'#4a9fd6',ol:3,mz:1},
 'Bichón maltés':{c:'#fbf9f4',oc:'#ece5d9',faldon:1,barba:'#fffdf8',flequillo:'#fffdf8',mono:'#e2638f',ol:3},
 Pomerania:{c:'#dd9148',pl:'lana',gola:1.25,golaC:'#e8a862',morro:'#efc48c',cp:'largo',cg:1.2,lengua:1},
 Papillón:{c:BL,cab:'#b0652f',oc:'#9c531f',hm:[['lista',BL]],morro:BL,pl:'medio',bm:[['mota','#b0652f',.3,.15,13,8]],cp:'largo',ol:3,gola:.8},
 Corgi:{c:'#d58c47',bm:[['collar',BL],['calzas',BL,.42],['barriga',BL,.86]],cz:[BL,.42],hm:[['careta',BL],['lista',BL]],lengua:1,pl:'medio'},
 'Shiba inu':{c:'#d48440',mz:-3.5,bm:[['pecho','#f8eddd'],['barriga','#f8eddd',.84],['calzas','#f8eddd',.18]],cz:['#f8eddd',.18],hm:[['careta','#f8eddd'],['ceja','#f8eddd']],cg:1.1,cp:'medio'},
 Akita:{c:'#b45d34',mz:-3,pl:'medio',bm:[['pecho','#f9f0e5'],['barriga','#f9f0e5',.82],['calzas','#f9f0e5',.2]],cz:['#f9f0e5',.2],hm:[['careta','#f9f0e5'],['ceja','#f9f0e5']],cp:'medio',cg:1.1},
 Samoyedo:{c:'#fbf9f5',oc:'#efe9df',pl:'lana',gola:1.2,cp:'largo',lengua:1},
 'Chow chow':{c:'#b56632',pl:'lana',gola:1.4,golaC:'#c17440',cp:'largo',arrugas:1,oc:'#a05627'},
 'Pastor australiano':{c:'#8792a0',oc:'#454a53',pl:'medio',bm:[['mota','#3a3e46',.25,.25,9,6],['mota','#3a3e46',.55,.5,7,5],['mota','#3a3e46',.7,.12,8,5],['mota','#3a3e46',.4,.75,5,4],['mota','#3a3e46',.08,.6,6,6],['collar',BL],['calzas','#b36c37',.36],['calzas',BL,.15]],cz:['#b36c37',.36],hm:[['careta','#b36c37'],['lista',BL]],morro:BL,gola:.9,golaC:BL,flecos:.7,iris:'#62bdea'},
 'Pastor belga':{c:'#b0793f',oc:'#2b2320',morro:'#2b2320',hm:[['mascara','#2b2320']],cb:'#2b2320',pl:'medio'},
 'Setter irlandés':{c:'#94431f',oc:'#7f3412',flecos:1.4,cp:'largo',ol:3,cg:.8},
 'Basset hound':{c:BL,cab:'#ba7a42',oc:'#a06030',hm:[['lista',BL]],morro:BL,bm:[['manto','#ba7a42',.74],['manto','#362c29',.5],['collar',BL]],arrugas:1,kB:104,os:.62},
 'Bull terrier':{c:'#faf7f1',oc:'#efe8dd',oi:'#e7b0a6'},
 'Pit bull':{c:'#808a95',oc:'#6c7580',bm:[['pecho',BL],['calzas',BL,.13]],cz:[BL,.13],hm:[['lista',BL]]},
 Rottweiler:{c:N,oc:'#211d1c',bm:fu,cz:[F,.3],hm:fh},
 Dóberman:{c:'#33261f',oc:'#281d1a',oi:'#8a5f54',bm:fu,cz:[F,.3],hm:fh},
 'Bulldog inglés':{md:.8,r:.74,os:.9,hy:1.2,c:'#cb9b61',oc:'#b5854c',hm:[['lista','#fbf5eb']],morro:'#fbf5eb',bm:[['pecho','#fbf5eb'],['barriga','#fbf5eb',.72]],cz:['#fbf5eb',.5],arrugas:1,mz:3},
 'Boyero de Berna':{c:N,oc:'#211d1c',pl:'medio',bm:[['calzas',F,.42],['calzas',BL,.14],['pecho',BL]],cz:[F,.42],hm:[['careta',F],['ceja',F],['lista',BL]],morro:BL,cp:'largo',flecos:.8,cb:BL},
 'San Bernardo':{c:'#f9f5ed',cab:'#97572e',oc:'#66392a',pl:'medio',bm:[['manto','#ad6a37',.7],['collar','#f9f5ed']],hm:[['lista','#f9f5ed']],morro:'#f9f5ed',cp:'largo',cb:'#ad6a37'},
 Terranova:{c:'#2f292a',oc:'#252021',pl:'largo',flecos:1,gola:.9,golaC:'#2f292a',cp:'largo'},
 'Gran danés':{c:'#8a95a2',r:1.14,oc:'#727d8b',bm:[['pechito','#dfe4e7']]},
};
export const PERROS=Object.fromEntries(Object.entries(DEF).map(([n,o])=>[n,d(n,o)]));
PERROS.Dálmata.bm=[...Array(26)].map((_,i)=>['mota','#2d2a30',((i*.7549)%1)*1.05-.02,((i*.5698+.12)%1)*(i%5?1:1.8),1.500+(i%3)*.5,1.300+(i%2)*.6]);
PERROS['Bulldog inglés'].m={...PERROS['Bulldog inglés'].m,D:25,B:50,lg:5.6,tk:.12};
PERROS['Bulldog inglés'].bm=[['pecho','#fbf5eb'],['calzas','#fbf5eb',.22]];PERROS['Bulldog inglés'].cz=['#fbf5eb',.22];
PERROS['Bulldog francés'].m={...PERROS['Bulldog francés'].m,D:23,tk:.15};
