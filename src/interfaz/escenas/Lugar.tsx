import type { CSSProperties, ReactNode } from 'react';
import { lugar as dibujo, VISTA, type NombreLugar } from '../../dibujos/lugares.mjs';
import { Foto } from '../Retrato';
import { Dibujo, talla, type Figura } from './Escenario';
import { pala } from './formas';
import { imagenConLuces } from './realce';
import { useFoto } from './revelado';

/** El ancho de cada uno y dónde va, en tanto por ciento, según cuántos salgan. */
const SITIOS: Record<number, [ancho: number, centros: number[], baja: number]> = { 1: [93, [50], 20], 2: [84, [35, 65], 15], 3: [68, [22, 50, 78], 12], 4: [58, [17, 39, 61, 83], 11], 5: [50, [13, 31.5, 50, 68.5, 87], 10] };

/** Un sitio de verdad, algo desenfocado, y delante la gente. Es solo imagen: lo que cuenta va escrito debajo. */
export function Lugar({ lugar, gente, clase = '', levanta, detras }: { lugar: NombreLugar; gente: (Figura | null)[]; clase?: string; /** Quién levanta la pala en una subasta. */ levanta?: number | undefined; /** Lo que se ve entre el fondo y la gente. */ detras?: ReactNode }) {
  const quienes = gente.filter((g) => g !== null).slice(0, 5), [ancho, centros, baja] = SITIOS[quienes.length] ?? SITIOS[1]!;
  const foto = useFoto(`lugar|${lugar}`, () => imagenConLuces(VISTA, dibujo(lugar), { luces: '', foto: 720 }));
  return (
    <div className={`lugar ${clase}`} aria-hidden data-lugar={lugar}>
      {foto && <img src={foto} alt="" />}
      <i className="sombra" />
      {detras}
      {quienes.map((g, i) => <span key={g.clave} className={g.ausente ? 'quien ausente' : 'quien'} style={{ left: `${centros[i]}%`, width: `${ancho * (0.4 + 0.6 * talla(g.edad))}%`, '--baja': `${-baja}%` } as CSSProperties}><Foto aspecto={g.aspecto} sexo={g.sexo} edad={g.edad} tamano="busto" elegido={!!g.elegido} gesto={g.gesto ?? null} />{levanta === i && <Dibujo clase="pala" vista="-44 -44 88 150" s={pala(12 + i * 17, '#fff', '#7d2f3a')} />}</span>)}
    </div>
  );
}
