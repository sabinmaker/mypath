import { useEffect, useRef } from 'react';
import { edadDe, protagonista } from '../../motor/consultas';
import type { Mundo } from '../../motor/tipos';
import { expediente } from '../../sistemas/enfermedades';
import type { ParteActividades } from '../pantallas/Actividades';
import { Dibujo } from './Escenario';
import { animal, arbol, bloque, en, l, nube, o, p, r, revuelto, serie, t, vehiculo, ventanas } from './formas';

/** Lienzo de 160 × 110 con el suelo en y = 110. */
const EDIFICIOS: Record<ParteActividades | 'salud' | 'trabajo' | 'colegio' | 'universidad', string> = {
  casa: p('M22 52L80 8L138 52Z', '#b5493f') + r(32, 50, 96, 60, '#fff3df') + r(112, 50, 16, 60, '#e6d3b5') + r(104, 14, 12, 26, '#8e3730') + r(92, 70, 24, 40, '#2d6a8e', 3) + o(111, 91, 2, 2, '#ffe07a') + r(40, 56, 46, 40, '#fff', 3) + r(43, 59, 40, 35, '#7fc0ea', 1) + p('M46 92L66 59H76L56 92Z', '#a9d8f4') + p('M43 59H55Q54 78 43 86ZM83 59H71Q72 78 83 86Z', '#f6e3c4') + r(61.500, 59, 3, 35, '#fff') + r(40, 96, 46, 5, '#fff', 1) + arbol(14, 110, 0.55),
  trabajo: bloque(30, 110, 56, 98, '#5d7fb5', '#4a6a9c') + ventanas(33, 16, 40, 78, 3, 7) + bloque(82, 110, 48, 72, '#7f9dcb', '#6a88b6') + ventanas(85, 44, 34, 48, 3, 4) + r(48, 96, 14, 14, '#24466b', 2) + arbol(146, 110, 0.6),
  colegio: bloque(20, 110, 120, 58, '#e3a45c', '#c98843') + p('M54 54L80 28L106 54Z', '#a35a35') + r(60, 52, 40, 58, '#f0c085') + o(80, 62, 8, 8, '#fff') + l('M80 62V57M80 62L83 64', '#0a2a45', 1.5) + ventanas(24, 62, 34, 34, 2, 2) + ventanas(102, 62, 24, 34, 2, 2) + r(71, 84, 18, 26, '#6b3f2a', 2) + l('M80 28V10', '#8896a4', 2) + r(81, 10, 18, 11, '#d8434e'),
  universidad: bloque(22, 110, 116, 56, '#e9dcc0', '#cdbb98') + p('M36 54L80 22L124 54Z', '#c98843') + r(34, 52, 92, 6, '#fff6dc') + serie(5, (i) => r(40 + i * 18, 58, 8, 46, '#fffaf0')) + r(72, 76, 16, 34, '#6b3f2a', 2) + r(28, 104, 104, 6, '#fff6dc') + o(80, 42, 6, 6, '#5d7fb5'),
  planes: bloque(54, 110, 84, 72, '#e2574c', '#c1443a') + r(48, 58, 96, 22, '#fff', 3) + t(96, 75, 'CINE', '#c1443a', 16, 50) + serie(9, (i) => o(53 + i * 11, 56, 2.2, 2.2, '#ffe07a')) + r(66, 86, 42, 24, '#22304a', 2) + l('M26 110V66', '#8b6443', 3) + p('M4 72Q26 46 48 72Z', '#f0c04f') + r(12, 92, 28, 4, '#fff', 2) + l('M18 96V110M34 96V110', '#8896a4', 2),
  aficiones: bloque(28, 110, 104, 62, '#f0c04f', '#d6a433') + p('M20 50H140L128 30H32Z', '#7a5a9e') + r(38, 58, 44, 34, '#cfe9f7', 3) + o(52, 72, 9, 9, '#e9875f') + p('M40 90Q58 64 80 90Z', '#5d7fb5') + r(92, 64, 22, 46, '#7a5a9e', 3) + en(140, 110, 0.55, o(0, -24, 24, 22, '#a8562a') + o(0, -52, 18, 17, '#a8562a') + r(-4, -108, 8, 66, '#3a2419', 2) + o(0, -34, 8, 8, '#3a2419')) + l('M62 30V12', '#8896a4', 2) + o(62, 10, 6, 6, '#e2574c'),
  deporte: p('M14 110V64Q80 30 146 64V110Z', '#46669a') + p('M24 110V74Q80 46 136 74V110Z', '#dfe7ec') + r(30, 86, 100, 24, '#5bab5f') + l('M80 86V110M66 110V98H94V110', '#fff', 2) + l('M26 60V22M134 60V22', '#8896a4', 3) + r(16, 14, 20, 11, '#ffe7a3', 2) + r(124, 14, 20, 11, '#ffe7a3', 2),
  viajes: bloque(26, 110, 100, 34, '#c9d3da', '#adbac4') + r(32, 84, 72, 14, '#3f6786', 2) + r(116, 44, 16, 66, '#dfe7ec') + p('M106 44H142L136 28H112Z', '#3f6786') + en(28, 34, 0.75, p('M0 14Q50 0 120 8Q140 14 120 20Q50 28 0 22Z', '#fff') + p('M50 16L78 52H92L82 16Z', '#d3dfe8') + p('M4 14L-8 -10H8L24 12Z', '#d8434e'), -12),
  compras: bloque(22, 110, 116, 74, '#2e8f86', '#23756d') + serie(8, (i) => p(`M${14 + i * 16.500} 54H${30.500 + i * 16.500}V70Q${22 + i * 16.500} 78 ${14 + i * 16.500} 70Z`, i % 2 ? '#fff' : '#d8434e')) + r(30, 78, 58, 26, '#bfe6ef', 2) + o(44, 96, 6, 7, '#d8434e') + r(56, 88, 10, 15, '#f0c04f', 1) + o(76, 96, 6, 7, '#5d7fb5') + r(98, 78, 22, 32, '#7a5320', 2) + r(60, 40, 40, 10, '#fff', 2),
  mascotas: bloque(24, 110, 84, 60, '#8fc58b', '#74ac70') + p('M16 52L66 24L116 52Z', '#3f7f5a') + en(52, 82, 0.62, o(0, 14, 20, 16, '#fff') + o(-24, -6, 8, 11, '#fff') + o(-9, -20, 8, 11, '#fff') + o(9, -20, 8, 11, '#fff') + o(24, -6, 8, 11, '#fff')) + r(78, 72, 20, 38, '#2f5d44', 2) + en(110, 110, 0.62, animal('perro')),
  inversiones: bloque(26, 110, 108, 62, '#dfe5ea', '#c2ccd4') + p('M18 50L80 20L142 50Z', '#eef2f5') + p('M36 46L80 25L124 46Z', '#cfd8df') + r(18, 48, 124, 7, '#f7f9fa') + serie(4, (i) => r(30 + i * 29, 55, 9, 48, '#f7f9fa') + r(28 + i * 29, 101, 13, 3, '#b4c0c9')) + r(41, 62, 78, 30, '#16324a', 2) + l('M46 85L60 77L70 81L86 70L96 74L113 66', '#58d08a', 3) + p('M106 64L116 64L112 73Z', '#58d08a') + r(68, 94, 24, 16, '#274b66', 1) + r(18, 104, 124, 6, '#cfd8df'),
  loteria: bloque(36, 110, 88, 66, '#2f7f8f', '#246573') + r(28, 38, 104, 12, '#f4b63f', 3) + t(80, 34, 'LOTERÍA', '#22304a', 17, 78) + serie(7, (i) => p(`M${32 + i * 14} 50H${46 + i * 14}V60Q${39 + i * 14} 67 ${32 + i * 14} 60Z`, i % 2 ? '#fff' : '#f4b63f')) + r(44, 68, 48, 26, '#dff1f4', 2) + o(56, 84, 7, 7, '#d8434e') + o(69, 81, 7, 7, '#3f6fb0') + o(81, 85, 7, 7, '#3f9a5c') + r(40, 94, 56, 5, '#f7f3e6', 1) + r(100, 70, 18, 40, '#1d4f5b', 2) + r(103, 74, 12, 14, '#9fd3de', 1),
  casino: bloque(24, 110, 112, 76, '#7a5a9e', '#644688') + t(80, 62, 'CASINO', '#ffe07a', 20, 84) + serie(9, (i) => o(36 + i * 11, 72, 3, 3, i % 2 ? '#ff8fa3' : '#ffe07a')) + r(64, 82, 32, 28, '#33204a', 14) + p('M80 6L86 18L99 20L89 29L92 42L80 35L68 42L71 29L61 20L74 18Z', '#ffe07a'),
  concursos: bloque(20, 110, 120, 70, '#e2574c', '#c1443a') + r(30, 50, 84, 28, '#22304a', 4) + t(72, 70, 'ESTUDIO', '#fff', 15, 66) + r(58, 86, 30, 24, '#22304a', 2) + l('M120 40V14M106 22L120 14L134 22', '#22304a', 3) + o(120, 12, 4, 4, '#ffe07a') + p('M30 40L22 14L50 34Z', '#ffe07a50'),
  salud: bloque(30, 110, 100, 84, '#f2f6f9', '#d3dfe8') + ventanas(36, 54, 74, 40, 5, 2) + r(62, 14, 36, 34, '#fff', 5) + r(76, 19, 8, 24, '#d8434e') + r(68, 27, 24, 8, '#d8434e') + r(68, 94, 24, 16, '#5d7fb5', 2) + arbol(16, 110, 0.6),
  justicia: r(20, 102, 120, 8, '#d9cdb2') + r(28, 94, 104, 8, '#e9dfc8') + r(34, 48, 92, 46, '#cdbf9f') + serie(5, (i) => r(36 + i * 20, 46, 9, 48, '#fffaf0')) + r(28, 40, 104, 8, '#fffaf0') + p('M26 40L80 10L134 40Z', '#e9dfc8') + l('M80 36V20M70 23H90', '#a8772a', 2.500) + p('M64 29Q70 35 76 29ZM84 29Q90 35 96 29Z', '#a8772a'),
};

const NOMBRES: [ParteActividades, string][] = [['casa', 'Tu casa'], ['planes', 'Planes'], ['aficiones', 'Aficiones'], ['deporte', 'Deporte'], ['viajes', 'Viajes'], ['compras', 'Compras'], ['mascotas', 'Mascotas'], ['inversiones', 'Inversiones'], ['loteria', 'Lotería'], ['casino', 'Casino'], ['concursos', 'Concursos'], ['justicia', 'Justicia']];

const LEJOS = (() => {
  const az = revuelto(4242);
  let x = -8, s = r(0, 0, 780, 170, '#9fd0f0');
  s += nube(60, 14, 0.5) + nube(330, 6, 0.6) + nube(600, 18, 0.45);
  for (let i = 0; x < 790; i++) { const w = 20 + az() * 28, h = 28 + az() * 60; s += r(x, 118 - h, w, h + 10, i % 2 ? '#7fb8df' : '#8cc1e5'); x += w + az() * 8; }
  return s + p('M0 118Q190 96 400 114T780 106V170H0Z', '#8fc58b');
})();

/** Rellena la última calle cuando sobran solares. */
const PARQUE = arbol(40, 108, 0.9) + arbol(118, 110, 1.1) + arbol(84, 104, 0.6) + r(62, 92, 34, 4, '#8b6443', 1) + r(62, 84, 34, 4, '#a5703f', 1) + r(66, 96, 3, 10, '#46525c') + r(89, 96, 3, 10, '#46525c');
const Parque = () => <span className="parque" aria-hidden><Dibujo vista="0 0 160 110" s={PARQUE} /></span>;

/** Lo que pide atención en cada sitio, dicho con palabras. */
function avisos(mundo: Mundo): Partial<Record<ParteActividades | 'salud', string>> {
  const { atleta, justicia, prision, concursos } = mundo.datos, yo = protagonista(mundo);
  return {
    ...(expediente(mundo, yo.id).activas.length > 0 && { salud: 'No te encuentras bien' }),
    ...(atleta.ofertas.length > 0 && { deporte: 'Tienes ofertas' }),
    ...((justicia.condena || prision.fuga) && { justicia: prision.fuga ? 'Te están buscando' : 'Cumples una condena' }),
    ...(concursos.actual && { concursos: 'Estás en un programa' }),
  };
}

/** Tu ciudad: cada edificio abre una parte. Con un sitio elegido se encoge para dejar hueco a lo que hay dentro. */
export function Ciudad({ mundo, elegida, alElegir, alIr }: { mundo: Mundo; elegida: ParteActividades | null; alElegir: (p: ParteActividades | null) => void; alIr: (destino: 'profesional' | 'salud') => void }) {
  const yo = protagonista(mundo), edad = edadDe(mundo, yo), { curso } = mundo.datos.estudios, aviso = avisos(mundo), grupo = useRef<HTMLDivElement>(null);
  const oficio = curso ? (edad < 18 ? 'colegio' : 'universidad') : edad < 16 ? 'colegio' : 'trabajo';
  // En el móvil la calle encogida se desliza: que se vea el sitio en el que estás, sin mover la página.
  useEffect(() => {
    const g = grupo.current, b = g?.querySelector<HTMLElement>('[aria-pressed=true]');
    if (g && b) g.scrollLeft = b.offsetLeft - (g.clientWidth - b.offsetWidth) / 2;
  }, [elegida]);
  const sitio = (clave: string, dibujo: string, nombre: string, alPulsar: () => void, extra: { pulsado?: boolean; nota?: string | undefined } = {}) => (
    <button key={clave} type="button" aria-pressed={extra.pulsado} aria-description={extra.nota} title={extra.nota} onClick={alPulsar}>
      <span className="solar" aria-hidden>
        <Dibujo vista="0 0 160 110" s={dibujo} />
        {extra.nota && <i />}
      </span>
      <span className="acera">{nombre}</span>
    </button>
  );
  const edificio = ([id, nombre]: [ParteActividades, string]) => sitio(id, EDIFICIOS[id], nombre, () => alElegir(id), { pulsado: elegida === id, nota: aviso[id] });
  return (
    <section className={elegida ? 'ciudad encogida' : 'ciudad'}>
      {elegida ? <button className="boton suave" onClick={() => alElegir(null)}>Ver toda la ciudad</button> : <h2>¿A dónde vas?</h2>}
      <div className="calles">
        {!elegida && <Dibujo clase="lejos" vista="0 0 780 170" corte="xMidYMax slice" s={LEJOS} />}
        <div className="manzana" role="group" aria-label="Partes de las actividades" ref={grupo}>
          {edificio(NOMBRES[0]!)}
          {!elegida && sitio('oficio', EDIFICIOS[oficio], oficio === 'colegio' ? 'Tu colegio' : oficio === 'universidad' ? 'Tus estudios' : 'Tu trabajo', () => alIr('profesional'))}
          {NOMBRES.slice(1).map(edificio)}
          {!elegida && sitio('salud', EDIFICIOS.salud, 'Hospital', () => alIr('salud'), { nota: aviso.salud })}
          {!elegida && <><Parque /><Parque /></>}
        </div>
        {!elegida && <><Dibujo clase="trafico uno" vista="0 -10 130 72" s={vehiculo('coche', '#d8434e')} /><Dibujo clase="trafico dos" vista="0 -22 136 84" s={vehiculo('furgoneta', '#f8fbfe')} /></>}
      </div>
    </section>
  );
}
