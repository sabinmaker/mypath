/** Catálogo de peinados y barbas. Las medidas están en alturas del modelo: la cabeza mide unas 2,2. */

export interface Corte {
  nombre: string;
  /** Largo de las hebras en la parte de arriba, los lados y la nuca. */
  largo: [arriba: number, lados: number, nuca: number];
  hacia: 'lados' | 'atras' | 'delante' | 'arriba' | 'barrido' | 'fuera';
  /** Dónde se abre la raya: −0,4 izquierda, 0 centro. */
  raya?: number;
  /** Altura a la que se corta el pelo: 6,2 barbilla, 5,6 hombros. */
  hasta?: number;
  volumen?: number;
  flequillo?: 'recto' | 'largo' | 'abierto' | 'lado' | 'corto';
  recogido?: 'cola' | 'cola-alta' | 'mono' | 'mono-alto' | 'dos-monos' | 'dos-colas' | 'trenza' | 'dos-trenzas' | 'semi';
  mechas?: 'rastas' | 'trencitas' | 'pegadas' | 'puntas';
  /** Fija la textura mínima del pelo, para los peinados que la necesitan. */
  rizoMinimo?: number;
  rizoMaximo?: number;
  /** Solo pelo en una franja central o en la parte de arriba. */
  zona?: 'cresta' | 'arriba';
}

export const PEINADOS = {
  rapado: { nombre: 'Rapado', largo: [0.07, 0.06, 0.05], hacia: 'fuera' },
  militar: { nombre: 'Muy corto', largo: [0.2, 0.09, 0.07], hacia: 'delante' },
  corto: { nombre: 'Corto clásico', largo: [0.55, 0.2, 0.14], hacia: 'barrido', raya: -0.38, volumen: 0.5 },
  texturizado: { nombre: 'Corto con textura', largo: [0.46, 0.13, 0.1], hacia: 'arriba', mechas: 'puntas', volumen: 0.8 },
  cesar: { nombre: 'Flequillo corto', largo: [0.42, 0.17, 0.12], hacia: 'delante', flequillo: 'corto' },
  tupe: { nombre: 'Tupé', largo: [0.85, 0.13, 0.1], hacia: 'atras', volumen: 1.5 },
  engominado: { nombre: 'Hacia atrás', largo: [0.95, 0.42, 0.3], hacia: 'atras', volumen: 0.25, rizoMaximo: 1 },
  degradado: { nombre: 'Degradado', largo: [0.62, 0.05, 0.04], hacia: 'barrido', raya: 0.4, volumen: 0.9 },
  cresta: { nombre: 'Cresta', largo: [0.75, 0.05, 0.05], hacia: 'arriba', mechas: 'puntas', volumen: 1.6, zona: 'cresta' },
  hongo: { nombre: 'A tazón', largo: [1.15, 0.5, 0.12], hacia: 'delante', flequillo: 'recto', volumen: 0.5 },
  desenfadado: { nombre: 'Despeinado', largo: [0.8, 0.42, 0.34], hacia: 'barrido', raya: 0.25, volumen: 1.1, mechas: 'puntas' },
  cortina: { nombre: 'Raya al medio', largo: [1.05, 0.5, 0.35], hacia: 'lados', raya: 0, volumen: 0.8 },
  pixie: { nombre: 'Pixie', largo: [0.8, 0.36, 0.22], hacia: 'barrido', raya: -0.3, flequillo: 'lado', volumen: 0.6 },
  garcon: { nombre: 'Corto a lo chico', largo: [0.6, 0.3, 0.2], hacia: 'delante', flequillo: 'abierto', volumen: 0.5 },
  bob: { nombre: 'Media melena corta', largo: [4, 4, 4], hacia: 'lados', raya: -0.25, hasta: 6.35, volumen: 0.6 },
  bobFlequillo: { nombre: 'Melena corta con flequillo', largo: [4, 4, 4], hacia: 'lados', raya: 0, hasta: 6.3, flequillo: 'recto', volumen: 0.6 },
  melenita: { nombre: 'Por los hombros', largo: [4, 4, 4], hacia: 'lados', raya: 0.2, hasta: 5.75, volumen: 0.7 },
  melenitaCapas: { nombre: 'Capas y flequillo largo', largo: [2, 1.7, 1.8], hacia: 'lados', raya: 0, flequillo: 'largo', volumen: 1 },
  larga: { nombre: 'Larga con raya al medio', largo: [5, 5, 5], hacia: 'lados', raya: 0, hasta: 4.3, volumen: 0.6 },
  largaLado: { nombre: 'Larga con raya al lado', largo: [5, 5, 5], hacia: 'lados', raya: -0.35, hasta: 4.4, volumen: 0.9 },
  largaFlequillo: { nombre: 'Larga con flequillo', largo: [5, 5, 5], hacia: 'lados', raya: 0, hasta: 4.3, flequillo: 'recto', volumen: 0.6 },
  largaAtras: { nombre: 'Larga hacia atrás', largo: [5, 5, 5], hacia: 'atras', hasta: 4.6, volumen: 0.8 },
  leonina: { nombre: 'Melena con volumen', largo: [2.2, 1.9, 2], hacia: 'lados', raya: 0.15, volumen: 1.8, rizoMinimo: 1 },
  cola: { nombre: 'Coleta baja', largo: [1, 1, 1], hacia: 'atras', recogido: 'cola' },
  colaAlta: { nombre: 'Coleta alta', largo: [1, 1, 1], hacia: 'atras', recogido: 'cola-alta' },
  mono: { nombre: 'Moño bajo', largo: [1, 1, 1], hacia: 'atras', recogido: 'mono' },
  monoAlto: { nombre: 'Moño alto', largo: [1, 1, 1], hacia: 'atras', recogido: 'mono-alto' },
  dosMonos: { nombre: 'Dos moños', largo: [1, 1, 1], hacia: 'atras', raya: 0, recogido: 'dos-monos' },
  dosColas: { nombre: 'Dos coletas', largo: [1, 1, 1], hacia: 'atras', raya: 0, recogido: 'dos-colas' },
  trenza: { nombre: 'Trenza', largo: [1, 1, 1], hacia: 'atras', recogido: 'trenza' },
  dosTrenzas: { nombre: 'Dos trenzas', largo: [1, 1, 1], hacia: 'atras', raya: 0, recogido: 'dos-trenzas' },
  semirrecogido: { nombre: 'Semirrecogido', largo: [5, 5, 5], hacia: 'lados', raya: 0, hasta: 4.7, recogido: 'semi', volumen: 0.6 },
  afro: { nombre: 'Afro', largo: [0.62, 0.52, 0.42], hacia: 'fuera', rizoMinimo: 3, volumen: 1 },
  afroCorto: { nombre: 'Afro corto', largo: [0.26, 0.16, 0.12], hacia: 'fuera', rizoMinimo: 3, volumen: 1 },
  afroGrande: { nombre: 'Afro grande', largo: [1, 0.95, 0.75], hacia: 'fuera', rizoMinimo: 3, volumen: 1 },
  rastas: { nombre: 'Rastas', largo: [3, 3, 3], hacia: 'lados', raya: 0.1, hasta: 5.1, mechas: 'rastas', volumen: 0.9 },
  trencitas: { nombre: 'Trencitas', largo: [4, 4, 4], hacia: 'lados', raya: 0, hasta: 4.6, mechas: 'trencitas', volumen: 0.6 },
  pegadas: { nombre: 'Trenzas pegadas', largo: [1.8, 1.5, 0.9], hacia: 'atras', mechas: 'pegadas', volumen: 0.1 },
} satisfies Record<string, Corte>;

export type Peinado = keyof typeof PEINADOS;

export interface EstiloBarba { nombre: string; largo: number; densidad: number; zonas: ('bigote' | 'perilla' | 'mandibula' | 'patillas' | 'cuello')[] }
export const BARBAS = {
  afeitado: { nombre: 'Afeitado', largo: 0, densidad: 0, zonas: [] },
  sombra: { nombre: 'Barba de tres días', largo: 0.035, densidad: 0.75, zonas: ['bigote', 'perilla', 'mandibula', 'patillas', 'cuello'] },
  bigote: { nombre: 'Bigote', largo: 0.17, densidad: 1, zonas: ['bigote'] },
  perilla: { nombre: 'Perilla', largo: 0.16, densidad: 1, zonas: ['bigote', 'perilla'] },
  corta: { nombre: 'Barba corta', largo: 0.11, densidad: 1, zonas: ['bigote', 'perilla', 'mandibula', 'patillas', 'cuello'] },
  poblada: { nombre: 'Barba poblada', largo: 0.27, densidad: 1, zonas: ['bigote', 'perilla', 'mandibula', 'patillas', 'cuello'] },
  larga: { nombre: 'Barba larga', largo: 0.62, densidad: 1, zonas: ['bigote', 'perilla', 'mandibula', 'patillas', 'cuello'] },
} satisfies Record<string, EstiloBarba>;
export type Barba = keyof typeof BARBAS;
