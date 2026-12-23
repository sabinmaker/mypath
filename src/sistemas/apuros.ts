/** Cuando en casa no llega el dinero y hay que decidir si seguir en la escuela. Les pasa también a tus compañeros. */
import { edadDe, protagonista } from '../motor/consultas';
import type { Contexto, Mundo, Sistema } from '../motor/tipos';

import { mediaCurso, type TipoCentro } from './estudios';
import { paisDe, renta } from './lugar';
import { limitar } from './salud';
import { conPapel, dejarDeCoincidir } from './vinculos';

declare module '../motor/tipos' {
  interface DatosSistemas {
    apuros: {
      /** Has dejado la escuela antes de tiempo. `vuelve` es el año en que pensabas volver. */
      fuera: { desde: number; tipo: TipoCentro; notas: number[]; repetidos: number; vuelve?: number } | null;
      /** Hasta cuándo estudias y trabajas a la vez. */
      ratos: number | null;
      /** Hasta cuándo no vuelve a surgir. */
      tregua: number;
      /** Otras personas que han dejado la escuela, y desde cuándo. */
      otros: Record<string, number>;
    };
  }
  interface Eventos {
    /** Volver a clase después de haberla dejado. */
    'apuros.volver': Record<string, never>;
  }
}
const datos = (mundo: Mundo) => mundo.datos.apuros;
/** De 0 a 1, lo a menudo que falta dinero para estudiar en un país. */
const falta = (mundo: Mundo) => limitar((0.6 - paisDe(mundo).sueldos) / 0.5, 0, 1);
const escolar = (mundo: Mundo) => { const c = mundo.datos.estudios.curso; return c && !c.adulto && ['primaria', 'eso', 'bach'].includes(c.etapa) ? c : null; };

/** Probabilidad de que este año haya que decidirlo. */
export function probabilidadApuro(mundo: Mundo): number {
  const c = escolar(mundo), edad = edadDe(mundo, protagonista(mundo)), f = falta(mundo), { holgura } = mundo.datos.cuna;
  if (!c || !f || edad < 9 || edad > 17 || (holgura !== 'apurada' && holgura !== 'justa')) return 0;
  const alPasar = c.etapa === 'eso' && c.anio === 1;
  return (alPasar ? 0.25 + 0.2 * f : 0.05 + 0.08 * f) * (holgura === 'justa' ? 0.3 : 1);
}
export function motivoNoVolver(mundo: Mundo): string | null {
  const yo = protagonista(mundo);
  return yo.fallecimiento ? 'Esta vida ha terminado' : !datos(mundo).fuera ? 'No has dejado la escuela' : edadDe(mundo, yo) >= 18 ? 'Ya puedes ir a las clases para personas adultas' : mundo.datos.sucesos.pendiente ? 'Antes tienes que tomar la decisión pendiente' : mundo.anio <= datos(mundo).fuera!.desde ? 'Podrás el curso que viene' : null;
}

function salir(ctx: Contexto, vuelve?: number) {
  const { mundo } = ctx, c = escolar(mundo);
  if (!c) return;
  datos(mundo).fuera = { desde: mundo.anio, tipo: c.centro.tipo, notas: [...c.notas], repetidos: c.repetidos ?? 0, ...(vuelve && { vuelve }) };
  ctx.emitir('estudios.deja', { texto: vuelve ? 'Has parado un año para ayudar en casa. Los libros se quedan en la estantería, a la vista.' : 'Has dejado la escuela para ayudar en casa. El último día has devuelto los libros forrados.' });
  ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: -6 });
}
function volver(ctx: Contexto) {
  const { mundo } = ctx, d = datos(mundo), f = d.fuera!;
  d.fuera = null;
  d.tregua = mundo.anio + 3;
  ctx.emitir('estudios.reanuda', { tipo: f.tipo, notas: f.notas, repetidos: f.repetidos + mundo.anio - f.desde });
  ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: 6 });
}

function plantear(ctx: Contexto) {
  const c = escolar(ctx.mundo)!;
  ctx.emitir('decision.plantear', {
    origen: 'apuros', sucesoId: 'escuela', espera: true,
    texto: c.etapa === 'eso' && c.anio === 1 ? 'Has terminado primaria, pero en casa no llega para los libros y el uniforme, y hacen falta manos. ¿Qué haces?' : 'En casa no llega el dinero. Nadie te lo ha pedido, pero este curso cuesta más de lo que hay. ¿Qué haces?',
    opciones: [
      { id: 'ayuda', texto: 'Pedir una beca o ayuda a un familiar' }, { id: 'ratos', texto: 'Estudiar y trabajar a ratos', detalle: 'Más cansancio y peores notas' },
      { id: 'parar', texto: 'Parar un año y volver', detalle: 'Pierdes un curso, y no todo el mundo vuelve' }, { id: 'dejar', texto: 'Dejar los estudios y ayudar en casa', detalle: 'Entra algo de dinero. Podrás retomarlos más adelante' },
    ],
  });
}
const aRatos = (ctx: Contexto, antes = '') => {
  const { mundo } = ctx;
  datos(mundo).ratos = mundo.anio + 2;
  ctx.emitir('energia.cambia', { puntos: -15 });
  ctx.emitir('diario.anotar', { texto: `${antes}Estudias por la mañana y trabajas por la tarde. Haces los deberes de noche, con un ojo cerrado.`, importante: true });
};

function companeros(ctx: Contexto) {
  const { mundo, azar } = ctx, f = falta(mundo), edad = edadDe(mundo, protagonista(mundo));
  if (!f || edad < 10 || edad > 16 || !escolar(mundo) || !azar.ocurre(0.12 + 0.3 * f)) return;
  const clase = conPapel(mundo, 'clase');
  if (!clase.length) return;
  const id = azar.elegir(clase);
  datos(mundo).otros[id] = mundo.anio;
  ctx.emitir('diario.anotar', { texto: `{persona} ha dejado la escuela: en su casa hacía falta dinero. Su silla sigue vacía.`, personas: [id], tipo: 'amistad' });
  dejarDeCoincidir(ctx, id);
}

export const apuros: Sistema = {
  id: 'apuros',
  propio: true,
  iniciar: ({ mundo }) => void (mundo.datos.apuros = { fuera: null, ratos: null, tregua: 0, otros: {} }),
  olvida({ mundo }, id) { delete datos(mundo).otros[id]; },
  continua({ mundo }) { mundo.datos.apuros = { ...datos(mundo), fuera: null, ratos: null, tregua: 0 }; delete datos(mundo).otros[mundo.protagonistaId]; },

  anual(ctx) {
    const { mundo, azar } = ctx, d = datos(mundo), yo = protagonista(mundo);
    if (yo.fallecimiento) return;
    companeros(ctx);
    if (d.ratos !== null) {
      if (!escolar(mundo) || mundo.anio >= d.ratos) d.ratos = null;
      else { ctx.emitir('estudios.refuerza', { puntos: -0.7 }); ctx.emitir('energia.cambia', { puntos: -12 }); ctx.emitir('persona.aprende', { personaId: yo.id, atributos: { disciplina: 0.8 } }); }
    }
    if (d.fuera) {
      if (edadDe(mundo, yo) >= 18 || mundo.datos.estudios.curso) { d.fuera = null; return; }
      ctx.emitir('dinero.mueve', { concepto: 'Lo que ganas ayudando en casa', importe: renta(mundo, 350) });
      ctx.emitir('persona.aprende', { personaId: yo.id, atributos: { disciplina: 0.7 } });
      if (d.fuera.vuelve !== mundo.anio) return;
      if (!azar.ocurre(0.3)) return volver(ctx);
      delete d.fuera.vuelve;
      return ctx.emitir('diario.anotar', { texto: 'Tocaba volver a clase y no has vuelto. En casa todavía hacías falta.', importante: true });
    }
    if (mundo.anio >= d.tregua && d.ratos === null && azar.ocurre(probabilidadApuro(mundo))) { d.tregua = mundo.anio + 3; plantear(ctx); }
  },

  escucha: {
    'apuros.volver'(ctx) {
      const motivo = motivoNoVolver(ctx.mundo);
      if (motivo) throw new Error(motivo);
      volver(ctx);
    },
    /** En otro sitio se empieza de nuevo: los menores van a clase. */
    'residencia.cambia'({ mundo }, { antes }) { if (datos(mundo).fuera && protagonista(mundo).paisId !== antes.paisId) datos(mundo).fuera = null; },
    'decision.respondida'(ctx, { origen, opcionId }) {
      if (origen !== 'apuros') return;
      const { mundo, azar } = ctx, c = escolar(mundo);
      if (!c) return;
      if (opcionId === 'dejar') return salir(ctx);
      if (opcionId === 'parar') return salir(ctx, mundo.anio + 1);
      if (opcionId === 'ratos') return aRatos(ctx);
      if (!azar.ocurre(limitar(0.45 + ((mediaCurso(c.notas) ?? 6) - 6) * 0.1 - falta(mundo) * 0.1, 0.2, 0.8))) return aRatos(ctx, 'No ha salido ninguna ayuda. ');
      datos(mundo).tregua = mundo.anio + 5;
      ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: 7 });
      ctx.emitir('diario.anotar', { texto: azar.elegir(['Te han dado una beca para seguir estudiando. En casa la han leído en voz alta dos veces.', 'Una tía tuya va a pagarte los libros. Solo pide que le enseñes las notas.']), importante: true });
    },
  },
};
