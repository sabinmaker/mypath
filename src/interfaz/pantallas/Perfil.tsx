import { useState } from 'react';
import { ciudadPorId } from '../../datos/paises';
import { edadDe, nombreCompleto, persona, protagonista } from '../../motor/consultas';
import type { Mundo } from '../../motor/tipos';
import { complexionDe, enMetros, estatura, raicesDe } from '../../sistemas/aspecto';
import { nombreLugar } from '../../sistemas/emigracion';
import type { EntradaDiario } from '../../sistemas/diario';
import { Bandera } from '../Bandera';
import { luz } from '../luz';
import { Libro } from '../escenas/Libro';
import { Album } from '../Retrato';
import { Caracter } from './Caracter';
import { Imagen } from './Imagen';
import { Identidad } from './Identidad';
import { TuLugar } from './Lugar';
import { enAnios } from '../textos';
import { enMoneda } from '../../sistemas/textos';
import { Hitos } from './Pasado';

const fecha = new Intl.DateTimeFormat('es-ES', { dateStyle: 'long' });
const FILTROS = { todo: 'Todo', importante: 'Importante', familia: 'Familia', amor: 'Amor', amistad: 'Amistad', salud: 'Salud' };

function Diario({ mundo }: { mundo: Mundo }) {
  const [filtro, setFiltro] = useState<keyof typeof FILTROS>('todo');
  const [quien, setQuien] = useState('');
  const yo = protagonista(mundo);
  const { diario } = mundo.datos;
  const gente = [...new Set(diario.flatMap((e) => e.personas ?? []))]
    .map((id) => ({ id, p: mundo.personas[id] ?? mundo.datos.pasado.gente[id]?.p }))
    .flatMap(({ id, p }) => (p ? [{ id, nombre: nombreCompleto(p) }] : []))
    .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
  const anios = new Map<number, EntradaDiario[]>();
  for (const e of diario.toReversed()) {
    if (filtro === 'importante' ? !e.importante : filtro !== 'todo' && e.tipo !== filtro) continue;
    if (quien && !e.personas?.includes(quien)) continue;
    anios.set(e.anio, [e, ...(anios.get(e.anio) ?? [])]);
  }
  return (
    <section className="diario">
      <h2>Diario</h2>
      <div className="filtros">
        <div className="fichas" role="group" aria-label="Filtrar el diario">
          {Object.entries(FILTROS).map(([id, nombre]) => (
            <button key={id} aria-pressed={filtro === id} onClick={() => setFiltro(id as keyof typeof FILTROS)}>{nombre}</button>
          ))}
        </div>
        {gente.length > 0 && (
          <select aria-label="Persona" value={quien} onChange={(e) => setQuien(e.target.value)}>
            <option value="">Cualquier persona</option>
            {gente.map((g) => <option key={g.id} value={g.id}>{g.nombre}</option>)}
          </select>
        )}
      </div>
      {anios.size === 0 && <p className="tranquilo">No hay nada escrito con ese filtro.</p>}
      <ol>
        {[...anios].map(([a, entradas]) => (
          <li key={a}>
            <h3 style={luz(entradas[0]!.edad)} aria-label={`${a === yo.nacimiento.anio ? 'Nacimiento' : enAnios(entradas[0]!.edad)}, ${a}`}><b>{entradas[0]!.edad}</b><small>{a}</small></h3>
            <div>
              {entradas.map((e, i) => (
                <p key={i} className={e.importante ? 'importante' : undefined}>
                  {e.decision && <span>{e.decision}</span>}{e.texto}
                </p>
              ))}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

/** Las vidas que ya has jugado en esta misma partida. */
function Antepasados({ mundo }: { mundo: Mundo }) {
  return (
    <section className="antepasados">
      <h2>Quienes vinieron antes</h2>
      {mundo.datos.linaje.vidas.toReversed().map((v) => (
        <article key={v.id}>
          <h3>{v.nombre}</h3>
          <p className="nota">{v.titulo && `${v.titulo}. `}{v.desde} – {v.hasta}{v.oficio && `. ${v.oficio}`}. Dejó {enMoneda(mundo, Math.max(0, v.patrimonio))}.</p>
          {(v.casas.length > 0 || v.negocios.length > 0) && <p>{[v.casas.length > 0 && `Tenía ${v.casas.map((c) => c[0]!.toLowerCase() + c.slice(1)).join(', ')}`, v.negocios.length > 0 && `Llevó ${v.negocios.map((n) => `${n.nombre} (${n.desde}–${n.hasta})`).join(', ')}`].filter(Boolean).join('. ')}.</p>}
          <details><summary>Lo más importante de su diario</summary><Hitos hitos={v.momentos} /></details>
        </article>
      ))}
    </section>
  );
}

export type PartePerfil = 'antes' | 'diario' | 'caracter' | 'imagen' | 'lugar';
export function Perfil({ mundo, inicio = 'diario', alCambiar }: { mundo: Mundo; inicio?: PartePerfil; alCambiar: (mundo: Mundo) => void }) {
  const [parte, setParte] = useState<PartePerfil>(inicio);
  const yo = protagonista(mundo);
  const lugar = ciudadPorId(mundo.datos.residencia.historial[0]!.ciudadId);
  const { dia, mes, anio } = yo.nacimiento, fisico = mundo.datos.aspecto[yo.id]!, raices = raicesDe(fisico);
  const padres = yo.progenitores.map((id) => nombreCompleto(persona(mundo, id)));

  return (
    <div className="perfil">
      <Libro mundo={mundo} />
      <section>
        <h2>Cómo has cambiado</h2>
        <Album mundo={mundo} id={yo.id} />
        <dl className="datos">
          <div><dt>Nacimiento</dt><dd>{fecha.format(new Date(anio, mes - 1, dia))}</dd></div>
          <div><dt>Lugar</dt><dd><Bandera pais={lugar.paisId} /> {nombreLugar(lugar.id)}</dd></div>
          <div><dt>Sexo</dt><dd>{yo.sexo === 'hombre' ? 'Hombre' : 'Mujer'}</dd></div>
          <div><dt>Padres</dt><dd>{padres.join(' y ')}</dd></div>
          <div><dt>Estatura</dt><dd>{enMetros(estatura(fisico, yo.sexo, edadDe(mundo, yo)))}</dd></div>
          {edadDe(mundo, yo) >= 3 && <div><dt>Complexión</dt><dd>{complexionDe(fisico)}</dd></div>}
          <div><dt>Tus antepasados</dt><dd>{raices.length === 1 ? raices[0]!.nombre : raices.map((r) => `${r.nombre}, ${r.parte}\u00a0%`).join('; ')}</dd></div>
        </dl>
      </section>
      <div className="partes" role="group" aria-label="Partes del perfil">
        <button aria-pressed={parte === 'diario'} onClick={() => setParte('diario')}>Diario</button>
        <button aria-pressed={parte === 'caracter'} onClick={() => setParte('caracter')}>Carácter</button>
        {!yo.fallecimiento && <button aria-pressed={parte === 'imagen'} onClick={() => setParte('imagen')}>Imagen</button>}
        <button aria-pressed={parte === 'lugar'} onClick={() => setParte('lugar')}>Lugar</button>
        {mundo.datos.linaje.vidas.length > 0 && <button aria-pressed={parte === 'antes'} onClick={() => setParte('antes')}>Tu familia</button>}
      </div>
      {parte === 'antes' ? <Antepasados mundo={mundo} /> : parte === 'diario' ? <Diario mundo={mundo} /> : parte === 'lugar' ? <TuLugar mundo={mundo} alCambiar={alCambiar} /> : parte === 'imagen' ? <><Imagen mundo={mundo} alCambiar={alCambiar} /><Identidad mundo={mundo} alCambiar={alCambiar} /></> : <Caracter mundo={mundo} />}
    </div>
  );
}
