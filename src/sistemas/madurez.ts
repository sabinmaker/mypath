/** La forma de ser cambia en parte con lo que se vive: lo que haces a menudo acaba siendo tuyo. */
import { aficionPorId } from '../datos/aficiones';
import { chocan, MAX_RASGOS, RASGOS } from '../datos/caracter';
import { MADURAR, POR_ACCION, POR_AFICION, POR_PLAN, type Empujon } from '../datos/madurez';
import { edadDe, protagonista } from '../motor/consultas';
import type { Contexto, Sistema } from '../motor/tipos';
import { felicidadDe } from './animo';
import { caracterDe, type Caracter } from './caracter';
import { claveAficion } from './ocio';

declare module '../motor/tipos' {
  interface DatosSistemas {
    /** Hacia dónde te va llevando la vida, y lo que ya ha cambiado. */
    madurez: { tendencias: Record<string, number>; ultimo: number; cambios: { anio: number; gana: string; pierde?: string }[] };
  }
  interface Eventos {
    /** Algo que has hecho o te ha pasado empuja tu forma de ser hacia un rasgo. */
    'caracter.vive': { rasgo: string; puntos: number };
  }
}

function madurar(ctx: Contexto, edad: number) {
  const { mundo } = ctx, yo = mundo.protagonistaId, c = caracterDe(mundo, yo), m = mundo.datos.madurez;
  for (const x of Object.keys(m.tendencias)) if ((m.tendencias[x] = Math.round(m.tendencias[x]! * MADURAR.olvida * 100) / 100) < 0.3) delete m.tendencias[x];
  if (edad < MADURAR.desde || mundo.anio - m.ultimo < MADURAR.espera) return;
  const fondo = c.rasgos[0]!;
  const nuevo = Object.entries(m.tendencias).filter(([x, n]) => n >= MADURAR.umbral && !c.rasgos.includes(x) && !chocan(x, fondo)).sort((a, b) => b[1] - a[1])[0]?.[0];
  if (!nuevo) return;
  const contra = c.rasgos.filter((x) => chocan(x, nuevo));
  // Si choca con dos a la vez, todavía no: primero cede el que menos se alimenta.
  const pierde = contra[0] ?? (c.rasgos.length >= MAX_RASGOS ? c.rasgos.slice(1).sort((a, b) => (m.tendencias[a] ?? 0) - (m.tendencias[b] ?? 0))[0] : undefined);
  const quedan = c.rasgos.filter((x) => x !== pierde);
  c.rasgos = contra.length > 1 ? quedan : [...quedan, nuevo];
  if (contra.length > 1) { m.ultimo = mundo.anio - 4; return; }
  delete m.tendencias[nuevo];
  m.ultimo = mundo.anio;
  m.cambios.push({ anio: mundo.anio, gana: nuevo, ...(pierde && { pierde }) });
  const sexo = mundo.personas[yo]!.sexo, como = RASGOS[nuevo]![sexo].toLowerCase(), antes = pierde && RASGOS[pierde]![sexo].toLowerCase();
  ctx.emitir('diario.anotar', {
    texto: contra.length ? `La vida te ha ido cambiando: quien te conocía como una persona más bien ${RASGOS[pierde!]!.mujer.toLowerCase()} ahora te ve ${como}.`
      : antes ? `Has cambiado con los años. Ya no se te nota tanto ${antes}; ahora eres más bien ${como}.` : `Con los años te has vuelto más ${como}.`,
    importante: true, tipo: 'vida',
  });
}
/** Los demás también cambian, muy de vez en cuando. */
function madurarOtros({ azar }: Contexto, c: Caracter) {
  if (!azar.ocurre(MADURAR.otros)) return;
  const nuevo = azar.elegir(Object.keys(RASGOS));
  if (c.rasgos.includes(nuevo) || chocan(nuevo, c.rasgos[0]!)) return;
  const quedan = c.rasgos.filter((x, i) => i === 0 || !chocan(x, nuevo));
  c.rasgos = [...(quedan.length >= MAX_RASGOS ? quedan.slice(0, -1) : quedan), nuevo];
}

const vivir = (ctx: Contexto, lista: Empujon[] | undefined) => { for (const [rasgo, puntos] of lista ?? []) ctx.emitir('caracter.vive', { rasgo, puntos }); };

export const madurez: Sistema = {
  id: 'madurez',
  propio: true,

  iniciar: ({ mundo }) => void (mundo.datos.madurez = { tendencias: {}, ultimo: mundo.anio, cambios: [] }),

  anual(ctx) {
    const { mundo } = ctx, yo = protagonista(mundo);
    for (const p of Object.values(mundo.personas)) if (!p.fallecimiento && p.id !== yo.id && edadDe(mundo, p) > 15) madurarOtros(ctx, caracterDe(mundo, p.id));
    if (yo.fallecimiento) return;
    const edad = edadDe(mundo, yo), { estudios, trabajo } = mundo.datos, feliz = felicidadDe(mundo, yo.id);
    // Cómo te tomas el año entero también te forma.
    for (const esfuerzo of [edad >= 8 && estudios.curso && estudios.esfuerzo, trabajo.empleo && trabajo.esfuerzo]) {
      if (esfuerzo === 'mucho') vivir(ctx, [['trabajador', 1], ['responsable', 0.6]]);
      if (esfuerzo === 'poco') vivir(ctx, [['perezoso', 0.9], ['desordenado', 0.5]]);
    }
    if (feliz >= 84) vivir(ctx, [['optimista', 0.8]]);
    if (feliz <= 40) vivir(ctx, [['pesimista', 1]]);
    madurar(ctx, edad);
  },

  escucha: {
    'caracter.vive'({ mundo }, { rasgo, puntos }) {
      const { tendencias } = mundo.datos.madurez;
      tendencias[rasgo] = Math.round(((tendencias[rasgo] ?? 0) + puntos) * 100) / 100;
      // Lo contrario pierde fuerza.
      for (const x of Object.keys(tendencias)) if (chocan(x, rasgo)) tendencias[x] = Math.max(0, tendencias[x]! - puntos);
    },
    'accion.elegida': (ctx, { accionId }) => vivir(ctx, POR_ACCION[accionId]),
    'ocio.plan': (ctx, { id }) => vivir(ctx, POR_PLAN[id]),
    'ocio.aficion': (ctx, { id, estilo }) => { if (ctx.mundo.datos.energia.veces[`aficion:${claveAficion(id, estilo)}`] === 1) vivir(ctx, POR_AFICION[aficionPorId(id).grupo]); },
    'ocio.viaje': (ctx) => vivir(ctx, [['curioso', 0.5], ['valiente', 0.3]]),
    'gente.quedar': (ctx) => vivir(ctx, [['sociable', 0.6]]),
    'gente.buscar': (ctx) => vivir(ctx, [['extrovertido', 0.4]]),
    'trabajo.proyecto': (ctx) => vivir(ctx, [['ambicioso', 0.7]]),
    'trabajo.gestion': (ctx, { tipo }) => { if (tipo === 'ascenso') vivir(ctx, [['ambicioso', 0.7]]); },
    'empresa.abrir': (ctx) => vivir(ctx, [['valiente', 1], ['ambicioso', 1]]),
    'pareja.termina': (ctx, { a, b, motivo }) => { if (motivo === 'ruptura' && [a, b].includes(ctx.mundo.protagonistaId)) vivir(ctx, [['desconfiado', 1.4]]); },
  },
};
