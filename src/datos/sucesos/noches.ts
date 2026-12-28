import { elige, type FichaSuceso } from './fichas';

/** Lo que puede pasar en una noche de fiesta. Solo salen desde `sistemas/noches.ts`, que decide cuáles encajan. */
const n = (extra: Partial<FichaSuceso> = {}): Partial<FichaSuceso> => ({ momentos: ['fiesta'], claves: ['noche'], repetirTras: 3, ...extra });

export const SUCESOS_NOCHE: FichaSuceso[] = [
  elige('n-escenario', 16, 90, 'Alguien te tiende la mano desde el escenario. Quieren que subas.', [
    [{ texto: 'Subir y darlo todo', prueba: { de: 'carisma', dificultad: 45 } }, [1, 'Te han coreado el nombre. No sabes ni cómo lo sabían.', { felicidad: 8, popularidad: 1, caracter: ['extrovertido', 1] }], [1, 'Te has enredado con un cable y habéis caído los dos.', { felicidad: -3, salud: -1 }]],
    ['Empujar a otra persona', [1, 'Ha subido encantada. Has quedado de maravilla sin moverte.', { felicidad: 3 }]],
    ['Esconderte en el baño', [1, 'Allí había más gente escondida. Habéis hecho grupo.', { felicidad: 2 }]],
  ], n()),
  elige('n-conocer', 18, 75, 'En la barra, {persona} se ríe de lo mismo que tú. Os quedáis mirando.', [
    [{ texto: 'Acercarte a hablar', prueba: { de: 'carisma', dificultad: 40 } }, [1, 'Habéis hablado hasta que han barrido la sala. Tienes su teléfono.', { cercania: 18, felicidad: 7 }], [1, 'La música estaba tan alta que ha entendido otro nombre. Aún te llama así.', { cercania: 6, felicidad: 1 }]],
    ['Invitar<le|la> a algo', [2, 'Ha dicho que la próxima la paga su bolsillo. Habrá próxima.', { cercania: 14, felicidad: 5, dinero: ['Ocio', -14] }], [1, 'Se ha tomado la copa y se ha ido con sus amigos.', { cercania: -4, felicidad: -2, dinero: ['Ocio', -14] }]],
    ['Dejarlo pasar', [1, 'Has seguido con lo tuyo. A ratos os habéis vuelto a mirar.', { felicidad: 0.5 }]],
  ], n({ conoce: 36 })),
  elige('n-ligue', 18, 70, 'Llevas una hora bailando con {persona} y cada vez hay menos distancia.', [
    ['Dejaros llevar', [2, 'Os habéis besado en mitad de la pista. Al día siguiente habéis quedado sin ruido de fondo, y ha seguido gustándote.', { cercania: 26, felicidad: 10, romance: 'empezar' }], [2, 'Ha sido un beso muy bueno y nada más. Os habéis despedido con cariño.', { cercania: 8, felicidad: 5 }]],
    ['Iros juntos', [3, 'Os habéis ido antes de que encendieran las luces.', { cercania: 8, felicidad: 7, romance: 'noche' }], [1, 'En la puerta ha pedido un taxi para una persona. Buenas noches.', { felicidad: -2 }]],
    ['Proponerle un café otro día', [2, 'Ha dicho que sí antes de que terminaras la frase.', { cercania: 20, felicidad: 7 }], [1, 'El café nunca llega a tener fecha.', { cercania: 2, felicidad: -1 }]],
    ['Despedirte', [1, 'Has preferido irte con buen sabor de boca.', { felicidad: 1 }]],
  ], n({ conoce: 44, flechazo: true, si: 'sinPareja' })),
  elige('n-tentacion', 18, 70, '{persona} no te quita ojo en toda la noche. Tu pareja no está aquí.', [
    ['Decirle que tienes pareja', [1, 'Se ha disculpado y habéis acabado hablando de vuestras vidas.', { felicidad: 2, caracter: ['leal', 1] }]],
    ['Tontear un poco', [2, 'No ha pasado de ahí, pero has vuelto a casa sin hacer ruido.', { felicidad: 2, deja: 'secreto' }], [1, 'Alguien os ha visto. El lunes lo sabía medio mundo.', { felicidad: -6, reputacion: -3 }]],
    ['Irte con <él|ella>', [3, 'Has mirado el teléfono, lo has guardado y os habéis ido juntos.', { cercania: 8, felicidad: 4, romance: 'noche' }], [1, 'En el último momento se ha encontrado con unos amigos. Quizá haya sido mejor así.', { felicidad: -1 }]],
    ['Irte a casa', [1, 'Te has metido en la cama a las dos, y te ha parecido un plan buenísimo.', { felicidad: 2 }]],
  ], n({ conoce: 34, flechazo: true, si: 'conPareja' })),
  elige('n-bronca', 18, 60, 'Te han empujado, se te ha caído la bebida encima y encima se ríen.', [
    [{ texto: 'Tomártelo con humor', prueba: { de: 'carisma', dificultad: 44 } }, [1, 'Les has hecho reír de verdad y te han invitado a otra.', { felicidad: 4 }], [1, 'No tenía gracia para nadie. Te has ido con la camisa mojada.', { felicidad: -2 }]],
    ['Encararte', [1, 'Han dado un paso atrás. Tú también, por dentro.', { felicidad: 1, caracter: ['impulsivo', 1] }], [2, 'Ha acabado a empujones. Un labio partido y la noche terminada.', { salud: -5, felicidad: -6 }], [1, 'Ha llegado la policía y te ha tocado acompañarles.', { salud: -3, felicidad: -8, detenido: 'pelea' }]],
    ['Avisar a seguridad', [1, 'Los han sacado por la puerta de atrás.', { felicidad: 2 }]],
  ], n()),
  elige('n-amigo-mal', 16, 65, '{persona} ha bebido demasiado y se ha sentado en el suelo del baño.', [
    ['Quedarte a su lado', [3, 'Dos horas sentados en el suelo, agua y paciencia. Lo recordará siempre.', { cercania: 16, felicidad: 1, energia: -4 }]],
    ['Llamar a una ambulancia', [2, 'Han venido enseguida. «Has hecho bien en llamar», te han dicho.', { cercania: 14, felicidad: 2, reputacion: 1 }], [1, 'No era para tanto y te ha puesto mala cara. Volverías a hacerlo.', { cercania: 2 }]],
    ['Seguir de fiesta', [2, 'Se ha ido por su cuenta. Lleva una semana sin contestarte.', { cercania: -18, felicidad: -4 }], [1, 'Han tenido que llevársel<o|a> al hospital. No estabas.', { cercania: -26, felicidad: -9, deja: 'verguenza' }]],
  ], n({ con: 'amigo' })),
  elige('n-vomitona', 18, 60, 'El suelo se mueve. O te mueves tú. Necesitas decidir algo ya.', [
    ['Salir a que te dé el aire', [1, 'Una farola te ha sujetado un buen rato. Has vuelto a casa enter[o|a].', { felicidad: -1, salud: -1 }]],
    ['Pedir ayuda', [1, 'Una chica que pasaba te ha dado agua y ha esperado el taxi contigo.', { felicidad: 1 }]],
    ['Pedir otra', [1, 'Has despertado en una camilla, con una pulsera de papel y mucha sed.', { salud: -12, felicidad: -8, adiccion: ['alcohol', 10] }], [1, 'No recuerdas el final. Los demás sí, y se turnan para contártelo.', { salud: -5, felicidad: -4, reputacion: -3, deja: 'verguenza' }]],
  ], n({ repetirTras: 2 })),
  elige('n-mensaje', 18, 55, 'Tienes el móvil en la mano y el chat de alguien de tu pasado abierto. Son las cuatro.', [
    ['Escribirle', [1, 'Lo ha leído. No ha contestado. Llevas tres días mirando esas dos marcas.', { felicidad: -5 }], [1, 'Ha contestado «yo también me acuerdo de ti». Habéis hablado hasta el amanecer.', { felicidad: 4 }], [1, 'Se lo has mandado a tu jefa.', { felicidad: -4, reputacion: -2, rendimiento: -3 }]],
    ['Darle el móvil a alguien', [1, 'Por la mañana has leído el borrador. Menos mal.', { felicidad: 3 }]],
    ['Apagarlo', [1, 'Nada que lamentar. Qué sensación tan rara.', { felicidad: 2 }]],
  ], n()),
  elige('n-video', 18, 60, 'Has bailado encima de una mesa. La mesa ha aguantado. Alguien lo ha grabado.', [
    ['Pedir que lo borre', [2, 'Lo ha borrado delante de ti.', { felicidad: 1 }], [1, 'Ha dicho que sí. Ha dicho que sí muchas veces.', { felicidad: -2, luego: ['n-video-vuelve', 2, 8] }]],
    ['Subirlo tú', [2, 'Ha gustado muchísimo. Hasta tu tía ha comentado.', { felicidad: 5, seguidores: 0.05, popularidad: 1 }], [1, 'En el trabajo lo han visto antes que tú el café.', { felicidad: -4, rendimiento: -4, reputacion: -2 }]],
    ['No darle importancia', [2, 'Se ha perdido entre otros mil vídeos.', { felicidad: 2 }], [1, 'Nadie lo ha vuelto a mencionar. Todavía.', { felicidad: 1, luego: ['n-video-vuelve', 2, 8] }]],
  ], n({ repetirTras: 6 })),
  elige('n-video-vuelve', 20, 70, 'Ha reaparecido aquel vídeo en el que bailabas encima de una mesa. Lo tiene todo el mundo.', [
    ['Reírte de ti', [1, 'Te han pedido una segunda parte. Asunto cerrado.', { felicidad: 3, popularidad: 1, reputacion: 1 }]],
    ['Pedir que lo quiten', [1, 'Lo han quitado de un sitio y ha aparecido en cuatro.', { felicidad: -5, reputacion: -3 }], [1, 'Lo han quitado sin discutir.', { felicidad: 1 }]],
    ['Decir que no eres tú', [1, 'Llevabas la misma chaqueta.', { felicidad: -3, reputacion: -3 }]],
  ], { encadenado: true }),
  elige('n-perdido', 16, 80, 'No encuentras el móvil. Ni la cartera. Ni a tu grupo.', [
    ['Volver sobre tus pasos', [1, 'Estaban en el guardarropa, con una nota: «son tuyos, despistad[o|a]».', { felicidad: 4 }], [1, 'Ni rastro. Has cancelado las tarjetas desde el teléfono de un camarero.', { felicidad: -6, dinero: ['Imprevistos', -260] }]],
    ['Preguntar en la barra', [2, 'Los había entregado alguien. Aún queda gente así.', { felicidad: 5 }], [1, 'Nadie ha visto nada, que es lo que se dice siempre.', { felicidad: -5, dinero: ['Imprevistos', -260] }]],
    ['Ya aparecerán', [1, 'No han aparecido.', { felicidad: -5, dinero: ['Imprevistos', -260] }]],
  ], n()),
  elige('n-famoso', 18, 70, 'En la zona VIP hay una cara que has visto mil veces en la tele. Te hace sitio en el sofá.', [
    [{ texto: 'Hablarle con naturalidad', prueba: { de: 'carisma', dificultad: 46 } }, [1, 'Habéis hablado de perros media hora. Te ha apuntado en su lista para la próxima.', { felicidad: 8, popularidad: 3, reputacion: 2 }], [1, 'Has dicho «soy muy fan» cuatro veces seguidas.', { felicidad: 1 }]],
    ['Pedirle una foto', [2, 'Ha posado con mucho gusto y la foto ha dado la vuelta a tu barrio.', { felicidad: 5, seguidores: 0.04 }], [1, 'Su guardaespaldas ha tapado el objetivo con una mano enorme.', { felicidad: -2 }]],
    ['Hacer como si nada', [1, 'Te ha dado las gracias por no pedirle nada.', { felicidad: 3 }]],
  ], n({ repetirTras: 6 })),
  elige('n-negocio', 21, 65, 'En el reservado te presentan a {persona}. Busca gente para algo nuevo.', [
    [{ texto: 'Contarle tu mejor idea', prueba: { de: 'inteligencia', dificultad: 50 } }, [1, 'Te ha llamado el lunes a las nueve. Iba en serio.', { felicidad: 6, cercania: 12, oferta: true }], [1, 'Con aquella música ha entendido algo de unas ovejas.', { felicidad: 1, cercania: 3 }]],
    ['Escuchar más que hablar', [1, 'Has salido con tres consejos buenos y un contacto.', { felicidad: 3, cercania: 10, atributos: { carisma: 1 } }]],
    ['Hoy no se habla de trabajo', [1, 'Ha brindado por eso.', { felicidad: 3, cercania: 8 }]],
  ], n({ conoce: 34, repetirTras: 6 })),
  elige('n-cuenta', 18, 75, 'Llega la cuenta del reservado. Hay cosas que nadie recuerda haber pedido.', [
    ['Revisarla línea a línea', [2, 'Sobraban dos botellas. Han pedido disculpas y han invitado a la última.', { felicidad: 3, atributos: { disciplina: 1 } }], [1, 'Todo era vuestro. Hasta la piña.', { felicidad: -2, dinero: ['Ocio', -160] }]],
    ['Pagarla sin mirar', [1, 'Has pagado como si nada. La nada costaba bastante.', { felicidad: 1, dinero: ['Ocio', -190] }]],
    ['Repartirla', [1, 'Ha tardado más que la fiesta, pero ha salido justa.', { felicidad: 0, dinero: ['Ocio', -60] }]],
  ], n({ repetirTras: 4 })),
  elige('n-guardia', 18, 60, 'Un vigilante recorre la sala mirando muñecas. Tú no llevas pulsera.', [
    ['Bailar hacia el otro lado', [2, 'Has cruzado la pista bailando. Nadie sospecha de quien baila así.', { felicidad: 5 }], [1, 'Bailaba detrás de ti. A la calle.', { felicidad: -4, reputacion: -1 }]],
    ['Contarle la verdad', [1, 'Se ha reído y te ha dejado terminar la canción.', { felicidad: 4 }], [1, 'La verdad os ha llevado a los dos hasta la puerta.', { felicidad: -3 }]],
    ['Pagar la entrada', [1, 'Has pagado tarde y con la cabeza bien alta.', { felicidad: 1, dinero: ['Ocio', -25] }]],
  ], n({ repetirTras: 2 })),
  elige('n-ruido', 16, 60, 'Han llamado al timbre: es la policía, por el ruido. Quien vive aquí se ha escondido.', [
    [{ texto: 'Abrir y dar la cara', prueba: { de: 'carisma', dificultad: 42 } }, [1, 'Has bajado la música y se han ido deseándoos buena noche.', { felicidad: 4, reputacion: 2 }], [1, 'Te han apuntado a ti como responsable. Multa.', { felicidad: -4, dinero: ['Multas', -120] }]],
    ['Apagar las luces', [1, 'Treinta personas a oscuras aguantando la risa.', { felicidad: 5 }]],
    ['Irte por la escalera', [1, 'Has saludado a los agentes en el portal como si volvieras del trabajo.', { felicidad: 2 }]],
  ], n({ repetirTras: 5 })),
  elige('n-trago', 18, 60, 'Alguien a quien no conoces insiste en invitarte a un vaso que ya trae servido.', [
    ['Decirle que no', [1, 'Ha insistido una vez más y se ha ido. Bien hecho.', { felicidad: 1, atributos: { disciplina: 1 } }]],
    ['Avisar al personal', [1, 'Ya lo tenían visto. Esta vez lo han echado, gracias a ti.', { felicidad: 3, reputacion: 2 }]],
    ['Aceptarlo', [2, 'Solo era un refresco malísimo.', { felicidad: 0 }], [1, 'Te has mareado enseguida. Tu grupo te ha llevado a urgencias y todo ha quedado en un susto enorme.', { salud: -7, felicidad: -9, deja: 'miedo' }]],
  ], n({ repetirTras: 8 })),
  elige('n-amanecer', 16, 80, 'Han encendido las luces. {persona} dice que esto no puede acabar así.', [
    ['Ir a desayunar', [1, 'Habéis desayunado con los que entraban a trabajar.', { cercania: 10, felicidad: 6, energia: -3 }]],
    ['Ver salir el sol', [1, 'Sentados en un bordillo, con frío y sin prisa.', { cercania: 14, felicidad: 7, energia: -4 }]],
    ['Irte a dormir', [1, 'Tu cama te ha parecido el mejor local de la ciudad.', { cercania: -2, felicidad: 2 }]],
  ], n({ con: 'amigo' })),
  elige('n-conductor', 18, 65, 'No has bebido y tienes la cabeza clara. {persona} busca sus llaves para conducir y no debería.', [
    ['Guardarte sus llaves', [1, 'Por la mañana te ha llamado para darte las gracias. Largo rato.', { cercania: 14, felicidad: 3, reputacion: 2 }]],
    ['Llevar<le|la> tú a casa', [1, 'Has repartido a medio grupo por la ciudad. Te deben una muy grande.', { cercania: 16, felicidad: 3, energia: -4 }]],
    ['No meterte', [2, 'Ha llegado bien. No has dormido hasta que te lo ha dicho.', { cercania: -2, felicidad: -4 }], [1, 'Se ha salido de la carretera. Está bien, por muy poco. No dejas de pensar en las llaves.', { cercania: -8, felicidad: -10, deja: 'miedo' }]],
  ], n({ con: 'amigo', repetirTras: 5 })),
];
