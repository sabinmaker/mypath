import '@fontsource-variable/mona-sans/wdth.css';
import {nuevaVida,envejecer,decidir} from '/src/sistemas/index.ts';import {protagonista,edadDe} from '/src/motor/consultas.ts';import {parentesco} from '/src/sistemas/parentesco.ts';
import {dibujar} from '/src/interfaz/retratos/dibujo.ts';import {poseDe} from '/src/interfaz/retratos/pose.ts';
let m=nuevaVida(144,2026,{sexo:'mujer',nombre:'Vera',ciudadId:'valencia',hermanos:1,familia:'juntos'});const D=()=>m.datos.sucesos.pendiente;
while(m.anio<2060){while(D())m=decidir(m,D().opciones.find(o=>!o.no).id);m=envejecer(m)}
const Y=m.protagonistaId,yo=protagonista(m),P=Object.values(m.personas),ed=p=>edadDe(m,p),que=id=>parentesco(m,Y,id)??'';
const uno=(f,...no)=>P.find(p=>p.id!==Y&&!no.includes(p.id)&&m.datos.aspecto[p.id]&&f(p)).id;
const madre=uno(p=>/^madre/.test(que(p.id))),padre=uno(p=>/^padre/.test(que(p.id))),el=uno(p=>p.sexo==='hombre'&&ed(p)>28&&ed(p)<42&&!que(p.id)),nina=uno(p=>p.sexo==='mujer'&&!que(p.id),el),
 otros=P.filter(p=>p.id!==Y&&![madre,padre,el,nina].includes(p.id)&&m.datos.aspecto[p.id]&&ed(p)>20).map(p=>p.id);
const R=2;
const vista=()=>{const d=document.createElement('div');d.className='v';document.body.append(d);return d};
const capa=(v,s)=>v.insertAdjacentHTML('beforeend',`<svg width=1440 height=900 viewBox="0 0 1440 900">${s}</svg>`);
const html=(v,s)=>v.insertAdjacentHTML('beforeend',s);
const cara=(v,id,x,y,w,edad,mas='')=>{const p=m.personas[id],h=w*1.25,c=document.createElement('canvas');c.width=w*R;c.height=h*R;c.style.cssText=`left:${x}px;top:${y}px;width:${w}px;height:${h}px;${mas}`;dibujar(c.getContext('2d'),poseDe(m.datos.aspecto[id],p.sexo,edad??ed(p),id===Y),w*R,h*R);v.append(c);return c};
const r=(x,y,w,h,f,rx=0,mas='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" rx="${rx}" ${mas}/>`,p=(d,f,mas='')=>`<path d="${d}" fill="${f}" ${mas}/>`,o=(x,y,a,b,f)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}"/>`,t=(x,y,s,f,z,mas='')=>`<text x="${x}" y="${y}" fill="${f}" font-size="${z}" font-weight="800" text-anchor="middle" ${mas}>${s}</text>`,l=(d,c,w)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const et=(v,x,y,a,b,si)=>html(v,`<div class="et ${si?'si':''}" style="left:${x}px;top:${y}px">${a}${b?`<small>${b}</small>`:''}</div>`);
const marco=(v,si)=>html(v,`<div class=menu>${['Este año','Perfil','Gente','Ocio','Redes','Noticias','Trabajo','Dinero'].map(x=>`<span class="${x===si?'si':''}">${x}</span>`).join('')}</div>
<div class=pie><div><h1>Vera García Cabello</h1><p>34 años, en Valencia</p></div>${[['Salud',84],['Felicidad',71],['Energía',62],['Estrés',28]].map(([n,x])=>`<div class=med><div><span>${n}</span><b>${x}</b></div><i><i style="width:${x}%"></i></i></div>`).join('')}<span class=gordo>Envejecer un año</span></div>`);
let S=7;const az=()=>(S=S*16807%2147483647)/2147483647;
const nube=(x,y,e)=>`<g transform="translate(${x} ${y}) scale(${e})" fill="#fff" opacity=".85"><rect x="0" y="20" width="150" height="34" rx="17"/><circle cx="50" cy="24" r="26"/><circle cx="88" cy="16" r="32"/></g>`;
const arbol=(x,y,e,c='#3f8f63')=>`<g transform="translate(${x} ${y}) scale(${e})">${o(0,2,30,6,'#0003')}${r(-5,-40,10,42,'#6b4a3a',3)}${o(0,-66,34,38,c)}${o(-20,-50,22,22,c)}${o(21,-48,20,20,c)}${o(-9,-80,17,15,'#ffffff30')}</g>`;
const ventanas=(x,y,w,h,c,f,luz='#ffe7a3',apag='#2f5877')=>{let s='';const a=w/c,b=h/f;for(let i=0;i<c;i++)for(let j=0;j<f;j++)s+=r(x+i*a+a*.17,y+j*b+b*.17,a*.66,b*.66,az()<.4?luz:apag,2);return s};
const casa=(x,base,w,h,c,c2)=>r(x,base-h,w,h,c)+r(x+w*.82,base-h,w*.18,h,c2);

// 1. Tu ciudad
{const v=vista();v.style.background='linear-gradient(#6db4ea,#bfe2f7 60%)';
 html(v,`<div class=num style="right:40px;top:50px;font-size:330px;color:#5aa5df">34</div>`);
 let s=nube(120,130,1.1)+nube(640,95,.8)+nube(880,200,.7);
 for(let i=0,x=-10;x<1440;i++){const w=46+az()*60,h=90+az()*150;s+=r(x,430-h,w,h+60,i%2?'#8fbfe0':'#9ecbe8');x+=w+az()*14}
 s+=p('M0 420Q360 380 760 415T1440 400V900H0Z','#8fc58b')+p('M0 560Q500 520 900 560T1440 545V900H0Z','#79b67b');
 // calles
 s+=p('M0 505Q400 480 800 508T1440 495V533Q1100 545 800 546T0 543Z','#5f7486')+l('M0 524Q400 500 800 527T1440 514','#ffffff90',3).replace('/>',' stroke-dasharray="22 20"/>')+p('M0 742H1440V812H0Z','#566b7d')+l('M0 777H1440','#ffffffa0',4).replace('/>',' stroke-dasharray="34 30"/>')+p('M650 540L760 540L890 742H620Z','#5f7486')+r(0,730,1440,12,'#c9d6df');
 // fila de atrás
 s+=casa(60,488,150,150,'#f2f6f9','#d3dfe8')+ventanas(66,346,116,132,4,4)+r(112,300,46,46,'#fff',6)+r(130,307,10,32,'#d8434e')+r(119,318,32,10,'#d8434e');
 s+=casa(275,484,170,120,'#e3a45c','#c98843')+p('M262 366L360 318L458 366Z','#a35a35')+ventanas(286,376,118,60,4,1)+r(342,440,34,44,'#6b3f2a',2);
 s+=casa(520,488,105,215,'#5d7fb5','#4a6a9c')+ventanas(526,282,76,190,3,8)+casa(608,490,90,165,'#7f9dcb','#6a88b6')+ventanas(613,334,60,146,3,6);
 s+=casa(850,490,190,105,'#c9d3da','#adbac4')+r(868,330,40,160,'#dfe7ec')+p('M856 330H920L908 300H868Z','#3f6786')+r(925,405,95,40,'#3f6786',3);
 s+=`<g transform="translate(1010 240) rotate(-14)">${p('M0 14Q50 0 120 8Q140 14 120 20Q50 28 0 22Z','#fff')}${p('M50 16L78 52H92L82 16Z','#d3dfe8')}${p('M4 14L-8 -10H8L24 12Z','#2f7fc0')}</g>`;
 s+=casa(1130,486,170,140,'#7a5a9e','#644688')+t(1206,390,'CASINO','#ffe07a',30,'textLength="120"')+[0,1,2,3,4,5,6].map(i=>o(1146+i*20,412,5,5,i%2?'#ff8fa3':'#ffe07a')).join('')+r(1182,432,48,54,'#33204a',24);
 // fila de delante
 s+=p('M36 600L160 500L284 600Z','#b5493f')+r(56,598,208,134,'#fff3df')+r(222,598,42,134,'#e6d3b5')+r(80,622,104,80,'#7fc0ea',5)+r(196,646,46,86,'#2d6a8e',4)+o(233,692,3,3,'#ffe07a')+r(200,528,22,46,'#8e3730');
 s+=casa(350,732,230,170,'#2e8f86','#23756d')+r(350,562,230,34,'#1d6059')+t(448,587,'GIMNASIO','#fff',22)+r(366,610,190,86,'#bfe6ef',4)+[395,455,515].map(x=>l(`M${x-16} 668H${x+16}`,'#0a2a45',5)+r(x-22,656,8,24,'#0a2a45',3)+r(x+14,656,8,24,'#0a2a45',3)).join('')+r(450,698,30,34,'#1d6059');
 s+=casa(905,732,250,190,'#e2574c','#c1443a')+r(925,560,200,70,'#22304a',8)+t(1025,592,'ESTUDIO 5','#fff',24)+t(1025,618,'en directo','#ffb7ae',16)+r(988,650,74,82,'#22304a',6)+ventanas(925,650,56,50,2,1)+l('M1110 542V490M1090 505L1110 490L1130 505','#22304a',5)+o(1110,486,7,7,'#ffe07a');
 s+=casa(1225,732,190,150,'#f0c04f','#d6a433')+[0,1,2,3,4,5].map(i=>p(`M${1215+i*35} 600H${1250+i*35}V632Q${1232+i*35} 646 ${1215+i*35} 632Z`,i%2?'#fff':'#d8434e')).join('')+r(1240,652,90,60,'#bfe6ef',4)+r(1350,652,42,80,'#7a5320',4)+o(1262,692,12,14,'#d8434e')+o(1290,694,14,12,'#3f8f63')+o(1314,692,10,14,'#5d7fb5');
 s+=arbol(312,732,1)+arbol(612,728,1.15,'#4f9d57')+arbol(830,560,.8)+arbol(1190,734,.95)+arbol(490,486,.55)+arbol(1080,488,.6,'#4f9d57')+arbol(1350,486,.75)+arbol(16,486,.6);
 const coche=(x,y,c,e)=>`<g transform="translate(${x} ${y}) scale(${e})">${p('M12 24Q24 0 46 0H84Q104 2 114 24Z',c)}${p('M28 22Q36 7 48 7H62V22ZM68 7H82Q94 9 101 22H68Z','#cfe9f7')}${r(0,22,130,26,c,10)}${o(28,48,13,13,'#1a2733')}${o(102,48,13,13,'#1a2733')}${o(28,48,5,5,'#c9d6df')}${o(102,48,5,5,'#c9d6df')}</g>`;
 capa(v,s);cara(v,Y,92,626,76,34,'clip-path:inset(0 0 19px 0)');capa(v,l('M132 622V702','#fff',0)+r(76,698,112,8,'#fff',2)+coche(330,752,'#d8434e',.8)+coche(1080,752,'#f8fbfe',.8)+coche(930,503,'#f0c04f',.42));
 et(v,140,244,'Hospital','Revisión pendiente');et(v,360,280,'Universidad');et(v,600,232,'Tu oficina','Diseñadora');et(v,930,452,'Aeropuerto');et(v,1215,310,'Casino');et(v,160,560,'Tu casa');et(v,465,526,'Gimnasio');et(v,1320,556,'Tiendas');et(v,1025,488,'Televisión','',1);
 html(v,`<div class=hoja style="left:640px;top:566px;width:246px;padding:16px 18px"><h2 style="font-size:18px">¿A qué concurso vas?</h2><div class="bot si"><span>Fuego lento</span></div><div class=bot><span>La última respuesta</span></div></div>`);marco(v,'Ocio')}

// 2. Tu casa
{const v=vista();v.style.background='linear-gradient(#26476e,#6f93bd 70%)';
 html(v,`<div class=num style="right:34px;top:40px;font-size:300px;color:#33567f">34</div>`);
 let s=[...Array(40)].map(()=>o(az()*1440,az()*330,1.6,1.6,'#fff')).join('')+o(120,170,42,42,'#fdf3cf')+p('M0 700Q400 660 800 700T1440 690V900H0Z','#2f6a56');
 const sala=(x,y,w,h,c,sl)=>r(x,y,w,h,c)+r(x,y+h-26,w,26,sl);
 s+=p('M90 280L520 96L950 280Z','#8e3730')+r(104,270,832,530,'#f3e6cf')+r(700,130,50,90,'#7a2f29');
 s+=p('M270 268L520 160L770 268Z','#c7d8e6');
 s+=sala(122,288,392,236,'#b9d3ea','#a07650')+sala(530,288,388,236,'#f6d1c4','#a07650')+sala(122,542,470,250,'#f4deb0','#8b6443')+sala(608,542,310,250,'#cfe3cd','#d9dfe2');
 s+=r(936,560,320,240,'#dfe7ec')+p('M926 560H1266L1240 520H936Z','#5b7288')+r(956,588,280,212,'#46596b');
 // dormitorio
 s+=r(330,310,120,96,'#24466b',4)+o(425,335,11,11,'#fdf3cf')+r(318,306,16,120,'#e9875f',3)+r(446,306,16,120,'#e9875f',3)+r(150,396,160,102,'#7a5135',10)+r(164,420,60,34,'#fff',12);
 // cuarto de la niña
 s+=[0,1,2,3].map(i=>o(570+i*86,318+i%2*10,9,9,['#f0c04f','#5d7fb5','#e2574c','#3f8f63'][i])).join('')+l('M532 304Q720 340 916 304','#8b6443',2)+r(560,350,76,60,'#fff',3)+p('M566 404L590 372L606 390L618 380L630 404Z','#79b67b')+o(618,366,7,7,'#f0c04f')+r(800,420,96,78,'#5d7fb5',6)+[0,1,2].map(i=>r(812+i*26,430,20,28,['#f0c04f','#e2574c','#fff'][i],2)).join('')+o(850,484,10,10,'#fff');
 // salon: cuadro
 s+=`<g transform="translate(-68 6)">${r(496,552,86,72,'#7a5320',3)+r(503,559,72,58,'#8fc7e8')+p('M503 617V600Q526 580 545 594T575 590V617Z','#3f8f63')+o(560,572,6,6,'#ffe07a')}</g>`+r(142,640,54,126,'#7a5135',4)+[0,1,2].map(j=>[0,1,2,3].map(i=>r(148+i*11,650+j*38,8,28,['#e2574c','#5d7fb5','#f0c04f','#3f8f63'][(i+j)%4])).join('')).join('')+l('M560 766V626','#46596b',5)+p('M536 630H584L574 590H546Z','#ffe07a')+o(560,650,60,50,'#ffe07a30');
 // cocina
 s+=r(626,560,120,60,'#fff',4)+r(756,560,146,60,'#fff',4)+r(690,585,4,16,'#889')+r(764,585,4,16,'#889')+r(860,630,46,136,'#e7eef2',6)+l('M868 670V700','#889',4);
 // coche
 s+=`<g transform="translate(985 690) scale(1.7)">${p('M12 24Q24 0 46 0H84Q104 2 114 24Z','#d8434e')}${p('M28 22Q36 7 48 7H62V22ZM68 7H82Q94 9 101 22H68Z','#cfe9f7')}${r(0,22,130,26,'#d8434e',10)}${o(28,48,13,13,'#1a2733')}${o(102,48,13,13,'#1a2733')}${o(28,48,5,5,'#c9d6df')}${o(102,48,5,5,'#c9d6df')}</g>`+arbol(48,792,1.5,'#3a7f5c')+arbol(1340,790,1.7,'#3a7f5c');
 capa(v,s);
 cara(v,el,322,584,122);cara(v,Y,218,580,126,34);cara(v,nina,676,366,100,7);cara(v,madre,704,584,118);
 capa(v,r(212,712,250,54,'#2e8f86',14)+r(200,700,34,68,'#23756d',14)+r(440,700,34,68,'#23756d',14)+r(334,716,4,48,'#23756d')
  +r(150,456,164,42,'#5d7fb5',8)+r(652,468,136,30,'#8b6443',4)+r(662,498,10,0,'#8b6443')
  +r(620,716,236,50,'#4d7f73',4)+r(614,708,248,12,'#f8fbfe',4)+r(640,690,40,18,'#46596b',5)+l('M634 694H640M680 694H690','#46596b',5)
  // perro
  +`<g transform="translate(496 712)">${o(24,30,30,18,'#c98843')}${r(0,36,9,20,'#c98843',4)}${r(38,36,9,20,'#c98843',4)}${o(54,10,17,16,'#c98843')}${o(67,16,9,7,'#e8b679')}${o(73,13,3,3,'#222')}${o(57,6,2.5,2.5,'#222')}${p('M42 -2Q34 10 42 20Q48 12 48 0Z','#8a5527')}${l('M-4 26Q-18 14 -12 4','#c98843',7)}</g>`);
 et(v,282,732,'Vera');et(v,392,722,'Marcos','Tu pareja');et(v,832,372,'Lucía','7 años');et(v,763,728,'Isabel','Ha venido a verte');et(v,524,664,'Canela');et(v,1096,622,'Tu coche','8.400 €');et(v,471,514,'Paisaje sin título','',1);
 html(v,`<div class=hoja style="left:1010px;top:330px;width:380px"><h2>Paisaje sin título</h2><p>Lo compraste en una subasta. Vale unos 6.300 €.</p><div class="bot si"><span>Comprobar si es auténtico</span><b>189 €</b></div><div class=bot><span>Llevarlo a subasta</span></div></div>`);marco(v,'Dinero')}

// 3. Una decisión convertida en escena
{const v=vista();v.style.background='#1c2147';
 let s=r(0,0,1440,900,'#1f2552')+[130,420,720,1020,1310].map((x,i)=>p(`M${x-12} 0L${x-130} 640H${x+130}L${x+12} 0Z`,['#ff9f6b22','#ffe07a26','#ffffff20','#ffe07a26','#ff9f6b22'][i])).join('')+[130,420,720,1020,1310].map(x=>r(x-26,0,52,26,'#0d1130',6)).join('');
 s+=r(0,330,1440,300,'#2c3370')+[0,1,2,3,4,5,6,7,8].map(i=>r(i*170+10,350,150,260,'#343c80',10)).join('')+r(490,96,460,104,'#e2574c',52)+t(720,167,'FUEGO LENTO','#fff',52,'font-stretch="112%"');
 s+=o(200,560,120,190,'#ff9f6b12')+p('M0 610H1440V900H0Z','#3d2a4d');
 capa(v,s);
 const [a,b,c]=otros;cara(v,a,480,262,150);cara(v,b,645,250,150);cara(v,c,810,262,150);
 capa(v,p('M450 430H990L1020 560H420Z','#f0c04f')+r(440,420,560,18,'#ffe7a3',6)+t(720,506,'EL JURADO','#7a5320',30));
 cara(v,Y,60,300,330,34);
 const plato=(x,y,e,q)=>`<g transform="translate(${x} ${y}) scale(${e})">${o(0,26,150,30,'#0003')}${o(0,12,146,34,'#d5dfe6')}${o(0,6,146,34,'#fff')}${o(0,6,108,22,'#e6edf1')}${q}</g>`;
 capa(v,p('M-20 650H1460V800H-20Z','#c9d6df')+r(-20,640,1480,26,'#f8fbfe')+r(-20,690,1480,110,'#a9bac6')
 +plato(560,610,.9,p('M-88 2Q-84 -44 0 -48Q84 -44 88 2Q60 22 0 22T-88 2Z','#f3bd3f')+p('M-88 2Q-84 -44 0 -48Q84 -44 88 2Q40 -18 0 -18T-88 2Z','#ffd968')+o(-30,-30,12,5,'#c98225')+o(26,-34,16,5,'#c98225')+o(4,-22,8,3,'#c98225'))
 +plato(860,610,.9,p('M-62 10L-70 -46H70L62 10Q0 26 -62 10Z','#fff','stroke="#c9d6df" stroke-width="2"')+[-48,-24,0,24,48].map(x=>l(`M${x} -40L${x*.9} 8`,'#d5dfe6',3)).join('')+p('M-74 -44Q-84 -92 -40 -92Q-10 -118 24 -98Q76 -102 74 -44Z','#f0b45b')+p('M-60 -72Q-30 -98 10 -92Q40 -96 60 -76Q20 -84 -10 -76T-60 -72Z','#ffd58c'))
 +plato(1160,610,.9,p('M-100 4Q-104 -26 -60 -26Q-40 -44 0 -30Q50 -46 72 -24Q108 -18 98 6Q60 24 0 20T-100 4Z','#fffdf6')+o(-42,-10,27,16,'#f5a623')+o(42,-10,27,16,'#f5a623')+o(-50,-16,8,4,'#ffe3a0')+o(34,-16,8,4,'#ffe3a0')));
 et(v,560,676,'Una tortilla perfecta','Segura');et(v,860,676,'Un suflé','Arriesgado','1');et(v,1160,676,'Huevos fritos con historia','Depende de tu carisma');
 html(v,`<div class=hoja style="left:1040px;top:236px;width:340px"><h2>Primera prueba: un plato con huevos en veinte minutos</h2><p>Toca el plato que vas a presentar.</p></div><div style="position:absolute;right:28px;top:22px;color:#fff;font-weight:700;font-size:18px;background:#0a2a45;border-radius:22px;padding:9px 18px">Prueba 1 de 5</div>`);marco(v,'Ocio')}

// 4. Álbum de tu vida
{const v=vista();v.style.background='#b98d62';
 let s='';for(let i=0;i<9;i++)s+=r(0,i*100,1440,98,i%2?'#b48659':'#bd9166')+l(`M${az()*300} ${i*100+50}Q700 ${i*100+20+az()*60} 1440 ${i*100+50}`,'#a5784c55',2);
 s+=r(70,92,1300,690,'#6e2f36',16)+r(92,104,628,664,'#f6f1e6',6)+r(720,104,628,664,'#f6f1e6',6)+`<defs><linearGradient id=g><stop offset=0 stop-color="#0000"/><stop offset=.5 stop-color="#0003"/><stop offset=1 stop-color="#0000"/></linearGradient></defs>`+r(680,104,80,664,'url(#g)');capa(v,s);
 const foto=(x,y,w,h,g,fondo,quien,txt,edad)=>{const d=document.createElement('div');d.style.cssText=`position:absolute;left:${x}px;top:${y}px;width:${w}px;background:#fff;padding:10px 10px 12px;transform:rotate(${g}deg);box-shadow:0 5px 14px #3a241255`;d.innerHTML=`<div style="position:relative;overflow:hidden;height:${h}px;width:${w-20}px"><svg width="${w-20}" height="${h}" style="position:absolute" viewBox="0 0 200 ${200*h/(w-20)}">${fondo}</svg></div><div style="display:flex;justify-content:space-between;gap:8px;font-size:15px;line-height:1.25;margin-top:9px"><strong style="font-weight:650">${txt}</strong><b style="font-weight:800">${edad}</b></div>`;v.append(d);for(const [id,X,Y2,W,E] of quien){const c=cara(d.firstElementChild,id,X,Y2,W,E);c.style.position='absolute'}};
 const cielo=(c1,c2)=>r(0,0,200,300,c1)+c2;
 foto(122,136,236,196,-3,cielo('#f7dbe2',[...Array(12)].map((_,i)=>o(12+i%4*58,18+(i/4|0)*46,5,5,'#fff')).join('')+r(0,130,200,60,'#e9b3c0')),[[Y,48,60,118,0]],'Llegas a casa',0);
 foto(404,126,268,190,2,cielo('#a9d6f0',r(20,50,160,100,'#e3a45c')+p('M10 52L100 14L190 52Z','#a35a35')+[34,66,120,152].map(x=>r(x,70,18,24,'#fff')).join('')+r(0,140,200,60,'#8fc58b')),[[Y,28,52,112,6],[otros[4],128,62,102,6]],'Primer día de colegio',6);
 foto(134,424,262,206,2,cielo('#22304a',[...Array(26)].map(()=>o(az()*200,az()*170,az()*3+1.5,az()*3+1.5,['#ffe07a','#ff8fa3','#8cc4ee'][az()*3|0])).join('')),[[otros[0],-6,66,112,17],[Y,68,50,124,17],[otros[3],150,70,106,17]],'Baile de fin de curso',17);
 foto(438,424,228,206,-3,cielo('#cfe3f2',r(0,0,200,46,'#5d7fb5')+t(100,32,'GRADUACIÓN','#fff',21)+r(0,150,200,50,'#5d7fb5')),[[Y,38,52,134,22]],'Terminas la carrera',22);
 foto(752,126,322,250,-2,cielo('#bfe2f7',p('M0 100Q100 80 200 104V200H0Z','#8fc58b')+l('M20 200V56Q100 -8 180 56V200','#fff',7)+[...Array(17)].map((_,i)=>{const a=Math.PI*(i/16);return o(100-82*Math.cos(a),62-42*Math.sin(a),8,8,['#fff','#e9b3c0','#d8434e'][i%3])}).join('')),[[el,150,72,160,31],[Y,24,84,150,30]],'Te casas con Marcos',30);
 foto(1112,142,206,186,3,cielo('#ffe7b8',r(0,130,200,60,'#e3a45c')+r(120,20,60,60,'#fff')+r(124,24,52,52,'#8cc4ee')),[[nina,40,48,112,0]],'Nace Lucía',31);
 foto(1096,430,228,206,-2,cielo('#8cc4ee',p('M0 150L60 60L104 116L140 76L200 150V200H0Z','#5b7f9e')+p('M42 88L60 60L78 86L60 92Z','#fff')+r(0,140,200,60,'#79b67b')),[[Y,42,46,128,34]],'Viaje a los Alpes',34);
 html(v,`<div style="position:absolute;left:768px;top:486px;width:290px;height:230px;border:3px dashed #a9967a;border-radius:8px;display:grid;place-content:center;text-align:center;padding:24px;color:#5b4a35;font-weight:600;font-size:17px">La próxima foto depende de lo que hagas este año</div>`);
 marco(v,'Perfil')}

// 5. Sala de subastas
{const v=vista();
 let s=r(0,0,1440,900,'#7d2f3a')+[...Array(13)].map((_,i)=>r(i*120,0,60,480,'#873743')).join('')+r(0,440,1440,460,'#5a3a2a')+r(0,424,1440,18,'#c9a052');
 s+=[300,1140].map(x=>r(x-62,150,124,150,'#c9a052',4)+r(x-50,162,100,126,x<700?'#24466b':'#3f5d4a')+(x<700?o(x,215,26,34,'#e9c9a8')+p(`M${x-44} 288Q${x} 226 ${x+44} 288Z`,'#1a2733')+p(`M${x-28} 214Q${x-26} 174 ${x} 176T${x+28} 214Q${x+12} 196 ${x-28} 214Z`,'#d9d3c8')+o(x-10,214,3,3,'#222')+o(x+10,214,3,3,'#222')+l(`M${x-7} 232Q${x} 236 ${x+7} 232`,'#8a4a3a',2):p(`M${x-50} 288V240Q${x-10} 214 ${x+10} 236T${x+50} 230V288Z`,'#8fc58b'))).join('');
 s+=l('M720 0V70','#c9a052',5)+l('M620 118Q720 190 820 118','#c9a052',7)+[620,670,720,770,820].map((x,i)=>r(x-5,[92,118,126,118,92][i],10,26,'#fff',3)+o(x,[82,108,116,108,82][i],8,13,'#ffe07a')).join('')+o(720,120,250,130,'#ffe07a18');
 capa(v,s);
 const pala=(x,y,n,c='#f8fbfe',f='#0a2a45',e=1)=>`<g transform="translate(${x} ${y}) scale(${e})">${r(-6,30,12,72,'#8b6443',5)}${o(0,0,40,40,c)}${t(0,12,n,f,34)}</g>`;
 const fila=[[20,1],[330,2],[480,3],[925,4],[1085,5],[1240,6]];fila.forEach(([x,i])=>cara(v,otros[i+3],x,300+(i%2)*10,136));
 capa(v,pala(312,346,'12')+pala(1078,326,'31','#ffe07a')+[...Array(8)].map((_,i)=>p(`M${i*180+6} 640V478Q${i*180+90} 440 ${i*180+174} 478V640Z`,'#9c3f4b')+p(`M${i*180+20} 640V490Q${i*180+90} 460 ${i*180+160} 490V640Z`,'#b34d5a')).join('')+r(0,600,1440,300,'#4a2f22'));
 cara(v,Y,560,350,300,34);
 capa(v,pala(872,452,'7','#8cc4ee','#0a2a45',1.35)
  +r(0,690,1440,120,'#3a2419')+r(0,682,1440,14,'#c9a052')
  +o(230,694,130,16,'#0004')+r(130,650,200,44,'#c9a052',5)+r(150,600,160,54,'#24466b',4)
  +`<g transform="translate(230 505)">${o(0,0,84,84,'#8a6420')}${o(0,0,76,76,'#e3bb5c')}${o(0,0,60,60,'#fffaf0')}${[...Array(12)].map((_,i)=>`<g transform="rotate(${i*30})">${r(-2,-54,4,i%3?8:14,'#0a2a45')}</g>`).join('')}${l('M0 0L-22 -26M0 0L34 -18','#0a2a45',5)}${o(0,0,6,6,'#d8434e')}${r(-10,-104,20,20,'#c9973a',4)}${l('M-16 -108A18 18 0 1 1 16 -108','#c9973a',7)}</g>`
  +`<g transform="translate(420 742) rotate(-8)">${r(0,0,96,14,'#8b6443',7)}${r(74,-26,40,66,'#a87a50',8)}${r(74,-14,40,7,'#c9a052')}${r(74,22,40,7,'#c9a052')}</g>`);
 et(v,230,706,'Reloj de bolsillo de un maquinista','Entre 7.000 € y 10.500 €');et(v,404,266,'Se retira');et(v,1000,270,'Ofrece 5.700 €');et(v,710,734,'Tú','Te quedan 21.300 €',1);
 html(v,`<div class=hoja style="left:1000px;top:520px;width:396px"><p style="margin:0">Va por</p><div style="font-size:52px;font-weight:850;font-stretch:108%;line-height:1.05">5.700 €</div><div class="bot si"><span>Levantar la pala</span><b>6.100 €</b></div><div class=bot><span>Subir fuerte</span><b>7.200 €</b></div></div>`);marco(v,'Dinero')}
document.title='listo';
