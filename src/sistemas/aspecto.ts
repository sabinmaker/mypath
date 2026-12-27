import { sangreDe } from './parentesco';
import {
  BARBAS_DE, CEJAS, ESTILOS, NO_MUY_RIZADO, OJOS, PELOS, PEINADOS_DE, RASGOS_CARA, SOLO_MUY_RIZADO, type Estilo, type Ojos, type Pelo, type Prenda,
} from '../datos/aspecto';
import { ajusteAltura, mezclaDe } from '../datos/lugares/poblacion';
import { raizPorId, type IdRaiz, type Raices, type Raiz } from '../datos/lugares/raices';
import { culturaDe, sortearCultura } from './nombres';
import { persona } from '../motor/consultas';
import type { Barba, Peinado } from '../datos/peinados';
import type { Azar } from '../motor/azar';
import type { Sexo, Sistema } from '../motor/tipos';

export interface Aspecto {
  /** De qué poblaciones desciende, en porcentajes. */
  raices: Raices;
  /** Los dos genes de cada color; se ve el más oscuro. */
  genes: { pelo: [Pelo, Pelo]; ojos: [Ojos, Ojos] };
  /** Centímetros de adulto. */
  altura: number;
  /** Solo mientras se calcula una herencia: de quién es la altura. */
  sexoAltura?: Sexo;
  /** Mezcla de las tres formas base del modelo, en porcentajes: europea, africana y asiática. */
  origen: [number, number, number];
  /** Melanina, de 0 a 100. */
  piel: number;
  pelo: Pelo;
  ojos: Ojos;
  /** 0 liso, 1 ondulado, 2 rizado, 3 muy rizado. */
  rizo: number;
  peinado: Peinado;
  /** Barba que llevará de adulto, si es hombre. */
  barba: Barba;
  ceja: number;
  /** De −100 a 100, en el orden de `RASGOS_CARA`. */
  rasgos: number[];
  /** De −100 (muy delgado) a 100. */
  peso: number;
  /** De 0 a 1: cuánto pelo se pierde con la edad. */
  calvicie: number;
  pecas: number;
  gafas: number;
  /** Decide los detalles menores: ropa, mechones, canas tempranas. */
  semilla: number;
  /** Atractivo de nacimiento, de 0 a 100. Se hereda en parte y no depende del origen, del tono de piel ni de ningún rasgo concreto. */
  gracia: number;
  /** Cómo se viste por gusto. */
  estilo: Estilo;
  /** Los cambios de imagen a lo largo de la vida, en orden. Lo anterior nunca se borra: así las fotos antiguas siguen siendo las mismas. */
  looks?: Look[];
}

/** Lo que ha cambiado la cirugía, sumado: `rasgos` por su posición en `RASGOS_CARA`. No se hereda. */
export interface Retoques { rasgos: Record<number, number>; peso: number; pelo: boolean; gracia: number }
/** Un cambio de imagen: desde qué edad y qué cambió. Lo que no figura sigue como estaba. */
export interface Look {
  desde: number;
  peinado?: Peinado;
  /** `natural` devuelve su color de siempre. */
  pelo?: Pelo | 'natural';
  barba?: Barba;
  gafas?: number;
  estilo?: Estilo;
  retoques?: Retoques;
  /** Prenda y color preferidos; `null` vuelve a variar dentro del estilo. */
  ropa?: { prenda: Prenda; tela: string } | null;
}
/** Cómo va alguien a una edad, contando los cambios que ya había hecho. */
export interface Imagen { peinado: Peinado; pelo: Pelo; tenido: boolean; barba: Barba; gafas: number; estilo: Estilo; ropa: { prenda: Prenda; tela: string } | null; /** El peinado lo ha elegido el jugador durante la vida. */ elegido: boolean; retoques: Retoques | null }
export function imagenA(a: Aspecto, edad: number): Imagen {
  const r: Imagen = { peinado: a.peinado, pelo: a.pelo, tenido: false, barba: a.barba, gafas: a.gafas, estilo: a.estilo, ropa: null, elegido: false, retoques: null };
  for (const l of a.looks ?? []) {
    if (l.desde > edad) break;
    if (l.peinado) { r.peinado = l.peinado; r.elegido = true; }
    if (l.pelo) { r.tenido = l.pelo !== 'natural'; r.pelo = l.pelo === 'natural' ? a.pelo : l.pelo; }
    if (l.barba) r.barba = l.barba;
    if (l.gafas !== undefined) r.gafas = l.gafas;
    if (l.estilo) { r.estilo = l.estilo; r.ropa = null; }
    if (l.ropa !== undefined) r.ropa = l.ropa;
    if (l.retoques) r.retoques = l.retoques;
  }
  return r;
}

declare module '../motor/tipos' {
  interface DatosSistemas {
    aspecto: Record<string, Aspecto>;
  }
  interface OpcionesVida {
    aspecto?: Partial<Aspecto>;
  }
}

const acotar = (n: number, min: number, max: number) => Math.round(Math.min(max, Math.max(min, n))) || 0;
/** Lo que mide una mujer respecto a un hombre con los mismos genes. */
const ELLA = 0.927;
const NOMBRES_PELO = Object.keys(PELOS) as Pelo[], NOMBRES_OJOS = Object.keys(OJOS) as Ojos[];

/**
 * Cada persona lleva dos genes de cada color y se ve el más oscuro. Al hijo le llega uno de cada progenitor:
 * por eso dos padres de ojos marrones pueden tener una hija de ojos azules, y casi nunca al revés.
 */
const domina = <T extends string>(orden: T[], [a, b]: [T, T]): T => (orden.indexOf(a) <= orden.indexOf(b) ? a : b);
const repartos = new WeakMap<object, { valor: string; peso: number }[]>();
/** Con qué frecuencia hay que repartir cada gen para que, viéndose el más oscuro de dos, salgan las frecuencias descritas. */
function genesDe<T extends string>(orden: T[], vistos: Partial<Record<T, number>>): { valor: T; peso: number }[] {
  let lista = repartos.get(vistos) as { valor: T; peso: number }[] | undefined;
  if (!lista) {
    const presentes = orden.filter((x) => vistos[x]), total = presentes.reduce((n, x) => n + vistos[x]!, 0);
    let claros = 0;
    lista = presentes.toReversed().map((valor) => { const antes = Math.sqrt(claros / total); claros += vistos[valor]!; return { valor, peso: Math.sqrt(claros / total) - antes }; });
    repartos.set(vistos, lista);
  }
  return lista;
}

const partes = (raices: Raices) => (Object.entries(raices) as [IdRaiz, number][]).map(([id, peso]) => ({ id, peso, raiz: raizPorId(id) }));
/** Media de algo entre todas las raíces de una persona. */
const segun = (raices: Raices, f: (x: Raiz) => number) => partes(raices).reduce((n, x) => n + (f(x.raiz) * x.peso) / 100, 0);
const formaDe = (raices: Raices) => [0, 1, 2].map((i) => Math.round(segun(raices, (x) => x.base[i]!))) as Aspecto['origen'];

/** Las raíces de un hijo: la mitad de cada progenitor. Lo que queda en casi nada se pierde. */
export function mezclar(a: Raices, b: Raices): Raices {
  const suma: Raices = {};
  for (const x of [a, b]) for (const { id, peso } of partes(x)) suma[id] = (suma[id] ?? 0) + peso / 2;
  const quedan = Object.entries(suma).filter(([, n]) => n >= 2) as [IdRaiz, number][], total = quedan.reduce((n, [, x]) => n + x, 0);
  return Object.fromEntries(quedan.map(([id, n]) => [id, Math.round((n * 1000) / total) / 10]));
}

/** De dónde es la familia. Sin él, la persona es de España. */
export interface Procedencia { cultura: string; paisId: string; ciudadId?: string }
export function sortearRaices(azar: Azar, { cultura, paisId, ciudadId }: Procedencia): Raices {
  const { raices } = azar.elegirPorPeso(mezclaDe(cultura, paisId, ciudadId)), ids = Object.keys(raices) as IdRaiz[];
  if (ids.length < 2) return raices;
  // Nadie es una mezcla exacta: se mueve un poco lo que hay entre las dos primeras.
  const mueve = acotar(azar.normal(6), 5 - raices[ids[0]!]!, raices[ids[1]!]! - 5);
  return { ...raices, [ids[0]!]: raices[ids[0]!]! + mueve, [ids[1]!]: raices[ids[1]!]! - mueve };
}

export function sortearAspecto(azar: Azar, sexo: Sexo, padres: Aspecto[], fijos: Partial<Aspecto> = {}, de: Procedencia = { cultura: 'espanola', paisId: 'es' }): Aspecto {
  const a = padres[0], b = a && (padres[1] ?? sortearAspecto(azar, 'mujer', [], {}, de));
  const raices = fijos.raices ?? (a && b ? mezclar(a.raices, b.raices) : sortearRaices(azar, de)), lista = partes(raices);
  const deRaiz = () => azar.elegirPorPeso(lista).raiz;
  const genes: Aspecto['genes'] = fijos.genes ?? (a && b
    ? { pelo: [azar.elegir(a.genes.pelo), azar.elegir(b.genes.pelo)], ojos: [azar.elegir(a.genes.ojos), azar.elegir(b.genes.ojos)] }
    : { pelo: [genPelo(), genPelo()], ojos: [genOjos(), genOjos()] });
  function genPelo() { return azar.elegirPorPeso(genesDe(NOMBRES_PELO, deRaiz().pelo)).valor; }
  function genOjos() { return azar.elegirPorPeso(genesDe(NOMBRES_OJOS, deRaiz().ojos)).valor; }

  const rizoDe = (x: Raiz) => azar.elegirPorPeso(x.rizo.map((peso, valor) => ({ peso, valor }))).valor;
  const rizo = fijos.rizo ?? acotar(a && b ? (a.rizo + b.rizo) / 2 + azar.normal(0.38) : lista.reduce((n, x) => n + (rizoDe(x.raiz) * x.peso) / 100, 0), 0, 3);
  const suyo = { ...PEINADOS_DE[sexo] };
  for (const p of rizo === 3 ? NO_MUY_RIZADO : SOLO_MUY_RIZADO) delete suyo[p];

  // Quien tiene padres muy distintos puede salir más a uno que a otro.
  const piel = a && b ? (a.piel + b.piel) / 2 + azar.normal(3 + Math.abs(a.piel - b.piel) * 0.13) : segun(raices, (x) => x.piel[0]) + azar.normal(segun(raices, (x) => x.piel[1]));
  // La altura se calcula como si todos fueran hombres y al final se ajusta.
  const media = segun(raices, (x) => x.altura) + ajusteAltura(de.paisId), comoHombre = (x: Aspecto, i: number) => (x.sexoAltura ?? (i === 0 ? 'mujer' : 'hombre')) === 'mujer' ? x.altura / ELLA : x.altura;
  const alto = a && b ? media + ((comoHombre(a, 0) + comoHombre(b, 1)) / 2 - media) * 0.8 + azar.normal(4.6) : media + azar.normal(6.4);
  const vello = segun(raices, (x) => x.vello), complexion = segun(raices, (x) => x.complexion), cara = RASGOS_CARA.map(() => 0);
  for (const x of lista) for (const [k, v] of x.raiz.cara) cara[k] = cara[k]! + (v * x.peso) / 100;

  const nuevo: Aspecto = {
    raices, genes, origen: formaDe(raices),
    piel: acotar(piel, 0, 100),
    pelo: domina(NOMBRES_PELO, genes.pelo),
    ojos: domina(NOMBRES_OJOS, genes.ojos),
    rizo,
    altura: acotar(alto * (sexo === 'mujer' ? ELLA : 1), 138, 212),
    peinado: azar.elegirPorPeso(Object.entries(suyo).map(([valor, peso]) => ({ valor: valor as Peinado, peso: peso! }))).valor,
    barba: azar.elegirPorPeso(Object.entries(BARBAS_DE).map(([valor, peso]) => ({ valor: valor as Barba, peso: valor === 'afeitado' ? peso : peso * vello }))).valor,
    ceja: a && b && azar.ocurre(0.86) ? azar.elegir([a, b]).ceja : azar.entero(0, CEJAS - 1),
    // Cada rasgo tira a uno de los padres, con algo de los dos y un poco propio.
    rasgos: RASGOS_CARA.map((_, i) => {
      if (!a || !b) return acotar(cara[i]! + azar.normal(38), -100, 100);
      const t = 0.5 + azar.normal(0.32);
      return acotar(a.rasgos[i]! * t + b.rasgos[i]! * (1 - t) + azar.normal(17), -100, 100);
    }),
    peso: acotar((a && b ? (a.peso + b.peso) / 3 + complexion / 3 : complexion) + azar.normal(30), -80, 100),
    calvicie: Math.round(100 * Math.min(1, Math.max(0, a && b ? (a.calvicie + b.calvicie) / 2 + azar.normal(0.22) : azar.decimal() * (0.55 + 0.45 * vello)))) / 100,
    pecas: acotar(a && b ? (a.pecas + b.pecas) / 2 + azar.normal(16) : segun(raices, (x) => x.pecas) + azar.normal(30), 0, 100),
    gafas: azar.ocurre(0.24) ? azar.entero(1, 4) : 0,
    semilla: azar.entero(0, 65535),
    gracia: acotar((a && b ? 50 + ((a.gracia + b.gracia) / 2 - 50) * 0.7 : 50) + azar.normal(15), 5, 98),
    estilo: azar.elegirPorPeso(Object.entries(ESTILOS).map(([valor, x]) => ({ valor: valor as Estilo, peso: x.peso }))).valor,
    ...fijos,
  };
  return { ...nuevo, genes: coherentes(nuevo) };
}

/** Si el color se ha elegido a mano, los genes lo acompañan para que los hijos puedan heredarlo. */
export function coherentes({ genes, pelo, ojos }: Aspecto): Aspecto['genes'] {
  const natural = naturalDe(pelo);
  return {
    pelo: domina(NOMBRES_PELO, genes.pelo) === natural || 'tinte' in PELOS[pelo] ? genes.pelo : [natural, natural],
    ojos: domina(NOMBRES_OJOS, genes.ojos) === ojos ? genes.ojos : [ojos, ojos],
  };
}

/**
 * Rasgos de un pariente que ya vivía cuando nace alguien con la cara elegida, para que la familia se parezca.
 * Si quien nace es mezcla de dos poblaciones, cada rama de la familia viene de una.
 */
export function pariente(azar: Azar, yo: Partial<Aspecto> | undefined, directo: boolean, rama: 0 | 1): Partial<Aspecto> | undefined {
  if (!yo?.raices || yo.piel === undefined) return undefined;
  const ids = Object.keys(yo.raices) as IdRaiz[], raices: Raices = ids.length === 2 && Math.abs(yo.raices[ids[0]!]! - 50) <= 15 ? { [ids[rama]!]: 100 } : yo.raices;
  const comun: Partial<Aspecto> = { raices, piel: acotar(yo.piel + segun(raices, (x) => x.piel[0]) - segun(yo.raices, (x) => x.piel[0]) + azar.normal(4), 0, 100) };
  if (!directo) return comun;
  if (yo.genes && yo.pelo && yo.ojos) {
    // De cada progenitor viene uno de sus dos genes; el otro es suyo.
    const g = coherentes(yo as Aspecto), propio = sortearAspecto(azar, 'mujer', [], { raices }).genes;
    comun.genes = { pelo: [g.pelo[rama], propio.pelo[0]], ojos: [g.ojos[rama], propio.ojos[0]] };
  }
  if (yo.rizo !== undefined && (ids.length < 2 || raices === yo.raices)) comun.rizo = yo.rizo;
  if (yo.ceja !== undefined && azar.ocurre(0.65)) comun.ceja = yo.ceja;
  if (yo.altura !== undefined && yo.sexoAltura) comun.altura = acotar((yo.sexoAltura === 'mujer' ? yo.altura / ELLA : yo.altura) * (rama === 0 ? ELLA : 1) + azar.normal(4), 138, 212);
  if (yo.rasgos) comun.rasgos = yo.rasgos.map((v) => acotar(v * 0.75 + azar.normal(24), -100, 100));
  return comun;
}

/** Un color teñido deja en la herencia un castaño corriente. */
const naturalDe = (pelo: Pelo): Pelo => ('tinte' in PELOS[pelo] ? 'castanoOscuro' : pelo);

/** Parte de la altura adulta que se tiene a cada edad. Las niñas dan el estirón antes. */
const CRECE: Record<Sexo, [edad: number, parte: number][]> = {
  hombre: [[0, 0.287], [1, 0.43], [2, 0.5], [4, 0.585], [6, 0.66], [8, 0.73], [10, 0.785], [12, 0.85], [13, 0.89], [14, 0.93], [15, 0.96], [16, 0.98], [18, 1]],
  mujer: [[0, 0.303], [1, 0.453], [2, 0.53], [4, 0.625], [6, 0.71], [8, 0.785], [10, 0.852], [11, 0.893], [12, 0.932], [13, 0.965], [14, 0.985], [16, 1]],
};
/** Centímetros a una edad. A partir de los cincuenta se encoge un poco. */
export function estatura(a: Aspecto, sexo: Sexo, edad: number): number {
  const c = CRECE[sexo], i = c.findIndex(([e]) => e >= edad);
  if (i < 0) return Math.round(a.altura * (1 - Math.max(0, edad - 50) * 0.0006));
  if (i === 0) return Math.round(a.altura * c[0]![1]);
  const [e0, p0] = c[i - 1]!, [e1, p1] = c[i]!;
  return Math.round(a.altura * (p0 + ((p1 - p0) * (edad - e0)) / (e1 - e0)));
}
export const enMetros = (cm: number) => `${(cm / 100).toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} m`;
export const complexionDe = (a: Aspecto) => (a.peso < -45 ? 'Muy delgada' : a.peso < -15 ? 'Delgada' : a.peso < 20 ? 'Media' : a.peso < 55 ? 'Robusta' : 'Muy robusta');
/** «Mediterráneo, 75 %; Andes, 25 %», de más a menos. */
export const raicesDe = (a: Aspecto) => partes(a.raices).sort((x, y) => y.peso - x.peso).map((x) => ({ nombre: x.raiz.nombre, parte: Math.round(x.peso) })).filter((x) => x.parte >= 3);

export const aspecto: Sistema = {
  id: 'aspecto',
  iniciar: ({ mundo }) => void (mundo.datos.aspecto = {}),
  nace({ mundo, azar }, p, opciones) {
    const padres = sangreDe(p).map((id) => ({ ...mundo.datos.aspecto[id]!, sexoAltura: persona(mundo, id).sexo }));
    // Quien llega por adopción viene de cualquier familia del lugar.
    const cultura = p.adoptado ? sortearCultura(azar, p.paisId, p.ciudadId) : culturaDe(p);
    mundo.datos.aspecto[p.id] = sortearAspecto(azar, p.sexo, padres, opciones.aspecto, { cultura, paisId: p.paisId, ciudadId: p.ciudadId });
  },
  olvida: ({ mundo }, id) => void delete mundo.datos.aspecto[id],
};
