/** Lo que se hace en cada oficio y en ningún otro. */
import { CLASES_FAENA, FAENAS, type Faena } from '../datos/faenas';
import { oficioPorId } from '../datos/oficios';
import type { Contexto, Mundo, Sistema } from '../motor/tipos';
import { tuProfesion } from './autonomo';
import { caracterDe, soltura } from './caracter';
import { experienciaEn } from './condiciones';
import { hacer, motivoNoHacer, type Requisitos } from './energia';
import { redondo, renta } from './lugar';
import { nombrePuesto } from './ocupaciones';
import { limitar } from './salud';
import { conSuerte } from './suerte';
import { enMoneda, segunGenero } from './textos';
import { protagonista } from '../motor/consultas';
import { nombreVocacion, vocaciones } from './vocacion';

declare module '../motor/tipos' {
  interface Eventos { 'faena.hacer': { oficio: string; cual: number } }
}

/** El oficio que ejerces ahora: el de tu empleo o, si trabajas por tu cuenta, el de tu profesión. */
export function oficiosDeFaena(mundo: Mundo): { oficio: string; nombre: string; propio: boolean }[] {
  const { empleo: e } = mundo.datos.trabajo, yo = protagonista(mundo), tuya = tuProfesion(mundo), lista = [];
  if (yo.fallecimiento) return [];
  if (e && e.jornada !== 'verano' && FAENAS[e.oficio]) lista.push({ oficio: e.oficio, nombre: nombrePuesto(e.oficio, e.puesto, yo), propio: false });
  const suyo = tuya?.ficha.oficios.find((o) => FAENAS[o]);
  if (tuya && suyo && !lista.some((x) => x.oficio === suyo)) lista.push({ oficio: suyo, nombre: segunGenero(tuya.ficha.nombre, yo.sexo), propio: true });
  for (const a of vocaciones(mundo)) if (FAENAS[a] && !lista.some((x) => x.oficio === a)) lista.push({ oficio: a, nombre: nombreVocacion(mundo, a), propio: true });
  return lista;
}
export const faenasDe = (oficio: string): Faena[] => FAENAS[oficio] ?? [];
const requisito = (oficio: string, cual: number): Requisitos => ({ clave: `faena:${oficio}:${cual}`, energia: CLASES_FAENA[faenasDe(oficio)[cual]!.clase].energia, porAnio: 1 });
export function motivoNoFaena(mundo: Mundo, oficio: string, cual: number): string | null {
  if (!faenasDe(oficio)[cual] || !oficiosDeFaena(mundo).some((x) => x.oficio === oficio)) return 'No trabajas de esto';
  return motivoNoHacer(mundo, requisito(oficio, cual));
}
export function probabilidadFaena(mundo: Mundo, oficio: string, cual: number): number {
  const c = CLASES_FAENA[faenasDe(oficio)[cual]!.clase], o = oficioPorId(oficio), yo = caracterDe(mundo, mundo.protagonistaId);
  if (c.dificultad === 0) return 1;
  // La mitad es maña y la otra mitad, haberlo hecho antes.
  const mana = c.atributo ? yo.atributos[c.atributo] : o.habilidad ? (yo.atributos[o.atributo] + soltura(yo, o.habilidad)) / 2 : yo.atributos[o.atributo];
  return limitar(0.5 + (mana + Math.min(24, experienciaEn(mundo, o) * 1.8) - c.dificultad) / 80, 0.1, 0.95);
}
/** Lo que se cobra por unas horas de más o como gratificación. */
export function extraDe(mundo: Mundo, oficio: string, parte: number): number {
  const e = mundo.datos.trabajo.empleo, base = e?.oficio === oficio ? e.sueldo : renta(mundo, oficioPorId(oficio).puestos[0]!.sueldo);
  return Math.max(10, redondo(base * parte));
}
const EXTRA = 0.045, PRIMA = 0.03;
export const pagaFaena = (mundo: Mundo, oficio: string, cual: number) => (faenasDe(oficio)[cual]!.clase === 'd' ? extraDe(mundo, oficio, EXTRA) : 0);

function hacerFaena(ctx: Contexto, oficio: string, cual: number) {
  const { mundo, azar } = ctx, motivo = motivoNoFaena(mundo, oficio, cual), yo = mundo.protagonistaId;
  if (motivo) throw new Error(motivo);
  const f = faenasDe(oficio)[cual]!, c = CLASES_FAENA[f.clase], p = probabilidadFaena(mundo, oficio, cual), propio = mundo.datos.trabajo.empleo?.oficio !== oficio;
  hacer(ctx, requisito(oficio, cual));
  const bien = p >= 1 || azar.ocurre(conSuerte(mundo, p));
  // Por tu cuenta no hay jefe que lo note: lo notan los clientes.
  const rinde = (puntos: number) => (propio ? ctx.emitir('autonomo.agenda', { puntos }) : ctx.emitir('trabajo.rinde', { puntos }));
  let cola = azar.elegir(bien ? c.bien : c.mal), feliz = bien ? 2 : -2;
  switch (f.clase) {
    case 'n': rinde(bien ? 6 : -1); break;
    case 'p': rinde(bien ? 4 : 0); ctx.emitir('carrera.prestigio', { puntos: bien ? 4 : -0.5 }); feliz = bien ? 5 : -2; break;
    case 'r': {
      rinde(bien ? 8 : -6);
      ctx.emitir('carrera.prestigio', { puntos: bien ? 3 : -2 });
      if (bien) { const n = extraDe(mundo, oficio, PRIMA); ctx.emitir('dinero.mueve', { concepto: 'Gratificación', importe: n }); cola = `${cola.slice(0, -1)}: ${enMoneda(mundo, n)}.`; } else ctx.emitir('estres.cambia', { puntos: 4 });
      feliz = bien ? 6 : -4;
      break;
    }
    case 'd': { const n = extraDe(mundo, oficio, EXTRA); ctx.emitir('dinero.mueve', { concepto: 'Horas de más en el trabajo', importe: n }); ctx.emitir('estres.cambia', { puntos: 3 }); cola = [`Te han pagado ${enMoneda(mundo, n)}.`, cola].filter(Boolean).join(' '); feliz = 0; break; }
    case 't': rinde(bien ? 3 : -1); if (bien) ctx.emitir('reputacion.cambia', { puntos: 1.5 }); feliz = bien ? 4 : -1; break;
  }
  const { habilidad } = oficioPorId(oficio);
  ctx.emitir('persona.aprende', { personaId: yo, ...(habilidad && { habilidad: [habilidad, bien ? 1.6 : 1] }), ...(c.atributo && { atributos: { [c.atributo]: 0.3 } }) });
  ctx.emitir('persona.efecto', { personaId: yo, felicidad: feliz });
  ctx.emitir('diario.anotar', { texto: [bien ? f.bien : f.mal, cola].filter(Boolean).join(' '), menor: true });
  ctx.emitir('actividad.hecha', { clave: `faena:${oficio}`, momentos: ['trabajo'] });
}

export const faenas: Sistema = { id: 'faenas', escucha: { 'faena.hacer': (ctx, { oficio, cual }) => hacerFaena(ctx, oficio, cual) } };
