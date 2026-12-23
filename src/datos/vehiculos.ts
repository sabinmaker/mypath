export type TipoVehiculo = 'coche' | 'moto' | 'furgoneta' | 'ligero';
export type Carnet = 'AM' | 'A' | 'B';
export interface FichaVehiculo {
  id: string;
  nombre: string;
  tipo: TipoVehiculo;
  grupo: 'Coches' | 'Motos' | 'Furgonetas' | 'Ligeros';
  precio: number;
  /** Combustible o electricidad al año. */
  consumo: number;
  /** De 0 a 1: cuanto más alto, menos averías. */
  fiable: number;
  /** Alegría al estrenarlo. */
  animo: number;
  carnet: Carnet | null;
  /** No pierde valor con los años. */
  clasico?: true;
}
const v = (grupo: FichaVehiculo['grupo'], id: string, nombre: string, precio: number, consumo: number, fiable: number, animo: number, extra: Partial<FichaVehiculo> = {}): FichaVehiculo => ({
  id, nombre, grupo, precio, consumo, fiable, animo,
  tipo: grupo === 'Coches' ? 'coche' : grupo === 'Motos' ? 'moto' : grupo === 'Furgonetas' ? 'furgoneta' : 'ligero',
  carnet: grupo === 'Motos' ? 'A' : grupo === 'Ligeros' ? null : 'B', ...extra,
});

/** Modelos inventados, sin marcas reales. */
export const VEHICULOS: FichaVehiculo[] = [
  v('Coches', 'urbano', 'Utilitario pequeño', 14_500, 900, 0.7, 3),
  v('Coches', 'urbano-electrico', 'Utilitario eléctrico', 22_000, 380, 0.85, 4),
  v('Coches', 'compacto', 'Compacto de gasolina', 21_500, 1100, 0.72, 4),
  v('Coches', 'compacto-diesel', 'Compacto diésel', 24_000, 950, 0.65, 4),
  v('Coches', 'compacto-hibrido', 'Compacto híbrido', 27_000, 700, 0.88, 5),
  v('Coches', 'compacto-electrico', 'Compacto eléctrico', 33_000, 420, 0.86, 5),
  v('Coches', 'familiar', 'Familiar', 29_500, 1200, 0.74, 5),
  v('Coches', 'familiar-hibrido', 'Familiar híbrido', 36_000, 800, 0.87, 5),
  v('Coches', 'berlina', 'Berlina', 34_000, 1250, 0.75, 6),
  v('Coches', 'berlina-electrica', 'Berlina eléctrica', 47_000, 480, 0.84, 7),
  v('Coches', 'berlina-lujo', 'Berlina de lujo', 78_000, 1700, 0.7, 9),
  v('Coches', 'todocamino', 'Todocamino compacto', 28_500, 1200, 0.73, 5),
  v('Coches', 'todocamino-hibrido', 'Todocamino híbrido', 37_500, 900, 0.85, 6),
  v('Coches', 'todocamino-electrico', 'Todocamino eléctrico', 45_000, 520, 0.83, 6),
  v('Coches', 'todocamino-lujo', 'Todocamino de lujo', 86_000, 1900, 0.68, 9),
  v('Coches', 'todoterreno', 'Todoterreno', 49_000, 1900, 0.7, 7),
  v('Coches', 'monovolumen', 'Monovolumen de siete plazas', 38_000, 1350, 0.72, 4),
  v('Coches', 'descapotable', 'Descapotable de dos plazas', 39_000, 1250, 0.7, 9),
  v('Coches', 'deportivo', 'Deportivo', 72_000, 2100, 0.62, 11),
  v('Coches', 'superdeportivo', 'Superdeportivo', 265_000, 3600, 0.5, 15),
  v('Coches', 'electrico-lujo', 'Gran turismo eléctrico', 118_000, 620, 0.78, 11),
  v('Coches', 'clasico-popular', 'Clásico popular de los setenta', 11_000, 700, 0.4, 7, { clasico: true }),
  v('Coches', 'clasico-raro', 'Deportivo clásico de los sesenta', 92_000, 900, 0.35, 13, { clasico: true }),
  v('Motos', 'scooter', 'Scooter de 125', 3900, 320, 0.8, 3, { carnet: 'B' }),
  v('Motos', 'scooter-electrico', 'Scooter eléctrico', 5200, 110, 0.85, 3, { carnet: 'B' }),
  v('Motos', 'naked', 'Moto de calle', 7800, 480, 0.8, 6),
  v('Motos', 'trail', 'Moto de viaje', 14_500, 620, 0.82, 8),
  v('Motos', 'custom', 'Moto custom', 16_500, 600, 0.75, 8),
  v('Motos', 'deportiva', 'Moto deportiva', 19_500, 680, 0.72, 9),
  v('Motos', 'moto-clasica', 'Moto clásica restaurada', 9500, 260, 0.45, 7, { clasico: true }),
  v('Furgonetas', 'furgoneta', 'Furgoneta mixta', 25_500, 1300, 0.75, 3),
  v('Furgonetas', 'furgoneta-electrica', 'Furgoneta eléctrica', 36_000, 520, 0.82, 3),
  v('Furgonetas', 'camper', 'Furgoneta camper', 58_000, 1500, 0.72, 10),
  v('Furgonetas', 'autocaravana', 'Autocaravana', 74_000, 1900, 0.68, 11),
  v('Furgonetas', 'pickup', 'Camioneta con caja', 39_500, 1700, 0.75, 5),
  v('Ligeros', 'ciclomotor', 'Ciclomotor de 49', 2200, 180, 0.7, 4, { carnet: 'AM' }),
  v('Ligeros', 'cuadriciclo', 'Cuadriciclo eléctrico', 9200, 140, 0.8, 4, { carnet: 'AM' }),
  v('Ligeros', 'patinete', 'Patinete eléctrico', 480, 20, 0.6, 2),
  v('Ligeros', 'bici-electrica', 'Bicicleta eléctrica', 1900, 25, 0.75, 4),
  v('Ligeros', 'bici-carga', 'Bicicleta de carga eléctrica', 4300, 35, 0.75, 3),
];
const porId = new Map(VEHICULOS.map((x) => [x.id, x]));
export function vehiculoPorId(id: string): FichaVehiculo {
  const x = porId.get(id);
  if (!x) throw new Error(`No existe el vehículo ${id}`);
  return x;
}

export const CARNETS: Record<Carnet, { nombre: string; detalle: string; edad: number; coste: number }> = {
  AM: { nombre: 'Permiso de ciclomotor', detalle: 'Ciclomotores y cuadriciclos.', edad: 15, coste: 320 },
  B: { nombre: 'Carné de coche', detalle: 'Coches, furgonetas y motos pequeñas.', edad: 18, coste: 1150 },
  A: { nombre: 'Carné de moto', detalle: 'Motos de cualquier tamaño.', edad: 20, coste: 850 },
};
/** Seguro anual: a terceros y a todo riesgo. */
export const SEGURO: Record<TipoVehiculo, [terceros: number, todo: number]> = { coche: [430, 830], moto: [270, 560], furgoneta: [480, 920], ligero: [55, 140] };
export type Seguro = 'terceros' | 'todo';
export const MAXIMO_VEHICULOS = 5;
