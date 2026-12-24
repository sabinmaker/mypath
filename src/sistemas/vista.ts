/** La vista: cómo ves, la prueba que haces tú delante del cartel y las gafas o lentillas que vienen después. */
import { GAFAS } from '../datos/aspecto';
import { APROBADO, FILAS, GRUPOS_LETRAS, PRECIO_GAFAS, PRECIO_LENTILLAS } from '../datos/vista';
import { edadDe, protagonista } from '../motor/consultas';
import type { Contexto, Mundo, Sistema } from '../motor/tipos';
import { conCambio } from './apariencia';
import { imagenA } from './aspecto';
import { aqui } from './lugar';
import { limitar } from './salud';
import { enMoneda } from './textos';

declare module '../motor/tipos' {
  interface DatosSistemas {
    vista: {
      /** Cómo ves sin nada, de 0 a 100. */
      sin: number;
      /** Cómo ves con tus gafas o lentillas; `null` si no las necesitas. */
      con: number | null;
      lentillas: boolean;
      ultima: number | null;
      prueba: { fila: number; aciertos: number } | null;
    };
  }
  interface Eventos { 'vista.revisar': Record<string, never> }
}

export const llevaGafas = (mundo: Mundo): boolean => imagenA(mundo.datos.aspecto[mundo.protagonistaId]!, edadDe(mundo, protagonista(mundo))).gafas > 0;
/** Cómo ves ahora mismo, con lo que llevas puesto. */
export function vistaDe(mundo: Mundo): number {
  const v = mundo.datos.vista;
  return v.con !== null && (v.lentillas || llevaGafas(mundo)) ? v.con : v.sin;
}
/** Lo borrosa que se ve una fila del cartel: el desenfoque, en partes del tamaño de la letra. */
export const borroso = (mundo: Mundo, fila: number): number => Math.round(limitar((82 - vistaDe(mundo)) / 82, 0, 1) * (0.1 + fila * 0.1) * 1000) / 1000;

export function motivoNoMirarVista(mundo: Mundo): string | null {
  return protagonista(mundo).fallecimiento ? 'Esta vida ha terminado' : edadDe(mundo, protagonista(mundo)) < 6 ? 'A partir de los 6 años'
    : mundo.datos.sucesos.pendiente ? 'Antes tienes que tomar la decisión pendiente' : mundo.datos.vista.ultima === mundo.anio ? 'Ya te la has mirado este año' : null;
}

const plantear = (ctx: Contexto, sucesoId: string, texto: string, opciones: { id: string; texto: string; detalle?: string }[]) =>
  ctx.emitir('decision.plantear', { origen: 'vista', sucesoId, texto, opciones, ...(sucesoId === 'ofrecer' ? { espera: true as const, cede: true as const } : { ya: true as const }) });

function siguienteLetra(ctx: Contexto) {
  const { mundo, azar } = ctx, { fila } = mundo.datos.vista.prueba!, grupo = [...azar.elegir(GRUPOS_LETRAS)];
  while (grupo.length > 4) grupo.splice(azar.entero(0, grupo.length - 1), 1);
  plantear(ctx, `letra:${fila}:${azar.elegir(grupo)}`, `Fila ${fila + 1} de ${FILAS.length}. ¿Qué letra ves?`, [...grupo.map((l) => ({ id: l, texto: l })), { id: 'nada', texto: 'No la distingo' }]);
}
function empezar(ctx: Contexto) {
  const v = ctx.mundo.datos.vista;
  v.ultima = ctx.mundo.anio;
  v.prueba = { fila: 0, aciertos: 0 };
  siguienteLetra(ctx);
}
function acabar(ctx: Contexto) {
  const { mundo } = ctx, v = mundo.datos.vista, { aciertos } = v.prueba!, edad = edadDe(mundo, protagonista(mundo));
  v.prueba = null;
  if (aciertos >= APROBADO) {
    ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: 2 });
    return ctx.emitir('diario.anotar', { texto: `Prueba de la vista: ${aciertos} de ${FILAS.length}. ${v.con !== null ? 'Tu graduación sigue sirviendo.' : 'No necesitas gafas.'}`, tipo: 'salud' });
  }
  const pago = (n: number) => (edad < 18 ? 'Lo paga tu familia' : enMoneda(mundo, costeDe(mundo, n)));
  plantear(ctx, 'gafas', `${aciertos} de ${FILAS.length}. Has suspendido: ${v.con !== null ? 'hay que cambiar la graduación' : 'necesitas gafas'}. ¿Cuáles te llevas?`, [
    ...GAFAS.slice(1).map((nombre, i) => ({ id: String(i + 1), texto: nombre, detalle: pago(PRECIO_GAFAS[i + 1]!) })),
    ...(edad >= 14 ? [{ id: 'lentillas', texto: 'Lentillas', detalle: `${pago(PRECIO_LENTILLAS)}. Nadie lo notará` }] : []),
  ]);
}
/** Sin dinero para pagarlas enteras, se paga lo que se pueda: ver no es un lujo. */
const costeDe = (mundo: Mundo, n: number) => (edadDe(mundo, protagonista(mundo)) < 18 ? 0 : Math.min(aqui(mundo, n), Math.max(0, Math.round(mundo.datos.dinero.efectivo))));

export const vista: Sistema = {
  id: 'vista',
  propio: true,
  iniciar: ({ mundo }) => void (mundo.datos.vista = { sin: 97, con: null, lentillas: false, ultima: null, prueba: null }),

  anual(ctx) {
    const { mundo, azar } = ctx, yo = protagonista(mundo), edad = edadDe(mundo, yo), v = mundo.datos.vista;
    v.prueba = null;
    if (yo.fallecimiento) return;
    // Quien ha elegido gafas al crear la vida, o ha nacido con ellas puestas, las necesita.
    if (v.con === null && llevaGafas(mundo) && edad >= 6 && v.ultima === null) { v.sin = 45; v.con = 96; v.ultima = mundo.anio; }
    const empeora = edad >= 7 && edad <= 18 ? 0.045 : edad >= 43 && edad <= 62 ? 0.09 : edad > 62 ? 0.06 : 0.008;
    if (azar.ocurre(empeora)) { const n = azar.entero(18, 42); v.sin = limitar(v.sin - n, 12, 100); if (v.con !== null) v.con = limitar(v.con - n * 0.8, 20, 100); }
    const ahora = vistaDe(mundo);
    if (edad >= 6 && ahora < 60 && azar.ocurre(0.5)) {
      ctx.emitir('persona.efecto', { personaId: yo.id, felicidad: -1.5 });
      if (mundo.datos.trabajo.empleo) ctx.emitir('trabajo.rinde', { puntos: -2 });
      if (azar.ocurre(0.4)) ctx.emitir('diario.anotar', { texto: v.con !== null && v.sin === ahora ? 'Llevas las gafas en un cajón y saludas a farolas.' : azar.elegir(['Has saludado con mucho cariño a alguien que no conocías.', 'Te duele la cabeza cada tarde y acercas todo a la nariz.']), menor: true, tipo: 'salud' });
    }
    if (edad < 6 || mundo.datos.justicia.condena) return;
    const pasados = mundo.anio - (v.ultima ?? yo.nacimiento.anio);
    if (edad !== 7 && (pasados < 3 || !azar.ocurre(0.07 + (ahora < 65 ? 0.3 : 0) + (pasados > 9 ? 0.08 : 0)))) return;
    plantear(ctx, 'ofrecer', edad < 16 ? 'Hoy pasan la revisión de la vista en el colegio. Una persona con bata señala un cartel lleno de letras.'
      : ahora < 65 ? 'Alejas el móvil para leer. Luego lo acercas. Luego lo vuelves a alejar. Quizá toque mirarse la vista.' : 'La óptica del barrio hace revisiones gratis esta semana.', [
      { id: 'si', texto: 'Hacer la prueba', detalle: 'Cinco letras, cada vez más pequeñas' }, { id: 'no', texto: edad < 16 ? 'Decir que ves perfectamente' : 'Otro día' },
    ]);
  },

  escucha: {
    'vista.revisar'(ctx) {
      const motivo = motivoNoMirarVista(ctx.mundo);
      if (motivo) throw new Error(motivo);
      empezar(ctx);
    },

    'decision.respondida'(ctx, { origen, sucesoId, opcionId }) {
      if (origen !== 'vista') return;
      const { mundo } = ctx, v = mundo.datos.vista, yo = protagonista(mundo), edad = edadDe(mundo, yo);
      if (sucesoId === 'ofrecer') {
        if (opcionId === 'si') return empezar(ctx);
        return ctx.emitir('diario.anotar', { texto: 'Te has saltado la prueba de la vista. Ya habrá otra.', menor: true, tipo: 'salud' });
      }
      if (sucesoId === 'gafas') {
        const lentillas = opcionId === 'lentillas', tipo = lentillas ? 0 : Number(opcionId), coste = costeDe(mundo, lentillas ? PRECIO_LENTILLAS : PRECIO_GAFAS[tipo]!);
        v.lentillas = lentillas;
        v.con = 97;
        v.sin = Math.min(v.sin, 60);
        mundo.datos.aspecto[yo.id] = conCambio(mundo.datos.aspecto[yo.id]!, edad, { gafas: tipo });
        if (coste) ctx.emitir('dinero.mueve', { concepto: 'Óptica', importe: -coste });
        ctx.emitir('persona.efecto', { personaId: yo.id, felicidad: 3 });
        return ctx.emitir('diario.anotar', { texto: lentillas ? 'Llevas lentillas. Los árboles tienen hojas, una por una.' : `Llevas gafas nuevas (${GAFAS[tipo]!.toLowerCase()}). Los árboles tienen hojas, una por una.`, importante: true, tipo: 'salud' });
      }
      const [, , letra] = sucesoId.split(':');
      if (!v.prueba || !letra) return;
      if (opcionId === letra) v.prueba.aciertos += 1;
      v.prueba.fila += 1;
      return v.prueba.fila < FILAS.length ? siguienteLetra(ctx) : acabar(ctx);
    },
  },
};
