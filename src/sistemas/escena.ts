/** Decidir vivir del arte o del espectáculo, y lo que entra cada año solo por dedicarse a ello. */
import { ORDEN_VOCACIONES, VOCACIONES, type Vocacion } from '../datos/escena';
import type { Arte } from '../datos/obras';
import { edadDe, protagonista } from '../motor/consultas';
import type { Mundo, Sistema } from '../motor/tipos';
import { motivoAusente } from './ausencia';
import { renta } from './lugar';
import { famaDe } from './popularidad';
import { escenaInicial, motivoNoDedicar, nivelArte, seDedica, vocaciones } from './vocacion';

/** Encargos pequeños: ensayos pagados, artículos, talleres. La música, la moda y los cuadros tienen sus propias cuentas. */
const SUELTO: Partial<Record<Vocacion, number>> = { actor: 9000, escritor: 8500, comico: 9500, bailarin: 10_500, cineasta: 9500 };
export const ingresosSueltos = (mundo: Mundo, a: Vocacion) => (SUELTO[a] && seDedica(mundo, a) ? Math.round((renta(mundo, SUELTO[a]!) * (0.35 + (nivelArte(mundo, a as Arte) / 100) ** 1.5 * 1.7) * (1 + famaDe(mundo) / 90) * (mundo.datos.trabajo.empleo?.jornada === 'completa' ? 0.4 : 1)) / 50) * 50 : 0);
/** Cuándo se pregunta: al llegar a emergente. */
const DESPUNTA = 48;
const despunta = (mundo: Mundo, a: Vocacion) => (a === 'artista' ? mundo.datos.escena.pintor.escalon >= 1 : a !== 'modelo' && a !== 'cineasta' && nivelArte(mundo, a) >= Math.max(DESPUNTA, VOCACIONES[a].pide));
const PREGUNTA: Partial<Record<Vocacion, string>> = {
  artista: 'Tus cuadros ya los busca gente que no te conoce. ¿Quieres dedicarte a esto?', musico: 'Tocas ya mejor que muchos que viven de ello. ¿Quieres dedicarte a la música?', actor: 'En el grupo de teatro te dicen que deberías probar en serio. ¿Quieres dedicarte a actuar?',
  escritor: 'Lo que escribes pasa de mano en mano. ¿Quieres dedicarte a escribir?', comico: 'Haces reír a gente que venía de mal humor. ¿Quieres dedicarte a esto?', bailarin: 'Cuando bailas, los demás dejan de hacerlo para mirar. ¿Quieres dedicarte a esto?',
};

export const escena: Sistema = {
  id: 'escena',
  propio: true,
  iniciar: ({ mundo }) => void (mundo.datos.escena = escenaInicial()),
  anual(ctx) {
    const { mundo } = ctx, d = mundo.datos.escena, yo = protagonista(mundo);
    if (yo.fallecimiento || motivoAusente(mundo)) return;
    for (const a of vocaciones(mundo)) {
      const n = ingresosSueltos(mundo, a);
      if (n) ctx.emitir('dinero.mueve', { concepto: 'Encargos y colaboraciones', importe: n });
      ctx.emitir('trabajo.practica', { oficio: a, anios: 1 });
    }
    if (mundo.datos.sucesos.pendiente || edadDe(mundo, yo) < 16) return;
    const a = ORDEN_VOCACIONES.find((x) => !d.preguntado.includes(x) && !seDedica(mundo, x) && despunta(mundo, x) && !motivoNoDedicar(mundo, x));
    if (!a) return;
    d.preguntado.push(a);
    ctx.emitir('decision.plantear', { origen: 'escena', sucesoId: a, texto: PREGUNTA[a]!, opciones: [{ id: 'si', texto: 'Sí, voy a intentarlo' }, { id: 'no', texto: 'Prefiero que siga siendo una afición' }] });
  },
  escucha: {
    'escena.dedicar'(ctx, { a }) {
      const { mundo } = ctx, motivo = motivoNoDedicar(mundo, a, true);
      // A una banda pequeña se entra antes de tener nivel para vivir de la música.
      if (motivo && !(a === 'musico' && motivo === 'Te falta nivel' && mundo.datos.escena.musico.actual)) throw new Error(motivo);
      mundo.datos.escena.dedicado[a] = mundo.anio;
      if (!mundo.datos.escena.preguntado.includes(a)) mundo.datos.escena.preguntado.push(a);
      ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: 6 });
      ctx.emitir('diario.anotar', { texto: VOCACIONES[a].empieza, importante: true });
    },
    'escena.dejar'(ctx, { a }) {
      const { mundo } = ctx;
      if (!seDedica(mundo, a)) throw new Error('No te dedicas a esto');
      if (mundo.datos.sucesos.pendiente) throw new Error('Antes tienes que tomar la decisión pendiente');
      delete mundo.datos.escena.dedicado[a];
      ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: -2 });
      ctx.emitir('diario.anotar', { texto: 'Has dejado de vivir de ello. Lo que sabes no se olvida, y el año que viene también habrá noches libres.', importante: true });
    },
    'decision.respondida'(ctx, { origen, sucesoId, opcionId }) {
      if (origen !== 'escena') return;
      if (opcionId !== 'si') return ctx.emitir('diario.anotar', { texto: 'Has preferido que siga siendo una afición. Lo que se cobra, a veces, se deja de disfrutar.', menor: true });
      ctx.emitir('escena.dedicar', { a: sucesoId as Vocacion });
    },
  },
};
