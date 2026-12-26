import type { Sector } from './oficios';

/** Idiomas parecidos entre sí: se aprenden antes si ya se habla uno del grupo. */
const GRUPOS = [
  ['español', 'portugués', 'italiano', 'francés', 'rumano', 'catalán'],
  ['inglés', 'alemán', 'neerlandés', 'sueco', 'danés', 'noruego', 'islandés'],
  ['ruso', 'ucraniano', 'polaco', 'checo', 'eslovaco', 'búlgaro', 'serbio', 'croata', 'bosnio', 'esloveno', 'macedonio'],
  ['hindi', 'urdu', 'bengalí', 'nepalí', 'cingalés', 'maldivo'],
  ['indonesio', 'malayo', 'filipino'],
  ['turco', 'kazajo', 'azerí', 'uzbeko', 'turkmeno', 'kirguís'],
  ['persa', 'tayiko'],
  ['tailandés', 'lao'],
  ['amhárico', 'tigriña'],
];
export const parecidos = (a: string, b: string) => a !== b && GRUPOS.some((g) => g.includes(a) && g.includes(b));
export const nivelIdioma = (n: number) => (n >= 95 ? 'Lo hablas como cualquiera' : n >= 75 ? 'Lo hablas con soltura' : n >= 50 ? 'Te defiendes bien' : n >= 25 ? 'Te haces entender' : n >= 8 ? 'Sabes cuatro frases' : 'No lo hablas');

/** Cuánto sirve el inglés en lugar del idioma del país, de 0 a 1, según el sector. */
const INGLES: Partial<Record<Sector, number>> = {
  tecnologia: 1, ciencia: 1, ingenieria: 0.9, turismo: 0.9, deporte: 0.85, finanzas: 0.75, arte: 0.7, campo: 0.7, construccion: 0.65, industria: 0.65, hosteleria: 0.65, transporte: 0.55,
  tecnicos: 0.5, oficina: 0.5, comunicacion: 0.4, sanidad: 0.4, educacion: 0.4, servicios: 0.4, comercio: 0.35, cuidados: 0.25, seguridad: 0.25, politica: 0, publico: 0.1, derecho: 0.1,
};
/** Oficios que se salen de lo normal en su sector. */
const INGLES_OFICIO: Record<string, number> = { piloto: 1, controladorAereo: 1, tripulante: 1, marinero: 0.9, profesorUniversidad: 0.9, modelo: 0.85, disenador: 0.85, consultor: 0.8, jefeProyectos: 0.8, traductor: 0.2, actor: 0.3, escritor: 0.3, comico: 0.2, topografo: 0.7 };
/** Trabajos en los que casi no hace falta hablar: cuentan como si supieras un poco del idioma. */
const SIN_HABLAR: Partial<Record<Sector, number>> = { campo: 50, construccion: 50, industria: 50, tecnicos: 30, transporte: 30 };
const SIN_HABLAR_OFICIO: Record<string, number> = { limpiezaHotel: 55, limpiador: 55, ayudanteCocina: 55, reponedor: 45, mozo: 55, repartidor: 45, bailarin: 50, musico: 45, artista: 50 };
/** Países donde el inglés es oficial o se usa en los estudios y las empresas, y países donde casi todo el mundo lo habla. */
const CON_INGLES = new Set(['pk', 'in', 'ph', 'ke', 'tz', 'rw', 'cm', 'er', 'lk', 'my', 'ae', 'qa', 'bh', 'kw', 'mt', 'so', 'sd']);
const SE_DEFIENDEN = new Set(['nl', 'se', 'no', 'dk', 'fi', 'is', 'de', 'at', 'ch', 'be', 'lu', 'cy', 'il', 'ee', 'si', 'bd', 'np', 'et', 'jo', 'om', 'sr', 'bn', 'pt', 'hr', 'gr']);
export const sirveIngles = (paisId: string, oficio: { id: string; sector: Sector }) => Math.min(1, (INGLES_OFICIO[oficio.id] ?? INGLES[oficio.sector] ?? 0) + (CON_INGLES.has(paisId) ? 0.3 : SE_DEFIENDEN.has(paisId) ? 0.12 : 0));
export const sinHablar = (oficio: { id: string; sector: Sector }) => SIN_HABLAR_OFICIO[oficio.id] ?? SIN_HABLAR[oficio.sector] ?? 0;
