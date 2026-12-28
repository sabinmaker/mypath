/** Qué ha cambiado con lo último que has hecho. Al cumplir años no se cuenta: ahí cambia todo a la vez. */
import { protagonista } from '../motor/consultas';
import type { Mundo } from '../motor/tipos';
import { felicidadDe } from '../sistemas/animo';
import { energiaDe } from '../sistemas/energia';
import { estresDe } from '../sistemas/estres';
import { famaDe } from '../sistemas/popularidad';
import { saludDe } from '../sistemas/salud';
import { vinculoCon } from '../sistemas/vinculos';
import type { Gesto } from './retratos/gestos';

export type Clave = 'afinidad' | 'salud' | 'felicidad' | 'energia' | 'estres' | 'dinero' | 'fama';
export interface Cambio { clave: Clave; suma: number; /** Si te viene bien, mal o ni una cosa ni la otra. */ es: 'bueno' | 'malo' | 'neutro' }
export interface Cambios { lista: Cambio[]; /** La cara que se queda. */ gesto: Gesto | null; /** La tuya, si se miraba a otra persona. */ tuyo: Gesto | null; /** A quién se miraba. */ quien: string; vez: number }

const medidas = (m: Mundo, quien: string): Record<Clave, number> => {
  const yo = m.protagonistaId;
  return { afinidad: quien === yo ? 0 : Math.round(vinculoCon(m, quien)?.cercania ?? 0), salud: saludDe(m, yo), felicidad: felicidadDe(m, yo), energia: energiaDe(m), estres: estresDe(m, yo), dinero: Math.round(m.datos.dinero.efectivo), fama: famaDe(m) };
};

export function cambiosEntre(antes: Mundo | null, ahora: Mundo, quien: string, vez = 0): Cambios | null {
  if (!antes || antes.anio !== ahora.anio || antes.protagonistaId !== ahora.protagonistaId || protagonista(ahora).fallecimiento) return null;
  const a = medidas(antes, quien), b = medidas(ahora, quien);
  const lista = (Object.keys(a) as Clave[]).map((clave): Cambio => {
    const suma = Math.round(b[clave] - a[clave]);
    return { clave, suma, es: clave === 'energia' || (clave === 'dinero' && suma < 0) ? 'neutro' : (suma > 0) !== (clave === 'estres') ? 'bueno' : 'malo' };
  }).filter((c) => c.suma);
  if (!lista.length) return null;
  const de = (clave: Clave) => lista.find((c) => c.clave === clave)?.suma ?? 0;
  const gusto = quien === ahora.protagonistaId ? de('felicidad') : de('afinidad'), estres = de('estres'), salud = de('salud'), yo = quien === ahora.protagonistaId;
  const gesto: Gesto | null = gusto >= 14 ? 'sorpresa' : gusto > 0 ? 'bien' : gusto <= -8 && !yo ? 'enfado' : gusto < 0 ? 'triste' : !yo ? null : salud <= -3 ? 'triste' : estres >= 4 ? 'enfado' : salud > 0 || estres < 0 ? 'bien' : null;
  const tuyo = yo ? gesto : de('felicidad') > 0 ? 'bien' : de('felicidad') < 0 ? 'triste' : null;
  return { lista, gesto, tuyo, quien, vez };
}
