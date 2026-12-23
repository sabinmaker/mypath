import { useState } from 'react';
import {
  ciudadPorId, CONTINENTES, ENTORNOS, idCiudadPropia, motivoNoCiudad, NIVELES_CIUDAD, PAISES, paisPorId, TAMANOS_CIUDAD, type CiudadPropia,
} from '../datos/paises';
import { Bandera } from './Bandera';

export interface Lugar { paisId: string; /** Sin ciudad, decide el azar. */ ciudadId: string | null; /** Lo que falta para poder usarla. */ motivo: string | null }
const OTRA = 'otra';

/** País y ciudad. La ciudad puede salir de la lista o escribirse a mano. */
export function ElegirLugar({ lugar, propias = [], alAzar = false, alElegir }: { lugar: Lugar; propias?: string[]; alAzar?: boolean; alElegir: (l: Lugar) => void }) {
  const [nueva, setNueva] = useState<CiudadPropia | null>(null);
  const pais = paisPorId(lugar.paisId), tuyas = propias.filter((id) => ciudadPorId(id).paisId === pais.id);
  const usar = (c: CiudadPropia) => {
    const motivo = motivoNoCiudad(c);
    setNueva(c);
    alElegir({ paisId: c.paisId, ciudadId: motivo ? null : idCiudadPropia(c), motivo });
  };
  const elegirPais = (paisId: string) => {
    if (nueva) return usar({ ...nueva, paisId });
    alElegir({ paisId, ciudadId: alAzar ? null : paisPorId(paisId).ciudades[0]!.id, motivo: null });
  };
  const elegirCiudad = (id: string) => {
    if (id === OTRA) return usar({ paisId: pais.id, nombre: '', tamano: 'mediana', entorno: 'interior', nivel: 'normal' });
    setNueva(null);
    alElegir({ paisId: pais.id, ciudadId: id || null, motivo: null });
  };
  const lista = <T extends string>(titulo: string, valor: T, opciones: Record<T, string | { nombre: string }>, poner: (v: T) => void) => (
    <label className="campo"><span>{titulo}</span>
      <select value={valor} onChange={(e) => poner(e.target.value as T)}>
        {(Object.entries(opciones) as [T, string | { nombre: string }][]).map(([id, x]) => <option key={id} value={id}>{typeof x === 'string' ? x : x.nombre}</option>)}
      </select>
    </label>
  );
  return (
    <>
      <label className="campo"><span>País<Bandera pais={pais.id} /></span>
        <select value={pais.id} onChange={(e) => elegirPais(e.target.value)}>
          {CONTINENTES.map((c) => <optgroup key={c} label={c}>{PAISES.filter((p) => p.continente === c).map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}</optgroup>)}
        </select>
      </label>
      <label className="campo"><span>Ciudad</span>
        <select value={nueva ? OTRA : lugar.ciudadId ?? ''} onChange={(e) => elegirCiudad(e.target.value)}>
          {alAzar && <option value="">Al azar</option>}
          {tuyas.length > 0 && <optgroup label="Las que has escrito">{tuyas.map((id) => <option key={id} value={id}>{ciudadPorId(id).nombre}</option>)}</optgroup>}
          {[...pais.ciudades].sort((a, b) => a.nombre.localeCompare(b.nombre, 'es')).map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
          <option value={OTRA}>Otra: escribirla</option>
        </select>
      </label>
      {nueva && (
        <>
          <label className="campo"><span>Nombre de la ciudad</span>
            <input value={nueva.nombre} maxLength={32} autoFocus placeholder="Por ejemplo, el pueblo de tu familia" onChange={(e) => usar({ ...nueva, nombre: e.target.value })} aria-describedby={lugar.motivo ? 'falta-ciudad' : undefined} />
            {lugar.motivo && nueva.nombre && <small className="falta" id="falta-ciudad">{lugar.motivo}</small>}
          </label>
          {lista('Tamaño', nueva.tamano, TAMANOS_CIUDAD, (tamano) => usar({ ...nueva, tamano }))}
          {lista('Entorno', nueva.entorno, ENTORNOS, (entorno) => usar({ ...nueva, entorno }))}
          {lista('Vivir allí es', nueva.nivel, NIVELES_CIUDAD, (nivel) => usar({ ...nueva, nivel }))}
        </>
      )}
    </>
  );
}
