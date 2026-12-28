import { Lock } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { edadDe, protagonista } from '../../motor/consultas';
import type { Mundo } from '../../motor/tipos';
import { expediente } from '../../sistemas/enfermedades';
import { tieneFama } from '../../sistemas/popularidad';
import type { ParteActividades } from '../pantallas/Actividades';
import { Dibujo, encuadrar } from './Escenario';
import { EDIFICIOS, VISTA_EDIFICIO } from './edificios';
import { arbol, nube, p, r, revuelto, vehiculo } from './formas';
import { BULTO } from './realce';
import { preparar } from './revelado';

const NOMBRES: [ParteActividades, string][] = [['casa', 'Tu casa'], ['planes', 'Planes'], ['aficiones', 'Aficiones'], ['idiomas', 'Idiomas'], ['deporte', 'Deporte'], ['viajes', 'Viajes'], ['compras', 'Compras'], ['mascotas', 'Mascotas'], ['imagen', 'Imagen'], ['fama', 'Fama'], ['hospital', 'Hospital'], ['inversiones', 'Inversiones'], ['loteria', 'Lotería'], ['casino', 'Casino'], ['concursos', 'Concursos'], ['justicia', 'Justicia'], ['ayuntamiento', 'Ayuntamiento']];

const LEJOS = (() => {
  const az = revuelto(4242);
  let x = -8, s = r(0, 0, 780, 170, '#9fd0f0');
  s += nube(60, 14, 0.5) + nube(330, 6, 0.6) + nube(600, 18, 0.45);
  for (let i = 0; x < 790; i++) { const w = 20 + az() * 28, h = 28 + az() * 60; s += r(x, 118 - h, w, h + 10, i % 2 ? '#7fb8df' : '#8cc1e5'); x += w + az() * 8; }
  return s + p('M0 118Q190 96 400 114T780 106V170H0Z', '#8fc58b');
})();

/** Rellena la última calle en el móvil, donde sobran dos solares. */
const PARQUE = arbol(40, 108, 0.9) + arbol(118, 110, 1.1) + arbol(84, 104, 0.6) + r(62, 92, 34, 4, '#8b6443', 1) + r(62, 84, 34, 4, '#a5703f', 1) + r(66, 96, 3, 10, '#46525c') + r(89, 96, 3, 10, '#46525c');
const Parque = () => <span className="parque" aria-hidden><Dibujo vista="0 0 160 110" s={PARQUE} bulto={BULTO.edificio} /></span>;

/** Lo que pide atención en cada sitio, dicho con palabras. */
function avisos(mundo: Mundo): Partial<Record<ParteActividades, string>> {
  const { atleta, justicia, prision, concursos } = mundo.datos, yo = protagonista(mundo);
  return {
    ...(expediente(mundo, yo.id).activas.length > 0 && { hospital: 'No te encuentras bien' }),
    ...(atleta.ofertas.length > 0 && { deporte: 'Tienes ofertas' }),
    ...((justicia.condena || prision.fuga) && { justicia: prision.fuga ? 'Te están buscando' : 'Cumples una condena' }),
    ...(!tieneFama(mundo) ? { fama: 'Cerrado hasta que tengas fama' } : mundo.datos.fama.rumor ? { fama: 'Hay un rumor sobre ti' } : {}),
    ...(concursos.actual && { concursos: 'Estás en un programa' }),
  };
}

/** Tu ciudad: cada edificio abre una parte. Con un sitio elegido se encoge para dejar hueco a lo que hay dentro. */
export function Ciudad({ mundo, elegida, alElegir, alIr }: { mundo: Mundo; elegida: ParteActividades | null; alElegir: (p: ParteActividades | null) => void; alIr: (destino: 'profesional') => void }) {
  const yo = protagonista(mundo), edad = edadDe(mundo, yo), { curso } = mundo.datos.estudios, aviso = avisos(mundo), grupo = useRef<HTMLDivElement>(null);
  const oficio = curso ? (edad < 18 ? 'colegio' : 'universidad') : edad < 16 ? 'colegio' : 'trabajo';
  // En el móvil la calle encogida se desliza: que se vea el sitio en el que estás, sin mover la página.
  useEffect(() => {
    const g = grupo.current, b = g?.querySelector<HTMLElement>('[aria-pressed=true]');
    if (g && b) g.scrollLeft = b.offsetLeft - (g.clientWidth - b.offsetWidth) / 2;
  }, [elegida]);
  const sitio = (clave: string, dibujo: string, nombre: string, alPulsar: () => void, extra: { pulsado?: boolean; nota?: string | undefined; cerrado?: boolean } = {}) => (
    <button key={clave} type="button" data-cerrado={extra.cerrado || undefined} aria-pressed={extra.pulsado} aria-description={extra.nota} title={extra.nota} onClick={alPulsar}>
      <span className="solar" aria-hidden>
        <Dibujo vista={VISTA_EDIFICIO} s={dibujo} bulto={BULTO.edificio} />
        {extra.cerrado ? <b className="cerrojo"><Lock size={16} /></b> : extra.nota && <i />}
      </span>
      <span className="acera" data-largo={nombre.length > 11 || undefined}>{nombre}</span>
    </button>
  );
  const edificio = ([id, nombre]: [ParteActividades, string]) => sitio(id, EDIFICIOS[id], nombre, () => alElegir(id), { pulsado: elegida === id, nota: aviso[id], cerrado: id === 'fama' && !tieneFama(mundo) });
  return (
    <section className={elegida ? 'ciudad encogida' : 'ciudad'}>
      {elegida ? <button className="boton suave" onClick={() => alElegir(null)}>Ver toda la ciudad</button> : <h2>¿A dónde vas?</h2>}
      <div className="calles">
        {!elegida && <Dibujo clase="lejos" vista="0 0 780 170" corte="xMidYMax slice" s={LEJOS} />}
        <div className="manzana" role="group" aria-label="Partes de las actividades" ref={grupo}>
          {edificio(NOMBRES[0]!)}
          {!elegida && sitio('oficio', EDIFICIOS[oficio], oficio === 'colegio' ? 'Tu colegio' : oficio === 'universidad' ? 'Tus estudios' : 'Tu trabajo', () => alIr('profesional'))}
          {NOMBRES.slice(1).map(edificio)}
          {!elegida && <><Parque /><Parque /></>}
        </div>
        {!elegida && <><Dibujo clase="trafico uno" vista="0 -10 130 72" s={vehiculo('coche', '#d8434e')} bulto={BULTO.vehiculo} /><Dibujo clase="trafico dos" vista="0 -22 136 84" s={vehiculo('furgoneta', '#f8fbfe')} bulto={BULTO.vehiculo} /></>}
      </div>
    </section>
  );
}

/** Deja hechos los edificios mientras se está en la portada, para que la ciudad se abra al momento. */
export const prepararCiudad = () => preparar([...Object.values(EDIFICIOS).map((s) => encuadrar(VISTA_EDIFICIO, s, 'xMidYMax meet', BULTO.edificio)), encuadrar('0 0 160 110', PARQUE, 'xMidYMax meet', BULTO.edificio)].flatMap((x) => x.encargo ?? []));
