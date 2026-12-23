import type { SectorBolsa } from './bolsa';

export type TipoActivo = 'ahorro' | 'fondo' | 'accion' | 'cripto' | 'pensiones';
export interface FichaActivo {
  id: string;
  nombre: string;
  tipo: TipoActivo;
  detalle: string;
  /** Crecimiento anual medio (logarítmico), descontada la subida de los precios. */
  media: number;
  /** Cuánto sigue a la bolsa y cuánto va por libre. */
  bolsa: number;
  propio: number;
  /** Probabilidad anual de perderlo todo. */
  quiebra: number;
  /** Solo las empresas: a qué se dedican y qué parte de su valor reparten al año. */
  sector?: SectorBolsa;
  dividendo?: number;
}
const a = (tipo: TipoActivo, id: string, nombre: string, detalle: string, media: number, bolsa: number, propio: number, quiebra = 0): FichaActivo => ({ id, nombre, tipo, detalle, media, bolsa, propio, quiebra });

const e = (sector: SectorBolsa, id: string, nombre: string, detalle: string, media: number, bolsa: number, propio: number, quiebra: number, dividendo: number): FichaActivo => ({ ...a('accion', id, nombre, detalle, media, bolsa, propio, quiebra), sector, dividendo });

/** Todas las empresas y monedas son inventadas. */
export const ACTIVOS: FichaActivo[] = [
  a('ahorro', 'deposito', 'Depósito bancario', 'Apenas se mueve. Algunos años sube menos que los precios.', 0.003, 0, 0.007),
  a('fondo', 'renta-fija', 'Fondo de renta fija', 'Presta a países y grandes empresas. Oscila poco.', 0.009, 0.015, 0.035),
  a('fondo', 'mixto', 'Fondo mixto', 'Mitad bolsa, mitad renta fija.', 0.022, 0.08, 0.025),
  a('fondo', 'mundial', 'Fondo de bolsa mundial', 'Miles de empresas de todo el mundo.', 0.038, 0.155, 0.03),
  a('fondo', 'espana', 'Fondo de bolsa nacional', 'Las mayores empresas del país.', 0.029, 0.175, 0.06),
  a('fondo', 'tecnologico', 'Fondo tecnológico', 'Crece y cae más deprisa que el resto.', 0.04, 0.215, 0.1),
  a('fondo', 'inmobiliario', 'Fondo inmobiliario', 'Oficinas, centros comerciales y pisos en alquiler.', 0.024, 0.12, 0.09),
  e('tecnologia', 'nimbo', 'Nimbo Software', 'Programas para empresas, con mucha prisa por crecer.', 0.022, 0.25, 0.34, 0.02, 0),
  e('tecnologia', 'cobalto', 'Cobalto Chips', 'Las piezas que llevan dentro los demás aparatos.', 0.03, 0.26, 0.26, 0.008, 0.008),
  e('tecnologia', 'faro-datos', 'Faro Datos', 'Guarda los datos de medio país.', 0.018, 0.22, 0.3, 0.016, 0),
  e('automocion', 'albor', 'Motores Albor', 'Coches de toda la vida, intentando ser eléctricos.', 0.01, 0.25, 0.2, 0.01, 0.03),
  e('automocion', 'voltia', 'Voltia', 'Solo hace coches eléctricos. Promete mucho.', 0.014, 0.28, 0.4, 0.024, 0),
  e('automocion', 'rodal', 'Rodal Neumáticos', 'Mientras haya ruedas, habrá clientes.', 0.014, 0.18, 0.16, 0.007, 0.028),
  e('energia', 'solaria-del-sur', 'Lumbral Energía', 'Parques solares y eólicos.', 0.02, 0.18, 0.24, 0.01, 0.012),
  e('energia', 'cauce', 'Cauce Hidráulica', 'Embalses y presas. Aburrida y constante.', 0.018, 0.09, 0.12, 0.003, 0.036),
  e('energia', 'petrel', 'Petrel Gas', 'Gana cuando sube el gas y sufre cuando baja.', 0.012, 0.2, 0.25, 0.01, 0.04),
  e('alimentacion', 'olivar', 'Olivar Alimentación', 'Aceite, conservas y pan. Siempre se come.', 0.018, 0.09, 0.14, 0.004, 0.022),
  e('alimentacion', 'trigal', 'Trigal Hermanos', 'Harinas y galletas desde hace un siglo.', 0.016, 0.1, 0.15, 0.005, 0.026),
  e('alimentacion', 'dulzor', 'Dulzor', 'Caramelos y chocolates, con más gracia que ventas.', 0.012, 0.14, 0.27, 0.016, 0.01),
  e('banca', 'banco-meseta', 'Banco Meseta', 'Un banco grande, sensible a las crisis.', 0.012, 0.27, 0.17, 0.008, 0.038),
  e('banca', 'caja-litoral', 'Caja Litoral', 'Un banco mediano, de costa y ladrillo.', 0.008, 0.29, 0.22, 0.014, 0.034),
  e('banca', 'amparo', 'Amparo Seguros', 'Cobra por si pasa algo y casi nunca pasa.', 0.018, 0.17, 0.14, 0.005, 0.03),
  e('farmacia', 'biogenia', 'Biogenia', 'Busca medicinas nuevas. O acierta, o no.', 0.005, 0.16, 0.45, 0.03, 0),
  e('farmacia', 'salvia', 'Laboratorios Salvia', 'Las pastillas de casi todos los botiquines.', 0.02, 0.1, 0.16, 0.004, 0.024),
  e('farmacia', 'curalia', 'Curalia', 'Vacunas y análisis.', 0.018, 0.13, 0.28, 0.012, 0.006),
  e('telecomunicaciones', 'navea', 'Navea Telecomunicaciones', 'Teléfono e internet. Reparte dividendos.', 0.01, 0.13, 0.16, 0.005, 0.046),
  e('telecomunicaciones', 'onda-clara', 'Onda Clara', 'Móviles baratos y muchos anuncios.', 0.01, 0.18, 0.24, 0.014, 0.012),
  e('telecomunicaciones', 'satelia', 'Satelia', 'Internet desde el espacio, cuando funciona.', 0.012, 0.22, 0.38, 0.026, 0),
  e('transporte', 'ruta-aerea', 'Alas Ibéricas', 'Una aerolínea. Cada crisis la deja temblando.', 0.002, 0.3, 0.26, 0.018, 0.01),
  e('transporte', 'mar-abierto', 'Mar Abierto Navieras', 'Barcos cargados de casi todo.', 0.012, 0.24, 0.24, 0.012, 0.03),
  e('transporte', 'via-norte', 'Vía Norte Logística', 'Lleva los paquetes de todos los demás.', 0.022, 0.2, 0.2, 0.009, 0.014),
  e('industria', 'pilar', 'Pilar Construcciones', 'Carreteras, puentes y pisos.', 0.012, 0.26, 0.22, 0.014, 0.022),
  e('industria', 'telar', 'Telar Moda', 'Ropa en ochenta países.', 0.024, 0.18, 0.2, 0.006, 0.02),
  e('industria', 'aceros', 'Aceros del Valle', 'Hornos enormes y beneficios variables.', 0.01, 0.27, 0.24, 0.014, 0.024),
  e('entretenimiento', 'telon', 'Telón Estudios', 'Películas y series. Un éxito paga diez fracasos.', 0.014, 0.18, 0.32, 0.018, 0.006),
  e('entretenimiento', 'partida-doble', 'Partida Doble Juegos', 'Videojuegos. Vive del siguiente.', 0.012, 0.2, 0.42, 0.03, 0),
  e('entretenimiento', 'feria-grande', 'Feria Grande Parques', 'Montañas rusas y colas.', 0.012, 0.24, 0.22, 0.012, 0.018),
  a('cripto', 'solemne', 'Solemne', 'La criptomoneda más conocida.', -0.03, 0.2, 0.55, 0.01),
  a('cripto', 'cadena', 'Cadena', 'La usan otras aplicaciones.', -0.06, 0.25, 0.65, 0.03),
  a('cripto', 'michi', 'Michicoin', 'Empezó como una broma con un gato.', -0.25, 0.1, 1, 0.12),
  a('pensiones', 'pensiones', 'Plan para la jubilación', 'Rinde más que un fondo tranquilo a cambio de no poder tocarlo hasta que te jubiles.', 0.036, 0.085, 0.025),
];
const porId = new Map(ACTIVOS.map((x) => [x.id, x]));
export function activoPorId(id: string): FichaActivo {
  const x = porId.get(id);
  if (!x) throw new Error(`No existe la inversión ${id}`);
  return x;
}
export const COMISION: Record<TipoActivo, number> = { ahorro: 0, fondo: 0.004, accion: 0.007, cripto: 0.015, pensiones: 0.004 };
export const TOPE_PENSIONES = 4000;
export const IMPORTES_INVERSION = [500, 2000, 10_000, 50_000];
