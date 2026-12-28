import type { SectorNegocio } from './negocios';

/** Lo grande que es el local. Lo de siempre es el normal. */
export const TAMANOS = [
  { id: 'pequeno', nombre: 'Pequeño', detalle: 'Un rincón con lo justo. Barato de abrir y de mantener', inversion: 0.48, fijos: 0.52, mercado: 0.52 },
  { id: 'normal', nombre: 'Normal', detalle: 'Lo corriente en el sector', inversion: 1, fijos: 1, mercado: 1 },
  { id: 'grande', nombre: 'Grande', detalle: 'Cabe el doble de gente, y hay que llenarlo', inversion: 1.95, fijos: 1.75, mercado: 1.72 },
  { id: 'enorme', nombre: 'Enorme', detalle: 'El mayor de la ciudad. Vacío se nota mucho', inversion: 3.6, fijos: 3, mercado: 2.75 },
] as const;
export const NORMAL = 1;

/** Con qué se trabaja: género, materiales o herramientas. `margen` se suma a lo que queda de cada venta. */
export const CALIDADES = [
  { nombre: 'Lo más barato', detalle: 'Cada venta deja más, y se habla peor de ti', margen: 0.055, clientes: 0.94, fama: -9 },
  { nombre: 'Corriente', detalle: 'Lo que usa casi todo el mundo', margen: 0, clientes: 1, fama: 0 },
  { nombre: 'Bueno', detalle: 'Cuesta algo más y la gente vuelve', margen: -0.04, clientes: 1.04, fama: 7 },
  { nombre: 'Lo mejor que hay', detalle: 'Caro. Permite cobrar más sin que se quejen', margen: -0.09, clientes: 1.08, fama: 13 },
] as const;
export const CORRIENTE = 1;

/** Dónde anunciarse. `coste` va en parte de las ventas de un año corriente y `clientes` es lo que trae de más. */
export interface FichaMedio { nombre: string; detalle: string; coste: number; clientes: number; fama: number; /** A quién le funciona mejor, y a quién peor. */ bien: SectorNegocio[]; mal: SectorNegocio[]; grande?: true }
export const MEDIOS = {
  redes: { nombre: 'Redes sociales', detalle: 'Barato, y hay que estar encima', coste: 0.016, clientes: 0.06, fama: 0.8, bien: ['restauracion', 'comercio', 'entretenimiento', 'tecnologia'], mal: ['industria', 'construccion', 'transporte'] },
  buzones: { nombre: 'Folletos en los buzones', detalle: 'Para que lo sepa el barrio', coste: 0.01, clientes: 0.04, fama: -0.5, bien: ['alimentacion', 'otros', 'inmobiliario', 'construccion'], mal: ['tecnologia', 'consultoria', 'industria'] },
  carteles: { nombre: 'Carteles por la ciudad', detalle: 'Marquesinas y alguna valla', coste: 0.024, clientes: 0.07, fama: 1, bien: ['entretenimiento', 'hosteleria', 'comercio'], mal: ['consultoria', 'profesionales'] },
  radio: { nombre: 'Radio local', detalle: 'Una sintonía que se pega', coste: 0.035, clientes: 0.1, fama: 1.5, bien: [], mal: [] },
  prensa: { nombre: 'Revistas del sector', detalle: 'Las lee poca gente, pero la que importa', coste: 0.018, clientes: 0.035, fama: 1.6, bien: ['industria', 'consultoria', 'construccion', 'profesionales', 'transporte'], mal: ['restauracion', 'alimentacion'] },
  equipo: { nombre: 'Patrocinar al equipo del barrio', detalle: 'Tu nombre en doce camisetas pequeñas', coste: 0.014, clientes: 0.025, fama: 2.6, bien: ['alimentacion', 'restauracion', 'otros'], mal: ['tecnologia'] },
  television: { nombre: 'Televisión', detalle: 'Lo ve todo el mundo. Solo compensa si eres grande', coste: 0.085, clientes: 0.2, fama: 3, bien: ['hosteleria', 'industria', 'tecnologia'], mal: ['profesionales', 'construccion'], grande: true },
} satisfies Record<string, FichaMedio>;
export type Medio = keyof typeof MEDIOS;
/** Lo que se nota un anuncio según el sector. */
export const encaja = (m: Medio, sector: SectorNegocio): number => { const f: FichaMedio = MEDIOS[m]; return f.bien.includes(sector) ? 1.4 : f.mal.includes(sector) ? 0.45 : 1; };

/** Qué se puede hacer con quien te hace la competencia. Todo es legal. */
export const CON_RIVAL = {
  mirar: { nombre: 'Ir a ver cómo lo hacen', detalle: 'Entras, preguntas precios y te fijas. Gratis', coste: 0 },
  campana: { nombre: 'Competir una temporada', detalle: 'Ofertas y más horas, justo cuando ellos descansan', coste: 0.016 },
  fichar: { nombre: 'Ofrecer trabajo a su mejor persona', detalle: 'Viene a tu equipo, si le convences', coste: 0.02 },
  comprar: { nombre: 'Comprarle el negocio', detalle: 'Su local pasa a ser uno de los tuyos', coste: 0 },
} as const;
export type ConRival = keyof typeof CON_RIVAL;
