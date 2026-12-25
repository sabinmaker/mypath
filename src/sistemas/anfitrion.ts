/** Fiestas en tu casa: a quién invitas, quién viene, qué pasa entre ellos y cómo se recuerda. */
import { COMIDAS, FIESTAS_CASA, LANCES_CASA, type Comida, type FiestaCasa } from '../datos/anfitrion';
import { edadDe, persona, protagonista } from '../motor/consultas';
import type { Mundo, Sistema } from '../motor/tipos';
import { tieneRasgo } from './caracter';
import { hacer, motivoNoHacer, type Requisitos } from './energia';
import { aqui } from './lugar';
import { elegirLance, plantearLance, resolverLance } from './lances';
import { esEx } from './parentesco';
import { lejosDeTi } from './residencia';
import { rivalDe } from './rivales';
import { limitar } from './salud';
import { tocar } from './trato';
import { amistades, conPapel, esFamilia, esMiPareja, vinculoCon } from './vinculos';

interface EnMarcha { tipo: FiestaCasa; comida: Comida; van: string[]; puntos: number; quedan: number; choque?: [string, string] }
declare module '../motor/tipos' {
  interface DatosSistemas { /** Falta en las partidas empezadas antes de existir. */ anfitrion?: { actual?: EnMarcha; vistas: Record<string, number>; dadas: number } }
  interface Eventos { 'fiesta.dar': { tipo: FiestaCasa; comida: Comida; invitados: string[] }; 'fiesta.acaba': Record<string, never> }
}
const datos = (mundo: Mundo) => (mundo.datos.anfitrion ??= { vistas: {}, dadas: 0 });

/** Todas las personas a las que puedes invitar, de la más cercana a la que menos. También las que no te hablan. */
export function invitables(mundo: Mundo): string[] {
  const { con } = mundo.datos.vinculos, gente = new Set([...amistades(mundo), ...conPapel(mundo, 'trabajo', 'jefe', 'clase', 'vecino'), ...Object.keys(con).filter((id) => esFamilia(mundo, id) || esMiPareja(mundo, id) || rivalDe(mundo, id) || esEx(mundo, id))]);
  return [...gente].filter((id) => { const p = mundo.personas[id]; return p && !p.fallecimiento && con[id] && edadDe(mundo, p) >= 3 && !lejosDeTi(mundo, id); }).sort((a, b) => con[b]!.cercania - con[a]!.cercania).slice(0, 40);
}
export const requisitosFiesta = (mundo: Mundo, tipo: FiestaCasa, comida: Comida, cuantos: number): Requisitos => ({
  clave: 'fiestacasa', energia: tipo === 'fieston' ? 12 : 8, porAnio: 2, edad: [FIESTAS_CASA[tipo].edad, 130], coste: costeFiesta(mundo, tipo, comida, cuantos),
});
export const costeFiesta = (mundo: Mundo, tipo: FiestaCasa, comida: Comida, cuantos: number) => Math.round(aqui(mundo, FIESTAS_CASA[tipo].coste * COMIDAS[comida].factor) * Math.max(1, cuantos));
export function motivoNoFiesta(mundo: Mundo, tipo: FiestaCasa, comida: Comida, invitados: string[]): string | null {
  const { caben } = FIESTAS_CASA[tipo];
  return motivoNoHacer(mundo, requisitosFiesta(mundo, tipo, comida, invitados.length)) ?? (invitados.length < 2 ? 'Invita al menos a dos personas' : invitados.length > caben ? `Para esto caben ${caben} personas como mucho` : null);
}
/** Si vendría: cuenta lo unidos que estéis, cómo es y si os debéis una disculpa. */
export function probabilidadVenir(mundo: Mundo, id: string): number {
  const v = vinculoCon(mundo, id)!;
  if (esMiPareja(mundo, id)) return 0.99;
  return limitar(0.3 + v.cercania / 110 - v.trato.roce / 180 + (tieneRasgo(mundo, id, 'sociable') || tieneRasgo(mundo, id, 'extrovertido') ? 0.15 : 0) - (tieneRasgo(mundo, id, 'timido') || tieneRasgo(mundo, id, 'introvertido') ? 0.12 : 0) - (v.enemistad ? 0.15 : 0), 0.05, 0.97);
}
const nombres = (mundo: Mundo, l: string[]) => l.map((id) => persona(mundo, id).nombre).join(', ').replace(/, ([^,]*)$/, ' y $1');

export const anfitrion: Sistema = {
  id: 'anfitrion',
  propio: true,
  iniciar: ({ mundo }) => void (mundo.datos.anfitrion = { vistas: {}, dadas: 0 }),
  olvida({ mundo }, id) { const f = mundo.datos.anfitrion?.actual; if (f) f.van = f.van.filter((x) => x !== id); },
  anual: ({ mundo }) => { const d = mundo.datos.anfitrion; if (d) delete d.actual; },

  escucha: {
    'fiesta.dar'(ctx, { tipo, comida, invitados }) {
      const { mundo, azar } = ctx, lista = [...new Set(invitados)].filter((id) => invitables(mundo).includes(id)), motivo = motivoNoFiesta(mundo, tipo, comida, lista);
      if (motivo) throw new Error(motivo);
      const f = FIESTAS_CASA[tipo], yo = protagonista(mundo), d = datos(mundo), pagas = costeFiesta(mundo, tipo, comida, lista.length);
      hacer(ctx, requisitosFiesta(mundo, tipo, comida, lista.length));
      ctx.emitir('dinero.mueve', { concepto: 'Fiestas y celebraciones', importe: -pagas });
      const van = lista.filter((id) => azar.ocurre(probabilidadVenir(mundo, id))), faltan = lista.filter((id) => !van.includes(id));
      d.dadas++;
      if (!van.length) { ctx.emitir('persona.efecto', { personaId: yo.id, felicidad: -9 }); return ctx.emitir('diario.anotar', { texto: `Has preparado ${f.nombre.toLowerCase().replace('tu fiesta', 'tu fiesta')} para ${lista.length} personas y no ha venido nadie. Has cenado aceitunas durante una semana.`, tipo: 'amistad', importante: true }); }
      ctx.emitir('diario.anotar', { texto: `${tipo === 'cumple' ? 'Has celebrado tu cumpleaños en casa' : tipo === 'cena' ? 'Has dado una cena en casa' : tipo === 'juegos' ? 'Has organizado una noche de juegos en casa' : tipo === 'barbacoa' ? 'Has hecho una barbacoa en casa' : 'Has dado un fiestón en casa'}. ${van.length <= 5 ? `Han venido ${nombres(mundo, van)}` : `Han venido ${van.length} personas`}${faltan.length ? `; ${faltan.length === 1 ? `${persona(mundo, faltan[0]!).nombre} no ha podido` : `${faltan.length} no han podido`}` : ''}.`.replace('Han venido ' + persona(mundo, van[0]!).nombre + '.', 'Ha venido ' + persona(mundo, van[0]!).nombre + '.'), tipo: 'amistad' });
      // Quien te quiere y no estaba en la lista se entera: siempre hay fotos.
      const olvidada = tipo === 'cena' ? undefined : amistades(mundo).find((id) => !lista.includes(id) && vinculoCon(mundo, id)!.cercania >= 65 && !lejosDeTi(mundo, id));
      if (olvidada && azar.ocurre(0.6)) { ctx.emitir('vinculo.cambia', { personaId: olvidada, cercania: -7 }); ctx.emitir('diario.anotar', { texto: '{persona} ha visto las fotos de tu fiesta y ha preguntado, muy por encima, si su invitación se perdió por el camino.', tipo: 'amistad', personas: [olvidada] }); }
      d.actual = { tipo, comida, van, puntos: 0, quedan: tipo === 'fieston' || van.length > 6 ? 2 : 1 };
      // Juntar a tu pareja con tu ex, o a ti con tu rival, tiene sus riesgos.
      const pareja = van.find((id) => esMiPareja(mundo, id)), ex = van.find((id) => esEx(mundo, id)), rival = van.find((id) => rivalDe(mundo, id));
      if (pareja && ex) { d.actual.choque = [pareja, ex]; return ctx.emitir('decision.plantear', { origen: 'anfitrion', sucesoId: 'ex', personaId: pareja, espera: true, texto: `${persona(mundo, pareja).nombre} acaba de darse cuenta de quién es ${persona(mundo, ex).nombre}. «¿Has invitado a tu ex?», te dice con una sonrisa que no es una sonrisa.`, opciones: [{ id: 'explicar', texto: 'Explicarle que ya solo sois amigos' }, { id: 'presentar', texto: 'Presentarles como si nada' }, { id: 'echar', texto: 'Pedirle a tu ex que se vaya' }] }); }
      if (rival) { d.actual.choque = [rival, rival]; return ctx.emitir('decision.plantear', { origen: 'anfitrion', sucesoId: 'rival', personaId: rival, espera: true, texto: `${persona(mundo, rival).nombre} está en tu salón, con tu copa, mirando tus cosas. Tú le invitaste. Todo el mundo espera a ver qué pasa.`, opciones: [{ id: 'brindis', texto: 'Proponer un brindis por los viejos tiempos' }, { id: 'ignorar', texto: 'Hacer como que no está' }, { id: 'pulla', texto: 'Soltarle una pulla delante de todos' }] }); }
      ctx.emitir('fiesta.acaba', {});
    },

    /** Otro momento de la noche, o el final. */
    'fiesta.acaba'(ctx) {
      const { mundo, azar } = ctx, d = datos(mundo), f = d.actual;
      if (!f) return;
      const edad = edadDe(mundo, protagonista(mundo)), ficha = FIESTAS_CASA[f.tipo];
      if (f.quedan > 0) {
        f.quedan--;
        const l = elegirLance(ctx, LANCES_CASA, d.vistas, (x) => (!x.desde || edad >= x.desde) && (x.id !== 'vecino' || azar.ocurre(ficha.ruido)));
        if (l) return plantearLance(ctx, 'anfitrion', l);
      }
      const avenencia = f.van.reduce((n, id) => n + (vinculoCon(mundo, id)?.cercania ?? 40), 0) / Math.max(1, f.van.length);
      const x = 0.5 + (avenencia - 50) / 160 + COMIDAS[f.comida].suma + f.puntos / 70 + Math.min(0.1, f.van.length / 90) + azar.normal(0.14), como = x > 0.8 ? 0 : x > 0.45 ? 1 : x > 0.2 ? 2 : 3;
      delete d.actual;
      ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: [ficha.animo + 4, ficha.animo, 1, -6][como]! });
      for (const personaId of f.van) { ctx.emitir('vinculo.cambia', { personaId, cercania: [7, 4, 1, -3][como]! }); if (como < 2) ctx.emitir('persona.efecto', { personaId, felicidad: 3 }); }
      if (como === 0) ctx.emitir('popularidad.cambia', { personaId: mundo.protagonistaId, puntos: 0.4 });
      ctx.emitir('diario.anotar', { texto: ['La fiesta ha sido de las que se cuentan durante años. A la mañana siguiente había un desconocido durmiendo en la bañera, muy educado.', 'Se han ido tarde, y eso siempre es buena señal. Te ha tocado fregar, pero con una sonrisa.', 'La fiesta no ha acabado de arrancar. A las once ya estaban buscando los abrigos.', 'Un desastre. Dos personas no se hablan, el sofá tiene una mancha nueva y tú solo querías que se fueran.'][como]!, tipo: 'amistad', importante: como === 0 || como === 3 });
    },

    'decision.respondida'(ctx, { origen, sucesoId, opcionId }) {
      if (origen !== 'anfitrion') return;
      const { mundo, azar } = ctx, f = datos(mundo).actual;
      if (sucesoId.startsWith('lance:')) { const r = resolverLance(ctx, LANCES_CASA, sucesoId, opcionId); if (f && r) f.puntos += r.efectos.puntos ?? 0; return ctx.emitir('fiesta.acaba', {}); }
      if (!f?.choque) return;
      const [a, b] = f.choque, v = vinculoCon(mundo, a), nota = (texto: string, id: string) => ctx.emitir('diario.anotar', { texto, tipo: 'amistad', personas: [id] });
      if (sucesoId === 'ex') {
        const cree = opcionId === 'explicar' && azar.ocurre(limitar((v?.trato.confianza ?? 50) / 90, 0.15, 0.9));
        if (opcionId === 'echar') { ctx.emitir('vinculo.cambia', { personaId: b, cercania: -14 }); ctx.emitir('vinculo.cambia', { personaId: a, cercania: 2 }); f.puntos -= 6; nota('{persona} se ha ido de tu fiesta sin terminarse la copa. No ha dado un portazo, pero casi.', b); }
        else if (cree || (opcionId === 'presentar' && azar.ocurre(0.45))) { ctx.emitir('vinculo.cambia', { personaId: b, cercania: 3 }); f.puntos += 5; nota('{persona} ha acabado contándole a tu ex tus peores manías. Se llevan demasiado bien.', a); }
        else { ctx.emitir('vinculo.cambia', { personaId: a, cercania: -9 }); if (v) tocar(v.trato, { roce: 16, confianza: -8 }); f.puntos -= 12; nota('{persona} ha pasado el resto de la fiesta en la cocina, cortando pan con mucha fuerza.', a); }
      }
      if (sucesoId === 'rival') {
        const r = rivalDe(mundo, a);
        if (opcionId === 'brindis') { const bien = azar.ocurre(0.6); if (r) r.odio = limitar(r.odio + (bien ? -24 : 4)); f.puntos += bien ? 12 : -4; if (bien) ctx.emitir('vinculo.cambia', { personaId: a, cercania: 7 }); nota(bien ? 'Has brindado con {persona}. El salón entero ha contenido la respiración y luego ha aplaudido.' : '{persona} no ha levantado la copa. Ha sido el brindis más largo de tu vida.', a); }
        else if (opcionId === 'pulla') { if (r) r.odio = limitar(r.odio + 16); f.puntos -= 9; nota('Le has soltado a {persona} lo que llevabas años guardando. Se ha ido, y se ha llevado a tres personas.', a); }
        else { f.puntos -= 3; nota('Has pasado la noche en la punta contraria a la de {persona}, dando vueltas por el salón como dos planetas.', a); }
      }
      ctx.emitir('fiesta.acaba', {});
    },
  },
};
