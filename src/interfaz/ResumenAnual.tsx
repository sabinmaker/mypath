import { protagonista } from '../motor/consultas';
import type { Mundo } from '../motor/tipos';
import { persona } from '../motor/consultas';
import { enMoneda } from '../sistemas/textos';

/** Qué ha cambiado en el año que acaba de terminar. */
export function ResumenAnual({ mundo }: { mundo: Mundo }) {
  const r = mundo.datos.resumen.ultimo, yo = protagonista(mundo);
  if (!r || r.anio !== mundo.anio - 1) return null;
  const edad = r.anio - yo.nacimiento.anio;
  const cambios = ([['Salud', 'salud'], ['Felicidad', 'felicidad'], ['Reputación', 'reputacion']] as const)
    .map(([nombre, k]) => ({ nombre, valor: r.ahora[k], n: r.ahora[k] - r.antes[k] })).filter((c) => Math.abs(c.n) >= 2 && (c.nombre !== 'Reputación' || edad >= 12));
  const frases: string[] = [];
  if (edad >= 18 && (r.ingresos || r.gastos)) frases.push(`Han entrado ${enMoneda(mundo, r.ingresos)} y han salido ${enMoneda(mundo, r.gastos)}. Con todo lo que tienes, tu patrimonio es de ${enMoneda(mundo, r.ahora.patrimonio)}.`);
  const { tuyas } = mundo.datos.empresas, total = tuyas.reduce((n, e) => n + (e.historial.at(-1)?.beneficio ?? 0), 0);
  if (tuyas.length > 2) frases.push(`Tus ${tuyas.length} empresas han ${total >= 0 ? `ganado ${enMoneda(mundo, total)}` : `perdido ${enMoneda(mundo, -total)}`} en total.`);
  else for (const e of tuyas) {
    const h = e.historial.at(-1);
    if (h?.anio === mundo.anio) frases.push(h.beneficio >= 0 ? `${e.nombre} ha ganado ${enMoneda(mundo, h.beneficio)}.` : `${e.nombre} ha perdido ${enMoneda(mundo, -h.beneficio)}.`);
  }
  for (const { id, cambio } of r.personas) frases.push(`${cambio > 0 ? 'Te has acercado a' : 'Te has distanciado de'} ${persona(mundo, id).nombre}.`);
  if (r.suerte) frases.push(r.suerte === 'buena' ? 'Ha sido un año con suerte.' : 'No ha sido tu año de más suerte.');
  if (r.ahora.energia < 50) frases.push('Empiezas el año con poca energía.');
  return (
    <section className="resumen-anual">
      <h2>{edad === 0 ? 'Tu primer año' : `Así ha ido tu año con ${edad}`}</h2>
      {cambios.length > 0 && (
        <ul className="cambios">
          {cambios.map((c) => <li key={c.nombre} aria-label={`${c.nombre}: ${c.n > 0 ? 'sube' : 'baja'} ${Math.abs(c.n)}, hasta ${c.valor}`}><span>{c.nombre}</span><b>{c.valor}</b><small>{c.n > 0 ? `+${c.n}` : `−${-c.n}`}</small></li>)}
        </ul>
      )}
      <p>{frases.length ? frases.join(' ') : cambios.length ? 'En lo demás, todo sigue más o menos igual.' : 'Todo sigue más o menos igual.'}</p>
    </section>
  );
}
