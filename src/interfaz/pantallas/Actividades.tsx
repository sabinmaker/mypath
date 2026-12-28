import { useState } from 'react';
import type { GrupoObjeto } from '../../datos/objetos';
import { edadDe, protagonista } from '../../motor/consultas';
import type { Mundo } from '../../motor/tipos';
import { CasaPorDentro } from '../escenas/CasaPorDentro';
import { Ciudad } from '../escenas/Ciudad';
import { Aficiones } from './actividades/Aficiones';
import { Ayuntamiento } from './actividades/Ayuntamiento';
import { Casino } from './actividades/Casino';
import { Compras } from './actividades/Compras';
import { Concursos } from './actividades/Concursos';
import { Fama } from './actividades/Fama';
import { Imagen } from './Imagen';
import { Idiomas } from './actividades/Idiomas';
import { Justicia } from './actividades/Justicia';
import { Mascotas } from './actividades/Mascotas';
import { Energia } from './actividades/piezas';
import { Planes } from './actividades/Planes';
import { Viajes } from './actividades/Viajes';
import { Deportes } from './Deportes';
import { TuSalud } from './Salud';
import { Fertilidad } from './actividades/Fertilidad';
import { Opciones } from '../Opciones';
import { AvisoPendiente } from './LoUltimo';
import { Casa } from './patrimonio/Casa';
import { Inversion } from './patrimonio/Inversion';
import { Loteria } from './patrimonio/Loteria';

import type { Descanso } from '../../datos/descanso';

export type ParteActividades = 'casa' | 'imagen' | 'fama' | 'planes' | 'aficiones' | 'idiomas' | 'deporte' | 'viajes' | 'compras' | 'mascotas' | 'hospital' | 'ayuntamiento' | 'inversiones' | 'loteria' | 'casino' | 'concursos' | 'justicia';
/** Las que mueven dinero y no gastan energía. */
const DE_DINERO: ParteActividades[] = ['casa', 'inversiones', 'loteria'];
const CON_ENERGIA: ParteActividades[] = ['planes', 'aficiones', 'idiomas', 'deporte', 'viajes', 'casino', 'concursos', 'fama'];
export interface AccionesActividades {
  alDescansar: (id: Descanso) => void;
  alAbrirPersona: (id: string) => void;
  alCambiar: (mundo: Mundo) => void;
}
type Props = AccionesActividades & { mundo: Mundo };

/** Tu salud y, aparte, todo lo de tener hijos o no tenerlos. */
function Hospital(props: Props) {
  const [ver, setVer] = useState<'salud' | 'fertilidad'>('salud');
  return (
    <>
      {edadDe(props.mundo, protagonista(props.mundo)) >= 18 && !protagonista(props.mundo).fallecimiento && <div className="grandes"><Opciones nombre="En el hospital" valor={ver} opciones={[['salud', 'Tu salud'], ['fertilidad', 'Fertilidad']]} alElegir={setVer} /></div>}
      {ver === 'salud' ? <TuSalud {...props} /> : <Fertilidad mundo={props.mundo} alCambiar={props.alCambiar} />}
    </>
  );
}

interface Salidas { /** A lo que es de otro apartado. */ alIr: (destino: 'profesional' | 'cosas' | 'relaciones') => void; alMudarse: () => void; alSubastas: () => void; /** A «Deporte y espectáculo», en Trabajo. */ alEscena: () => void }
export function Actividades({ mundo, inicio = null, alIr, alMudarse, alSubastas, alEscena, ...acciones }: Props & Salidas & { inicio?: ParteActividades | null }) {
  const [parte, setParte] = useState<ParteActividades | null>(inicio);
  const [tienda, setTienda] = useState<GrupoObjeto>('Accesorios');
  // Solo se cuenta lo que ha ocurrido desde que se abrió esta parte.
  const [desde, setDesde] = useState(mundo.datos.diario.length);
  const ultimas = mundo.datos.diario.slice(desde).slice(-3);
  const props = { mundo, ...acciones }, viva = !protagonista(mundo).fallecimiento, mayor = edadDe(mundo, protagonista(mundo)) >= 14;
  const abrir = (p: ParteActividades | null) => { setParte(p); setDesde(mundo.datos.diario.length); };
  return (
    <div className="lista actividades">
      <Ciudad mundo={mundo} elegida={parte} alElegir={abrir} alIr={alIr} />
      {ultimas.length > 0 && <section className="lo-ultimo" aria-live="polite">{ultimas.map((e, i) => <p key={`${desde}-${i}`}>{e.texto}</p>)}</section>}
      {(!parte || CON_ENERGIA.includes(parte)) && !protagonista(mundo).fallecimiento && <Energia mundo={mundo} alDescansar={acciones.alDescansar} />}
      {parte && DE_DINERO.includes(parte) && (
        <div className="lista patrimonio">
          <AvisoPendiente mundo={mundo} />
          {parte === 'casa' ? <>{viva && <CasaPorDentro mundo={mundo} alCambiar={acciones.alCambiar} alAbrirPersona={acciones.alAbrirPersona} alMascotas={() => alIr('relaciones')} alBienes={(p) => (p === 'subastas' ? alSubastas() : alIr('cosas'))} />}{mayor && <Casa {...props} alMudarse={alMudarse} />}</>
            : parte === 'loteria' ? <Loteria {...props} /> : mayor ? <Inversion {...props} /> : <p className="tranquilo">Podrás invertir por tu cuenta cuando seas mayor.</p>}
        </div>
      )}
      {parte === null || DE_DINERO.includes(parte) ? null : parte === 'imagen' ? <Imagen mundo={mundo} alCambiar={acciones.alCambiar} /> : parte === 'fama' ? <Fama mundo={mundo} alCambiar={acciones.alCambiar} /> : parte === 'aficiones' ? <Aficiones mundo={mundo} alCambiar={acciones.alCambiar} alEscena={alEscena} alDeporte={() => abrir('deporte')} alTienda={(g) => { setTienda(g); abrir('compras'); }} alPatrimonio={() => alIr('cosas')} /> : parte === 'idiomas' ? <Idiomas {...props} /> : parte === 'deporte' ? <Deportes {...props} alTrabajo={() => alIr('profesional')} /> : parte === 'hospital' ? <Hospital {...props} /> : parte === 'ayuntamiento' ? <Ayuntamiento {...props} /> : parte === 'planes' ? <Planes {...props} /> : parte === 'viajes' ? <Viajes {...props} /> : parte === 'compras' ? <Compras {...props} inicio={tienda} /> : parte === 'mascotas' ? <Mascotas {...props} alVerlas={() => alIr('relaciones')} /> : parte === 'concursos' ? <Concursos mundo={mundo} alCambiar={acciones.alCambiar} /> : parte === 'casino' ? <Casino mundo={mundo} alCambiar={acciones.alCambiar} /> : parte === 'justicia' ? <Justicia {...props} /> : null}
    </div>
  );
}
