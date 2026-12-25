/** Dardos y ajedrez con la gente que conoces. La partida se juega en la pantalla; aquí cuenta lo que deja. */
import { edadDe, persona, protagonista } from '../motor/consultas';
import type { Contexto, Mundo, Sistema } from '../motor/tipos';
import { azarDe } from './aparte';
import { motivoAusente } from './ausencia';
import { caracterDe, soltura } from './caracter';
import { hacer, motivoNoHacer, type Requisitos } from './energia';
import { conQuien } from './ocio';
import { limitar } from './salud';

export type JuegoMesa = 'dardos' | 'ajedrez';
export type FinPartida = 'ganas' | 'pierdes' | 'empate';
declare module '../motor/tipos' {
  interface DatosSistemas { partidas?: Record<JuegoMesa, { jugadas: number; ganadas: number }> }
  interface Eventos { 'partida.acaba': { juego: JuegoMesa; con: string; fin: FinPartida; puntos?: number } }
}
export const JUEGOS: Record<JuegoMesa, { nombre: string; detalle: string; edad: number; energia: number }> = {
  dardos: { nombre: 'Dardos', detalle: 'Nueve dardos cada uno. Gana quien suma más', edad: 10, energia: 4 },
  ajedrez: { nombre: 'Ajedrez', detalle: 'Una partida entera, con todas sus reglas', edad: 6, energia: 5 },
};
export const requisitoPartida = (juego: JuegoMesa): Requisitos => ({ clave: `partida:${juego}`, energia: JUEGOS[juego].energia, porAnio: 4 });
export const rivalesDe = (mundo: Mundo, juego: JuegoMesa) => conQuien(mundo).filter((id) => edadDe(mundo, persona(mundo, id)) >= JUEGOS[juego].edad);
export function motivoNoPartida(mundo: Mundo, juego: JuegoMesa): string | null {
  const yo = protagonista(mundo), f = JUEGOS[juego];
  return yo.fallecimiento ? 'Esta vida ha terminado' : edadDe(mundo, yo) < f.edad ? `Desde los ${f.edad} años` : motivoAusente(mundo) ?? (mundo.datos.sucesos.pendiente ? 'Antes tienes que tomar la decisión pendiente' : !rivalesDe(mundo, juego).length ? 'No tienes con quién jugar' : motivoNoHacer(mundo, requisitoPartida(juego)));
}
/** De 0 a 1, lo bien que juega esa persona. */
export function nivelRival(mundo: Mundo, juego: JuegoMesa, id: string): number {
  const c = caracterDe(mundo, id), edad = edadDe(mundo, persona(mundo, id));
  return limitar(((juego === 'ajedrez' ? c.atributos.inteligencia * 0.7 + soltura(c, 'intelecto') * 0.3 : c.atributos.disciplina * 0.5 + c.atributos.fisico * 0.3 + soltura(c, 'deporte') * 0.2) / 100) * (edad < 14 ? 0.6 : 1), 0.08, 0.95);
}
export const describirRival = (n: number) => (n >= 0.7 ? 'Juega muy bien' : n >= 0.5 ? 'Se defiende' : n >= 0.32 ? 'Juega regular' : 'Apenas sabe');
/** Los nueve dardos de la otra persona. */
export function dardosRival(mundo: Mundo, id: string, partida: number): number[] {
  const azar = azarDe(mundo, `dardos:${id}:${partida}`), nivel = nivelRival(mundo, 'dardos', id);
  return Array.from({ length: 9 }, () => puntosDardo(azar.normal(1) * (0.62 - nivel * 0.42), azar.normal(1) * (0.62 - nivel * 0.42)));
}
const NUMEROS = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5];
/** Lo que vale un dardo clavado en (x, y), con el centro en 0 y el borde de la diana en 1. */
export function puntosDardo(x: number, y: number): number {
  const d = Math.hypot(x, y);
  if (d > 1) return 0;
  if (d < 0.05) return 50;
  if (d < 0.11) return 25;
  const n = NUMEROS[Math.floor((((Math.atan2(x, -y) * 180) / Math.PI + 369) % 360) / 18)]!;
  return d > 0.57 && d < 0.65 ? n * 3 : d > 0.93 ? n * 2 : n;
}

function acabar(ctx: Contexto, { juego, con, fin, puntos }: { juego: JuegoMesa; con: string; fin: FinPartida; puntos?: number }) {
  const { mundo } = ctx, no = motivoNoPartida(mundo, juego), yo = mundo.protagonistaId, { nombre } = persona(mundo, con);
  if (no || !rivalesDe(mundo, juego).includes(con)) throw new Error(no ?? 'No puede jugar contigo');
  hacer(ctx, requisitoPartida(juego));
  const d = (mundo.datos.partidas ??= { dardos: { jugadas: 0, ganadas: 0 }, ajedrez: { jugadas: 0, ganadas: 0 } })[juego];
  d.jugadas += 1;
  if (fin === 'ganas') d.ganadas += 1;
  ctx.emitir('persona.efecto', { personaId: yo, felicidad: { ganas: 4, empate: 2, pierdes: 1 }[fin] });
  ctx.emitir('persona.efecto', { personaId: con, felicidad: 2 });
  ctx.emitir('vinculo.cambia', { personaId: con, cercania: 2.5 });
  ctx.emitir('estres.cambia', { puntos: -2 });
  ctx.emitir('persona.aprende', { personaId: yo, habilidad: [juego === 'ajedrez' ? 'intelecto' : 'deporte', juego === 'ajedrez' ? 1.4 : 0.8] });
  const suma = puntos === undefined ? '' : ` Has sumado ${puntos} puntos.`;
  ctx.emitir('diario.anotar', { texto: (juego === 'ajedrez'
    ? { ganas: `Has ganado al ajedrez a ${nombre}. Ha volcado el rey con mucha elegancia.`, empate: `Tu partida de ajedrez con ${nombre} ha acabado en tablas. Los dos decís que ibais ganando.`, pierdes: `${nombre} te ha ganado al ajedrez. Te ha explicado en qué jugada, que es lo peor.` }
    : { ganas: `Has ganado a los dardos a ${nombre}.${suma}`, empate: `Has empatado a los dardos con ${nombre}.${suma}`, pierdes: `${nombre} te ha ganado a los dardos.${suma} La pared también tiene algún agujero nuevo.` })[fin], personas: [con], menor: true });
}
export const partidas: Sistema = { id: 'partidas', propio: true, iniciar: ({ mundo }) => void delete mundo.datos.partidas, escucha: { 'partida.acaba': acabar } };
