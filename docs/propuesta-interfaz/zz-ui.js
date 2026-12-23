import '@fontsource-variable/mona-sans/wdth.css';
import {nuevaVida,envejecer,decidir} from '/src/sistemas/index.ts';import {protagonista,edadDe} from '/src/motor/consultas.ts';import {parentesco,procedencia} from '/src/sistemas/parentesco.ts';
import {felicidadDe} from '/src/sistemas/animo.ts';import {energiaDe} from '/src/sistemas/energia.ts';import {estresDe} from '/src/sistemas/estres.ts';import {saludDe} from '/src/sistemas/salud.ts';
import {ocupacionDe} from '/src/sistemas/ocupaciones.ts';import {dibujar} from '/src/interfaz/retratos/dibujo.ts';import {poseDe} from '/src/interfaz/retratos/pose.ts';import {pintarFondo,pintarArbol,enSuelo} from '/src/interfaz/paisaje.ts';
let m=nuevaVida(144,2026,{sexo:'mujer',nombre:'Vera',ciudadId:'valencia',hermanos:1,familia:'juntos'});const D=()=>m.datos.sucesos.pendiente;
while(m.anio<2055){while(D())m=decidir(m,D().opciones[0].id);m=envejecer(m)}
const yo=protagonista(m),Y=yo.id,May=s=>s[0].toUpperCase()+s.slice(1),P=Object.values(m.personas),que=id=>parentesco(m,Y,id)??'',de=(q)=>P.filter(p=>q.test(que(p.id))),ed=p=>edadDe(m,p);
console.log(JSON.stringify(D()),ocupacionDe(m,Y),m.datos.diario.slice(-14).map(e=>e.anio+' '+e.texto+(e.importante?' *':'')).join('\n'));
const R=2,el=(h,p)=>{const d=document.createElement('div');d.innerHTML=h;const x=d.firstElementChild;p.append(x);return x};
const cara=(id,w,h,cuerpo)=>{const p=m.personas[id],c=document.createElement('canvas');c.width=w*R;c.height=h*R;c.style.width=w+'px';c.style.height=h+'px';dibujar(c.getContext('2d'),poseDe(m.datos.aspecto[id],p.sexo,ed(p),id===Y),w*R,h*R,cuerpo);return c};
const F=['#f4c9a8','#bfe0b0','#a9d6e8','#f3d58a','#e9b3c0','#c9c2e6'];
const lienzo=(v,w,h,f)=>{const c=document.createElement('canvas');c.width=w*R;c.height=h*R;c.style.width=w+'px';c.style.height=h+'px';const g=c.getContext('2d');g.scale(R,R);f(g);v.append(c);return g};
/** Un trozo del día: el que toca a esa edad. */
const escena=(v,w,h,edad,alto,arbol,ax,ay)=>lienzo(v,w,h,g=>{const W=w*2.4,x0=Math.min(W-w,Math.max(0,edad/90*W-w*.5));g.save();g.translate(-x0,0);pintarFondo(g,W,alto);g.restore();const n=arbol[0];g.save();pintarArbol(g,n,ax,ay??enSuelo((x0+ax)/W)*alto+6,arbol[1],edad/90);g.restore()});
const I={hoy:'<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4"/>',gente:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-4 3-6 6.500-6s6.500 2 6.500 6M16 5a3.500 3.500 0 0 1 0 6.500M18 14.500c2.300.8 3.500 2.700 3.500 5.500"/>',libre:'<path d="M12 21V9M12 9c-4-5-8-3-9 0 3-1 6-1 9 0zM12 9c4-5 8-3 9 0-3-1-6-1-9 0zM5 21h14"/>',trabajo:'<rect x="3" y="8" width="18" height="12" rx="2"/><path d="M9 8V5h6v3M3 13h18"/>',dinero:'<circle cx="12" cy="12" r="8.500"/><path d="M15 9c-.5-1-1.600-1.500-3-1.500-3.500 0-3.500 4 0 4.500s3.500 4.500 0 4.500c-1.500 0-2.700-.6-3.200-1.700M12 5.500v13"/>',mundo:'<circle cx="12" cy="12" r="8.500"/><path d="M3.500 12h17M12 3.500c3 3 3 14 0 17M12 3.500c-3 3-3 14 0 17"/>'};
const N=[['hoy','Hoy'],['gente','Gente'],['libre','Ocio'],['trabajo','Trabajo'],['dinero','Dinero'],['mundo','Mundo']];
const nav=(si,w)=>`<nav>${N.map(([i,n])=>`<span class="${i===si?'si':''}" ${w?`style="width:${w}px;font-size:13px"`:''}><svg viewBox="0 0 24 24">${I[i]}</svg>${n}</span>`).join('')}</nav>`;
const MED=[['Salud',saludDe(m,Y)],['Felicidad',felicidadDe(m,Y)],['Energía',energiaDe(m)],['Estrés',estresDe(m,Y)]].map(([n,x])=>[n,Math.round(x)]);
const med=(w)=>MED.map(([n,x])=>`<div class=med ${w?`style="width:${w}px;font-size:13px"`:''}><div><span>${n}</span><b>${x}</b></div><i><i style="width:${x}%"></i></i></div>`).join('');
const HAZ=(n)=>`<div style="display:grid;grid-template-columns:1fr 1fr;gap:9px;margin-top:14px">${[['Buscar trabajo',4],['Estudiar algo',12],['Quedar con alguien',4],['Hacer un viaje',9]].slice(0,n).map(([t,x])=>`<span class=btn style="padding:12px 13px;font-size:15px;white-space:nowrap">${t}</span>`).join('')}</div>`;
const edad=ed(yo),v=(x,y,w,h)=>{const d=document.createElement('div');d.className='v';d.style.cssText=`left:${x}px;top:${y}px;width:${w}px;height:${h}px`;document.body.append(d);return d};
const nacidos=[...de(/^sobrin/),...de(/^prim/)].filter(p=>p.nacimiento.anio>2026);
const HITOS=[[0,'Naces'],[6,'Primaria'],[12,'Instituto'],[18,'Mayor de edad'],...de(/^sobrin/).slice(0,1).map(p=>[p.nacimiento.anio-2026,`Nace ${p.nombre}`])].filter(h=>h[0]<=edad);
const tiempo=(w,compacto)=>{const X=a=>30+(w-60)*a/90;let s=`<svg width=${w} height=${compacto?46:76} style="display:block"><line x1=${X(0)} x2=${X(90)} y1=20 y2=20 stroke="#4c7a6b" stroke-width=4 stroke-linecap=round stroke-dasharray="1 9"/><line x1=${X(0)} x2=${X(edad)} y1=20 y2=20 stroke="#f7a9bd" stroke-width=5 stroke-linecap=round />`;
 if(!compacto)HITOS.forEach(([a,t],i)=>s+=`<circle cx=${X(a)} cy=20 r=7 fill="#173b33" stroke="#f7a9bd" stroke-width=4 /><text x=${X(a)} y=${46+(i%2)*20} text-anchor=${a?'middle':'start'} dx=${a?0:-8} fill="#dbe9e0" font-size=14 font-weight=550>${t}, ${a}</text>`);
 for(const a of compacto?[]:[40,50,60,70,80,90])s+=`<text x=${X(a)} y=46 text-anchor=middle fill="#8fb3a4" font-size=14>${a}</text>`;
 s+=`<circle cx=${X(edad)} cy=20 r=15 fill="#fffdf8"/><text x=${X(edad)} y=26 text-anchor=middle font-size=15 font-weight=800 fill="#173b33">${edad}</text></svg>`;return s};
const nov=m.datos.diario.filter(e=>e.anio===m.anio).slice(-3),pend=D();
// 1. Pantalla principal
{const V=v(40,92,1480,925);escena(V,1480,925,edad,820,[3,1080],360,716);
 const quien=[...de(/^(madre|padre)$/),...de(/^herman/)].slice(0,3),xs=[655,805,950];
 quien.slice().reverse().forEach((p,j)=>{const i=quien.length-1-j,c=cara(p.id,300,300,true);c.style.cssText+=`;left:${xs[i]-150}px;top:${440}px`;V.append(c)});
 const c=cara(Y,560,500,true);c.style.cssText+=`;left:150px;top:240px`;V.append(c);
 const z=el(`<div class=suelo style="height:192px"><div style="padding:14px 24px 0">${tiempo(1432)}</div><div style="display:flex;justify-content:space-between;align-items:center;padding:4px 32px"><span>${nav('hoy')}</span><span class=gordo style="width:290px;height:62px;font-size:21px">Envejecer un año</span></div></div>`,V);void z;
 quien.forEach((p,i)=>el(`<span class=eti style="left:${xs[i]}px;top:668px"><b>${p.nombre}</b>${May(que(p.id))}</span>`,V));
 el(`<div style="position:absolute;left:36px;top:28px"><h1 style="font-size:44px">${yo.nombre} ${yo.apellidos}</h1><p style="font-size:19px;font-weight:550;margin-top:6px">${edad} años, en Valencia. ${ocupacionDe(m,Y)??''}</p></div>`,V);
 el(`<div style="position:absolute;right:36px;top:30px;display:flex;gap:26px">${med()}</div>`,V);
 el(`<div class=hoja style="right:32px;top:104px;width:404px;padding:24px"><h2>Este año</h2>${nov.map(e=>`<p style="margin-top:10px">${e.texto}</p>`).join('')}${pend?`<div style="margin-top:20px;padding-top:18px;border-top:1px solid #e3e2d6"><h2 style="font-size:19px">${pend.texto}</h2><div style="display:grid;gap:9px;margin-top:14px">${pend.opciones.slice(0,3).map(o=>`<span class=btn>${o.nombre??o.texto}</span>`).join('')}</div></div>`:`<div style="margin-top:20px;padding-top:18px;border-top:1px solid #e3e2d6"><h2 style="font-size:19px">¿Qué quieres hacer?</h2>${HAZ(4)}</div>`}</div>`,V)}
// 2. La familia es un árbol
const familia=(V,W,H,esc,pos,arbol,base,sel)=>{
 const g=escena(V,W,H,edad,H*1.02,arbol,W/2,base);g.lineCap='round';
 const abu=de(/^abuel/),tios=de(/^tí/),primos=de(/^prim/),her=de(/^herman/),sob=de(/^sobrin[oa]$/),seg=de(/^sobrin[oa] seg/),[ma,pa]=yo.progenitores,L=(l,x)=>l.filter(p=>procedencia(m,Y,p.id)?.lado===x);
 const Q={},pon=(p,x,y)=>Q[p.id]=[p,x,y];
 pos({pon,abu,tios,primos,her,sob,seg,ma:m.personas[ma],pa:m.personas[pa],L,yo});
 const une=(a,b,w)=>{if(!Q[a]||!Q[b])return;const[,x,y]=Q[a],[,u,z]=Q[b];for(const[k,c]of[[w+5,'#fffdf8'],[w,'#6b4a38']]){g.strokeStyle=c;g.lineWidth=k;g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x,(y+z)/2,u,(y+z)/2,u,z);g.stroke()}};
 for(const id in Q)for(const x of Q[id][0].progenitores)une(id,x,id===Y?9:6);
 let i=0;for(const id in Q){const[p,x,y]=Q[id],d=document.createElement('div'),t=(id===Y?128:84)*esc;d.className=`pe ${id===Y?'yo':''} ${id===sel(Q)?'si':''} ${p.fallecimiento?'no':''}`;d.style.cssText=`left:${x-66}px;top:${y-t/2-4}px;--f:${F[i++%6]}`;const c=cara(id,t,t,false);c.style.width=c.style.height=t+'px';d.append(c);el(`<span style="display:inline-block;background:#fffdf8;border-radius:9px;padding:3px 9px"><strong style="${esc<1?'font-size:13px':''}">${p.nombre}</strong><span style="${esc<1?'font-size:12px':''}">${id===Y?'Tú':May(que(id))}${p.fallecimiento?'':`, ${ed(p)}`}</span></span>`,d);V.append(d)}
 return Q};
const tio=de(/^tí/).filter(p=>!p.fallecimiento)[0];
{const V=v(40,1100,1480,925);
 familia(V,1480,925,1,({pon,L,abu,tios,primos,her,sob,seg,ma,pa,yo})=>{
  const fila=(l,xs,y)=>l.forEach((p,i)=>xs[i]!==undefined&&pon(p,xs[i],y));
  fila(L(abu,ma.id),[470,610],178);fila(L(abu,pa.id),[880,1020],178);
  pon(ma,640,345);pon(pa,850,345);fila(L(tios,ma.id),[490,350,210],345);fila(L(tios,pa.id),[1000,1140,1280],345);
  const hijos=[...L(primos,ma.id)];fila(hijos,[350,210,90],520);fila(L(primos,pa.id),[1140,1000,1280],520);
  pon(yo,745,545);fila(her,[560,930],545);fila(sob,[575,450],690);fila(seg,[285,150],690)},[4,1650],800,()=>tio.id);
 el(`<div class=suelo style="height:112px"><div style="display:flex;justify-content:space-between;align-items:center;padding:20px 32px"><span>${nav('gente')}</span><span class=gordo style="width:290px;height:62px;font-size:21px">Envejecer un año</span></div></div>`,V);
 el(`<div style="position:absolute;left:36px;top:26px;display:flex;gap:8px;font-weight:650;font-size:17px">${['Familia','Amistades','Trabajo','Conocidos'].map((t,i)=>`<span style="padding:10px 20px;border-radius:24px;background:${i?'#fffdf8':'#16283a'};color:${i?'#16283a':'#fff'}">${t}</span>`).join('')}</div>`,V);
 el(`<b style="position:absolute;left:170px;top:236px;font-size:19px;background:#16283a;color:#fff;padding:7px 16px;border-radius:20px">Familia de tu madre</b>`,V);el(`<b style="position:absolute;right:170px;top:236px;font-size:19px;background:#16283a;color:#fff;padding:7px 16px;border-radius:20px">Familia de tu padre</b>`,V);
 el(`<div class=hoja style="right:32px;bottom:136px;width:400px;padding:20px 22px"><h2>${tio.nombre} ${tio.apellidos}</h2><p style="margin-top:4px;font-weight:600">${May(procedencia(m,Y,tio.id).frase)}</p><p style="color:#52616e">${ocupacionDe(m,tio.id)??''}</p><div style="display:flex;gap:9px;margin-top:14px"><span class=btn>Hablar</span><span class=btn>Quedar</span><span class=btn>Ver su vida</span></div></div>`,V)}
// 3. En el móvil
{const V=v(1600,92,430,925);escena(V,430,925,edad,800,[3,900],215,640);const c=cara(Y,460,410,true);c.style.cssText+=';left:-15px;top:135px';V.append(c);
 el(`<div style="position:absolute;left:20px;top:22px;right:20px"><h1 style="font-size:28px">${yo.nombre} ${yo.apellidos}</h1><p style="font-weight:550">${edad} años, en Valencia</p><div style="display:flex;justify-content:space-between;margin-top:12px">${med(86)}</div></div>`,V);
 el(`<div class=suelo style="height:216px"><div style="padding:14px 8px 0">${tiempo(414,1)}</div><span class=gordo style="margin:0 18px;height:56px;font-size:19px">Envejecer un año</span><div style="padding:10px 11px">${nav('hoy',68)}</div></div>`,V);
 el(`<div class=hoja style="left:14px;right:14px;bottom:230px;padding:18px"><h2 style="font-size:18px">${pend?pend.texto:nov.at(-1).texto}</h2>${pend?`<div style="display:grid;gap:8px;margin-top:12px">${pend.opciones.slice(0,2).map(o=>`<span class=btn>${o.nombre??o.texto}</span>`).join('')}</div>`:HAZ(4)}</div>`,V)}
{const V=v(1600,1100,430,925);
 familia(V,430,925,.78,({pon,L,abu,tios,her,sob,ma,pa,yo})=>{const f=(l,xs,y)=>l.forEach((p,i)=>xs[i]!==undefined&&pon(p,xs[i],y));f(L(abu,ma.id),[60,150],150);f(L(abu,pa.id),[280,370],150);pon(ma,165,310);pon(pa,265,310);f(L(tios,ma.id),[60],310);f(L(tios,pa.id),[370],310);pon(yo,215,480);f(her,[75,355],480);f(sob,[75],610)},[4,1000],690,()=>'');
 el(`<div class=suelo style="height:170px"><span class=gordo style="margin:14px 18px 0;height:56px;font-size:19px">Envejecer un año</span><div style="padding:10px 11px">${nav('gente',68)}</div></div>`,V);
 el(`<div style="position:absolute;left:14px;top:20px;display:flex;gap:6px;font-weight:650;font-size:14px">${['Familia','Amistades','Trabajo','Otros'].map((t,i)=>`<span style="padding:8px 14px;border-radius:20px;background:${i?'#fffdf8':'#16283a'};color:${i?'#16283a':'#fff'}">${t}</span>`).join('')}</div>`,V)}
el('<div class=col style="left:40px;top:40px">Tu vida, en el PC</div>',document.body);el('<div class=col style="left:1600px;top:40px">En el iPhone</div>',document.body);el('<div class=col style="left:40px;top:1050px">Tu familia, como un árbol</div>',document.body);
document.fonts.ready.then(()=>setTimeout(()=>document.title='ok',500));
