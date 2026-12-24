import { Zap } from 'lucide-react';
import type { ReactNode } from 'react';
import type { Descanso } from '../../../datos/descanso';
import { edadDe, protagonista } from '../../../motor/consultas';
import type { Mundo } from '../../../motor/tipos';
import { descansosDe, devuelve, motivoNoDescansar } from '../../../sistemas/descanso';
import { energiaDe } from '../../../sistemas/energia';
import { enMoneda } from '../../../sistemas/textos';
import { Medidor } from '../../Medidor';
import { Estampa } from '../../Estampa';
import { DE_DESCANSO } from '../../estampas/tablas';

export const gratis = (mundo: Mundo, n: number) => (n ? enMoneda(mundo, n) : 'Gratis');

/** La energía que queda este año y de qué depende. */
export function Energia({ mundo, alDescansar }: { mundo: Mundo; alDescansar: (id: Descanso) => void }) {
  if (edadDe(mundo, protagonista(mundo)) < 5) return <p className="tranquilo">De momento, tu familia decide qué haces. A los 5 años empezarás a elegir tú.</p>;
  const valor = energiaDe(mundo), { motivos } = mundo.datos.energia, motivo = motivoNoDescansar(mundo);
  return (
    <section className="tiempo">
      <div>
        <h2>{valor >= 60 ? 'Tienes energía de sobra' : valor >= 25 ? 'Todavía te queda energía' : valor >= 8 ? 'Te queda poca energía' : 'Este año no puedes con más'}</h2>
        <button className="boton" disabled={!!motivo} onClick={() => alDescansar('dias')}>{motivo && /ya lo has hecho/i.test(motivo) ? 'Ya has descansado este año' : `Descansar unos días (+${devuelve(mundo, 'dias')})`}</button>
      </div>
      <Medidor nombre="Energía" valor={valor} texto="" />
      <details className="descansos">
        <summary>Más formas de recuperar energía</summary>
        <ul>
          {descansosDe(mundo).map((d) => (
            <li key={d.id}>
              <Estampa de={DE_DESCANSO[d.id]!} />
              <span><strong>{d.nombre}</strong><small>{d.motivo ?? d.detalle}</small></span>
              <span className="cifra"><b>+{d.devuelve}</b>{d.precio > 0 && <small>{enMoneda(mundo, d.precio)}</small>}</span>
              <button className="boton" disabled={!!d.motivo} onClick={() => alDescansar(d.id)} aria-label={`${d.nombre}: hacerlo`}>Hacerlo</button>
            </li>
          ))}
        </ul>
        <p>Cada descanso del mismo año devuelve un poco menos que el anterior.</p>
      </details>
      {motivos.length > 0 && (
        <details>
          <summary>Con cuánta empezaste el año</summary>
          <ul>{motivos.map(([texto, n], i) => <li key={texto}><span>{texto}</span><b>{i ? (n > 0 ? `+${n}` : `−${-n}`) : n}</b></li>)}</ul>
        </details>
      )}
    </section>
  );
}

/** Lo que gasta o devuelve una actividad. */
export function Gasto({ mundo, energia }: { mundo: Mundo; energia: number }) {
  if (!energia) return null;
  const falta = energia > energiaDe(mundo);
  return <small className={`gasto ${falta ? 'falta' : ''}`}><Zap aria-hidden size={14} />{energia < 0 ? `+${-energia}` : energia}<span className="oculto"> de energía{falta ? ', no te llega' : ''}</span></small>;
}

export function Fila({ dibujo, titulo, detalle, precio, gasto, motivo, boton, etiqueta: aria, alPulsar }: { dibujo?: ReactNode; titulo: ReactNode; detalle?: ReactNode; precio?: string; gasto?: ReactNode; motivo: string | null; boton: string; etiqueta: string; alPulsar: () => void }) {
  return (
    <li className={dibujo ? 'con-dibujo' : undefined}>
      {dibujo}
      <span><strong>{titulo}</strong>{detalle && <small>{detalle}</small>}{propio(motivo) && <small className="falta">{propio(motivo)}</small>}</span>
      <span className="cifra">{precio && <b>{precio}</b>}{gasto}</span>
      <button className="boton" disabled={!!motivo} onClick={alPulsar} aria-label={aria}>{boton}</button>
    </li>
  );
}

/** Lo que impide todo a la vez se dice una vez arriba, no en cada línea. */
const GENERAL = /^Te falta energía|decisión pendiente|ha terminado/;
export const propio = (motivo: string | null) => (motivo && GENERAL.test(motivo) ? null : motivo);
