#version 300 es
precision highp float;
out vec4 sal;uniform vec2 res,org;uniform int AA,modo;uniform vec4 cam;uniform float ancho,az;uniform vec3 J[18];uniform float mujer,manga,pernera,media_,guante,casco,desc,util,agua,cota;uniform vec3 U1,U2;
mat2 R(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float cap(vec3 p,vec3 a,vec3 b,float r1,float r2){vec3 ba=b-a;float l2=dot(ba,ba),rr=r1-r2,a2=l2-rr*rr,il=1./l2;vec3 pa=p-a;float y=dot(pa,ba),z=y-l2;vec3 q=pa*l2-ba*y;float x2=dot(q,q),y2=y*y*l2,z2=z*z*l2,k=sign(rr)*rr*rr*x2;if(sign(z)*a2*z2>k)return sqrt(x2+z2)*il-r2;if(sign(y)*a2*y2<k)return sqrt(x2+y2)*il-r1;return(sqrt(x2*a2*il)+y*rr)*il-r1;}
float eli(vec3 p,vec3 r){float a=length(p/r),b=length(p/(r*r));return a*(a-1.)/b;}
float caja(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float h1(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}
float ru(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}
vec2 U(vec2 a,vec2 b){return a.x<b.x?a:b;}
// 1 piel 2 camiseta 3 pantalon 4 pelo 5 zapatilla 6 media 7 guante 8 casco 9 util oscuro 10 util claro 11 pelota 12 metal 13 rueda
float seg(vec3 p,vec3 a,vec3 b){vec3 pa=p-a,ba=b-a;return clamp(dot(pa,ba)/dot(ba,ba),0.,1.);}
float toro(vec3 p,vec3 c,vec3 n,float R0,float r){vec3 q=p-c;float h=dot(q,n);return length(vec2(length(q-n*h)-R0,h))-r;}
mat3 cab(){vec3 y=normalize(J[3]-J[2]),z=normalize(J[16]);vec3 x=normalize(cross(y,z));z=cross(x,y);return mat3(x,y,z);}
vec2 mapa(vec3 p){vec2 d=vec2(1e3,0);float f=mujer;
 vec3 eje=normalize(J[1]-J[0]),lad=normalize(J[7]-J[4]),fr=cross(lad,eje);
 // tronco
 {vec3 q=p-J[1];vec3 l=vec3(dot(q,lad),dot(q,eje),dot(q,fr));vec3 q0=p-J[0];vec3 l0=vec3(dot(q0,lad),dot(q0,eje),dot(q0,fr));
  float an=mix(.158,.138,f),ci=mix(.128,.108,f),ca=mix(.142,.15,f);
  float t=eli(l-vec3(0,.02,0),vec3(an,.2,.112));t=smin(t,eli(l0-vec3(0,.12,0),vec3(ci,.19,.098)),.09);
  if(f>.5)t=smin(t,eli(vec3(abs(l.x)-.065,l.y+.0,l.z-.075),vec3(.062)),.04);
  t=smin(t,cap(p,mix(J[1],J[4],.35)+eje*.1,J[4],.062,.058),.06);t=smin(t,cap(p,mix(J[1],J[7],.35)+eje*.1,J[7],.062,.058),.06);
  float pl=.004*sin(l0.y*52.+l0.x*24.+3.*ru(p*9.))*smoothstep(.34,.0,abs(l0.y-.1))+.007*(ru(p*vec3(13,21,13))-.5);
  float cam1=t+pl;d=U(d,vec2(cam1*.85,manga<-.5?1.:2.));
  float pa=eli(l0-vec3(0,-.03,0),vec3(ca,.125,.115));d=U(d,vec2(pa*.9,3));
  d=U(d,vec2(cap(p,J[2]-eje*.06,mix(J[2],J[3],.6),mix(.056,.046,f),mix(.05,.041,f)),1));}
 // brazos
 for(int i=0;i<2;i++){vec3 h=J[4+3*i],c=J[5+3*i],m=J[6+3*i];float g=mix(1.,.82,f);
  float b=cap(p,h,mix(h,c,.45),.052*g,.053*g);b=smin(b,cap(p,mix(h,c,.45),c,.053*g,.038*g),.03);b=smin(b,cap(p,c,mix(c,m,.35),.038*g,.043*g),.025);b=smin(b,cap(p,mix(c,m,.35),m,.043*g,.026*g),.025);
  d=U(d,vec2(b,manga>1.5?2.:1.));
  if(manga>.5&&manga<1.5)d=U(d,vec2((cap(p,h,mix(h,c,.62),.064*g,.066*g)+.006*(ru(p*19.)-.5))*.9,2));
  if(manga>1.5)d=U(d,vec2((cap(p,h,c,.062*g,.05*g)+.005*(ru(p*21.)-.5))*.9,2));
  vec3 mm=m+normalize(m-c)*.045;
  if(guante>1.5){float q=smin(eli(p-mm-normalize(m-c)*.03,vec3(.075,.078,.082)),cap(p,m-normalize(m-c)*.05,mm,.047,.05),.03);d=U(d,vec2(q,7));}
  else d=U(d,vec2(smin(cap(p,m,mm,.03,.036),cap(p,mm,mm+normalize(m-c)*.035,.034,.022),.02),guante>.5?7.:1.));}
 // piernas
 for(int i=0;i<2;i++){vec3 h=J[10+3*i],r=J[11+3*i],t=J[12+3*i],pu=t+J[17]*(i==0?1.:1.);float g=mix(1.,.97,f);vec3 nn=normalize(t-r);
  vec3 at=normalize(cross(cross(nn,vec3(J[17].x,0.,J[17].z)+1e-3),nn));
  float l=cap(p,h,mix(h,r,.5),.088*g,.078*g);l=smin(l,cap(p,mix(h,r,.5),r,.078*g,.052*g),.04);
  float e=cap(p,r,mix(r,t,.33)-at*.016,.051*g,.056*g);e=smin(e,cap(p,mix(r,t,.33)-at*.016,t,.056*g,.032*g),.03);l=smin(l,e,.025);
  d=U(d,vec2(l,pernera>1.5?3.:1.));
  if(pernera>.5&&pernera<1.5)d=U(d,vec2((cap(p,h,mix(h,r,.62),.103*g,.094*g)+.007*(ru(p*15.)-.5))*.88,3));
  if(pernera>1.5)d=U(d,vec2((smin(cap(p,h,r,.096*g,.062*g),cap(p,r,t,.062*g,.045*g),.03)+.006*(ru(p*17.)-.5))*.88,3));
  if(media_>.5)d=U(d,vec2(cap(p,mix(r,t,media_>1.5?.18:.72)-at*.014,t,media_>1.5?.06*g:.041*g,.037*g),6));
  vec3 dd=normalize(vec3(J[17].x,0,J[17].z)-nn*dot(nn,vec3(J[17].x,0,J[17].z))*.0);if(nn.y>-.45)dd=normalize(mix(at,dd,.25));
  float s=smin(cap(p,t-vec3(0,.0,0)+nn*.03-dd*.03,t+nn*.045+dd*.04,.041,.043),cap(p,t+nn*.045+dd*.04,t+nn*.06+dd*.15,.043,.031),.02);
  d=U(d,vec2(s,desc>.5?1.:5.));}
 // cabeza
 {mat3 M=cab();vec3 q=(p-J[3])*M;float h=eli(q-vec3(0,.02,-.006),vec3(.077,.102,.096));h=smin(h,eli(q-vec3(0,-.055,.03),vec3(.05,.052,.055)),.045);h=smin(h,eli(q-vec3(0,-.012,.095),vec3(.013,.022,.02)),.02);h=min(h,eli(vec3(abs(q.x)-.079,q.y+.005,q.z+.005),vec3(.012,.027,.018)));d=U(d,vec2(h,1));
  if(casco<.5){float k=eli(q-vec3(0,.033,-.012),vec3(.086,.105,.103))+.004*(ru(q*vec3(70,20,70))-.5);float cor=max(q.z-.045+.35*max(0.,.05-q.y),-(q.y+.045+.3*q.z+.02*0.));cor=max(q.z*.9-.055+max(0.,.07-q.y)*.9,-q.y-.05);k=max(k,cor);
   if(f>.5){k=smin(k,eli(q-vec3(0,.055,-.118),vec3(.03,.03,.03)),.02);k=min(k,smin(cap(q,vec3(0,.05,-.13),vec3(.0,-.03,-.165),.026,.03),cap(q,vec3(0,-.03,-.165),vec3(.0,-.14,-.14),.03,.009),.02));}d=U(d,vec2(k*.9,4));}
  else if(casco<1.5){float k=eli(q-vec3(0,.045,-.005),vec3(.1,.105,.118));k=max(k,-q.y-.03);k=min(k,max(eli(q-vec3(0,.045,.12),vec3(.075,.014,.08)),-q.z+.05));if(f>.5)k=min(k,cap(q,vec3(0,-.03,-.09),vec3(0,-.16,-.11),.03,.01));d=U(d,vec2(k*.9,8));}
  else if(casco<2.5){float k=eli(q-vec3(0,.05,-.02),vec3(.09,.092,.135));k=max(k,-q.y+.0);k=max(k,-(abs(abs(q.x)-.034)-.008+ -.0*q.z)*1.+0.-step(q.y,.1)*.03);d=U(d,vec2(k*.85,8));if(f>.5)d=U(d,vec2(cap(q,vec3(0,-.03,-.09),vec3(0,-.16,-.1),.028,.01),4));}
  else if(casco<3.5){float k=eli(q-vec3(0,.035,-.008),vec3(.1,.115,.115));k=max(k,-q.y-.06);d=U(d,vec2(k*.9,8));d=U(d,vec2(max(eli(q-vec3(0,.012,.03),vec3(.092,.036,.095)),-q.z),9));if(f>.5)d=U(d,vec2(cap(q,vec3(0,-.03,-.1),vec3(0,-.16,-.13),.028,.01),4));}
  else{float k=eli(q-vec3(0,.035,-.008),vec3(.084,.1,.102));k=max(k,-q.y-.01-.2*q.z);d=U(d,vec2(k*.9,8));}
 }
 // utiles: U1,U2
 if(util>.5&&util<1.5)d=U(d,vec2(length(p-U1)-U2.x,11));
 if(util>1.5&&util<2.5){vec3 m=J[9]+normalize(J[9]-J[8])*.05,di=normalize(U1),n=normalize(U2);d=U(d,vec2(cap(p,m-di*.09,m+di*.12,.018,.016),9));d=U(d,vec2(cap(p,m+di*.12,m+di*.3,.012,.012),10));vec3 c=m+di*.45;vec3 q=p-c;float h=dot(q,n);vec3 l=q-n*h;float a=dot(l,di),b=length(l-di*a);float o=length(vec2(a/1.25,b))-.125;d=U(d,vec2(length(vec2(o,h))-.0125,10));
   vec3 s=cross(n,di);float bb=dot(l,s);float cu=max(max(o,abs(h)-.002),min(abs(mod(a+.012,.024)-.012),abs(mod(bb+.012,.024)-.012))-.0016);d=U(d,vec2(cu*.7,12));}
 if(util>2.5&&util<3.5){vec3 m=J[9]+normalize(J[9]-J[8])*.05,di=normalize(U1);d=U(d,vec2(smin(cap(p,m-di*.14,m+di*.25,.015,.017),cap(p,m+di*.25,m+di*.72,.02,.036),.04),10));d=U(d,vec2(length(p-m+di*.15)-.024,10));}
 if(util>3.5&&util<4.5){vec3 m=J[9]+normalize(J[9]-J[8])*.05,di=normalize(U1);d=U(d,vec2(cap(p,m-di*.12,m+di*.12,.015,.013),9));d=U(d,vec2(cap(p,m+di*.1,m+di*.88,.007,.006),12));vec3 e=m+di*.9;d=U(d,vec2(cap(p,e,e+normalize(U2)*.09,.018,.024),12));}
 if(util>4.5&&util<5.5){// esquis y bastones
   for(int i=0;i<2;i++){vec3 t=J[12+3*i]+vec3(0,-.075,0);vec3 q=p-t;float c=caja(q-vec3(0,.0,.1),vec3(.045,.009,.85),.006);float pn=cap(p,t+vec3(0,0,.92),t+vec3(0,.12,1.08),.02,.012);d=U(d,vec2(min(c,pn),10));d=U(d,vec2(cap(p,J[12+3*i]+vec3(0,.12,-.01),J[12+3*i]+vec3(0,-.03,.03),.062,.066),5));
   vec3 m=J[6+3*i]+normalize(J[6+3*i]-J[5+3*i])*.045;d=U(d,vec2(cap(p,m+vec3(0,.05,.05),m+vec3(U1.x*(i==0?-1.:1.),U1.y,U1.z),.01,.007),12));}}
 if(util>5.5&&util<6.5){// bici: rueda trasera en z=0, delantera en z=1
   float r0=.34;vec3 a=vec3(0,r0,0),b=vec3(0,r0,1.);for(int i=0;i<2;i++){vec3 c=i==0?a:b;d=U(d,vec2(toro(p,c,vec3(1,0,0),r0-.014,.014),13));vec3 q=p-c;float rr=length(q.yz);d=U(d,vec2(max(abs(rr-r0+.045)-.018,abs(q.x)-.011),9));float an=atan(q.y,q.z);float s=abs(mod(an,.628)-.314)*rr;d=U(d,vec2(max(max(s-.0022,rr-r0+.04),abs(q.x)-.006),12));d=U(d,vec2(max(rr-.03,abs(q.x)-.035),9));}
   vec3 pc=vec3(0,.28,.42),si=vec3(0,.92,.26),tu=vec3(0,.86,.84),tb=vec3(0,.74,.88);
   float c=cap(p,pc,si,.02,.016);c=min(c,cap(p,si-vec3(0,.12,-.03),tu,.017,.019));c=min(c,cap(p,pc,tb,.024,.024));c=min(c,cap(p,tu,tb,.022,.022));vec3 m=vec3(abs(p.x),p.yz);c=min(c,cap(m,vec3(.03,.28,.42),vec3(.05,.34,0),.011,.009));c=min(c,cap(m,vec3(.02,.72,.25),vec3(.05,.34,0),.009,.008));c=min(c,cap(m,vec3(.03,.72,.89),vec3(.05,.34,1.),.014,.011));d=U(d,vec2(c,10));
   d=U(d,vec2(eli(p-vec3(0,.97,.22),vec3(.065,.025,.14)),9));d=U(d,vec2(cap(m,vec3(0,.9,.9),vec3(.2,.9,.92),.013,.013),9));d=U(d,vec2(cap(m,vec3(.2,.9,.92),vec3(.2,.88,1.02),.014,.014),9));d=U(d,vec2(cap(m,vec3(.2,.88,1.02),vec3(.2,.77,.98),.014,.013),9));
   d=U(d,vec2(toro(p,vec3(.06,.28,.42),vec3(1,0,0),.085,.006),12));for(int i=0;i<2;i++){vec3 t=J[12+3*i]+vec3(0,-.075,.06);float x=i==0?-.085:.085;d=U(d,vec2(cap(p,vec3(x,.28,.42),vec3(x,t.yz),.012,.01),12));d=U(d,vec2(caja(p-vec3(t.x,t.yz),vec3(.045,.01,.03),.006),9));}}
 if(agua>.5)d.x=max(d.x,-(p.y-cota));
 return d;}
vec3 nor(vec3 p){vec2 e=vec2(.0009,-.0009);return normalize(e.xyy*mapa(p+e.xyy).x+e.yyx*mapa(p+e.yyx).x+e.yxy*mapa(p+e.yxy).x+e.xxx*mapa(p+e.xxx).x);}
float som(vec3 o,vec3 l){float r=1.,t=.02;for(int i=0;i<38;i++){float h=mapa(o+l*t).x;r=min(r,9.*h/t);t+=clamp(h,.015,.12);if(r<.002||t>3.)break;}r=clamp(r,0.,1.);return r*r*(3.-2.*r);}
float oc(vec3 p,vec3 n){float o=0.,s=1.;for(int i=0;i<5;i++){float h=.01+.055*float(i);o+=(h-mapa(p+n*h).x)*s;s*=.8;}return clamp(1.-1.9*o,0.,1.);}
vec3 cielo(vec3 d){vec3 c=mix(vec3(.80,.88,.93),vec3(.24,.46,.74),pow(max(d.y,0.),.55));if(d.y<0.)c=mix(vec3(.33,.34,.36),vec3(.16,.17,.18),clamp(-d.y*2.,0.,1.));return c;}
vec4 tira(vec2 uv){float ca=cos(az),sa=sin(az);vec3 ta=vec3(cam.z,cam.w,0.),ro=vec3(-sa*cam.x,cam.y,-ca*cam.x);ro.x+=cam.z;if(util>5.5&&util<6.5){ta.z=.45;ro.z+=.45;}vec3 f=normalize(ta-ro),r=normalize(cross(vec3(0,1,0),f)),u=cross(f,r);vec3 rd=normalize(f*(2./ancho)*cam.x*.5+r*uv.x*.5+u*uv.y*.5);
 vec3 L=normalize(r*-.55+vec3(0,.95,0)-f*.5);float t=cam.x-1.9;vec2 h;bool ok=false;for(int i=0;i<170;i++){h=mapa(ro+rd*t);if(h.x<.0006*t){ok=true;break;}t+=h.x*.8;if(t>cam.x+2.6)break;}
 float tg=(cota-ro.y)/rd.y;if(tg>0.&&ok&&tg<t-.004)ok=false;
 if(!ok){if(modo==0&&rd.y<0.&&tg<cam.x+3.&&agua<.5){vec3 g=ro+rd*tg;float s=som(g+vec3(0,.004,0),L),o=oc(g,vec3(0,1,0));float a=(1.-(.42+.58*s)*mix(.35,1.,o))*smoothstep(1.,.75,abs(uv.x))*.9;return vec4(vec3(.02,.03,.045)*a,a);}return modo==0?vec4(0):vec4(0,0,0,1);}
 int m=int(h.y+.5);vec3 p=ro+rd*t;
 vec3 eje=normalize(J[1]-J[0]),lad=normalize(J[7]-J[4]);vec3 q0=p-J[0];float lx=dot(q0,lad),ly=dot(q0,eje);
 bool ray=m==2&&(abs(abs(lx)-.125)<.012&&ly<.42);if(m==2&&manga>.5)for(int i=0;i<2;i++){float s=seg(p,J[4+3*i],J[5+3*i]);if(manga<1.5&&s>.52&&length(p-J[4+3*i])>.12)ray=true;}
 if(m==2&&abs(ly-.30)<.05&&manga>1.5)ray=true;if(m==10&&util>4.5)ray=true;
 bool pr=false;if(m==3)for(int i=0;i<2;i++){vec3 pj=normalize(J[11+3*i]-J[10+3*i]);vec3 q=p-J[10+3*i];vec3 l=q-pj*dot(q,pj);if(dot(normalize(l+1e-5),lad)*(i==0?-1.:1.)>.96&&dot(q,pj)>.02)pr=true;}
 if(modo==1){vec3 k=vec3(0);if(m==1)k=vec3(0,0,1);if(m==2)k=ray?vec3(0,1,0):vec3(1,0,0);if(m==3)k=pr?vec3(1,0,0):vec3(0,1,0);if(m==6)k=vec3(1,0,0);if(m==7&&guante>1.5)k=vec3(1,0,0);if(m==8)k=vec3(1,0,0);if(m==10&&util>4.5)k=vec3(1,0,0);return vec4(k,1);}
 if(modo==2)return vec4(vec3(m==4?1.:0.),1);
 vec3 n=nor(p);vec3 al=vec3(.72);float es=.75,cl=0.,me=0.;
 if(m==1){al=vec3(.74);es=.52;vec3 q=(p-J[3])*cab();if(q.z>.04&&length(q)<.16){float x=abs(q.x);float ojo=length(vec2((x-.031)/.0145,(q.y-.004)/.0095));al=mix(al,vec3(1.25),smoothstep(1.,.8,ojo));al=mix(al,vec3(.04),smoothstep(1.,.75,length(vec2((x-.031)/.0075,(q.y-.004)/.0092))));al=mix(al,vec3(.1),smoothstep(1.,.7,length(vec2((x-.032)/.022,(q.y-.0245-.1*(x-.03))/.0052))));al=mix(al,vec3(.5,.24,.22),smoothstep(1.,.6,length(vec2(x/.026,(q.y+.056+x*x*-6.)/.006))));}}if(m==2||m==3){al=vec3(.74);es=.85;n=normalize(n+.09*(vec3(ru(p*240.),ru(p*240.+9.),ru(p*240.+21.))-.5));}
 if(m==4){al=vec3(.62);es=.45;n=normalize(n+.3*(vec3(ru(p*vec3(190,30,190)),0.,ru(p*vec3(190,30,190)+9.))-.4));}
 if(m==5){al=vec3(.09);es=.4;cl=.12;float y=p.y;al=mix(al,vec3(.85),step(.6,fract(dot(p,vec3(20.,12.,20.))))*.0);}
 if(m==6){al=vec3(.7);es=.9;}if(m==7){al=guante>1.5?vec3(.7):vec3(.05);es=.3;cl=guante>1.5?.3:0.;}if(m==8){al=vec3(.7);es=.25;cl=.8;}
 if(m==9){al=vec3(.025);es=.4;cl=.2;}if(m==10){al=util>4.5?vec3(.7):util>2.5?vec3(.62,.42,.22):vec3(.12);es=.3;cl=.5;}if(m==11){al=U2.y<.5?vec3(.85):U2.y<1.5?vec3(.75,.27,.07):U2.y<2.5?vec3(.42,.2,.09):U2.y<3.5?vec3(.72,.8,.1):vec3(.8);es=.5;vec3 b=(p-U1)/U2.x;if(U2.y<.5){float c=max(max(abs(sin(b.x*4.2+1.)*sin(b.y*4.2)*sin(b.z*4.2+.6)),0.),0.);al=mix(al,vec3(.03),smoothstep(.62,.7,c));}else if(U2.y<1.5){float s=min(min(abs(b.x),abs(b.y)),abs(length(b.xz-vec2(.0,.9))-.75));al=mix(vec3(.03),al,smoothstep(.02,.05,s));}else if(U2.y>4.5){float s=sin(b.x*5.+sin(b.y*3.)*1.5+b.z*2.);al=mix(vec3(.8,.62,.06),vec3(.05,.13,.42),smoothstep(-.1,.1,s));}}
 if(m==12){al=vec3(.6);es=.25;me=1.;}if(m==13){al=vec3(.03);es=.6;}
 vec3 V=-rd,H=normalize(L+V);float nl=max(dot(n,L),0.),s=nl>0.?som(p+n*.004,L):0.,o=oc(p,n);float fr=pow(1.-max(dot(n,V),0.),5.);
 float env=m==1?max(0.,(dot(n,L)+.25)/1.25):nl;vec3 c=al*(1.-me)*(mix(nl,env,.5)*s*vec3(2.0,1.9,1.74)+o*mix(vec3(.26,.27,.27),vec3(.62,.72,.86),.5+.5*n.y));
 float sp=pow(max(dot(n,H),0.),mix(14.,220.,1.-es));vec3 F=mix(vec3(.04),al,me);c+=F*4.*sp*s*nl*(1.-es)*3.;
 vec3 en=cielo(reflect(rd,n));c+=en*mix(F,vec3(1),fr*(1.-es))*o*.5;if(cl>0.){float f2=.045+.955*fr;c=c*(1.-f2*cl)+en*f2*cl*o+pow(max(dot(n,H),0.),500.)*s*cl*5.;}
 c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);return vec4(pow(clamp(c,0.,1.),vec3(1./2.2)),1.);}
void main(){vec4 a=vec4(0);for(int i=0;i<AA;i++)for(int j=0;j<AA;j++){vec2 q=gl_FragCoord.xy+org+(vec2(i,j)+.5)/float(AA)-.5;a+=tira((2.*q-res)/res.y);}sal=a/float(AA*AA);}
