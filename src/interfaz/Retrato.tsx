import { useLayoutEffect, useRef } from 'react';
import { edadDe, persona } from '../motor/consultas';
import type { Mundo, Sexo } from '../motor/tipos';
import type { Aspecto } from '../sistemas/aspecto';
import { luz } from './luz';
import { dibujar } from './retratos/dibujo';
import type { Gesto } from './retratos/gestos';
import { poseDe } from './retratos/pose';

const TAMANOS = { grande: [1120, 1000], busto: [784, 700], media: [360, 450], pequena: [192, 240] } as const;
export type Tamano = keyof typeof TAMANOS;

/** Dónde se apoya una corona en esa foto y lo ancha que sale, en tanto por ciento. Va con las cuentas de `dibujar`. */
export function coronilla(aspecto: Aspecto, sexo: Sexo, edad: number, tamano: Tamano, mide: number) {
  const [ancho, alto] = TAMANOS[tamano], cuerpo = tamano === 'grande' || tamano === 'busto', { talla } = poseDe(aspecto, sexo, edad), k = (cuerpo ? 0.8 + talla * 0.03 : 1.04) / 500;
  return { top: `${((cuerpo ? 0.415 - talla * 0.085 : 0.455) - 84 * k) * 100}%`, width: `${((mide * k * alto) / ancho) * 100}%` };
}
/** Una persona sin fondo, dibujada al momento. */
export function Foto({ aspecto, sexo, edad, tamano = 'media', elegido = false, gesto = null }: { aspecto: Aspecto; sexo: Sexo; edad: number; tamano?: Tamano; elegido?: boolean; gesto?: Gesto | null }) {
  const [ancho, alto] = TAMANOS[tamano], lienzo = useRef<HTMLCanvasElement>(null), clave = `${tamano}|${sexo}|${edad}|${elegido}|${gesto}|${JSON.stringify(aspecto)}`;
  // `clave` resume todo lo demás.
  useLayoutEffect(() => dibujar(lienzo.current!.getContext('2d')!, poseDe(aspecto, sexo, edad, elegido), ancho, alto, tamano === 'grande' || tamano === 'busto', gesto), [clave]);
  return <canvas ref={lienzo} className="foto" width={ancho} height={alto} />;
}

/** A partir de los 30 la foto de los demás cambia cada tres años: el rostro apenas lo hace. */
const edadFoto = (edad: number) => (edad < 30 ? edad : edad - (edad % 3));

/** Foto sobre el fondo del color de su edad. */
export function Retrato({ mundo, id, tamano = 'media' }: { mundo: Mundo; id: string; tamano?: Tamano }) {
  const p = persona(mundo, id), edad = edadDe(mundo, p);
  return (
    <span className={`retrato ${p.fallecimiento ? 'ausente' : ''}`} style={luz(edad)} aria-hidden>
      <Foto aspecto={mundo.datos.aspecto[id]!} sexo={p.sexo} edad={id === mundo.protagonistaId ? edad : edadFoto(edad)} tamano={tamano} elegido={id === mundo.protagonistaId} />
    </span>
  );
}

const ETAPAS = [0, 5, 10, 16, 23, 32, 43, 54, 65, 76, 87];

/** La misma cara a lo largo de los años. */
export function Album({ mundo, id }: { mundo: Mundo; id: string }) {
  const p = persona(mundo, id), edad = edadDe(mundo, p);
  const edades = [...ETAPAS.filter((e) => e < edad - 1), edad];
  return (
    <ol className="album">
      {edades.map((e) => (
        <li key={e} style={luz(e)}>
          <span className="retrato"><Foto aspecto={mundo.datos.aspecto[id]!} sexo={p.sexo} edad={e} elegido={id === mundo.protagonistaId} /></span>
          <b>{e}</b>
        </li>
      ))}
    </ol>
  );
}
