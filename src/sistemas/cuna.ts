import { CAMBIOS_HOLGURA, HOLGURAS, ORIGENES, pesosOrigen, RECUERDOS, type Holgura, type IdOrigen } from '../datos/cuna';
import { tieneCorona } from '../datos/realeza';
import { edadDe, persona, protagonista } from '../motor/consultas';
import type { Contexto, Mundo, Sistema } from '../motor/tipos';
import { leyesDe, paisDe } from './lugar';
import { ajustarHogar, rentaFamiliar } from './ocupaciones';
import { acomodar } from './riqueza';

declare module '../motor/tipos' {
  interface DatosSistemas {
    /** La familia en la que naciste, si se sabe, y cómo se vive en ella mientras eres menor. */
    cuna: { origen: IdOrigen | null; holgura: Holgura; /** Recuerdos de casa que ya han ocurrido. */ recuerdos: string[] };
  }
  interface OpcionesVida {
    /** Situación de la familia. Si no se elige, depende del país. */
    origen?: IdOrigen;
  }
}

/**
 * Cómo se vive en casa de tus padres. Cuenta lo que entra, lo que deben y cuántos sois. Se compara con el país,
 * pero no del todo: a igual posición, en un país pobre se vive con menos.
 */
export function holguraDe(mundo: Mundo): Holgura {
  const yo = protagonista(mundo), k = paisDe(mundo).sueldos;
  const padres = yo.progenitores.filter((id) => !persona(mundo, id).fallecimiento);
  const hijos = Object.values(mundo.personas).filter((p) => !p.fallecimiento && edadDe(mundo, p) < 18 && p.progenitores.some((id) => padres.includes(id))).length;
  const suyo = padres.map((id) => mundo.datos.riqueza[id]).filter((r) => !!r);
  const ahorros = suyo.reduce((n, r) => n + r.ahorros, 0), deudas = suyo.reduce((n, r) => n + (r.deudas ?? 0), 0);
  const entra = rentaFamiliar(mundo) + Math.min(ahorros * 0.08, k * 12_000) - deudas * 0.22;
  const toca = entra / k ** 0.8 / (0.6 + 0.25 * (padres.length + hijos));
  return toca > 38_000 ? 'holgada' : toca > 18_500 ? 'normal' : toca > 11_500 ? 'justa' : 'apurada';
}
const ORDEN: Holgura[] = ['apurada', 'justa', 'normal', 'holgada'];

/** Mientras dependes de tu familia. */
export const enCasa = (mundo: Mundo) => edadDe(mundo, protagonista(mundo)) < 18;
/** Por qué tu familia no puede pagarte algo. `coste` va en precios de España. */
export const motivoFamilia = (mundo: Mundo, coste: number): string | null =>
  enCasa(mundo) && coste > HOLGURAS[mundo.datos.cuna.holgura].tope ? 'En casa ahora no se lo pueden permitir' : null;

/** Va detrás de la riqueza: necesita saber qué tiene cada uno. */
export const cuna: Sistema = {
  id: 'cuna',
  propio: true,

  iniciar: ({ mundo }) => void (mundo.datos.cuna = { origen: null, holgura: 'normal', recuerdos: [] }),

  poblar(ctx, opciones) {
    const { mundo, azar } = ctx, d = mundo.datos.cuna, { progenitores } = protagonista(mundo);
    const pesos = pesosOrigen(paisDe(mundo));
    d.origen = opciones.realeza && tieneCorona(paisDe(mundo).id) ? 'acomodada' : opciones.origen ?? azar.elegirPorPeso((Object.keys(pesos) as IdOrigen[]).map((id) => ({ id, peso: pesos[id] }))).id;
    ajustarHogar(ctx, progenitores, ORIGENES[d.origen].ingresos, d.origen === 'desempleo');
    acomodar(ctx, progenitores, d.origen);
    d.holgura = holguraDe(mundo);
    ctx.emitir('diario.anotar', { texto: ORIGENES[d.origen].texto, tipo: 'familia' });
  },

  anual(ctx) {
    const { mundo, azar } = ctx, d = mundo.datos.cuna, yo = protagonista(mundo), edad = edadDe(mundo, yo);
    if (yo.fallecimiento || edad >= Math.max(18, leyesDe(mundo).escolar)) return;
    const antes = d.holgura, { animo, salud, aprende } = HOLGURAS[(d.holgura = holguraDe(mundo))];
    if (edad >= 5 && antes !== d.holgura) {
      const mejor = ORDEN.indexOf(d.holgura) > ORDEN.indexOf(antes);
      ctx.emitir('diario.anotar', { texto: azar.elegir(CAMBIOS_HOLGURA[mejor ? 'mejor' : 'peor']), tipo: 'familia', menor: true });
    }
    if (animo || salud) ctx.emitir('persona.efecto', { personaId: yo.id, felicidad: animo, salud });
    if (aprende) ctx.emitir('persona.aprende', { personaId: yo.id, atributos: { inteligencia: aprende } });
    recordar(ctx, d.holgura, edad);
  },
};

function recordar(ctx: Contexto, holgura: Holgura, edad: number) {
  const { mundo, azar } = ctx, vistos = mundo.datos.cuna.recuerdos;
  if (!azar.ocurre(0.26)) return;
  // Cada recuerdo ocurre una sola vez.
  const posibles = RECUERDOS[holgura].map((x, i) => ({ ...x, id: `${holgura}-${i}` })).filter((x) => edad >= x.edad[0] && edad <= x.edad[1] && !vistos.includes(x.id));
  if (!posibles.length) return;
  const x = azar.elegir(posibles);
  vistos.push(x.id);
  ctx.emitir('diario.anotar', { texto: x.texto, tipo: 'familia' });
  ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: x.felicidad, salud: x.salud });
  if (x.atributos) ctx.emitir('persona.aprende', { personaId: mundo.protagonistaId, atributos: x.atributos });
}
