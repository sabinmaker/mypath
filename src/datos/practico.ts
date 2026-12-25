/** El examen práctico: una calle por delante, tres carriles y lo que va apareciendo. */
export type Estorbo = 'cono' | 'coche' | 'rojo' | 'peaton';
export interface Tramo { /** Lo que hay en cada carril. */ carriles: (Estorbo | null)[]; /** Hay que parar aquí hasta que se pueda pasar. */ para?: 'rojo' | 'peaton' }
export const TRAMOS = 26, FALTAS_MAX = 2, ESPERA_PASO = 2;
export function calle(azar: { entero(a: number, b: number): number; ocurre(p: number): boolean }): Tramo[] {
  const l: Tramo[] = [];
  let desde = 0;
  for (let i = 0; i < TRAMOS; i++) {
    const libre: Tramo = { carriles: [null, null, null] };
    // Se deja sitio para verlo venir y cambiar de carril.
    if (i < 3 || i > TRAMOS - 2 || i - desde < 2) { l.push(libre); continue; }
    desde = i;
    if (azar.ocurre(0.36)) { const para = azar.ocurre(0.5) ? 'rojo' as const : 'peaton' as const; l.push({ carriles: [para, para, para], para }); continue; }
    const hueco = azar.entero(0, 2), segundo = azar.ocurre(0.5) ? (hueco + azar.entero(1, 2)) % 3 : hueco;
    l.push({ carriles: [0, 1, 2].map((c) => (c === hueco || c === segundo ? null : azar.ocurre(0.5) ? 'coche' : 'cono')) });
  }
  return l;
}
export interface Marcha { en: number; carril: number; /** Lo que lleva esperando ante un semáforo o un paso. */ espera: number; /** Frenazos sin motivo. */ parado: number; faltas: string[]; fin: boolean }
export const SALIDA: Marcha = { en: 0, carril: 1, espera: 0, parado: 0, faltas: [], fin: false };
/** Un golpe de reloj. */
export function avanzar(t: Tramo[], m: Marcha, frena: boolean): Marcha {
  if (m.fin) return m;
  const sig = t[m.en + 1]!;
  if (frena) {
    if (sig.para && m.espera < ESPERA_PASO) return { ...m, espera: m.espera + 1, parado: 0 };
    const parado = m.parado + 1;
    return parado === 5 ? { ...m, parado: 0, faltas: [...m.faltas, 'Parar sin motivo'] } : { ...m, parado };
  }
  const faltas = [...m.faltas], topa = sig.carriles[m.carril];
  if (sig.para && m.espera < ESPERA_PASO) faltas.push(sig.para === 'rojo' ? 'Saltarte un semáforo' : 'No ceder el paso a un peatón');
  else if (!sig.para && topa) faltas.push(topa === 'cono' ? 'Llevarte un cono' : 'Rozar un coche aparcado');
  const en = m.en + 1;
  return { ...m, en, espera: 0, parado: 0, faltas, fin: en >= t.length - 1 || faltas.length > FALTAS_MAX };
}
