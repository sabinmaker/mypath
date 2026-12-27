/** Cómo se cuenta el resultado de una publicación, en su cuadro y en la cuenta. */
import { FICHAS_RED, formatoDe, type Red } from '../datos/redes';
import type { Mundo } from '../motor/tipos';
import type { Publicacion } from '../sistemas/redes';
import { enMoneda } from '../sistemas/textos';

const cifra = (n: number) => Math.round(n).toLocaleString('es-ES', { useGrouping: 'always' } as Intl.NumberFormatOptions);
export const tituloDe = (p: Publicacion) => p.viral ? 'Se ha hecho viral' : p.polemica ? 'Se ha liado' : p.con ? `Lo tuyo con ${p.con}` : p.marca ? 'Promoción publicada' : p.sevan > p.llegan ? 'No ha funcionado' : 'Publicado';

/** Lo que ha pasado con una publicación, en cifras. */
export function cifrasDe(mundo: Mundo, red: Red, p: Publicacion): [string, string][] {
  const f = formatoDe(red, p.formato), { publico, respuestas } = FICHAS_RED[red], lista: [string, string][] = [];
  if (p.formato === 'directo') lista.push(['Espectadores de media', cifra(p.media ?? 0)], ['Máximo a la vez', cifra(p.vistas)]);
  else {
    if (f.vistas) lista.push(['Visualizaciones', cifra(p.vistas)]);
    lista.push([red === 'facebook' ? 'Reacciones' : 'Me gusta', cifra(p.gusta)], [respuestas, cifra(p.comenta)]);
    if (p.comparte !== undefined) lista.push(['Republicaciones', cifra(p.comparte)]);
  }
  lista.push([`${publico[0]!.toUpperCase()}${publico.slice(1)} nuevos`, `+${cifra(p.llegan)}`]);
  if (p.sevan) lista.push(['Se han ido', `−${cifra(p.sevan)}`]);
  if (p.pago !== undefined) lista.push(['Suscriptores de pago', `+${cifra(p.pago)}`]);
  if (p.promo) lista.push([`De ${p.marca}`, enMoneda(mundo, p.promo)]);
  if (p.ingresos) lista.push(['Has ganado', enMoneda(mundo, p.ingresos)]);
  return lista;
}
