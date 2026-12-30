import { useState } from 'react';
import type { Cambios } from './cambios';
import type { Momento } from './momentos';

/** Los sonidos se crean aquí, nota a nota: no hay archivos ni hace falta internet. */
export type Sonido = 'toque' | 'anio' | 'bien' | 'mal' | 'dinero' | 'cuadro' | 'grande' | 'triste';

/** Si suena o no, y a qué volumen, de 5 a 100. Se recuerda en el aparato, no en la partida. */
const CLAVE = 'mypath-sonido', CLAVE_VOLUMEN = 'mypath-volumen', DE_SIEMPRE = 60;
const volumenGuardado = (): number => { try { const n = Number(localStorage.getItem(CLAVE_VOLUMEN)); return n >= 5 && n <= 100 ? n : DE_SIEMPRE; } catch { return DE_SIEMPRE; } };
let volumen = volumenGuardado();
/** El oído no nota la mitad como la mitad: por eso no sube en línea recta. */
const fuerzaDe = (n: number) => (n / 100) ** 1.5 * 1.4;
const guardado = (): boolean => { try { return localStorage.getItem(CLAVE) !== 'no'; } catch { return true; } };
let activo = guardado();

export function useSonido(): [boolean, (si: boolean) => void] {
  const [si, setSi] = useState(activo);
  return [si, (nuevo) => {
    try { localStorage.setItem(CLAVE, nuevo ? 'si' : 'no'); } catch { /* Sin memoria, dura hasta cerrar el juego. */ }
    const estrena = nuevo && !activo;
    activo = nuevo;
    setSi(nuevo);
    if (estrena) { abrir(); suena('bien'); }
  }];
}

export function useVolumen(): [number, (n: number) => void] {
  const [n, setN] = useState(volumen);
  return [n, (nuevo) => {
    volumen = nuevo;
    try { localStorage.setItem(CLAVE_VOLUMEN, String(nuevo)); } catch { /* Sin memoria, dura hasta cerrar el juego. */ }
    if (ctx) sale.gain.value = fuerzaDe(nuevo);
    setN(nuevo);
  }];
}

let ctx: AudioContext | null = null, sale: GainNode, ruido: AudioBuffer;
/** El sonido solo puede empezar después de que se toque algo. */
export function abrir() {
  if (!ctx) {
    try { ctx = new AudioContext(); } catch { return; }
    sale = ctx.createGain();
    sale.gain.value = fuerzaDe(volumen);
    sale.connect(ctx.createDynamicsCompressor()).connect(ctx.destination);
    ruido = ctx.createBuffer(1, Math.ceil(ctx.sampleRate / 4), ctx.sampleRate);
    const muestras = ruido.getChannelData(0);
    for (let i = 0; i < muestras.length; i++) muestras[i] = Math.random() * 2 - 1;
  }
  if (ctx.state !== 'running') void ctx.resume().catch(() => {});
}

function nota(tono: number, cuando: number, dura: number, fuerza: number, { hasta = 0, entra = 0.004 } = {}) {
  const o = ctx!.createOscillator(), v = ctx!.createGain();
  o.frequency.setValueAtTime(tono, cuando);
  if (hasta) o.frequency.exponentialRampToValueAtTime(hasta, cuando + dura * 0.7);
  v.gain.setValueAtTime(0.0001, cuando);
  v.gain.exponentialRampToValueAtTime(fuerza, cuando + entra);
  v.gain.exponentialRampToValueAtTime(0.0001, cuando + dura);
  o.connect(v).connect(sale);
  o.start(cuando);
  o.stop(cuando + dura + 0.03);
}
function roce(cuando: number, dura: number, fuerza: number, tono: number, { cierra = 1, hasta = 0 } = {}) {
  const s = ctx!.createBufferSource(), f = ctx!.createBiquadFilter(), v = ctx!.createGain();
  s.buffer = ruido;
  f.type = 'bandpass';
  f.Q.value = cierra;
  f.frequency.setValueAtTime(tono, cuando);
  if (hasta) f.frequency.exponentialRampToValueAtTime(hasta, cuando + dura);
  v.gain.setValueAtTime(fuerza, cuando);
  v.gain.exponentialRampToValueAtTime(0.0001, cuando + dura);
  s.connect(f).connect(v).connect(sale);
  s.start(cuando, 0, dura);
}
const madera = (t: number, tono: number, fuerza = 0.4, dura = 0.16) => { nota(tono, t, dura, fuerza); nota(tono * 3.93, t, dura * 0.35, fuerza * 0.28); roce(t, 0.012, fuerza * 0.35, tono * 4); };
const campana = (t: number, tono: number, fuerza: number, dura: number) => { nota(tono, t, dura, fuerza); nota(tono * 2, t, dura * 0.6, fuerza * 0.35); nota(tono * 3.01, t, dura * 0.3, fuerza * 0.16); };
const burbuja = (t: number, tono: number, fuerza: number) => nota(tono, t, 0.11, fuerza, { hasta: tono * 1.9 });

/** Todo es de madera, tranquilo, menos los momentos grandes, que llevan campanas. */
const SONIDOS: Record<Sonido, (t: number) => void> = {
  toque: (t) => madera(t, 520, 0.3, 0.09),
  anio: (t) => { madera(t, 392); madera(t + 0.09, 523); madera(t + 0.18, 659, 0.42, 0.3); },
  bien: (t) => { madera(t, 523); madera(t + 0.1, 784, 0.42, 0.28); },
  mal: (t) => { madera(t, 392, 0.36); madera(t + 0.13, 294, 0.36, 0.3); },
  dinero: (t) => { madera(t, 1175, 0.22, 0.1); madera(t + 0.07, 1568, 0.22, 0.16); roce(t + 0.02, 0.05, 0.06, 6500); },
  cuadro: (t) => { roce(t, 0.16, 0.07, 900, { cierra: 0.8, hasta: 2200 }); madera(t + 0.06, 659, 0.22, 0.2); },
  grande: (t) => {
    [523, 659, 784, 1047].forEach((n, i) => campana(t + i * 0.1, n, 0.22, 0.4));
    [1047, 1319, 1568].forEach((n) => campana(t + 0.44, n, 0.15, 1.1));
    burbuja(t + 0.6, 700, 0.14); burbuja(t + 0.7, 900, 0.14);
  },
  triste: (t) => { nota(196, t, 1.7, 0.3, { entra: 0.05 }); nota(233, t + 0.12, 1.6, 0.16, { entra: 0.06 }); madera(t + 0.02, 294, 0.12, 0.6); },
};
/** Lo que tarda en dejar sitio al siguiente, para que no se pisen. */
const SITIO: Partial<Record<Sonido, number>> = { toque: 0.1, anio: 0.4 };

let libre = 0;
export function suena(cual: Sonido) {
  if (!activo || !ctx) return;
  const ahora = ctx.currentTime + 0.005, cuando = Math.max(ahora, Math.min(libre, ahora + 0.5));
  SONIDOS[cual](cuando);
  libre = cuando + (SITIO[cual] ?? 0);
}

/** Cada botón suena al pulsarlo. El que lleva `data-suena` tiene el suyo. */
export function escucharToques() {
  document.addEventListener('click', (e) => {
    const de = e.target instanceof Element ? e.target.closest('button, a[href], summary, select, input[type=checkbox], input[type=radio]') : null;
    if (!activo || !de) return;
    abrir();
    suena(((de as HTMLElement).dataset.suena as Sonido | undefined) ?? 'toque');
  }, true);
}

const MALO = /^No |^Has suspendido|que no$|dopaje|prisión|centro de menores|cerrado la cuenta|no ha podido|no ha habido suerte|^Ups|depresión|^Dejas la corona|ya no tiene corona|como estabas|no hay nada/;
const GRANDE = /^Has terminado |lotería|famos[oa]|^¡|coronación|^Has pisado |^Te casas|^Debutas/;
/** Cómo suena un cuadro de acontecimiento. */
export function sonidoDe(x: Momento, cambios: Cambios | null): Sonido {
  if (x.lugar === 'despedida' || /^(Ha muerto|Adiós a) /.test(x.titulo)) return 'triste';
  if (MALO.test(x.titulo)) return 'mal';
  if (x.copa || x.coronas || x.lugar === 'boda' || x.lugar === 'graduacion' || x.lugar === 'bebe' || GRANDE.test(x.titulo)) return 'grande';
  if (x.partido) return x.partido.bien ? 'bien' : 'mal';
  if (x.tema === 'Dinero' || /vendido/.test(x.titulo)) return 'dinero';
  const cara = x.gesto ?? cambios?.gesto ?? cambios?.tuyo;
  return cara === 'bien' || cara === 'sorpresa' ? 'bien' : cara === 'triste' || cara === 'enfado' ? 'mal' : 'cuadro';
}
