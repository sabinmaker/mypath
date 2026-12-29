/** Lo que se puede comprar, guardar, regalar y vender. Todas las marcas son inventadas. */
import { aparecido } from './epocas';
import { escaparate, fabricar, type Gema, type Metal } from './joyas';
import { deTemporada, PINTAS, surtir } from './tienda';

export type GrupoObjeto = 'Accesorios' | 'Lujo' | 'Instrumentos' | 'Material' | 'Coleccionables' | 'Regalos' | 'Antiguos' | /** No están en ninguna tienda: solo llegan viviendo. */ 'Recuerdos';
export const GRUPOS_OBJETO: [GrupoObjeto, nombre: string][] = [['Accesorios', 'Joyas y accesorios'], ['Lujo', 'Artículos de lujo'], ['Instrumentos', 'Instrumentos'], ['Material', 'Material de aficiones'], ['Coleccionables', 'Coleccionables'], ['Regalos', 'Regalos']];
export type ClaseObjeto = 'anillo' | 'cadena' | 'collar' | 'pulsera' | 'pendientes' | 'reloj' | 'broche';
export const CLASES_ACCESORIO: [ClaseObjeto, nombre: string][] = [['anillo', 'Anillos'], ['cadena', 'Cadenas'], ['collar', 'Collares'], ['pulsera', 'Pulseras'], ['pendientes', 'Pendientes'], ['reloj', 'Relojes'], ['broche', 'Broches']];
/** De 1 a 4. */
export const CALIDADES = ['', 'Sencillo', 'Buena calidad', 'Alta calidad', 'Pieza excepcional'];

export interface FichaObjeto {
  id: string;
  nombre: string;
  grupo: GrupoObjeto;
  clase?: ClaseObjeto;
  marca?: string;
  /** Material y diseño, en pocas palabras. */
  detalle?: string;
  calidad: number;
  precio: number;
  /** Cambio medio de valor al año y cuánto oscila. */
  tendencia: number;
  oscila: number;
  animo: number;
  /** Afición que se practica mejor con él. */
  aficion?: string;
  /** Para quién acierta más, si es un regalo. */
  para?: 'ninos' | 'pareja';
  /** Aficiones de quien lo recibiría encantado. */
  gusta?: string[];
  /** Se estropea si no lo regalas pronto. */
  dura?: 1;
  /** Cómo es, para dibujarlo: forma, metal y piedra. */
  forma?: FormaJoya;
  /** Lo que no es una joya: qué dibujo lleva y de qué color. */
  pinta?: [forma: string, color: string];
}
export interface FormaJoya { estilo: string; metal: Metal; gema?: Gema }
type Extra = Partial<Pick<FichaObjeto, 'aficion' | 'para' | 'dura' | 'gusta'>>;
const animoPor = (precio: number) => Math.round(Math.min(9, 0.5 + Math.log10(precio) * 1.35) * 2) / 2;
/** Los accesorios pierden al salir de la tienda y los muy buenos aguantan mejor. */
const joya = (clase: ClaseObjeto, id: string, nombre: string, marca: string, detalle: string, calidad: number, precio: number, tendencia = [0, -0.03, -0.008, 0.004, 0.012][calidad]!, oscila = 0.03 + calidad * 0.018): FichaObjeto => ({ id, nombre, grupo: 'Accesorios', clase, marca, detalle, calidad, precio, tendencia, oscila, animo: animoPor(precio) });
const cosa = (grupo: GrupoObjeto, id: string, nombre: string, marca: string | undefined, detalle: string, calidad: number, precio: number, tendencia: number, oscila: number, extra: Extra = {}): FichaObjeto => ({ id, nombre, grupo, ...(marca && { marca }), detalle, calidad, precio, tendencia, oscila, animo: grupo === 'Regalos' ? 0.5 : animoPor(precio), ...extra });

export const OBJETOS: FichaObjeto[] = [
  joya('anillo', 'anillo-acero', 'Anillo de acero', 'Nuvia', 'Acero pulido, liso', 1, 25),
  joya('anillo', 'anillo-plata', 'Anillo fino de plata', 'Nuvia', 'Plata, con una piedra de circonita', 1, 70),
  joya('anillo', 'anillo-trenzado', 'Anillo trenzado', 'Taller Marea', 'Plata trabajada a mano', 2, 180),
  joya('anillo', 'anillo-oro', 'Alianza de oro', 'Casa Ordoval', 'Oro amarillo, liso', 2, 420),
  joya('anillo', 'anillo-zafiro', 'Anillo con zafiro', 'Casa Ordoval', 'Oro blanco y un zafiro ovalado', 3, 1350),
  joya('anillo', 'anillo-diamante', 'Solitario con un diamante', 'Casa Ordoval', 'Oro blanco y un diamante redondo', 3, 2400),
  joya('anillo', 'anillo-esmeralda', 'Anillo de esmeralda', 'Verdane', 'Oro rosa, esmeralda y dos diamantes', 3, 4900),
  joya('anillo', 'anillo-halo', 'Diamante con halo', 'Verdane', 'Platino y treinta diamantes pequeños alrededor de uno grande', 4, 11_800),
  joya('anillo', 'anillo-rosa', 'Diamante rosa', 'Aurelio Tasso', 'Platino y un diamante rosa certificado', 4, 46_000),

  joya('cadena', 'cadena-acero', 'Cadena de acero', 'Nuvia', 'Acero, eslabón fino', 1, 28),
  joya('cadena', 'cadena-plata', 'Cadena de plata', 'Taller Marea', 'Plata, eslabón cubano', 2, 130),
  joya('cadena', 'cadena-oro', 'Cadena de oro', 'Casa Ordoval', 'Oro amarillo, eslabón fino', 2, 450),
  joya('cadena', 'cadena-gruesa', 'Cadena gruesa de oro', 'Kordo', 'Oro macizo. Pesa lo suyo', 3, 3900),
  joya('cadena', 'cadena-diamantes', 'Cadena con diamantes', 'Kordo', 'Oro blanco con diamantes en cada eslabón', 4, 22_000),

  joya('collar', 'collar-cuentas', 'Collar de cuentas', 'Nuvia', 'Vidrio de colores', 1, 22),
  joya('collar', 'collar-luna', 'Collar con una luna', 'Taller Marea', 'Plata y piedra de luna', 2, 145),
  joya('collar', 'collar-inicial', 'Collar con inicial', 'Casa Ordoval', 'Oro, con la letra que elijas', 2, 390),
  joya('collar', 'collar-perlas', 'Collar de perlas', 'Verdane', 'Perlas cultivadas y cierre de oro', 3, 3800),
  joya('collar', 'collar-rubies', 'Gargantilla de rubíes', 'Aurelio Tasso', 'Oro blanco, rubíes y diamantes', 4, 28_500),

  joya('pulsera', 'pulsera-cuero', 'Pulsera de cuero', 'Nuvia', 'Cuero trenzado y cierre de acero', 1, 24),
  joya('pulsera', 'pulsera-plata', 'Brazalete de plata', 'Taller Marea', 'Plata martillada', 2, 165),
  joya('pulsera', 'pulsera-oro', 'Pulsera de oro', 'Casa Ordoval', 'Oro amarillo, malla plana', 3, 950),
  joya('pulsera', 'pulsera-riviere', 'Pulsera de diamantes', 'Verdane', 'Una fila entera de diamantes en oro blanco', 4, 9200),

  joya('pendientes', 'pendientes-aro', 'Aros pequeños', 'Nuvia', 'Acero dorado', 1, 18),
  joya('pendientes', 'pendientes-plata', 'Pendientes de plata', 'Taller Marea', 'Plata, en forma de hoja', 1, 60),
  joya('pendientes', 'pendientes-perla', 'Pendientes de perla', 'Casa Ordoval', 'Oro y perla cultivada', 2, 310),
  joya('pendientes', 'pendientes-diamante', 'Pendientes de diamante', 'Verdane', 'Oro blanco y dos diamantes iguales', 3, 2700),
  joya('pendientes', 'pendientes-zafiro', 'Pendientes largos de zafiro', 'Aurelio Tasso', 'Platino, zafiros y diamantes', 4, 19_500),

  joya('reloj', 'reloj-acero', 'Reloj de acero', 'Tempora', 'Cuarzo y correa de acero', 1, 180, -0.08),
  joya('reloj', 'reloj-automatico', 'Reloj automático', 'Tempora', 'Maquinaria a la vista por detrás', 2, 890, -0.04),
  joya('reloj', 'reloj-suizo', 'Reloj suizo', 'Helvar', 'Acero, esfera azul y correa de piel', 3, 4800, 0, 0.08),
  joya('reloj', 'reloj-buceo', 'Reloj de buceo de edición limitada', 'Helvar', 'Trescientas unidades numeradas', 4, 11_500, 0.015, 0.12),
  joya('reloj', 'reloj-complicado', 'Reloj de alta relojería', 'Brandt & Oriel', 'Oro rosa, fases de la luna y calendario perpetuo', 4, 48_000, 0.015, 0.14),
  joya('broche', 'broche-esmalte', 'Broche de esmalte', 'Taller Marea', 'Un pájaro pintado a mano', 1, 55),
  joya('broche', 'broche-antiguo', 'Broche antiguo de esmeraldas', 'Sin marca', 'Oro y esmeraldas, de hace un siglo', 4, 14_000, 0.012, 0.1),

  cosa('Lujo', 'pluma', 'Pluma estilográfica', 'Lerroux', 'Laca negra y plumín de oro', 3, 480, -0.03, 0.04, { aficion: 'escritura' }),
  cosa('Lujo', 'cristaleria', 'Cristalería tallada', 'Boemar', 'Doce copas de cristal cortado a mano', 3, 850, -0.03, 0.04),
  cosa('Lujo', 'vajilla', 'Vajilla de porcelana', 'Boemar', 'Porcelana con filo de oro', 3, 1700, -0.03, 0.04),
  cosa('Lujo', 'ajedrez-marfil', 'Ajedrez de ébano', 'Lerroux', 'Piezas torneadas y tablero de nogal', 3, 1250, -0.01, 0.05, { aficion: 'ajedrez' }),
  cosa('Lujo', 'lamina', 'Lámina firmada', undefined, 'Tirada de cincuenta', 1, 120, -0.02, 0.08),
  cosa('Lujo', 'fotografia-autor', 'Fotografía de autor', undefined, 'Copia numerada y enmarcada', 2, 650, 0, 0.14),
  cosa('Lujo', 'cuadro-local', 'Cuadro de una pintora local', undefined, 'Óleo, un paisaje de la zona', 2, 1400, 0, 0.22),
  cosa('Lujo', 'escultura', 'Escultura de bronce', undefined, 'Bronce fundido a la cera perdida', 3, 5200, 0.005, 0.16),
  cosa('Lujo', 'pintor-emergente', 'Lienzo de un artista que empieza', undefined, 'Puede valer mucho o nada', 2, 8500, 0, 0.38),
  cosa('Lujo', 'pintura-siglo', 'Pintura del siglo XIX', undefined, 'Óleo con certificado', 3, 34_000, 0.015, 0.14),
  cosa('Lujo', 'gran-firma', 'Obra de una gran firma', undefined, 'De las que piden prestadas los museos', 4, 190_000, 0.02, 0.2),

  cosa('Instrumentos', 'armonica', 'Armónica', 'Volari', 'Metal y madera de peral', 1, 35, -0.05, 0.03, { aficion: 'musica' }),
  cosa('Instrumentos', 'ukelele', 'Ukelele', 'Costa Brava', 'Caoba, tamaño concierto', 1, 95, -0.04, 0.03, { aficion: 'musica' }),
  cosa('Instrumentos', 'guitarra', 'Guitarra española', 'Costa Brava', 'Cedro y palosanto', 2, 480, -0.02, 0.04, { aficion: 'musica' }),
  cosa('Instrumentos', 'electrica', 'Guitarra eléctrica', 'Redwave', 'Aliso, tres pastillas, color crema', 2, 880, -0.03, 0.05, { aficion: 'musica' }),
  cosa('Instrumentos', 'bateria', 'Batería', 'Redwave', 'Cinco cuerpos de abedul. Avisa a los vecinos', 2, 1250, -0.06, 0.04, { aficion: 'musica' }),
  cosa('Instrumentos', 'teclado', 'Piano digital', 'Volari', 'Ochenta y ocho teclas contrapesadas', 2, 950, -0.12, 0.04, { aficion: 'musica' }),
  cosa('Instrumentos', 'saxofon', 'Saxofón alto', 'Lemaire', 'Latón lacado', 3, 2300, -0.03, 0.04, { aficion: 'musica' }),
  cosa('Instrumentos', 'violin', 'Violín de taller', 'Taller Ansaldi', 'Arce y abeto, hecho a mano', 3, 3200, 0.005, 0.05, { aficion: 'musica' }),
  cosa('Instrumentos', 'piano', 'Piano de pared', 'Grauer', 'Madera de cerezo', 3, 6800, -0.03, 0.04, { aficion: 'musica' }),
  cosa('Instrumentos', 'piano-cola', 'Piano de cola', 'Grauer', 'De concierto, lacado en negro', 4, 32_000, -0.015, 0.04, { aficion: 'musica' }),
  cosa('Instrumentos', 'violin-antiguo', 'Violín del siglo XVIII', 'Escuela de Cremona', 'Restaurado y con historia', 4, 72_000, 0.018, 0.07, { aficion: 'musica' }),

  cosa('Coleccionables', 'cromos', 'Cromos difíciles de encontrar', undefined, 'Álbum casi completo', 1, 420, 0, 0.35),
  cosa('Coleccionables', 'figuras', 'Figuras de plomo', 'Miniaturas Belmar', 'Pintadas a mano', 1, 160, -0.01, 0.12),
  cosa('Coleccionables', 'vinilos', 'Colección de vinilos', undefined, 'Primeras ediciones', 2, 700, 0.01, 0.1),
  cosa('Coleccionables', 'sellos', 'Álbum de sellos', undefined, 'Tres continentes y un sello raro', 2, 900, -0.02, 0.06),
  cosa('Coleccionables', 'comics', 'Cómics antiguos', undefined, 'En funda y sin abrir', 2, 1300, 0.012, 0.18),
  cosa('Coleccionables', 'monedas', 'Monedas de plata', undefined, 'Del siglo pasado', 2, 1600, 0.008, 0.1),
  cosa('Coleccionables', 'camiseta', 'Camiseta firmada por una leyenda', undefined, 'Con certificado', 3, 2600, 0.01, 0.18, { aficion: 'futbol' }),
  cosa('Coleccionables', 'vino', 'Botellas de una gran añada', 'Bodegas Alcorán', 'Seis botellas en su caja', 3, 3400, 0.015, 0.14),
  cosa('Coleccionables', 'primera-edicion', 'Primera edición de una gran novela', undefined, 'Firmada por el autor', 3, 7500, 0.015, 0.1, { aficion: 'lectura' }),
  cosa('Coleccionables', 'moneda-oro', 'Moneda de oro romana', undefined, 'Se distingue hasta la nariz del emperador', 4, 13_500, 0.012, 0.1),

  cosa('Regalos', 'rosas', 'Docena de rosas', 'Floristería Brisa', 'Rojas, con el tallo largo', 2, 48, -0.9, 0.02, { para: 'pareja', dura: 1 }),
  cosa('Regalos', 'flores', 'Ramo de flores', 'Floristería Brisa', 'Flores de temporada', 1, 28, -0.9, 0.02, { para: 'pareja', dura: 1 }),
  cosa('Regalos', 'comic', 'Cómic', undefined, 'Historia completa, en tapa dura', 1, 24, -0.1, 0.02, { gusta: ['lectura', 'videojuegos', 'dibujo'] }),
  cosa('Regalos', 'novela', 'Novela', undefined, 'De las que no se sueltan', 1, 22, -0.15, 0.02, { gusta: ['lectura', 'escritura', 'debate'] }),
  cosa('Regalos', 'disco', 'Disco de vinilo', 'Surco Lento', 'Doble, con el libreto dentro', 2, 34, -0.04, 0.04, { gusta: ['musica', 'coro', 'baile'] }),
  cosa('Regalos', 'videojuego', 'Videojuego', 'Mandovivo', 'El que todo el mundo está comentando', 2, 65, -0.35, 0.02, { gusta: ['videojuegos', 'ajedrez', 'inventos'] }),
  cosa('Regalos', 'balon', 'Balón de reglamento', 'Trotín', 'Cosido, para jugar de verdad', 1, 32, -0.25, 0.02, { gusta: ['futbol', 'baloncesto', 'voleibol', 'rugby', 'deporte'] }),
  cosa('Regalos', 'mancuernas', 'Par de mancuernas', 'Trotín', 'De peso regulable y con buen agarre', 2, 110, -0.4, 0.02, { gusta: ['correr', 'gimnasio', 'deporte', 'senderismo', 'tenis', 'padel'] }),
  cosa('Regalos', 'pinturas', 'Maletín de pinturas', 'Carmín Viejo', 'Óleo, acuarela y cuatro pinceles', 2, 58, -0.2, 0.02, { gusta: ['dibujo', 'manualidades', 'fotografia'] }),
  cosa('Regalos', 'juego-mesa', 'Juego de mesa', 'Osadía', 'De tres a seis personas, y alguna discusión', 2, 38, -0.1, 0.02, { gusta: ['ajedrez', 'magia', 'debate', 'idiomas'] }),
  cosa('Regalos', 'cuchillos', 'Juego de cocina', 'Fogonia', 'Sartén, cazo y tabla de olivo', 2, 85, -0.15, 0.02, { gusta: ['cocina'] }),
  cosa('Regalos', 'planta', 'Planta de interior', 'Floristería Brisa', 'Pide poca agua y mucha luz', 1, 26, -0.2, 0.02, { gusta: ['huerto', 'aves', 'senderismo'] }),
  cosa('Regalos', 'mochila', 'Mochila de montaña', 'Rodalía', 'Treinta litros y mil bolsillos', 2, 78, -0.15, 0.02, { gusta: ['senderismo', 'exploradores', 'pesca', 'esqui', 'ciclismo', 'aves'] }),
  cosa('Regalos', 'esterilla', 'Esterilla y cojín', 'Alba Suave', 'Para estirarse en el salón', 1, 36, -0.2, 0.02, { gusta: ['yoga', 'baile', 'gimnasio'] }),
  cosa('Regalos', 'entradas', 'Entradas para un concierto', undefined, 'Dos, y bastante cerca del escenario', 3, 130, -0.9, 0.02, { dura: 1, gusta: ['musica', 'coro', 'baile', 'teatro'] }),
  cosa('Regalos', 'jersey', 'Jersey de lana', 'Alba Suave', 'Calentito y del color que le gusta', 2, 55, -0.3, 0.02),
  cosa('Regalos', 'bombones', 'Caja de bombones', 'Cacaolina', 'Veinticuatro, y nadie sabe de qué es cada uno', 1, 22, -0.9, 0.02, { dura: 1 }),
  cosa('Regalos', 'peluche', 'Peluche gigante', 'Osadía', 'Más grande que quien lo recibe', 1, 35, -0.2, 0.02, { para: 'ninos' }),
  cosa('Regalos', 'juguete', 'Tren de madera', 'Osadía', 'Con doce metros de vía', 2, 65, -0.12, 0.02, { para: 'ninos' }),
  cosa('Regalos', 'casa-munecas', 'Casa de muñecas', 'Osadía', 'Tres plantas y luz en las habitaciones', 3, 190, -0.06, 0.03, { para: 'ninos' }),
  cosa('Regalos', 'libro-dedicado', 'Libro dedicado', undefined, 'Firmado para quien tú digas', 2, 32, -0.1, 0.02),
  cosa('Regalos', 'album-fotos', 'Álbum con vuestras fotos', undefined, 'Hecho a mano, con cien fotos', 3, 75, -0.1, 0.02),
  cosa('Regalos', 'perfume', 'Perfume', 'Isolde', 'Azahar, madera y algo que no se sabe', 2, 95, -0.4, 0.02, { para: 'pareja' }),
  cosa('Regalos', 'cesta', 'Cesta gastronómica', 'La Alacena', 'Quesos, conservas y una botella', 2, 110, -0.9, 0.02, { dura: 1 }),
  cosa('Regalos', 'caja-musica', 'Caja de música', 'Volari', 'Suena un vals', 3, 140, -0.03, 0.03, { para: 'pareja' }),
  cosa('Regalos', 'globo', 'Experiencia en globo', 'Alto Vuelo', 'Un amanecer para dos', 3, 290, -0.9, 0.02, { para: 'pareja', dura: 1 }),
];
/** Ya no se venden, pero en las partidas antiguas puede haber quien los tenga. */
const vieja = (id: string, nombre: string, precio: number, tendencia: number, aficion?: string): FichaObjeto => cosa('Antiguos', id, nombre, undefined, '', 2, precio, tendencia, 0.05, { ...(aficion && { aficion }) });
const RETIRADOS = [vieja('movil', 'Móvil de gama alta', 1150, -0.35), vieja('portatil', 'Ordenador portátil', 1300, -0.3), vieja('consola', 'Consola de videojuegos', 520, -0.25, 'videojuegos'), vieja('camara', 'Cámara de fotos profesional', 2100, -0.18, 'fotografia'), vieja('televisor', 'Televisor enorme', 1600, -0.32), cosa('Material', 'telescopio', 'Telescopio motorizado', undefined, '', 2, 1450, -0.12, 0.05, { aficion: 'astronomia' })];

/** Lo que solo se consigue si te pasa. Valen poco dinero y mucho cariño. */
const recuerdo = (id: string, nombre: string, detalle: string, precio: number, forma: string, color: string, calidad = 2): FichaObjeto => ({ ...cosa('Recuerdos', id, nombre, undefined, detalle, calidad, precio, 0.012, 0.03), animo: 5, pinta: [forma, color] });
export const RECUERDOS: FichaObjeto[] = [
  recuerdo('r-corona', 'Corona del baile', 'Latón dorado y piedras de cristal', 45, 'corona', '#d9a942'),
  recuerdo('r-medalla', 'Medalla de ciencias', 'Metal dorado, con una cinta de dos colores', 18, 'medallon', '#d9a942', 1),
  recuerdo('r-trofeo', 'Copa del concurso de disfraces', 'Metal plateado y peana de madera', 25, 'trofeo', '#c3ccd4', 1),
  recuerdo('r-fosil', 'Fósil de caracola', 'Piedra. Tiene millones de años y no se le notan', 90, 'fosil', '#c79a62', 3),
  recuerdo('r-bolsillo', 'Reloj de bolsillo', 'Plata dorada, con su cadena. Se le da cuerda cada noche', 380, 'bolsillo', '#cfa04a', 3),
  recuerdo('r-mensaje', 'Mensaje en una botella', 'Vidrio verde y un papel que cruzó el mar', 30, 'mensaje', '#5fa98c'),
  recuerdo('r-balon', 'Balón del gol', 'Con la firma de todo el equipo', 28, 'balon', '#23272e', 1),
  recuerdo('r-musica', 'Caja de música antigua', 'Madera y latón. Le falta una nota', 160, PINTAS['caja-musica']![0], PINTAS['caja-musica']![1], 3),
];
for (const x of [...OBJETOS, ...RETIRADOS]) if (PINTAS[x.id]) x.pinta = PINTAS[x.id]!;
/** Todo lo que se vende y no es una joya. */
export const TIENDA = [...OBJETOS.filter((o) => o.grupo !== 'Accesorios'), ...surtir(cosa)];
const porId = new Map([...OBJETOS, ...RETIRADOS, ...RECUERDOS, ...TIENDA].map((x) => [x.id, x]));
/** Joyas y accesorios: los de siempre y los que salen del taller. */
const JOYAS = [...OBJETOS.filter((o) => o.grupo === 'Accesorios'), ...fabricar(joya)];
for (const x of JOYAS) porId.set(x.id, x);
/** Lo que hay en la joyería un año. `vida` cambia el orden de una vida a otra. */
export const enLaJoyeria = (clase: ClaseObjeto, anio: number, vida: number) => escaparate(JOYAS, clase, anio, vida);
const EN_ESCAPARATE: Partial<Record<GrupoObjeto, number>> = { Lujo: 18, Instrumentos: 18, Coleccionables: 18, Regalos: 27 };
/** Lo que se necesita para practicar está siempre: de cada clase, lo más barato y lo que toque ese año. */
export function enLaTiendaDe(formas: string[], anio: number, vida: number): FichaObjeto[] {
  return formas.flatMap((forma) => { const todos = TIENDA.filter((o) => (o.grupo === 'Instrumentos' || o.grupo === 'Material') && o.pinta?.[0] === forma && aparecido('objeto', o.id, anio)).sort((a, b) => a.precio - b.precio); return [...new Set([...todos.slice(0, 1), ...deTemporada(todos, anio, vida, 3)])]; }).sort((a, b) => a.precio - b.precio);
}
/** Lo que hay en las demás tiendas un año. */
export const enLaTienda = (grupo: GrupoObjeto, anio: number, vida: number) => deTemporada(TIENDA.filter((o) => o.grupo === grupo && aparecido('objeto', o.id, anio)), anio, vida, EN_ESCAPARATE[grupo] ?? 18);
export function objetoPorId(id: string): FichaObjeto {
  const x = porId.get(id);
  if (!x) throw new Error(`No existe el objeto ${id}`);
  return x;
}
/** Quien compra algo usado paga menos de lo que vale. */
export const VENTA_OBJETO = 0.78;
