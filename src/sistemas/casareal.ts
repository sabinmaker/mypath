/** Vivir de la corona: la agenda del año, lo que hace quien reina, el palacio y repartir el trabajo entre la familia. */
import { ACTOS, AGENDA, CASA, LANCES_REINAR, OBRAS, PREPARAR, REINAR, type Nivel, type Oficio } from '../datos/agenda';
import { edadDe, persona, protagonista } from '../motor/consultas';
import type { Contexto, Mundo, Sistema } from '../motor/tipos';
import { azarDe } from './aparte';
import { estaPreso } from './ausencia';
import { caracterDe } from './caracter';
import { deSangre, esReal, lugarEnLinea, reinas } from './corona';
import { hacer, motivoNoHacer, vecesHecho, type Requisitos } from './energia';
import { plantearLance } from './lances';
import { redondo, renta } from './lugar';
import { hijosDe } from './parentesco';
import { limitar } from './salud';
import { conSuerte } from './suerte';
import { vinculoCon } from './vinculos';

declare module '../motor/tipos' {
  interface DatosSistemas {
    casareal?: {
      /** Cómo está el palacio, de 0 a 100. */
      estado: number;
      vida: Nivel; personal: Nivel;
      /** Lo preparado que está cada hijo para lo que le espera. */
      preparado: Record<string, number>;
      /** Lo que ya ha hecho otra persona de la familia este año. */
      encargos: { anio: number; lista: { acto: string; quien: string; bien: boolean }[] };
    };
  }
  interface Eventos {
    /** Sube o baja lo que te quieren. */
    'realeza.quiere': { puntos: number };
    'casareal.reinar': { que: Oficio };
    'casareal.ajusta': { que: 'vida' | 'personal'; nivel: Nivel };
    'casareal.palacio': { que: 'arreglar' | 'abrir' };
    'casareal.prepara': { personaId: string };
    'casareal.encarga': { personaId: string; acto: string };
  }
}
const NUEVA = (): NonNullable<Mundo['datos']['casareal']> => ({ estado: 72, vida: 'normal', personal: 'normal', preparado: {}, encargos: { anio: 0, lista: [] } });
/** La Casa como está; sin tocar nada, la de siempre. */
export const casaReal = (mundo: Mundo) => mundo.datos.casareal ?? NUEVA();
const datos = (mundo: Mundo) => (mundo.datos.casareal ??= NUEVA());
export const encargosDe = (mundo: Mundo) => { const e = casaReal(mundo).encargos; return e.anio === mundo.anio ? e.lista : []; };

/** Las propuestas de este año, siempre las mismas hasta que pasa. */
export function agendaDe(mundo: Mundo): string[] {
  const edad = edadDe(mundo, protagonista(mundo)), azar = azarDe(mundo, 'agenda'), quedan = Object.keys(ACTOS).filter((id) => edad >= (ACTOS[id]!.edad ?? 12)), lista: string[] = [];
  while (lista.length < AGENDA.propuestas && quedan.length) lista.push(quedan.splice(azar.entero(0, quedan.length - 1), 1)[0]!);
  return lista;
}
export const actosHechos = (mundo: Mundo) => Object.keys(ACTOS).filter((id) => vecesHecho(mundo, `realeza:${id}`) > 0);
export const momentosLibres = (mundo: Mundo) => Math.max(0, AGENDA.momentos - actosHechos(mundo).length);

const general = (mundo: Mundo): string | null => (!esReal(mundo) ? 'No eres de la familia real' : mundo.datos.realeza.casa!.paisId !== protagonista(mundo).paisId ? 'Tienes que vivir en el país de la familia' : null);
export const reqReinar = (que: Oficio): Requisitos => ({ clave: `corona:${que}`, energia: REINAR[que].energia, porAnio: 1 });
export const motivoNoReinar = (mundo: Mundo, que: Oficio) => (!reinas(mundo) ? 'Solo quien lleva la corona' : general(mundo) ?? motivoNoHacer(mundo, reqReinar(que)));
export const motivoNoAjustar = (mundo: Mundo) => general(mundo) ?? (edadDe(mundo, protagonista(mundo)) < 18 ? 'Podrás a los 18 años' : protagonista(mundo).fallecimiento ? 'Esta vida ha terminado' : null);
const reqPalacio = (mundo: Mundo, que: 'arreglar' | 'abrir'): Requisitos => ({ clave: `palacio:${que}`, energia: 6, porAnio: 1, edad: [18, 100], ...(que === 'arreglar' && { coste: costeObra(mundo) }) });
export const costeObra = (mundo: Mundo) => redondo(renta(mundo, OBRAS.coste));
export const motivoNoPalacio = (mundo: Mundo, que: 'arreglar' | 'abrir') => general(mundo) ?? (que === 'arreglar' && casaReal(mundo).estado >= 95 ? 'Está impecable' : que === 'abrir' && casaReal(mundo).estado < 25 ? 'Antes hay que arreglarlo' : motivoNoHacer(mundo, reqPalacio(mundo, que)));

/** Tus hijos que podrían heredar, por orden. */
export const herederos = (mundo: Mundo): string[] => hijosDe(mundo, mundo.protagonistaId).filter((p) => !p.fallecimiento && deSangre(mundo, p.id) && lugarEnLinea(mundo, p.id) >= 0).map((p) => p.id).sort((a, b) => lugarEnLinea(mundo, a) - lugarEnLinea(mundo, b));
const reqPreparar = (id: string): Requisitos => ({ clave: `preparar:${id}`, energia: 0, porAnio: 1 });
export const motivoNoPreparar = (mundo: Mundo, id: string) => general(mundo) ?? (!herederos(mundo).includes(id) ? 'No puede heredar' : edadDe(mundo, persona(mundo, id)) < 6 ? 'Todavía es muy pronto' : (casaReal(mundo).preparado[id] ?? 0) >= 100 ? 'Ya sabe todo lo que podías enseñarle' : motivoNoHacer(mundo, reqPreparar(id)));
/** A quién le puedes pasar un acto: gente de la Casa que conoces. */
export const paraEncargar = (mundo: Mundo): string[] => Object.values(mundo.personas).filter((p) => p.id !== mundo.protagonistaId && !p.fallecimiento && vinculoCon(mundo, p.id) && esReal(mundo, p.id) && lugarEnLinea(mundo, p.id) !== 0 && edadDe(mundo, p) >= 16 && edadDe(mundo, p) < 88 && p.paisId === mundo.datos.realeza.casa!.paisId && !estaPreso(mundo, p.id)).map((p) => p.id);
export function motivoNoEncargar(mundo: Mundo, id: string | null, acto: string): string | null {
  const ya = encargosDe(mundo), yo = protagonista(mundo);
  return general(mundo) ?? (yo.fallecimiento ? 'Esta vida ha terminado' : edadDe(mundo, yo) < 18 ? 'Podrás a los 18 años' : ya.length >= AGENDA.encargos ? 'Este año ya has repartido dos actos' : !agendaDe(mundo).includes(acto) || actosHechos(mundo).includes(acto) || ya.some((x) => x.acto === acto) ? 'Ese acto ya está hecho' : mundo.datos.sucesos.pendiente ? 'Antes tienes que tomar la decisión pendiente' : !paraEncargar(mundo).length ? 'No tienes a quién pedírselo' : id && (!paraEncargar(mundo).includes(id) || ya.some((x) => x.quien === id)) ? 'Este año no puede hacer más' : null);
}

const quiere = (ctx: Contexto, puntos: number) => { if (puntos) ctx.emitir('realeza.quiere', { puntos }); };
export const casareal: Sistema = {
  id: 'casareal',
  olvida({ mundo }, id) { if (mundo.datos.casareal) delete mundo.datos.casareal.preparado[id]; },
  /** Quien llega preparado empieza con más cariño. */
  continua({ mundo }) {
    const d = mundo.datos.casareal, r = mundo.datos.realeza;
    if (!d) return;
    if (r.casa) r.popularidad = Math.round(limitar(r.popularidad + (d.preparado[mundo.protagonistaId] ?? 0) / 6));
    Object.assign(d, { preparado: {}, encargos: { anio: 0, lista: [] } });
  },
  anual(ctx) {
    const { mundo } = ctx, d = mundo.datos.casareal, yo = protagonista(mundo);
    if (!d || yo.fallecimiento || general(mundo) || edadDe(mundo, yo) < 18) return;
    const pesa = reinas(mundo) ? 1 : 0.5, antes = d.estado;
    d.estado = Math.round(limitar(d.estado + CASA.personal.estado[d.personal]));
    quiere(ctx, (CASA.vida.popular[d.vida] + CASA.personal.popular[d.personal] - (d.estado < 30 ? 2 : 0)) * pesa);
    const felicidad = CASA.vida.felicidad[d.vida] - (d.estado < 30 ? 1 : 0);
    if (felicidad) ctx.emitir('persona.efecto', { personaId: yo.id, felicidad });
    if (antes >= 30 && d.estado < 30) ctx.emitir('diario.anotar', { texto: 'En el salón grande de palacio hay cinco cubos para las goteras. Uno es una sopera del siglo pasado.' });
  },
  escucha: {
    'casareal.reinar'(ctx, { que }) {
      const { mundo } = ctx, motivo = motivoNoReinar(mundo, que), { vistas } = mundo.datos.realeza;
      if (motivo) throw new Error(motivo);
      hacer(ctx, reqReinar(que));
      // La que hace más tiempo que no sale.
      const l = [...LANCES_REINAR[que]].sort((a, b) => (vistas[a.id] ?? 0) - (vistas[b.id] ?? 0))[0]!;
      vistas[l.id] = mundo.anio;
      plantearLance(ctx, 'realeza', l);
    },
    'casareal.ajusta'(ctx, { que, nivel }) {
      const motivo = motivoNoAjustar(ctx.mundo);
      if (motivo) throw new Error(motivo);
      datos(ctx.mundo)[que] = nivel;
    },
    'casareal.palacio'(ctx, { que }) {
      const { mundo } = ctx, motivo = motivoNoPalacio(mundo, que), d = datos(mundo);
      if (motivo) throw new Error(motivo);
      hacer(ctx, reqPalacio(mundo, que));
      if (que === 'arreglar') {
        ctx.emitir('dinero.mueve', { concepto: 'Arreglos de palacio', importe: -costeObra(mundo) });
        d.estado = limitar(d.estado + OBRAS.sube);
        quiere(ctx, mundo.datos.realeza.popularidad < 45 ? -3 : 0);
        return ctx.emitir('diario.anotar', { texto: `Has arreglado parte del palacio de tu bolsillo. Ya no silban las ventanas.${mundo.datos.realeza.popularidad < 45 ? ' Fuera se han fijado solo en lo que ha costado.' : ''}` });
      }
      d.estado = limitar(d.estado + OBRAS.domingos.estado);
      quiere(ctx, OBRAS.domingos.popular);
      ctx.emitir('diario.anotar', { texto: 'El palacio ha abierto los domingos. Han encontrado un paraguas perdido desde hace cuarenta años y una puerta que nadie sabía adónde daba.' });
    },
    'casareal.prepara'(ctx, { personaId }) {
      const { mundo, azar } = ctx, motivo = motivoNoPreparar(mundo, personaId), d = datos(mundo);
      if (motivo) throw new Error(motivo);
      hacer(ctx, reqPreparar(personaId));
      d.preparado[personaId] = Math.round(limitar((d.preparado[personaId] ?? 0) + 10 + caracterDe(mundo, personaId).atributos.disciplina / 10));
      ctx.emitir('vinculo.cambia', { personaId, cercania: 3 });
      ctx.emitir('diario.anotar', { texto: azar.elegir(PREPARAR), personas: [personaId], tipo: 'familia' });
    },
    'casareal.encarga'(ctx, { personaId, acto }) {
      const { mundo, azar } = ctx, motivo = motivoNoEncargar(mundo, personaId, acto), d = datos(mundo), f = ACTOS[acto]!, p = persona(mundo, personaId);
      if (motivo) throw new Error(motivo);
      const [atributo, dificultad] = f.prueba, bien = azar.ocurre(conSuerte(mundo, limitar(0.6 + (caracterDe(mundo, personaId).atributos[atributo] - dificultad) / 100, 0.15, 0.92)));
      if (d.encargos.anio !== mundo.anio) d.encargos = { anio: mundo.anio, lista: [] };
      d.encargos.lista.push({ acto, quien: personaId, bien });
      quiere(ctx, bien ? Math.max(1, f.bien[0] / 2) : Math.min(-1, f.mal[0] / 2));
      ctx.emitir('vinculo.cambia', { personaId, cercania: bien ? 3 : 1 });
      ctx.emitir('diario.anotar', { texto: `${p.nombre} ha ido en tu lugar: ${f.nombre[0]!.toLowerCase()}${f.nombre.slice(1)}. ${bien ? 'Lo ha hecho muy bien, y te ha mandado una foto con el pulgar hacia arriba.' : 'No ha salido como esperabais. Te lo ha contado por teléfono, muy deprisa.'}`, personas: [personaId], tipo: 'familia' });
    },
  },
};
