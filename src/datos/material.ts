/** Lo que hay que tener para practicar algunas aficiones, y lo que se pide en casa siendo menor. */
import { AFICIONES, aficionPorId } from './aficiones';
import type { FichaObjeto } from './objetos';
import { VARIANTES, varianteDe } from './variantes';

/** Qué dibujos de la tienda valen para cada instrumento. Los que no figuran se llaman igual. */
const FORMAS_DE: Record<string, string[]> = { piano: ['piano', 'pianocola'], violonchelo: ['chelo'] };
/** Lo que no es música: qué hace falta y cómo se llama. */
const APARTE: Record<string, [forma: string, nombre: string]> = { ciclismo: ['bicicleta', 'una bicicleta'], astronomia: ['telescopio', 'un telescopio'], dj: ['mesadj', 'una mesa de DJ'] };
const FEMENINOS = new Set(['guitarra', 'electrica', 'bateria', 'viola', 'flauta', 'trompeta', 'armonica', 'arpa']);

/** Una afición con su instrumento, si es música. */
export interface Practicable { aficion: string; estilo?: string }
const DE_FORMA = new Map<string, Practicable>([
  ...VARIANTES.musica!.flatMap((v) => (FORMAS_DE[v.id] ?? [v.id]).map((f): [string, Practicable] => [f, { aficion: 'musica', estilo: v.id }])),
  ...Object.entries(APARTE).map(([aficion, [f]]): [string, Practicable] => [f, { aficion }]),
]);

/** Para qué afición sirve un objeto, si es de los que se usan para practicar. */
export const paraPracticar = (f: Pick<FichaObjeto, 'pinta' | 'grupo'>): Practicable | null => (f.grupo === 'Instrumentos' || f.grupo === 'Material' ? DE_FORMA.get(f.pinta?.[0] ?? '') ?? null : null);
export const haceFalta = (aficion: string) => aficion === 'musica' || aficion in APARTE;
export const sirvePara = (f: FichaObjeto, aficion: string, estilo?: string): boolean => { const p = paraPracticar(f); return !!p && p.aficion === aficion && (!estilo || !p.estilo || p.estilo === estilo); };
/** «un violín», «una bicicleta». */
export function unMaterial(aficion: string, estilo?: string): string {
  if (APARTE[aficion]) return APARTE[aficion][1];
  return estilo ? `${FEMENINOS.has(estilo) ? 'una' : 'un'} ${varianteDe(`${aficion}:${estilo}`)!.nombre.toLowerCase()}` : 'un instrumento';
}

/** Familias de instrumentos y de material, para ordenar la tienda. */
export const FAMILIAS: Record<'Instrumentos' | 'Material', [id: string, nombre: string, formas: string[]][]> = {
  Instrumentos: [
    ['cuerda', 'De cuerda', ['guitarra', 'electrica', 'bajo', 'ukelele', 'banjo', 'violin', 'viola', 'chelo', 'contrabajo', 'arpa']],
    ['viento', 'De viento', ['flauta', 'clarinete', 'saxofon', 'trompeta', 'trombon', 'armonica']],
    ['teclas', 'De teclas', ['piano', 'pianocola', 'teclado', 'acordeon']],
    ['percusion', 'De percusión', ['bateria', 'cajon', 'tambor', 'xilofono']],
  ],
  Material: [['bicicleta', 'Bicicletas', ['bicicleta']], ['telescopio', 'Telescopios', ['telescopio']], ['mesadj', 'Mesas de DJ', ['mesadj']]],
};

/** Por debajo de este estado ya no se puede usar; por debajo del otro, se aprende más despacio. */
export const ROTO = 15, GASTADO = 50;
/** Puntos de estado que se van cada vez que se practica. */
export const GASTO_USO: [min: number, max: number] = [1, 3];
/** Lo que cunde practicar con algo en ese estado y de esa calidad. */
export const cundeCon = (estado: number, calidad: number) => (0.94 + calidad * 0.04) * (estado >= GASTADO ? 1 : 0.6 + ((estado - ROTO) / (GASTADO - ROTO)) * 0.4);
/** Con un instrumento prestado, en clase, se avanza más despacio. */
export const PRESTADO = 0.65;

// ---------- Permiso de casa ----------

/** Las que se hacen en casa, en el parque o en el colegio: no hay que pedir nada. El resto pide apuntarse. */
const LIBRES = new Set(['musica', 'dibujo', 'cocina', 'escritura', 'manualidades', 'costura', 'correr', 'futbol', 'baloncesto', 'voleibol', 'baile', 'coro', 'fotografia', 'lectura', 'ajedrez', 'idiomas', 'videojuegos', 'magia', 'inventos', 'debate', 'mercadillo', 'huerto', 'aves', 'ciclismo', 'astronomia', 'dj', 'deporte', 'yoga', 'senderismo', 'pesca']);
/** Se aprenden haciéndolas: no hay clases de esto. */
const SIN_CLASES = new Set(['lectura', 'videojuegos', 'aves', 'mercadillo']);
export const hayClases = (aficion: string) => !SIN_CLASES.has(aficion);
export const pidePermiso = (aficion: string) => !LIBRES.has(aficion);
export const APUNTARSE = AFICIONES.filter((a) => pidePermiso(a.id)).map((a) => a.id);
/** Cuánto asusta en casa, de 0 a 1. */
export const PELIGRO: Record<string, number> = { motos: 0.4, boxeo: 0.32, kickboxing: 0.3, muaythai: 0.32, karts: 0.22, rugby: 0.12, lucha: 0.12, artes: 0.06, jiujitsu: 0.06, escalada: 0.12, surf: 0.1, esqui: 0.08, hipica: 0.08 };
/** Lo que puede gastar tu familia de una vez en un regalo así, en precios de España. */
export const PRESUPUESTO = { apurada: 80, justa: 230, normal: 1100, holgada: 7000 } as const;
export const costeAnual = (aficion: string) => aficionPorId(aficion).coste;
