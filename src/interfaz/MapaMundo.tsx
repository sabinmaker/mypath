import { useMemo, useState } from 'react';
import { ciudadPorId, paisPorId } from '../datos/paises';
import { protagonista } from '../motor/consultas';
import type { Mundo } from '../motor/tipos';
import { Bandera } from './Bandera';
import type { NombreDecorado } from './escenas/decorados';
import { Dibujo, Escenario, figura } from './escenas/Escenario';
import { l, o, r } from './escenas/formas';
import { dondeCae, tierra } from './escenas/mapa';

/** Dónde se hizo la foto de cada viaje. */
function escenarioDe(lugar: string, paisId: string, i: number): NombreDecorado {
  const e = paisPorId(paisId).ciudades.find((c) => c.nombre === lugar)?.entorno;
  return e === 'costa' ? (i % 3 ? 'playa' : 'ciudad') : !e || e === 'montana' ? 'campo' : i % 4 === 3 ? 'aeropuerto' : 'ciudad';
}

/** Tu mundo: dónde has vivido y hasta dónde has viajado. */
export function MapaMundo({ mundo, postales = false }: { mundo: Mundo; postales?: boolean }) {
  const yo = protagonista(mundo), { viajes } = mundo.datos.ocio, { historial } = mundo.datos.residencia, [mirado, setMirado] = useState<string | null>(null);
  const vividas = [...new Set(historial.map((h) => h.ciudadId))], casas = [...new Set([...vividas.map((id) => ciudadPorId(id).paisId), yo.paisId])];
  const fuera = [...new Set(viajes.map((v) => v.paisId))].filter((id) => !casas.includes(id));
  const s = useMemo(() => {
    const a = dondeCae(yo.paisId) ?? [195, 100], punto = (id: string, vivido: boolean) => { const p = dondeCae(id), k = vivido ? 6.5 : 5; return p ? o(p[0], p[1], k, k, '#fff') + o(p[0], p[1], k - 2, k - 2, vivido ? '#e2574c' : '#e0a11b') : ''; };
    const rutas = [...fuera, ...casas.filter((id) => id !== yo.paisId)].map((id) => { const p = dondeCae(id); return p ? l(`M${a[0]} ${a[1]}Q${(a[0] + p[0]) / 2} ${Math.max(2, Math.min(a[1], p[1]) - 12 - Math.abs(a[0] - p[0]) * 0.16)} ${p[0]} ${p[1]}`, '#ffd98a', 1.6, '4 5') : ''; }).join('');
    const m = mirado ? dondeCae(mirado) : null;
    return r(0, 0, 390, 214, '#17445c') + tierra() + rutas + fuera.map((id) => punto(id, false)).join('') + casas.map((id) => punto(id, true)).join('') + (m ? `<circle cx="${m[0]}" cy="${m[1]}" r="12" fill="none" stroke="#fff" stroke-width="2.5"/>` : '');
  }, [mundo, mirado]);
  const Pais = ({ id }: { id: string }) => <button type="button" aria-pressed={mirado === id} onClick={() => setMirado(mirado === id ? null : id)}><Bandera pais={id} />{paisPorId(id).nombre}</button>;
  return (
    <section className="tu-mundo">
      <h2>Tu mundo</h2>
      <Dibujo clase="mapa" vista="0 0 390 214" s={s} />
      <div className="leyenda">
        <div><h3><i className="vivido" />Has vivido en</h3><div className="paises">{casas.map((id) => <Pais key={id} id={id} />)}</div></div>
        <div><h3><i />Has viajado a</h3>{fuera.length ? <div className="paises">{fuera.map((id) => <Pais key={id} id={id} />)}</div> : <p className="tranquilo">Todavía no has viajado a otro país.</p>}</div>
      </div>
      {postales && viajes.length > 0 && (
        <ul className="postales" aria-label="Postales de tus viajes">
          {viajes.slice(-6).reverse().map((v, i) => { const edad = Math.max(0, v.anio - yo.nacimiento.anio); return <li key={`${v.anio}-${i}`}><Escenario lugar={escenarioDe(v.lugar, v.paisId, viajes.length - i)} gente={[figura(mundo, yo.id, edad)]} /><strong>{v.lugar}</strong><small>Con {edad} años</small></li>; })}
        </ul>
      )}
    </section>
  );
}
