import { useState } from 'react';
import { AFICIONES, type FichaAficion } from '../../datos/aficiones';
import { VECES } from '../../datos/energia';
import { aparecido } from '../../datos/epocas';
import { edadDe, protagonista } from '../../motor/consultas';
import type { Mundo } from '../../motor/tipos';
import { caracterDe, describirFacilidad } from '../../sistemas/caracter';
import { costeEnergia, vecesHecho } from '../../sistemas/energia';
import { aprovecharAficion } from '../../sistemas';
import { costeFruto, costeOcio, esDeporteTuyo, estancado, frutoHecho, frutosDe, motivoNoAficion, motivoNoFruto, nivelAficion, reqAficion, tusAficiones } from '../../sistemas/ocio';
import { enMoneda, segunGenero } from '../../sistemas/textos';
import { Medidor, palabra } from '../Medidor';
import { CasaPorDentro } from '../escenas/CasaPorDentro';
import { Ciudad } from '../escenas/Ciudad';
import { Ayuntamiento } from './actividades/Ayuntamiento';
import { Casino } from './actividades/Casino';
import { Compras } from './actividades/Compras';
import { Concursos } from './actividades/Concursos';
import { Fama } from './actividades/Fama';
import { Imagen } from './Imagen';
import { Idiomas } from './actividades/Idiomas';
import { Justicia } from './actividades/Justicia';
import { Mascotas } from './actividades/Mascotas';
import { Energia, Fila, Gasto, propio } from './actividades/piezas';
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
import { Estampa } from '../Estampa';
import { DE_AFICION, DE_GRUPO_AFICION } from '../estampas/tablas';

export type ParteActividades = 'casa' | 'imagen' | 'fama' | 'planes' | 'aficiones' | 'idiomas' | 'deporte' | 'viajes' | 'compras' | 'mascotas' | 'hospital' | 'ayuntamiento' | 'inversiones' | 'loteria' | 'casino' | 'concursos' | 'justicia';
/** Las que mueven dinero y no gastan energía. */
const DE_DINERO: ParteActividades[] = ['casa', 'inversiones', 'loteria'];
const CON_ENERGIA: ParteActividades[] = ['planes', 'aficiones', 'idiomas', 'deporte', 'viajes', 'casino', 'concursos', 'fama'];
export interface AccionesActividades {
  alDescansar: (id: Descanso) => void;
  alPracticar: (id: string) => void;
  alAbrirPersona: (id: string) => void;
  alCambiar: (mundo: Mundo) => void;
}
type Props = AccionesActividades & { mundo: Mundo };

function Aficiones({ mundo, alPracticar, alCambiar }: Props) {
  const yo = protagonista(mundo), edad = edadDe(mundo, yo);
  const c = caracterDe(mundo, yo.id), { ocio } = mundo.datos;
  // Los idiomas tienen su propio apartado.
  const tuyas = tusAficiones(mundo).filter((a) => a.id !== 'idiomas');
  const nuevas = AFICIONES.filter((a) => aparecido('aficion', a.id, mundo.anio) && !tuyas.includes(a) && a.id !== 'idiomas' && edad >= a.edad[0] && edad <= a.edad[1]);
  const [grupo, setGrupo] = useState<FichaAficion['grupo']>('Cuerpo');
  const grupos = ['Cuerpo', 'Arte', 'Mente', 'Casa', 'Aire libre'] as const;
  const talento = ({ don, id }: FichaAficion) => (esDeporteTuyo(mundo, id) === 'entrenando' ? 'Es el mismo nivel con el que compites. Entrenando se mejora más deprisa' : esDeporteTuyo(mundo, id) === 'jugando' ? 'Jugando por gusto se mejora despacio. Para llegar lejos, apúntate en «Deporte»' : estancado(mundo, id) ? 'Llevas tiempo sin mejorar. Puede que hayas llegado a tu tope' : describirFacilidad(c, don));
  return (
    <>
      {tuyas.length > 0 && (
        <section>
          <h2>Tus aficiones</h2>
          <div className="habilidades">
            {tuyas.map((a) => {
              const nivel = Math.round(nivelAficion(mundo, a.id)), motivo = motivoNoAficion(mundo, a.id);
              const { ya, luego } = frutosDe(mundo, a.id);
              const logro = ocio.logros.findLast((l) => l.aficion === a.id);
              return (
                <div key={a.id} className="con-estampa">
                  <Estampa de={DE_AFICION[a.id]!} />
                  <Medidor nombre={a.nombre} valor={nivel} texto={palabra(nivel, ['Maestría', 'Gran nivel', 'Con soltura', 'Principiante'])} />
                  {logro && <p>{logro.anio}: {segunGenero(a.logros[[25, 50, 75].indexOf(logro.nivel)]!, yo.sexo).replace('{ciudad}', 'tu ciudad')}</p>}
                  <p>{talento(a)}</p>
                  {!yo.fallecimiento && ya.length > 0 && (
                    <div className="frutos" role="group" aria-label={`Lo que puedes hacer con ${a.nombre.toLowerCase()}`}>
                      {ya.map((x) => { const no = motivoNoFruto(mundo, a.id, x.id), r = costeFruto(mundo, a.id, x); return (
                        <button key={x.id} className="boton" disabled={!!no} onClick={() => alCambiar(aprovecharAficion(mundo, a.id, x.id))}>{x.nombre}{!frutoHecho(mundo, a.id, x.id) && !no && <em>Nuevo</em>}<small>{no ? (vecesHecho(mundo, r.clave) ? 'Hecho este año' : propio(no) ?? 'Ahora no') : r.coste ? `Cuesta ${enMoneda(mundo, r.coste)}` : x.paga ? 'Se cobra' : 'Por gusto'}</small></button>
                      ); })}
                    </div>
                  )}
                  {!yo.fallecimiento && luego && <p className="nota">{luego.edad && edad < luego.edad ? `Desde los ${luego.edad} años` : 'Si sigues mejorando'} podrás {luego.nombre.replace(/^./, (l) => l.toLowerCase())}.</p>}
                  {!yo.fallecimiento && <button className="boton" disabled={!!motivo} onClick={() => alPracticar(a.id)} aria-label={`Practicar ${a.nombre.toLowerCase()}`}>{motivo && vecesHecho(mundo, `aficion:${a.id}`) >= VECES.aficion! ? 'Por este año, ya está bien' : propio(motivo) ?? (vecesHecho(mundo, `aficion:${a.id}`) ? 'Dedicarle más tiempo' : 'Dedicarle tiempo')}<Gasto mundo={mundo} energia={costeEnergia(mundo, reqAficion(mundo, a.id))} /></button>}
                </div>
              );
            })}
          </div>
        </section>
      )}
      {!yo.fallecimiento && edad >= 5 && (
        <section>
          <h2>{tuyas.length ? 'Probar algo nuevo' : 'Encuentra algo que te guste'}</h2>
          <div className="fichas" role="group" aria-label="Tipo de afición">
            {grupos.map((g) => <button key={g} aria-pressed={grupo === g} onClick={() => setGrupo(g)}><Estampa de={DE_GRUPO_AFICION[g]!} mini />{g}</button>)}
          </div>
          <ul className="listado">
            {nuevas.filter((a) => a.grupo === grupo).map((a) => {
              const motivo = motivoNoAficion(mundo, a.id), coste = costeOcio(mundo, a.coste);
              return (
                <Fila key={a.id} dibujo={<Estampa de={DE_AFICION[a.id]!} />} titulo={a.nombre} precio={coste ? enMoneda(mundo, coste) : 'Gratis'} gasto={<Gasto mundo={mundo} energia={costeEnergia(mundo, reqAficion(mundo, a.id))} />} motivo={motivo} boton="Probar" etiqueta={`Practicar ${a.nombre.toLowerCase()}`} alPulsar={() => alPracticar(a.id)}
                  detalle={[a.salud >= 1 && 'Buena para la salud', a.gente >= 0.2 && 'Se conoce gente'].filter(Boolean).join('. ') || undefined} />
              );
            })}
          </ul>
          {!nuevas.some((a) => a.grupo === grupo) && <p className="tranquilo">No queda nada por probar aquí a tu edad.</p>}
        </section>
      )}
    </>
  );
}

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

interface Salidas { /** A lo que es de otro apartado. */ alIr: (destino: 'profesional' | 'cosas' | 'relaciones') => void; alMudarse: () => void; alSubastas: () => void }
export function Actividades({ mundo, inicio = null, alIr, alMudarse, alSubastas, ...acciones }: Props & Salidas & { inicio?: ParteActividades | null }) {
  const [parte, setParte] = useState<ParteActividades | null>(inicio);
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
      {parte === null || DE_DINERO.includes(parte) ? null : parte === 'imagen' ? <Imagen mundo={mundo} alCambiar={acciones.alCambiar} /> : parte === 'fama' ? <Fama mundo={mundo} alCambiar={acciones.alCambiar} /> : parte === 'aficiones' ? <Aficiones {...props} /> : parte === 'idiomas' ? <Idiomas {...props} /> : parte === 'deporte' ? <Deportes {...props} alTrabajo={() => alIr('profesional')} /> : parte === 'hospital' ? <Hospital {...props} /> : parte === 'ayuntamiento' ? <Ayuntamiento {...props} /> : parte === 'planes' ? <Planes {...props} /> : parte === 'viajes' ? <Viajes {...props} /> : parte === 'compras' ? <Compras {...props} /> : parte === 'mascotas' ? <Mascotas {...props} alVerlas={() => alIr('relaciones')} /> : parte === 'concursos' ? <Concursos mundo={mundo} alCambiar={acciones.alCambiar} /> : parte === 'casino' ? <Casino mundo={mundo} alCambiar={acciones.alCambiar} /> : parte === 'justicia' ? <Justicia {...props} /> : null}
    </div>
  );
}
