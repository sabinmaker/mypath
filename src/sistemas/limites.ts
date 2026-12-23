/** Lo que se hace cuando las normas de un país no te dejan seguir, y cómo cambian esas normas con los años. */
import { APARTE, CAMBIAN, NORMAS, NORMAS_DE, type Aparte, type Norma } from '../datos/lugares/normas';
import { paisPorId } from '../datos/paises';
import { edadDe, protagonista } from '../motor/consultas';
import type { Contexto, Mundo, Sistema } from '../motor/tipos';
import { hacer, motivoNoHacer, type Requisitos } from './energia';
import { escuelaDe, paisDe } from './lugar';
import { teAfecta } from './normas';

declare module '../motor/tipos' {
  interface DatosSistemas {
    limites: {
      /** Solo las normas que han cambiado desde que empezó la partida. */
      cambios: Record<string, Partial<Record<Norma, { levantada: boolean; desde: number }>>>;
      /** Lo que haces por tu cuenta cuando no te dejan estudiar. */
      aparte: { que: Aparte; desde: number } | null;
      /** Cursos aprendidos así, que nadie ha reconocido todavía. */
      cursos: number;
    };
  }
  interface Eventos {
    /** Has terminado primaria y aquí no te dejan seguir. */
    'estudios.vetados': Record<string, never>;
    'limites.aparte': { que: Aparte | null };
    'limites.hablar': Record<string, never>;
    /** Tu familia se plantea irse contigo a otro país. */
    'familia.marcharse': Record<string, never>;
  }
}
const datos = (mundo: Mundo) => mundo.datos.limites;

/** Si ahora mismo no puedes estudiar por las normas de aquí. */
export const estudiosCerrados = (mundo: Mundo) => teAfecta(mundo, 'estudios');
export const cursosQueFaltan = (mundo: Mundo) => { const [, , basica, superior] = escuelaDe(mundo).cursos; return Math.max(0, Math.ceil(basica + superior - datos(mundo).cursos)); };
export function motivoNoAparte(mundo: Mundo, que: Aparte): string | null {
  const yo = protagonista(mundo);
  return yo.fallecimiento ? 'Esta vida ha terminado' : !estudiosCerrados(mundo) ? 'Aquí puedes estudiar con normalidad' : mundo.datos.estudios.curso || edadDe(mundo, yo) < 10 ? 'Antes tienes que terminar primaria'
    : mundo.datos.sucesos.pendiente ? 'Antes tienes que tomar la decisión pendiente' : datos(mundo).aparte?.que === que ? 'Ya lo estás haciendo' : que !== 'oficio' && !cursosQueFaltan(mundo) ? 'Ya has aprendido todo el instituto' : null;
}
const HABLAR: Requisitos = { clave: 'marcharse', energia: 5 };
export function motivoNoHablar(mundo: Mundo): string | null {
  const yo = protagonista(mundo);
  return yo.fallecimiento ? 'Esta vida ha terminado' : edadDe(mundo, yo) >= 18 ? 'Ya puedes decidirlo tú' : edadDe(mundo, yo) < 8 ? 'Todavía eres pequeña' : mundo.datos.sucesos.pendiente ? 'Antes tienes que tomar la decisión pendiente' : motivoNoHacer(mundo, HABLAR);
}

const EMPIEZAS: Record<Aparte, string> = {
  escondidas: 'Has empezado a ir a clase en casa de una maestra. Llegáis de una en una y con los libros debajo de la ropa.',
  internet: 'Has empezado a estudiar por internet, con los auriculares puestos y el volumen al mínimo.',
  oficio: 'Has empezado a aprender costura y artesanía en casa. Las primeras puntadas no iban rectas.',
};
function empezar(ctx: Contexto, que: Aparte) {
  datos(ctx.mundo).aparte = { que, desde: ctx.mundo.anio };
  ctx.emitir('diario.anotar', { texto: EMPIEZAS[que], importante: true });
}

/** Un año aprendiendo por tu cuenta. */
function aprender(ctx: Contexto) {
  const { mundo, azar } = ctx, d = datos(mundo), { que } = d.aparte!, f = APARTE[que], personaId = mundo.protagonistaId;
  if (azar.ocurre(f.riesgo)) {
    if (que === 'escondidas') {
      d.aparte = null;
      ctx.emitir('persona.efecto', { personaId, felicidad: -10 });
      return ctx.emitir('diario.anotar', { texto: 'Han descubierto la casa donde dabais clase y la han cerrado. Estáis todas bien. La maestra os ha dejado sus libros.', importante: true });
    }
    ctx.emitir('persona.efecto', { personaId, felicidad: -4 });
    return ctx.emitir('diario.anotar', { texto: 'Casi todo el año sin conexión. Has repasado lo que tenías guardado hasta sabértelo de memoria.' });
  }
  ctx.emitir('persona.efecto', { personaId, felicidad: 3 });
  if (que === 'oficio') return ctx.emitir('persona.aprende', { personaId, atributos: { disciplina: 0.6, creatividad: 0.6 }, habilidad: ['manualidades', 5], pista: 0.34 });
  ctx.emitir('persona.aprende', { personaId, atributos: { inteligencia: 0.9, disciplina: 0.7 }, habilidad: ['intelecto', 1.6 * f.cunde], pista: 0.34 });
  d.cursos = Math.round((d.cursos + f.cunde) * 100) / 100;
  if (cursosQueFaltan(mundo)) return;
  d.aparte = null;
  ctx.emitir('persona.efecto', { personaId, felicidad: 8 });
  ctx.emitir('diario.anotar', { texto: 'Has terminado por tu cuenta todo lo que se da en el instituto. Aquí ningún papel lo dice, pero lo sabes tú.', importante: true });
}

/** Donde sí puedes estudiar, un examen reconoce lo que aprendiste. */
function reconocer(ctx: Contexto) {
  const { mundo } = ctx, d = datos(mundo), e = mundo.datos.estudios, [, , basica, superior] = escuelaDe(mundo).cursos, hechos = Math.floor(d.cursos + 0.25);
  if (d.aparte && d.aparte.que !== 'oficio') d.aparte = null;
  d.cursos = 0;
  if (!hechos) return;
  const nota = 7, { anio } = mundo, lograr = (id: string) => { if (!e.logros.some((l) => l.id === id)) e.logros.push({ id, nota, anio }); };
  const todo = hechos >= basica + superior;
  if (hechos >= basica) lograr('eso'); else e.dejados.push({ id: 'eso', anio, notas: Array.from({ length: hechos }, () => nota), de: basica, paisId: protagonista(mundo).paisId });
  if (todo) { lograr('bach'); e.acceso = Math.max(e.acceso ?? 0, nota); }
  ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: 9 });
  ctx.emitir('diario.anotar', { texto: todo ? 'Te han examinado de lo que estudiaste por tu cuenta y te han dado el título del instituto. Ya puedes ir a la universidad.' : `Te han examinado de lo que estudiaste por tu cuenta y te han reconocido ${hechos === 1 ? 'un curso' : `${hechos} cursos`} del instituto.`, importante: true });
}

/** Las normas de cada país cambian muy de vez en cuando. Se cuenta si es donde vives o de donde eres. */
function cambiar(ctx: Contexto) {
  const { mundo, azar } = ctx, { cambios } = datos(mundo), yo = protagonista(mundo);
  for (const paisId of Object.keys(NORMAS_DE)) {
    const n = azar.elegir(NORMAS_DE[paisId]!), antes = cambios[paisId]?.[n], levantada = !antes?.levantada;
    if (antes && mundo.anio - antes.desde < CAMBIAN.tregua) continue;
    // Se sortea una norma por país, así que cuantas más tiene, más veces cambia alguna.
    if (!azar.ocurre((levantada ? CAMBIAN.levanta : CAMBIAN.vuelve) * NORMAS_DE[paisId]!.length)) continue;
    (cambios[paisId] ??= {})[n] = { levantada, desde: mundo.anio };
    const aqui = yo.paisId === paisId;
    if (!aqui && !mundo.datos.residencia.nacionalidades.includes(paisId)) continue;
    const [titulo, texto] = NORMAS[n][levantada ? 'levanta' : 'vuelve'], tuya = aqui && teToca(yo.sexo, n);
    ctx.emitir('noticia.publicar', { ambito: aqui ? 'nacional' : 'internacional', categoria: 'politica', nivel: 3, titulo, texto, donde: paisPorId(paisId).nombre, ...(tuya && { tuya: true as const }) });
    if (tuya) ctx.emitir('persona.efecto', { personaId: yo.id, felicidad: levantada ? 8 : -8 });
  }
}
const teToca = (sexo: string, n: Norma) => NORMAS[n].para === 'todos' || sexo === 'mujer';

export const limites: Sistema = {
  id: 'limites',
  propio: true,

  iniciar: ({ mundo }) => void (mundo.datos.limites = { cambios: {}, aparte: null, cursos: 0 }),

  anual(ctx) {
    const { mundo } = ctx, yo = protagonista(mundo);
    if (yo.fallecimiento) return;
    cambiar(ctx);
    const e = mundo.datos.trabajo.empleo;
    if (e && teAfecta(mundo, 'empleo') && e.desde < mundo.anio && datos(mundo).cambios[yo.paisId]?.empleo?.desde === mundo.anio) ctx.emitir('trabajo.deja', { despido: `${e.empresa} ha tenido que despedir a casi todas las mujeres por la nueva norma.` });
    if (!estudiosCerrados(mundo)) { if (datos(mundo).cursos || datos(mundo).aparte) reconocer(ctx); return; }
    if (datos(mundo).aparte) aprender(ctx);
  },

  escucha: {
    'residencia.cambia'(ctx) { if (!estudiosCerrados(ctx.mundo) && datos(ctx.mundo).cursos) reconocer(ctx); },

    'estudios.vetados'(ctx) {
      ctx.emitir('persona.efecto', { personaId: ctx.mundo.protagonistaId, felicidad: -8 });
      ctx.emitir('decision.plantear', {
        origen: 'limites', sucesoId: 'sin-instituto', espera: true, texto: `Has terminado primaria. En ${paisDe(ctx.mundo).nombre} las niñas no pueden ir al instituto, y la mochila se ha quedado colgada detrás de la puerta. ¿Qué haces?`,
        opciones: [
          { id: 'escondidas', texto: 'Ir a clase a escondidas, en casa de una maestra' }, { id: 'internet', texto: 'Estudiar por internet' }, { id: 'oficio', texto: 'Aprender un oficio en casa' },
          { id: 'marcharse', texto: 'Hablar con tu familia de iros a otro país' }, { id: 'esperar', texto: 'Ayudar en casa y esperar a que cambie' },
        ],
      });
    },
    'decision.respondida'(ctx, { origen, sucesoId, opcionId }) {
      if (origen !== 'limites' || sucesoId !== 'sin-instituto') return;
      if (opcionId === 'marcharse') return ctx.emitir('familia.marcharse', {});
      if (opcionId in APARTE) return empezar(ctx, opcionId as Aparte);
      ctx.emitir('diario.anotar', { texto: 'Has guardado los cuadernos de primaria en una caja. No has dejado que nadie los tire.' });
    },
    'limites.aparte'(ctx, { que }) {
      if (!que) { datos(ctx.mundo).aparte = null; return; }
      const motivo = motivoNoAparte(ctx.mundo, que);
      if (motivo) throw new Error(motivo);
      empezar(ctx, que);
    },
    'limites.hablar'(ctx) {
      const motivo = motivoNoHablar(ctx.mundo);
      if (motivo) throw new Error(motivo);
      hacer(ctx, HABLAR);
      ctx.emitir('familia.marcharse', {});
    },
  },
};
