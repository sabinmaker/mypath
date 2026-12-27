#version 300 es
precision highp float;
out vec4 sal;uniform vec2 res,org;uniform float lean,az,cuelga;uniform vec3 K1,K2,K3;uniform sampler2D tx;uniform int AA;uniform vec4 cam;uniform float ancho,gravilla;
mat2 R(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float cap(vec3 p,vec3 a,vec3 b,float r1,float r2){vec3 ba=b-a;float l2=dot(ba,ba),rr=r1-r2,a2=l2-rr*rr,il=1./l2;vec3 pa=p-a;float y=dot(pa,ba),z=y-l2;vec3 q=pa*l2-ba*y;float x2=dot(q,q),y2=y*y*l2,z2=z*z*l2,k=sign(rr)*rr*rr*x2;if(sign(z)*a2*z2>k)return sqrt(x2+z2)*il-r2;if(sign(y)*a2*y2<k)return sqrt(x2+y2)*il-r1;return(sqrt(x2*a2*il)+y*rr)*il-r1;}
float eli(vec3 p,vec3 r){float a=length(p/r),b=length(p/(r*r));return a*(a-1.)/b;}
float caja(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float h1(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}
float ru(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}
vec2 U(vec2 a,vec2 b){return a.x<b.x?a:b;}
// 1 goma 2 llanta 3 metal 4 pintura 5 negro mate 6 cristal 7 cuero 8 casco 9 guante/bota 10 piloto rojo 11 escape dentro 12 deslizadera 13 disco
vec3 aMoto(vec3 p){p.xy=R(-lean)*p.xy;return p;}
const vec3 PEL=vec3(.13,.95,.16),CIN=vec3(.17,1.05,.36),PEC=vec3(.23,1.17,.62);
vec3 aCasco(vec3 p){vec3 q=p-vec3(.31,1.385,.88);q.xy=R(lean*.55)*q.xy;q.yz=R(-.12)*q.yz;return q;}
vec2 mapa(vec3 w){vec3 p=aMoto(w);vec2 d=vec2(1e3,0);
 // rueda trasera
 vec3 q=p-vec3(0,.325,0);float rr=length(q.yz);vec2 t=vec2(rr-.222,q.x);float g=length(t*vec2(1.,.98))-.1;d=U(d,vec2(g,1));
 {float an=atan(q.y,q.z);float s=abs(mod(an+.31,1.2566)-.6283)*rr;float ll=max(max(abs(q.x)-.016,s-.018),rr-.2);ll=min(ll,max(abs(rr-.195)-.018,abs(q.x)-.075));d=U(d,vec2(ll,2));d=U(d,vec2(max(rr-.045,abs(q.x)-.13)-.004,3));}
 d=U(d,vec2(max(rr-.11,abs(q.x+.085)-.004),13));d=U(d,vec2(max(abs(rr-.085)-.02,abs(q.x-.095)-.006),3));
 // delantera
 q=p-vec3(0,.315,1.43);rr=length(q.yz);d=U(d,vec2(length(vec2(rr-.245,q.x))-.068,1));d=U(d,vec2(max(abs(rr-.15)-.045,abs(abs(q.x)-.085)-.004),13));
 vec3 m=vec3(abs(p.x),p.yz);
 // basculante, horquilla, estriberas, manillar
 d=U(d,vec2(smin(cap(m,vec3(.135,.325,0),vec3(.115,.40,.28),.03,.042),cap(m,vec3(.115,.40,.28),vec3(.07,.46,.55),.042,.055),.03),3));
 d=U(d,vec2(cap(m,vec3(.105,.315,1.43),vec3(.09,.92,1.18),.028,.03),3));d=U(d,vec2(cap(m,vec3(.1,.47,.27),vec3(.24,.47,.25),.013,.011),3));
 d=U(d,vec2(cap(m,vec3(.1,1.,1.08),vec3(.36,.94,.95),.014,.014),3));d=U(d,vec2(cap(m,vec3(.27,.962,.995),vec3(.39,.933,.935),.021,.021),5));d=U(d,vec2(cap(m,vec3(.3,.965,1.05),vec3(.44,.93,.98),.007,.006),3));
 // guardabarros, motor
 {vec3 z=p-vec3(0,.325,0);float r2=length(z.yz);float gb=max(max(abs(r2-.355)-.007,abs(z.x)-.085),max(-z.y*1.+.12,-z.z*.9-.12));d=U(d,vec2(gb,5));}
 d=U(d,vec2(caja(p-vec3(0,.5,.72),vec3(.16,.2,.27),.06),5));
 // colín
 {vec3 z=p-vec3(0,.93,.02);z.yz=R(.2)*z.yz;float an=mix(.05,.15,smoothstep(-.25,.35,z.z));float c=caja(z,vec3(an,.05+.02*smoothstep(-.2,.2,z.z),.3),.035);c=smin(c,eli(z-vec3(0,.055,.0),vec3(.09,.05,.2)),.05);d=U(d,vec2(c*.8,4));d=U(d,vec2(caja(z-vec3(0,-.012,-.29),vec3(.034,.016,.022),.008),10));}
 // escapes
 {float e=cap(p,vec3(.155,.66,-.06),vec3(.13,.56,.42),.05,.04);float in1=cap(p,vec3(.162,.69,-.2),vec3(.15,.64,.05),.036,.036);d=U(d,vec2(max(e,-in1),3));d=U(d,vec2(cap(p,vec3(.15,.64,.06),vec3(.14,.6,.2),.037,.03),11));}
 // carenado y depósito
 {vec3 z=p-vec3(0,.66,.98);float c=eli(z,vec3(.265,.4,.52));c=smin(c,eli(p-vec3(0,.98,1.17),vec3(.2,.2,.34)),.12);c=max(c,-(p.z-.60+.22*(p.y-.6)));c=max(c,-(length((p-vec3(0,.3,1.45)).yz)-.36));
  float sur=abs(abs(p.x)-.0)-.0;c=max(c,-caja(vec3(abs(p.x)-.27,p.y-.66,p.z-.82),vec3(.03,.09,.1),.03));d=U(d,vec2(c*.8,4));
  d=U(d,vec2(eli(p-vec3(0,.97,.7),vec3(.15,.13,.28))*.85,4));d=U(d,vec2(eli(p-vec3(0,1.13,1.2),vec3(.155,.16,.3))*.85,6));
  vec3 al=vec3(m.x-.3,m.y-.8,m.z-1.35);al.xy=R(.3)*al.xy;d=U(d,vec2(caja(al,vec3(.09,.008,.07),.006),5));}
 // ---- piloto
 float c=cap(p,PEL,CIN,.165,.135);c=smin(c,eli(p-PEL-vec3(-.07,-.01,.0),vec3(.108,.118,.135)),.05);c=smin(c,eli(p-PEL-vec3(.08,-.02,.0),vec3(.108,.118,.135)),.05);
 vec3 a1=vec3(.045,1.205,.70),a2=vec3(.42,1.15,.68);
 c=smin(c,cap(p,CIN,PEC,.135,.165),.07);c=smin(c,cap(p,a1,a2,.09,.09),.12);c=smin(c,eli(p-vec3(.235,1.2,.6),vec3(.2,.13,.2)),.06);
 c=smin(c,cap(p,vec3(.235,1.315,.52),vec3(.265,1.36,.72),.035,.062),.07);
 // piernas
 vec3 h2=PEL+vec3(.1,-.04,.04),r2=vec3(.60,.735,.43),f2=vec3(.25,.525,.16);
 float l=smin(cap(p,h2,mix(h2,r2,.5)+vec3(.0,.02,0),.118,.105),cap(p,mix(h2,r2,.5)+vec3(0,.02,0),r2,.105,.07),.05);l=smin(l,cap(p,r2,mix(r2,f2,.42)+vec3(.02,-.03,-.02),.066,.066),.03);l=smin(l,cap(p,mix(r2,f2,.42)+vec3(.02,-.03,-.02),f2,.066,.048),.03);
 vec3 h3=PEL+vec3(-.1,-.03,.06),r3=vec3(-.225,.875,.58),f3=vec3(-.215,.53,.17);
 l=min(l,smin(cap(p,h3,r3,.115,.074),smin(cap(p,r3,mix(r3,f3,.4)+vec3(-.02,0,-.03),.07,.068),cap(p,mix(r3,f3,.4)+vec3(-.02,0,-.03),f3,.068,.05),.03),.03));c=smin(c,l,.035);
 // brazos
 vec3 e2=vec3(.60,.915,.70),e1=vec3(-.2,1.115,.70);
 float b=smin(cap(p,a2,e2,.082,.058),cap(p,e2,vec3(.385,.945,.9),.056,.042),.03);b=min(b,smin(cap(p,a1,e1,.082,.058),cap(p,e1,vec3(-.35,.965,.9),.056,.042),.03));c=smin(c,b,.04);
 // arrugas del cuero
 float ar=0.;{float z1=smoothstep(.2,.0,length(p-r2)),z2=smoothstep(.17,.0,length(p-e2)),z3=smoothstep(.16,0.,length(p-CIN-vec3(0,.09,0))),z4=smoothstep(.17,0.,length(p-e1)),z5=smoothstep(.2,0.,length(p-r3));ar=(z1+z2+z4+z5)*.0028*sin(dot(p,vec3(60,95,40))+4.*ru(p*9.))+z3*.0035*sin(p.z*130.+p.x*14.);float rg=1.-abs(2.*ru(p*vec3(15.,24.,15.)+3.)-1.);float zz=clamp(z1+z2+z4+z5+z3+.25,0.,1.);ar+=.0075*zz*(rg*rg-.35)+.0018*(ru(p*48.)-.5);}
 d=U(d,vec2((c+ar)*.85,7));
 // protecciones, rodillera, codos, botas, guantes
 d=U(d,vec2(eli(p-r2-vec3(.055,-.035,-.0),vec3(.045,.055,.06)),12));d=U(d,vec2(eli(p-e2-vec3(.045,-.03,-.01),vec3(.032,.04,.045)),12));
 {float bo=cap(p,f2+vec3(.05,.085,.03),f2+vec3(0,-.02,.0),.076,.055);bo=smin(bo,cap(p,f2+vec3(0,-.045,-.03),f2+vec3(.0,-.055,.19),.042,.036),.03);float bl=cap(p,f3+vec3(-.012,.1,.05),f3+vec3(0,-.02,0),.077,.055);bl=smin(bl,cap(p,f3+vec3(0,-.045,-.03),f3+vec3(.01,-.055,.19),.042,.036),.03);d=U(d,vec2(min(bo,bl),9));}
 {float gu=cap(p,vec3(.42,.945,.865),vec3(.36,.945,.945),.05,.047);gu=smin(gu,cap(p,vec3(.41,.925,.95),vec3(.31,.955,1.0),.032,.03),.02);float gl=cap(p,vec3(-.32,.985,.865),vec3(-.345,.955,.945),.05,.047);gl=smin(gl,cap(p,vec3(-.40,.93,.95),vec3(-.30,.955,1.),.032,.03),.02);d=U(d,vec2(min(gu,gl),9));}
 // casco
 {vec3 z=aCasco(p);float ca=eli(z,vec3(.146,.158,.182));ca=smin(ca,eli(z-vec3(0,-.065,.05),vec3(.116,.095,.135)),.05);float al=caja(z-vec3(0,.07,-.172),vec3(.07,.014,.052),.014);ca=smin(ca,al,.045);ca=max(ca,-(z.y+.145));d=U(d,vec2(ca,8));d=U(d,vec2(cap(p,vec3(.28,1.25,.78),vec3(.31,1.31,.86),.072,.066),5));}
 return d;}
vec3 nor(vec3 p){vec2 e=vec2(.0009,-.0009);return normalize(e.xyy*mapa(p+e.xyy).x+e.yyx*mapa(p+e.yyx).x+e.yxy*mapa(p+e.yxy).x+e.xxx*mapa(p+e.xxx).x);}
float som(vec3 o,vec3 l){float r=1.,t=.02;for(int i=0;i<38;i++){float h=mapa(o+l*t).x;r=min(r,9.*h/t);t+=clamp(h,.015,.12);if(r<.002||t>3.)break;}r=clamp(r,0.,1.);return r*r*(3.-2.*r);}
float oc(vec3 p,vec3 n){float o=0.,s=1.;for(int i=0;i<5;i++){float h=.01+.055*float(i);o+=(h-mapa(p+n*h).x)*s;s*=.8;}return clamp(1.-1.9*o,0.,1.);}
vec3 cielo(vec3 d){vec3 c=mix(vec3(.80,.88,.93),vec3(.24,.46,.74),pow(max(d.y,0.),.55));c=mix(c,vec3(.95),smoothstep(.55,.8,ru(d*vec3(3,7,3)+4.))*.5*step(0.,d.y));float ho=smoothstep(.12,.05,abs(d.y-.06));c=mix(c,vec3(.23,.31,.22),ho*.75);if(d.y<0.)c=mix(vec3(.33,.34,.36),vec3(.16,.17,.18),clamp(-d.y*2.,0.,1.));return c;}
vec4 tira(vec2 uv){float ca=cos(az),sa=sin(az);vec3 ta=vec3(cam.z,cam.w,.45),ro=vec3(-sa*cam.x,cam.y,-ca*cam.x+.45);ro.x+=cam.z;vec3 f=normalize(ta-ro),r=normalize(cross(vec3(0,1,0),f)),u=cross(f,r);vec3 rd=normalize(f*(2./ancho)*cam.x*.5+r*uv.x*.5+u*uv.y*.5);
 vec3 L=normalize(vec3(-.55,.95,-.55));float t=cam.x-2.6;vec2 h;bool ok=false;for(int i=0;i<150;i++){h=mapa(ro+rd*t);if(h.x<.0006*t){ok=true;break;}t+=h.x*.85;if(t>cam.x+3.5)break;}
 float tg=-ro.y/rd.y;if(ok&&tg>0.&&tg<t-.004)ok=false;
 if(!ok){if(rd.y<0.&&tg<cam.x+4.){vec3 g=ro+rd*tg;float s=som(g+vec3(0,.004,0),L),o=oc(g,vec3(0,1,0));float a=(1.-(.38+.62*s)*mix(.35,1.,o))*smoothstep(1.,.6,uv.x);return vec4(vec3(.02,.03,.045)*a,a);}return vec4(0);}
 vec3 p=ro+rd*t,n=nor(p),b=aMoto(p);vec3 al=vec3(.05);float es=.3,cl=0.,me=0.;int m=int(h.y+.5);
 vec3 tn=n;tn.xy=R(-lean)*tn.xy;
 if(m==1){al=vec3(.022);es=.35;vec3 q=b-vec3(0,.325,0);float an=atan(q.y,q.z);float s=smoothstep(.0,.012,abs(fract(an*4.+abs(q.x)*5.)-.5)-.44);if(b.z<.6&&length(q.yz)>.29)al*=1.-.75*s*smoothstep(.02,.035,abs(q.x));al+=.035*smoothstep(.03,.07,b.x)*step(b.z,.6);float ti=smoothstep(.006,.003,abs(length(q.yz)-.255))*step(b.z,.6)*step(.05,abs(b.x));al=mix(al,K2*.8,ti);}
 if(m==2){al=K2*.55;es=.25;me=.6;cl=.3;}
 if(m==3){al=vec3(.52,.53,.55);es=.28;me=1.;}
 if(m==13){al=vec3(.35);es=.3;me=.9;}
 if(m==4){float y=b.y-.25*b.z;al=K1;if(b.z<.5){al=mix(K1,K2,smoothstep(.048,.05,abs(b.x)*1.+.0));if(b.y>.955&&abs(b.x)<.07&&b.z<.2)al=vec3(.85);}else{float s=y+.35*abs(b.x);al=mix(K2,K1,smoothstep(.36,.364,s));al=mix(al,K3,smoothstep(.004,.0,abs(s-.38)-.012));if(b.y>.98&&b.z<1.)al=mix(K1,K2,smoothstep(.06,.062,abs(b.x)));}es=.5;cl=.45;
  vec2 q=vec2(b.x,b.y-.945)/vec2(.115,.105)+.5;}
 if(m==5){al=vec3(.018);es=.5;}
 if(m==6){al=vec3(.01,.014,.018);es=.1;cl=1.;}
 if(m==10){al=vec3(.75,.02,.015);cl=1.;}
 if(m==11){al=vec3(.004);es=.9;}
 if(m==12){al=vec3(.03);cl=.35;if(b.y<.86&&b.x>.5)al=mix(vec3(.6),vec3(.05),smoothstep(.0,.03,abs(b.y-.7)-.012));}
 if(m==9){al=vec3(.03);es=.42;float s=smoothstep(.003,.0,abs(b.y-.60)-.014);al=mix(al,K2,s*step(b.y,.7));al=mix(al,vec3(.85),smoothstep(.002,.0,abs(b.y-.535)-.005)*step(b.y,.7));al=mix(al,vec3(.2),smoothstep(.002,.0,abs(b.y-.47)-.004)*step(b.y,.7));if(b.y>.85){al=mix(vec3(.03),K1,smoothstep(.0,.004,-b.z+.915));}}
 if(m==7){es=.66;cl=.035;al=K1;vec3 T=normalize(PEC-PEL),X=normalize(vec3(1.,-.1,0.)-T*dot(vec3(1.,-.1,0.),T));vec3 o=b-PEL;float v=dot(o,T),u=dot(o,X);bool tor=v>-.14&&abs(u-.0)<.235&&b.y>.86;
  if(tor){float w=.115+.10*v;float s=abs(u)-w;al=mix(al,K2,smoothstep(0.,.003,s)*smoothstep(.052,.049,s));al=mix(al,vec3(.88),smoothstep(.052,.055,s)*smoothstep(.064,.061,s));al=mix(al,vec3(.025),(.6+.4*step(.5,fract(v*95.)))*0.+0.);
   vec2 q=vec2(u/.23+.5,(v-.24)/.23);if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.&&dot(tn,T)<.8){vec4 k=texture(tx,vec2(q.x,1.-q.y));al=mix(al,k.rgb,k.a);}
   float lum=smoothstep(.10,.104,v)*smoothstep(.215,.211,v)*smoothstep(0.,-.003,s);al=mix(al,vec3(.022)*(.55+.9*smoothstep(.3,.7,abs(fract(v*62.)-.5)*2.)),lum);float cu=abs(u);float cs=min(min(abs(s),abs(s-.052)),min(min(abs(v-.10),abs(v-.215)),min(abs(v-.475),v<.1?cu:1.)));al*=1.-.55*smoothstep(.0035,.0012,cs);al*=1.+.25*smoothstep(.0012,.0,abs(cs-.006)-.0007)*step(.4,fract((u+v)*110.));}
  vec3 r2=vec3(.60,.735,.43);float dk=length(b-r2);if(b.x>.3&&b.y<.93&&b.z<.62){al=mix(al,K2,smoothstep(.165,.162,dk)*smoothstep(.12,.123,dk));al=mix(al,vec3(.88),smoothstep(.18,.177,dk)*smoothstep(.165,.168,dk));al=mix(al,vec3(.022)*(.5+smoothstep(.3,.7,abs(fract(dk*60.)-.5)*2.)),smoothstep(.115,.112,dk)*step(b.z,.44));al*=1.-.5*smoothstep(.003,.001,min(abs(dk-.121),abs(dk-.18)));}
  vec3 r3=vec3(-.225,.875,.58);dk=length(b-r3);if(b.x<-.05&&b.y<.95){al=mix(al,K2,smoothstep(.2,.197,dk)*smoothstep(.12,.123,dk));al=mix(al,vec3(.025),smoothstep(.112,.109,dk));}
  vec3 e2=vec3(.60,.915,.70);dk=length(b-e2);if(b.z>.6&&b.x>.42){al=mix(al,K2,smoothstep(.15,.147,dk)*smoothstep(.1,.103,dk));al=mix(al,vec3(.025),smoothstep(.092,.089,dk));}
  vec3 e1=vec3(-.2,1.115,.70);dk=length(b-e1);if(b.z>.6&&b.x<-.03){al=mix(al,K2,smoothstep(.15,.147,dk)*smoothstep(.1,.103,dk));al=mix(al,vec3(.025),smoothstep(.092,.089,dk));}
  n=normalize(n+.11*(vec3(ru(p*260.),ru(p*260.+9.),ru(p*260.+21.))-.5));}
 if(m==8){vec3 z=aCasco(b);al=K1;float an=atan(z.x,-z.z);float o=z.y+.055*cos(an*2.)+.02;al=mix(al,K2,smoothstep(-.002,.002,o)*smoothstep(.052,.048,o));al=mix(al,vec3(.9),smoothstep(.052,.056,o)*smoothstep(.068,.064,o));al=mix(al,vec3(.9),smoothstep(-.02,-.016,o)*smoothstep(-.004,-.008,o));al=mix(al,vec3(.9),smoothstep(.03,.028,abs(z.x))*step(.072,o));al=mix(al,K2,smoothstep(.012,.010,abs(z.x))*step(.072,o));al=mix(al,vec3(.02),smoothstep(-.108,-.112,z.y));if(z.z>.03&&z.y<.05&&z.y>-.06){al=vec3(.01);es=.1;}al*=1.-.6*smoothstep(.003,.001,abs(z.z-.03))*step(z.y,.05)*step(-.06,z.y);cl=1.;es=.25;}
 al=pow(al,vec3(1.));vec3 V=-rd,H=normalize(L+V);float nl=max(dot(n,L),0.),s=nl>0.?som(p+n*.004,L):0.,o=oc(p,n);float fr=pow(1.-max(dot(n,V),0.),5.);
 vec3 c=al*(1.-me)*(nl*s*vec3(2.05,1.93,1.74)+o*mix(vec3(.26,.27,.27),vec3(.62,.76,.95),.5+.5*n.y));
 float sp=pow(max(dot(n,H),0.),mix(20.,220.,1.-es));vec3 F=mix(vec3(.04),al,me);c+=(F*4.+.0)*sp*s*nl*(1.-es)*3.;
 vec3 rf=reflect(rd,n);vec3 en=cielo(rf);c+=en*mix(F,vec3(1),fr*(1.-es))*o*mix(.35,1.,1.-es)*(me>.5?.85:.55);
 if(cl>0.){float f2=.045+.955*fr;c=c*(1.-f2*cl)+en*f2*cl*mix(.4,1.,o)*1.05+pow(max(dot(n,H),0.),700.)*s*cl*7.;}
 if(m==10)c+=al*.5;
 c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);return vec4(pow(clamp(c,0.,1.),vec3(1./2.2)),1.);}
void main(){vec4 a=vec4(0);for(int i=0;i<AA;i++)for(int j=0;j<AA;j++){vec2 q=gl_FragCoord.xy+org+(vec2(i,j)+.5)/float(AA)-.5;a+=tira((2.*q-res)/res.y);}sal=a/float(AA*AA);}
