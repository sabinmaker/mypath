import { medioDe } from '../../datos/vehiculos';
import type { TipoPieza } from '../../datos/coleccion';
import { objetoPorId } from '../../datos/objetos';
import { NOMBRE_VIVIENDA } from '../../datos/precios';
import { edadDe, protagonista } from '../../motor/consultas';
import type { Mundo } from '../../motor/tipos';
import { enFilas, enPrision } from '../../sistemas/ausencia';
import { esReal } from '../../sistemas/corona';
import { adultosEnCasa } from '../../sistemas/hijos';
import { custodiaDe } from '../../sistemas/descendencia';
import { conviviente } from '../../sistemas/dinero';
import { hermanosDe, hijosDe, parejaActual } from '../../sistemas/parentesco';
import { describirCasa, hogar, pisoAlquilado } from '../../sistemas/viviendas';
import { animal, cuadro, en, farol, flores, l, libros, o, p, planta, r, serie } from './formas';

export type Sala = 'salon' | 'cocina' | 'dormitorio' | 'ninos' | 'cosas' | 'garaje' | 'jardin' | 'terraza';
/** Lienzo de 300 × 190: la gente va entre el fondo y el frente, que tapa todo el ancho desde y = 146. */
export const SALAS: Record<Sala, { nombre: string; plazas: number; animales: number; fondo: string; frente: string }> = {
  salon: { nombre: 'Salón', plazas: 3, animales: 1, fondo: r(-200, 0, 700, 190, '#f4deb0') + r(-200, 140, 700, 50, '#b98d62') + r(-4, 40, 48, 100, '#7a5135', 3) + serie(2, (i) => libros(1, 50 + i * 44, 3)) + cuadro(120, 18, 62, 34) + l('M274 140V52', '#46596b', 4) + p('M250 56H298L288 26H260Z', '#ffe07a'), frente: r(20, 140, 260, 50, '#2e8f86', 12) + r(6, 130, 28, 60, '#23756d', 12) + r(266, 130, 28, 60, '#23756d', 12) + r(-200, 176, 700, 14, '#a07650') },
  cocina: { nombre: 'Cocina', plazas: 2, animales: 1, fondo: r(-200, 0, 700, 190, '#cfe3cd') + r(-200, 140, 700, 50, '#d9dfe2') + r(6, 14, 90, 38, '#fff', 3) + r(50, 14, 2, 38, '#c9d6df') + r(204, 14, 90, 38, '#fff', 3) + r(248, 14, 2, 38, '#c9d6df') + r(250, 66, 44, 80, '#e7eef2', 4) + l('M258 84V106', '#8896a4', 3) + farol(150, 34), frente: r(-10, 146, 320, 44, '#4d7f73', 3) + r(-14, 140, 328, 9, '#f8fbfe', 3) + en(150, 140, 1, o(0, -3, 17, 5, '#fff') + o(-6, -9, 7, 6, '#d8434e') + o(6, -8, 6, 6, '#7fae6a')) },
  dormitorio: { nombre: 'Dormitorio', plazas: 2, animales: 1, fondo: r(-200, 0, 700, 190, '#b9d3ea') + r(-200, 140, 700, 50, '#a07650') + r(108, 12, 84, 56, '#24466b', 3) + o(172, 28, 8, 8, '#fdf3cf') + r(98, 8, 14, 74, '#e9875f', 3) + r(188, 8, 14, 74, '#e9875f', 3) + r(246, 100, 40, 46, '#8b6443', 3) + p('M250 82H282L275 62H257Z', '#ffe07a') + l('M266 100V82', '#46596b', 3), frente: r(20, 144, 260, 46, '#5d7fb5', 10) + r(20, 142, 260, 12, '#e6edf6', 6) + serie(5, (i) => o(50 + i * 50, 172, 5, 5, '#86a3d1')) },
  ninos: { nombre: 'Cuarto', plazas: 2, animales: 0, fondo: r(-200, 0, 700, 190, '#f6d1c4') + r(-200, 140, 700, 50, '#c79a6a') + serie(9, (i) => p(`M${-40 + i * 44} ${10 + (i % 2) * 3}h26l-13 18Z`, ['#f0c04f', '#5d7fb5', '#e2574c', '#3f8f63'][i % 4]!)) + r(8, 46, 50, 40, '#fff', 2) + p('M12 82L26 60L36 72L44 66L54 82Z', '#79b67b') + r(236, 78, 56, 66, '#5d7fb5', 4) + libros(242, 100, 3) + o(280, 90, 7, 7, '#e2574c') + en(246, 78, 0.5, animal('conejo')), frente: r(20, 146, 260, 44, '#e3b27a', 4) + r(14, 142, 272, 8, '#f0c898', 3) + serie(3, (i) => r(120 + i * 16, 130 - (i % 2) * 2, 13, 13, ['#e2574c', '#f0c04f', '#5d7fb5'][i]!, 2)) },
  cosas: { nombre: 'Lo que has reunido', plazas: 0, animales: 0, fondo: r(-200, 0, 700, 190, '#d9c9e6') + r(-200, 150, 700, 40, '#8b6443') + r(-200, 146, 700, 7, '#a5703f') + serie(4, (i) => p(`M${10 + i * 76} 0L${-8 + i * 76} 60H${58 + i * 76}L${40 + i * 76} 0Z`, '#ffffff40')), frente: '' },
  garaje: { nombre: 'Garaje', plazas: 0, animales: 0, fondo: r(-200, 0, 700, 190, '#8a98a5') + r(-200, 150, 700, 40, '#5f6d79') + serie(5, (i) => r(-200, 12 + i * 20, 700, 2, '#7b8996')) + r(12, 40, 70, 5, '#5b4630') + serie(4, (i) => r(16 + i * 16, 24, 11, 16, ['#e2574c', '#f0c04f', '#2e8f86', '#fff'][i]!, 2)), frente: '' },
  jardin: { nombre: 'Jardín', plazas: 2, animales: 2, fondo: r(-200, 0, 700, 190, '#a9d6f0') + p('M-200 100Q150 70 500 104V190H-200Z', '#8fc58b') + serie(24, (i) => r(-180 + i * 28, 78, 14, 60, '#fff', 3)) + r(-200, 92, 700, 7, '#fff') + o(40, 60, 38, 36, '#3f8f63') + r(35, 90, 10, 50, '#6b4a3a') + flores(262, 140, 0.8), frente: r(-200, 142, 700, 48, '#5bab5f') + serie(14, (i) => o(-60 + i * 32, 158 + (i % 3) * 10, 3, 3, i % 2 ? '#fff' : '#ffe07a')) },
  terraza: { nombre: 'Terraza', plazas: 2, animales: 1, fondo: r(-200, 0, 700, 190, '#8cc4ee') + serie(16, (i) => r(-180 + i * 42, 70 + (i * 37) % 40, 34, 90, i % 2 ? '#6ea0c4' : '#7fb0d2')) + planta(24, 146, 0.8) + planta(278, 146, 0.7), frente: r(-200, 140, 700, 50, '#d9c4a3') + r(-200, 136, 700, 8, '#fff3df') },
};
/** Marcas de una casa a la que le hace falta una obra. */
export const GRIETAS = l('M60 0L72 22L62 38L76 58M232 0L222 18L234 34', '#0000004d', 2.500) + o(200, 8, 26, 12, '#6b543330');

export interface CosaTuya { clave: string; nombre: string; pieza: TipoPieza | 'joya' | 'regalo' }
export interface Hogar {
  donde: 'casa' | 'celda' | 'cuartel';
  titulo: string;
  tejado: 'casa' | 'bloque' | 'palacio';
  gastada: boolean;
  salas: { sala: Sala; gente: string[]; animales: number[] }[];
  /** Quien vive aquí y no cabe en el dibujo. */
  resto: number;
  cosas: CosaTuya[];
}

/** Con quién compartes techo ahora mismo. */
export function convivientes(mundo: Mundo): { mayores: string[]; pequenos: string[] } {
  const yo = protagonista(mundo), aqui = (p: { fallecimiento: unknown; ciudadId: string }) => !p.fallecimiento && p.ciudadId === yo.ciudadId;
  const mayores: string[] = [], pequenos: string[] = [];
  const pareja = conviviente(mundo);
  if (pareja) mayores.push(pareja);
  if (mundo.datos.dinero.vivienda === 'familia') {
    const padres = yo.progenitores.map((id) => mundo.personas[id]!).filter(aqui), juntos = padres.length < 2 || [padres[1]!.id].includes(((x) => (x ? (x.a === padres[0]!.id ? x.b : x.a) : ''))(parejaActual(mundo, padres[0]!.id)));
    mayores.push(...(juntos ? padres : padres.slice(0, 1)).map((x) => x.id));
    if (padres.length) pequenos.push(...hermanosDe(mundo, yo.id).filter((h) => aqui(h) && edadDe(mundo, h) < 20).map((h) => h.id));
  }
  pequenos.push(...hijosDe(mundo, yo.id).filter((h) => aqui(h) && edadDe(mundo, h) < 18 && custodiaDe(mundo, h.id) !== 'otro').map((h) => h.id));
  if (mundo.datos.dinero.vivienda !== 'familia') mayores.push(...adultosEnCasa(mundo).map((h) => h.id));
  return { mayores, pequenos };
}

export function tuHogar(mundo: Mundo): Hogar {
  const yo = protagonista(mundo), edad = edadDe(mundo, yo), { vivienda } = mundo.datos.dinero, casa = vivienda === 'propia' ? hogar(mundo) : pisoAlquilado(mundo);
  const cosas: CosaTuya[] = [
    ...mundo.datos.coleccion.piezas.map((x) => ({ clave: `p${x.id}`, nombre: x.nombre, pieza: x.tipo })),
    ...mundo.datos.bienes.objetos.map((x) => { const f = objetoPorId(x.ficha); return { clave: `o${x.id}`, nombre: f.nombre, pieza: (f.clase === 'reloj' ? 'reloj' : f.grupo === 'Instrumentos' ? 'instrumento' : f.grupo === 'Coleccionables' ? 'cromo' : f.grupo === 'Antiguos' ? 'mueble' : f.grupo === 'Regalos' ? 'regalo' : 'joya') as CosaTuya['pieza'] }; }),
  ];
  const nada = { salas: [], resto: 0, cosas: [], gastada: false, tejado: 'bloque' as const };
  if (enPrision(mundo)) return { ...nada, donde: 'celda', titulo: mundo.datos.justicia.condena?.centro === 'menores' ? 'Tu cuarto en el centro de menores' : 'Tu celda' };
  if (enFilas(mundo)) return { ...nada, donde: 'cuartel', titulo: 'Duermes en el cuartel' };

  const { mayores, pequenos } = convivientes(mundo), palacio = vivienda === 'familia' && esReal(mundo), grande = casa ? ['chalet', 'adosado', 'rural', 'mansion'].includes(casa.tipo) : vivienda === 'familia' || vivienda === 'pareja';
  const nombres: Sala[] = ['salon', 'cocina'];
  if (!(casa?.tipo === 'estudio')) nombres.splice(1, 0, 'dormitorio');
  if (pequenos.length || edad < 14) nombres.push('ninos');
  if ((casa && ['chalet', 'rural', 'mansion'].includes(casa.tipo)) || palacio) nombres.push('jardin');
  if (casa?.tipo === 'atico') nombres.push('terraza');
  if (cosas.length) nombres.push('cosas');
  if (mundo.datos.bienes.vehiculos.some((v) => medioDe(v.modelo) === 'tierra')) nombres.push('garaje');

  const salas = nombres.map((sala) => ({ sala, gente: [] as string[], animales: [] as number[] }));
  const poner = (id: string, orden: Sala[]) => { const s = orden.map((x) => salas.find((y) => y.sala === x)).find((x) => x && x.gente.length < SALAS[x.sala].plazas); if (s) s.gente.push(id); return !!s; };
  let resto = 0;
  if (!poner(yo.id, edad < 14 ? ['ninos'] : ['salon'])) resto++;
  for (const id of mayores) if (!poner(id, ['salon', 'cocina', 'dormitorio', 'jardin', 'terraza'])) resto++;
  for (const id of pequenos) if (!poner(id, ['ninos', 'jardin', 'terraza', 'dormitorio', 'cocina', 'salon'])) resto++;
  for (const m of mundo.datos.mascotas.tuyas) { const s = (['jardin', 'salon', 'cocina', 'dormitorio', 'terraza'] as Sala[]).map((x) => salas.find((y) => y.sala === x)).find((x) => x && x.animales.length < SALAS[x.sala].animales); if (s) s.animales.push(m.id); else resto++; }
  return { donde: 'casa', titulo: palacio ? 'Vives en palacio' : casa ? describirCasa(casa) : NOMBRE_VIVIENDA[vivienda], tejado: palacio ? 'palacio' : grande ? 'casa' : 'bloque', gastada: !!casa && casa.estado < 40, salas, resto, cosas };
}
