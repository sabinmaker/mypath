/** De niño, a veces, tus padres os llevan de viaje. Solo si en casa hay dinero para ello, y sin ser cosa de todos los años. */
import { haciaViaje, VIAJES, type FichaViaje, type Transporte } from '../datos/viajes';
import { PAISES } from '../datos/paises';
import { edadDe, persona, protagonista } from '../motor/consultas';
import type { Contexto, Mundo, Sistema } from '../motor/tipos';
import { enPrision, estaPreso } from './ausencia';
import { enCasa } from './cuna';
import { motivoViaje } from './normas';
import { destinoCerrado } from './noticias';
import { parejaActual } from './parentesco';
import { lejosDeTi } from './residencia';
import { vinculoCon } from './vinculos';
import { vivirViaje } from './viajes';

/** Lo probable que es cada año, los años que pasan entre un viaje y otro, y las edades. */
export const VERANEO = { cadaAnio: 0.055, descanso: 4, desde: 4, opina: 12 };
const PAIS_DE = new Map(PAISES.map((p) => [p.nombre, p.id]));

/** Quién te llevaría: tus padres si siguen juntos, o el que tengas más cerca; y tus hermanos menores de edad. */
export function familiaDeViaje(mundo: Mundo): { mayores: string[]; hermanos: string[] } {
  const yo = protagonista(mundo), aqui = (id: string) => !!mundo.personas[id] && !persona(mundo, id).fallecimiento && !!vinculoCon(mundo, id) && !vinculoCon(mundo, id)!.distante && !lejosDeTi(mundo, id) && !estaPreso(mundo, id);
  const padres = yo.progenitores.filter(aqui).sort((a, b) => vinculoCon(mundo, b)!.cercania - vinculoCon(mundo, a)!.cercania), x = padres[0] && parejaActual(mundo, padres[0]);
  const mayores = padres.length > 1 && !(x && [x.a, x.b].includes(padres[1]!)) ? padres.slice(0, 1) : padres;
  const hermanos = Object.values(mundo.personas).filter((p) => p.id !== yo.id && p.progenitores.some((y) => mayores.includes(y)) && edadDe(mundo, p) < 18 && aqui(p.id)).map((p) => p.id);
  return { mayores, hermanos };
}
export function puedenLlevarte(mundo: Mundo): boolean {
  const edad = edadDe(mundo, protagonista(mundo));
  return !protagonista(mundo).fallecimiento && enCasa(mundo) && edad >= VERANEO.desde && mundo.datos.cuna.holgura === 'holgada' && !enPrision(mundo) && mundo.datos.enfermedades.baja < 0.7
    && !mundo.datos.ocio.viajes.some((v) => mundo.anio - v.anio < VERANEO.descanso) && familiaDeViaje(mundo).mayores.length > 0;
}
const paisDeSitio = (v: FichaViaje) => PAIS_DE.get(v.pais)!;

/** Dos destinos fuera, si se puede salir, o el propio país. */
export function plantearViaje(ctx: Contexto) {
  const { mundo, azar } = ctx, yo = protagonista(mundo), { mayores } = familiaDeViaje(mundo);
  const fuera = motivoViaje(mundo) ? [] : VIAJES.filter((v) => { const id = PAIS_DE.get(v.pais); return !!id && id !== yo.paisId && !destinoCerrado(mundo, id); }).map((v) => ({ v, n: azar.decimal() })).sort((x, y) => x.n - y.n).map((x) => x.v);
  const destinos = fuera.filter((v, i) => fuera.findIndex((x) => x.pais === v.pais) === i).slice(0, 2), quien = mayores.length > 1 ? 'Tus padres' : persona(mundo, mayores[0]!).sexo === 'mujer' ? 'Tu madre' : 'Tu padre';
  ctx.emitir('decision.plantear', {
    origen: 'veraneo', sucesoId: 'destino', personaId: mayores[0]!, espera: true,
    texto: `${quien} ${mayores.length > 1 ? 'quieren' : 'quiere'} que este verano os vayáis de viaje en familia, y te ${mayores.length > 1 ? 'dejan' : 'deja'} opinar. ¿Adónde te apetece?`,
    opciones: [...destinos.map((v) => ({ id: v.id, texto: `Ir ${haciaViaje(v)}`, detalle: v.pais })), { id: 'aqui', texto: 'Un sitio sin salir del país' }, ...(edadDe(mundo, yo) >= VERANEO.opina ? [{ id: 'no', texto: 'No querer ir' }] : [])],
  });
}

export const veraneo: Sistema = {
  id: 'veraneo',
  propio: true,

  anual(ctx) {
    const { mundo, azar } = ctx;
    if (puedenLlevarte(mundo) && azar.ocurre(VERANEO.cadaAnio)) plantearViaje(ctx);
  },

  escucha: {
    'decision.respondida'(ctx, { origen, opcionId }) {
      if (origen !== 'veraneo') return;
      const { mundo, azar } = ctx, { mayores, hermanos } = familiaDeViaje(mundo), van = [...mayores, ...hermanos];
      if (!mayores.length) return;
      if (opcionId === 'no') {
        for (const id of mayores) ctx.emitir('vinculo.cambia', { personaId: id, cercania: -2 });
        return ctx.emitir('diario.anotar', { texto: `Has dicho que no querías ir de viaje con la familia. ${mayores.length > 1 ? 'Han ido' : 'Ha ido'} igualmente, y te ${mayores.length > 1 ? 'han' : 'ha'} traído un imán.`, tipo: 'familia', personas: mayores });
      }
      const sitio = VIAJES.find((v) => v.id === opcionId), paisId = sitio ? paisDeSitio(sitio) : protagonista(mundo).paisId;
      const transporte: Transporte = !sitio && van.length < 5 ? 'coche' : 'avion';
      vivirViaje(ctx, { paisId, transporte, alojamiento: azar.elegir(['superior', 'todoincluido', 'lujo']) }, van, 1, { ...(sitio && { sitio }), padres: mayores });
    },
  },
};
