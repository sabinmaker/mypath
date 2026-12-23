import { aTexto } from '../guardado/formato';
import { edadDe, nombreCompleto, protagonista } from '../motor/consultas';
import type { Mundo } from '../motor/tipos';

/** Entrega la partida como un archivo: en el móvil, con el menú de compartir; en el ordenador, como descarga. */
export async function sacarCopia(mundo: Mundo): Promise<'hecha' | 'cancelada'> {
  const yo = protagonista(mundo), nombre = `MyPath - ${nombreCompleto(yo).replace(/[^\p{L}\p{N} '-]/gu, '')} - ${edadDe(mundo, yo)} años.json`;
  const archivo = new File([aTexto(mundo)], nombre, { type: 'application/json' });
  if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [archivo] })) {
    try { await navigator.share({ files: [archivo] }); return 'hecha'; } catch (x) { if (x instanceof DOMException && x.name === 'AbortError') return 'cancelada'; }
  }
  const url = URL.createObjectURL(archivo), a = Object.assign(document.createElement('a'), { href: url, download: nombre });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
  return 'hecha';
}
