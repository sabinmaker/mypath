import type { Habilidad } from './caracter';

/** Redes sociales: plataformas, formatos, temas y requisitos. Aquí solo hay datos; los cálculos están en `sistemas/redes.ts`. */
export const REDES = ['youtube', 'twitch', 'instagram', 'tiktok', 'x', 'facebook'] as const;
export type Red = (typeof REDES)[number];
export const EDAD_REDES = 14;
/** Desde aquí, si en casa dan permiso. */
export const EDAD_REDES_PERMISO = 12;

/** Seguidores falsos: cuántos y lo que valen, a precios de España. */
export const BOTS: [cantidad: number, coste: number][] = [[1_000, 15], [10_000, 90], [50_000, 350], [250_000, 1_400], [1_000_000, 4_500]];

export const TEMAS_IDS = ['videojuegos', 'tecnologia', 'viajes', 'deportes', 'musica', 'entretenimiento', 'humor', 'educacion', 'cocina', 'reacciones', 'vida', 'arte', 'opinion'] as const;
export type Tema = (typeof TEMAS_IDS)[number];
export interface FichaTema {
  nombre: string;
  habilidad: Habilidad;
  /** Aficiones que también cuentan como saber del tema. */
  aficiones?: string[];
  /** Lo que pagan los anunciantes por este público: 1 es lo corriente. */
  valor: number;
  titulos: string[];
}
export const TEMAS: Record<Tema, FichaTema> = {
  videojuegos: { nombre: 'Videojuegos', habilidad: 'ingenio', aficiones: ['videojuegos'], valor: 0.85, titulos: ['Termino el juego sin tocar el suelo', 'El jefe final me ha pedido perdón', 'Juego con el mando al revés', 'Cien horas para una puerta'] },
  tecnologia: { nombre: 'Tecnología', habilidad: 'intelecto', aficiones: ['inventos'], valor: 1.5, titulos: ['Desmonto un aparato y me sobran piezas', 'Tres trucos que no sabías de tu teclado', 'Un robot que friega regular', 'Lo que nadie cuenta de los cables'] },
  viajes: { nombre: 'Viajes', habilidad: 'social', valor: 1.15, titulos: ['Un fin de semana con una mochila y sin plan', 'Me pierdo a propósito en una ciudad', 'El pueblo que no sale en los mapas', 'Lo que haría distinto en este viaje'] },
  deportes: { nombre: 'Deportes', habilidad: 'deporte', aficiones: ['deporte', 'correr', 'gimnasio'], valor: 1, titulos: ['Treinta días corriendo cada mañana', 'Aprendo un deporte en una semana', 'La rutina que sí cumplo', 'Reto a mi vecina, que tiene 70 años'] },
  musica: { nombre: 'Música', habilidad: 'musica', aficiones: ['musica', 'coro'], valor: 0.8, titulos: ['Compongo una canción con ruidos de casa', 'La canción que llevaba años sin terminar', 'Versiono lo que pida mi madre', 'Toco esto con los ojos cerrados'] },
  entretenimiento: { nombre: 'Entretenimiento', habilidad: 'teatro', aficiones: ['teatro'], valor: 1, titulos: ['Veinticuatro horas diciendo que sí a todo', 'El último en reírse gana', 'Construyo un fuerte en el salón', 'Escondite en una tienda de muebles'] },
  humor: { nombre: 'Humor', habilidad: 'teatro', aficiones: ['teatro'], valor: 0.95, titulos: ['Mi familia, explicada en cinco minutos', 'Todo lo que digo cuando no sé qué decir', 'La cola del banco: una historia', 'Personas que contestan «voy» y no van'] },
  educacion: { nombre: 'Educación', habilidad: 'intelecto', aficiones: ['idiomas', 'lectura'], valor: 1.35, titulos: ['La historia que no te contaron en clase', 'Lo entenderás en ocho minutos', 'Por qué el cielo es azul, con una pecera', 'Cómo estudiar sin sufrir tanto'] },
  cocina: { nombre: 'Cocina', habilidad: 'cocina', aficiones: ['cocina'], valor: 1.1, titulos: ['La tortilla que acabó una discusión', 'Cena para seis con lo que hay en casa', 'La receta secreta de mi abuela, con permiso', 'Pan casero al séptimo intento'] },
  reacciones: { nombre: 'Reacciones', habilidad: 'social', valor: 0.75, titulos: ['Veo mis vídeos de hace años', 'Reacciono a bodas ajenas', 'Mi abuelo escucha música actual', 'No me esperaba este final'] },
  vida: { nombre: 'Vida cotidiana', habilidad: 'social', aficiones: ['jardineria', 'manualidades'], valor: 0.9, titulos: ['Un día normal, de verdad', 'Ordeno el cajón de los cables', 'Me levanto a las cinco durante un mes', 'Lo que he aprendido este año'] },
  arte: { nombre: 'Arte y fotografía', habilidad: 'dibujo', aficiones: ['fotografia', 'dibujo'], valor: 1, titulos: ['Pinto la misma ventana cada mes', 'Una foto al día durante un año', 'Dibujo a quien se sienta enfrente', 'De la idea al cuadro, sin cortes'] },
  opinion: { nombre: 'Actualidad y opinión', habilidad: 'escritura', aficiones: ['escritura', 'lectura'], valor: 0.8, titulos: ['Una opinión que nadie me ha pedido', 'Hilo: lo que está pasando, contado fácil', 'Esto no lo va a leer nadie', 'He cambiado de idea y explico por qué'] },
};

/** Lo que más cuenta en cada tema, además de saber de ello. Suma siempre 1. */
export type Cualidad = 'humor' | 'apariencia' | 'carisma' | 'inteligencia' | 'fisico' | 'creatividad' | 'disciplina';
export const NOMBRE_CUALIDAD: Record<Cualidad, string> = { humor: 'el humor', apariencia: 'la apariencia', carisma: 'el carisma', inteligencia: 'la inteligencia', fisico: 'el físico', creatividad: 'la creatividad', disciplina: 'la disciplina' };
export const CUENTA_EN: Record<Tema, [Cualidad, number][]> = {
  videojuegos: [['humor', 0.4], ['carisma', 0.35], ['disciplina', 0.25]], tecnologia: [['inteligencia', 0.6], ['carisma', 0.4]], viajes: [['apariencia', 0.35], ['carisma', 0.65]],
  deportes: [['fisico', 0.6], ['disciplina', 0.25], ['apariencia', 0.15]], musica: [['creatividad', 0.55], ['carisma', 0.45]], entretenimiento: [['carisma', 0.45], ['humor', 0.35], ['creatividad', 0.2]],
  humor: [['humor', 0.8], ['carisma', 0.2]], educacion: [['inteligencia', 0.65], ['carisma', 0.35]], cocina: [['creatividad', 0.5], ['disciplina', 0.25], ['carisma', 0.25]], reacciones: [['humor', 0.5], ['carisma', 0.5]],
  vida: [['apariencia', 0.4], ['carisma', 0.6]], arte: [['creatividad', 0.75], ['disciplina', 0.25]], opinion: [['inteligencia', 0.5], ['carisma', 0.3], ['humor', 0.2]],
};

export type FormatoId = 'video' | 'directo' | 'foto' | 'story' | 'reel' | 'corto' | 'mensaje' | 'texto' | 'imagen';
export interface FichaFormato {
  id: FormatoId;
  nombre: string;
  boton: string;
  /** Cuánta gente de la que ya te sigue lo ve. */
  alcance: number;
  /** Cuánta gente nueva lo encuentra: 1 es un vídeo de YouTube. */
  descubre: number;
  /** De cada persona que lo ve, cuántas se quedan. */
  convence: number;
  viral: number;
  /** Lo que deja cada mil visualizaciones, a precios de España. */
  pago: number;
  gusta: number;
  comenta: number;
  /** Se escribe un título. */
  titulo?: true;
  /** Se enseñan las visualizaciones. */
  vistas?: true;
  /** Se comparte con un botón propio. */
  comparte?: number;
}
export interface FichaRed {
  nombre: string;
  /** Cómo se llama a quien te sigue. */
  publico: 'suscriptores' | 'seguidores';
  detalle: string;
  /** Color de la marca, para reconocerla de un vistazo. */
  color: string;
  formatos: FichaFormato[];
  temas: Tema[];
  /** Lo que hace falta para que pague la propia red. Sin esto no paga nunca: solo se gana con promociones. */
  cobra?: { seguidores: number; publicaciones: number; vistas?: number };
  /** Cómo se gana dinero aquí, en una frase. */
  paga: string;
  /** Lo que paga una marca por cada mil seguidores, a precios de España. */
  promo: number;
  /** Cuánta gente te busca aquí si ya eres famoso por otra cosa: 1 es donde más. */
  famosos: number;
  /** Los rasgos que mejor encajan con esta red. */
  encaja: string[];
  /** Lo mínimo para que estudien una verificación. Cumplirlo no la garantiza. */
  verifica: { popularidad: number; seguidores: number; anios: number; publicaciones: number };
  respuestas: 'Comentarios' | 'Respuestas';
}
const f = (id: FormatoId, nombre: string, boton: string, [alcance, descubre, convence, viral]: [number, number, number, number], pago: number, gusta: number, comenta: number, extra: Partial<FichaFormato> = {}): FichaFormato => ({ id, nombre, boton, alcance, descubre, convence, viral, pago, gusta, comenta, ...extra });
const CASI_TODOS: Tema[] = ['vida', 'viajes', 'humor', 'cocina', 'deportes', 'musica', 'arte', 'entretenimiento', 'tecnologia', 'videojuegos', 'educacion'];

export const FICHAS_RED: Record<Red, FichaRed> = {
  youtube: {
    nombre: 'YouTube', publico: 'suscriptores', detalle: 'Vídeos largos. Cuesta arrancar, pero es donde mejor se paga.', color: '#ff0000', respuestas: 'Comentarios',
    formatos: [f('video', 'Vídeo', 'Publicar vídeo', [0.85, 1, 0.013, 1], 4, 0.06, 0.006, { titulo: true, vistas: true })],
    temas: ['entretenimiento', 'videojuegos', 'viajes', 'tecnologia', 'deportes', 'musica', 'humor', 'educacion', 'cocina', 'reacciones', 'vida', 'arte'],
    cobra: { seguidores: 1000, publicaciones: 4, vistas: 50_000 }, paga: 'YouTube reparte contigo lo que cobra por los anuncios. Se paga por visualizaciones, y unos temas valen más que otros.', promo: 18, famosos: 0.35, encaja: ['paciente', 'curioso', 'trabajador', 'creativo'], verifica: { popularidad: 34, seguidores: 250_000, anios: 2, publicaciones: 14 },
  },
  twitch: {
    nombre: 'Twitch', publico: 'seguidores', detalle: 'Directos. Cuenta más la constancia que un golpe de suerte.', color: '#9146ff', respuestas: 'Comentarios',
    formatos: [f('directo', 'Directo', 'Hacer un directo', [0.045, 0.028, 0.19, 0.6], 500, 0, 0)],
    temas: ['videojuegos', 'entretenimiento', 'deportes', 'musica', 'tecnologia', 'cocina', 'vida'],
    cobra: { seguidores: 50, publicaciones: 4 }, paga: 'Twitch te paga la mitad de cada suscripción y algo por los anuncios. Las visitas sueltas casi no dan dinero.', promo: 12, famosos: 0.1, encaja: ['extrovertido', 'sociable', 'competitivo', 'alegre'], verifica: { popularidad: 30, seguidores: 80_000, anios: 2, publicaciones: 16 },
  },
  instagram: {
    nombre: 'Instagram', publico: 'seguidores', detalle: 'Fotos, stories y reels. A las marcas les encanta.', color: '#d300c5', respuestas: 'Comentarios',
    formatos: [
      f('foto', 'Fotografía', 'Publicar foto', [0.42, 0.4, 0.008, 0.4], 0, 0.13, 0.004),
      f('story', 'Story', 'Subir story', [0.24, 0.05, 0.003, 0], 0, 0.03, 0.001, { vistas: true }),
      f('reel', 'Reel', 'Publicar reel', [0.75, 1.3, 0.008, 1.4], 0, 0.07, 0.003, { vistas: true }),
    ],
    temas: CASI_TODOS, paga: 'Instagram no paga por publicar. El dinero está en las promociones, y es donde más gastan las marcas.', promo: 10, famosos: 1, encaja: ['sociable', 'extrovertido', 'creativo', 'ambicioso'], verifica: { popularidad: 46, seguidores: 60_000, anios: 1, publicaciones: 12 },
  },
  tiktok: {
    nombre: 'TikTok', publico: 'seguidores', detalle: 'Vídeos cortos. Lo mismo te ven cien personas que un millón.', color: '#fe2c55', respuestas: 'Comentarios',
    formatos: [f('corto', 'Vídeo corto', 'Publicar vídeo', [0.5, 1.7, 0.007, 2], 0, 0.1, 0.004, { vistas: true })],
    temas: [...CASI_TODOS, 'reacciones'], paga: 'TikTok no paga nada por publicar, tengas las visitas que tengas. Aquí solo se gana con promociones.', promo: 7, famosos: 0.7, encaja: ['extrovertido', 'alegre', 'impulsivo', 'valiente'], verifica: { popularidad: 42, seguidores: 150_000, anios: 1, publicaciones: 12 },
  },
  x: {
    nombre: 'X', publico: 'seguidores', detalle: 'Mensajes cortos. Rápido, barato y con facilidad para liarla.', color: '#0f1419', respuestas: 'Respuestas',
    formatos: [f('mensaje', 'Mensaje', 'Publicar mensaje', [0.35, 0.45, 0.005, 1.5], 0.01, 0.03, 0.004, { comparte: 0.007 })],
    temas: ['opinion', 'humor', 'deportes', 'tecnologia', 'musica', 'videojuegos', 'vida'], cobra: { seguidores: 500, publicaciones: 8, vistas: 5_000_000 }, paga: 'X reparte muy poco: unos euros por cada millón de visualizaciones, y pide muchísimas para empezar.', promo: 3, famosos: 0.45, encaja: ['impulsivo', 'valiente', 'curioso', 'pesimista'], verifica: { popularidad: 38, seguidores: 25_000, anios: 1, publicaciones: 15 },
  },
  facebook: {
    nombre: 'Facebook', publico: 'seguidores', detalle: 'Mensajes y fotos para gente que te conoce, y para la amiga de tu tía.', color: '#0866ff', respuestas: 'Comentarios',
    formatos: [
      f('texto', 'Mensaje', 'Publicar mensaje', [0.22, 0.25, 0.005, 0.6], 0.12, 0.05, 0.01),
      f('imagen', 'Fotografía', 'Publicar foto', [0.3, 0.32, 0.006, 0.6], 0.18, 0.08, 0.01),
    ],
    temas: ['vida', 'cocina', 'viajes', 'humor', 'opinion', 'deportes', 'arte'], cobra: { seguidores: 5000, publicaciones: 8 }, paga: 'Facebook paga por visualizaciones, bastante menos que YouTube.', promo: 4, famosos: 0.5, encaja: ['generoso', 'leal', 'sociable', 'tranquilo'], verifica: { popularidad: 44, seguidores: 30_000, anios: 2, publicaciones: 12 },
  },
};
/** Cuánto tira tu forma de ser del público, en cualquier red. */
export const TIRON: Record<string, number> = {
  extrovertido: 0.18, creativo: 0.15, sociable: 0.12, alegre: 0.1, valiente: 0.08, curioso: 0.08, trabajador: 0.08, generoso: 0.06, ambicioso: 0.06, optimista: 0.05, impulsivo: 0.04, competitivo: 0.04, paciente: 0.04, leal: 0.03, responsable: 0.03,
  melancolico: -0.03, prudente: -0.04, egoista: -0.05, rencoroso: -0.05, pesimista: -0.06, desconfiado: -0.08, introvertido: -0.12, timido: -0.16, perezoso: -0.16,
};
/** Marcas inventadas que pagan promociones, por tema. */
export const MARCAS_PROMO: Record<Tema, string[]> = {
  videojuegos: ['Mandovivo', 'Sillón Nivel 9'], tecnologia: ['Cargalia', 'Auriculares Tímpano'], viajes: ['Maletas Rodalía', 'Vuelabarato Sur'], deportes: ['Zapatillas Trotín', 'Barritas Empuje'], musica: ['Guitarras Clavija', 'Altavoces Retumba'],
  entretenimiento: ['Pizzas Medianoche', 'Refrescos Burbujón'], humor: ['Patatas Crujidón', 'Colchones Siestón'], educacion: ['Cuadernos Renglón', 'Academia Lince'], cocina: ['Sartenes Fogonia', 'Aceites Molienda'], reacciones: ['Palomitas Pof', 'Mantas Sofalia'],
  vida: ['Cremas Alba Suave', 'Café Madruga'], arte: ['Pinturas Carmín Viejo', 'Marcos Esquina'], opinion: ['Libros Contraportada', 'Té Sobremesa'],
};
export const formatoDe = (red: Red, id: FormatoId): FichaFormato => {
  const x = FICHAS_RED[red].formatos.find((y) => y.id === id);
  if (!x) throw new Error('Ese formato no existe en esta red');
  return x;
};

/** Publicaciones al año en cada red según lo que te dediques a esto. */
/** Lo que se lleva cada año, de más a menos: cuánto ayuda publicar sobre ello. */
export const EMPUJE_MODA = [1.55, 1.3, 1.15];
export const VER_MODA = { energia: 3 };
/** Abrir una red nueva trae a unos pocos de los que ya te siguen en otra; el resto se va enterando año a año. */
export const ESTRENO = { deOtra: 0.03, porFama: 0.02, cadaAnio: 0.12, hasta: 0.4 };
export const RITMO_REDES = { aficion: 8, ratos: 11, completa: 18 };

/** Fotografías de perfil: tu cara o un dibujo, sobre un color. */
export const FOTOS_PERFIL = ['retrato', 'gato', 'perro', 'montana', 'musica', 'mando', 'cocina', 'camara', 'cohete', 'flor', 'fantasma', 'libro'] as const;
export type FotoPerfil = { que: (typeof FOTOS_PERFIL)[number]; color: number };
export const NOMBRE_FOTO: Record<FotoPerfil['que'], string> = { retrato: 'Tu retrato', gato: 'Un gato', perro: 'Un perro', montana: 'Una montaña', musica: 'Una nota musical', mando: 'Un mando', cocina: 'Un gorro de cocina', camara: 'Una cámara', cohete: 'Un cohete', flor: 'Una flor', fantasma: 'Un fantasma', libro: 'Un libro' };
export const COLORES_PERFIL: [nombre: string, color: string][] = [['Turquesa', '#7fd0c4'], ['Amarillo', '#f3cf62'], ['Rosa', '#f2a5b8'], ['Azul', '#8fb8ee'], ['Lila', '#c3aeea'], ['Naranja', '#f0aa72']];

/** Trozos con los que se inventan los nombres de otros creadores. */
export const APODOS: Record<Tema, string[]> = {
  videojuegos: ['pixelbravo', 'modoleyenda', 'ultimavida'], tecnologia: ['cablesueltos', 'bitsypico', 'sinbateria'], viajes: ['mochilarota', 'otroanden', 'sinmapa'], deportes: ['kilometrocero', 'sinaliento', 'ultimaserie'],
  musica: ['tresacordes', 'fueradetono', 'cuerdafloja'], entretenimiento: ['nosalgasde', 'planraro', 'elgranreto'], humor: ['vayapanorama', 'risafloja', 'esoesmentira'], educacion: ['profedeguardia', 'yaloentiendo', 'datocurioso'],
  cocina: ['sartenada', 'punto.de.sal', 'rebanaditas'], reacciones: ['caradesusto', 'pausaypausa', 'noloveia'], vida: ['lunesotravez', 'tazaymanta', 'cosasdecasa'], arte: ['trazoazul', 'luzdelado', 'papelymugre'], opinion: ['dichoesto', 'terceraversion', 'sinacritud'],
};
