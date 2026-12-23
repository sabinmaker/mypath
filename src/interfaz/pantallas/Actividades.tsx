import { useState } from 'react';
import { AFICIONES, type FichaAficion } from '../../datos/aficiones';
import { VECES } from '../../datos/energia';
import { aparecido } from '../../datos/epocas';
import type { Adiccion, Grado, Habito } from '../../datos/habitos';
import { edadDe, protagonista } from '../../motor/consultas';
import type { Mundo } from '../../motor/tipos';
import { caracterDe, descubierto, describirTalento, potencialEn } from '../../sistemas/caracter';
import { costeEnergia, vecesHecho } from '../../sistemas/energia';
import type { Via } from '../../sistemas/enfermedades';
import type { Metodo } from '../../sistemas/habitos';
import { costeOcio, motivoNoAficion, nivelAficion, reqAficion, tusAficiones } from '../../sistemas/ocio';
import { enMoneda, segunGenero } from '../../sistemas/textos';
import { Medidor, palabra } from '../Medidor';
import { Ciudad } from '../escenas/Ciudad';
import { Casino } from './actividades/Casino';
import { Compras } from './actividades/Compras';
import { Concursos } from './actividades/Concursos';
import { Justicia } from './actividades/Justicia';
import { Mascotas } from './actividades/Mascotas';
import { Energia, Fila, Gasto, propio } from './actividades/piezas';
import { Planes } from './actividades/Planes';
import { Viajes } from './actividades/Viajes';
import { Deportes } from './Deportes';
import { Salud } from './Salud';

import type { Descanso } from '../../datos/descanso';

export type ParteActividades = 'planes' | 'aficiones' | 'deporte' | 'viajes' | 'compras' | 'mascotas' | 'casino' | 'concursos' | 'salud' | 'justicia';
const CON_ENERGIA: ParteActividades[] = ['planes', 'aficiones', 'deporte', 'viajes', 'casino', 'concursos'];
export interface AccionesActividades {
  alDescansar: (id: Descanso) => void;
  alPracticar: (id: string) => void;
  alCuidarse: (habito: Habito, grado: Grado) => void;
  alDejar: (adiccion: Adiccion, metodo: Metodo) => void;
  alRevisar: (privada: boolean) => void;
  alTratar: (enfermedad: string, via: Via | null) => void;
  alAbrirPersona: (id: string) => void;
  alCambiar: (mundo: Mundo) => void;
}
type Props = AccionesActividades & { mundo: Mundo };

function Aficiones({ mundo, alPracticar }: Props) {
  const yo = protagonista(mundo), edad = edadDe(mundo, yo);
  const c = caracterDe(mundo, yo.id), { ocio } = mundo.datos;
  const tuyas = tusAficiones(mundo);
  const nuevas = AFICIONES.filter((a) => aparecido('aficion', a.id, mundo.anio) && !tuyas.includes(a) && edad >= a.edad[0] && edad <= a.edad[1]);
  const [grupo, setGrupo] = useState<FichaAficion['grupo']>('Cuerpo');
  const grupos = ['Cuerpo', 'Arte', 'Mente', 'Casa', 'Aire libre'] as const;
  // Cuánto falta para descubrirlo no se dice: lo rápido que se nota ya sería una pista.
  const talento = ({ don, id }: FichaAficion) => (descubierto(c, don) ? `${describirTalento(c.talentos[don])}. Puedes llegar a ${potencialEn(c, don, id)}` : 'Sigue practicando para saber si tienes talento');
  return (
    <>
      {tuyas.length > 0 && (
        <section>
          <h2>Tus aficiones</h2>
          <div className="habilidades">
            {tuyas.map((a) => {
              const nivel = Math.round(nivelAficion(mundo, a.id)), motivo = motivoNoAficion(mundo, a.id);
              const logro = ocio.logros.findLast((l) => l.aficion === a.id);
              return (
                <div key={a.id}>
                  <Medidor nombre={a.nombre} valor={nivel} tope={descubierto(c, a.don) ? potencialEn(c, a.don, a.id) : undefined} texto={palabra(nivel, ['Maestría', 'Gran nivel', 'Con soltura', 'Principiante'])} />
                  {logro && <p>{logro.anio}: {segunGenero(a.logros[[25, 50, 75].indexOf(logro.nivel)]!, yo.sexo).replace('{ciudad}', 'tu ciudad')}</p>}
                  <p>{talento(a)}</p>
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
            {grupos.map((g) => <button key={g} aria-pressed={grupo === g} onClick={() => setGrupo(g)}>{g}</button>)}
          </div>
          <ul className="listado">
            {nuevas.filter((a) => a.grupo === grupo).map((a) => {
              const motivo = motivoNoAficion(mundo, a.id), coste = costeOcio(mundo, a.coste);
              return (
                <Fila key={a.id} titulo={a.nombre} precio={coste ? enMoneda(mundo, coste) : 'Gratis'} gasto={<Gasto mundo={mundo} energia={costeEnergia(mundo, reqAficion(mundo, a.id))} />} motivo={motivo} boton="Probar" etiqueta={`Practicar ${a.nombre.toLowerCase()}`} alPulsar={() => alPracticar(a.id)}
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

export function Actividades({ mundo, inicio = null, alIr, ...acciones }: Props & { inicio?: ParteActividades | null; /** A los edificios que son de otro apartado. */ alIr: (destino: 'casa' | 'profesional') => void }) {
  const [parte, setParte] = useState<ParteActividades | null>(inicio);
  // Solo se cuenta lo que ha ocurrido desde que se abrió esta parte.
  const [desde, setDesde] = useState(mundo.datos.diario.length);
  const ultimas = mundo.datos.diario.slice(desde).slice(-3);
  const props = { mundo, ...acciones };
  return (
    <div className="lista actividades">
      <Ciudad mundo={mundo} elegida={parte} alElegir={(p) => { setParte(p); setDesde(mundo.datos.diario.length); }} alIr={alIr} />
      {ultimas.length > 0 && <section className="lo-ultimo" aria-live="polite">{ultimas.map((e, i) => <p key={`${desde}-${i}`}>{e.texto}</p>)}</section>}
      {(!parte || CON_ENERGIA.includes(parte)) && !protagonista(mundo).fallecimiento && <Energia mundo={mundo} alDescansar={acciones.alDescansar} />}
      {parte === null ? null : parte === 'aficiones' ? <Aficiones {...props} /> : parte === 'deporte' ? <Deportes {...props} /> : parte === 'planes' ? <Planes {...props} /> : parte === 'viajes' ? <Viajes {...props} /> : parte === 'compras' ? <Compras {...props} /> : parte === 'mascotas' ? <Mascotas {...props} /> : parte === 'concursos' ? <Concursos mundo={mundo} alCambiar={acciones.alCambiar} /> : parte === 'casino' ? <Casino mundo={mundo} alCambiar={acciones.alCambiar} /> : parte === 'justicia' ? <Justicia {...props} /> : <Salud {...props} />}
    </div>
  );
}
