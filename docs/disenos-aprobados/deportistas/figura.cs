using System;using System.IO;using System.Globalization;using System.Threading.Tasks;using System.Threading;using System.Drawing;using System.Drawing.Imaging;using System.Runtime.InteropServices;using System.Collections.Generic;
public struct V{public double x,y,z;public V(double a,double b,double c){x=a;y=b;z=c;}
public static V operator+(V a,V b){return new V(a.x+b.x,a.y+b.y,a.z+b.z);}public static V operator-(V a,V b){return new V(a.x-b.x,a.y-b.y,a.z-b.z);}public static V operator-(V a){return new V(-a.x,-a.y,-a.z);}
public static V operator*(V a,double k){return new V(a.x*k,a.y*k,a.z*k);}public static V operator*(double k,V a){return a*k;}public static V operator*(V a,V b){return new V(a.x*b.x,a.y*b.y,a.z*b.z);}public static V operator/(V a,V b){return new V(a.x/b.x,a.y/b.y,a.z/b.z);}}
public struct M{public V a,b,c;public M(V x,V y,V z){a=x;b=y;c=z;}/* p*M */public static V operator*(V p,M m){return new V(J.dot(p,m.a),J.dot(p,m.b),J.dot(p,m.c));}}
public struct D{public double d;public int m;public D(double a,int b){d=a;m=b;}}
public class Pie{public V c,r,t,u,sd,f,atr,fin;public M mus,B;public double L,Lp;public V e,dc;}
public class Bra{public V h,c,m,e,fe,dh,m1,m2;public M a,b,B;public double lado,L;}
public static class J{
static double S(double x){return Math.Sin(x);}public static double dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}static V cross(V a,V b){return new V(a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x);}static double len(V a){return Math.Sqrt(dot(a,a));}static V nm(V a){return a*(1/len(a));}
static double cl(double x,double a,double b){return x<a?a:x>b?b:x;}static double mix(double a,double b,double t){return a+(b-a)*t;}static V mix(V a,V b,double t){return a+(b-a)*t;}static double ss(double a,double b,double x){x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x);}static double Mx(double a,double b){return a>b?a:b;}static double Mn(double a,double b){return a<b?a:b;}static double Ab(double a){return a<0?-a:a;}static double Sq(double a){return Math.Sqrt(a);}
static double[] tab=new double[1<<18];
static double h1(int x,int y,int z){return tab[(x&63)|((y&63)<<6)|((z&63)<<12)];}
static double ru(V p){int x=(int)Math.Floor(p.x),y=(int)Math.Floor(p.y),z=(int)Math.Floor(p.z);double a=p.x-x,b=p.y-y,c=p.z-z;a=a*a*(3-2*a);b=b*b*(3-2*b);c=c*c*(3-2*c);return mix(mix(mix(h1(x,y,z),h1(x+1,y,z),a),mix(h1(x,y+1,z),h1(x+1,y+1,z),a),b),mix(mix(h1(x,y,z+1),h1(x+1,y,z+1),a),mix(h1(x,y+1,z+1),h1(x+1,y+1,z+1),a),b),c);}
static double smin(double a,double b,double k){double h=Mx(k-Ab(a-b),0)/k;return Mn(a,b)-h*h*k*.25;}static double smax(double a,double b,double k){return -smin(-a,-b,k);}
static double cap(V p,V a,V b,double r1,double r2){V ba=b-a;double l2=dot(ba,ba),rr=r1-r2,a2=l2-rr*rr,il=1/l2;V pa=p-a;double y=dot(pa,ba),z=y-l2;V q=pa*l2-ba*y;double x2=dot(q,q),y2=y*y*l2,z2=z*z*l2,k=Math.Sign(rr)*rr*rr*x2;if(Math.Sign(z)*a2*z2>k)return Sq(x2+z2)*il-r2;if(Math.Sign(y)*a2*y2<k)return Sq(x2+y2)*il-r1;return(Sq(x2*a2*il)+y*rr)*il-r1;}
static double eli(V p,V r){V q=p/r,w=q/r;double a=len(q),b=len(w);return a*(a-1)/Mx(b,1e-4);}
static M marco(V z,V y){z=nm(z);V x=nm(cross(y,z));return new M(x,cross(z,x),z);}
static D U(D a,double d,int m){return d<a.d?new D(d,m):a;}static V v(double a,double b,double c){return new V(a,b,c);}
static V[] ico={nm(v(0,1,1.618)),nm(v(0,-1,1.618)),nm(v(1,1.618,0)),nm(v(-1,1.618,0)),nm(v(1.618,0,1)),nm(v(-1.618,0,1))};static M G=new M(v(.8,.36,-.48),v(-.6,.48,-.64),v(0,.8,.6));
static double caja(V p,V c,V h,double r){V q=p-c;double x=Ab(q.x)-h.x+r,y=Ab(q.y)-h.y+r,z=Ab(q.z)-h.z+r;double X=Mx(x,0),Y=Mx(y,0),Z=Mx(z,0);return Sq(X*X+Y*Y+Z*Z)+Mn(Mx(x,Mx(y,z)),0)-r;}
static double cil(V p,V c,double R,double w,double r){V q=p-c;double a=Sq(q.y*q.y+q.z*q.z)-R+r,b=Ab(q.x)-w+r;return Sq(Mx(a,0)*Mx(a,0)+Mx(b,0)*Mx(b,0))+Mn(Mx(a,b),0)-r;}
static V lc(V p){V q=p-CP;return v(q.x*cs+q.z*sn,q.y,-q.x*sn+q.z*cs);}
static D coche(V w){V p=lc(w);D d=new D(1e3,0);double lim=caja(p,v(0,.5,0),v(1.05,.6,2.8),.05);if(lim>.3)return new D(lim,20);V s=v(Ab(p.x),p.y,p.z);
 V n=v(p.x*.92,p.y*1.15-.05,p.z);double cu=cap(n,v(0,.26,2.30),v(0,.42,1.15),.055,.16);cu=smin(cu,cap(n,v(0,.42,1.15),v(0,.52,-.05),.17,.27),.12);cu=smin(cu,cap(n,v(0,.62,-.35),v(0,.44,-1.95),.25,.08),.2);cu=smin(cu,eli(p-v(0,.90,-.42),v(.115,.15,.30)),.12);cu=smin(cu,Mx(caja(p,v(0,.70,-1.15),v(.010,.20,.75),.008),(p.y-.98-(p.z+.5)*.28)*.95),.03);
 double po=caja(s,v(.50+.06*cl(p.z,-1.4,.4),.36+.05*cl(p.z,-1.2,.5),-.45),v(.24,.19,.92),.13);cu=smin(cu,po,.10);cu=smax(cu,-eli(p-v(0,.80,.22),v(.20,.24,.42)),.02);cu=smax(cu,-caja(s,v(.56,.42,.62),v(.15,.09,.20),.05),.02);d=U(d,cu*.85,20);
 d=U(d,Mn(caja(p,v(0,.075,-.35),v(.74,.016,1.55),.01),caja(p,v(0,.34,-2.05),v(.35,.012,.12),.01)),21);
 double al=caja(v(p.x,p.y-.05*s.x*s.x,p.z),v(0,.105,2.48),v(.92,.013,.15),.01);al=Mn(al,caja(v(p.x,p.y+.35*(p.z-2.25),p.z),v(0,.165,2.25),v(.90,.010,.11),.008));d=U(d,al,22);d=U(d,caja(s,v(.925,.17,2.36),v(.012,.10,.30),.01),20);d=U(d,cap(s,v(.10,.13,2.4),v(.07,.26,2.3),.018,.02),21);
 double tr=caja(v(p.x,p.y+.25*(p.z+2.2),p.z),v(0,.90,-2.2),v(.48,.014,.16),.01);tr=Mn(tr,caja(v(p.x,p.y+.7*(p.z+2.38),p.z),v(0,1.0,-2.38),v(.48,.010,.09),.008));d=U(d,tr*.8,22);d=U(d,caja(s,v(.492,.74,-2.24),v(.011,.29,.26),.01),20);d=U(d,cap(p,v(0,.35,-1.95),v(0,.90,-2.15),.022,.022),21);
 d=U(d,cil(s,v(.80,.335,1.62),.335,.155,.05),23);d=U(d,cil(s,v(.78,.345,-1.62),.345,.20,.055),23);
 double su=Mn(cap(s,v(.14,.50,1.45),v(.68,.42,1.60),.014,.014),cap(s,v(.14,.50,1.80),v(.68,.42,1.64),.014,.014));su=Mn(su,cap(s,v(.12,.26,1.50),v(.68,.22,1.62),.014,.014));su=Mn(su,Mn(cap(s,v(.2,.45,-1.25),v(.62,.40,-1.60),.016,.016),cap(s,v(.1,.40,-1.8),v(.62,.40,-1.64),.016,.016)));d=U(d,su,21);
 double ha=cap(p,v(0,.66,.86),v(0,.90,.60),.020,.024);ha=smin(ha,cap(s,v(0,.90,.60),v(.17,.905,.44),.026,.026),.02);ha=smin(ha,cap(s,v(.17,.905,.44),v(.235,.86,.10),.026,.026),.02);ha=smin(ha,cap(s,v(.235,.86,.10),v(.23,.72,-.16),.026,.03),.02);d=U(d,ha,21);
 d=U(d,caja(s,v(.42,.72,.50),v(.075,.032,.022),.015),20);d=U(d,cap(s,v(.36,.70,.50),v(.22,.62,.45),.009,.009),21);return d;}
static double oc(V p,V n){double o=0,s=1;for(int i=0;i<5;i++){double h=.006+.042*i;o+=(h-mapa(p+n*h).d)*s;s*=.8;}return cl(1-2.1*o,0,1);}
static V nor(V p){double e=.0006;return nm(v(1,-1,-1)*mapa(p+v(e,-e,-e)).d+v(-1,-1,1)*mapa(p+v(-e,-e,e)).d+v(-1,1,-1)*mapa(p+v(-e,e,-e)).d+v(1,1,1)*mapa(p+v(e,e,e)).d);}
// ───── Lo que lleva cada figura ─────
static V[] j=new V[18];static M T,HC=marco(v(-.35,.05,1),v(.12,1,0));static V T1,T2,ro,ta,SOL,CP,PEL,R0,R1,RD,RN;static double foc,H,rad=1.75,cs=1,sn=0,F,an;static Dictionary<string,double> o=new Dictionary<string,double>();static Pie[] pi=new Pie[2];static Bra[] br=new Bra[2];static byte[] mu;
static double O(string k){double x;return o.TryGetValue(k,out x)?x:0;}
static int torso,manga,calzado,guantes,punoR,punoL,pelota,mango,munequera,rodilleras,cascoMano,bici,esquis,coche1;static double pant,holg,medias,rPel;static bool mujer;
static double arr(V p,double f,double a){double n=ru(p*f)+.5*ru(p*(f*2.1)+v(7,7,7));return a*(Ab(n-.75)-.25);}
static D pierna(V p,Pie k,D d){V r=k.r,t=k.t,atr=k.atr;double y=dot(p-r,k.sd),Ls=len(t-r),g=mujer?.93:1;
 if(pant<2){double th=cap(p,k.c,r,.092,.057*g);th=smin(th,eli((p-mix(k.c,r,.42))*k.mus,v(.076*(mujer?1.02:1),.086,.18)),.05);th=smin(th,len(p-r+atr*.014)-.050*g,.035);
  double es=cap(p,r,t,.049*g,.033*g);es=smin(es,cap(p,mix(r,t,.16)+atr*.024,mix(r,t,.42)+atr*.024,.041*g,.034*g),.05);th=smin(th,es,.03);d=U(d,torso==1||torso==2||torso==5?Mx(th,Mn(dot(p-j[0],T1)+.04,.15-dot(p-k.c,k.dc))):th,1);
  if(medias>0)d=U(d,Mx(es-.0070-.0012*S(y*95+3*ru(p*30))*ss(.62,.95,y/Ls),-(y-medias))*.9,5);
  if(pant<1.2&&pant>.12&&holg==0)d=U(d,Mx(th-.0075,Mx(dot(p-k.c,k.dc)-k.Lp*pant,torso==1?dot(p-j[0],T1):-1))*.9,4);
  if(rodilleras==1){double ro1=Mx(th-.012,Ab(y+.005)-.065);d=U(d,ro1*.8,9);}}
 if(pant>=1.2){double fin=pant>=2?Ls-.02:Ls*(pant-1);double pa=smin(cap(p,k.c,r,.100+holg,.070+holg*.6),cap(p,r,t,.070+holg*.6,pant>=2?.054+holg*.5:.050),.04);if(pa<.05)pa+=arr(p*v(1,.6,1),15,.013);pa=Mx(pa,Mx(y-fin,dot(p-j[0],T1)));d=U(d,pa*.75,4);}
 V q=(p-t)*k.B;double L=k.L;double bo=cap(q,v(0,-.034,-.034),v(0,-.050,L*.55),.037,.037);bo=smin(bo,eli(q-v(0,-.056,L*.84),v(.046,.029,.072)),.05);bo=smin(bo,cap(q,v(0,.012,-.010),v(0,-.03,.035),.040,.040),.03);bo=smax(bo,-(q.y+.080),.010);
 if(calzado==0){for(int i=0;i<4;i++)bo=smax(bo,-(len(v(q.x-(-.018+.014*i),(q.y+.03)*.6,q.z-L*1.22))-.007),.006);return U(d,bo,1);}
 if(calzado==4){double sb=smin(cap(q,v(0,-.02,-.03),v(0,-.035,L*.75),.062,.056),cap(p,t,t-k.sd*.17,.064,.074),.03);sb=smax(sb,-(q.y+.085),.01);d=U(d,Mx(sb,-(y-Ls+.19)),6);return U(d,cap(q,v(-.05,.03,.02),v(.05,.03,.02),.014,.014),7);}
 if(calzado!=3)bo=smax(bo,q.y-.034+.15*q.z,.006);else bo=Mn(bo,Mx(cap(p,r,t,.056,.046),-(y-Ls+.20)));
 d=U(d,bo,6);V s=q-v(0,-.081,L*.42);double wx=.030+.012*ss(-.5,.6,s.z/L);
 if(calzado!=1)return U(d,Mx(Mx(Ab(q.y+.078)-.012,Ab(q.x)-wx+.003),Sq(s.x*s.x*1.6+s.z*s.z)-L*.68),7);
 double su=Mx(Mx(Ab(s.y)-.005,Ab(s.x)-wx),Sq(s.x*s.x*.6+s.z*s.z)-L*.70);d=U(d,su,7);double kx=Ab(q.x)-.024,tk=1e3;for(int i=0;i<4;i++){double zz=i==0?-.035:i==1?L*.42:i==2?L*.68:L*.94;double dz=q.z-zz,xx=i==3?Ab(q.x)-.014:kx;tk=Mn(tk,Mx(Sq(xx*xx+dz*dz)-.0068,Ab(q.y+.091)-.010));}return U(d,tk,7);}
static D brazo(V p,Bra k,D d){V h=k.h,c=k.c,m=k.m;double lado=k.lado,g=mujer?.84:1;
 double b=cap(p,h,c,.050*g,.036*g);b=smin(b,eli((p-mix(h,c,.55))*k.a,v(.043*g,.047*g,.10)),.03);if(manga==0)b=smin(b,len(p-h)-.062*g,.03);double a=cap(p,c,m,.036*g,.0235*g);a=smin(a,eli((p-mix(c,m,.28))*k.b,v(.041*g,.037*g,.09)),.03);b=smin(b,a,.02);
 V q=(p-m)*k.B;bool puno=guantes==1||guantes==2||(lado<0?punoR:punoL)==1;
 if(guantes==2){double gl=smin(eli(q-v(0,.004,.085),v(.074,.070,.088)),eli(q-v(-lado*.052,-.01,.06),v(.032,.034,.055)),.02);gl=smin(gl,cap(q,v(0,0,-.075),v(0,0,.01),.046,.050),.02);d=U(d,b,1);d=U(d,gl,8);d=U(d,Mx(cap(q,v(0,0,-.085),v(0,0,-.035),.050,.050),Ab(q.z+.058)-.024),9);return d;}
 if(puno){double pu=eli(q-v(0,-.004,.045),v(.046*g,.043*g,.058));pu=smin(pu,cap(q,v(-lado*.030,-.030,.03),v(-lado*.012,-.040,.075),.015,.013),.012);for(int i=0;i<4;i++)pu=smin(pu,eli(q-v((i-1.5)*.019*g,-.002,.088),v(.0115,.026,.018)),.006);b=smin(b,pu+.004,.02);
  if(guantes==1)d=U(d,Mx(Mx(smin(pu-.006,cap(q,v(0,0,-.055),v(0,0,.02),.034,.036),.02),Mx(q.z-.094,-q.z-.055)),-(q.y+.026)),8);
  if(guantes==3||guantes==4&&lado<0||guantes==5)d=U(d,Mx(smin(pu-.009,cap(q,v(0,0,-.075),v(0,0,.02),guantes==3?.046:.030,.040),.02),-q.z-(guantes==3?.07:.03)),8);}
 else if(q.z>-.05){double ma=eli(q-v(0,0,.045),v(.033*g,.018,.050));for(int i=0;i<4;i++){double x=(i-1.5)*.0168*g,l=i==0||i==3?.030:.040;V k0=v(x*1.05,0,.080),k1=v(x*1.3,-.010,.082+l*.7),k2=v(x*1.35,-.030,.082+l*1.2);ma=smin(ma,Mn(cap(q,k0,k1,.0092,.0082),cap(q,k1,k2,.0082,.0070)),.007);}
  V p1=v(-lado*.022,-.004,.025),p2=v(-lado*.046,-.014,.062),p3=v(-lado*.050,-.022,.088);ma=smin(ma,Mn(cap(q,p1,p2,.0120,.0092),cap(q,p2,p3,.0092,.0076)),.012);b=smin(b,ma,.022);}
 d=U(d,b,1);if(munequera==1&&lado<0||munequera==2)d=U(d,Mx(cap(q,v(0,0,-.09),v(0,0,-.02),.036*g,.034*g),Mx(-q.z-.085,q.z+.025)),9);
 if(manga==0)return d;double y=dot(p-h,k.dh),Lm=k.L*(manga==2?1.02:.64);double mg=cap(p,h,manga==2?c:h+(c-h)*.74,.067*(mujer?.92:1),(manga==2?.062:.071)*(mujer?.92:1));if(manga==2)mg=smin(mg,cap(p,c,m,.058*g,.036),.03);if(mg<.05)mg+=arr(p*v(1,.7,1),17,.012)*ss(-.02,.06,y);
 if(manga==2)return U(d,Mx(mg,dot(p-c,nm(m-c))-len(m-c)*.97)*.75,3);
 mg=Mx(mg,y-Lm);mg=Mx(mg,-cap(p,h+(c-h)*.3,h+(c-h)*1.1,.060*(mujer?.92:1),.063*(mujer?.92:1)));return U(d,mg*.75,y>Lm-.020?9:3);}
static D bicicleta(V w){V p=lc(w);D d=new D(1e3,0);double lim=caja(p,v(0,.55,0),v(.30,.60,.95),.02);if(lim>.25)return new D(lim,16);
 for(int i=0;i<2;i++){V q=p-v(0,.34,i==0?.52:-.50);double R=Sq(q.y*q.y+q.z*q.z);d=U(d,Sq((R-.325)*(R-.325)+q.x*q.x)-.0135,17);double e1=R-.306;d=U(d,Mx(Ab(e1)-.020,Ab(q.x)-.010),16);double g=Math.Atan2(q.y,q.z)*7/3.14159265;double sp=Ab(g-Math.Round(g))*3.14159265/7*R;d=U(d,Mx(Sq(sp*sp+q.x*q.x)-.0022,R-.30),19);d=U(d,cap(q,v(-.035,0,0),v(.035,0,0),.018,.018),19);}
 V bb=v(0,.29,-.08),st=v(0,.80,-.24),ht=v(0,.84,.36),hb=v(0,.70,.40),re=v(0,.34,-.50),fr=v(0,.34,.52),s=v(Ab(p.x),p.y,p.z);
 double cu=cap(p,bb,st,.017,.016);cu=Mn(cu,cap(p,st-v(0,.03,-.01),ht,.016,.018));cu=Mn(cu,cap(p,bb,hb,.024,.022));cu=Mn(cu,cap(p,ht,hb,.021,.022));cu=Mn(cu,cap(s,bb,re+v(.035,0,0),.012,.010));cu=Mn(cu,cap(s,st-v(0,.06,0),re+v(.035,0,0),.010,.008));cu=Mn(cu,cap(s,hb+v(.02,0,0),fr+v(.04,0,0),.014,.009));d=U(d,cu,20);
 double ne=cap(p,st,v(0,.93,-.285),.013,.013);ne=Mn(ne,cap(p,ht,v(0,.90,.44),.015,.015));ne=Mn(ne,cap(s,v(0,.90,.44),v(.20,.90,.45),.014,.014));ne=Mn(ne,cap(s,v(.20,.90,.45),v(.215,.87,.55),.016,.015));ne=Mn(ne,cap(s,v(.215,.87,.55),v(.215,.76,.50),.015,.015));ne=Mn(ne,smin(eli(p-v(0,.955,-.32),v(.066,.020,.075)),cap(p,v(0,.957,-.30),v(0,.952,-.10),.028,.017),.03));V qb=p-v(.05,bb.y,bb.z);double Rb=Sq(qb.y*qb.y+qb.z*qb.z);ne=Mn(ne,Mx(Ab(Rb-.080)-.013,Ab(qb.x)-.004));ne=Mn(ne,cap(p,v(.07,.29,-.08),v(.08,.14,.0),.011,.010));ne=Mn(ne,cap(p,v(-.07,.29,-.08),v(-.08,.44,-.16),.011,.010));ne=Mn(ne,caja(p,v(.10,.135,.0),v(.04,.010,.035),.006));return U(d,ne,16);}
static D mapa(V p){D d=new D(1e3,0);if(coche1==2)return coche(p);if(bici==2)return bicicleta(p);
 for(int i=0;i<2;i++){Pie k=pi[i];double e=Mn(Mn(cap(p,k.c,k.r,.15,.12),cap(p,k.r,k.t,.12,.10)),cap(p,k.t,k.u,.12,.11));if(e<.03)d=pierna(p,k,d);else d=U(d,e+.004,1);
  Bra b=br[i];e=Mn(cap(p,b.h,b.c,.10,.09),cap(p,b.c,b.m+(b.m-b.c)*.45,.085,guantes==2?.13:.085));if(e<.03)d=brazo(p,b,d);else d=U(d,e+.004,1);}
 double gc=mujer?.84:1;V dn=j[2]-j[1];d=U(d,cap(p,j[1]-dn*.1,j[2]-dn*.25,.056*gc,.050*gc),1);d=U(d,smin(cap(p,j[3]-T1*.02,j[2]-dn*.72,.026,.040*gc),cap(p,j[6]-T1*.02,j[2]-dn*.72,.026,.040*gc),.03),1);
 if(torso==5)d=U(d,Mx(cap(p,j[1]-dn*.05,j[1]+dn*.30,.082,.066),-cap(p,j[1],j[2],.058,.054)),9);
 V l=(p-j[0])*T;/* El hueco donde se busca la ropa: con las piernas flexionadas el pantalón se adelanta. */double by=Mx(Mx(Ab(l.x)-(l.y<.05?.45:.27),Ab(l.z)-(l.y<.05?.50:.2)),Mx(l.y-H-.12,-l.y-.55));if(by>.05)d=U(d,by,2);else{
 {bool largo=pant>=1.2,cenido=torso==1&&holg==0;bool des=torso==0||torso==3;double y=l.y/H;double w=mix(.150,.180,ss(-.15,.72,y));w=mix(w,.110,ss(.80,1.04,y));double z=mix(.114,.128,ss(.1,.7,y));z=mix(z,.074,ss(.78,1.05,y));if(mujer){w*=mix(1.0,.90,ss(.3,.8,y));w-=.018*ss(.30,.0,Ab(y-.28));z*=.92;}double zz=l.z-.014*S(y*3.1);
 double a=Sq(l.x*l.x/(w*w)+zz*zz/(z*z)),g=Sq(l.x*l.x/(w*w*w*w)+zz*zz/(z*z*z*z));double t=a*(a-1)/Mx(g,1e-3);t=Mx(t,l.y-H*1.02);double hr=mujer?.056:.064;
 t=smin(t,cap(p,j[3],j[1]-T1*.045,hr,.062),.05);t=smin(t,cap(p,j[6],j[1]-T1*.045,hr,.062),.05);
 V s=v(Ab(l.x),l.y,l.z);if(mujer)t=smin(t,eli(s-v(.068,H*.64,.082),v(.064,.066,.058)),.05);
 if(des||torso==4){if(!mujer&&t<.05){t=smin(t,eli(s-v(.072,H*.66,.092),v(.078,.062,.036)),.03);t=smin(t,eli(s-v(.150,H*.45,.0),v(.040,.13,.085)),.05);t=smin(t,eli(s-v(.17,H*.86,0),v(.06,.06,.065)),.04);}}
 else if(t<.05){double tira=l.x*.55+l.y+.25*l.z;t+=arr(v(tira*1.35,l.x*.35,l.z*.5),17,.017)*(1-.6*ss(.3,.85,y))+arr(v(l.z*.6,l.x,l.y*.40),12,.011);t+=.0065*S(l.x*58+3*S(l.y*8)+2*l.z*20)*ss(.14,-.14,y);}
 t=Mx(t,largo?-l.y:cenido?-l.y:-(l.y+(l.z<0?.075:.055)+.010*S(l.x*17+1)));if(!des&&torso!=4)t=smax(t,-(len(p-(j[1]+T1*.035+T2*.022))-(torso==5?.055:.070*(mujer?.92:1))),.008);d=U(d,t*.6,2);}
 {double sh=1e3;for(int i=0;i<2;i++){Pie k=pi[i];if(pant>=1.2||pant<.12)break;double y=dot(p-k.c,k.dc),L=k.Lp*pant;double u=cap(p,k.c,k.c+k.dc*(k.Lp*Mx(.8,pant+.15)),.099+holg*.6,.082+holg*2);if(u<.05)u+=arr(p*v(1,.42,1),16,holg>.005?.017:.005)*ss(-.05,.12,y);u=Mx(u,y-L);if(holg>.005)u=Mx(u,-Mx(cap(p,k.c+k.dc*.12,k.c+k.dc*(k.Lp*1.1),.088+holg*.6,.070+holg*2),-(y-.13)));sh=smin(sh,u,.03);}
 sh=smin(sh,eli(l-v(0,-.02,-.014),v(mujer?.160:.156,pant<.12?.10:.115,.130)),.05);if(pant>=1.2)sh=Mx(sh,l.y);if(torso==1&&holg==0)sh=Mx(sh,l.y);if(pant<.12)sh=Mx(sh,-(l.y+.10-Mx(0,Ab(l.x)-.05)*1.3));d=U(d,sh*.7,4);if(pant<.12)d=U(d,smin(eli(l-v(0,-.02,-.014),v(.156,.115,.128)),1e3,.01),1);}}
 // lo que lleva en las manos o al lado
 if(pelota==4){V q=(p-PEL);V z=nm(v(.55,.35,.75)),x=nm(cross(v(0,1,0),z)),y=cross(z,x);d=U(d,eli(v(dot(q,x),dot(q,y),dot(q,z)),v(.094,.094,.142)),10);}else if(pelota>0)d=U(d,len(p-PEL)-rPel,10);
 if(mango>0){V q=p-R0;V X=cross(RN,RD),l3=v(dot(q,X),dot(q,RN),dot(q,RD));
  if(mango==1){if(len(q-RD*.35)<.65){d=U(d,cap(l3,v(0,0,-.10),v(0,0,.12),.0165,.0150),13);double ma=cap(l3,v(0,0,.10),v(0,0,.24),.012,.011);ma=Mn(ma,cap(v(Ab(l3.x),l3.y,l3.z),v(0,0,.24),v(.082,0,.372),.011,.010));double ex=l3.x/.128,ez=(l3.z-.49)/.165,e0=Sq(ex*ex+ez*ez);double gr=Sq(ex*ex/(.128*.128)+ez*ez/(.165*.165));double de=e0*(e0-1)/Mx(gr,1e-3);if(e0<.05)de=-.12;ma=Mn(ma,Sq(de*de+l3.y*l3.y)-.0105);d=U(d,ma,11);double pa=.0185,fx=Ab(l3.x/pa-Math.Round(l3.x/pa))*pa,fz=Ab(l3.z/pa-Math.Round(l3.z/pa))*pa,mi=Mn(fx,fz);d=U(d,Mx(Sq(mi*mi+l3.y*l3.y)-.0016,de),12);}else d=U(d,len(q-RD*.35)-.62,11);}
  if(mango==2){double b=cap(l3,v(0,0,-.10),v(0,0,.20),.0125,.0130);b=Mn(b,cap(l3,v(0,0,.18),v(0,0,.50),.0132,.030));b=Mn(b,cap(l3,v(0,0,.50),v(0,0,.72),.030,.031));b=Mn(b,cap(l3,v(0,0,-.115),v(0,0,-.110),.021,.021));d=U(d,b*.9,14);}
  if(mango==3){d=U(d,cap(l3,v(0,0,-.12),v(0,0,.16),.0135,.0115),13);d=U(d,cap(l3,v(0,0,.15),v(0,0,.80),.0062,.0050),19);d=U(d,smin(eli(l3-v(.045,0,.815),v(.058,.036,.026)),cap(l3,v(0,0,.78),v(.01,0,.81),.007,.010),.02),16);}}
 if(esquis==1)for(int i=0;i<2;i++){V t=pi[i].t;V f=nm(v(pi[i].u.x-t.x,0,pi[i].u.z-t.z)),q=p-v(t.x,.016,t.z);double z=dot(q,f),x=q.x*f.z-q.z*f.x;double sube=.22*Math.Pow(Mx(0,z-.70),1.6)*3;d=U(d,caja(v(x,q.y-sube,z),v(0,0,.18),v(.046-.012*ss(.6,1.05,z)*0,.009,.86),.007)*.7,18);V m=br[i].m+(br[i].m-br[i].c)*(.05/len(br[i].m-br[i].c)*1.0);V dir=nm(v((i==0?.10:-.10),-1,-.55));d=U(d,cap(p,m-dir*.10,m+dir*1.02,.0085,.006),19);d=U(d,cap(p,m-dir*.13,m+dir*.06,.017,.015),13);V ro3=m+dir*.95;d=U(d,eli(p-ro3,v(.045,.012,.045)),16);}
 if(cascoMano==1){V q=(p-PEL)*HC;double h=eli(q-v(0,.01,-.01),v(.128,.140,.158));h=smin(h,eli(q-v(0,-.055,.055),v(.095,.070,.105)),.05);d=U(d,Mx(h,-(q.y+.118)),15);}
 return d;}
// ───── Colores: 1 piel, 2 pecho (coordenadas), 3 manga, 4 pantalón, 5 medias, 6 detalle, 7 fijo ─────
static V fx(string h){return v(Convert.ToInt32(h.Substring(1,2),16)/255.0,Convert.ToInt32(h.Substring(3,2),16)/255.0,Convert.ToInt32(h.Substring(5,2),16)/255.0);}
static double lin1(double u,double w){int x=(int)(cl(u,0,.999)*1024),y=(int)(cl(w,0,.999)*1024);return mu[(y*1024+x)*4+3]/255.0;}
static bool tapaBrazo(V p){for(int i=0;i<2;i++)if(cap(p,br[i].h+br[i].dh*.07,br[i].c,.052,.06)<0||cap(p,br[i].c,br[i].m,.06,.06)<0)return true;return false;}
static bool banador(V l){double ax=Ab(l.x),y=l.y/H;if(l.y<-.135+1.15*ax)return false;double cu=.70+.05*ss(0,.05,ax);return y<cu&&ax<.17||y>=.55&&y<1.02&&ax>.052+.022*ss(.7,1,y)&&ax<.150-.045*ss(.62,.85,y);}
static int color(int m,V p,V n,out V c,out double mas){c=v(0,0,0);mas=0;V l=(p-j[0])*T,nl=n*T;
 if(torso==4&&(m==1||m==2||m==4)){if(l.y<H*1.02&&Ab(l.x)<.21&&!tapaBrazo(p)&&banador(l)){c=v(cl((l.x+.22)/.44,0,1),cl(1-(l.y+.13)/.66,0,1),1);return 2;}if(m!=1)m=1;}
 if(m==1){if((torso==0||torso==3||torso==4)&&nl.z>0&&l.y>-.13&&Ab(l.x)<.22&&l.y<H*1.02&&!tapaBrazo(p))mas=.42*lin1(.5+l.x/.44,1-(l.y+.13)/.66)*(mujer?.45:1);return 1;}
 if(m==2){double ax=Ab(l.x),y=l.y/H;if(torso<3&&torso>0&&pant<1.2&&l.y<-.026)return 4;
  if(torso==0||torso==3||torso==4){bool ropa=false;if(torso==3)ropa=y>.44&&y<.80+.10*ss(.03,.12,ax)||y>=.80&&ax>.070&&ax<.105&&y<1.0;if(torso==4)ropa=y<.72&&ax<.17||y>=.72&&ax>.050+.03*ss(.95,.75,y)&&ax<.115-.02*ss(.7,1,y)&&y<.99||y<.80&&ax<.12;
   if(!ropa){if(nl.z>0)mas=.42*lin1(.5+l.x/.44,1-(l.y+.13)/.66)*(mujer?.45:1);return 1;}if(torso==3&&y<.475)return 6;if(torso==3)return 4;}
  if(torso==2){double sisa=mix(.172,.098,ss(.60,.80,y));double e=(l.y-H*1.03)/.115,q=l.x/.072;bool cu=e*e+q*q<1&&nl.z>-.2,bo=e*e*.72+q*q*.70<1&&nl.z>-.2;if(ax>sisa&&y>.58||cu)return 1;if(ax>sisa-.016&&y>.58||bo)return 6;}
  if(torso==1&&len(p-(j[1]+T1*.035+T2*.022))<.083*(mujer?.92:1))return 6;
  if(torso==6){V k=j[1]+T1*.03+T2*.02;if(len(p-k)<.105&&nl.z>-.3&&!(ax<.013))return 6;}
  if(torso==5&&Ab(l.y-.005)<.024){c=v(.13,.13,.15);return 7;}
  c=v(cl((l.x+.22)/.44,0,1),cl(1-(l.y+.13)/.66,0,1),nl.z>-.05?1:0);return 2;}
 if(m==3){for(int i=0;i<2;i++){Bra b=br[i];double y=dot(p-b.h,b.dh);if(manga==2&&torso==5&&cap(p,b.h,b.c,.09,.07)<0){if(y>.10&&y<.135){c=v(.95,.95,.96);return 7;}if(y>.02&&y<=.10&&Ab(l.x)>.17)return 6;}if(manga==2&&cap(p,b.c,b.m,.08,.07)<0&&dot(p-b.c,nm(b.m-b.c))>len(b.m-b.c)*.86)return 6;}return 3;}
 if(m==4){if(pant>=1.2){for(int i=0;i<2;i++){Pie k=pi[i];double y=dot(p-k.r,k.sd);V ej=y>0?mix(k.r,k.t,cl(y/len(k.t-k.r),0,1)):mix(k.c,k.r,cl(dot(p-k.c,k.dc)/k.Lp,0,1));if(len(p-ej)<.13){double lat=dot(p-ej,T1)*(i==0?1:-1);if(O("raya")>0&&lat>.050)return 6;}}if(Ab(l.y-.005)<.022){c=v(.12,.12,.14);return 7;}return 4;}
  for(int i=0;i<2;i++){double y=dot(p-pi[i].c,pi[i].dc);if(pant>.12&&l.y<-.08&&Ab(y-pi[i].Lp*(pant-.035))<.007&&cap(p,pi[i].c,pi[i].r,.19,.19)<0)return 6;}if(torso==0&&(guantes==2)&&l.y>.03)return 6;if(torso==4&&pant<.12&&nl.z>0){c=v(cl((l.x+.22)/.44,0,1),cl(1-(l.y+.13)/.66,0,1),1);return 2;}return 4;}
 if(m==5){for(int i=0;i<2;i++){Pie k=pi[i];if(medias<.1&&cap(p,k.r,k.t,.08,.08)<0){double y=dot(p-k.r,k.sd);if((y>.105&&y<.122)||(y>.134&&y<.151))return 6;}}return 5;}
 if(m==6){c=fx(calzado==1?"#e8b21c":calzado==4?"#e6e9ed":calzado==3?"#1c2026":O("zap")==1?"#eef1f5":O("zap")==2?"#1a1d24":O("zap")==3?"#e4502c":O("zap")==4?"#6b4326":"#eef1f5");V neg=O("zap")==2||calzado==3?v(.85,.86,.88):v(.16,.18,.24);for(int i=0;i<2;i++){Pie k=pi[i];V q=(p-k.t)*k.B;if(calzado<3&&O("zap")!=4&&q.z>-.08&&q.z<k.L+.1&&Ab(q.x)<.07&&Ab(q.y)<.12){double f=q.z/k.L-(q.y+.05)*5;if(Ab(q.x)>.022&&(Ab(f-.42)<.05||Ab(f-.62)<.05))c=neg;}if(calzado==3&&q.z>.0&&Ab(q.x)<.010&&q.y>-.03)c=neg;}return 7;}
 if(m==7){c=fx(calzado==4?"#c8303c":O("zap")==4||calzado==3?"#e8e4da":calzado==1?"#3a3f49":"#f4f6f8");return 7;}
 if(m==8){if(guantes==5||guantes==4){c=v(.95,.95,.96);return 7;}if(guantes==3){c=v(.12,.13,.16);return 7;}return 6;}
 if(m==9){if(guantes==2){c=v(.95,.95,.95);return 7;}return 6;}
 if(m==10){V w=nm(p-PEL);if(pelota==1){double a=-1,b=-1;V g=w*G;foreach(V x in ico){double t=Ab(dot(g,x));if(t>a){b=a;a=t;}else if(t>b)b=t;}c=a>.928?v(.13,.16,.26):a-b<.012?v(.45,.47,.5):v(.95,.955,.96);}
  if(pelota==2){c=v(.88,.45,.13);V g=w*G;double q=Ab(g.x)-.62;if(Ab(g.z)<.028||Ab(g.x)<.028||Ab(q)<.026&&true||Ab(g.y)<.0)c=v(.17,.10,.07);}
  if(pelota==3){c=v(.80,.92,.18);double q=w.y-.45*S(Math.Atan2(w.z,w.x)*2);if(Ab(q)<.09)c=v(.95,.97,.88);}
  if(pelota==4){V q=p-PEL;V z=nm(v(.55,.35,.75));double t=dot(q,z)/.142;c=Ab(t)>.62?v(.13,.36,.62):v(.96,.96,.95);if(Ab(Ab(t)-.62)<.03)c=v(.8,.13,.18);V x=nm(cross(v(0,1,0),z));if(Ab(Math.Atan2(dot(q,cross(z,x)),dot(q,x))*2/3.14159-Math.Round(Math.Atan2(dot(q,cross(z,x)),dot(q,x))*2/3.14159))<.03)c=v(.5,.55,.6);}
  if(pelota==5){V g=w*G;V a=v(Ab(g.x),Ab(g.y),Ab(g.z));int e=a.x>a.y&&a.x>a.z?0:a.y>a.z?1:2;double q=e==0?g.y/a.x:e==1?g.z/a.y:g.x/a.z,q2=e==0?g.z/a.x:e==1?g.x/a.y:g.y/a.z;c=q<-.33?v(.14,.36,.68):q>.33?v(.97,.80,.16):v(.95,.96,.96);if(Ab(Ab(q)-.33)<.03||Ab(Ab(q2)-1)<.05)c=v(.4,.45,.5);}
  if(pelota==6)c=v(.97,.97,.97);return 7;}
 if(m==11)return 6;if(m==12){c=v(.93,.94,.88);return 7;}if(m==13){c=v(.13,.13,.15);return 7;}
 if(m==14){V q=p-R0;double z=dot(q,RD);c=z<.14?v(.16,.16,.18):v(.80,.58,.34)*(.93+.10*S(ru(v(q.x*40,z*6,q.z*40))*14));return 7;}
 if(m==15){V q=(p-PEL)*HC;double a=Math.Atan2(q.x,q.z);if(q.y<.042&&q.y>-.028&&Ab(a)<1.25){c=q.y>.012&&q.y<.030&&a>.1&&a<.75?v(.62,.73,.81):v(.13,.19,.28);return 7;}if(q.y<.050&&q.y>-.036&&Ab(a)<1.32){c=v(.08,.08,.09);return 7;}if(q.y>.05){if(Ab(q.x)<.022){c=v(.95,.95,.96);return 7;}if(Ab(q.x)<.05)return 6;}return q.y<-.06?6:3;}
 if(m==18){V t=pi[p.x>0?0:1].t;double z=p.z-t.z;if(p.y>.015+.0){if(Ab(z-.05)<.16){c=v(.2,.21,.24);return 7;}return z>.45?6:3;}c=v(.15,.16,.18);return 7;}
 if(bici==2){if(m==20){V q=lc(p);if(q.z>.0&&q.z<.22&&q.y>.35){return 6;}return 3;}c=m==16?v(.12,.13,.15):m==17?v(.15,.15,.16):v(.72,.75,.79);return 7;}
 if(m>=20)return colC(m,p,out c);
 c=m==16?v(.13,.14,.17):m==17?v(.15,.15,.16):v(.75,.78,.82);return 7;}
static int colC(int m,V w,out V c){V p=lc(w);double ax=Ab(p.x);c=v(0,0,0);if(m==21){c=v(.16,.17,.19);return 7;}if(m==22){if(p.z>0?p.z<2.33:p.y>.99){c=v(.95,.96,.97);return 7;}c=v(.19,.20,.23);return 7;}
 if(m==23){double z0=p.z>0?1.62:-1.62,y0=p.z>0?.335:.345;double R=Sq((p.z-z0)*(p.z-z0)+(p.y-y0)*(p.y-y0));if(R<.205){double g=Math.Atan2(p.y-y0,p.z-z0)*5/3.14159;c=R<.035?v(.95,.96,.97):Ab(g-Math.Round(g))<.17||R>.185?v(.62,.64,.67):v(.18,.18,.20);}else c=R>.262&&R<.283?v(.93,.80,.24):v(.17,.17,.18);return 7;}
 if(ax>.35&&p.z<.45&&p.z>-1.35&&p.y>.29){double u=(p.z+1.35)/1.8;if(p.x>0)u=1-u;double yy=1-(p.y-.12)/.9;c=v(u,yy,.5);if(p.y>.30-.05*p.z+.03)return 2;}
 if(p.z>-1.9&&p.z<1.2&&p.y<.30-.05*p.z)return 6;if(p.z>-1.9&&p.z<1.2&&p.y<.325-.05*p.z){c=v(.95,.96,.97);return 7;}if(p.y>.93&&p.z<0&&p.z>-1.0)return 6;if(p.y>.6&&ax>.45&&p.z<-1.9){if(p.y>.88){c=v(.95,.96,.97);return 7;}return 6;}return 3;}
static int rayo(double ux,double uy,V f,V r,V up,out V c,out double som){c=v(0,0,0);som=0;V rd=nm(r*ux+up*uy+f*foc);V ce=coche1==2||bici==2?CP+v(0,.5,0):ta;double cen=dot(ce-ro,rd);if(len(ce-ro-rd*cen)>=rad)return 0;double t=Mx(cen-rad-.15,.1),fin=cen+rad+.25;D h=new D(1,0);bool hit=false;
 for(int i=0;i<340;i++){h=mapa(ro+rd*t);if(h.d<.0005){hit=true;break;}t+=h.d*.8;if(t>fin)break;}if(!hit)return 0;V p=ro+rd*t,n=nor(p);double mas;int id=color(h.m,p,n,out c,out mas);double ao=oc(p,n),cara=-dot(n,rd),dl=dot(n,SOL),borde=ss(.50,.16,cara);bool fino=h.m==12||h.m==19;
 som=ss(.02,-.10,dl)*.17+ss(.62,.34,ao)*(fino?0:.20)+mas;V l0=(p-j[0])*T;if((id==2||id==3||id==4)&&coche1!=2&&bici!=2&&torso!=4){double q1=l0.x*.55+l0.y,g=ru(v(q1*26,l0.x*5,l0.z*3));som+=ss(.055,.0,Ab(g-.5))*ss(.35,.65,ru(l0*9))*.13;}som=cl(som+(fino?0:borde*.42),0,.62);return id;}
static V[] leeV(string s){string[] a=s.Trim().Split(' ');V[] r=new V[a.Length/3];for(int i=0;i<r.Length;i++)r[i]=v(P(a[3*i]),P(a[3*i+1]),P(a[3*i+2]));return r;}static double P(string s){return double.Parse(s,CultureInfo.InvariantCulture);}
public static void Main(string[] A){Random z=new Random(5);for(int i=0;i<tab.Length;i++)tab[i]=z.NextDouble();string[] l=File.ReadAllLines(A[0]);j=leeV(l[0]);V[] g=leeV(l[1]);ro=g[0];ta=g[1];SOL=nm(g[2]);PEL=g[3];R0=g[4];R1=g[5];CP=g[6];RN=g[7];foreach(string e in l[2].Trim().Split(' ')){string[] q=e.Split('=');o[q[0]]=P(q[1]);}
 foc=O("foc");int n=(int)O("n"),nh=(int)O("nh");torso=(int)O("torso");manga=(int)O("manga");calzado=(int)O("calzado");guantes=(int)O("guantes");punoR=(int)O("punoR");punoL=(int)O("punoL");pelota=(int)O("pelota");rPel=O("rPel");mango=(int)O("mango");munequera=(int)O("munequera");rodilleras=(int)O("rodilleras");cascoMano=(int)O("cascoMano");bici=(int)O("bici");esquis=(int)O("esquis");coche1=(int)O("coche");pant=O("pant");holg=O("holg");medias=O("medias");mujer=O("mujer")==1;
 if(coche1==2||bici==2){cs=Math.Cos(O("giro"));sn=Math.Sin(O("giro"));rad=coche1==2?3.3:1.3;}else if(esquis==1)rad=2.0;
 V Y=nm(j[1]-j[0]),Z=nm(cross(j[3]-j[6],Y)),X=cross(Y,Z);T=new M(X,Y,Z);T1=Y;T2=Z;H=len(j[1]-j[0]);if(mango>0){RD=nm(R1);RN=nm(cross(cross(RD,RN),RD));}
 for(int i=0;i<2;i++){Pie k=pi[i]=new Pie();k.c=j[9+4*i];k.r=j[10+4*i];k.t=j[11+4*i];k.u=j[12+4*i];k.sd=nm(k.t-k.r);k.f=nm(k.u-k.t);k.atr=-nm(k.f-k.sd*dot(k.f,k.sd)+v(0,0,1e-4));k.mus=marco(k.r-k.c,Z);k.B=marco(k.f,nm(-k.sd+k.f*dot(k.sd,k.f)));k.L=len(k.u-k.t);k.Lp=len(k.r-k.c);k.dc=nm(k.r-k.c);
  Bra b=br[i]=new Bra();b.h=j[3+3*i];b.c=j[4+3*i];b.m=j[5+3*i];b.lado=1-2*i;b.dh=nm(b.c-b.h);b.L=len(b.c-b.h);b.a=marco(b.c-b.h,Z);b.b=marco(b.m-b.c,v(.02,1,.01));b.B=marco(b.m-b.c,nm(v(b.lado*.3,1,.25)));}
 {Bitmap b4=new Bitmap(A[1]);mu=new byte[1024*1024*4];BitmapData b5=b4.LockBits(new Rectangle(0,0,1024,1024),ImageLockMode.ReadOnly,PixelFormat.Format32bppArgb);Marshal.Copy(b5.Scan0,mu,0,mu.Length);b4.UnlockBits(b5);}
 V f=nm(ta-ro),r=nm(cross(f,v(0,1,0))),up=cross(r,f);byte[] px=new byte[n*nh*2*4];Parallel.For(0,nh,new ParallelOptions{MaxDegreeOfParallelism=int.Parse(A[3])},yy=>{for(int xx=0;xx<n;xx++){V c;double so;int id=rayo((xx+.5-n*.5)/nh*2,-(yy+.5-nh*.5)/nh*2,f,r,up,out c,out so);int k=(yy*n+xx)*4,k2=k+n*nh*4;px[k+3]=px[k2+3]=255;if(id==0)continue;px[k+2]=(byte)(id*30);px[k+1]=(byte)(Math.Round(so/.62*15)*17);if(id==2||id==7){px[k2+2]=(byte)(255*cl(c.x,0,1));px[k2+1]=(byte)(255*cl(c.y,0,1));px[k2]=(byte)(255*cl(c.z,0,1));}}});
 Bitmap s=new Bitmap(n,nh*2,PixelFormat.Format32bppArgb);BitmapData bd=s.LockBits(new Rectangle(0,0,n,nh*2),ImageLockMode.WriteOnly,PixelFormat.Format32bppArgb);Marshal.Copy(px,0,bd.Scan0,px.Length);s.UnlockBits(bd);s.Save(A[2],ImageFormat.Png);}
}
