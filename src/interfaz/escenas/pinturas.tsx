/** Los cuadros que pinta el personaje: un boceto por tema y, encima, miles de pinceladas. Y la galería donde cuelgan. */
import { useEffect, useState } from 'react';
import { useFoto } from './revelado';

const rz = (n: number) => { let s = (n * 7919 + 13) % 2147483647; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
const G = (id: string, c: string[], x2 = 0, y2 = 1) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${c.map((k, i) => `<stop offset="${i / (c.length - 1)}" stop-color="${k}"/>`).join('')}</linearGradient>`;
type Boceto = (n: number) => string;
/* eslint-disable */
const [PAISAJE, MARINA, BODEGON, URBANO]: Boceto[] = [
 (n)=>{const q=rz(n);return G('a',['#27386b','#5b4a86','#c2607a','#f08c5c','#fbd08a'])+G('b',['#e79a63','#7a4a78','#22305c'])+'<rect width="480" height="230" fill="url(#a)"/><circle cx="318" cy="196" r="60" fill="#ffe3a0" opacity=".45"/><circle cx="318" cy="196" r="27" fill="#fff3cd"/>'+Array.from({length:14},()=>'<ellipse cx="'+q()*480+'" cy="'+(40+q()*110)+'" rx="'+(40+q()*70)+'" ry="'+(5+q()*9)+'" fill="'+['#f7a77b','#8a5a94','#ffd3a0','#d9738a'][q()*4|0]+'" opacity=".7"/>').join('')+'<path d="M0 216Q60 176 120 200T230 212L230 226H0z" fill="#4a3a6c"/><path d="M400 222Q430 192 480 188V226H390z" fill="#5d4373"/><rect y="222" width="480" height="138" fill="url(#b)"/>'+Array.from({length:44},()=>{const y=226+q()*90;return '<rect x="'+(318+(q()-.5)*(30+(y-222)*1.1)-20)+'" y="'+y+'" width="'+(18+q()*36)+'" height="3" fill="#ffe2a4" opacity=".85"/>'}).join('')+'<path d="M0 360V318Q90 296 170 322T330 344L360 360z" fill="#1c2242"/><path d="M96 262l44 6-6 12h-30z" fill="#1b1c36"/><path d="M116 262V196l30 58z" fill="#f4dfc2"/><path d="M112 262V210L92 254z" fill="#d8b59a"/>'},
 (n)=>{const q=rz(n);return G('a',['#8fb9cf','#dfe7df'])+G('b',['#3f97a0','#17627a','#0b3550'])+'<rect width="480" height="120" fill="url(#a)"/><ellipse cx="120" cy="60" rx="120" ry="26" fill="#f6f4ea"/><ellipse cx="350" cy="40" rx="150" ry="20" fill="#f1efe6"/><rect y="112" width="480" height="248" fill="url(#b)"/><path d="M0 250Q60 120 200 130Q300 140 330 214Q290 184 236 200Q180 220 190 280Q120 330 0 330z" fill="#1b7d88"/><path d="M60 200Q140 128 220 146Q180 160 150 200Q120 246 60 262z" fill="#5fc3b8"/><path d="M200 128Q306 132 334 216Q300 176 250 184Q220 150 200 128z" fill="#f7fbf5"/>'+Array.from({length:60},()=>'<circle cx="'+(210+q()*170)+'" cy="'+(170+q()*90)+'" r="'+(2+q()*8)+'" fill="#f4faf6" opacity=".8"/>').join('')+'<path d="M0 320Q120 280 240 310T480 296V360H0z" fill="#dcefe9"/><path d="M0 338Q140 306 260 332T480 322V360H0z" fill="#c9ac7d"/>'},
 (n)=>{const q=rz(n);const F=(x:number,y:number,r:number,c:string,d:string)=>Array.from({length:9},(_,i)=>'<ellipse cx="'+(x+Math.cos(i*.7)*r*.55)+'" cy="'+(y+Math.sin(i*.7)*r*.5)+'" rx="'+r*.5+'" ry="'+r*.4+'" fill="'+(i%2?c:d)+'"/>').join('')+'<circle cx="'+x+'" cy="'+y+'" r="'+r*.24+'" fill="#5a2a22"/>';return G('a',['#3a4f4a','#6d7f6a','#8c8468'],1,1)+G('v',['#dfe6ea','#7fa0b5','#33536b'],1,0)+'<rect width="480" height="360" fill="url(#a)"/><rect y="282" width="480" height="78" fill="#7a4b2c"/><rect y="282" width="480" height="9" fill="#b98352"/>'+Array.from({length:26},()=>'<ellipse cx="'+(130+q()*220)+'" cy="'+(70+q()*140)+'" rx="'+(10+q()*22)+'" ry="8" fill="'+['#4f7a45','#2f5534','#84a560'][q()*3|0]+'" transform="rotate('+(q()*90-45)+' 240 150)"/>').join('')+'<path d="M196 196H284Q306 258 270 312H210Q174 258 196 196z" fill="url(#v)"/><ellipse cx="240" cy="197" rx="44" ry="9" fill="#24404f"/><ellipse cx="292" cy="316" rx="80" ry="9" fill="#3b2113"/>'+F(180,120,40,'#d8433c','#a3262c')+F(296,104,44,'#f2b14e','#d97a2c')+F(240,72,36,'#f3ded3','#e0a9a4')+F(236,150,38,'#e5685a','#b8353a')+F(334,168,30,'#f3e2d0','#d9a99b')+F(146,184,28,'#f0c25c','#d98d34')+'<circle cx="368" cy="298" r="20" fill="#c9502f"/><circle cx="400" cy="306" r="17" fill="#d99a3a"/>'},
 (n)=>{const q=rz(n);const casa=(x:number,w:number,h:number,c:string,l:string)=>{let s='<rect x="'+x+'" y="'+(292-h)+'" width="'+w+'" height="'+h+'" fill="'+c+'"/><rect x="'+(x-4)+'" y="'+(286-h)+'" width="'+(w+8)+'" height="9" fill="'+l+'"/>';for(let y=306-h;y<250;y+=38)for(let k=x+10;k<x+w-14;k+=26)s+='<rect x="'+k+'" y="'+y+'" width="13" height="22" fill="'+(q()>.55?'#ffd98c':'#41566b')+'"/>';return s};return G('a',['#50678c','#a7a3ad','#efcf9f'])+G('b',['#8d7a70','#3b3c4c'])+'<rect width="480" height="300" fill="url(#a)"/>'+casa(-10,92,238,'#b5654a','#7a3d30')+casa(82,74,190,'#d6a466','#94683a')+casa(156,56,150,'#a9b2a0','#6d7768')+casa(276,58,156,'#c98e80','#8a564c')+casa(334,70,200,'#c9b184','#8b744a')+casa(404,90,250,'#8f4f45','#5d2f2b')+'<path d="M212 292H276L480 360H0z" fill="url(#b)"/><ellipse cx="244" cy="266" rx="32" ry="42" fill="#ffe6b4"/>'+[[150,300,34],[186,296,24],[318,302,36],[268,292,18]].map(([x,y,h])=>'<rect x="'+(x!-h!*.16)+'" y="'+(y!-h!)+'" width="'+h!*.32+'" height="'+h!+'" fill="#20222e"/><path d="M'+(x!-h!*.5)+' '+(y!-h!)+'Q'+x+' '+(y!-h!*1.6)+' '+(x!+h!*.5)+' '+(y!-h!)+'z" fill="'+(x===318?'#b8323a':'#272a38')+'"/>').join('')+Array.from({length:16},()=>'<rect x="'+(130+q()*220)+'" y="'+(306+q()*46)+'" width="26" height="3" fill="#f3c98a" opacity=".6"/>').join('')},
] as Boceto[];
/* eslint-enable */
const veces = (n: number, f: (i: number) => string) => Array.from({ length: n }, (_, i) => f(i)).join('');
/** Alguien de espaldas junto a una ventana. */
const RETRATO: Boceto = (n) => {
  const q = rz(n), ropa = ['#b5404a', '#2f6f8c', '#5a7a4a', '#c98a35'][(q() * 4) | 0]!, pelo = ['#2c1a12', '#6b3f22', '#c99a55', '#191a22'][(q() * 4) | 0]!;
  return `${G('a', ['#4a3a34', '#7d5f4c', '#a9825f'], 1, 0)}${G('b', ['#dcebf2', '#f7e3b8'])}${G('c', ['#f0c29a', '#c98a68'], 1, 0)}<rect width="480" height="360" fill="url(#a)"/><rect x="286" y="26" width="150" height="214" fill="#e9dcc6"/><rect x="298" y="38" width="126" height="190" fill="url(#b)"/><path d="M298 170Q340 140 372 166T424 158V228H298z" fill="#7fa07a"/><path d="M358 38v190M298 130h126" stroke="#e9dcc6" stroke-width="8"/><path d="M286 26Q270 130 288 250L262 250Q250 120 262 14z" fill="#d9b98a"/>
<path d="M84 360Q88 246 156 226L236 226Q306 250 312 360z" fill="${ropa}"/><path d="M100 360Q104 262 160 236L176 250Q140 290 142 360z" fill="#000" opacity=".22"/><path d="M176 190H222V240Q200 262 176 240z" fill="#c98a68"/><path d="M148 122Q146 58 204 56Q250 60 250 118Q256 134 246 144Q244 190 214 208Q178 210 160 176z" fill="url(#c)"/><path d="M140 150Q122 44 204 34Q262 36 256 100Q232 92 218 74Q200 104 172 110Q176 150 166 176Q172 220 150 246Q124 250 120 220Q138 190 140 150z" fill="${pelo}"/><path d="M204 118q12 -7 22 -1M238 116q7 -4 11 0" stroke="#4a2a1c" stroke-width="4" fill="none"/><ellipse cx="216" cy="127" rx="6" ry="4" fill="#33241f"/><ellipse cx="243" cy="126" rx="4" ry="4" fill="#33241f"/><path d="M232 128Q242 148 230 152M214 172Q226 180 238 170" stroke="#9a5544" stroke-width="4" fill="none"/>`;
};
const ABSTRACTO: Boceto = (n) => {
  const q = rz(n), P = [['#e2502f', '#f2b640', '#20497c', '#f3e6cc', '#1a1d2c'], ['#1f7a78', '#f0884a', '#f6dfb0', '#7a2a4a', '#152a3a'], ['#d9476a', '#3a56a8', '#f5cf4e', '#efe9df', '#232034']][(q() * 3) | 0]!;
  return `<rect width="480" height="360" fill="${P[3]}"/>${veces(9, (i) => `<path d="M${q() * 420} ${q() * 320}Q${q() * 480} ${q() * 360} ${120 + q() * 360} ${q() * 340}T${q() * 480} ${q() * 360}z" fill="${P[i % 5]}" opacity=".9"/>`)}${veces(4, (i) => `<circle cx="${60 + q() * 360}" cy="${50 + q() * 260}" r="${18 + q() * 44}" fill="${P[(i + 1) % 5]}"/>`)}${veces(6, () => `<path d="M${q() * 480} ${q() * 360}Q${q() * 480} ${q() * 360} ${q() * 480} ${q() * 360}" stroke="${P[4]}" stroke-width="${5 + q() * 9}" fill="none"/>`)}`;
};
/** Una puerta abierta en mitad del mar, con la luna dentro. */
const SURREALISTA: Boceto = (n) => {
  const q = rz(n), x = 150 + q() * 90;
  return `${G('a', ['#1d2a55', '#4d5f93', '#d99a8c', '#f4d3a0'])}${G('b', ['#7f8fae', '#2c4a6b', '#122338'])}<rect width="480" height="236" fill="url(#a)"/><rect y="230" width="480" height="130" fill="url(#b)"/>${veces(5, () => `<ellipse cx="${q() * 480}" cy="${40 + q() * 120}" rx="${50 + q() * 40}" ry="${10 + q() * 8}" fill="#f3e6df" opacity=".85"/>`)}<path d="M${x} 70H${x + 110}V276H${x}z" fill="#0c1230"/><circle cx="${x + 58}" cy="140" r="34" fill="#fbf1cf"/><circle cx="${x + 46}" cy="132" r="7" fill="#dccfa4"/><path d="M${x} 70V276H${x - 9}V60H${x + 119}V276H${x + 110}V70z" fill="#f2efe6"/><path d="M${x + 110} 70L${x + 178} 92V302L${x + 110} 276z" fill="#c23b3a"/><path d="M${x + 122} 92l44 14v66l-44 -10zM${x + 122} 182l44 12v74l-44 -14z" fill="#8f2529"/><circle cx="${x + 168}" cy="190" r="6" fill="#f0c65a"/><path d="M${x - 6} 280H${x + 116}L${x + 150} 360H${x - 40}z" fill="#f7dca0" opacity=".55"/><path d="M52 262q26 -34 60 -8l-6 20H60z" fill="#efe7da"/><path d="M80 262V196" stroke="#e8ddc8" stroke-width="4"/><path d="M84 200L84 250 118 246z" fill="#e88b5a"/>`;
};
const MINIMO: Boceto = (n) => {
  const q = rz(n), [a, b, c] = [['#ece3d3', '#c9563c', '#33424f'], ['#dfe5e2', '#e0a63a', '#24544f'], ['#f0dcd2', '#3c5a8a', '#5b2f3f']][(q() * 3) | 0]!, x = 130 + q() * 220;
  return `<rect width="480" height="360" fill="${a}"/><circle cx="${x}" cy="${120 + q() * 40}" r="${44 + q() * 26}" fill="${b}"/><path d="M0 ${250 + q() * 20}Q200 ${232 + q() * 20} 480 ${256 + q() * 16}V360H0z" fill="${c}"/>`;
};
const TEMAS: Record<string, Boceto> = { Paisaje: PAISAJE!, Marina: MARINA!, Bodegón: BODEGON!, Urbano: URBANO!, Retrato: RETRATO, Abstracto: ABSTRACTO, Surrealista: SURREALISTA, Mínimo: MINIMO };
/** Los temas de antes que ya no se ofrecen se pintan como el que más se parece. */
const PARECIDO: Record<string, string> = { Naturaleza: 'Bodegón', Digital: 'Abstracto', Político: 'Urbano' };

const ANCHO = 480, ALTO = 360, hechas = new Map<string, Promise<string>>(), TOPE = 40;
/** Se pinta a pinceladas sobre su boceto: primero anchas y luego finas. Se descansa de vez en cuando para no parar el juego. */
async function pintar(boceto: string, n: number): Promise<string> {
  const im = new Image();
  im.src = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${ANCHO}" height="${ALTO}" viewBox="0 0 480 360">${boceto}</svg>`)}`;
  await im.decode();
  const base = document.createElement('canvas'), lienzo = document.createElement('canvas');
  base.width = lienzo.width = ANCHO; base.height = lienzo.height = ALTO;
  const g = base.getContext('2d', { willReadFrequently: true })!, p = lienzo.getContext('2d')!, q = rz(n + 77);
  g.drawImage(im, 0, 0);
  p.drawImage(base, 0, 0);
  p.lineCap = 'round';
  const d = g.getImageData(0, 0, ANCHO, ALTO).data;
  const color = (x: number, y: number) => { const i = (Math.min(ALTO - 1, Math.max(0, y | 0)) * ANCHO + Math.min(ANCHO - 1, Math.max(0, x | 0))) * 4; return [d[i]!, d[i + 1]!, d[i + 2]!] as const; };
  const lum = (x: number, y: number) => { const c = color(x, y); return c[0] * 0.3 + c[1] * 0.6 + c[2] * 0.1; };
  for (const [cuantas, ancho, largo] of [[2600, 9, 22], [7000, 4.5, 13], [11_000, 2.2, 8]] as const) for (let i = 0; i < cuantas; i++) {
    if (i % 1200 === 1199) await new Promise((r) => { setTimeout(r); });
    const x = q() * ANCHO, y = q() * ALTO, gx = lum(x + 4, y) - lum(x - 4, y), gy = lum(x, y + 4) - lum(x, y - 4), borde = Math.hypot(gx, gy);
    if (ancho < 3 && borde < 9 && q() > 0.35) continue;
    const giro = (borde > 7 ? Math.atan2(gx, -gy) : Math.sin(x / 70 + n) * 0.35 + Math.cos(y / 50) * 0.3) + (q() - 0.5) * 0.5, l = largo * (0.6 + q() * 0.7), v = (q() - 0.5) * 30, [R, V, A] = color(x, y), dx = Math.cos(giro) * l / 2, dy = Math.sin(giro) * l / 2;
    p.lineWidth = ancho * (0.6 + q() * 0.7);
    p.strokeStyle = 'rgba(20,14,8,.16)'; p.beginPath(); p.moveTo(x - dx + 0.7, y - dy + 0.9); p.lineTo(x + dx + 0.7, y + dy + 0.9); p.stroke();
    p.strokeStyle = `rgb(${(R + v) | 0},${(V + v) | 0},${(A + v * 0.8) | 0})`; p.beginPath(); p.moveTo(x - dx, y - dy); p.quadraticCurveTo(x + dy * 0.2, y - dx * 0.2, x + dx, y + dy); p.stroke();
    if (ancho > 3 && q() > 0.8) { p.strokeStyle = 'rgba(255,255,255,.13)'; p.lineWidth *= 0.25; p.beginPath(); p.moveTo(x - dx, y - dy - ancho * 0.25); p.lineTo(x + dx, y + dy - ancho * 0.25); p.stroke(); }
  }
  return lienzo.toDataURL('image/jpeg', 0.9);
}
export interface Pintado { id: number; tema: string }
const clave = (c: Pintado) => `${c.id}:${c.tema}`;
function pintura(c: Pintado): Promise<string> {
  const k = clave(c), ya = hechas.get(k);
  if (ya) return ya;
  if (hechas.size >= TOPE) hechas.delete(hechas.keys().next().value!);
  const nueva = pintar((TEMAS[c.tema] ?? TEMAS[PARECIDO[c.tema] ?? 'Paisaje']!)(c.id + 3), c.id);
  hechas.set(k, nueva);
  return nueva;
}
/** Las fotos de unos cuadros, según se van terminando de pintar. */
function usePinturas(cuadros: Pintado[]): Record<string, string> {
  const [fotos, setFotos] = useState<Record<string, string>>({}), cuales = cuadros.map(clave).join('|');
  useEffect(() => {
    let sigue = true;
    void (async () => { for (const c of cuadros) { const f = await pintura(c); if (!sigue) return; setFotos((x) => (x[clave(c)] ? x : { ...x, [clave(c)]: f })); } })().catch(() => undefined);
    return () => { sigue = false; };
    // `cuales` resume los cuadros.
  }, [cuales]);
  return fotos;
}

const LUCES = '<defs><linearGradient id="mk" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e6c684"/><stop offset=".5" stop-color="#9a6b2f"/><stop offset="1" stop-color="#5e3d17"/></linearGradient><filter id="som" x="-30%" y="-30%" width="160%" height="170%"><feGaussianBlur stdDeviation="6"/></filter><filter id="bo"><feGaussianBlur stdDeviation="2.4"/></filter></defs>';
/** Un cuadro con su marco dorado; sin pintura, el lienzo en blanco. */
const colgado = (foto: string | undefined, x = 0, y = 0, w = 120) => `<g transform="translate(${x} ${y}) scale(${w / 120})"><rect x="-4" y="2" width="128" height="98" fill="#1a1208" opacity=".45" filter="url(#som)"/><rect x="-7" y="-7" width="134" height="104" fill="url(#mk)"/><rect x="-5.5" y="-5.5" width="131" height="101" fill="none" stroke="#fff0c4" stroke-opacity=".5" stroke-width=".7"/><rect x="-1.8" y="-1.8" width="123.6" height="93.6" fill="#3b2710"/>${foto ? `<image href="${foto}" width="120" height="90" preserveAspectRatio="none"/>` : '<rect width="120" height="90" fill="#e9e2d3"/>'}<path d="M0 0H120V3H3V90H0z" fill="#000" opacity=".22"/></g>`;
const visita = (x: number, y: number, h: number, ropa: string, pelo: string, falda = false) => `<g><ellipse cx="${x}" cy="${y}" rx="${h * .15}" ry="${h * .025}" fill="#2a1d10" opacity=".35"/><path d="${falda ? `M${x - h * .06} ${y - h * .52}L${x - h * .1} ${y - h * .2}H${x + h * .1}L${x + h * .06} ${y - h * .52}z` : `M${x - h * .075} ${y}L${x - h * .07} ${y - h * .5}H${x + h * .07}L${x + h * .075} ${y}h-${h * .055}L${x} ${y - h * .4}L${x - h * .02} ${y}z`}" fill="${falda ? ropa : '#2b3140'}"/>${falda ? `<path d="M${x - h * .04} ${y - h * .2}V${y}M${x + h * .035} ${y - h * .2}V${y}" stroke="#c99474" stroke-width="${h * .03}"/>` : ''}<path d="M${x - h * .1} ${y - h * .5}Q${x - h * .125} ${y - h * .8} ${x} ${y - h * .83}Q${x + h * .125} ${y - h * .8} ${x + h * .1} ${y - h * .5}Q${x} ${y - h * .46} ${x - h * .1} ${y - h * .5}z" fill="${ropa}"/><rect x="${x - h * .022}" y="${y - h * .87}" width="${h * .044}" height="${h * .07}" fill="#c99474"/><ellipse cx="${x}" cy="${y - h * .92}" rx="${h * .055}" ry="${h * .068}" fill="${pelo}"/>${falda ? `<path d="M${x - h * .058} ${y - h * .93}Q${x - h * .075} ${y - h * .8} ${x - h * .04} ${y - h * .78}H${x + h * .04}Q${x + h * .075} ${y - h * .8} ${x + h * .058} ${y - h * .93}z" fill="${pelo}"/>` : ''}</g>`;
const imagen = (vista: string, ancho: number, alto: number, s: string) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${ancho}" height="${alto}" viewBox="${vista}">${LUCES}${s}</svg>`)}`;

/** Uno de tus cuadros, enmarcado. El título va escrito debajo. */
export function CuadroPintado({ cuadro }: { cuadro: Pintado }) {
  const foto = usePinturas([cuadro])[clave(cuadro)], hecho = useFoto(foto ? `cuadro|${clave(cuadro)}` : 'cuadro|blanco', () => imagen('-16 -12 152 126', 456, 378, colgado(foto)));
  return <span className="cuadro-pintado" aria-hidden>{hecho && <img src={hecho} alt="" />}</span>;
}

const sala = (fotos: (string | undefined)[]) => `<defs><linearGradient id="pa" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b9ab98"/><stop offset=".5" stop-color="#e9e0d2"/><stop offset="1" stop-color="#d1c5b3"/></linearGradient><linearGradient id="la" x1="0" x2="1"><stop offset="0" stop-color="#7f7363"/><stop offset="1" stop-color="#b5a895"/></linearGradient><linearGradient id="su" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c79b67"/><stop offset="1" stop-color="#6d4725"/></linearGradient><radialGradient id="fo" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff4d6" stop-opacity=".95"/><stop offset="1" stop-color="#fff4d6" stop-opacity="0"/></radialGradient><radialGradient id="vi" cx=".5" cy=".45" r=".75"><stop offset=".55" stop-opacity="0"/><stop offset="1" stop-color="#1c1006" stop-opacity=".5"/></radialGradient></defs>
<rect width="960" height="320" fill="url(#pa)"/><path d="M0 0H130L170 46V292L0 352z" fill="url(#la)"/><path d="M0 0H960V24H150z" fill="#4a4036"/><path d="M130 24H960V34H140z" fill="#2c2620"/>
<path d="M170 292H960V430H0V352z" fill="url(#su)"/>${Array.from({ length: 16 }, (_, k) => `<path d="M${170 + k * 56} 292L${-260 + k * 104} 430" stroke="#4d2f14" stroke-width="1.300" opacity=".4"/>`).join('')}<path d="M170 286H960V294H170z" fill="#8b7a64"/><path d="M170 286L0 344V354L170 294z" fill="#6b5d4b"/>
${[[262, 120], [452, 165], [672, 120], [842, 120]].map(([x, w]) => `<ellipse cx="${x}" cy="150" rx="${w! * .95}" ry="126" fill="url(#fo)"/><path d="M${x} 34v12" stroke="#1d1a17" stroke-width="3"/><rect x="${x! - 8}" y="44" width="16" height="11" rx="3" fill="#1d1a17"/><ellipse cx="${x}" cy="56" rx="7" ry="2.500" fill="#fff6d8"/><ellipse cx="${x}" cy="318" rx="${w! * .6}" ry="15" fill="#ffe9bd" opacity=".34" filter="url(#bo)"/>`).join('')}
${colgado(fotos[2], 206, 110, 112)}${colgado(fotos[0], 366, 84, 172)}${colgado(fotos[1], 616, 110, 112)}${colgado(fotos[3], 786, 110, 112)}
<g transform="skewY(-19) translate(0 64)">${colgado(fotos[1], 46, 86, 78)}</g>
${[[262], [452], [672], [842]].map(([x], k) => `<rect x="${x! + (k === 1 ? 104 : 74)}" y="196" width="17" height="11" fill="#fbfaf5"/><path d="M${x! + (k === 1 ? 107 : 77)} 200h10M${x! + (k === 1 ? 107 : 77)} 203h7" stroke="#8a8378" stroke-width="1"/>`).join('')}
<g filter="url(#bo)">${visita(236, 338, 176, '#8c2f42', '#3a2417', true)}${visita(296, 344, 192, '#37506f', '#15120f')}${visita(740, 342, 186, '#5d6b4a', '#6d5b4c')}${visita(872, 340, 172, '#c08a35', '#20160f', true)}</g>
<path d="M640 372h170l14 14H626z" fill="#3a2a1e"/><path d="M626 386h198v9H626z" fill="#241910"/><path d="M640 395v26M810 395v26" stroke="#1c1410" stroke-width="7"/><rect width="960" height="430" fill="url(#vi)"/>`;
/** La galería, con lo último que has pintado en la pared. */
export function Galeria({ cuadros }: { cuadros: Pintado[] }) {
  // El primero, que es el último que pintó, va en el sitio grande.
  const [a, b, c, d] = cuadros, van = [a, b, c, d], fotos = usePinturas(cuadros.slice(0, 4)), listas = van.map((x) => (x ? fotos[clave(x)] : undefined)), faltan = van.some((x, i) => x && !listas[i]);
  const hecha = useFoto(faltan ? 'galeria|vacia' : `galeria|${van.map((x) => (x ? clave(x) : '-')).join('|')}`, () => imagen('0 0 960 430', 1152, 516, sala(faltan ? [] : listas)));
  return <span className="galeria" aria-hidden>{hecha && <img src={hecha} alt="" />}</span>;
}
