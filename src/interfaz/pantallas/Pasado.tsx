import { Zap } from 'lucide-react';
import { useState } from 'react';
import { ciudadPorId } from '../../datos/paises';
import { edadDe, nombreCompleto, protagonista } from '../../motor/consultas';
import type { Mundo } from '../../motor/tipos';
import { costeEnergia } from '../../sistemas/energia';
import { deQueOsConoceis, hitosDe, ocupacionRecordada, type Hito } from '../../sistemas/pasado';
import { LOCALIZAR, motivoNoReencontrar } from '../../sistemas/vinculos';
import { enAnios, frasesFamilia } from '../textos';

const A_LA_VISTA = 6, DE_GOLPE = 40;
const limpio = (t: string) => t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

export const Hitos = ({ hitos }: { hitos: Hito[] }) => <ol className="historia">{hitos.toReversed().map((h, i) => <li key={i}><small>{h.anio}</small><p>{h.texto}</p></li>)}</ol>;

/** Quienes ya no ves. Siguen su vida, y puedes escribirles. */
export function Pasado({ mundo, alReencontrar }: { mundo: Mundo; alReencontrar: (id: string) => void }) {
  const [todos, setTodos] = useState(false), [busca, setBusca] = useState('');
  const viva = !protagonista(mundo).fallecimiento, { gente } = mundo.datos.pasado;
  const lista = Object.entries(gente).filter(([, r]) => r.v).sort(([, a], [, b]) => Number(!!a.p.fallecimiento) - Number(!!b.p.fallecimiento) || b.v!.maxima - a.v!.maxima || b.desde - a.desde);
  if (!lista.length) return null;
  const largo = lista.length > A_LA_VISTA + 2;
  const hallados = busca.trim() ? lista.filter(([id, r]) => limpio(`${nombreCompleto(r.p)} ${deQueOsConoceis(mundo, id, r.v!) ?? ''} ${ciudadPorId(r.p.ciudadId).nombre}`).includes(limpio(busca.trim()))) : lista;
  const visibles = !largo || todos ? hallados.slice(0, DE_GOLPE) : lista.slice(0, A_LA_VISTA);
  return (
    <section className="del-pasado">
      <h2>Gente de tu pasado<small>{lista.length}</small></h2>
      <p className="nota">Ya no coincidís, pero su vida sigue. Puede que volváis a encontraros.</p>
      {largo && todos && <label className="campo"><span>Buscar por nombre, sitio o ciudad</span><input type="search" value={busca} onChange={(e) => setBusca(e.target.value)} /></label>}
      <ul className="listado">
        {visibles.map(([id, r]) => {
          const { p } = r, motivo = motivoNoReencontrar(mundo, id), hitos = hitosDe(mundo, id), trabajo = ocupacionRecordada(mundo, r), nombre = nombreCompleto(p);
          return (
            <li key={id}>
              <div>
                <strong>{nombre}</strong>
                <small>{p.fallecimiento ? `Murió en ${p.fallecimiento.anio}, con ${enAnios(p.fallecimiento.edad)}` : [enAnios(edadDe(mundo, p)), trabajo, p.ciudadId !== protagonista(mundo).ciudadId && `vive en ${ciudadPorId(p.ciudadId).nombre}`].filter(Boolean).join(', ')}</small>
                {frasesFamilia(mundo, p).length > 0 && <small>{frasesFamilia(mundo, p).join('. ')}</small>}
                <small>{deQueOsConoceis(mundo, id, r.v!)}</small>
                {hitos.length > 0 && <details><summary>Qué ha sido de {p.nombre}</summary><Hitos hitos={hitos} /></details>}
              </div>
              {viva && !p.fallecimiento && <button className="boton" disabled={!!motivo} title={motivo ?? undefined} aria-label={`Escribir a ${nombre}`} onClick={() => alReencontrar(id)}>Escribir<small className="gasto"><Zap aria-hidden size={14} />{costeEnergia(mundo, LOCALIZAR(id))}<span className="oculto"> de energía</span></small></button>}
            </li>
          );
        })}
      </ul>
      {busca && !hallados.length && <p className="tranquilo">No recuerdas a nadie así.</p>}
      {todos && hallados.length > DE_GOLPE && <p className="nota">Hay {hallados.length - DE_GOLPE} más. Búscalos por su nombre o por el sitio donde os conocisteis.</p>}
      {largo && <button className="enlace ver-todos" aria-expanded={todos} onClick={() => { setTodos(!todos); setBusca(''); }}>{todos ? 'Ver menos' : `Ver a los ${lista.length}`}</button>}
    </section>
  );
}
