/** El taller: de unas pocas formas, metales y piedras salen cientos de joyas distintas. Cada año el escaparate enseña unas cuantas. */
import type { ClaseObjeto, FichaObjeto } from './objetos';

export type Metal = 'acero' | 'titanio' | 'plata' | 'oro' | 'rosa' | 'blanco' | 'platino' | 'cuero' | 'vidrio' | 'esmalte';
export type Gema = 'circonita' | 'onix' | 'turquesa' | 'granate' | 'amatista' | 'topacio' | 'peridoto' | 'perla' | 'opalo' | 'aguamarina' | 'tanzanita' | 'zafiro' | 'rubi' | 'esmeralda' | 'diamante' | 'diamanteRosa';

type Corriente = Exclude<Metal, 'cuero' | 'vidrio' | 'esmalte'>;
const METALES: Record<Corriente, { nombre: string; precio: number; nivel: number }> = {
  acero: { nombre: 'acero', precio: 20, nivel: 0 }, titanio: { nombre: 'titanio', precio: 45, nivel: 0 }, plata: { nombre: 'plata', precio: 55, nivel: 1 },
  oro: { nombre: 'oro', precio: 360, nivel: 2 }, rosa: { nombre: 'oro rosa', precio: 380, nivel: 2 }, blanco: { nombre: 'oro blanco', precio: 430, nivel: 2 }, platino: { nombre: 'platino', precio: 950, nivel: 3 },
};
/** `en`: en qué metales se monta, del más sencillo al mejor. */
const GEMAS: Record<Exclude<Gema, 'diamanteRosa'>, { nombre: string; varias: string; precio: number; en: [number, number] }> = {
  circonita: { nombre: 'circonita', varias: 'circonitas', precio: 12, en: [0, 1] }, onix: { nombre: 'ónix', varias: 'ónix', precio: 22, en: [0, 2] }, turquesa: { nombre: 'turquesa', varias: 'turquesas', precio: 28, en: [0, 1] },
  granate: { nombre: 'granate', varias: 'granates', precio: 40, en: [1, 2] }, amatista: { nombre: 'amatista', varias: 'amatistas', precio: 45, en: [1, 2] }, topacio: { nombre: 'topacio', varias: 'topacios', precio: 55, en: [1, 2] }, peridoto: { nombre: 'peridoto', varias: 'peridotos', precio: 60, en: [1, 2] },
  perla: { nombre: 'perla', varias: 'perlas', precio: 90, en: [1, 2] }, opalo: { nombre: 'ópalo', varias: 'ópalos', precio: 130, en: [1, 2] }, aguamarina: { nombre: 'aguamarina', varias: 'aguamarinas', precio: 160, en: [1, 3] },
  tanzanita: { nombre: 'tanzanita', varias: 'tanzanitas', precio: 650, en: [2, 3] }, zafiro: { nombre: 'zafiro', varias: 'zafiros', precio: 950, en: [2, 3] }, rubi: { nombre: 'rubí', varias: 'rubíes', precio: 1150, en: [2, 3] },
  esmeralda: { nombre: 'esmeralda', varias: 'esmeraldas', precio: 1250, en: [2, 3] }, diamante: { nombre: 'diamante', varias: 'diamantes', precio: 1850, en: [2, 3] },
};
/** `metal` y `piedra`: cuánto de cada cosa lleva. Sin `piedra`, es solo de metal. */
interface Estilo { id: string; nombre: string; detalle: string; metal: number; piedra?: number; varias?: true; /** También se hace sin piedra. */ libre?: true; desde?: number }
const ESTILOS: Partial<Record<ClaseObjeto, Estilo[]>> = {
  anillo: [
    { id: 'liso', nombre: 'Alianza', detalle: 'Lisa, de las que no se quitan nunca', metal: 1 }, { id: 'trenzado', nombre: 'Anillo trenzado', detalle: 'Tres hilos que se cruzan', metal: 1.4 }, { id: 'doble', nombre: 'Anillo doble', detalle: 'Dos aros que se tocan', metal: 1.8 },
    { id: 'sello', nombre: 'Sello', detalle: 'Con la cara lisa para grabar una inicial', metal: 1.7 }, { id: 'solitario', nombre: 'Solitario', detalle: 'Una sola piedra, bien a la vista', metal: 1, piedra: 1 }, { id: 'tresillo', nombre: 'Anillo de tres piedras', detalle: 'Una grande y dos pequeñas', metal: 1.2, piedra: 2.2, varias: true },
    { id: 'halo', nombre: 'Anillo con halo', detalle: 'Una piedra rodeada de otras diminutas', metal: 1.2, piedra: 1.8 }, { id: 'media', nombre: 'Media alianza', detalle: 'Una hilera de piedras por delante', metal: 1.1, piedra: 1.6, varias: true }, { id: 'hojas', nombre: 'Anillo de hojas', detalle: 'Hojas que abrazan el dedo', metal: 1.3, piedra: 0.6, libre: true }, { id: 'corazon', nombre: 'Anillo de corazón', detalle: 'La piedra, tallada en forma de corazón', metal: 1.1, piedra: 1.2 },
  ],
  cadena: [
    { id: 'fina', nombre: 'Cadena fina', detalle: 'Casi no se nota que la llevas', metal: 1 }, { id: 'veneciana', nombre: 'Cadena veneciana', detalle: 'Eslabones cuadrados, muy juntos', metal: 1.6 }, { id: 'cordon', nombre: 'Cadena de cordón', detalle: 'Retorcida como una cuerda', metal: 2.1 }, { id: 'bolas', nombre: 'Cadena de bolas', detalle: 'Una bolita detrás de otra', metal: 1.8 },
    { id: 'barbada', nombre: 'Cadena barbada', detalle: 'Eslabones planos que caen rectos', metal: 2.8 }, { id: 'marinera', nombre: 'Cadena marinera', detalle: 'Eslabones ovalados con una barra en medio', metal: 3.4 }, { id: 'cubana', nombre: 'Cadena cubana', detalle: 'Ancha y pesada, para que se vea', metal: 8 }, { id: 'engastada', nombre: 'Cadena engastada', detalle: 'Una piedra en cada eslabón', metal: 9, piedra: 6, varias: true },
  ],
  collar: [
    { id: 'luna', nombre: 'Collar con una luna', detalle: 'Un cuarto creciente que cuelga de lado', metal: 1.3, piedra: 0.8, libre: true }, { id: 'sol', nombre: 'Collar con un sol', detalle: 'Doce rayos diminutos', metal: 1.5, piedra: 0.8, libre: true }, { id: 'corazon', nombre: 'Collar con un corazón', detalle: 'Pequeño y sin adornos', metal: 1.3, piedra: 0.9, libre: true },
    { id: 'estrella', nombre: 'Collar con una estrella', detalle: 'Cinco puntas y una cadena muy fina', metal: 1.2, piedra: 0.7, libre: true }, { id: 'gota', nombre: 'Collar de gota', detalle: 'La piedra cae en forma de lágrima', metal: 1.2, piedra: 1.2 }, { id: 'hoja', nombre: 'Collar con una hoja', detalle: 'Con todos sus nervios marcados', metal: 1.4 }, { id: 'llave', nombre: 'Collar con una llave', detalle: 'Nadie sabe qué abre', metal: 1.5, piedra: 0.5, libre: true },
    { id: 'mariposa', nombre: 'Collar con una mariposa', detalle: 'Con las alas abiertas', metal: 1.5, piedra: 1, libre: true }, { id: 'medalla', nombre: 'Collar con medalla', detalle: 'Para grabar una fecha detrás', metal: 1.8 }, { id: 'hilera', nombre: 'Collar de hilera', detalle: 'Piedras iguales, de un hombro a otro', metal: 3, piedra: 5, varias: true }, { id: 'gargantilla', nombre: 'Gargantilla', detalle: 'Ceñida, con tres piedras al centro', metal: 3.5, piedra: 2.6, varias: true },
  ],
  pulsera: [
    { id: 'aro', nombre: 'Brazalete', detalle: 'Rígido y abierto por detrás', metal: 2 }, { id: 'malla', nombre: 'Pulsera de malla', detalle: 'Suave como una cinta', metal: 2.6 }, { id: 'eslabones', nombre: 'Pulsera de eslabones', detalle: 'Suena un poco al mover la mano', metal: 2.4 }, { id: 'colgantes', nombre: 'Pulsera con colgantes', detalle: 'Se le van añadiendo con los años', metal: 2.8, piedra: 0.8, libre: true },
    { id: 'centro', nombre: 'Pulsera con una piedra', detalle: 'Cadena fina y la piedra en medio', metal: 1.6, piedra: 1.1 }, { id: 'hilera', nombre: 'Pulsera de hilera', detalle: 'Piedras iguales alrededor de la muñeca', metal: 3, piedra: 4, varias: true },
  ],
  pendientes: [
    { id: 'aros', nombre: 'Aros', detalle: 'Los de toda la vida', metal: 0.8 }, { id: 'boton', nombre: 'Pendientes de botón', detalle: 'Pequeños, pegados a la oreja', metal: 0.7, piedra: 1.1, varias: true }, { id: 'gota', nombre: 'Pendientes de gota', detalle: 'Se mueven al girar la cabeza', metal: 1, piedra: 1.5, varias: true }, { id: 'hojas', nombre: 'Pendientes de hoja', detalle: 'Ligeros como lo que imitan', metal: 1.1 },
    { id: 'estrellas', nombre: 'Pendientes de estrella', detalle: 'Uno algo más grande que el otro', metal: 0.9, piedra: 0.6, varias: true, libre: true }, { id: 'largos', nombre: 'Pendientes largos', detalle: 'Rozan el cuello', metal: 1.8, piedra: 2.6, varias: true },
  ],
  broche: [
    { id: 'pajaro', nombre: 'Broche de pájaro', detalle: 'A punto de echar a volar', metal: 1.4, piedra: 0.7, libre: true }, { id: 'flor', nombre: 'Broche de flor', detalle: 'Cinco pétalos y el centro brillante', metal: 1.3, piedra: 1, libre: true }, { id: 'libelula', nombre: 'Broche de libélula', detalle: 'Alas caladas, casi transparentes', metal: 1.7, piedra: 1.1, libre: true },
    { id: 'mariposa', nombre: 'Broche de mariposa', detalle: 'Cada ala, de un tono', metal: 1.5, piedra: 1, libre: true }, { id: 'hoja', nombre: 'Broche de hoja', detalle: 'Para la solapa de un abrigo', metal: 1.2 }, { id: 'sol', nombre: 'Broche de sol', detalle: 'Como los que llevaba tu abuela', metal: 1.5, piedra: 0.9, libre: true },
  ],
};
const ESFERAS = [['azul', 'azul'], ['verde', 'verde'], ['blanca', 'blanca'], ['negra', 'negra'], ['salmon', 'color salmón'], ['burdeos', 'burdeos'], ['gris', 'gris']] as const;
const RELOJES: { id: string; nombre: string; detalle: string; precio: number; metal: Corriente[] }[] = [
  { id: 'cuarzo', nombre: 'Reloj de cuarzo', detalle: 'Se le cambia la pila y a seguir', precio: 85, metal: ['acero', 'rosa'] }, { id: 'campo', nombre: 'Reloj de campo', detalle: 'Números grandes que se ven de noche', precio: 230, metal: ['acero', 'titanio'] }, { id: 'automatico', nombre: 'Reloj automático', detalle: 'Se da cuerda con el movimiento del brazo', precio: 940, metal: ['acero', 'titanio'] },
  { id: 'crono', nombre: 'Cronógrafo', detalle: 'Tres esferas pequeñas dentro de la grande', precio: 2600, metal: ['acero', 'titanio'] }, { id: 'buzo', nombre: 'Reloj de buceo', detalle: 'Aguanta trescientos metros. Tú, no', precio: 5200, metal: ['acero', 'titanio'] }, { id: 'luna', nombre: 'Reloj con fases de la luna', detalle: 'Un trocito de cielo en la esfera', precio: 14_500, metal: ['oro', 'rosa', 'blanco'] }, { id: 'esqueleto', nombre: 'Reloj esqueleto', detalle: 'Se ve girar cada rueda', precio: 38_000, metal: ['platino', 'rosa'] },
];

/** Un número fijo para cada texto: siempre el mismo para el mismo texto. */
const cifra = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h ^ (h >>> 15)) >>> 0; };
const bonito = (n: number) => { const paso = n < 100 ? 5 : n < 1000 ? 10 : n < 10_000 ? 50 : 500; return Math.max(10, Math.round(n / paso) * paso); };
const marca = (clase: ClaseObjeto, n: number) => (clase === 'reloj' ? (n < 1500 ? 'Tempora' : n < 12_000 ? 'Helvar' : 'Brandt & Oriel') : clase === 'cadena' && n > 2500 ? 'Kordo' : n < 100 ? 'Nuvia' : n < 400 ? 'Taller Marea' : n < 2500 ? 'Casa Ordoval' : n < 12_000 ? 'Verdane' : 'Aurelio Tasso');
const calidad = (n: number) => (n < 100 ? 1 : n < 600 ? 2 : n < 8000 ? 3 : 4);
const POR_CLASE: Partial<Record<ClaseObjeto, number>> = { cadena: 1.3, collar: 1.1, pendientes: 0.9 };

type Hacer = (clase: ClaseObjeto, id: string, nombre: string, marca: string, detalle: string, calidad: number, precio: number, tendencia?: number) => FichaObjeto;
/** Todas las que sabe hacer el taller. */
export function fabricar(joya: Hacer): FichaObjeto[] {
  const salen: FichaObjeto[] = [];
  const poner = (clase: ClaseObjeto, estilo: string, metal: Metal, gema: Gema | undefined, nombre: string, detalle: string, coste: number, tendencia?: number) => {
    const id = `j-${clase}-${estilo}-${metal}${gema ? `-${gema}` : ''}`, precio = bonito(coste * (0.9 + (cifra(id) % 21) / 100));
    salen.push({ ...joya(clase, id, nombre, marca(clase, precio), detalle, calidad(precio), precio, tendencia), forma: { estilo, metal, ...(gema && { gema }) } });
  };
  for (const [clase, estilos] of Object.entries(ESTILOS) as [ClaseObjeto, Estilo[]][]) for (const e of estilos) for (const [metal, m] of Object.entries(METALES) as [Corriente, (typeof METALES)[Corriente]][]) {
    const base = m.precio * e.metal * (POR_CLASE[clase] ?? 1);
    if (!e.piedra || e.libre) poner(clase, e.id, metal, undefined, `${e.nombre} de ${m.nombre}`, e.detalle, base);
    if (e.piedra) for (const [gema, g] of Object.entries(GEMAS) as [Exclude<Gema, 'diamanteRosa'>, (typeof GEMAS)[Exclude<Gema, 'diamanteRosa'>]][]) {
      if (m.nivel < g.en[0] || m.nivel > g.en[1] || (e.id === 'corazon' && clase === 'anillo' && gema === 'perla')) continue;
      // En platino solo se montan piedras grandes.
      poner(clase, e.id, metal, gema, `${e.nombre} de ${m.nombre} y ${e.varias ? g.varias : g.nombre}`, e.detalle, base + g.precio * e.piedra * (metal === 'platino' ? 3.6 : 1));
    }
  }
  for (const r of RELOJES) for (const [esfera, color] of ESFERAS) for (const metal of r.metal) poner('reloj', `${r.id}-${esfera}`, metal, undefined, `${r.nombre} de esfera ${color}`, `${r.detalle}. Caja de ${METALES[metal].nombre}`, r.precio * (metal === 'titanio' ? 1.25 : metal === 'platino' ? 1.4 : 1), [0, -0.08, -0.04, 0, 0.015][calidad(r.precio)]!);
  return salen;
}

const TRAMOS = [0, 95, 400, 1600, 8000, Infinity], POR_TRAMO = 2;
/**
 * Lo que hay este año: dos piezas de cada precio, de barata a carísima. Cada tramo es una rueda barajada que avanza
 * con los años, así que nada se repite hasta que han salido todas las demás.
 */
export function escaparate(todas: FichaObjeto[], clase: ClaseObjeto, anio: number, vida: number): FichaObjeto[] {
  return TRAMOS.slice(1).flatMap((hasta, i) => {
    const tramo = todas.filter((x) => x.clase === clase && x.precio >= TRAMOS[i]! && x.precio < hasta).sort((a, b) => cifra(`${vida}${a.id}`) - cifra(`${vida}${b.id}`));
    return Array.from({ length: Math.min(POR_TRAMO, tramo.length) }, (_, k) => tramo[(anio * POR_TRAMO + k) % tramo.length]!);
  }).sort((a, b) => a.precio - b.precio);
}
