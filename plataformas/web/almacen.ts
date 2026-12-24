import type { Almacen } from '../../src/guardado/almacen';

/** Delante de lo que está comprimido. Las partidas de antes no lo llevan y se leen igual. */
const COMPRIMIDA = 'gz:';
const pasar = (datos: Blob, por: CompressionStream | DecompressionStream) => new Response(datos.stream().pipeThrough(por));

/** El navegador reserva poco sitio: comprimida, una partida ocupa unas cinco veces menos. */
async function comprimir(texto: string): Promise<string> {
  const bytes = new Uint8Array(await pasar(new Blob([texto]), new CompressionStream('gzip')).arrayBuffer());
  let binario = '';
  for (let i = 0; i < bytes.length; i += 8192) binario += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return COMPRIMIDA + btoa(binario);
}
async function descomprimir(guardado: string | null): Promise<string | null> {
  if (!guardado?.startsWith(COMPRIMIDA)) return guardado;
  const bytes = Uint8Array.from(atob(guardado.slice(COMPRIMIDA.length)), (c) => c.charCodeAt(0));
  return pasar(new Blob([bytes]), new DecompressionStream('gzip')).text();
}

/** Guardado en el navegador. Se usa para desarrollar; la vía del iPhone está aplazada (P-01). */
export const almacenWeb: Almacen = {
  leer: async (e) => descomprimir(localStorage.getItem(`mi-vida-${e}`)),
  leerCopia: async (e) => descomprimir(localStorage.getItem(`mi-vida-${e}-anterior`)),
  escribir: async (e, texto) => {
    const nuevo = await comprimir(texto), actual = localStorage.getItem(`mi-vida-${e}`);
    if (actual !== null) localStorage.setItem(`mi-vida-${e}-anterior`, actual);
    localStorage.setItem(`mi-vida-${e}`, nuevo);
  },
  borrar: async (e) => { localStorage.removeItem(`mi-vida-${e}`); localStorage.removeItem(`mi-vida-${e}-anterior`); },
};
