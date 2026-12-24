/** La fachada de cada casa. Sale siempre igual con el mismo número y cuenta de un vistazo su tipo, su zona y su estado. */
import { ciudadPorId, type Entorno } from '../../datos/paises';
import type { TipoCasa, Zona } from '../../datos/viviendas';
import { arbol, bloque, en, flores, l, nube, o, p, planta, r, revuelto, serie, silueta, vehiculo, ventanas } from './formas';

export interface Fachada { id: number; tipo: TipoCasa; zona: Zona; estado: number; metros: number; ciudadId: string }

const MUROS = [['#f3e6c8', '#dccba4'], ['#e9b99a', '#cf9a78'], ['#f7f4ec', '#d9d6cb'], ['#c9684e', '#a95239'], ['#cfe0e6', '#adc3cc'], ['#e8cf7e', '#cdb25e'], ['#c4d3b4', '#a4b692'], ['#d9b8c4', '#bd97a6']] as const;
const TEJAS = ['#b5493f', '#7a4a3a', '#4b5b6b', '#8e6a45'], PUERTAS = ['#2d5f7f', '#6b3a28', '#3f7a58', '#a13a3a', '#31343d'], CIELOS = ['#a9dcf2', '#bfe3f4', '#cfe0f5'];
/** El suelo, en y = 170 de un lienzo de 320 × 200. */
const S = 170;

const balcon = (x: number, y: number, w: number) => r(x, y - 9, w, 1.8, '#3b4650') + serie(Math.floor(w / 4) + 1, (i) => r(x + i * 4, y - 9, 1, 9, '#3b4650')) + r(x - 1, y, w + 2, 2.6, '#0003');
const ventana = (x: number, y: number, w: number, h: number, luz: boolean) => r(x - 2, y - 2, w + 4, h + 4, '#fff', 1) + r(x, y, w, h, luz ? '#ffe7a3' : '#3b6480', 1) + p(`M${x} ${y + h}L${x + w * 0.7} ${y}H${x + w}L${x + w * 0.3} ${y + h}Z`, '#ffffff2b') + r(x + w / 2 - 0.8, y, 1.6, h, '#fff');
const puerta = (x: number, w: number, h: number, c: string) => r(x - 3, S - h - 3, w + 6, h + 3, '#fff') + r(x, S - h, w, h, c, 1) + r(x + 3, S - h + 4, w - 6, h * 0.3, '#cfe9f7', 1) + o(x + w - 4, S - h * 0.42, 1.5, 1.5, '#ffe07a');
const seto = (x: number, w: number) => serie(Math.ceil(w / 13), (i) => o(x + 6 + i * 13, S - 5, 9, 9, i % 2 ? '#4b8f5f' : '#57a06b'));

function detras(zona: Zona, entorno: Entorno, az: () => number): string {
  const lejos = entorno === 'montana' ? p('M-10 140L50 62L92 108L150 44L214 116L262 74L330 140Z', '#8fa9bd') + p('M50 62L38 78L50 74L60 80L66 77ZM150 44L132 66L148 60L162 68L172 68Z', '#fff')
    : entorno === 'costa' ? r(0, 106, 320, 40, '#4fa9cc') + r(0, 106, 320, 3, '#86cbe2') + p('M232 114L246 86V114ZM250 114V92L262 114Z', '#fff') + p('M226 116H268L260 124H234Z', '#c1443a') : '';
  if (zona === 'centro') return en(0, 34, 0.52, silueta(200, '#8fb1cb', '#a1c0d6')) + en(200, 34, 0.52, silueta(200, '#a1c0d6', '#8fb1cb'));
  if (zona === 'barrio') return lejos + serie(6, (i) => { const x = i * 62 - 18, h = 26 + az() * 16; return r(x, 146 - h, 44, h + 8, ['#dfe4e0', '#ead9c4', '#d4dfe6'][i % 3]!) + p(`M${x - 5} ${147 - h}L${x + 22} ${127 - h}L${x + 49} ${147 - h}Z`, '#a88d80'); });
  return lejos + p('M0 134Q80 100 170 124T320 112V200H0Z', '#93c78d') + p('M0 150Q120 124 320 146V200H0Z', '#7fb97b');
}

/** Lo que se nota desde la calle: grietas y maderas si está mal, flores si está cuidada. */
function comoEsta(estado: number, x: number, w: number, alto: number): string {
  if (estado < 40) return r(x, S - alto, w, alto, '#5b45301f') + l(`M${x + w * 0.22} ${S - alto}l5 13l-7 11l6 13M${x + w * 0.8} ${S - 6}l-6 -14l7 -10l-5 -12`, '#3a2a20a0', 1.8) + p(`M${x + w * 0.42} ${S - alto}q9 22 4 40q-10 -14 -4 -40Z`, '#4a3a2c33')
    + serie(5, (i) => l(`M${x + 6 + (i * w) / 5} ${S}l-4 -11M${x + 8 + (i * w) / 5} ${S}l1 -15M${x + 10 + (i * w) / 5} ${S}l5 -10`, '#6f8f45', 1.8));
  if (estado < 60) return l(`M${x + w * 0.86} ${S - alto}l-4 10l5 9l-4 9`, '#3a2a2070', 1.5);
  return estado >= 80 ? en(x + 9, S + 3, 0.3, flores(0, 0, 1)) + en(x + w - 9, S + 3, 0.3, flores(0, 0, 1)) : '';
}
const tablas = (x: number, y: number, w: number, h: number) => r(x, y, w, h, '#2b2f36') + en(x + w / 2, y + h * 0.35, 1, r(-w / 2 - 4, -2.500, w + 8, 5, '#a27a4d'), 12) + en(x + w / 2, y + h * 0.7, 1, r(-w / 2 - 4, -2.500, w + 8, 5, '#8c6740'), -10);

const PLANO: Record<TipoCasa, (e: Fachada, c: { m: readonly [string, string]; teja: string; pu: string; az: () => number; mal: boolean }) => string> = {
  // Un edificio estrecho entre otros dos: el tuyo es el que tiene la luz encendida.
  estudio: ({ estado, id }, { m, pu, az, mal }) => {
    const alto = 104, x = 112, w = 96, piso = id % 2;
    return bloque(14, S, 98, 84 + az() * 20, '#b9b2a6', '#a19a8e') + ventanas(18, S - 78, 74, 60, 4, 3, '#cfe0e8') + bloque(208, S, 98, 92 + az() * 24, '#a8b4bd', '#929fa9') + ventanas(212, S - 84, 74, 64, 4, 3, '#cfe0e8')
      + bloque(x, S, w, alto, m[0], m[1]) + r(x - 3, S - alto - 5, w + 6, 6, '#fff')
      + serie(9, (i) => { const c = i % 3, f = Math.floor(i / 3), tuyo = f === piso && c === 1, vx = x + 11 + c * 29, vy = S - alto + 12 + f * 28; return f === 2 && c === 1 ? '' : tuyo && mal ? tablas(vx, vy, 16, 17) : ventana(vx, vy, 16, 17, tuyo) + (tuyo ? balcon(vx - 4, vy + 21, 24) : ''); })
      + puerta(x + 39, 18, 27, pu) + r(x + 32, S - 36, 32, 5, pu) + comoEsta(estado, x, w, alto);
  },
  piso: ({ estado, id, metros }, { m, pu, az, mal }) => {
    const plantas = 4 + (id % 2), columnas = metros > 85 ? 5 : 4, w = columnas * 34 + 14, x = 160 - w / 2, paso = 25, alto = plantas * paso + 16, tuya = 1 + (id % (plantas - 1)), clase = id % 3;
    return bloque(x, S, w, alto, m[0], m[1]) + r(x - 4, S - alto - 5, w + 8, 6, '#fff')
      + (clase === 0 ? serie(plantas - 1, (i) => r(x, S - 28 - i * paso, w, 2, '#ffffff90')) : clase === 1 ? r(x + 8, S - alto, 30, alto, '#ffffff38') : '')
      + serie((plantas - 1) * columnas, (i) => { const c = i % columnas, f = Math.floor(i / columnas), tuyo = f === tuya - 1 && c > 0 && c < 3, vx = x + 13 + c * 34, vy = S - alto + 10 + f * paso; return tuyo && mal && c === 1 ? tablas(vx, vy, 18, 15) : ventana(vx, vy, 18, 15, tuyo || az() < 0.12) + (clase !== 1 || c % 2 ? balcon(vx - 4, vy + 18, 26) : '') + (tuyo && !mal ? o(vx + 1, vy + 10, 4, 4, '#57a878') + o(vx + 17, vy + 10, 4, 4, '#e2574c') : ''); })
      + (id % 2 ? r(x + 8, S - 27, w * 0.34, 25, '#cfe9f7') + serie(5, (i) => p(`M${x + 6 + i * w * 0.074} ${S - 32}h${w * 0.074}v7q${-w * 0.037} 6 ${-w * 0.074} 0Z`, i % 2 ? '#fff' : '#d8434e')) : seto(x + 6, w * 0.34)) + puerta(x + w * 0.5, 22, 27, pu) + r(x + w * 0.5 - 7, S - 36, 36, 5, pu) + comoEsta(estado, x, w, alto);
  },
  atico: ({ estado, id, metros }, { m, pu, az, mal }) => {
    const w = 158, x = 81, alto = 104, y = S - alto, a = 34 + (metros > 95 ? 8 : 0);
    return bloque(x, S, w, alto, m[0], m[1]) + ventanas(x + 5, y + 14, w * 0.76, alto - 44, 6, 3, '#cfe0e8')
      // Arriba, el tuyo: cristal, terraza y plantas.
      + r(x + 20, y - a, w - 52, a, mal ? '#a99c88' : '#fbf6ec') + r(x + 14, y - a - 5, w - 34, 6, '#4b5b6b') + serie(4, (i) => (mal && i === 1 ? tablas(x + 26 + i * 24, y - a + 7, 19, a - 9) : r(x + 26 + i * 24, y - a + 7, 19, a - 7, '#ffe7a3', 1) + p(`M${x + 26 + i * 24} ${y}L${x + 38 + i * 24} ${y - a + 7}H${x + 45 + i * 24}L${x + 33 + i * 24} ${y}Z`, '#ffffff50')))
      + l(`M${x + w - 17} ${y}V${y - 30}`, '#8a6430', 2) + p(`M${x + w - 38} ${y - 26}Q${x + w - 17} ${y - 46} ${x + w + 4} ${y - 26}Z`, ['#e2574c', '#f0c04f', '#2e8f86'][id % 3]!) + en(x + 9, y, 0.22, planta(0, 0, 1)) + en(x + w - 4, y, 0.2, planta(0, 0, 1)) + r(x - 4, y - 1, w + 8, 5, '#fff') + balcon(x - 3, y, w + 6)
      + puerta(x + 66, 22, 27, pu) + r(x + 58, S - 36, 38, 5, pu) + (az() < 0.5 ? seto(x + 6, 46) : '') + comoEsta(estado, x, w, alto);
  },
  adosado: ({ estado, id }, { m, teja, pu, mal }) => {
    const una = (x: number, muro: readonly [string, string], t: string, d: string, tuya: boolean) => r(x, S - 74, 76, 74, muro[0]) + r(x + 68, S - 74, 8, 74, muro[1]) + p(`M${x - 5} ${S - 72}L${x + 38} ${S - 112}L${x + 81} ${S - 72}Z`, t) + r(x + 54, S - 114, 9, 24, muro[1]) + (tuya && mal ? tablas(x + 12, S - 62, 18, 18) : ventana(x + 12, S - 62, 18, 18, tuya)) + ventana(x + 45, S - 62, 18, 18, tuya) + ventana(x + 9, S - 30, 25, 19, tuya) + puerta(x + 45, 18, 30, d) + p(`M${x + 40} ${S - 33}L${x + 54} ${S - 42}L${x + 68} ${S - 33}Z`, t);
    return una(4, ['#d3d6d4', '#bcc0bf'], '#7d8790', '#6d7780', false) + una(240, ['#ded6c9', '#c8bfb0'], '#84776b', '#75695e', false) + en(160, S, 1.14, en(-38, -S, 1, una(0, m, teja, pu, true)))
      + serie(9, (i) => r(118 + i * 6.200, S - 12, 3.600, 14, '#fff', 1)) + r(116, S - 8, 54, 2.500, '#fff') + comoEsta(estado, 118, 84, 82) + (id % 2 ? arbol(98, S + 8, 0.42) : arbol(222, S + 8, 0.42));
  },
  chalet: ({ estado, id, metros }, { m, teja, pu, mal }) => {
    const gran = metros > 240, piscina = gran && estado >= 45 ? p('M222 178H306L314 194H212Z', '#fff') + p('M226 180H303L309 192H217Z', '#4fc0dd') + l('M238 185q6 -3 12 0t12 0M264 189q6 -3 12 0t12 0', '#fff', 1.2) : '';
    // La mitad son modernos, de cubierta plana; la otra mitad, de tejado.
    if (id % 2) return r(60, S - 52, 190, 52, m[0]) + r(110, S - 96, 116, 46, '#fbf6ec') + r(54, S - 57, 202, 6, '#4b5b6b') + r(102, S - 101, 132, 6, '#4b5b6b') + (mal ? tablas(120, S - 88, 40, 30) : r(120, S - 88, 58, 36, '#ffe7a3', 1) + p(`M128 ${S - 52}L152 ${S - 88}H168L144 ${S - 52}Z`, '#ffffff55')) + ventana(190, S - 86, 26, 24, true) + balcon(112, S - 52, 112)
      + r(66, S - 42, 50, 42, '#8b98a3') + serie(4, (i) => r(66, S - 34 + i * 10, 50, 1.500, '#6f7c87')) + r(178, S - 42, 62, 36, '#ffe7a3', 1) + r(208, S - 42, 2, 36, '#fff') + puerta(134, 22, 38, pu) + piscina + en(56, S - 16, 0.42, vehiculo('coche', '#1d2430')) + comoEsta(estado, 60, 190, 52) + arbol(30, S + 6, 0.8) + arbol(284, S + 2, 0.62);
    return r(70, S - 66, 172, 66, m[0]) + r(230, S - 66, 12, 66, m[1]) + r(204, S - 128, 14, 34, m[1]) + p(`M56 ${S - 62}L104 ${S - 112}H210L256 ${S - 62}Z`, teja) + p(`M56 ${S - 62}L60 ${S - 66}H252L256 ${S - 62}Z`, '#0003')
      + r(84, S - 86, 44, 86, m[0]) + p(`M74 ${S - 80}L106 ${S - 112}L138 ${S - 80}Z`, teja) + p(`M84 ${S - 82}L106 ${S - 104}L128 ${S - 82}Z`, m[0]) + l(`M74 ${S - 80}L106 ${S - 112}L138 ${S - 80}`, '#0000002b', 2.500) + (mal ? tablas(95, S - 74, 22, 22) : ventana(95, S - 74, 22, 22, true)) + ventana(92, S - 36, 28, 22, true) + puerta(146, 22, 38, pu) + r(138, S - 46, 38, 5, teja) + r(140, S - 42, 3, 42, '#fff') + r(171, S - 42, 3, 42, '#fff') + ventana(186, S - 50, 32, 24, true) + o(156, S - 88, 9, 9, '#fff') + o(156, S - 88, 6.500, 6.500, '#ffe7a3')
      + piscina + comoEsta(estado, 70, 172, 62) + arbol(34, S + 6, 0.86) + arbol(286, S + 2, 0.68) + (estado >= 60 ? seto(178, 58) : '');
  },
};

export function fachada(e: Fachada): string {
  const az = revuelto(e.id * 7919 + 131), uno = <T,>(lista: readonly T[]) => lista[Math.floor(az() * lista.length)]!;
  az(); az();
  const { entorno } = ciudadPorId(e.ciudadId), campo = e.zona === 'afueras';
  const suelo = e.zona === 'centro' ? r(0, S, 320, 30, '#8b949b') + r(0, S, 320, 9, '#cfd4d6') + l('M10 192H320', '#fff', 1.800, '14 12') : campo ? r(0, S, 320, 30, '#86bd7c') + p(`M150 ${S}H176L196 200H128Z`, '#dccfb4') : r(0, S, 320, 30, '#9ac58f') + r(0, S + 12, 320, 18, '#c6ccce') + r(0, S + 12, 320, 2, '#aab2b5');
  const c = { m: uno(MUROS), teja: uno(TEJAS), pu: uno(PUERTAS), az, mal: e.estado < 32 };
  return r(0, 0, 320, 200, uno(CIELOS)) + nube(20 + az() * 60, 10, 0.32) + nube(214 + az() * 40, 20 + az() * 12, 0.26) + detras(e.zona, entorno, az) + suelo + PLANO[e.tipo](e, c)
    + (e.zona === 'barrio' && e.tipo !== 'adosado' ? arbol(38, S + 10, 0.62) + arbol(290, S + 10, 0.54) : e.zona === 'centro' ? l(`M300 ${S + 6}V104`, '#46525c', 3) + o(300, 102, 6, 5, '#ffe7a3') : '');
}
