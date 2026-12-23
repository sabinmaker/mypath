import { op, type Lance } from './lances';

export const RANGOS: { nombre: string; /** Lo que te toca al año, en euros de España. */ gana: [number, number]; /** Puntos para subir al siguiente. */ sube: number; /** Lo que cuesta que te dejen marchar. */ salir: number }[] = [
  { nombre: 'A prueba', gana: [1000, 3000], sube: 22, salir: 4000 },
  { nombre: 'De confianza', gana: [3000, 8000], sube: 50, salir: 10_000 },
  { nombre: 'Con gente a tu cargo', gana: [6000, 15_000], sube: 85, salir: 25_000 },
  { nombre: 'Mano derecha', gana: [12_000, 30_000], sube: 125, salir: 60_000 },
  { nombre: 'Al mando', gana: [25_000, 65_000], sube: Infinity, salir: 130_000 },
];
export const NOMBRES_BANDA = ['Los del Muelle', 'La Mesa Larga', 'Los Relojeros', 'Los de la Estación', 'El Círculo del Norte', 'Los Sastres', 'La Casa Verde', 'Los de la Colina', 'La Hermandad del Faro', 'Los Panaderos'];
export const BANDA = {
  /** Que te propongan entrar cada año, si ya andas cerca. */
  propuesta: 0.09, buscar: 0.6, redada: 0.03, ataque: 0.32, sospecha: 0.12,
  /** Años en que todavía se acuerdan de ti si te vas por las malas. */
  rencor: 10,
};

export interface Encargo { id: string; texto: string; rango: [min: number, max: number]; /** En euros de España. */ gana: [number, number]; puntos: number; riesgo: number; amenaza: number; delito: string; /** Lo que pesa por dentro. */ pesa: number; hecho: string }
/** Lo que te piden cada año: qué es y qué trae, nunca cómo se hace. */
export const ENCARGOS: Encargo[] = [
  { id: 'paquete', texto: 'Hay que llevar un paquete al otro lado de la ciudad. No se pregunta qué hay dentro.', rango: [0, 1], gana: [600, 2500], puntos: 10, riesgo: 0.07, amenaza: 2, delito: 'vender', pesa: 2, hecho: 'Has entregado el paquete. Pesaba menos que las ganas de preguntar.' },
  { id: 'vigilar', texto: 'Quieren que vigiles un local durante unas semanas y cuentes quién entra.', rango: [0, 1], gana: [500, 1800], puntos: 8, riesgo: 0.03, amenaza: 1, delito: 'amenazas', pesa: 1, hecho: 'Has pasado tres semanas en un coche. Ahora sabes la vida entera de un ferretero.' },
  { id: 'coche', texto: 'Necesitan que un coche desaparezca antes del lunes.', rango: [0, 2], gana: [1500, 5000], puntos: 12, riesgo: 0.1, amenaza: 3, delito: 'coche', pesa: 3, hecho: 'El coche ya no está. Tampoco preguntes tú.' },
  { id: 'cobrar', texto: 'Alguien debe dinero y se ha acabado la paciencia. Quieren que vayas tú.', rango: [1, 3], gana: [2000, 7000], puntos: 15, riesgo: 0.1, amenaza: 7, delito: 'amenazas', pesa: 7, hecho: 'Has vuelto con el dinero. En la mesa de aquella casa había deberes a medio hacer.' },
  { id: 'almacen', texto: 'Va a llegar un cargamento y alguien tiene que hacerse cargo del almacén.', rango: [1, 3], gana: [4000, 12_000], puntos: 17, riesgo: 0.14, amenaza: 5, delito: 'trafico', pesa: 5, hecho: 'El cargamento ha salido como entró: de noche y sin papeles.' },
  { id: 'dinero', texto: 'Hay mucho dinero que necesita parecer limpio. Han pensado en ti.', rango: [1, 4], gana: [5000, 14_000], puntos: 16, riesgo: 0.09, amenaza: 2, delito: 'blanqueo', pesa: 3, hecho: 'Sobre el papel, una lavandería ha tenido el mejor año de su historia.' },
  { id: 'traidor', texto: 'Alguien de dentro está hablando con quien no debe. Quieren un nombre.', rango: [2, 3], gana: [4000, 11_000], puntos: 19, riesgo: 0.05, amenaza: 10, delito: 'amenazas', pesa: 11, hecho: 'Has dado un nombre. No has vuelto a ver a esa persona y nadie lo ha mencionado.' },
  { id: 'golpe', texto: 'Preparan el golpe del año y quieren que lo dirijas.', rango: [2, 4], gana: [14_000, 55_000], puntos: 26, riesgo: 0.22, amenaza: 9, delito: 'joyeria', pesa: 6, hecho: 'Ha salido bien. Lo han contado en las noticias con más detalles de los que hubo.' },
  { id: 'barrio', texto: 'Otra gente se ha metido en vuestra zona. Hay que decidir qué se hace.', rango: [2, 4], gana: [6000, 20_000], puntos: 22, riesgo: 0.16, amenaza: 18, delito: 'agresion', pesa: 9, hecho: 'La zona vuelve a ser vuestra. Hay menos gente en la calle cuando pasas.' },
  { id: 'cargo', texto: 'Un funcionario puede mirar para otro lado, si alguien se lo pide bien.', rango: [3, 4], gana: [13_000, 42_000], puntos: 24, riesgo: 0.13, amenaza: 3, delito: 'soborno', pesa: 5, hecho: 'El permiso se ha firmado un viernes por la tarde. Habéis brindado con agua.' },
];

export const LANCES_BANDA: Lance[] = [
  { id: 'cena', texto: 'Hay cena con toda la banda. A mitad del segundo plato te piden que digas unas palabras.', opciones: [
    op('Brindar por quien manda', ['Ha asentido una sola vez. Dicen que es mucho.', { lealtad: 8, puntos: 3 }]),
    op('Contar una anécdota', ['Se han reído hasta los que no se ríen nunca.', { lealtad: 6, puntos: 8, felicidad: 4 }], { prueba: ['carisma', 52], mal: ['La anécdota incluía a alguien de la mesa. Se ha hecho un silencio con cubiertos.', { lealtad: -8, amenaza: 5 }] }),
    op('Decir que prefieres escuchar', ['Han pasado a otro. {persona} te ha llenado el vaso.', { lealtad: 1 }]),
  ] },
  { id: 'novato', texto: 'Ha entrado alguien muy joven y no sabe dónde se mete. Te mira como si tú sí lo supieras.', opciones: [
    op('Decirle que se vaya mientras pueda', ['No ha vuelto. Un año después te ha llegado una postal sin firma.', { felicidad: 9, lealtad: -8 }]),
    op('Cuidar de que no le pase nada', ['Le has dado los recados fáciles. Se cree que son los importantes.', { felicidad: 3, lealtad: 3, puntos: 4 }]),
    op('Tratarle como te trataron a ti', ['Ha aprendido deprisa. Te ha dado un poco de miedo verlo.', { felicidad: -5, lealtad: 7, puntos: 7 }]),
  ] },
  { id: 'policia', texto: 'Una inspectora se ha sentado a tu lado en un banco del parque. Sabe tu nombre y te deja una tarjeta.', opciones: [
    op('Romper la tarjeta', ['La has roto en ocho trozos y los has tirado en tres papeleras.', { lealtad: 4 }]),
    op('Guardarla', ['La has metido en un libro que no va a abrir nadie. Por si acaso.', { felicidad: 2, riesgo: -4 }]),
    op('Contárselo al resto', ['Lo han agradecido. Desde entonces, alguien mira siempre por tu ventana.', { lealtad: 12, felicidad: -4 }]),
  ] },
  { id: 'regalo', texto: 'Alguien ha dejado un sobre en tu buzón. Dentro hay dinero y una nota: «Para que no veas nada».', opciones: [
    op('Quedártelo', ['Te lo has quedado y no has visto nada. En realidad, sigues sin saber qué era.', { dinero: 3500, amenaza: 6 }]),
    op('Llevarlo a la banda', ['Lo han contado delante de ti y te han devuelto la mitad.', { dinero: 1700, lealtad: 10 }]),
    op('Dejarlo donde estaba', ['A la mañana siguiente el sobre ya no estaba. La nota, sí.', { felicidad: -2 }]),
  ] },
  { id: 'rival', texto: 'Gente de otra banda te ofrece cambiar de lado. Pagan más.', desde: 1, opciones: [
    op('Decir que no', ['Has dicho que no. Se han despedido con demasiada educación.', { lealtad: 5, amenaza: 6 }]),
    op('Escuchar la oferta', ['Has sacado más de lo que has contado, y nadie se ha enterado.', { dinero: 9000, amenaza: 3 }], { prueba: ['inteligencia', 58], mal: ['Alguien te ha visto en esa mesa y ha tardado una hora en contarlo.', { lealtad: -25, amenaza: 10, felicidad: -6 }] }),
    op('Avisar a los tuyos', ['Les has dado hora y lugar. No has querido saber el resto.', { lealtad: 14, puntos: 8, amenaza: 12, felicidad: -4 }]),
  ] },
  { id: 'familia', texto: 'Has faltado a tres comidas en casa y hoy te han preguntado, sin rodeos, a qué te dedicas.', opciones: [
    op('Decir que tienes un negocio', ['Te han creído, o han preferido creerte. Las dos cosas se parecen mucho.', { felicidad: -4 }]),
    op('Contar la verdad', ['Nadie ha terminado el postre. Al menos ya no tienes que inventar nada.', { felicidad: 2, reputacion: -3 }]),
    op('Enfadarte', ['Has dado un portazo de los que lo confirman todo.', { felicidad: -7 }]),
  ] },
];
