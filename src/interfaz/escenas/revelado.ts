import { useEffect, useState } from 'react';

/**
 * Dar volumen a un dibujo cuesta mucho al pintarlo. Aquí se hace una sola vez por dibujo, de uno en uno y sin parar el juego,
 * y se guarda ya convertido en foto. Mientras tanto se ve el mismo dibujo sin volumen.
 */
interface Encargo { clave: string; hacer: () => string }
const TOPE = 400;
const fotos = new Map<string, string>(), esperan = new Map<string, Set<(foto: string) => void>>(), cola: Encargo[] = [], sinPrisa: Encargo[] = [];
let trabajando = false;

/** Cuándo se pidió el último dibujo: al abrir una pantalla, primero se enseña y luego se trabaja. */
let pedido = 0;
const espera = (ms: number) => new Promise<void>((r) => { setTimeout(r, ms); });
/** Deja pasar lo que haya pulsado el jugador y espera a que la pantalla nueva esté puesta. */
async function respiro() {
  await espera(12);
  for (let falta = pedido + 120 - performance.now(); falta > 0; falta = pedido + 120 - performance.now()) await espera(falta);
}

async function revelar(img: HTMLImageElement): Promise<string> {
  const lienzo = document.createElement('canvas');
  lienzo.width = img.naturalWidth;
  lienzo.height = img.naturalHeight;
  lienzo.getContext('2d')!.drawImage(img, 0, 0);
  const foto = await new Promise<Blob | null>((r) => { lienzo.toBlob(r, 'image/png'); });
  if (!foto) throw new Error('Sin foto');
  return URL.createObjectURL(foto);
}

async function trabajar() {
  if (trabajando) return;
  trabajando = true;
  for (;;) {
    await respiro();
    const urge = cola.shift(), t = urge ?? sinPrisa.shift();
    if (!t) break;
    // Si ya está hecho, o quien lo pidió ya no lo mira, no se hace.
    if (fotos.has(t.clave) || (urge && !esperan.get(t.clave)?.size)) { esperan.delete(t.clave); continue; }
    const svg = t.hacer(), img = new Image();
    img.src = svg;
    // Si la imagen no se puede leer, se queda el dibujo sin volumen, que siempre se ve.
    if (!(await img.decode().then(() => true, () => false))) { esperan.delete(t.clave); continue; }
    // Si el navegador no sabe hacer la foto, se usa la imagen tal cual.
    const foto = await revelar(img).catch(() => svg);
    if (fotos.size >= TOPE) { const [vieja, url] = fotos.entries().next().value!; fotos.delete(vieja); if (url.startsWith('blob:')) setTimeout(() => URL.revokeObjectURL(url), 60_000); }
    fotos.set(t.clave, foto);
    for (const avisar of esperan.get(t.clave) ?? []) avisar(foto);
    esperan.delete(t.clave);
  }
  trabajando = false;
}

/** Deja hechos unos dibujos que se van a ver pronto. Lo que ya se está mirando va siempre delante. */
export function preparar(encargos: Encargo[]) { sinPrisa.push(...encargos); void trabajar(); }

/** La foto del dibujo, o nada si todavía se está haciendo. */
export function useFoto(clave: string | null, hacer: () => string): string | null {
  const [hecha, setHecha] = useState<{ clave: string; foto: string } | null>(null);
  const ya = clave === null ? null : (fotos.get(clave) ?? (hecha?.clave === clave ? hecha.foto : null));
  useEffect(() => {
    if (clave === null) return;
    // Pudo acabarse justo mientras se pintaba la pantalla.
    const lista = fotos.get(clave);
    if (lista) return setHecha((h) => (h?.clave === clave ? h : { clave, foto: lista }));
    pedido = performance.now();
    const avisar = (foto: string) => setHecha({ clave, foto });
    const grupo = esperan.get(clave);
    if (grupo) grupo.add(avisar);
    else { esperan.set(clave, new Set([avisar])); cola.push({ clave, hacer }); void trabajar(); }
    return () => { esperan.get(clave)?.delete(avisar); };
    // `hacer` sale siempre de la clave.
  }, [clave]);
  return ya;
}
