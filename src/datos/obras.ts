import type { Habilidad } from './caracter';

/** Las artes en las que se deja obra: lo que se puede hacer en cada una, sus géneros y su gran premio. Todo lo que se nombra es inventado. */
export const ARTES_ORDEN = ['actor', 'musico', 'cineasta', 'escritor', 'artista', 'comico', 'bailarin'] as const;
export type Arte = (typeof ARTES_ORDEN)[number];

export interface TipoObra {
  id: string;
  nombre: string;
  /** Detrás de «Has estrenado» o parecido, con su artículo. */
  una: string;
  detalle: string;
  energia: number;
  /** Lo que cuesta sacarla adelante y lo que suele dejar, en euros de 2026. */
  coste: number;
  paga: number;
  /** Cuánto puede dar a conocer. */
  fama: number;
  /** Fama que hace falta para que te dejen. */
  pideFama?: number;
  /** Años en el oficio, o maña equivalente. */
  pideNivel?: number;
  /** Hay que haber hecho antes una de estas. */
  despues?: string[];
  /** Las giras se titulan solas y no compiten a premios. */
  gira?: true;
}
export interface FichaArte {
  nombre: string;
  obras: string;
  habilidad: Habilidad;
  /** Se puede empezar por afición, sin vivir de ello. */
  aficion?: true;
  verbo: string;
  premio: string;
  gala: string;
  generos: string[];
  tipos: TipoObra[];
}
const t = (id: string, nombre: string, una: string, detalle: string, energia: number, coste: number, paga: number, fama: number, extra: Partial<TipoObra> = {}): TipoObra => ({ id, nombre, una, detalle, energia, coste, paga, fama, ...extra });

export const ARTES: Record<Arte, FichaArte> = {
  actor: {
    nombre: 'Interpretación', obras: 'Tu filmografía', habilidad: 'teatro', aficion: true, verbo: 'Has rodado', premio: 'el Faro de Oro a la mejor interpretación', gala: 'los Faros de Oro',
    generos: ['Drama', 'Comedia', 'Terror', 'Romántica', 'Policiaca', 'Ciencia ficción', 'Aventuras', 'Histórica', 'Musical', 'Bélica'],
    tipos: [
      t('anuncio', 'Anuncio', 'un anuncio', 'Un día de rodaje y a cobrar', 4, 0, 2200, 1),
      t('teatro', 'Obra de teatro', 'una obra de teatro', 'Función cada noche. A la crítica le gusta', 10, 0, 7000, 3),
      t('serie', 'Serie', 'una serie', 'Entras en el salón de mucha gente', 12, 0, 22_000, 8, { pideNivel: 24 }),
      t('pelicula', 'Película', 'una película', 'Meses fuera de casa', 14, 0, 38_000, 10, { pideNivel: 32, pideFama: 8 }),
      t('superproduccion', 'Superproducción', 'una superproducción', 'Medio mundo verá tu cara', 16, 0, 320_000, 18, { pideNivel: 42, pideFama: 38 }),
    ],
  },
  musico: {
    nombre: 'Música', obras: 'Tu discografía', habilidad: 'musica', aficion: true, verbo: 'Has publicado', premio: 'el Diapasón de Oro', gala: 'los Diapasones',
    generos: ['Pop', 'Rock', 'Rap', 'Flamenco', 'Electrónica', 'Jazz', 'Clásica', 'Reguetón', 'Folk', 'Metal', 'Soul', 'Indie'],
    tipos: [
      t('sencillo', 'Canción', 'una canción', 'Rápida y barata. A veces suena la flauta', 7, 300, 2500, 4),
      t('disco', 'Disco', 'un disco', 'Lo que queda. Puede ganar premios', 15, 2500, 14_000, 9, { pideNivel: 22 }),
      t('salas', 'Gira por salas', 'una gira por salas', 'Muchos kilómetros y poco público, pero tuyo', 13, 1500, 11_000, 4, { despues: ['sencillo', 'disco'], gira: true }),
      t('pais', 'Gira por todo el país', 'una gira por todo el país', 'Escenarios grandes y autobús propio', 16, 12_000, 85_000, 8, { despues: ['disco'], pideFama: 34, gira: true }),
      t('mundial', 'Gira mundial', 'una gira mundial', 'Estadios. No sabrás en qué ciudad estás', 20, 90_000, 780_000, 14, { despues: ['disco'], pideFama: 62, gira: true }),
    ],
  },
  cineasta: {
    nombre: 'Dirección de cine', obras: 'Tu filmografía', habilidad: 'ingenio', verbo: 'Has estrenado', premio: 'el Faro de Oro a la mejor película', gala: 'los Faros de Oro',
    generos: ['Drama', 'Comedia', 'Terror', 'Romántica', 'Policiaca', 'Ciencia ficción', 'Aventuras', 'Histórica', 'Musical', 'Animación'],
    tipos: [
      t('corto', 'Cortometraje', 'un cortometraje', 'Un fin de semana, tres amigos y una idea', 9, 900, 1200, 2),
      t('documental', 'Documental', 'un documental', 'Una historia de verdad', 13, 3000, 11_000, 4),
      t('largo', 'Película', 'una película', 'Con dinero ajeno y nervios propios', 17, 0, 42_000, 10, { despues: ['corto', 'documental'], pideNivel: 26 }),
      t('superproduccion', 'Superproducción', 'una superproducción', 'Explosiones, estrellas y un estudio entero encima', 20, 0, 380_000, 16, { despues: ['largo'], pideFama: 30, pideNivel: 38 }),
    ],
  },
  escritor: {
    nombre: 'Escritura', obras: 'Tus libros', habilidad: 'escritura', aficion: true, verbo: 'Has publicado', premio: 'el Tintero de Plata', gala: 'los Tinteros de Plata',
    generos: ['Novela negra', 'Fantasía', 'Romántica', 'Histórica', 'Terror', 'Ciencia ficción', 'Humor', 'Juvenil', 'Intimista', 'Aventuras'],
    tipos: [
      t('relatos', 'Libro de relatos', 'un libro de relatos', 'Para empezar a que te lean', 9, 200, 1800, 2),
      t('poemario', 'Poemario', 'un poemario', 'Pocos lectores y muy fieles', 8, 200, 900, 2),
      t('novela', 'Novela', 'una novela', 'Un año entero con gente que no existe', 15, 0, 13_000, 7, { pideNivel: 20 }),
      t('saga', 'Saga', 'el primer libro de una saga', 'Si gusta, te esperarán en la puerta', 19, 0, 48_000, 12, { despues: ['novela'], pideFama: 16, pideNivel: 34 }),
    ],
  },
  artista: {
    nombre: 'Arte', obras: 'Tu obra', habilidad: 'dibujo', aficion: true, verbo: 'Has presentado', premio: 'el Gran Lienzo', gala: 'la bienal del Gran Lienzo',
    generos: ['Retrato', 'Paisaje', 'Abstracto', 'Surrealista', 'Urbano', 'Naturaleza', 'Digital', 'Político', 'Mínimo'],
    tipos: [
      t('cuadro', 'Serie de cuadros', 'una serie de cuadros', 'En un bar, una sala pequeña o el portal de casa', 9, 350, 3000, 2),
      t('mural', 'Mural', 'un mural', 'Un muro entero para toda la ciudad', 13, 500, 7000, 5, { pideNivel: 22 }),
      t('exposicion', 'Exposición', 'una exposición', 'En una galería, con copas y silencios', 15, 2000, 24_000, 7, { despues: ['cuadro', 'mural'], pideNivel: 28 }),
      t('museo', 'Exposición en un gran museo', 'una exposición en un gran museo', 'Con tu nombre en la fachada', 18, 0, 130_000, 13, { despues: ['exposicion'], pideFama: 26, pideNivel: 42 }),
    ],
  },
  comico: {
    nombre: 'Humor', obras: 'Tus espectáculos', habilidad: 'teatro', verbo: 'Has estrenado', premio: 'la Carcajada de Oro', gala: 'las Carcajadas de Oro',
    generos: ['Vida diaria', 'Absurdo', 'Humor negro', 'Familia', 'Política', 'Improvisación', 'Autobiográfico', 'Imitaciones'],
    tipos: [
      t('monologo', 'Monólogo', 'un monólogo', 'Tú, un micrófono y gente cenando', 8, 100, 2500, 3),
      t('espectaculo', 'Espectáculo en teatros', 'un espectáculo en teatros', 'Hora y media sin red', 14, 1500, 21_000, 7, { despues: ['monologo'], pideNivel: 26 }),
      t('especial', 'Especial de televisión', 'un especial de televisión', 'Un país entero en el sofá', 16, 0, 90_000, 13, { despues: ['espectaculo'], pideFama: 32 }),
    ],
  },
  bailarin: {
    nombre: 'Danza', obras: 'Tus espectáculos', habilidad: 'deporte', verbo: 'Has estrenado', premio: 'la Zapatilla de Plata', gala: 'las Zapatillas de Plata',
    generos: ['Clásica', 'Contemporánea', 'Flamenco', 'Urbana', 'Jazz', 'Danza teatro', 'Folclore', 'Tango'],
    tipos: [
      t('pieza', 'Pieza corta', 'una pieza corta', 'Diez minutos que cuestan seis meses', 10, 200, 2500, 2),
      t('coreografia', 'Coreografía propia', 'una coreografía propia', 'Otros bailan lo que tú has imaginado', 14, 1500, 15_000, 5, { despues: ['pieza'], pideNivel: 26 }),
      t('gran', 'Gran ballet', 'un gran ballet', 'Con orquesta y telón de terciopelo', 18, 0, 65_000, 11, { despues: ['coreografia'], pideFama: 16, pideNivel: 38 }),
    ],
  },
};
export const tipoObra = (arte: Arte, id: string): TipoObra => { const x = ARTES[arte].tipos.find((y) => y.id === id); if (!x) throw new Error(`Obra desconocida: ${arte} ${id}`); return x; };

export const PAPELES = ['Protagonista', 'Antagonista', 'Secundario', 'Mejor amigo', 'Papel pequeño'] as const;

/** Piezas para inventar títulos. */
export const TITULOS_OBRA = {
  cosa: ['La casa', 'El verano', 'La última carta', 'El silencio', 'La ciudad', 'El invierno', 'La orilla', 'El espejo', 'La noche', 'El jardín', 'La memoria', 'El tren', 'La maleta', 'El faro', 'La herencia', 'El baile', 'La lluvia', 'El vecino', 'La isla', 'El reloj'],
  de: ['de los otros', 'de cristal', 'que no volvió', 'de agosto', 'sin nombre', 'de mi abuela', 'de papel', 'del norte', 'de nadie', 'al revés', 'de los sábados', 'bajo el agua', 'en llamas', 'de sal', 'después de ti', 'de las palomas'],
  sueltos: ['Nadie en casa', 'Mañana, quizá', 'Todo lo que callamos', 'Domingo por la tarde', 'Cuando baje la marea', 'Dos cafés', 'No era yo', 'Casi siempre', 'Los que se quedan', 'Vuelve pronto', 'Lejos de aquí', 'Tercer piso, sin ascensor', 'La próxima vez', 'Hasta que amanezca', 'Un sitio donde llover', 'Ni un paso atrás', 'Llámame cuando llegues', 'Siete lunes'],
};
/** Lo que dice la crítica, de peor a mejor. */
export const CRITICAS: [hasta: number, frases: string[]][] = [
  [30, ['«Dura demasiado, y es corta».', '«Hemos visto cosas peores, pero no muchas».', '«Lo mejor es el cartel».', '«Tiene un principio y, por suerte, un final».']],
  [50, ['«Se deja ver».', '«Correcta. Esa es la palabra: correcta».', '«Con buenas intenciones y poca puntería».', '«Ni fu ni fa, aunque más fa que fu».']],
  [70, ['«Tiene momentos que no se olvidan».', '«Una voz a la que habrá que seguir la pista».', '«Mejor de lo que esperábamos».', '«Emociona sin pedir permiso».']],
  [86, ['«Una de las sorpresas del año».', '«Cuesta encontrarle un defecto».', '«Salimos en silencio, que es el mejor aplauso».', '«Hay que verla dos veces».']],
  [101, ['«Una obra maestra, y no usamos esa palabra a menudo».', '«Se hablará de esto dentro de cincuenta años».', '«No se puede hacer mejor».']],
];
