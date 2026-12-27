import { memo } from 'react';
import { DECORABLES, type Cuarto, type Estilo } from '../../datos/interior';
import type { Especie } from '../../datos/mascotas';
import { habitacion } from '../../dibujos/hogar.mjs';
import { Foto } from '../Retrato';
import { soloVehiculo } from './coches';
import { Dibujo, talla, type Figura } from './Escenario';
import { dibujoMascota, LUZ_MASCOTA, VISTA_MASCOTA } from './mascotas';
import { LUCES_OBJETO, VISTA_OBJETO } from './objetos';

const LUZ = { luces: '', foto: 620 };
/** Dónde se echa cada animal: tanto por ciento desde la izquierda. */
const RINCON: Partial<Record<Cuarto, number[]>> = { salon: [13], dormitorio: [86], cocina: [12], jardin: [70, 14], terraza: [16] };

interface Props { cuarto: Cuarto; ancho: number; estilo?: Estilo | null; gente?: Figura[]; coche?: string | undefined; piscina?: boolean; animales?: [especie: Especie, raza: string][]; cosas?: { clave: string; dibujo: () => string }[] }
/** Una habitación con quien está en ella. Es solo imagen: lo que cuenta va escrito al lado. */
export const Habitacion = memo(function Habitacion({ cuarto, ancho, estilo, gente = [], coche, piscina, animales = [], cosas = [] }: Props) {
  const h = habitacion(cuarto, ancho, { ...(DECORABLES.includes(cuarto) && { e: estilo ?? 'acogedor' }), gente: gente.length, altos: gente.filter((g) => g.edad >= 12).length, ...(coche && { coche: soloVehiculo(coche) }), ...(piscina && { piscina }) });
  const vista = `0 0 ${h.ancho} 260`, sitio = (i: number) => { const [x, y, w] = h.sitios[i]!; return { x: (x / h.ancho) * 100, y: ((260 - y) / 260) * 100, w: (w / h.ancho) * 100 }; };
  return (
    <span className="habitacion" aria-hidden style={{ aspectRatio: `${h.ancho} / 260` }}>
      <Dibujo vista={vista} corte="none" s={h.fondo} bulto={LUZ} />
      {gente.slice(0, h.sitios.length).map((g, i) => { const { x, y, w } = sitio(i); return <span key={g.clave} className="quien" style={{ left: `${x}%`, bottom: `${y}%`, width: `${w * talla(g.edad)}%` }}><Foto aspecto={g.aspecto} sexo={g.sexo} edad={g.edad} gesto={g.gesto ?? null} elegido={!!g.elegido} /></span>; })}
      {cuarto === 'cosas' && cosas.slice(0, h.sitios.length).map((c, i) => { const { x, y, w } = sitio(i); return <span key={c.clave} className="expuesta" style={{ left: `${x}%`, bottom: `${y}%`, width: `${w * 0.86}%` }}><Dibujo vista={VISTA_OBJETO} corte="xMidYMid slice" s={c.dibujo()} bulto={LUCES_OBJETO} /></span>; })}
      <Dibujo vista={vista} corte="none" s={h.frente} bulto={LUZ} />
      {animales.map(([especie, raza], i) => <span key={i} className="bicho" style={{ left: `${RINCON[cuarto]?.[i] ?? 14}%` }}><Dibujo vista={VISTA_MASCOTA} s={dibujoMascota(especie, raza)} bulto={LUZ_MASCOTA} /></span>)}
    </span>
  );
});
