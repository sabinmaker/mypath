/** Hipotecas: tipo medio del INE en 2026 (3 %). El precio del metro cuadrado está en la ficha de cada país. */
export type TipoCasa = 'estudio' | 'piso' | 'atico' | 'duplex' | 'adosado' | 'rural' | 'chalet' | 'mansion';
export type Zona = 'centro' | 'barrio' | 'afueras';
export const CASAS: Record<TipoCasa, { nombre: string; metros: [number, number]; factor: number; peso: number; zonas: Zona[]; animo: number; /** Años que puede llevar construida. */ anios: [number, number] }> = {
  estudio: { nombre: 'Estudio', metros: [28, 42], factor: 1.12, peso: 3, zonas: ['centro', 'barrio'], animo: 0, anios: [0, 90] },
  piso: { nombre: 'Piso', metros: [55, 110], factor: 1, peso: 12, zonas: ['centro', 'barrio', 'afueras'], animo: 0.5, anios: [0, 85] },
  atico: { nombre: 'Ático', metros: [65, 120], factor: 1.22, peso: 2, zonas: ['centro', 'barrio'], animo: 1.2, anios: [0, 75] },
  duplex: { nombre: 'Dúplex', metros: [85, 150], factor: 1.08, peso: 2, zonas: ['centro', 'barrio'], animo: 1, anios: [0, 45] },
  adosado: { nombre: 'Casa adosada', metros: [105, 170], factor: 0.84, peso: 4, zonas: ['barrio', 'afueras'], animo: 1.2, anios: [0, 60] },
  rural: { nombre: 'Casa de campo', metros: [90, 220], factor: 0.62, peso: 2, zonas: ['afueras'], animo: 1.4, anios: [12, 160] },
  chalet: { nombre: 'Chalet', metros: [160, 340], factor: 0.9, peso: 2, zonas: ['afueras'], animo: 1.8, anios: [0, 70] },
  mansion: { nombre: 'Mansión', metros: [380, 900], factor: 1.3, peso: 1, zonas: ['afueras', 'barrio'], animo: 3, anios: [5, 180] },
};
export const ZONAS: Record<Zona, { nombre: string; factor: number }> = {
  centro: { nombre: 'en el centro', factor: 1.2 }, barrio: { nombre: 'en un barrio tranquilo', factor: 0.95 }, afueras: { nombre: 'en las afueras', factor: 0.78 },
};

/** Euros por metro que resta cada punto de deterioro, y lo que cuesta recuperarlo: reformar para revender nunca sale gratis. */
export const VALOR_ESTADO = 9;
/** Lo que sube una casa cada año solo por el paso del tiempo, y hasta cuántas veces su valor. */
export const SUBE_AL_ANIO = 0.02;
export const SUBE_MAXIMO = 3;
export const COSTE_ESTADO = 10.5;
/** Arreglos, de una mano de pintura a dejarla como nueva: cuánto sube el estado y hasta dónde llega. */
export const REFORMAS = {
  pintar: { nombre: 'Pintar y retocar', sube: 6, hasta: 98 },
  repaso: { nombre: 'Arreglar averías', sube: 20, hasta: 78 },
  parcial: { nombre: 'Reforma por dentro', sube: 40, hasta: 92 },
  integral: { nombre: 'Renovación completa', sube: 100, hasta: 100 },
} as const satisfies Record<string, { nombre: string; sube: number; hasta: number }>;
export type Reforma = keyof typeof REFORMAS;

interface FichaMejora { nombre: string; /** Euros de obra: una parte fija y otra por metro. */ fijo: number; metro: number; /** Lo que sube el valor por cada euro gastado. */ rinde: number; /** Lo que alegra vivir con ella, cada año. */ animo: number; /** Lo que cambia al año el gasto de la casa. */ gasto?: number; /** Solo en estas casas; las que se ven desde la calle. */ en?: TipoCasa[]; que: string }
const CON_TERRENO: TipoCasa[] = ['chalet', 'mansion', 'rural'];
export const MEJORAS = {
  cocina: { nombre: 'Cocina nueva', fijo: 5200, metro: 28, rinde: 1.27, animo: 0.3, que: 'Muebles, encimera y electrodomésticos nuevos' },
  banos: { nombre: 'Baños nuevos', fijo: 3400, metro: 17, rinde: 1.2, animo: 0.2, que: 'Ducha amplia, azulejos y grifos que no gotean' },
  ventanas: { nombre: 'Ventanas aislantes', fijo: 1500, metro: 26, rinde: 1.15, animo: 0.2, gasto: -0.05, que: 'Ni frío, ni calor, ni el ruido de la calle' },
  clima: { nombre: 'Climatización', fijo: 2200, metro: 20, rinde: 1.1, animo: 0.3, que: 'Una temperatura perfecta en cada habitación' },
  suelos: { nombre: 'Suelos de madera', fijo: 600, metro: 34, rinde: 1.12, animo: 0.2, que: 'Para ir descalzo por toda la casa' },
  vestidor: { nombre: 'Armarios y vestidor', fijo: 1800, metro: 11, rinde: 1.08, animo: 0.1, que: 'Por fin cabe todo' },
  terraza: { nombre: 'Terraza completa', fijo: 6500, metro: 22, rinde: 1.22, animo: 0.5, en: ['atico', 'duplex'], que: 'Plantas, sombra y sitio para cenar fuera' },
  piscina: { nombre: 'Piscina', fijo: 16_000, metro: 30, rinde: 1.14, animo: 0.8, gasto: 0.12, en: CON_TERRENO, que: 'Con su borde de piedra y mucha agua' },
  jardin: { nombre: 'Jardín', fijo: 3000, metro: 14, rinde: 1.13, animo: 0.5, gasto: 0.04, en: [...CON_TERRENO, 'adosado'], que: 'Setos, flores y algún ciprés' },
  garaje: { nombre: 'Garaje', fijo: 9500, metro: 15, rinde: 1.15, animo: 0.2, en: CON_TERRENO, que: 'Cerrado y con puerta automática' },
  porche: { nombre: 'Porche', fijo: 5500, metro: 12, rinde: 1.16, animo: 0.4, en: ['chalet', 'rural', 'adosado'], que: 'De madera, con mesa para las noches de verano' },
  placas: { nombre: 'Placas solares', fijo: 4800, metro: 16, rinde: 1.18, animo: 0.1, gasto: -0.18, en: [...CON_TERRENO, 'adosado'], que: 'La casa gasta menos cada año' },
} as const satisfies Record<string, FichaMejora>;
export type Mejora = keyof typeof MEJORAS;
export const ORDEN_MEJORAS = Object.keys(MEJORAS) as Mejora[];
export const fichaMejora = (m: Mejora): FichaMejora => MEJORAS[m];
export const cabeMejora = (m: Mejora, tipo: TipoCasa) => fichaMejora(m).en?.includes(tipo) ?? true;

/** Agencia, notaría y registro al comprar; agencia y trámites al vender. */
export const GASTOS_COMPRA = 0.05;
export const GASTOS_VENTA = 0.04;
export const ENTRADAS = [0.2, 0.4, 0.6, 1];
export const PLAZOS = [15, 20, 25, 30];
export const MAXIMO_CASAS = 6;
