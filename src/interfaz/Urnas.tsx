import type { FilaVoto, Noche } from '../sistemas/campana';
import { mayoria } from '../sistemas/campana';

const cien = (n: number) => `${n.toLocaleString('es-ES', { maximumFractionDigits: 1 })} %`;

/** Dónde va cada asiento: varias filas en semicírculo, ordenadas de izquierda a derecha. */
function asientos(total: number) {
  const filas = total <= 30 ? 3 : total <= 110 ? 5 : total <= 260 ? 7 : 9, radios = Array.from({ length: filas }, (_, i) => 0.42 + (0.58 * i) / (filas - 1)), suma = radios.reduce((n, r) => n + r, 0);
  let van = 0;
  const lista = radios.flatMap((r, i) => { const n = i === filas - 1 ? total - van : Math.round((total * r) / suma); van += n; return Array.from({ length: n }, (_, k) => ({ r, giro: n === 1 ? 0.5 : k / (n - 1) })); });
  const punto = Math.min(5.6, (0.58 * 100) / (filas - 1) / 2 - 0.9, (Math.PI * 100 * suma) / total / 2 - 0.5);
  return { punto, sitios: lista.sort((a, b) => a.giro - b.giro || a.r - b.r).map(({ r, giro }) => ({ x: 106 - Math.cos(giro * Math.PI) * r * 100, y: 106 - Math.sin(giro * Math.PI) * r * 100 })) };
}
export function Hemiciclo({ filas, total }: { filas: FilaVoto[]; total: number }) {
  const { punto, sitios } = asientos(total), colores = filas.flatMap((f) => Array.from({ length: f.escanos }, () => f.color));
  return <svg className="hemiciclo" viewBox="0 0 212 113" aria-hidden>{sitios.map((s, i) => <circle key={i} cx={s.x.toFixed(1)} cy={s.y.toFixed(1)} r={punto.toFixed(2)} fill={colores[i] ?? 'var(--linea)'} />)}</svg>;
}
/** Una barra por partido. El color acompaña: el nombre y la cifra siempre están escritos. */
export function Votos({ filas, mio, nombre, tuyo = 'el tuyo' }: { tuyo?: string; filas: { id: string; nombre: string; color: string; voto: number; escanos?: number }[]; mio: string | null; nombre: string }) {
  const tope = Math.max(...filas.map((f) => f.voto), 1);
  return (
    <ol className="votos" aria-label={nombre}>
      {filas.map((f) => (
        <li key={f.id} className={f.id === mio ? 'mio' : undefined} style={{ '--partido': f.color } as React.CSSProperties}>
          <span>{f.nombre}{f.id === mio && <em> ({tuyo})</em>}</span><b>{cien(f.voto)}{f.escanos !== undefined && <small>{f.escanos} {f.escanos === 1 ? 'puesto' : 'puestos'}</small>}</b>
          <i aria-hidden><u style={{ transform: `scaleX(${f.voto / tope})` }} /></i>
        </li>
      ))}
    </ol>
  );
}
export function NocheElectoral({ noche: n, mio }: { noche: Noche; mio: string | null }) {
  return (
    <div className="urnas">
      {n.escanos > 0 && <figure><Hemiciclo filas={n.filas} total={n.escanos} /><figcaption>{n.escanos} puestos. La mayoría son {mayoria(n)}.</figcaption></figure>}
      <Votos nombre={`Resultados de ${n.anio}`} mio={mio} filas={n.escanos ? n.filas : n.filas.map(({ escanos: _, ...f }) => f)} />
    </div>
  );
}
