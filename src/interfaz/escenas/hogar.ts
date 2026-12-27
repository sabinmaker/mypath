/** Lo que se ve de tu casa: qué habitaciones hay, quién está en cada una y cómo se reparten por plantas. */
import { objetoPorId } from '../../datos/objetos';
import type { TipoPieza } from '../../datos/coleccion';
import { NOMBRE_VIVIENDA } from '../../datos/precios';
import { DECORABLES, type Cuarto, type Estilo } from '../../datos/interior';
import { cosa, dentro } from '../../dibujos/cosas.mjs';
import { edadDe, persona, protagonista } from '../../motor/consultas';
import type { Mundo } from '../../motor/tipos';
import { enFilas, enPrision } from '../../sistemas/ausencia';
import { esReal } from '../../sistemas/corona';
import { casaActual, convivientes, cuartosDe, estiloDe, huespedDe } from '../../sistemas/interior';
import { describirCasa } from '../../sistemas/viviendas';
import { dibujoObjeto } from './objetos';

const PINTA: Record<TipoPieza, [string, string]> = { cuadro: ['cuadro', '#3d6f8a'], moneda: ['monedaoro', '#c79a3a'], reloj: ['relojmesa', '#8a5a34'], libro: ['libro', '#7a3b34'], juguete: ['cochejuguete', '#b5483a'], instrumento: ['violin', '#a5622f'], cromo: ['cromos', '#3f7f9a'], mueble: ['baul', '#7f5531'] };
/** Una pieza de colección, sobre su paño. */
export const dibujoPieza = (t: TipoPieza) => cosa(...PINTA[t]);
export const piezaSuelta = (t: TipoPieza) => dentro(...PINTA[t]);

/** Metros de ancho de cada una; luego se ajustan para llenar la planta. */
const ANCHO: Partial<Record<Cuarto, number>> = { salon: 4.3, cocina: 3, dormitorio: 3.7, ninos: 3.7, garaje: 3.5, jardin: 4.4, terraza: 3.9, cosas: 3.6 };
const PLAZAS: Partial<Record<Cuarto, number>> = { salon: 3, cocina: 2, dormitorio: 2, ninos: 3, jardin: 4, terraza: 3, invitados: 1, gimnasio: 1, musica: 1, despacho: 1, biblioteca: 1, bebe: 1 };
const DE_ABAJO: Cuarto[] = ['salon', 'cocina', 'garaje', 'jardin'];

export interface CuartoVisto { cuarto: Cuarto; estilo: Estilo | null; gente: string[]; animales: number[]; /** Ancho en metros. */ ancho: number }
export interface Hogar {
  donde: 'casa' | 'celda' | 'cuartel';
  titulo: string;
  tejado: 'casa' | 'bloque' | 'palacio';
  /** De arriba abajo. */
  plantas: CuartoVisto[][];
  /** Ancho de las plantas, en centésimas de metro. */
  ancho: number;
  /** Lo reunido, para la vitrina. */
  cosas: { clave: string; nombre: string; dibujo: () => string }[];
}
/** Lo que separa una habitación de otra. */
export const MURO = 12;

export function tuHogar(mundo: Mundo, estrecha = false): Hogar {
  const yo = protagonista(mundo), edad = edadDe(mundo, yo), { vivienda } = mundo.datos.dinero, casa = casaActual(mundo), { coleccion, bienes, mascotas } = mundo.datos;
  const nada = { plantas: [], ancho: 0, cosas: [], tejado: 'bloque' as const };
  if (enPrision(mundo)) return { ...nada, donde: 'celda', titulo: mundo.datos.justicia.condena?.centro === 'menores' ? 'Tu cuarto en el centro de menores' : 'Tu celda' };
  if (enFilas(mundo)) return { ...nada, donde: 'cuartel', titulo: 'Duermes en el cuartel' };

  const hay = cuartosDe(mundo), vistos: CuartoVisto[] = hay.map((cuarto) => ({ cuarto, estilo: DECORABLES.includes(cuarto) ? estiloDe(mundo, cuarto) : null, gente: [], animales: [], ancho: ANCHO[cuarto] ?? 3.4 }));
  const de = (c: Cuarto) => vistos.find((x) => x.cuarto === c), poner = (id: string, orden: Cuarto[]) => { const s = orden.map(de).find((x) => x && x.gente.length < (PLAZAS[x.cuarto] ?? 0)); s?.gente.push(id); };
  const { mayores, pequenos } = convivientes(mundo), huesped = huespedDe(mundo), e = (id: string) => edadDe(mundo, persona(mundo, id));
  poner(yo.id, edad < 14 ? ['ninos', 'salon'] : ['salon']);
  for (const id of mayores) poner(id, id === huesped ? ['invitados', 'salon', 'cocina'] : ['cocina', 'salon', 'jardin', 'terraza', 'dormitorio']);
  for (const id of pequenos) poner(id, [...(e(id) < 3 ? ['bebe' as const] : []), 'ninos', 'jardin', 'terraza', 'dormitorio', 'cocina', 'salon']);
  for (const m of mascotas.tuyas) (['salon', 'dormitorio', 'jardin', 'cocina', 'terraza'] as Cuarto[]).map(de).find((x) => x && x.animales.length < (x.cuarto === 'jardin' ? 2 : 1))?.animales.push(m.id);

  // Arriba, los dormitorios y lo que hayas montado; abajo, donde se hace la vida. Las plantas quedan parejas.
  const orden = [...vistos.filter((x) => !DE_ABAJO.includes(x.cuarto)).sort((a, b) => Number(b.cuarto === 'terraza') - Number(a.cuarto === 'terraza')), ...vistos.filter((x) => DE_ABAJO.includes(x.cuarto))];
  const porPlanta = estrecha ? 2 : orden.length > 8 ? 4 : 3, n = Math.ceil(orden.length / porPlanta), plantas: CuartoVisto[][] = [];
  for (let i = 0, k = 0; i < n; i++) { const van = Math.floor((orden.length + i) / n); plantas.push(orden.slice(k, k + van)); k += van; }
  const ancho = estrecha ? 700 : porPlanta === 4 ? 1420 : n === 1 && orden.length === 2 ? 760 : 1074;
  for (const p of plantas) { const suma = p.reduce((a, x) => a + x.ancho, 0), util = (ancho - MURO * (p.length - 1)) / 100; for (const x of p) x.ancho = Math.round((x.ancho * util * 100) / suma) / 100; }

  const palacio = vivienda === 'familia' && esReal(mundo), grande = casa ? ['chalet', 'adosado', 'rural', 'mansion'].includes(casa.tipo) : vivienda === 'familia' || vivienda === 'pareja';
  return {
    donde: 'casa', titulo: palacio ? 'Vives en palacio' : casa ? describirCasa(casa) : NOMBRE_VIVIENDA[vivienda], tejado: palacio ? 'palacio' : grande ? 'casa' : 'bloque', plantas, ancho,
    cosas: [
      ...coleccion.piezas.map((x) => ({ clave: `p${x.id}`, nombre: x.nombre, dibujo: () => dibujoPieza(x.tipo) })),
      ...bienes.objetos.map((x) => { const f = objetoPorId(x.ficha); return { clave: `o${x.id}`, nombre: f.nombre, dibujo: () => dibujoObjeto(f) }; }),
    ],
  };
}
