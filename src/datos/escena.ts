import type { Arte } from './obras';

/** Los caminos del deporte y el espectáculo que no son un empleo: se decide vivir de ello y se vive de lo que sale. */
export type Vocacion = Arte | 'modelo';
export interface FichaVocacion { nombre: string; de: string; /** Nivel mínimo para empezar. */ pide: number; edad: number; empieza: string }
export const VOCACIONES: Record<Vocacion, FichaVocacion> = {
  artista: { nombre: 'Artista', de: 'Dibujo y pintura', pide: 25, edad: 16, empieza: 'Has decidido vivir de lo que pintas. Has comprado una bata y ya está manchada.' },
  musico: { nombre: 'Músic[o|a]', de: 'Tu mejor instrumento', pide: 45, edad: 16, empieza: 'Has decidido dedicarte a la música. Tus vecinos lo han sabido antes que nadie.' },
  actor: { nombre: 'Act[or|riz]', de: 'Teatro', pide: 30, edad: 16, empieza: 'Has decidido vivir de actuar. Has ensayado la noticia delante del espejo antes de darla en casa.' },
  escritor: { nombre: 'Escritor[|a]', de: 'Escritura', pide: 30, edad: 16, empieza: 'Has decidido vivir de escribir. La primera frase te ha llevado toda la mañana.' },
  comico: { nombre: 'Humorista', de: 'Teatro y sentido del humor', pide: 35, edad: 16, empieza: 'Has decidido vivir de hacer reír. En casa se han reído, pero de otra manera.' },
  bailarin: { nombre: 'Bailar[ín|ina]', de: 'Baile', pide: 40, edad: 16, empieza: 'Has decidido vivir de bailar. Tus pies han pedido hablar contigo.' },
  cineasta: { nombre: 'Director[|a] de cine', de: 'Oficio de cine', pide: 30, edad: 18, empieza: 'Has decidido dirigir tu propio cine. Ya miras la calle por un rectángulo hecho con los dedos.' },
  modelo: { nombre: 'Modelo', de: '', pide: 0, edad: 18, empieza: 'Has decidido dedicarte a la moda. Te has comprado unos zapatos comodísimos para ir hasta los otros.' },
};
export const ORDEN_VOCACIONES: Vocacion[] = ['artista', 'musico', 'actor', 'escritor', 'comico', 'bailarin', 'modelo', 'cineasta'];

// ---------- La carrera de artista ----------

export interface Escalon { nombre: string; donde: string; paga: [number, number]; pide: { nivel: number; nombre: number; critica?: number; vendidos?: number; exposiciones?: number; museos?: number }; sube: string }
export const ESCALONES: Escalon[] = [
  { nombre: 'Aficionad[o|a]', donde: 'Bares y mercadillos', paga: [60, 300], pide: { nivel: 0, nombre: 0 }, sube: '' },
  { nombre: 'Emergente', donde: 'Galería pequeña', paga: [300, 1500], pide: { nivel: 30, nombre: 10, vendidos: 3 }, sube: 'Una galería pequeña quiere enseñar lo que haces. Has preguntado dos veces si hablaban de ti.' },
  { nombre: 'Reconocid[o|a]', donde: 'Galerías y ferias', paga: [2000, 12_000], pide: { critica: 60, nivel: 60, exposiciones: 3, nombre: 45 }, sube: 'Tu nombre ya va solo en los carteles, sin explicar quién eres.' },
  { nombre: 'Consagrad[o|a]', donde: 'Grandes museos', paga: [20_000, 95_000], pide: { critica: 72, nivel: 74, museos: 1, nombre: 80 }, sube: 'Estudian tu obra en las escuelas de arte. Un alumno ha explicado un cuadro tuyo mejor que tú.' },
];
/** Por debajo de este nombre se pierde el escalón. */
export const SE_CAE = [0, 4, 28, 58];
/** Quién puede dejarte una pared. La paga, en euros de 2026, la pone quien encarga. */
export interface ClienteMural { id: string; nombre: string; detalle: string; escalon: number; paga: [number, number]; fama: number; /** Las veces que dicen que sí a alguien normal en su nivel, de 0 a 1. */ facil: number; pide: string; si: string; no: string; /** Lo que pueden querer en la pared, de lo sencillo a lo grande: qué, su género y cuánto se paga frente a lo normal. */ ideas: [que: string, genero: string, paga: number][] }
export const CLIENTES_MURAL: ClienteMural[] = [
  { id: 'comercio', nombre: 'Un comercio del barrio', detalle: 'La persiana o la pared de una tienda', escalon: 0, paga: [300, 900], fama: 0.5, facil: 0.56, pide: 'Una tienda del barrio quiere que le pintes la persiana. Han visto algo tuyo.', si: 'La tienda te deja la persiana. Solo han pedido que se note que está abierta.', no: 'En la tienda te han dicho que la persiana está bien gris.', ideas: [
    ['El nombre de la tienda, con letras grandes', 'Mínimo', 0.45], ['Dos rayas de color y el logotipo', 'Mínimo', 0.5], ['Un gato asomado a la persiana', 'Naturaleza', 0.6], ['Una planta que trepa por la puerta', 'Naturaleza', 0.65],
    ['El escaparate de hace cincuenta años', 'Urbano', 0.85], ['Manchas de color que se ven desde la parada', 'Abstracto', 0.9], ['La calle, vista desde el mostrador', 'Urbano', 1], ['El mar, aunque no haya mar', 'Paisaje', 1.05],
    ['El retrato de quien abrió la tienda', 'Retrato', 1.35], ['Toda la clientela en la cola', 'Retrato', 1.5], ['Una tienda que flota sobre el barrio', 'Surrealista', 1.6], ['La fachada entera, persiana y techo', 'Urbano', 1.8],
  ] },
  { id: 'colegio', nombre: 'Un colegio', detalle: 'La pared del patio', escalon: 1, paga: [1500, 4000], fama: 1, facil: 0.4, pide: 'Un colegio busca a alguien que pinte la pared del patio y ha pensado en ti.', si: 'El colegio te deja la pared del patio. El consejo escolar ha votado a mano alzada.', no: 'El colegio ha preferido gastarse el dinero en una canasta.', ideas: [
    ['Una rayuela que sube por la pared', 'Mínimo', 0.5], ['El abecedario, letra a letra', 'Mínimo', 0.55], ['Las manos de todos los de primero', 'Abstracto', 0.65], ['Un bosque con animales escondidos', 'Naturaleza', 0.7],
    ['El sistema solar, casi a escala', 'Paisaje', 0.9], ['Un mapa del mundo sin fronteras', 'Paisaje', 0.95], ['La ciudad vista por una hormiga', 'Urbano', 1], ['Una ballena que ocupa el patio', 'Naturaleza', 1.1],
    ['Doce personas de la ciencia', 'Retrato', 1.35], ['Una biblioteca de la que salen los cuentos', 'Surrealista', 1.45], ['Retratos de quienes se jubilan', 'Retrato', 1.55], ['Las cuatro paredes del patio', 'Paisaje', 1.8],
  ] },
  { id: 'ayuntamiento', nombre: 'El ayuntamiento', detalle: 'Una fachada a la vista de toda la ciudad', escalon: 2, paga: [6000, 15_000], fama: 5, facil: 0.2, pide: 'El ayuntamiento quiere un mural en una fachada del centro y te lo ofrece a ti.', si: 'El ayuntamiento te da la fachada. Han hecho falta nueve firmas.', no: 'El ayuntamiento ha dado la fachada a otra persona. El tuyo ha quedado «muy arriba».', ideas: [
    ['Franjas de color en una medianera', 'Abstracto', 0.5], ['Una sola línea de punta a punta', 'Mínimo', 0.55], ['Los pájaros del río', 'Naturaleza', 0.65], ['El árbol que cortaron en la plaza', 'Naturaleza', 0.7],
    ['La ciudad hace cien años', 'Urbano', 0.9], ['El mercado un sábado por la mañana', 'Urbano', 1], ['El cielo de la ciudad a las siete', 'Paisaje', 1], ['La vista que tapa el edificio', 'Paisaje', 1.1],
    ['El retrato de una vecina de cien años', 'Retrato', 1.35], ['Una ventana de ocho pisos', 'Surrealista', 1.4], ['Los oficios que ya no quedan', 'Retrato', 1.55], ['Las tres fachadas de la plaza', 'Urbano', 1.8],
  ] },
];
export const PARA_EXPONER = 4;
export const TEMAS_CUADRO = ['Paisaje', 'Marina', 'Bodegón', 'Urbano', 'Retrato', 'Abstracto', 'Surrealista', 'Mínimo'];

// ---------- La música ----------

export const ESTILOS_TEMA = ['Un amor', 'Un desamor', 'La familia', 'Tu ciudad', 'Salir de noche', 'Lo que da rabia', 'Crecer', 'Alguien que ya no está'] as const;
export interface Sello { id: string; nombre: string; detalle: string; nivel: number; publico: number; /** Lo que multiplica las ventas y la parte que te llega. */ alcance: number; parte: number; anios: number; /** Solo con talento o con muchísimos años. */ talento?: true }
export const SELLOS: Sello[] = [
  { id: 'cajon', nombre: 'Discos del Cajón', detalle: 'Dos personas y un perro. Te dejan hacer lo que quieras', nivel: 45, publico: 8, alcance: 1.3, parte: 0.6, anios: 2 },
  { id: 'gato', nombre: 'Gato Azul', detalle: 'Independiente y con buen gusto', nivel: 55, publico: 20, alcance: 1.9, parte: 0.48, anios: 3 },
  { id: 'onda', nombre: 'Onda Larga', detalle: 'Suena en todas las radios. Mira mucho los números', nivel: 64, publico: 38, alcance: 3, parte: 0.36, anios: 4, talento: true },
  { id: 'meridiano', nombre: 'Meridiano Music', detalle: 'La más grande. Solo firma a quien puede llenar estadios', nivel: 74, publico: 60, alcance: 4.6, parte: 0.28, anios: 5, talento: true },
];
export const selloPorId = (id: string) => SELLOS.find((s) => s.id === id)!;
/** Lo que alcanza sin talento, y los años que hacen falta para saltárselo. */
export const TECHO_PUBLICO = 34, ANIOS_EXCEPCION = 28;
export const NOMBRES_BANDA = ['Los Jueves', 'Ascensor Roto', 'Marea Baja', 'Las Persianas', 'Vecinos del Quinto', 'Mapache Lunar', 'Cable Pelado', 'La Última Ronda', 'Perro Verde', 'Calle Cortada', 'Los Turistas', 'Paracetamol', 'Domingo Negro', 'Ruido de Fondo', 'Las Mareas', 'Fuera de Cobertura', 'Planta Baja', 'Café Frío'];
export const ROLES_BANDA = ['voz', 'guitarra', 'bajo', 'bateria', 'teclado'] as const;
export type RolBanda = (typeof ROLES_BANDA)[number];
export const NOMBRE_ROL: Record<RolBanda, string> = { voz: 'Voz', guitarra: 'Guitarra', bajo: 'Bajo', bateria: 'Batería', teclado: 'Teclado' };
/** Con qué instrumentos se cubre cada puesto. */
export const INSTRUMENTOS_ROL: Record<RolBanda, string[]> = { voz: ['voz'], guitarra: ['guitarra', 'electrica', 'banjo', 'ukelele'], bajo: ['bajo', 'contrabajo'], bateria: ['bateria', 'cajon'], teclado: ['piano', 'teclado', 'acordeon'] };
export type AccionMusica = 'ensayar' | 'videoclip' | 'concierto' | 'festival' | 'colaborar' | 'componer';
export const ACCIONES_MUSICA: Record<AccionMusica, { nombre: string; detalle: string; energia: number; porAnio: number; publico?: number; nivel?: number; coste?: number; paga?: number }> = {
  ensayar: { nombre: 'Ensayar a fondo', detalle: 'Suena mejor lo siguiente que hagáis, y os lleváis mejor', energia: 7, porAnio: 2 },
  concierto: { nombre: 'Dar un concierto', detalle: 'Cuanta más gente os siga, más se cobra', energia: 9, porAnio: 3, paga: 420 },
  videoclip: { nombre: 'Grabar un videoclip', detalle: 'De tu última canción. Si gusta, la oye mucha más gente', energia: 9, porAnio: 1, coste: 1800 },
  festival: { nombre: 'Tocar en un festival', detalle: 'Mucha gente que no venía a verte, y algunos se quedan', energia: 10, porAnio: 1, publico: 22, paga: 5200 },
  colaborar: { nombre: 'Colaborar con otro artista', detalle: 'Os prestáis el público', energia: 9, porAnio: 1, publico: 18, paga: 2600 },
  componer: { nombre: 'Componer para otros', detalle: 'La canción la canta otra persona. Tú cobras y nadie se entera', energia: 9, porAnio: 2, nivel: 52, paga: 3400 },
};
export const ROCES = ['{persona} ha llegado tarde a cuatro ensayos seguidos.', '{persona} quiere cambiar de estilo y tú no.', '{persona} dice que siempre se hace lo que tú quieres.', 'Alguien le ha dicho a {persona} que le iría mejor por su cuenta.', '{persona} y tú habéis discutido por el orden de los nombres en el cartel.'];
export const OTRAS_CANCIONES: [string, string][] = [['Lluvia en el parabrisas', 'Vera Lun'], ['No me llames hoy', 'Los Tranvías'], ['Bailar descalzos', 'Nico Arce'], ['Ciento veinte', 'Kiara Voss'], ['Verano prestado', 'Isla Norte'], ['Medianoche y pico', 'DJ Marlo'], ['Te lo dije', 'Sara Quiroga'], ['Gasolina y miel', 'Los Kilómetros'], ['Otra ronda', 'Tito Ferrán'], ['Cometa', 'Aurora Bel'], ['Mil pantallas', 'Neón Club'], ['La del pelo azul', 'Rey Moa'], ['Sin batería', 'Cloe Dunn'], ['Azotea', 'Gran Vía 9'], ['Como si nada', 'Leo Santacruz'], ['Fuego lento', 'Dalia Ríos']];

// ---------- La moda ----------

export interface Agencia { id: string; nombre: string; detalle: string; apariencia: number; fisico: number; /** Lo que mejora los trabajos que consigue. */ mano: number; parte: number }
export const AGENCIAS: Agencia[] = [
  { id: 'percha', nombre: 'La Percha', detalle: 'Catálogos y tiendas de tu zona. Buena para empezar', apariencia: 52, fisico: 35, mano: 1, parte: 0.15 },
  { id: 'silueta', nombre: 'Silueta Models', detalle: 'Trabaja con revistas y marcas conocidas', apariencia: 65, fisico: 48, mano: 1.5, parte: 0.2 },
  { id: 'nord', nombre: 'Nord Agency', detalle: 'Pasarelas en varios países. Exige mucho', apariencia: 76, fisico: 58, mano: 2.3, parte: 0.22 },
  { id: 'vantal', nombre: 'Vantal Paris', detalle: 'La puerta de las grandes casas. Entran cuatro al año', apariencia: 86, fisico: 64, mano: 3.4, parte: 0.25 },
];
export const agenciaPorId = (id: string) => AGENCIAS.find((a) => a.id === id)!;
/** Ninguna existe; unas pagan mucho más que otras. */
export const MARCAS_MODA: [nombre: string, que: string, cache: number, paga: number][] = [
  ['Zarela', 'Ropa para todos los días', 0, 1], ['Mangolia', 'Moda joven', 0, 0.9], ['Bershina', 'Ropa de calle', 0, 0.8], ['Lewis & Son', 'Vaqueros', 14, 1.5], ['Zarpa', 'Ropa de deporte', 20, 1.8], ['Calvert Klint', 'Ropa interior y perfumes', 34, 2.8],
  ['Tomás Hilgar', 'Moda clásica', 34, 2.4], ['Guzzo', 'Alta moda italiana', 55, 5], ['Praline', 'Bolsos y abrigos', 55, 4.6], ['Cronel', 'Alta costura', 70, 8], ['Louis Vartan', 'Lujo francés', 78, 9.5],
];
export type TrabajoModelo = 'catalogo' | 'pasarela' | 'portada' | 'campana' | 'extranjero' | 'madurez';
export const TRABAJOS_MODELO: Record<TrabajoModelo, { nombre: string; detalle: string; energia: number; cache: number; paga: number; sube: number; fama: number; base: number; lugar: 'plato' | 'escenario' | 'ciudad'; bien: string[]; mal: string[] }> = {
  catalogo: { nombre: 'Catálogo', detalle: 'Cuarenta cambios de ropa en un día', energia: 6, cache: 0, paga: 1100, sube: 3, fama: 0, base: 0.72, lugar: 'plato', bien: ['Has hecho el catálogo de {marca}. En agosto llevabas tres abrigos.'], mal: ['En el casting de {marca} te han pedido que te giraras. Seguías girando cuando ha entrado la siguiente persona.'] },
  pasarela: { nombre: 'Pasarela', detalle: 'Un minuto que se ensaya una semana', energia: 9, cache: 12, paga: 3400, sube: 5, fama: 1.5, base: 0.52, lugar: 'escenario', bien: ['Has desfilado para {marca} sin mirar al suelo ni una vez.', 'Has abierto el desfile de {marca}. El zapato era un número menos y nadie lo ha notado.'], mal: ['{marca} buscaba a alguien «más de otoño». Era octubre.'] },
  portada: { nombre: 'Portada de revista', detalle: 'Tu cara en todos los quioscos', energia: 8, cache: 28, paga: 6200, sube: 7, fama: 4, base: 0.4, lugar: 'plato', bien: ['Sales en portada con ropa de {marca}. Tu familia ha comprado catorce ejemplares.'], mal: ['La portada era para ti hasta que alguien famoso ha dicho que sí.'] },
  campana: { nombre: 'Campaña', detalle: 'Carteles, anuncios y pantallas', energia: 10, cache: 40, paga: 21_000, sube: 9, fama: 5, base: 0.38, lugar: 'ciudad', bien: ['Eres la cara de la campaña de {marca}. Te has visto en un autobús y casi lo pierdes.'], mal: ['Has llegado a la última prueba de {marca}. Han elegido a la otra persona, y también al perro.'] },
  extranjero: { nombre: 'Desfiles en otro país', detalle: 'París, Milán o Nueva York, y vuelta', energia: 13, cache: 48, paga: 34_000, sube: 9, fama: 4, base: 0.42, lugar: 'escenario', bien: ['Has desfilado para {marca} en París. De París has visto un pasillo, pero qué pasillo.', 'Has desfilado para {marca} en Milán y te has quedado dos días más.'], mal: ['Has volado para el desfile de {marca} y te han descartado en la prueba de ropa.'] },
  madurez: { nombre: 'Campaña con canas', detalle: 'Cada vez buscan más caras de tu edad', energia: 8, cache: 0, paga: 9000, sube: 5, fama: 2, base: 0.6, lugar: 'plato', bien: ['{marca} te ha elegido para su campaña. Han prometido no quitarte ni una arruga.'], mal: ['{marca} buscaba a alguien de tu edad que no pareciera de tu edad.'] },
};
export const CIUDADES_MODA = ['París', 'Milán', 'Nueva York', 'Londres', 'Tokio'];
