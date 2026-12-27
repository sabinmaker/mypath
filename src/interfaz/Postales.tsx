import { paisPorId } from '../datos/paises';
import { protagonista } from '../motor/consultas';
import type { Mundo } from '../motor/tipos';
import type { NombreLugar } from '../dibujos/lugares.mjs';
import { figura } from './escenas/Escenario';
import { Lugar } from './escenas/Lugar';

/** Dónde se hizo la foto de cada viaje. */
function escenarioDe(lugar: string, paisId: string, i: number): NombreLugar {
  const e = paisPorId(paisId).ciudades.find((c) => c.nombre === lugar)?.entorno;
  return e === 'costa' ? (i % 3 ? 'playa' : 'ciudad') : !e || e === 'montana' ? 'campo' : i % 4 === 3 ? 'aeropuerto' : 'ciudad';
}

/** Una foto de cada uno de tus últimos viajes. */
export function Postales({ mundo }: { mundo: Mundo }) {
  const yo = protagonista(mundo), { viajes } = mundo.datos.ocio;
  return (
    <ul className="postales" aria-label="Postales de tus viajes">
      {viajes.slice(-6).reverse().map((v, i) => { const edad = Math.max(0, v.anio - yo.nacimiento.anio); return <li key={`${v.anio}-${i}`}><Lugar lugar={v.crucero ? 'crucero' : escenarioDe(v.lugar, v.paisId, viajes.length - i)} gente={[figura(mundo, yo.id, edad)]} /><strong>{v.lugar}</strong><small>Con {edad} años</small></li>; })}
    </ul>
  );
}
