/** Los dibujos de los sectores de trabajo: más realistas que el resto, con volumen, brillos y sombras, en un lienzo de 128 × 128.
 *  Cada uno se entrega como imagen suelta, para que sus degradados no se mezclen con los de otro. */
import type { Sector } from '../../datos/oficios';
import type { Estampa } from './base';

let numero = 0, defs = '';
const paradas = (c: string[]) => c.map((k, i) => `<stop offset="${i / (c.length - 1)}" stop-color="${k}"/>`).join('');
const lineal = (x: number, y: number) => (...c: string[]) => { const id = `g${++numero}`; defs += `<linearGradient id="${id}" x1="0" y1="0" x2="${x}" y2="${y}">${paradas(c)}</linearGradient>`; return `url(#${id})`; };
/** Degradados: de arriba abajo, de lado, en diagonal y de bola. */
const V = lineal(0, 1), H = lineal(1, 0), D = lineal(1, 1);
const R = (...c: string[]) => { const id = `g${++numero}`; defs += `<radialGradient id="${id}" cx=".35" cy=".3" r=".8">${paradas(c)}</radialGradient>`; return `url(#${id})`; };
const r = (x: number, y: number, w: number, h: number, f: string, q = 0, e = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${q}" fill="${f}" ${e}/>`;
const p = (d: string, f: string, e = '') => `<path d="${d}" fill="${f}" ${e}/>`;
const l = (d: string, c: string, w: number, e = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${e}/>`;
const o = (x: number, y: number, a: number, b: number, f: string, e = '') => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${e}/>`;
const s = (k: number, f: (i: number) => string) => Array.from({ length: k }, (_, i) => f(i)).join('');
const en = (x: number, y: number, e: number, c: string, g = 0) => `<g transform="translate(${x} ${y}) rotate(${g}) scale(${e})">${c}</g>`;
const t = (x: number, y: number, c: string, f: string, z: number, e = '') => `<text x="${x}" y="${y}" fill="${f}" font-size="${z}" text-anchor="middle" font-family="Segoe UI, Helvetica, Arial, sans-serif" font-weight="700" ${e}>${c}</text>`;
const B = 'filter="url(#b)"', B2 = 'filter="url(#b2)"', SO = 'filter="url(#so)"';
const suelo = (x = 64, a = 38, y = 110) => o(x, y, a, 5, '#0a1a2a55', B2);
const luz = (d: string, w = 3, a = 0.7) => l(d, `rgba(255,255,255,${a})`, w, B);
/** Un grupo con su sombra. */
const gr = (c: string) => `<g ${SO}>${c}</g>`;
// Materiales.
const acero=()=>V('#f8fbfd','#b9c4cd','#7d8a96','#cdd6dd');
const aceroH=()=>H('#8996a1','#f4f8fa','#a9b5be','#6d7a86');
const oro=()=>V('#ffe9a0','#f0b63a','#b97a12','#f3c65a');
const oroH=()=>H('#a86c10','#ffe9a0','#e3a42c','#9a610c');
const madera=()=>V('#c98d52','#9c6330','#7a4820');
const moneda=(x: number, y: number, k = 1)=>en(x,y,k,p('M-18 0V6A18 6 0 0 0 18 6V0Z',oroH())+s(11,i=>r(-15+i*3,2+Math.sqrt(Math.max(0,1-((-15+i*3)/18)**2))*4,.8,5,'#8a570a88'))+o(0,0,18,6,V('#ffefb0','#e9ac34'))+o(0,0,13,4,'none','stroke="#b97a12" stroke-width="1"'));
const engranaje=(R1: number, k: number, f: string, f2: string, h: number)=>{let d='';for(let i=0;i<k;i++){const a=(j: number)=>((i+j)/k)*Math.PI*2,q=(rr: number,j: number)=>`${(Math.cos(a(j))*rr).toFixed(1)} ${(Math.sin(a(j))*rr).toFixed(1)}`;d+=(i?'L':'M')+q(R1,0)+'L'+q(R1*1.24,.1)+'L'+q(R1*1.24,.36)+'L'+q(R1,.46)+`A${R1} ${R1} 0 0 1 ${q(R1,1)}`}return p(d+'Z',f)+o(0,0,R1*.8,R1*.8,f2)+o(0,0,R1*.74,R1*.74,f)+s(5,i=>en(0,0,1,o(0,-R1*.5,R1*.13,R1*.13,'#33404b'),i*72))+o(0,0,h+2,h+2,f2)+o(0,0,h,h,'#33404b')};
const corazon=(f: string)=>p('M0 26C-40 -2 -28 -28 -12 -28C-4 -28 0 -22 0 -18C0 -22 4 -28 12 -28C28 -28 40 -2 0 26Z',f);
const rueda=(x: number, y: number, a: number)=>o(x,y,a,a,V('#3a434b','#14191e'))+o(x,y,a*.58,a*.58,acero())+o(x,y,a*.22,a*.22,'#4a5560')+s(5,i=>en(x,y,1,o(0,-a*.4,a*.09,a*.09,'#4a5560'),i*72));
const mascara=(a: string, b: string, c: string, feliz: boolean)=>p('M-26 -30Q0 -22 26 -30Q30 8 0 34Q-30 8 -26 -30Z',R(a,b,c))+(feliz?p('M-16 -10Q-10 -18 -4 -10Q-10 -13 -16 -10ZM4 -10Q10 -18 16 -10Q10 -13 4 -10Z','#1d242b')+p('M-14 4Q0 12 14 4Q10 22 0 22T-14 4Z','#1d242b'):p('M-16 -8Q-10 -14 -4 -12Q-8 -5 -16 -8ZM16 -8Q10 -14 4 -12Q8 -5 16 -8Z','#1d242b')+p('M-10 18Q0 4 10 18Q0 12 -10 18Z','#1d242b'))+luz('M-20 -22Q-22 -4 -14 10',3,.6);

const DIBUJOS: Record<Sector, [fondo: [string, string], dibujo: () => string]> = {
  // Bolsa de tienda
  comercio: [['#ffe3c7', '#f3b98a'], ()=>suelo()+gr(p('M30 42H88L94 108H24Z',H('#e9c79a','#d3a56d','#c4935a'))+p('M88 42L104 48L108 102L94 108Z',V('#b07f49','#8f6233'))+p('M88 42L104 48L101 78L94 108Z','#a8763f')+r(30,42,58,5,'#0002')+l('M44 48V34Q44 18 59 18T74 34V48','#7a4e24',4)+l('M44 46V34Q44 19 59 19','#b98650',1.5)+o(44,50,2.5,2.5,'#5b3816')+o(74,50,2.5,2.5,'#5b3816')+o(59,76,15,15,'#c8303c')+p('M51 72H67L65.5 84H52.500Z','#fff')+l('M55 72Q55 66 59 66T63 72','#fff',2)+luz('M33 48L28 102',3,.4))],
  // Campana de plata
  hosteleria: [['#f6e0d2', '#c99a80'], ()=>suelo(64,50,104)+gr(o(64,96,50,8,acero())+o(64,94,46,5.5,'#e9eff3')+p('M22 92Q24 40 64 40T106 92Z',H('#8b98a4','#fbfdfe','#c0cbd3','#7c8994','#dfe6eb'))+r(20,88,88,7,acero(),3)+o(64,34,7,7,R('#fff','#c4ced6','#76838e'))+luz('M34 84Q34 58 52 49',5,.9))+l('M46 26Q42 20 46 14T46 4M64 20Q60 14 64 8M82 26Q78 20 82 14T82 4','#ffffffcc',3.5,B)],
  // Maleta
  turismo: [['#d3eefb', '#8cc6e6'], ()=>suelo()+gr(r(50,8,4,24,aceroH(),1)+r(76,8,4,24,aceroH(),1)+r(46,6,38,7,V('#4d5862','#262e35'),3)+r(30,28,70,74,H('#d9603a','#f08a5b','#d2552f','#a33a1b'),9)+s(6,i=>r(39+i*10,31,3,68,'#0000001f',1.5)+r(41.5+i*10,31,1.200,68,'#ffffff3a'))+r(30,60,70,4,'#0003')+[[38,38],[86,38],[38,92],[86,92]].map(([x,y])=>'').join('')+r(28,26,14,14,acero(),5)+r(88,26,14,14,acero(),5)+r(28,90,14,14,acero(),5)+r(88,90,14,14,acero(),5)+en(66,80,1,r(-14,-9,28,18,'#fdf6e3',2)+r(-14,-9,28,5,'#2f6fae')+t(0,6,'ROMA','#1f3b57',8),-8)+o(42,106,5,5,'#2a3138')+o(88,106,5,5,'#2a3138')+luz('M35 40V88',3,.5))],
  // Archivadores
  oficina: [['#e7ecf0', '#b9c5cf'], ()=>suelo(64,46)+gr(([['#d3473f','#8f221e'],['#2f73b8','#173f6c'],['#3c9a62','#1b5a35']] as const).map(([a,b],i)=>en(20+i*28,18,1,r(0,0,27,88,H(b,a,a,b),3)+r(4,10,19,26,V('#fffdf5','#e3dcc8'),1.5)+l('M8 18H19M8 24H19M8 30H15','#7f8890',1.600)+o(13.5,68,7,7,acero())+o(13.5,68,4,4,'#20262c')+luz('M4 4V84',2,.35))).join(''))],
  // Monedas de oro
  finanzas: [['#dff3e2', '#97cda4'], ()=>suelo(64,46)+gr(s(4,i=>moneda(36,96-i*7))+s(9,i=>moneda(66+(i%2),96-i*7))+s(6,i=>moneda(96,96-i*7))+en(34,48,1,o(0,0,17,17,oro())+o(0,0,13.5,13.5,R('#fff0b4','#f0b63a','#c5851c'))+t(0,7,'€','#8a570a',20)+luz('M-11 -8Q-6 -14 2 -14',2.5,.9),-10))],
  // Fonendoscopio
  sanidad: [['#dff1f5', '#9fcfda'], ()=>suelo(66,40)+gr(l('M36 16Q26 18 28 40Q30 66 50 68T74 40Q76 18 66 16','#1c2b3c',6.5)+l('M35 17Q26 20 29 42Q31 62 50 65','#6b87a3',1.5)+o(37,15,4,4,acero())+o(65,15,4,4,acero())+l('M50 68V84Q52 106 72 104T94 82V72','#1c2b3c',6.5)+l('M48.5 72V84Q50 102 66 103','#6b87a3',1.5)+o(94,60,16,16,acero())+o(94,60,12,12,R('#fff','#cbd6de','#8593a0'))+o(94,60,7,7,V('#dfe7ec','#a8b4be'))+luz('M84 52Q88 47 95 47',2.5,.95))],
  // Corazón en la mano
  cuidados: [['#ffe4e4', '#f0acac'], ()=>suelo(64,42)+gr(en(66,40,1.05,corazon(R('#ff9a94','#e23b43','#9a1420'))+luz('M-20 -12Q-18 -21 -10 -22',4,.8))+p('M10 82Q30 70 46 76L68 80Q76 82 74 88Q72 92 62 91L50 90L70 92L100 74Q110 70 112 77Q112 82 104 88L78 106Q70 110 58 108L34 104L10 106Z',V('#f3c6a2','#dd9f74','#b87549'))+l('M50 90Q62 92 72 90','#a8643a',1.5)+r(4,78,14,32,V('#4a90c9','#255f94'),2)+luz('M24 78Q36 75 46 80',2.5,.5))],
  // Pizarra
  educacion: [['#fbeecb', '#e3c178'], ()=>suelo(64,46)+gr(l('M34 84L24 110M94 84L104 110M64 84V108',madera(),5)+r(12,16,104,70,madera(),4)+r(18,22,92,58,D('#2f6b52','#1e4a39'),1)+t(48,44,'a² + b² = c²','#f2f7f0',12,'opacity=".92"')+l('M78 70H100L78 48Z','#f5d977',2)+l('M28 56H60M28 64H52','#e9f2ec99',2)+r(30,80,68,5,V('#d9a267','#8f5a29'),1)+r(40,77,14,3.5,'#fff',1)+r(58,77,9,3.5,'#f7b6c4',1)+p('M20 24H60L34 78H20Z','#ffffff10'))],
  // Engranajes
  ingenieria: [['#dde6ee', '#9db0c1'], ()=>suelo(64,44,112)+gr(en(48,50,1,engranaje(27,11,D('#eef3f6','#9aa7b2','#66737f'),'#5d6a75',8),6)+en(88,84,1,engranaje(18,9,D('#ffe3a0','#d99a2f','#8f5c10'),'#7a4d0c',5),12)+luz('M28 38Q34 28 46 26',3,.8))],
  // Portátil
  tecnologia: [['#dcdffa', '#9ea6dc'], ()=>suelo(64,54,106)+gr(r(24,24,80,56,V('#4a545d','#1d242a'),5)+r(28,28,72,47,D('#1b2f4d','#0d1728'),2)+([['#ff8f7a',34,18],['#7fd6ff',40,26],['#c4a3ff',46,16],['#8fe6a2',40,34],['#ffd36e',34,24]] as const).map(([c,x,w],i)=>r(x,34+i*7,w,3,c,1.5)+r(x+w+4,34+i*7,w*.5,3,'#dfe7ef99',1.5)).join('')+p('M28 28H66L44 75H28Z','#ffffff12')+p('M14 84L24 79H104L114 84V90Q114 94 108 94H20Q14 94 14 90Z',V('#e9eef2','#9aa6b0'))+r(14,84,100,2,'#fff9')+r(54,84,20,3.5,'#818d97',1.700))],
  // Fábrica
  industria: [['#cfdfe9', '#8aa6b9'], ()=>suelo(64,54)+o(40,14,12,8,'#ffffffcc',B)+o(54,8,16,9,'#ffffffaa',B)+o(76,16,10,7,'#ffffffbb',B)+gr(p('M30 26H42L45 74H27Z',H('#7c3a2a','#c9705a','#8f4635'))+r(28,34,16,5,'#f0e6df')+p('M62 34H73L76 74H59Z',H('#7c3a2a','#c9705a','#8f4635'))+r(60,42,15,5,'#f0e6df')+p('M12 108V68L38 54V68L64 54V68L90 54V68L116 54V108Z',V('#b9c5ce','#7d8b97'))+p('M38 54V68L12 68ZM64 54V68H38ZM90 54V68H64ZM116 54V68H90Z','#5f6d79')+s(6,i=>r(18+i*16,76,11,10,V('#ffe9a6','#f0b545'),1)+l(`M${23.5+i*16} 76V86`,'#8a6a2a',1))+r(50,92,28,16,V('#4a5762','#2a333b'))+l('M50 96H78M50 100H78M50 104H78','#66747f',1))],
  // Casco de obra
  construccion: [['#cfe6f5', '#8db9d8'], ()=>suelo(64,50,102)+gr(p('M22 82Q20 34 64 32Q108 34 106 82Z',R('#fff1a8','#f7c32e','#c98a08'))+p('M54 33Q64 26 74 33V80H54Z',V('#ffe06a','#dda013'))+l('M54 34V80M74 34V80','#b97d0599',1.5)+l('M40 40Q34 56 34 80M88 40Q94 56 94 80','#b97d0588',2)+p('M10 82Q64 70 118 82Q120 92 110 94Q64 84 18 94Q8 92 10 82Z',V('#ffd84d','#c98a08'))+luz('M32 66Q34 46 48 40',5,.85))],
  // Llave y destornillador
  tecnicos: [['#e4e8eb', '#abb7c0'], ()=>suelo(64,40)+gr(en(64,62,1,p('M-7 -14V46Q-7 54 0 54T7 46V-14Q18 -20 18 -32Q18 -42 9 -48V-32L0 -26L-9 -32V-48Q-18 -42 -18 -32Q-18 -20 -7 -14Z',H('#7b8894','#f5f9fb','#a5b1bb','#6b7884'))+r(-2.5,-6,5,42,'#0000001c',2.5)+o(0,46,3.5,3.5,'#4a5560'),42)+en(64,62,1,r(-3,-52,6,52,aceroH(),1)+p('M-3 -52L-5 -60H5L3 -52Z','#8b98a3')+r(-5,-4,10,7,acero(),1)+p('M-9 4H9L11 14L9 48Q0 56 -9 48L-11 14Z',H('#8f1a1f','#ee5a52','#c62a2e','#7c1318'))+l('M-4 10V46M4 10V46','#0003',2),-42))],
  // Camión
  transporte: [['#d9e9f5', '#97bddb'], ()=>suelo(64,56,104)+gr(r(6,30,72,58,V('#fbfdfe','#c3ced6'),3)+r(6,58,72,9,V('#3f86c9','#1c4f88'))+s(6,i=>r(14+i*11,32,1,54,'#0000001a'))+p('M80 44H102Q107 44 110 50L120 68V90H80Z',V('#4e97d8','#1f5c9b'))+p('M88 50H101Q103 50 105 53L112 68H88Z',D('#d8effb','#7fb4d6'))+r(82,72,8,2.5,'#e3eaef',1)+r(114,74,6,7,V('#fff6c4','#f0c04f'),1)+r(6,86,112,7,'#2a323a',2)+rueda(26,94,11)+rueda(52,94,11)+rueda(100,94,11)+luz('M10 34H74',2,.8))],
  // Periódico
  comunicacion: [['#f6dedb', '#dca39b'], ()=>suelo(64,46)+gr(p('M22 26H98V104H28Q18 104 18 94V30Z',V('#fffefa','#dedacd'))+p('M98 38H108V96Q108 104 101 104H94Z',V('#e9e5d8','#bdb7a5'))+t(60,42,'NOTICIAS','#1d242b',14)+l('M28 47H92','#1d242b',1.5)+r(28,53,32,26,D('#7fb4d6','#3a6f96'),1)+p('M28 79L40 65L48 73L54 67L60 79Z','#3c7a52')+l('M66 55H92M66 60H92M66 65H88M66 70H92M66 75H84M28 85H92M28 90H92M28 95H76','#8f958f',1.700))],
  // Máscaras de teatro
  arte: [['#ecdcf5', '#bd9ad3'], ()=>suelo(64,42)+gr(l('M84 34Q104 40 98 66T108 100','#c62a2e',5)+l('M28 30Q14 46 22 66T14 98','#2f73b8',5)+en(82,64,1.080,mascara('#dfeaf5','#8fa9c2','#4d6880',false),12)+en(46,50,1.120,mascara('#fff3c4','#edb93e','#a86c10',true),-10))],
  // Balanza
  derecho: [['#e6ddd2', '#b5a18a'], ()=>suelo(64,32)+gr(r(42,102,44,7,oro(),3)+p('M56 102Q61 96 61 86V26H67V86Q67 96 72 102Z',oroH())+o(64,22,6,6,R('#fff3c4','#f0b63a','#a86c10'))+l('M22 34Q44 26 64 32T106 34',oro(),5)+l('M24 35L12 72M24 35L36 72M104 35L92 72M104 35L116 72','#a9740f',1.300)+p('M8 72H40Q38 84 24 84T8 72Z',V('#ffe08a','#b97a12'))+p('M88 72H120Q118 84 104 84T88 72Z',V('#ffe08a','#b97a12'))+o(24,72,16,3,'#8f5c10')+o(104,72,16,3,'#8f5c10'))],
  // Matraz
  ciencia: [['#d6f1ee', '#8fccc6'], ()=>suelo(64,38)+gr(p('M54 16H74V44L98 94Q102 106 90 107H38Q26 106 30 94L54 44Z','#ffffff80','stroke="#ffffffe0" stroke-width="2"')+p('M44 70H84L96 94Q99 104 90 105H38Q29 104 32 94Z',V('#5fd6c8','#127f8a'))+o(64,70,20.5,4,'#a5f2e6')+o(54,84,4,4,'#ffffff90')+o(70,92,5.5,5.5,'#ffffff70')+o(64,78,2.5,2.5,'#ffffffa0')+r(50,11,28,7,V('#fff','#c9d7df'),3.5)+luz('M58 24V46L42 82',3,.95))],
  // Medalla
  deporte: [['#dcefd6', '#9dc98e'], ()=>suelo(64,28,114)+gr(p('M34 6H54L72 50L58 58Z',H('#1f5c9b','#4e97d8'))+p('M94 6H74L56 50L70 58Z',H('#d8434e','#a3202a'))+p('M41 6H47L65 54L62 56Z','#fff')+o(64,78,29,29,oro())+o(64,78,24,24,R('#fff3c4','#f3bd42','#b97a12'))+o(64,78,24,24,'none','stroke="#a86c10" stroke-width="1"')+t(64,90,'1','#8a570a',33)+luz('M44 70Q50 57 63 55',3.5,.9))],
  // Tractor
  campo: [['#f3efc6', '#cfc774'], ()=>suelo(64,52,106)+gr(r(94,30,5,30,aceroH(),1)+p('M60 56H108Q114 56 114 64V84H56Z',V('#6cc36f','#2b7a35'))+p('M28 84L34 24H72V84Z',V('#58b05d','#256b2f'))+p('M38 30H67V56H35.500Z',D('#dff2fb','#8fc0d8'))+r(28,20,50,7,V('#ffd84d','#d58d0c'),3)+s(4,i=>l(`M${92+i*5} 62V76`,'#1b5a27',1.700))+r(108,62,7,7,V('#fff6c4','#f0c04f'),2)+o(38,84,24,24,V('#3a434b','#12171c'))+s(14,i=>en(38,84,1,r(-2.5,-26,5,6,'#1b2126',1),i*25.700))+o(38,84,13,13,V('#ffd84d','#d58d0c'))+o(38,84,4.5,4.5,'#7a4d0c')+rueda(98,94,13)+o(98,94,7,7,V('#ffd84d','#d58d0c')))],
  // Placa
  seguridad: [['#dbe4ef', '#94abc6'], ()=>suelo(64,32,114)+gr(p('M64 10Q82 22 104 22Q108 74 64 110Q20 74 24 22Q46 22 64 10Z',oro())+p('M64 18Q80 28 97 28.500Q99 70 64 101Q29 70 31 28.500Q48 28 64 18Z',D('#3f7fc0','#123a68'))+p('M64 34L71 51L89 52L75 63L80 81L64 71L48 81L53 63L39 52L57 51Z',R('#fff3c4','#f0b63a','#a86c10'))+luz('M37 34Q37 52 44 66',3,.55))],
  // Ayuntamiento
  publico: [['#d6e8f3', '#96bcd4'], ()=>suelo(64,56)+gr(r(63,3,2,18,aceroH())+p('M65 4H82V13H65Z',V('#e2574c','#b3202a'))+r(54,20,20,24,V('#f7eedb','#d3c4a2'))+o(64,31,7,7,'#fff','stroke="#8a7448" stroke-width="1.5"')+l('M64 31V27M64 31L67 33','#39434c',1.300)+p('M26 56L64 36L102 56Z',V('#e9dcc0','#bba97f'))+r(14,56,100,46,V('#fbf4e4','#d9caa8'))+s(6,i=>r(20+i*16.5,58,6.5,42,H('#c9b88f','#fffaf0','#cbbb94')))+s(5,i=>r(29+i*16.5,66,5.5,13,V('#7fb4d6','#3a6f96'),1)+r(29+i*16.5,84,5.5,11,V('#7fb4d6','#3a6f96'),1))+r(57,78,14,24,V('#7a4820','#4a250e'),1)+r(10,54,108,5,V('#fffaf0','#c9b88f'))+r(8,101,112,8,V('#efe4c9','#b7a67c')))],
  // Casco militar
  ejercito: [['#e6e6d6', '#b3b595'], ()=>suelo(64,48,102)+gr(p('M18 78Q16 30 64 28Q112 30 110 78Q100 84 90 82L38 82Q26 84 18 78Z',R('#a8b48a','#66754a','#38432a'))+p('M34 46Q46 38 54 48Q48 60 36 56ZM70 36Q88 34 92 46Q80 54 70 48ZM54 62Q70 56 78 66Q68 76 56 72ZM92 58Q104 56 106 68Q98 74 90 70ZM22 64Q32 60 36 70Q30 78 20 75Z','#2f3a2280')+p('M80 40Q90 42 92 46Q84 50 78 46ZM40 66Q50 64 52 70Q44 76 38 72Z','#8b7a4e90')+l('M20 74Q64 88 108 74','#2a3320',3.5)+l('M30 82Q36 106 64 106T98 82','#3a3324',4)+r(57,102,14,8,acero(),2)+luz('M30 58Q34 42 50 36',4,.5))],
  // Urna
  politica: [['#e3e0f3', '#aba4d3'], ()=>suelo(64,46)+gr(en(64,34,1,p('M-22 -28H22V20H-22Z',V('#fff','#dbe2e6'))+l('M-14 -18H14M-14 -11H14M-14 -4H6','#8f9ca6',2)+l('M-12 4L-7 9L2 -1','#2f8a49',3),-6)+p('M20 50H108L114 60H14Z',V('#eef4f7','#b7c5ce'))+r(42,52,44,5,'#2a323a',2.5)+r(18,60,92,48,'#d6ebf5c0',3,'stroke="#ffffffd0" stroke-width="2"')+([[30,92,-14],[52,96,8],[76,92,-6],[94,97,14],[42,82,20],[66,84,-18],[86,82,10]] as const).map(([x,y,a])=>en(x,y,1,r(-11,-7,22,14,V('#fff','#d8e0e5'),1)+l('M-11 -7L0 1L11 -7','#b2bec7',1),a)).join('')+r(18,60,92,48,'#cfe6f22a',3)+r(56,56,16,13,oro(),2)+o(64,62,2,2,'#5b3508')+luz('M24 66V100',3,.9))],
  // Tijeras y peine
  servicios: [['#fbe0ea', '#e2a5bd'], ()=>suelo(64,42)+gr(en(92,64,1,r(-9,-48,8,96,H('#2a323a','#66747f','#2a323a'),3)+s(20,i=>r(-2,-46+i*4.700,14,2.300,'#39434c',1)),10)+en(50,58,1,p('M-3 8L-9 -48Q-3 -52 2 -44L6 8Z',H('#8996a1','#fbfdfe','#aab7c1'))+p('M3 8L9 -48Q3 -52 -2 -44L-6 8Z',H('#c3ced6','#fff','#7b8894'))+o(0,4,3.5,3.5,'#4a5560')+l('M-3 10L-12 28M3 10L12 28',acero(),6)+o(-15,37,11,12,'none','stroke="#c62a2e" stroke-width="6"')+o(15,37,11,12,'none','stroke="#c62a2e" stroke-width="6"')+l('M-23 31Q-20 26 -14 26M7 31Q10 26 16 26','#ff9a94',1.800),-10))],
};

function imagen([fondo, dibujo]: [[string, string], () => string]): string {
  defs = ''; numero = 0;
  const f = V(...fondo), c = dibujo();
  return `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128"><defs>${defs}<filter id="b" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="1.1"/></filter><filter id="b2" x="-30%" y="-150%" width="160%" height="400%"><feGaussianBlur stdDeviation="3"/></filter><filter id="so" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="1" dy="2.5" stdDeviation="2" flood-color="#0a1a2a" flood-opacity=".35"/></filter></defs>${r(0, 0, 128, 128, f)}${c}</svg>`)}`;
}
type DeSector = `sector-${Sector}`;
export const SECTORES_ESTAMPA = Object.fromEntries(Object.entries(DIBUJOS).map(([k, x]) => [`sector-${k}`, ['', imagen(x)]])) as unknown as Record<DeSector, Estampa>;
/** El dibujo de un sector. */
export const deSector = (k: Sector): DeSector => `sector-${k}`;
