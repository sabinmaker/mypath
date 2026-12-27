#version 300 es
precision highp float;
out vec4 sal;uniform vec2 res,org;uniform int AA,modo;uniform vec4 cam;uniform float ancho,az;
mat2 R(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float cap(vec3 p,vec3 a,vec3 b,float r1,float r2){vec3 ba=b-a;float l2=dot(ba,ba),rr=r1-r2,a2=l2-rr*rr,il=1./l2;vec3 pa=p-a;float y=dot(pa,ba),z=y-l2;vec3 q=pa*l2-ba*y;float x2=dot(q,q),y2=y*y*l2,z2=z*z*l2,k=sign(rr)*rr*rr*x2;if(sign(z)*a2*z2>k)return sqrt(x2+z2)*il-r2;if(sign(y)*a2*y2<k)return sqrt(x2+y2)*il-r1;return(sqrt(x2*a2*il)+y*rr)*il-r1;}
float eli(vec3 p,vec3 r){float a=length(p/r),b=length(p/(r*r));return a*(a-1.)/b;}
float caja(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float h1(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}
float ru(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}
vec2 U(vec2 a,vec2 b){return a.x<b.x?a:b;}
// 1 goma 2 pintura 3 segundo color 4 negro 5 casco 6 metal 7 luz
vec2 mapa(vec3 p){vec2 d=vec2(1e3,0);vec3 m=vec3(abs(p.x),p.yz);
 for(int i=0;i<2;i++){float z=i==0?-1.55:1.75,w=i==0?.19:.15,x=i==0?.78:.8;vec3 q=m-vec3(x,.35,z);float r=length(q.yz);float g=length(max(vec2(r-.29,abs(q.x)-w+.05),0.))-.055;g=max(g,-(max(.21-0.*r,0.)-r)*-1.*0.-1.);d=U(d,vec2(g,1));d=U(d,vec2(max(r-.22,abs(q.x)-w-.006),4));d=U(d,vec2(max(abs(r-.2)-.008,abs(q.x)-w-.012),3));d=U(d,vec2(max(r-.045,abs(q.x)-w-.02),6));d=U(d,vec2(cap(m,vec3(.18,.38,z*.93),vec3(x-.1,.35,z),.018,.018),4));d=U(d,vec2(cap(m,vec3(.18,.52,z*.8),vec3(x-.1,.42,z),.016,.016),4));}
 // monocasco, morro, pontones, capo motor
 float an=mix(.13,.36,smoothstep(2.3,.5,p.z));float c=caja(p-vec3(0,.36-.05*smoothstep(1.,2.4,p.z),1.05),vec3(an,mix(.09,.2,smoothstep(2.3,.6,p.z)),1.35),.08);
 float po=caja(m-vec3(.44,.34-.05*smoothstep(-.1,-1.2,p.z),-.35),vec3(mix(.1,.29,smoothstep(-1.5,-.2,p.z)),mix(.1,.2,smoothstep(-1.5,-.1,p.z)),.95),.1);c=smin(c,po,.08);
 float mo=caja(p-vec3(0,.55-.13*smoothstep(-.3,-1.6,p.z),-.75),vec3(mix(.1,.2,smoothstep(-1.6,-.2,p.z)),.27*mix(.5,1.,smoothstep(-1.6,-.3,p.z)),.95),.1);c=smin(c,mo,.1);c=smin(c,eli(p-vec3(0,.93,-.12),vec3(.13,.14,.3)),.08);
 c=max(c,-eli(p-vec3(0,.72,.42),vec3(.23,.26,.42)));d=U(d,vec2(c*.8,2));d=U(d,vec2(max(abs(p.x)-.006,max(abs(p.y-.72)-.17,abs(p.z+1.0)-.34)),3));
 d=U(d,vec2(eli(p-vec3(0,.93,.13),vec3(.075,.085,.08)),4));
 // suelo y difusor
 d=U(d,vec2(caja(p-vec3(0,.11,-.1),vec3(.68,.018,1.45),.01),4));d=U(d,vec2(caja(p-vec3(0,.2,-1.75),vec3(.45,.1,.18),.02),4));for(int i=0;i<3;i++)d=U(d,vec2(caja(m-vec3(.08+.15*float(i),.2,-1.92),vec3(.008,.1,.05),.004),4));
 // aleron trasero y delantero
 {vec3 q=p-vec3(0,.92,-2.0);q.yz=R(-.32)*q.yz;d=U(d,vec2(caja(q,vec3(.5,.014,.16),.01),2));vec3 k=p-vec3(0,.8,-1.92);k.yz=R(-.1)*k.yz;d=U(d,vec2(caja(k,vec3(.5,.012,.14),.01),4));d=U(d,vec2(caja(m-vec3(.51,.72,-1.95),vec3(.012,.3,.24),.02),3));d=U(d,vec2(caja(p-vec3(0,.6,-1.85),vec3(.02,.24,.05),.01),4));}
 {d=U(d,vec2(caja(p-vec3(0,.16,2.62),vec3(.88,.012,.18),.01),2));d=U(d,vec2(caja(p-vec3(0,.23,2.5),vec3(.86,.01,.08),.008),3));d=U(d,vec2(caja(m-vec3(.89,.22,2.55),vec3(.012,.11,.24),.01),2));}
 d=U(d,vec2(caja(p-vec3(0,.33,-2.0),vec3(.045,.055,.03),.012),7));d=U(d,vec2(cap(m,vec3(.2,.72,.75),vec3(.42,.8,.85),.012,.012),4));d=U(d,vec2(caja(m-vec3(.47,.82,.84),vec3(.075,.04,.03),.02),2));
 // casco y halo
 vec3 z=p-vec3(0,.86,.36);float ca=eli(z,vec3(.125,.135,.15));d=U(d,vec2(ca,5));d=U(d,vec2(eli(p-vec3(0,.66,.36),vec3(.2,.12,.16)),3));
 {vec3 q=m-vec3(0,.96,.42);float ha=length(vec2(length(q.xz*vec2(1.25,.8))-.27,q.y))-.02;ha=max(ha,-(q.z+.17));d=U(d,vec2(ha*.8,4));d=U(d,vec2(cap(p,vec3(0,.95,.76),vec3(0,.62,.95),.018,.022),4));}
 return d;}
vec3 nor(vec3 p){vec2 e=vec2(.0009,-.0009);return normalize(e.xyy*mapa(p+e.xyy).x+e.yyx*mapa(p+e.yyx).x+e.yxy*mapa(p+e.yxy).x+e.xxx*mapa(p+e.xxx).x);}
float som(vec3 o,vec3 l){float r=1.,t=.02;for(int i=0;i<38;i++){float h=mapa(o+l*t).x;r=min(r,9.*h/t);t+=clamp(h,.015,.12);if(r<.002||t>3.)break;}r=clamp(r,0.,1.);return r*r*(3.-2.*r);}
float oc(vec3 p,vec3 n){float o=0.,s=1.;for(int i=0;i<5;i++){float h=.01+.055*float(i);o+=(h-mapa(p+n*h).x)*s;s*=.8;}return clamp(1.-1.9*o,0.,1.);}
vec3 cielo(vec3 d){vec3 c=mix(vec3(.80,.88,.93),vec3(.24,.46,.74),pow(max(d.y,0.),.55));if(d.y<0.)c=mix(vec3(.33,.34,.36),vec3(.16,.17,.18),clamp(-d.y*2.,0.,1.));return c;}
vec4 tira(vec2 uv){float ca=cos(az),sa=sin(az);vec3 ta=vec3(cam.z,cam.w,0.),ro=vec3(-sa*cam.x,cam.y,-ca*cam.x);vec3 f=normalize(ta-ro),r=normalize(cross(vec3(0,1,0),f)),u=cross(f,r);vec3 rd=normalize(f*(2./ancho)*cam.x*.5+r*uv.x*.5+u*uv.y*.5);
 vec3 L=normalize(r*-.55+vec3(0,.95,0)-f*.5);float t=cam.x-3.5;vec2 h;bool ok=false;for(int i=0;i<170;i++){h=mapa(ro+rd*t);if(h.x<.0007*t){ok=true;break;}t+=h.x*.8;if(t>cam.x+4.)break;}
 float tg=-ro.y/rd.y;if(tg>0.&&ok&&tg<t-.004)ok=false;
 if(!ok){if(modo==0&&rd.y<0.&&tg<cam.x+4.5){vec3 g=ro+rd*tg;float s=som(g+vec3(0,.004,0),L),o=oc(g,vec3(0,1,0));float a=(1.-(.35+.65*s)*mix(.3,1.,o))*smoothstep(1.,.8,abs(uv.x));return vec4(vec3(.02,.03,.045)*a,a);}return modo==0?vec4(0):vec4(0,0,0,1);}
 int m=int(h.y+.5);vec3 p=ro+rd*t;bool f2=m==2&&(abs(p.y-.36-.12*p.z*.3)<.03&&abs(p.x)>.2);if(m==2&&p.z>1.9)f2=abs(p.x)<.07;
 if(modo==1){vec3 k=vec3(0);if(m==2)k=f2?vec3(0,1,0):vec3(1,0,0);if(m==3)k=vec3(0,1,0);if(m==5)k=abs(p.x)<.035?vec3(1,0,0):vec3(0,1,0);return vec4(k,1);}if(modo==2)return vec4(0,0,0,1);
 vec3 n=nor(p),al=vec3(.72);float es=.22,cl=.9,me=0.;if(m==1){al=vec3(.022);es=.55;cl=0.;}if(m==4){al=vec3(.02);es=.35;cl=.35;}if(m==6){al=vec3(.6);me=1.;cl=0.;}if(m==7){al=vec3(.8,.02,.01);}if(m==5&&p.z>.42&&abs(p.y-.88)<.035){al=vec3(.01);}
 vec3 V=-rd,H=normalize(L+V);float nl=max(dot(n,L),0.),s=nl>0.?som(p+n*.004,L):0.,o=oc(p,n),fr=pow(1.-max(dot(n,V),0.),5.);
 vec3 c=al*(1.-me)*(nl*s*vec3(2.0,1.9,1.74)+o*mix(vec3(.26,.27,.27),vec3(.62,.72,.86),.5+.5*n.y));float sp=pow(max(dot(n,H),0.),mix(14.,220.,1.-es));vec3 F=mix(vec3(.04),al,me);c+=F*4.*sp*s*nl*(1.-es)*3.;vec3 en=cielo(reflect(rd,n));c+=en*mix(F,vec3(1),fr*(1.-es))*o*.5;
 if(cl>0.){float g=.045+.955*fr;c=c*(1.-g*cl)+en*g*cl*o+pow(max(dot(n,H),0.),500.)*s*cl*5.;}if(m==7)c+=al*.6;
 c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);return vec4(pow(clamp(c,0.,1.),vec3(1./2.2)),1.);}
void main(){vec4 a=vec4(0);for(int i=0;i<AA;i++)for(int j=0;j<AA;j++){vec2 q=gl_FragCoord.xy+org+(vec2(i,j)+.5)/float(AA)-.5;a+=tira((2.*q-res)/res.y);}sal=a/float(AA*AA);}
