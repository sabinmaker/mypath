import { memo, type ReactNode } from 'react';
import { edadDe } from '../../motor/consultas';
import type { Mundo, Sexo } from '../../motor/tipos';
import type { Aspecto } from '../../sistemas/aspecto';
import { Foto } from '../Retrato';
import type { Gesto } from '../retratos/gestos';
import { pala } from './formas';
import { BULTO, imagenRealzada, type Bulto } from './realce';
import { useFoto } from './revelado';
import { DECORADOS, type NombreDecorado } from './decorados';

/** Hasta dónde llega el dibujo y cómo se pide su foto. */
export function encuadrar(vista: string, s: string, corte: string, bulto?: Bulto) {
  // Lo que no se recorta puede asomar un poco por los lados.
  const [x, y, w, h] = vista.split(' ').map(Number) as [number, number, number, number], m = corte.endsWith('meet') ? 0.12 : 0;
  const caja = { x: x - w * m, y: y - h * m, width: w * (1 + 2 * m), height: h * (1 + 2 * m) }, entera = `${caja.x} ${caja.y} ${caja.width} ${caja.height}`;
  return { caja, encargo: bulto && s ? { clave: `${entera}|${bulto.ancho}|${s}`, hacer: () => imagenRealzada(entera, s, bulto) } : null };
}

interface Trazos { vista: string; s: string; corte?: string; clase?: string | undefined; bulto?: Bulto }
/** Un dibujo de `formas.ts`, con volumen si se pide. El texto es siempre nuestro, nunca del jugador. */
export const Dibujo = memo(function Dibujo({ vista, s, corte = 'xMidYMax meet', clase, bulto }: Trazos) {
  const { caja, encargo } = encuadrar(vista, s, corte, bulto), foto = useFoto(encargo?.clave ?? null, () => encargo!.hacer());
  if (foto) return <svg className={clase} viewBox={vista} preserveAspectRatio={corte} aria-hidden focusable="false"><image {...caja} href={foto} /></svg>;
  return <svg className={clase} viewBox={vista} preserveAspectRatio={corte} aria-hidden focusable="false" dangerouslySetInnerHTML={{ __html: s }} />;
});

export interface Figura { clave: string; aspecto: Aspecto; sexo: Sexo; edad: number; elegido?: boolean; ausente?: boolean; gesto?: Gesto | null }
/** Quien vive en la partida, con la edad que tenía entonces si se indica. */
export function figura(mundo: Mundo, id: string | undefined, edad?: number): Figura | null {
  const p = id ? mundo.personas[id] : undefined, aspecto = id ? mundo.datos.aspecto[id] : undefined;
  return p && aspecto ? { clave: p.id, aspecto, sexo: p.sexo, edad: Math.max(0, edad ?? edadDe(mundo, p)), elegido: p.id === mundo.protagonistaId, ausente: !!p.fallecimiento } : null;
}
const Pala = ({ numero }: { numero: number }) => <Dibujo clase="pala" vista="-44 -44 88 150" s={pala(numero, '#fff', '#7d2f3a')} />;
/** Los niños se ven más pequeños al lado de los mayores. */
export const talla = (edad: number) => (edad < 2 ? 0.62 : edad < 6 ? 0.7 : edad < 10 ? 0.8 : edad < 14 ? 0.89 : 1);

const SITIOS: Record<number, number[]> = { 1: [50], 2: [38, 62], 3: [29, 50, 71], 4: [23, 41, 59, 77], 5: [20, 35, 50, 65, 80] };

/** Un lugar con gente dentro. Es solo imagen: lo que cuenta ya está escrito al lado. */
export function Escenario({ lugar, gente, clase = '', sitios: fijos, levanta, detras, children }: {
  lugar: NombreDecorado; gente: (Figura | null)[]; clase?: string; children?: ReactNode;
  /** Dónde va cada uno, en tanto por ciento. */
  sitios?: number[];
  /** Quién levanta la pala en una subasta. */
  levanta?: number | undefined;
  /** Lo que se ve entre el fondo y la gente. */
  detras?: ReactNode;
}) {
  const { fondo, frente } = DECORADOS[lugar], quienes = gente.filter((g) => g !== null).slice(0, 5), sitios = fijos ?? SITIOS[quienes.length] ?? [];
  return (
    <div className={`escenario ${clase}`} aria-hidden data-lugar={lugar}>
      <Dibujo vista="0 0 800 300" corte="xMidYMax slice" s={fondo} bulto={BULTO.lugar} />
      {detras}
      {quienes.map((g, i) => (
        <span key={g.clave} className={g.ausente ? 'figura ausente' : 'figura'} style={{ left: `${sitios[i]}%`, height: `${74 * talla(g.edad)}%` }}><Foto aspecto={g.aspecto} sexo={g.sexo} edad={g.edad} elegido={!!g.elegido} gesto={g.gesto ?? null} />{levanta === i && <Pala numero={12 + i * 17} />}</span>
      ))}
      <Dibujo vista="0 0 800 300" corte="xMidYMax slice" s={frente} bulto={BULTO.lugar} />
      {children}
    </div>
  );
}
