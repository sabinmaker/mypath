export type TipoVehiculo = 'coche' | 'moto' | 'furgoneta' | 'ligero';
export type Carnet = 'AM' | 'A' | 'B';
/** Marcas inventadas. Suenan a las de verdad, pero ni el nombre ni el logo son los suyos. */
export type Marca =
  | 'Alfieri' | 'Ashton Marlin' | 'Audria' | 'Avispa' | 'Baviera' | 'Benimóvil' | 'Bentham' | 'Buganti' | 'Cadilar' | 'Cargabici' | 'Chevalier' | 'Citrel' | 'Dacina' | 'Derbia' | 'Dodger' | 'Ducarti'
  | 'Ferrano' | 'Fiora' | 'Fjord' | 'Harlan' | 'Hondori' | 'Hyunar' | 'Indara' | 'Jepson' | 'Kawaru' | 'Kiona' | 'Konisberg' | 'Lambardi' | 'Land Raider' | 'MacLoren' | 'Maserano' | 'Mazuda' | 'Merzen'
  | 'Minio' | 'Nishan' | 'Orbeta' | 'Pagano' | 'Peugal' | 'Porsena' | 'Renoval' | 'Royle' | 'Següey' | 'Seyat' | 'Skadia' | 'Suzuri' | 'Toyama' | 'Triunfal' | 'Valdor' | 'Volkner' | 'Voltara' | 'Xiaolin' | 'Yamura';
export const CLASES_COCHE = ['Urbanos', 'Compactos', 'Familiares', 'Berlinas', 'Todocaminos', 'Deportivos', 'Superdeportivos', 'Clásicos'] as const;
export type ClaseVehiculo = (typeof CLASES_COCHE)[number] | 'Motos' | 'Furgonetas' | 'Ligeros';
export interface FichaVehiculo {
  id: string;
  /** Marca y modelo, inventados los dos. */
  nombre: string;
  marca: Marca;
  /** Qué clase de vehículo es, en pocas palabras. */
  que: string;
  /** El cajón de la tienda en el que sale. */
  clase: ClaseVehiculo;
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
type Fila = [id: string, marca: Marca, modelo: string, que: string, precio: number, consumo: number, fiable: number, animo: number, extra?: Partial<FichaVehiculo>];
const de = (clase: ClaseVehiculo, filas: Fila[]): FichaVehiculo[] => {
  const grupo = clase === 'Motos' || clase === 'Furgonetas' || clase === 'Ligeros' ? clase : 'Coches';
  return filas.map(([id, marca, modelo, que, precio, consumo, fiable, animo, extra]) => ({
    id, marca, nombre: `${marca} ${modelo}`, que, clase, grupo, precio, consumo, fiable, animo,
    tipo: grupo === 'Coches' ? 'coche' : grupo === 'Motos' ? 'moto' : grupo === 'Furgonetas' ? 'furgoneta' : 'ligero',
    carnet: grupo === 'Motos' ? 'A' : grupo === 'Ligeros' ? null : 'B', ...(clase === 'Clásicos' && { clasico: true as const }), ...extra,
  }));
};

export const VEHICULOS: FichaVehiculo[] = [
  ...de('Urbanos', [
    ['dacina-sandia', 'Dacina', 'Sandia', 'Utilitario sencillo', 12_900, 920, 0.74, 2],
    ['urbano', 'Fiora', 'Panna', 'Utilitario pequeño', 14_500, 900, 0.7, 3],
    ['citrel-limon', 'Citrel', 'Limón', 'Utilitario simpático', 16_200, 920, 0.69, 4],
    ['toyama-aiko', 'Toyama', 'Aiko', 'Utilitario híbrido', 18_900, 620, 0.9, 4],
    ['urbano-electrico', 'Renoval', 'Zuri', 'Utilitario eléctrico', 22_000, 380, 0.85, 4],
    ['minio-club', 'Minio', 'Club', 'Pequeño con estilo', 27_500, 1050, 0.72, 6],
  ]),
  ...de('Compactos', [
    ['compacto', 'Volkner', 'Golfo', 'Compacto de gasolina', 21_500, 1100, 0.72, 4],
    ['fjord-fenix', 'Fjord', 'Fénix', 'Compacto de gasolina', 22_900, 1120, 0.71, 4],
    ['seyat-lince', 'Seyat', 'Lince', 'Compacto deportivo', 23_800, 1130, 0.73, 5],
    ['compacto-diesel', 'Peugal', '380', 'Compacto diésel', 24_000, 950, 0.65, 4],
    ['mazuda-tres', 'Mazuda', 'Tres', 'Compacto de gasolina', 26_000, 1080, 0.83, 5],
    ['compacto-hibrido', 'Toyama', 'Koral', 'Compacto híbrido', 27_000, 700, 0.88, 5],
    ['compacto-electrico', 'Kiona', 'Volt', 'Compacto eléctrico', 33_000, 420, 0.86, 5],
    ['audria-e3', 'Audria', 'E3', 'Compacto de gama alta', 35_500, 1150, 0.74, 6],
    ['baviera-s1', 'Baviera', 'S1', 'Compacto de gama alta', 36_900, 1200, 0.73, 6],
  ]),
  ...de('Familiares', [
    ['familiar', 'Skadia', 'Octava', 'Familiar', 29_500, 1200, 0.74, 5],
    ['familiar-hibrido', 'Toyama', 'Koral Familia', 'Familiar híbrido', 36_000, 800, 0.87, 5],
    ['monovolumen', 'Renoval', 'Espacio', 'Monovolumen de siete plazas', 38_000, 1350, 0.72, 4],
    ['fjord-tribu', 'Fjord', 'Tribu', 'Monovolumen de siete plazas', 41_500, 1400, 0.71, 4],
    ['valdor-norte', 'Valdor', 'Norte', 'Familiar de gama alta', 53_000, 1300, 0.82, 7],
  ]),
  ...de('Berlinas', [
    ['hyunar-sonora', 'Hyunar', 'Sonora', 'Berlina', 31_000, 1150, 0.82, 5],
    ['berlina', 'Peugal', '580', 'Berlina', 34_000, 1250, 0.75, 6],
    ['berlina-electrica', 'Voltara', 'Tres', 'Berlina eléctrica', 47_000, 480, 0.84, 7],
    ['merzen-media', 'Merzen', 'Clase Media', 'Berlina de gama alta', 51_000, 1350, 0.75, 7],
    ['audria-e6', 'Audria', 'E6', 'Berlina de gama alta', 62_000, 1500, 0.73, 8],
    ['baviera-s5', 'Baviera', 'S5', 'Berlina de gama alta', 66_000, 1550, 0.72, 8],
    ['berlina-lujo', 'Merzen', 'Clase Alta', 'Berlina de lujo', 98_000, 1700, 0.7, 10],
    ['bentham-continente', 'Bentham', 'Continente', 'Gran turismo de lujo', 245_000, 2700, 0.66, 13],
    ['royle-fantasia', 'Royle', 'Fantasía', 'Limusina de lujo', 440_000, 3100, 0.72, 14],
  ]),
  ...de('Todocaminos', [
    ['dacina-polvo', 'Dacina', 'Polvo', 'Todocamino sencillo', 19_900, 1180, 0.75, 4],
    ['seyat-teide', 'Seyat', 'Teide', 'Todocamino compacto', 26_800, 1180, 0.73, 5],
    ['todocamino', 'Nishan', 'Cascabel', 'Todocamino compacto', 28_500, 1200, 0.73, 5],
    ['todocamino-hibrido', 'Hyunar', 'Tucumán', 'Todocamino híbrido', 37_500, 900, 0.85, 6],
    ['todocamino-electrico', 'Voltara', 'Cumbre', 'Todocamino eléctrico', 45_000, 520, 0.83, 6],
    ['todoterreno', 'Jepson', 'Rubicundo', 'Todoterreno', 49_000, 1900, 0.7, 7],
    ['audria-t7', 'Audria', 'T7', 'Todocamino de lujo', 79_000, 1800, 0.7, 8],
    ['toyama-titan', 'Toyama', 'Titán', 'Todoterreno grande', 82_000, 2100, 0.9, 8],
    ['todocamino-lujo', 'Merzen', 'Gala', 'Todocamino de lujo', 86_000, 1900, 0.68, 9],
    ['raider-defensa', 'Land Raider', 'Defensa', 'Todoterreno de lujo', 91_000, 2100, 0.6, 9],
    ['porsena-pimienta', 'Porsena', 'Pimienta', 'Todocamino deportivo', 104_000, 2200, 0.72, 10],
    ['merzen-guardian', 'Merzen', 'Guardián', 'Todoterreno de lujo', 158_000, 2900, 0.7, 11],
    ['lambardi-uro', 'Lambardi', 'Uro', 'Todocamino superdeportivo', 262_000, 3300, 0.6, 14],
  ]),
  ...de('Deportivos', [
    ['descapotable', 'Mazuda', 'Mirto', 'Descapotable de dos plazas', 39_000, 1250, 0.7, 9],
    ['fjord-cimarron', 'Fjord', 'Cimarrón', 'Deportivo de motor grande', 57_000, 2300, 0.68, 10],
    ['toyama-suprema', 'Toyama', 'Suprema', 'Deportivo', 64_000, 1800, 0.8, 10],
    ['dodger-desafio', 'Dodger', 'Desafío', 'Deportivo de motor grande', 68_500, 2600, 0.62, 11],
    ['deportivo', 'Porsena', 'Cima', 'Deportivo de dos plazas', 72_000, 2100, 0.72, 11],
    ['alfieri-rosso', 'Alfieri', 'Rosso', 'Deportivo ligero', 76_000, 1900, 0.5, 11],
    ['merzen-gala-cabrio', 'Merzen', 'Brisa Cabrio', 'Descapotable de lujo', 92_000, 1950, 0.7, 11],
    ['baviera-s4', 'Baviera', 'S4 Sport', 'Deportivo de cuatro plazas', 99_000, 2200, 0.7, 11],
    ['chevalier-corbeta', 'Chevalier', 'Corbeta', 'Deportivo de motor central', 108_000, 2500, 0.65, 12],
    ['nishan-gran-t', 'Nishan', 'Gran T', 'Deportivo de tracción total', 116_000, 2400, 0.75, 12],
    ['electrico-lujo', 'Porsena', 'Taiga', 'Gran turismo eléctrico', 118_000, 620, 0.78, 11],
    ['porsena-119', 'Porsena', '119', 'Deportivo de motor trasero', 139_000, 2300, 0.76, 13],
  ]),
  ...de('Superdeportivos', [
    ['maserano-brisa', 'Maserano', 'Siroco', 'Superdeportivo', 218_000, 3000, 0.5, 14],
    ['ashton-vertice', 'Ashton Marlin', 'Vértice', 'Gran turismo', 228_000, 2900, 0.55, 14],
    ['voltara-relampago', 'Voltara', 'Relámpago', 'Superdeportivo eléctrico', 232_000, 760, 0.7, 14],
    ['ferrano-strada', 'Ferrano', 'Strada', 'Superdeportivo', 248_000, 3500, 0.52, 15],
    ['superdeportivo', 'Lambardi', 'Tornado', 'Superdeportivo', 265_000, 3600, 0.5, 15],
    ['ferrano-cielo', 'Ferrano', 'Cielo', 'Superdeportivo descapotable', 279_000, 3500, 0.52, 15],
    ['macloren-270', 'MacLoren', '270', 'Superdeportivo', 296_000, 3400, 0.48, 15],
    ['ferrano-furia', 'Ferrano', 'Furia', 'Superdeportivo', 425_000, 4100, 0.5, 16],
    ['lambardi-vendaval', 'Lambardi', 'Vendaval', 'Superdeportivo', 510_000, 4400, 0.48, 16],
    ['pagano-cefiro', 'Pagano', 'Céfiro', 'Hiperdeportivo artesanal', 1_900_000, 5200, 0.45, 18],
    ['konisberg-uno', 'Konisberg', 'Uno', 'Hiperdeportivo', 2_300_000, 5400, 0.45, 18],
    ['buganti-quimera', 'Buganti', 'Quimera', 'Hiperdeportivo', 2_900_000, 6500, 0.5, 19],
  ]),
  ...de('Clásicos', [
    ['clasico-popular', 'Seyat', '606', 'Clásico popular de los setenta', 11_000, 700, 0.4, 7],
    ['citrel-dos-patas', 'Citrel', 'Dos Patas', 'Clásico popular de los sesenta', 13_500, 560, 0.45, 8],
    ['minio-original', 'Minio', 'Original', 'Clásico pequeño de los sesenta', 16_500, 650, 0.4, 8],
    ['volkner-mariquita', 'Volkner', 'Mariquita', 'Clásico redondo de los sesenta', 18_500, 700, 0.5, 9],
    ['cimarron-67', 'Fjord', 'Cimarrón del 67', 'Deportivo clásico de los sesenta', 64_000, 1500, 0.42, 12],
    ['cadilar-dorado', 'Cadilar', 'Dorado', 'Descapotable de los cincuenta', 78_000, 1900, 0.38, 12],
    ['clasico-raro', 'Alfieri', 'Berlinetta del 65', 'Deportivo clásico de los sesenta', 92_000, 900, 0.35, 13],
    ['porsena-73', 'Porsena', '119 del 73', 'Deportivo clásico de los setenta', 145_000, 1300, 0.5, 14],
    ['ferrano-62', 'Ferrano', 'Berlinetta del 62', 'Joya de coleccionista', 1_450_000, 1800, 0.35, 18],
  ]),
  ...de('Motos', [
    ['hondori-cita', 'Hondori', 'Cita', 'Scooter de 125', 3400, 300, 0.88, 3, { carnet: 'B' }],
    ['scooter', 'Avispa', 'Verano', 'Scooter de 125', 4700, 320, 0.8, 4, { carnet: 'B' }],
    ['scooter-electrico', 'Avispa', 'Eléctrica', 'Scooter eléctrico', 6200, 110, 0.85, 4, { carnet: 'B' }],
    ['naked', 'Yamura', 'Siete', 'Moto de calle', 7800, 480, 0.84, 6],
    ['kawaru-zeta', 'Kawaru', 'Zeta', 'Moto de calle', 8900, 500, 0.82, 6],
    ['ducarti-monstra', 'Ducarti', 'Monstra', 'Moto de calle', 12_300, 560, 0.7, 8],
    ['trail', 'Hondori', 'Sahara', 'Moto de viaje', 14_500, 620, 0.88, 8],
    ['baviera-ruta', 'Baviera', 'Ruta', 'Moto de viaje', 21_500, 680, 0.8, 9],
    ['custom', 'Harlan', 'Carretera', 'Moto custom', 16_500, 600, 0.75, 8],
    ['indara-jefe', 'Indara', 'Jefe', 'Moto custom', 18_900, 620, 0.76, 9],
    ['harlan-turista', 'Harlan', 'Gran Turista', 'Moto custom de viaje', 31_000, 750, 0.74, 10],
    ['suzuri-gamma', 'Suzuri', 'Gamma', 'Moto deportiva', 15_900, 660, 0.78, 8],
    ['deportiva', 'Yamura', 'Erre', 'Moto deportiva', 19_500, 680, 0.76, 9],
    ['ducarti-corsa', 'Ducarti', 'Corsa', 'Moto deportiva de gama alta', 29_000, 780, 0.65, 11],
    ['moto-clasica', 'Triunfal', 'Bonita del 69', 'Moto clásica restaurada', 9500, 260, 0.45, 7, { clasico: true }],
  ]),
  ...de('Furgonetas', [
    ['furgoneta', 'Citrel', 'Bodega', 'Furgoneta mixta', 25_500, 1300, 0.75, 3],
    ['furgoneta-electrica', 'Renoval', 'Cangura', 'Furgoneta eléctrica', 36_000, 520, 0.82, 3],
    ['fjord-transito', 'Fjord', 'Tránsito', 'Furgoneta grande', 38_500, 1500, 0.76, 3],
    ['pickup', 'Toyama', 'Hilario', 'Camioneta con caja', 39_500, 1700, 0.86, 5],
    ['hippie-67', 'Volkner', 'Hippie del 67', 'Furgoneta clásica', 52_000, 1300, 0.4, 13, { clasico: true }],
    ['camper', 'Volkner', 'Malibú', 'Furgoneta camper', 58_000, 1500, 0.72, 10],
    ['dodger-bufalo', 'Dodger', 'Búfalo', 'Camioneta grande con caja', 71_000, 2500, 0.7, 8],
    ['autocaravana', 'Benimóvil', 'Costa', 'Autocaravana', 74_000, 1900, 0.68, 11],
    ['benimovil-palacio', 'Benimóvil', 'Palacio', 'Autocaravana de lujo', 145_000, 2300, 0.7, 13],
  ]),
  ...de('Ligeros', [
    ['patinete', 'Xiaolin', 'Ligero', 'Patinete eléctrico', 480, 20, 0.6, 2],
    ['patinete-pro', 'Següey', 'Max', 'Patinete eléctrico de más alcance', 890, 25, 0.72, 3],
    ['bici-electrica', 'Orbeta', 'Urbana', 'Bicicleta eléctrica', 1900, 25, 0.75, 4],
    ['ciclomotor', 'Derbia', 'Variante', 'Ciclomotor de 49', 2200, 180, 0.7, 4, { carnet: 'AM' }],
    ['bici-monte', 'Orbeta', 'Cumbre', 'Bicicleta eléctrica de montaña', 4100, 30, 0.72, 5],
    ['bici-carga', 'Cargabici', 'Familia', 'Bicicleta de carga eléctrica', 4300, 35, 0.75, 3],
    ['cuadriciclo', 'Citrel', 'Dado', 'Cuadriciclo eléctrico', 9200, 140, 0.8, 4, { carnet: 'AM' }],
  ]),
];
/** «un Ferrano Strada», «una Yamura Siete»: con el nombre propio tal cual. */
export const unVehiculo = (f: FichaVehiculo) => `${f.tipo === 'moto' || f.tipo === 'furgoneta' || f.id.startsWith('bici') ? 'una' : 'un'} ${f.nombre}`;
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
