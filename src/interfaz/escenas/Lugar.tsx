import type { CSSProperties, ReactNode } from 'react';
import { lugar as dibujo, VISTA, type NombreLugar } from '../../dibujos/lugares.mjs';
import { mesaGala, VISTA_GALA } from '../../dibujos/gala.mjs';
import { viaje } from '../../dibujos/viajes.mjs';
import type { Aspecto } from '../../sistemas/aspecto';
import { Foto } from '../Retrato';
import type { Destino } from './destino';
import { Corona } from './Corona';
import { Dibujo, talla, type Figura } from './Escenario';
import { pala } from './formas';
import { imagenConLuces } from './realce';
import { useFoto } from './revelado';

/** El ancho de cada uno y dónde va, en tanto por ciento, según cuántos salgan. */
const SITIOS: Record<number, [ancho: number, centros: number[], baja: number]> = { 1: [93, [50], 20], 2: [84, [35, 65], 15], 3: [68, [22, 50, 78], 12], 4: [58, [17, 39, 61, 83], 11], 5: [50, [13, 31.5, 50, 68.5, 87], 10] };

/** El mismo aspecto, vestido de noche. */
export const conTraje = (a: Aspecto): Aspecto => ({ ...a, estilo: 'elegante', ...(a.looks && { looks: a.looks.map(({ estilo: _e, ropa: _r, ...l }) => l) }) });
/** Un sitio de verdad, algo desenfocado, y delante la gente. Es solo imagen: lo que cuenta va escrito debajo. */
export function Lugar({ lugar, destino, gente, clase = '', levanta, detras, delante = false }: { /** Con la mesa delante, en la gala. */ delante?: boolean; lugar: NombreLugar; /** Un viaje enseña el sitio concreto. */ destino?: Destino | undefined; gente: (Figura | null)[]; clase?: string; /** Quién levanta la pala en una subasta. */ levanta?: number | undefined; /** Lo que se ve entre el fondo y la gente. */ detras?: ReactNode }) {
  const quienes = gente.filter((g) => g !== null).slice(0, 5), [ancho, centros, baja] = SITIOS[quienes.length] ?? SITIOS[1]!;
  const foto = useFoto(destino ? `viaje|${Object.values(destino).join('|')}` : `lugar|${lugar}`, () => imagenConLuces(VISTA, destino ? viaje(destino) : dibujo(lugar), { luces: '', foto: 720 }));
  // En la gala se va de noche, con traje, y hay una mesa delante.
  const degala = lugar === 'gala' && !destino, mesa = useFoto(degala && delante ? 'gala|mesa' : null, () => imagenConLuces(VISTA_GALA, mesaGala(), { luces: '', foto: 720 }));
  return (
    <div className={`lugar ${destino ? 'nitido ' : ''}${clase}`} aria-hidden data-lugar={destino?.lugar ?? lugar}>
      {foto && <img src={foto} alt="" />}
      <i className="sombra" />
      {detras}
      {quienes.map((g, i) => <span key={g.clave} className={g.ausente ? 'quien ausente' : 'quien'} style={{ left: `${degala ? 50 + (centros[i]! - 50) * 0.62 : destino ? 50 + (centros[i]! - 50) * 0.7 - 16 : centros[i]}%`, width: `${ancho * (destino ? 0.62 : degala ? (delante ? 0.5 : 0.66) : 1) * (0.4 + 0.6 * talla(g.edad))}%`, '--baja': `${degala ? (delante ? 21 : -6) : -baja}%` } as CSSProperties}><Foto aspecto={degala || g.corona ? conTraje(g.aspecto) : g.aspecto} sexo={g.sexo} edad={g.edad} tamano="busto" elegido={!!g.elegido} gesto={g.gesto ?? null} />{g.corona && <Corona de={g.corona} aspecto={g.aspecto} sexo={g.sexo} edad={g.edad} tamano="busto" />}{levanta === i && <Dibujo clase="pala" vista="-44 -44 88 150" s={pala(12 + i * 17, '#fff', '#7d2f3a')} />}</span>)}
      {mesa && <img className="mesa-gala" src={mesa} alt="" />}
    </div>
  );
}
