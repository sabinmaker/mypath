import { memo } from 'react';
import { edadDe } from '../../motor/consultas';
import type { Mundo, Sexo } from '../../motor/tipos';
import type { Aspecto } from '../../sistemas/aspecto';
import type { Gesto } from '../retratos/gestos';
import { imagenConLuces, imagenRealzada, type Bulto, type Luces } from './realce';
import { useFoto } from './revelado';

/** Hasta dónde llega el dibujo y cómo se pide su foto. */
export function encuadrar(vista: string, s: string, corte: string, bulto?: Bulto | Luces) {
  // Lo que no se recorta puede asomar un poco por los lados.
  const [x, y, w, h] = vista.split(' ').map(Number) as [number, number, number, number], m = corte.endsWith('meet') ? 0.12 : 0;
  const caja = { x: x - w * m, y: y - h * m, width: w * (1 + 2 * m), height: h * (1 + 2 * m) }, entera = `${caja.x} ${caja.y} ${caja.width} ${caja.height}`;
  return { caja, encargo: !bulto || !s ? null : 'luces' in bulto ? { clave: `${entera}|${s}`, hacer: () => imagenConLuces(entera, s, bulto) } : { clave: `${entera}|${bulto.ancho}|${s}`, hacer: () => imagenRealzada(entera, s, bulto) } };
}

interface Trazos { vista: string; s: string; corte?: string; clase?: string | undefined; bulto?: Bulto | Luces }
/** Un dibujo de `formas.ts`, con volumen si se pide. El texto es siempre nuestro, nunca del jugador. */
export const Dibujo = memo(function Dibujo({ vista, s, corte = 'xMidYMax meet', clase, bulto }: Trazos) {
  const { caja, encargo } = encuadrar(vista, s, corte, bulto), foto = useFoto(encargo?.clave ?? null, () => encargo!.hacer());
  if (foto) return <svg className={clase} viewBox={vista} preserveAspectRatio={corte} aria-hidden focusable="false"><image {...caja} href={foto} /></svg>;
  return <svg className={clase} viewBox={vista} preserveAspectRatio={corte} aria-hidden focusable="false" dangerouslySetInnerHTML={{ __html: s }} />;
});

export interface Figura { clave: string; aspecto: Aspecto; sexo: Sexo; edad: number; elegido?: boolean; ausente?: boolean; gesto?: Gesto | null; corona?: 'tiara' | 'corona' | undefined }
/** Quien vive en la partida, con la edad que tenía entonces si se indica. */
export function figura(mundo: Mundo, id: string | undefined, edad?: number): Figura | null {
  const p = id ? mundo.personas[id] : undefined, aspecto = id ? mundo.datos.aspecto[id] : undefined;
  return p && aspecto ? { clave: p.id, aspecto, sexo: p.sexo, edad: Math.max(0, edad ?? edadDe(mundo, p)), elegido: p.id === mundo.protagonistaId, ausente: !!p.fallecimiento } : null;
}
/** Los niños se ven más pequeños al lado de los mayores. */
export const talla = (edad: number) => (edad < 2 ? 0.62 : edad < 6 ? 0.7 : edad < 10 ? 0.8 : edad < 14 ? 0.89 : 1);
