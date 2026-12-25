import { op, type Lance } from './lances';

export type TemaPodcast = 'charlas' | 'crimenes' | 'historia' | 'humor' | 'negocios' | 'amor' | 'deporte' | 'misterio';
export const TEMAS_PODCAST: Record<TemaPodcast, { nombre: string; detalle: string; tira: number; polemica: number }> = {
  charlas: { nombre: 'Charlas sin prisa', detalle: 'Gente interesante y un par de micrófonos', tira: 1, polemica: 0.8 }, humor: { nombre: 'Humor', detalle: 'Reírse de todo, empezando por ti', tira: 1.15, polemica: 1.2 },
  crimenes: { nombre: 'Crímenes reales', detalle: 'Voz grave y música inquietante', tira: 1.3, polemica: 1.1 }, misterio: { nombre: 'Misterio', detalle: 'Casas con ruidos y luces en el cielo', tira: 1.1, polemica: 0.7 },
  historia: { nombre: 'Historia', detalle: 'Batallas, reinas y chismes de hace cinco siglos', tira: 0.85, polemica: 0.5 }, negocios: { nombre: 'Negocios', detalle: 'Cómo lo hicieron quienes lo hicieron', tira: 0.95, polemica: 0.7 },
  amor: { nombre: 'Amor y desamor', detalle: 'Consejos que tú no siempre sigues', tira: 1.05, polemica: 1 }, deporte: { nombre: 'Deporte', detalle: 'Discutir de un penalti durante dos horas', tira: 1.1, polemica: 1.1 },
};
export type Enfoque = 'amable' | 'sincero' | 'polemico';
export const ENFOQUES: Record<Enfoque, { nombre: string; detalle: string; fuerza: number; riesgo: number }> = {
  amable: { nombre: 'Una charla agradable', detalle: 'Nadie sale enfadado', fuerza: 0.8, riesgo: 0.12 }, sincero: { nombre: 'Preguntas sinceras', detalle: 'Se cuentan cosas que no se cuentan en otros sitios', fuerza: 1.1, riesgo: 0.32 }, polemico: { nombre: 'Buscar el titular', detalle: 'Muchos oyentes y muchos problemas', fuerza: 1.6, riesgo: 0.68 },
};
export const NOMBRES_PODCAST = ['Con los cascos puestos', 'Sin guion', 'La otra mitad', 'Hablando de madrugada', 'Lo que no te conté', 'Dos micros y un café', 'Fuera de antena', 'La pausa larga'];
/** A qué se dedican los invitados conocidos. */
export const OFICIOS_INVITADO: [hombre: string, mujer: string, fuerza: number][] = [
  ['actor de una serie de éxito', 'actriz de una serie de éxito', 1.8], ['cocinero con dos estrellas', 'cocinera con dos estrellas', 1.2], ['exfutbolista', 'exfutbolista', 1.7], ['científico que sale en la tele', 'científica que sale en la tele', 1.1], ['cantante de moda', 'cantante de moda', 2], ['escritor superventas', 'escritora superventas', 1.2], ['alpinista', 'alpinista', 1], ['humorista', 'humorista', 1.5], ['empresario muy discutido', 'empresaria muy discutida', 1.4], ['exconcursante de televisión', 'exconcursante de televisión', 1.3],
];
/** `popular` mueve oyentes, en tanto por ciento; `demanda` puede acabar en los tribunales; `puntos` es la polémica que te queda encima. */
export const LANCES_PODCAST: Lance[] = [
  { id: 'corte', texto: 'Alguien ha recortado treinta segundos del episodio. Fuera de contexto, suena fatal. Ya lo han visto dos millones de personas.', opciones: [
    op('Publicar la conversación entera', ['Quien la ha escuchado entera te ha dado la razón. Han sido muchos.', { popular: 25, reputacion: 2 }], { prueba: ['inteligencia', 40], mal: ['La conversación entera dura tres horas. Nadie la ha escuchado.', { popular: 8, reputacion: -4, puntos: 10 }] }),
    op('Pedir perdón', ['Un vídeo corto, sin música triste. Ha bajado la espuma.', { popular: 4, reputacion: 1, felicidad: -2 }]),
    op('Reírte y hacer camisetas', ['La frase está en doce mil camisetas. No todo el mundo se ríe.', { popular: 32, reputacion: -5, dinero: 1800, puntos: 14 }]),
  ] },
  { id: 'secreto', texto: 'El invitado se ha dejado llevar y ha contado algo muy íntimo. Al acabar te pide, muy serio, que lo quites.', opciones: [
    op('Quitarlo', ['Se ha corrido la voz de que contigo se puede hablar tranquilo.', { popular: 4, reputacion: 5 }]),
    op('Dejarlo', ['Es el episodio más escuchado del año. Esa persona ya no te coge el teléfono.', { popular: 38, reputacion: -9, puntos: 18, demanda: 1 }]),
  ] },
  { id: 'marca', texto: 'Una marca de bebidas quiere patrocinarte. Paga muy bien. Solo pide que hables de ella «con naturalidad», cada seis minutos.', opciones: [
    op('Aceptar', ['Has cobrado. Tus oyentes han aprendido a saltar de treinta en treinta segundos.', { dinero: 4200, popular: -9 }]),
    op('Negociar un anuncio corto', ['Un minuto al principio, con gracia. Todos contentos.', { dinero: 2600, popular: 2 }], { prueba: ['carisma', 50], mal: ['Han dicho que gracias, que ya llamarán.', {}] }),
    op('Decir que no', ['Lo has contado en antena y te han aplaudido. Aplausos, eso sí, sin patrocinador.', { popular: 9, reputacion: 2 }]),
  ] },
  { id: 'plantado', texto: 'Todo listo, luces, café, micros. El invitado no aparece. Faltan diez minutos para el directo.', opciones: [
    op('Hacerlo a solas', ['Te has abierto en canal delante del micro. Uno de tus mejores episodios.', { popular: 18, felicidad: 3 }], { prueba: ['creatividad', 45], mal: ['Cuarenta minutos leyendo comentarios. Se ha notado.', { popular: -8 }] }),
    op('Sentar a quien pasaba por allí', ['El técnico del aire acondicionado tenía una vida de película.', { popular: 14, felicidad: 2 }]),
    op('Cancelar', ['Has puesto una canción y un cartel.', { popular: -5 }]),
  ] },
  { id: 'pelea', texto: 'Otra persona con programa propio se ha metido contigo en antena durante media hora. Todo el mundo espera tu respuesta.', opciones: [
    op('Invitarle a tu programa', ['Ha venido. Ha sido la conversación del año, y habéis acabado cenando.', { popular: 40, reputacion: 4 }], { prueba: ['carisma', 55], mal: ['Ha venido, sí. Ha sido una hora de reproches y un micro en el suelo.', { popular: 22, reputacion: -4, puntos: 12 }] }),
    op('Contestar con otra media hora', ['Seis semanas de indirectas. A los dos os ha venido de maravilla.', { popular: 24, reputacion: -3, puntos: 16 }]),
    op('No decir nada', ['A los cuatro días se hablaba de otra cosa.', { popular: 1, reputacion: 1 }]),
  ] },
  { id: 'error', texto: 'Has dado un dato falso en antena. Te has dado cuenta después de publicarlo, y tiene que ver con una persona real y su trabajo.', opciones: [
    op('Corregirlo enseguida', ['Un episodio de rectificación, breve y claro. Te honra.', { popular: -2, reputacion: 4 }]),
    op('Esperar a ver si alguien lo nota', ['Lo ha notado su abogado.', { popular: 5, reputacion: -7, demanda: 2, puntos: 12 }]),
  ] },
  { id: 'gira', texto: 'Un teatro te propone hacer el programa en directo, con público. Mil doscientas butacas.', opciones: [
    op('Decir que sí', ['Lleno. Has salido a saludar tres veces.', { popular: 20, felicidad: 7, dinero: 5200 }], { prueba: ['carisma', 45], mal: ['Media entrada y un micro que pitaba. La gente ha sido muy amable.', { popular: 3, felicidad: -4, dinero: 900 }] }),
    op('Mejor desde tu habitación', ['Has seguido grabando en pijama. También tiene su encanto.', { felicidad: 1 }]),
  ] },
];
