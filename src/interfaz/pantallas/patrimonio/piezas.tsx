import type { ReactNode } from 'react';
import type { Mundo } from '../../../motor/tipos';
import { Medidor } from '../../Medidor';

export interface PropsPatrimonio { mundo: Mundo; alCambiar: (mundo: Mundo) => void; /** Abre la pantalla para irse a otra ciudad. */ alMudarse?: () => void }

/** Una línea de una lista con su cifra y su botón. */
export function Fila({ dibujo, titulo, detalle, estado, precio, bajo, motivo, boton, etiqueta, alPulsar }: {
  dibujo?: ReactNode; titulo: ReactNode; detalle?: ReactNode; /** De 0 a 100: sale como una barra. */ estado?: number; precio?: string; bajo?: ReactNode; motivo?: string | null; boton?: string; etiqueta?: string; alPulsar?: () => void;
}) {
  return (
    <li className={dibujo ? 'con-dibujo' : undefined}>
      {dibujo}
      <span><strong>{titulo}</strong>{detalle && <small>{detalle}</small>}{estado !== undefined && <Estado n={estado} />}{propio(motivo ?? null) && <small className="falta">{propio(motivo ?? null)}</small>}</span>
      <span className="cifra">{precio && <b>{precio}</b>}{bajo && <small>{bajo}</small>}</span>
      {boton && <button className="boton" disabled={!!motivo} onClick={alPulsar} aria-label={etiqueta}>{boton}</button>}
    </li>
  );
}
export const Datos = ({ datos }: { datos: [string, ReactNode][] }) => (
  <dl className="cuentas-breves">{datos.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl>
);
/** Lo que impide todo a la vez se dice una vez arriba, no en cada línea. */
export const propio = (motivo: string | null) => (motivo && /decisión pendiente|ha terminado/.test(motivo) ? null : motivo);
export const porcentaje = (n: number) => `${n > 0 ? '+' : n < 0 ? '−' : ''}${Math.abs(n * 100).toLocaleString('es-ES', { maximumFractionDigits: 1 })}\u00a0%`;
export const palabraEstado = (n: number) => (n >= 80 ? 'Como nuevo' : n >= 60 ? 'En buen estado' : n >= 40 ? 'Algo gastado' : n >= 20 ? 'Necesita arreglos' : 'En muy mal estado');
/** En qué estado está una casa o un vehículo, con la misma barra que la salud. */
export const Estado = ({ n }: { n: number }) => <div className="desgaste"><Medidor nombre="Estado" valor={Math.round(n)} texto={palabraEstado(n)} /></div>;
/** Para escribir una cantidad de dinero. */
export function CampoDinero({ texto, valor, alCambiar }: { texto: ReactNode; valor: number; alCambiar: (n: number) => void }) {
  return <label className="campo"><span>{texto}</span><input inputMode="numeric" value={valor || ''} placeholder="0" maxLength={12} onChange={(e) => alCambiar(Number(e.target.value.replace(/\D/g, '')) || 0)} /></label>;
}
/** Si es una ganancia o una pérdida se dice con palabras, no solo con el signo. */
export const partePorCiento = (n: number) => `${Math.round(n * 100).toLocaleString('es-ES')} %`;
