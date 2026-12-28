import { sangreDe } from './parentesco';
import {
  ATRIBUTO_DE, ATRIBUTOS, chocan, HABILIDADES, MAX_RASGOS, NACER_CON, RASGOS, TALENTOS, TALENTOS_IDS, type Atributo, type Habilidad, type Influencia, type Talento,
} from '../datos/caracter';
import { ALCANCE, DE_EJERCICIO, deActividad, DESUSO, RITMO, TECHO } from '../datos/crecimiento';
import type { Azar } from '../motor/azar';
import { edadDe } from '../motor/consultas';
import type { Contexto, Mundo, Sistema } from '../motor/tipos';
import { limitar } from './salud';

export interface Caracter {
  atributos: Record<Atributo, number>;
  /** Hasta dónde puede llegar cada atributo al crecer. Oculto para el jugador. */
  potencial: Record<Atributo, number>;
  /** El primero es de fondo y no cambia nunca. */
  rasgos: string[];
  /** Lo que se le da mejor que a casi nadie. La mayoría no tiene ninguno, y nadie más de uno. */
  talento: Talento | null;
  /** Lo que sabe hacer de tanto practicarlo. Se empieza de cero. */
  habilidades: Partial<Record<Habilidad, number>>;
  /** Práctica acumulada en cada actividad. */
  experiencia: Record<string, number>;
  /** Último año en que se practicó y cuántos van seguidos. */
  racha: Record<string, [ultimo: number, seguidos: number]>;
  /** Número propio: hace que dos personas con el mismo talento no lleguen igual de lejos en lo mismo. */
  huella: number;
  /** Último año en que trabajaste cada atributo: lo que no se usa se va perdiendo. Solo del protagonista. */
  usado?: Partial<Record<Atributo, number>>;
  /** Por quién puede sentirse atraída esta persona. Nunca limita al jugador. */
  atraccion: 'hombres' | 'mujeres' | 'ambos';
}

declare module '../motor/tipos' {
  interface DatosSistemas {
    caracter: Record<string, Caracter>;
  }
  interface OpcionesVida {
    rasgos?: string[];
    atributos?: Partial<Record<Atributo, number>>;
    /** Un talento, ninguno (`null`) o, sin decirlo, lo que diga la suerte. */
    talento?: Talento | null;
  }
  interface Eventos {
    /** Lo pide `ocio`, que ya ha comprobado que hay energía. `parte`: lo que rinde si se repite en el año. */
    'habilidad.practicar': { habilidad: Habilidad; parte?: number };
    'habilidad.mejora': { habilidad: Habilidad; nivel: number };
    'persona.aprende': { personaId: string; atributos?: Partial<Record<Atributo, number>>; habilidad?: [Habilidad, number] };
  }
}

const redondear = (n: number) => Math.round(n * 10) / 10;
/** Los atributos suben muy poco a poco: con un decimal se perderían los avances pequeños. */
const fino = (n: number) => Math.round(n * 100) / 100;

export const caracterDe = (mundo: Mundo, id: string): Caracter => mundo.datos.caracter[id]!;
export const tieneRasgo = (mundo: Mundo, id: string, rasgo: string) => caracterDe(mundo, id).rasgos.includes(rasgo);
/** Lo que suman en algo todos los rasgos de una persona. */
export const porRasgos = (mundo: Mundo, id: string, en: Influencia): number => caracterDe(mundo, id).rasgos.reduce((n, x) => n + (RASGOS[x]!.efectos[en] ?? 0), 0);

export function sortearRasgos(azar: Azar, heredables: string[], fijos: string[] = []): string[] {
  const rasgos = [...fijos];
  const total = Math.max(rasgos.length, azar.ocurre(0.4) ? MAX_RASGOS : 3);
  while (rasgos.length < total) {
    const rasgo = heredables.length > 0 && azar.ocurre(0.35) ? azar.elegir(heredables) : azar.elegir(Object.keys(RASGOS));
    if (!rasgos.includes(rasgo) && !rasgos.some((x) => chocan(x, rasgo))) rasgos.push(rasgo);
    else if (heredables.length) heredables = heredables.filter((x) => x !== rasgo);
  }
  return rasgos;
}

/** Lo bien que encajan dos personas, aproximadamente de -36 a 24. */
export function compatibilidad(mundo: Mundo, a: string, b: string): number {
  const x = caracterDe(mundo, a).rasgos, y = caracterDe(mundo, b).rasgos;
  return x.reduce((n, r) => n + (y.includes(r) ? 8 : 0) - (y.some((s) => chocan(r, s)) ? 9 : 0), 0);
}

// ---------- Talento, potencial y aprendizaje ----------

/** Número fijo entre −1 y 1 para una persona y una actividad. */
export function propio(huella: number, clave: string): number {
  let h = huella ^ 0x9e3779b9;
  for (let i = 0; i < clave.length; i++) h = Math.imul(h ^ clave.charCodeAt(i), 0x01000193);
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d); h ^= h >>> 12;
  return ((h >>> 0) / 4294967295) * 2 - 1;
}
/** Lo que cada rasgo suma o resta a la hora de hacer reír. */
const GRACIA: Record<string, number> = { alegre: 12, extrovertido: 9, sociable: 6, optimista: 4, impulsivo: 4, creativo: 4, desordenado: 3, curioso: 2, melancolico: -10, pesimista: -8, rencoroso: -6, desconfiado: -5, timido: -5, introvertido: -3 };
/** Lo que los rasgos de alguien suman o restan a su gracia. */
export const graciaPorRasgos = (rasgos: string[]) => rasgos.reduce((n, r) => n + (GRACIA[r] ?? 0), 0);
/** Lo divertida que es una persona, de 0 a 100. */
export const humorDe = (mundo: Mundo, id: string) => Math.round(caracterDe(mundo, id).atributos.humor);
type Suyo = Pick<Caracter, 'talento' | 'huella' | 'potencial'> & { experiencia?: Record<string, number> };
export const tieneTalento = (c: Pick<Caracter, 'talento'>, h: Habilidad) => !!c.talento && (TALENTOS[c.talento].en as readonly Habilidad[]).includes(h);
/** La facilidad que alguien tiene para algo, de 0 a 100. Con talento, enorme; sin él, la que den sus atributos y un toque propio. */
export const facilidadPara = (c: Suyo, h: Habilidad) => (tieneTalento(c, h) ? 92 + propio(c.huella, `don:${h}`) * 5 : limitar(50 + ((h === 'negocios' ? (c.potencial.inteligencia + c.potencial.carisma + c.potencial.disciplina) / 3 : c.potencial[ATRIBUTO_DE[h]]) - 52) * 0.55 + propio(c.huella, `don:${h}`) * 9, 14, 72));
/** Muchísimos años con lo mismo llevan un poco más lejos de lo que tocaba. */
const veterania = (c: Suyo, actividad: string) => Math.min(14, Math.max(0, (c.experiencia?.[actividad] ?? 0) - 16) * 0.7);
/** Nivel más alto que esta persona puede alcanzar en una actividad por mucho que practique. */
export const potencialEn = (c: Suyo, h: Habilidad, actividad: string = h) => Math.round(limitar(28 + facilidadPara(c, h) * 0.67 + propio(c.huella, actividad) * 8 + veterania(c, actividad), 20, 100));
/** Lo deprisa que aprende: 1 es lo corriente. */
export const velocidadEn = (c: Suyo, h: Habilidad, actividad: string = h) => Math.round((0.55 + facilidadPara(c, h) * 0.009 + propio(c.huella, `v:${actividad}`) * 0.12) * 100) / 100;
/** Lo atlética que es una persona, de 0 a 100: algo se trae, y mucho se gana moviéndose. */
export const atleticoEn = (c: Caracter, fisico = c.atributos.fisico) => Math.round(limitar(facilidadPara(c, 'deporte') * 0.3 + fisico * 0.35 + (c.habilidades.deporte ?? 0) * 0.35, 1, 100));
/** Lo mismo, comparado con la gente de su edad: a un niño no se le pide el cuerpo de un adulto. */
export const atleticoParaEdad = (c: Caracter, edad: number) => atleticoEn(c, Math.min(100, c.atributos.fisico / forma(edad)));
/** Hasta dónde podría llegar entrenando. */
export const atleticoPosible = (c: Caracter) => Math.max(atleticoEn(c), Math.round(limitar(facilidadPara(c, 'deporte') * 0.3 + topeAtributo(c, 'fisico') * 0.35 + potencialEn(c, 'deporte') * 0.35, 1, 100)));
export const describirAtletico = (n: number) => (n >= 75 ? 'Mucho' : n >= 55 ? 'Bastante' : n >= 35 ? 'Lo normal' : n >= 22 ? 'Poco' : 'Muy poco');
/** Experiencia acumulada en algo, de 0 a 100. */
export const experienciaEn = (c: Pick<Caracter, 'experiencia'>, actividad: string) => Math.round(100 * (1 - Math.exp(-(c.experiencia[actividad] ?? 0) / 14)));

export const describirFacilidad = (c: Suyo, h: Habilidad) => { const n = facilidadPara(c, h); return tieneTalento(c, h) ? 'Tienes talento para esto' : n >= 58 ? 'Se te da bien' : n >= 40 ? 'Se te da normal' : 'Te cuesta'; };
/** Cómo se te da algo y lo deprisa que aprendes. No se sabe hasta que lo has practicado un poco. */
export function comoSeTeDa(mundo: Mundo, t: Talento): { probado: boolean; nivel: string; ritmo: string } {
  const c = caracterDe(mundo, mundo.protagonistaId), h = TALENTOS[t].en[0] as Habilidad | undefined, { curso, logros } = mundo.datos.estudios;
  const probado = t === 'crimen' ? mundo.datos.justicia.casos.length + mundo.datos.justicia.golpes + mundo.datos.justicia.historial.length > 0 : t === 'estudios' ? logros.length > 0 || (curso?.notas.length ?? 0) >= 2 : (c.habilidades[h!] ?? 0) >= 6;
  if (!probado) return { probado, nivel: 'Sin probar', ritmo: '' };
  const n = c.talento === t ? 100 : h ? facilidadPara(c, h) : 50;
  return { probado, ...(n >= 90 ? { nivel: 'Tienes talento', ritmo: 'Aprendes muy rápido' } : n >= 58 ? { nivel: 'Se te da bien', ritmo: 'Aprendes rápido' } : n >= 40 ? { nivel: 'Se te da normal', ritmo: 'Aprendes a ritmo normal' } : { nivel: 'Te cuesta', ritmo: 'Aprendes despacio' }) };
}
/** Lo que alguien puede dar de sí en algo hoy: sobre todo lo que sabe, y algo de lo que lleva dentro. */
export const soltura = (c: Caracter, h: Habilidad) => (h === 'negocios' ? olfato(c) : (c.habilidades[h] ?? 0) * 0.65 + facilidadPara(c, h) * 0.35);
/** Para llevar un negocio cuentan la cabeza, el trato, la constancia y, sobre todo, lo que ya se ha aprendido llevándolos. */
export const olfato = (c: Caracter) => (c.habilidades.negocios ?? 0) * 0.58 + (c.atributos.inteligencia + c.atributos.carisma + c.atributos.disciplina) * 0.14;

/** Cómo te encuentras para aprender: el estrés y la mala salud restan. */
function estado(mundo: Mundo): number {
  const yo = mundo.protagonistaId;
  return limitar(1 - Math.max(0, (mundo.datos.estres[yo] ?? 0) - 55) / 130 - Math.max(0, 50 - (mundo.datos.salud[yo]?.valor ?? 100)) / 120, 0.5, 1);
}

/** Lo que mejora el protagonista al practicar algo, y deja anotada su experiencia. */
export function practicarAlgo({ mundo, azar }: Contexto, actividad: string, h: Habilidad, nivel: number, parte: number): number {
  const c = caracterDe(mundo, mundo.protagonistaId), techo = potencialEn(c, h, actividad);
  const [ultimo, seguidos] = c.racha[actividad] ?? [0, 0];
  const van = ultimo === mundo.anio ? seguidos : mundo.anio - ultimo <= 1 ? seguidos + 1 : 1;
  c.racha[actividad] = [mundo.anio, van];
  c.experiencia[actividad] = Math.round(((c.experiencia[actividad] ?? 0) + parte) * 100) / 100;
  // Una sola vez apenas se nota: lo que cuenta son los años seguidos.
  const constancia = van === 1 ? (c.experiencia[actividad]! > 3 ? 0.7 : 0.4) : van === 2 ? 0.8 : van < 8 ? 1 : 1.12;
  const mejora = 8.6 * velocidadEn(c, h, actividad) * (0.55 + c.atributos.disciplina / 170 + c.atributos[ATRIBUTO_DE[h]] / 330) * constancia * estado(mundo) * (1 + porRasgos(mundo, mundo.protagonistaId, 'practica')) * (0.65 + azar.decimal() * 0.7);
  return redondear(limitar(nivel + mejora * parte * Math.max(0, 1 - nivel / techo), 0, Math.max(techo, nivel)));
}
/** Lo que se deja de practicar se oxida, menos cuanta más experiencia se tiene. */
export const oxidar = (c: Caracter, actividad: string, nivel: number) => redondear(Math.max(20, nivel - 0.9 * (1 - experienciaEn(c, actividad) / 140)));

/** Cómo se cuenta que alguien ha nacido con algo. */
const ALGO_ESPECIAL: Record<Talento, string> = {
  actuacion: 'En la función del colegio has hecho llorar a media sala. Tienes talento para actuar.',
  musica: 'Has repetido en el piano de tu clase una canción que solo habías oído una vez. Tienes talento para la música.',
  deporte: 'Corres más que los de dos cursos por encima, y sin cansarte. Tienes talento para el deporte.',
  crimen: 'Han desaparecido once cromos y nadie ha sospechado de ti. Tienes talento para que no te pillen.',
  arte: 'Has dibujado a tu profesora y todos la han reconocido. Tienes talento para el arte.',
  escritura: 'Tu redacción de cuatro líneas se ha leído en voz alta en tres clases. Tienes talento para escribir.',
  estudios: 'Has terminado el libro de este curso y has pedido el siguiente. Tienes talento para estudiar.',
  cocina: 'Le has dicho a tu familia qué le faltaba al guiso, y era eso. Tienes talento para la cocina.',
};

// ---------- Atributos ----------

/** La forma física que permite cada edad. */
export const forma = (edad: number) => (edad < 22 ? 0.5 + (edad / 22) * 0.5 : edad < 35 ? 1 : Math.max(0.35, 1 - (edad - 35) * 0.0115));
/** Hasta dónde puede llegar un atributo trabajándolo: parte de lo que uno trae. */
export const topeAtributo = (c: Pick<Caracter, 'potencial'>, a: Atributo) => Math.max(c.potencial[a], Math.min(TECHO[a], c.potencial[a] + ALCANCE[a]));
/** Lo que sube de verdad: hasta lo tuyo, sin freno; por encima, cada vez cuesta más. */
function crecer(c: Caracter, a: Atributo, n: number): number {
  const ahora = c.atributos[a], tope = topeAtributo(c, a), pasa = tope - c.potencial[a];
  return Math.max(ahora, Math.min(tope, ahora + n * RITMO[a] * (ahora <= c.potencial[a] || a === 'inteligencia' ? 1 : pasa > 0 ? limitar((1.3 * (tope - ahora)) / pasa, 0, 1) : 0)));
}
function cambiarAtributos({ mundo }: Contexto, id: string, c: Caracter, edad: number) {
  const a = c.atributos, pot = c.potencial, yo = id === mundo.protagonistaId;
  for (const x of ATRIBUTOS) if (x !== 'fisico' && edad <= 25) a[x] = redondear(a[x] + Math.max(0, pot[x] - a[x]) * 0.12);
  const ejercicio = yo ? [0.76, 1, 1.18][mundo.datos.habitos.grado.ejercicio]! : 1 + propio(c.huella, 'ejercicio') * 0.15;
  const usado = (x: Atributo) => yo && (c.usado?.[x] ?? 0) >= mundo.anio - 1, meta = limitar(pot.fisico * forma(edad) * ejercicio, 5, 100);
  // Quien entrena conserva lo ganado mucho mejor, aunque la edad acaba pesando.
  a.fisico = redondear(limitar(a.fisico + (meta - a.fisico) * (a.fisico > meta && usado('fisico') ? 0.07 : 0.22), 3, 100));
  if (yo) for (const x of ATRIBUTOS) if (DESUSO[x] && a[x] > pot[x] && !usado(x)) a[x] = fino(Math.max(pot[x], a[x] - DESUSO[x]));
  if (edad > 75) a.inteligencia = redondear(limitar(a.inteligencia - 0.4, 5));
  // La constancia se asienta con la edad; la imaginación, sin usarla, se apaga un poco.
  if (edad > 25 && edad < 60 && a.disciplina < pot.disciplina + 8 && (!yo || usado('disciplina'))) a.disciplina = redondear(limitar(a.disciplina + 0.12));
  if (edad > 40 && a.creatividad > 25) a.creatividad = redondear(a.creatividad - 0.15);
  // Tratar con gente da soltura, y estar solo la quita.
  if (yo && edad > 12) a.carisma = redondear(limitar(a.carisma + (mundo.datos.vinculos.compania < 0 ? -0.3 : 0.05), 5, Math.max(a.carisma, Math.min(100, pot.carisma + 10))));
}

/** Huella al azar para una persona nueva. */
export const nuevaHuella = (azar: Azar) => azar.entero(1, 2 ** 30);

export const caracter: Sistema = {
  id: 'caracter',

  iniciar({ mundo }) {
    mundo.datos.caracter = {};
  },

  nace({ mundo, azar }, p, opciones) {
    const padres = sangreDe(p).map((id) => caracterDe(mundo, id));
    const rasgos = sortearRasgos(azar, padres.flatMap((c) => c.rasgos), opciones.rasgos);
    const edad = edadDe(mundo, p);
    const atributos = {} as Caracter['atributos'];
    const potencial = {} as Caracter['potencial'];
    for (const a of ATRIBUTOS) {
      const herencia = padres.length ? padres.reduce((n, c) => n + c.potencial[a], 0) / padres.length : 52;
      potencial[a] = Math.round(limitar(opciones.atributos?.[a] ?? 52 + (herencia - 52) * 0.5 + azar.normal(15) + (a === 'humor' ? graciaPorRasgos(rasgos) * 0.7 : 0), 5, 98));
      atributos[a] = redondear(potencial[a] * (a === 'fisico' ? forma(edad) : Math.min(1, 0.5 + edad / 44)));
    }
    const deCasa = padres.flatMap((c) => c.talento ?? []), sale = azar.ocurre(deCasa.length ? NACER_CON.deFamilia : NACER_CON.talento);
    const suerte = sale ? (deCasa.length && azar.ocurre(NACER_CON.mismo) ? azar.elegir(deCasa) : azar.elegir(TALENTOS_IDS)) : null;
    const talento = opciones.talento === undefined ? suerte : opciones.talento;
    const opuesta = p.sexo === 'hombre' ? 'mujeres' : 'hombres';
    const misma = p.sexo === 'hombre' ? 'hombres' : 'mujeres';
    mundo.datos.caracter[p.id] = {
      atributos, potencial, rasgos, talento, habilidades: {}, experiencia: {}, racha: {}, huella: nuevaHuella(azar),
      atraccion: azar.elegirPorPeso([
        { peso: 92, a: opuesta }, { peso: 4, a: misma }, { peso: 4, a: 'ambos' },
      ] as { peso: number; a: Caracter['atraccion'] }[]).a,
    };
  },

  olvida: ({ mundo }, id) => void delete mundo.datos.caracter[id],

  anual(ctx) {
    const { mundo } = ctx;
    for (const p of Object.values(mundo.personas)) {
      const c = mundo.datos.caracter[p.id];
      if (!c || p.fallecimiento) continue;
      const edad = edadDe(mundo, p);
      cambiarAtributos(ctx, p.id, c, edad);
      if (p.id !== mundo.protagonistaId) continue;
      if (edad === NACER_CON.seNota && c.talento) ctx.emitir('diario.anotar', { texto: ALGO_ESPECIAL[c.talento], importante: true, tipo: 'vida' });
      if (edad >= 6) ctx.emitir('persona.aprende', { personaId: p.id, atributos: DE_EJERCICIO[mundo.datos.habitos.grado.ejercicio]! });
      for (const h of HABILIDADES) if ((c.habilidades[h] ?? 0) > 20 && (c.racha[h]?.[0] ?? 0) < mundo.anio - 1) c.habilidades[h] = oxidar(c, h, c.habilidades[h]!);
    }
  },

  escucha: {
    'actividad.hecha'(ctx, { clave }) {
      const atributos = deActividad(clave);
      if (Object.keys(atributos).length) ctx.emitir('persona.aprende', { personaId: ctx.mundo.protagonistaId, atributos });
    },

    'persona.aprende'(ctx, { personaId, atributos, habilidad }) {
      const { mundo } = ctx, c = caracterDe(mundo, personaId);
      for (const a of ATRIBUTOS) {
        const n = atributos?.[a];
        if (!n) continue;
        c.atributos[a] = fino(n < 0 ? limitar(c.atributos[a] + n, 1, 100) : crecer(c, a, n));
        if (n >= 0.1 && personaId === mundo.protagonistaId) (c.usado ??= {})[a] = mundo.anio;
      }
      if (!habilidad) return;
      const [h, puntos] = habilidad, nivel = c.habilidades[h] ?? 0, techo = potencialEn(c, h);
      c.habilidades[h] = redondear(Math.max(nivel, Math.min(techo, nivel + puntos * velocidadEn(c, h) * Math.max(0, 1.2 - nivel / techo))));
      c.experiencia[h] = Math.round(((c.experiencia[h] ?? 0) + puntos * 0.2) * 100) / 100;
      c.racha[h] = [mundo.anio, c.racha[h]?.[1] ?? 1];
    },

    'habilidad.practicar'(ctx, { habilidad: h, parte = 1 }) {
      const { mundo } = ctx, c = caracterDe(mundo, mundo.protagonistaId);
      c.habilidades[h] = practicarAlgo(ctx, h, h, c.habilidades[h] ?? 0, parte);
      ctx.emitir('persona.aprende', { personaId: mundo.protagonistaId, atributos: { [ATRIBUTO_DE[h]]: 0.5 * parte } });
      ctx.emitir('habilidad.mejora', { habilidad: h, nivel: c.habilidades[h]! });
    },
  },
};
