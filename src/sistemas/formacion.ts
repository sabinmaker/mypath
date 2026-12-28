import { estudiosCerrados } from './limites';
import { SIN_ESTUDIOS } from './normas';
import { ACCIONES_ESTUDIO, accionEstudioPorId, COMPETICION, COMPETICIONES, type PuestoAcademico, CURSO_IDIOMA, CURSOS_CORTOS, cursoCortoPorId, especialidadDe, TOPE_REFUERZO, type AccionEstudio, type CursoCorto } from '../datos/formacion';
import type { Oficio } from '../datos/oficios';
import { tituloPorId } from '../datos/titulos';
import { edadDe, protagonista } from '../motor/consultas';
import type { Mundo, Sistema } from '../motor/tipos';
import { caracterDe, facilidadPara } from './caracter';
import { motivoFamilia } from './cuna';
import { costeEnergia, hacer, motivoNoHacer, type Requisitos } from './energia';
import { mediaCurso } from './estudios';
import { aqui, paisDe } from './lugar';
import { dominio } from './residencia';
import { limitar } from './salud';
import { conSuerte } from './suerte';
import { conPapel, vinculoCon } from './vinculos';

declare module '../motor/tipos' {
  interface DatosSistemas {
    /** Cursos cortos terminados, con su año. */
    formacion: { certificados: Record<string, number>; /** La última competición académica a la que has ido. */ competicion?: { anio: number; nombre: string; puesto: PuestoAcademico; texto: string } };
  }
  interface Eventos {
    'formacion.accion': { id: string };
    'formacion.curso': { id: string };
    'formacion.idioma': { idioma: string };
    /** Avanza un idioma; lo guarda la residencia. */
    'idioma.aprende': { idioma: string; puntos: number };
  }
}

const reqAccion = (a: AccionEstudio, mundo: Mundo): Requisitos => ({ clave: `estudio:${a.id}`, energia: a.energia, edad: a.edad, porAnio: a.porAnio, ...(a.coste && !esMenor(mundo) && { coste: aqui(mundo, a.coste) }) });
const esMenor = (mundo: Mundo) => edadDe(mundo, protagonista(mundo)) < 18;

export function motivoNoAccion(mundo: Mundo, id: string): string | null {
  const a = accionEstudioPorId(id), { curso: c, refuerzo } = mundo.datos.estudios;
  if (!c || c.etapa === 'infantil') return 'No estás estudiando';
  if (c.recupera !== undefined) return 'Antes tienes que tomar la decisión pendiente';
  if (a.solo === 'escolar' && (c.adulto || c.etapa === 'titulo' || c.etapa === 'oposicion')) return 'Solo en el colegio y el instituto';
  if (c.etapa === 'oposicion' && (a.id === 'competicion' || a.con)) return 'No va con lo que preparas';
  if (a.con && !conPapel(mundo, a.con).length) return a.con === 'clase' ? 'No hay nadie en tu clase' : 'Ahora no tienes a nadie que te dé clase';
  if (a.media && (mediaCurso(c.notas) ?? 0) < a.media) return `Piden una media de ${a.media}`;
  if (a.puntos >= 0.1 && refuerzo >= TOPE_REFUERZO) return 'Este curso ya no puedes prepararte más';
  return (a.coste ? motivoFamilia(mundo, a.coste) : null) ?? motivoNoHacer(mundo, reqAccion(a, mundo));
}
/** Las que tienen sentido ahora, con lo que cuestan. */
export const accionesEstudio = (mundo: Mundo) => ACCIONES_ESTUDIO.map((a) => ({ ...a, coste: esMenor(mundo) ? 0 : aqui(mundo, a.coste), motivo: motivoNoAccion(mundo, a.id), energia: costeEnergia(mundo, a) }))
  .filter((a) => !/^(Solo en|No va con|A partir de|Tu cuerpo)/.test(a.motivo ?? ''));

const EDAD_CURSOS = 14;
const reqCurso = (mundo: Mundo, c: CursoCorto): Requisitos => ({ clave: `curso:${c.id}`, energia: c.energia, edad: [EDAD_CURSOS, 120], ...(!esMenor(mundo) && { coste: aqui(mundo, c.coste) }) });
export const motivoNoCurso = (mundo: Mundo, id: string): string | null => {
  const c = cursoCortoPorId(id);
  return mundo.datos.formacion.certificados[id] ? 'Ya tienes el certificado' : estudiosCerrados(mundo) ? SIN_ESTUDIOS : motivoFamilia(mundo, c.coste) ?? motivoNoHacer(mundo, reqCurso(mundo, c));
};
export const cursosCortos = (mundo: Mundo) => CURSOS_CORTOS.map((c) => ({ ...c, coste: esMenor(mundo) ? 0 : aqui(mundo, c.coste), motivo: motivoNoCurso(mundo, c.id) }));

const reqIdioma = (mundo: Mundo): Requisitos => ({ clave: 'curso:idioma', energia: CURSO_IDIOMA.energia, edad: [6, 120], porAnio: 2, ...(!esMenor(mundo) && { coste: aqui(mundo, CURSO_IDIOMA.coste) }) });
export const motivoNoIdioma = (mundo: Mundo, idioma: string): string | null => (dominio(mundo, idioma) >= 98 ? 'Ya lo hablas perfectamente' : motivoFamilia(mundo, CURSO_IDIOMA.coste) ?? motivoNoHacer(mundo, reqIdioma(mundo)));
export const costeIdioma = (mundo: Mundo) => (esMenor(mundo) ? 0 : aqui(mundo, CURSO_IDIOMA.coste));

/** Lo que cuenta tu formación al buscar un trabajo: la nota, la especialidad y los cursos. Nunca lo garantiza. */
export function valorFormacion(mundo: Mundo, o: Oficio): number {
  const { logros } = mundo.datos.estudios, { certificados } = mundo.datos.formacion;
  const suyo = logros.filter((l) => o.titulos?.includes(l.id)).at(-1);
  const rama = suyo?.especialidad && especialidadDe(tituloPorId(suyo.id).campo, suyo.especialidad);
  return (suyo ? limitar((suyo.nota - 6.5) * 0.025, -0.03, 0.08) + Math.min(0.04, (suyo.honores ?? 0) * 0.015) : 0)
    + (rama && rama.sectores.includes(o.sector) ? 0.05 : 0)
    + Math.min(0.08, Object.keys(certificados).filter((id) => cursoCortoPorId(id).sectores.includes(o.sector)).length * 0.03);
}

export const formacion: Sistema = {
  id: 'formacion',
  propio: true,

  iniciar: ({ mundo }) => void (mundo.datos.formacion = { certificados: {} }),

  escucha: {
    'formacion.accion'(ctx, { id }) {
      const { mundo, azar } = ctx, motivo = motivoNoAccion(mundo, id), a = accionEstudioPorId(id), yo = mundo.protagonistaId;
      if (motivo) throw new Error(motivo);
      const rinde = hacer(ctx, reqAccion(a, mundo)), menor = esMenor(mundo);
      if (a.coste && !menor) ctx.emitir('dinero.mueve', { concepto: a.nombre, importe: -aqui(mundo, a.coste) });
      ctx.emitir('estudios.refuerza', { puntos: a.puntos * rinde });
      if (a.estres) ctx.emitir('estres.cambia', { puntos: a.estres });
      if (a.animo) ctx.emitir('persona.efecto', { personaId: yo, felicidad: a.animo * rinde });
      const atributos = a.atributos && Object.fromEntries(Object.entries(a.atributos).map(([k, n]) => [k, n * rinde]));
      ctx.emitir('persona.aprende', { personaId: yo, ...(atributos && { atributos }), habilidad: ['intelecto', 0.8 * rinde] });
      let con: string | undefined;
      if (a.con) {
        // Con quien mejor te llevas es con quien acabas estudiando.
        con = conPapel(mundo, a.con).sort((x, y) => vinculoCon(mundo, y)!.cercania - vinculoCon(mundo, x)!.cercania)[a.con === 'clase' ? azar.entero(0, Math.min(2, conPapel(mundo, 'clase').length - 1)) : 0]!;
        ctx.emitir('vinculo.cambia', { personaId: con, cercania: a.con === 'profesor' ? 6 : 5, suceso: true });
      }
      if (a.id === 'competicion') {
        const c = caracterDe(mundo, yo), opciones = conSuerte(mundo, limitar(0.12 + (c.atributos.inteligencia - 55) / 130 + (facilidadPara(c, 'intelecto') - 50) / 160, 0.04, 0.7)), gana = azar.ocurre(opciones);
        // Quien no gana llega más o menos lejos según lo que sabe y el día que tenga.
        const lejos = azar.decimal() * 0.9 + opciones * 0.35, puesto: PuestoAcademico = gana ? 'oro' : lejos > 0.84 ? 'plata' : lejos > 0.66 ? 'bronce' : lejos > 0.48 ? 'semifinal' : lejos > 0.26 ? 'segunda' : 'primera';
        const nombre = azar.elegir(COMPETICIONES), { textos, felicidad, puesto: hasta } = COMPETICION[puesto], frase = azar.elegir(textos), texto = `${nombre}, ${hasta.toLowerCase()}. ${frase}`;
        mundo.datos.formacion.competicion = { anio: mundo.anio, nombre, puesto, texto: frase };
        if (felicidad) ctx.emitir('persona.efecto', { personaId: yo, felicidad });
        if (gana) ctx.emitir('estudios.premia', { texto, honor: true });
        else ctx.emitir('diario.anotar', { texto, menor: puesto !== 'plata' && puesto !== 'bronce' });
      } else ctx.emitir('diario.anotar', { texto: azar.elegir(a.textos), menor: true, ...(con && { personas: [con] }) });
      ctx.emitir('actividad.hecha', { clave: `estudio:${id}`, momentos: ['estudio'], ...(con && { personaId: con }) });
    },

    'formacion.curso'(ctx, { id }) {
      const { mundo, azar } = ctx, motivo = motivoNoCurso(mundo, id), c = cursoCortoPorId(id);
      if (motivo) throw new Error(motivo);
      hacer(ctx, reqCurso(mundo, c));
      if (!esMenor(mundo)) ctx.emitir('dinero.mueve', { concepto: `Curso: ${c.nombre}`, importe: -aqui(mundo, c.coste) });
      mundo.datos.formacion.certificados[id] = mundo.anio;
      ctx.emitir('persona.aprende', { personaId: mundo.protagonistaId, ...(c.atributos && { atributos: c.atributos }), ...(c.habilidad && { habilidad: c.habilidad }) });
      ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: 2 });
      const edad = edadDe(mundo, protagonista(mundo));
      ctx.emitir('diario.anotar', { texto: `Has terminado el curso «${c.nombre}». ${edad >= 50 && azar.ocurre(0.5) ? 'Eras quien más preguntaba, y quien más ha aprendido.' : azar.elegir(['El certificado ya está en el cajón de los papeles importantes.', 'Has aprendido más de lo que esperabas y has comido más galletas de las debidas.', 'Has salido con un diploma y tres contactos nuevos en el teléfono.'])}` });
      ctx.emitir('actividad.hecha', { clave: `curso:${id}`, momentos: ['estudio'] });
    },

    'formacion.idioma'(ctx, { idioma }) {
      const { mundo } = ctx, motivo = motivoNoIdioma(mundo, idioma);
      if (motivo) throw new Error(motivo);
      const rinde = hacer(ctx, reqIdioma(mundo));
      if (!esMenor(mundo)) ctx.emitir('dinero.mueve', { concepto: 'Curso de idiomas', importe: -aqui(mundo, CURSO_IDIOMA.coste) });
      ctx.emitir('idioma.aprende', { idioma, puntos: CURSO_IDIOMA.puntos * rinde });
      ctx.emitir('diario.anotar', { texto: `Has hecho un curso de ${idioma}. ${idioma === paisDe(mundo).idioma ? 'Hoy has pedido la compra sin señalar nada con el dedo.' : 'Ya puedes pedir un café; entender la respuesta es otra cosa.'}`, menor: true });
      ctx.emitir('actividad.hecha', { clave: 'curso:idioma', momentos: ['estudio'] });
    },
  },
};
