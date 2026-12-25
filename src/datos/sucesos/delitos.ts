import { elige, type FichaSuceso } from './fichas';

/** Lo que puede traer un delito, en el momento o años después. Solo salen desde `sistemas/secuelas.ts`, que decide cuáles encajan y cada cuánto. Nunca cuentan cómo se hace nada (D-71). */
const d = (extra: Partial<FichaSuceso> = {}): Partial<FichaSuceso> => ({ momentos: ['casa'], claves: ['delito'], repetirTras: 6, ...extra });
const CON = { con: 'conocido' } as const;

export const SUCESOS_DELITO: FichaSuceso[] = [
  // Cuando la víctima es alguien de tu vida
  elige('del-sospecha', 14, 90, '{persona} te mira distinto desde lo que pasó. Te pregunta dónde estabas ese día.', [
    [{ texto: 'Negarlo todo', prueba: { de: 'carisma', dificultad: 46 } }, [1, 'Te ha creído. O ha decidido creerte, que no es lo mismo.', { felicidad: -1, rastro: -6 }], [1, 'Has dado demasiados detalles. Nadie recuerda tan bien un martes.', { cercania: -14, felicidad: -4, rastro: 15 }]],
    ['Reconocerlo', [2, 'Se ha quedado callad<o|a> mucho rato. Luego te ha pedido que lo arregles y te ha dado una semana.', { cercania: -8, felicidad: 3, dinero: ['Reparar un daño', -400], rastro: -18 }], [1, 'Ha llamado a la policía antes de que terminaras la frase.', { cercania: -20, felicidad: -4, descubren: true }]],
    ['Señalar a otra persona', [1, 'Ha funcionado. Ahora hay alguien pagando con miradas algo que hiciste tú.', { felicidad: -5, rastro: -10, caracter: ['egoista', 1.5] }], [1, 'Esa persona estaba de viaje. {persona} ha sumado dos y dos.', { cercania: -16, felicidad: -5, rastro: 20 }]],
  ], d(CON)),
  elige('del-venganza', 16, 85, 'Tu puerta ha amanecido llena de pintura. Una vecina ha visto a {persona} con el bote en la mano.', [
    ['Devolvérsela', [1, 'Habéis empezado algo que ninguno de los dos sabe parar.', { cercania: -14, felicidad: 1, delito: 'destrozos', caracter: ['rencoroso', 1.5] }]],
    [{ texto: 'Ir a hablar y acabar con esto', prueba: { de: 'carisma', dificultad: 48 } }, [1, 'Habéis hablado una hora en un banco. No sois amigos, pero estáis en paz.', { cercania: 16, felicidad: 5 }], [1, 'No te ha dejado pasar del portal. Se ha oído en todo el edificio.', { cercania: -4, felicidad: -4, reputacion: -2 }]],
    ['Limpiarla y no decir nada', [1, 'Has frotado hasta la hora de comer. Sabes de sobra a qué viene.', { energia: -8, felicidad: -2, dinero: ['Reparaciones de la casa', -90] }]],
  ], d(CON)),
  elige('del-amigos', 16, 60, 'Dos amigos de {persona} te esperan en tu calle. No han venido a saludar.', [
    ['Darte la vuelta', [2, 'Has dado un rodeo de media hora. Mañana quizá sigan ahí.', { felicidad: -3, energia: -4 }], [1, 'Han corrido más que tú. Te han dejado un recado y un ojo morado.', { salud: -6, felicidad: -5 }]],
    [{ texto: 'Hablar con calma', prueba: { de: 'carisma', dificultad: 50 } }, [1, 'Les has dicho que lo vas a arreglar, y te han creído. Ahora tienes que hacerlo.', { felicidad: 1, dinero: ['Reparar un daño', -300], cercania: 6 }], [1, 'No habían venido a escuchar.', { salud: -7, felicidad: -6 }]],
    ['Plantarles cara', [1, 'Ha durado poco y os habéis llevado los tres lo vuestro.', { salud: -6, felicidad: -2, delito: 'pelea' }], [1, 'No lo esperaban. Se han ido sin decir nada más.', { felicidad: 2, caracter: ['valiente', 1] }]],
  ], d(CON)),
  elige('del-desahogo', 14, 90, '{persona} te cuenta lo que le ha pasado, sin sospechar ni un segundo de ti.', [
    ['Escuchar y poner cara de sorpresa', [1, 'Te ha dado las gracias por estar ahí. Eso ha sido lo peor de todo.', { cercania: 5, felicidad: -7, deja: 'secreto' }]],
    ['Decirle que fuiste tú', [1, 'Ha tardado meses en volver a llamarte, pero ha llamado.', { cercania: -16, felicidad: 4, rastro: -10 }], [1, 'Se ha levantado de la mesa y ha ido directamente a denunciarte.', { cercania: -24, felicidad: -5, descubren: true }]],
    ['Ofrecerte a buscar a quien fue', [1, 'Llevas tres tardes haciendo preguntas sobre ti. Es agotador.', { cercania: 6, felicidad: -4, energia: -8 }], [1, 'Has sabido una cosa que solo podía saber quien lo hizo. {persona} se ha dado cuenta.', { cercania: -20, felicidad: -6, rastro: 22 }]],
  ], d(CON)),
  elige('del-carta', 14, 90, 'Ha llegado una carta de {persona}. Sabe lo que hiciste y solo pregunta por qué.', [
    ['Contestarle con la verdad', [2, 'Has escrito cuatro folios. Te ha respondido con una línea, y era amable.', { cercania: 14, felicidad: 5 }], [1, 'No ha contestado. Al menos ya lo sabe.', { felicidad: 1 }]],
    ['Pagarle el daño', [1, 'No borra nada, pero lo ha aceptado.', { cercania: 8, felicidad: 2, dinero: ['Reparar un daño', -800], rastro: -15 }]],
    ['Guardarla en un cajón', [1, 'Cada vez que abres ese cajón buscas otra cosa y encuentras la carta.', { felicidad: -4, deja: 'verguenza' }]],
  ], d(CON)),
  elige('del-familia-suya', 16, 90, 'En la cola del supermercado, alguien de la familia de {persona} te reconoce y levanta la voz.', [
    ['Aguantar y no contestar', [1, 'Ha dicho todo lo que tenía que decir. Has pagado y te has ido con las orejas ardiendo.', { felicidad: -5, reputacion: -3 }]],
    ['Pedir perdón allí mismo', [2, 'Se ha hecho un silencio raro. No te ha perdonado, pero ha dejado de gritar.', { felicidad: -1, reputacion: 1, cercania: 5 }], [1, 'Ha gritado más.', { felicidad: -5, reputacion: -3 }]],
    ['Decir que se equivoca de persona', [1, 'No ha colado, y ahora lo ha oído todo el pasillo.', { reputacion: -5, felicidad: -4, rastro: 8 }], [1, 'Ha dudado lo justo para que pudieras marcharte.', { felicidad: -2 }]],
  ], d(CON)),

  // La familia de quien ya no está
  elige('del-familia-venganza', 18, 85, 'Alguien de la familia de quien mataste te ha encontrado. No ha ido a la policía: ha venido a verte a ti.', [
    [{ texto: 'Mirarle a la cara y escuchar', prueba: { de: 'carisma', dificultad: 58 } }, [1, 'Ha dicho todo lo que llevaba dentro y se ha marchado sin tocarte. No sabes si volverá.', { felicidad: -8, rastro: 8 }], [1, 'No había venido a hablar. Has acabado en el hospital.', { salud: -16, felicidad: -10 }]],
    ['Salir de allí cuanto antes', [2, 'Has escapado. Desde ese día miras dos veces antes de abrir la puerta.', { felicidad: -7, energia: -8 }], [1, 'Te esperaba también en la otra salida. Has pasado semanas en el hospital.', { salud: -18, felicidad: -9 }]],
    ['Negarlo todo', [1, 'Se ha quedado con la duda, y la duda no le deja en paz. Ha empezado a preguntar por ahí.', { felicidad: -4, rastro: 16 }], [1, 'No te ha creído. Esa noche ha ardido tu coche, o lo que había delante de tu casa.', { felicidad: -8, dinero: ['Arreglar los destrozos', -1600] }]],
  ], d()),

  // Alguien cercano se entera
  elige('del-chantaje', 18, 85, '{persona} sabe algo de lo que hiciste y te pide dinero por no contarlo.', [
    ['Pagar', [2, 'Ha cogido el sobre sin contarlo. No has vuelto a saber del tema.', { dinero: ['Comprar un silencio', -1800], felicidad: -4, rastro: -8 }], [1, 'Al mes siguiente ha vuelto a pedir. Esta vez le has dicho que no y ha hablado.', { dinero: ['Comprar un silencio', -1800], felicidad: -7, cercania: -20, rastro: 25 }]],
    ['Decirle que lo cuente si quiere', [1, 'Era un farol. Se ha ido más nervios<o|a> que tú.', { felicidad: 3, cercania: -14 }], [1, 'No era un farol.', { cercania: -26, felicidad: -6, descubren: true }]],
    [{ texto: 'Convencerle de que se equivoca', prueba: { de: 'inteligencia', dificultad: 52 } }, [1, 'Has desmontado su historia pieza a pieza. Ha acabado pidiéndote disculpas.', { felicidad: 2, cercania: -4, rastro: -10 }], [1, 'Cuanto más hablabas, más claro lo veía.', { cercania: -12, felicidad: -4, rastro: 14 }]],
  ], d(CON)),
  elige('del-cartel', 16, 90, '{persona} te enseña un cartel: ofrecen una recompensa por saber quién lo hizo. Te mira un segundo de más.', [
    ['Hacer una broma', [2, 'Se ha reído y ha doblado el cartel. Tú has tardado más en doblarte.', { felicidad: -1 }], [1, 'No se ha reído.', { cercania: -8, felicidad: -3, rastro: 10 }]],
    ['Contárselo todo', [2, 'Ha roto el cartel en cuatro trozos. «No me lo vuelvas a contar nunca», te ha dicho.', { cercania: 6, felicidad: 4 }], [1, 'Ha cobrado la recompensa.', { cercania: -30, felicidad: -9, descubren: true }]],
    ['Cambiar de tema', [1, 'Habéis hablado de fútbol veinte minutos. A {persona} no le gusta el fútbol.', { felicidad: -2, rastro: 4 }]],
  ], d({ con: 'amigo' })),
  elige('del-orgullo', 16, 70, '{persona} te felicita en voz baja. Se ha enterado y le parece admirable.', [
    ['Pedirle que no lo repita', [1, 'Ha hecho el gesto de cerrarse la boca con cremallera. Te fías a medias.', { felicidad: -1, cercania: 3 }]],
    ['Presumir un poco', [1, 'Has contado la versión larga. Con efectos de sonido.', { felicidad: 3, cercania: 5, rastro: 14 }], [1, 'El sábado lo sabía toda la mesa de al lado.', { felicidad: -3, rastro: 24, reputacion: -3 }]],
    ['Decirle que no hay nada que admirar', [1, 'Se ha quedado pensando. Tú también.', { felicidad: 1, caracter: ['responsable', 1] }]],
  ], d({ con: 'amigo' })),

  // La policía y las pruebas
  elige('del-agentes', 14, 90, 'Dos agentes llaman a tu puerta. «Solo son unas preguntas.»', [
    [{ texto: 'Contestar con calma', prueba: { de: 'carisma', dificultad: 50 } }, [1, 'Has ofrecido café. Se han ido con más galletas que respuestas.', { felicidad: 1, rastro: -10 }], [1, 'Has contestado a algo que no te habían preguntado.', { felicidad: -6, rastro: 20 }]],
    ['No decir nada sin un abogado', [1, 'Han apuntado algo en una libreta y se han ido. La consulta te ha costado lo suyo.', { felicidad: -3, dinero: ['Abogado', -450] }]],
    ['No abrir', [1, 'Has pasado media hora en el suelo del pasillo, sin respirar muy fuerte. Se han ido.', { felicidad: -4 }], [1, 'Tenías la radio puesta. Han vuelto al día siguiente con un papel.', { felicidad: -8, rastro: 16 }]],
  ], d()),
  elige('del-imagen', 14, 90, 'En las noticias sale una imagen borrosa de quien lo hizo. Podrías ser tú. Eres tú.', [
    ['Cambiar de peinado', [1, 'Todo el mundo te ha dicho que te queda bien. Nadie ha preguntado por qué.', { felicidad: 1, dinero: ['Peluquería', -35], rastro: -6 }], [1, 'Has cambiado de aspecto el mismo día. Hay quien se fija en esas cosas.', { felicidad: -3, rastro: 9 }]],
    ['No salir de casa en unos días', [1, 'Has visto once capítulos de algo que ni te gusta. La noticia ha durado menos.', { felicidad: -3 }]],
    ['Hacer vida normal', [2, 'Nadie ve las noticias tan de cerca como tú.', { felicidad: -1 }], [1, 'La panadera te ha mirado dos veces. A la tercera ha llamado por teléfono.', { felicidad: -5, rastro: 15 }]],
  ], d()),
  elige('del-inocente', 16, 90, 'Han detenido a otra persona por lo que hiciste tú.', [
    ['Entregarte', [1, 'Has entrado en la comisaría andando. A la salida, aquella persona te ha mirado sin saber qué decirte.', { felicidad: 6, reputacion: 4, caracter: ['responsable', 2], descubren: true }]],
    ['Llamar sin decir quién eres', [2, 'La han soltado a los dos días. Nadie sabe quién llamó.', { felicidad: 2, rastro: 8 }], [1, 'No te han creído. Al final la han soltado, pero ha tardado meses.', { felicidad: -5 }]],
    ['Callarte', [1, 'La han soltado por falta de pruebas. Ha perdido el trabajo de todos modos.', { felicidad: -9, deja: 'secreto', rastro: -12 }]],
  ], d({ repetirTras: 20 })),
  elige('del-ingreso', 18, 90, 'Del banco preguntan, con mucha educación, de dónde ha salido cierto dinero.', [
    ['Decir que has vendido unos muebles', [2, 'Lo han apuntado. Quien ha llamado tampoco parecía tener muchas ganas de seguir.', { felicidad: -1 }], [1, 'Han pedido la factura de los muebles.', { felicidad: -5, rastro: 16 }]],
    ['Devolver una parte sin decir quién eres', [1, 'Has dormido ocho horas seguidas por primera vez desde aquello.', { felicidad: 5, dinero: ['Dinero devuelto', -900], rastro: -14, caracter: ['responsable', 1] }]],
    ['Colgar', [1, 'Han vuelto a llamar. Y luego han escrito.', { felicidad: -4, rastro: 10 }]],
  ], d()),
  elige('del-testigo', 14, 90, 'Una vecina te para en la escalera: aquella noche no podía dormir y estaba en la ventana.', [
    ['Preguntarle qué vio', [1, '«Un gato precioso», ha dicho. Has tardado dos pisos en volver a respirar.', { felicidad: 2 }], [1, '«A ti», ha dicho, y ha seguido bajando con la basura.', { felicidad: -7, rastro: 14 }]],
    ['Ofrecerte a subirle la compra', [1, 'Le has subido la compra todo el año. Nunca ha vuelto a hablar de la ventana.', { energia: -8, reputacion: 2 }]],
    ['Decir que tienes prisa', [1, 'No la tenías. Ella lo sabe.', { felicidad: -3, rastro: 6 }]],
  ], d()),

  // Lo que se queda contigo
  elige('del-fotos', 14, 90, 'Entre lo que te llevaste hay un sobre con fotos de familia. En una, un niño sopla cinco velas.', [
    ['Enviarlas a su dueño', [3, 'Las has echado al buzón sin remite. Es lo mejor que has hecho en todo el mes.', { felicidad: 5, caracter: ['generoso', 1.5] }], [1, 'Las has enviado. Con el sobre han sabido desde qué barrio.', { felicidad: 2, rastro: 12 }]],
    ['Guardarlas', [1, 'No sabes por qué las guardas. Las has metido detrás de los manteles.', { felicidad: -4, rastro: 5 }]],
    ['Tirarlas', [1, 'Las has tirado sin mirarlas otra vez. Te acuerdas de todas.', { felicidad: -6 }]],
  ], d()),
  elige('del-sillita', 16, 90, 'En el asiento de atrás hay una sillita de bebé y un pingüino de peluche.', [
    ['Dejarlo cerca de donde estaba', [2, 'Lo has aparcado a dos calles y te has ido andando. El pingüino sigue en su sitio.', { felicidad: 4, rastro: -10, caracter: ['generoso', 1.5] }], [1, 'Te han visto dejarlo. Explicar que estabas devolviéndolo ha sido difícil.', { felicidad: -5, descubren: true }]],
    ['Devolver solo el peluche', [1, 'Lo has dejado en la puerta de la guardería del barrio. Alguien lo reconocerá.', { felicidad: 2, rastro: 6 }]],
    ['No pensar en ello', [1, 'Llevas semanas viendo pingüinos en todas partes.', { felicidad: -6 }]],
  ], d()),
  elige('del-imitador', 16, 90, 'Alguien ha hecho lo mismo que tú, mucho peor, y ahora te lo achacan todo a ti.', [
    ['Reírte', [1, 'Hay que reconocer que lo suyo fue un desastre.', { felicidad: 2 }]],
    ['Dar una pista para que lo encuentren', [2, 'Lo han detenido y ha cargado con parte de lo tuyo. No sabes si te alegras.', { felicidad: -1, rastro: -16 }], [1, 'La pista llevaba también hasta ti.', { felicidad: -5, rastro: 18 }]],
    ['Esperar', [1, 'Con dos sospechosos, buscan el doble.', { felicidad: -3, rastro: 6 }]],
  ], d()),
  elige('del-propuesta', 18, 65, 'Alguien ha oído que eres de fiar y te ofrece un encargo del mismo estilo.', [
    ['Decir que no', [2, 'Ha dejado un número en una servilleta. La has tirado.', { felicidad: 3 }], [1, 'No le ha gustado la respuesta. Te ha recordado que sabe dónde vives.', { felicidad: -4, deja: 'miedo' }]],
    ['Aceptar', [2, 'Has cobrado en un sobre. Cada vez cuesta menos decir que sí, y eso debería preocuparte.', { dinero: ['Dinero de origen ilegal', 2200], felicidad: -4, delito: 'blanqueo' }], [1, 'Te han dejado tirad[o|a] con el problema y sin el sobre.', { felicidad: -7, delito: 'blanqueo' }]],
    ['Decir que se han equivocado', [1, 'Te ha guiñado un ojo. Eso no era lo que querías.', { felicidad: -2, rastro: 4 }]],
  ], d()),
  elige('del-arreglo', 14, 90, 'El barrio se ha juntado para arreglar lo que rompiste y te pasan una brocha.', [
    ['Coger la brocha', [1, 'Has pasado la mañana arreglando tu propio destrozo. Te han dado un bocadillo y las gracias.', { felicidad: 4, reputacion: 4, energia: -8 }]],
    ['Poner dinero', [1, 'Has puesto más que nadie. Alguien ha dicho que eres un ejemplo.', { felicidad: -1, reputacion: 4, dinero: ['Reparar un daño', -120] }]],
    ['Decir que te duele la espalda', [1, 'Has mirado desde el banco cómo trabajaba gente de ochenta años.', { felicidad: -4, reputacion: -2 }]],
  ], d()),
  elige('del-estafados', 18, 90, 'Varias personas a las que engañaste se han encontrado por internet y han montado un grupo.', [
    ['Devolver lo que puedas', [2, 'Tres han retirado la denuncia. Una te ha escrito «gracias», y no sabes qué hacer con eso.', { felicidad: 4, dinero: ['Dinero devuelto', -1600], rastro: -22 }], [1, 'Al devolverlo, ya saben tu nombre.', { felicidad: -3, dinero: ['Dinero devuelto', -1600], rastro: 12 }]],
    ['Entrar en el grupo a mirar', [1, 'Has leído ciento doce mensajes sobre ti. Ninguno era bonito.', { felicidad: -6 }]],
    ['Cambiar de número y de cuentas', [1, 'Has empezado de cero en todo menos en la cabeza.', { felicidad: -2, rastro: -6 }], [1, 'Alguien del grupo trabaja justo en eso.', { felicidad: -5, rastro: 18 }]],
  ], d()),
  elige('del-documental', 25, 90, 'Van a hacer un documental sobre lo que pasó. Buscan a alguien del barrio que quiera hablar.', [
    ['Salir de espaldas, como vecin[o|a]', [1, 'Has dicho que «siempre pareció buena gente». Hablabas de ti.', { felicidad: 2, rastro: 12, popularidad: 1 }]],
    ['Verlo en casa', [1, 'El actor que hace de ti cojea. Tú no cojeas. Te has enfadado más por eso que por lo demás.', { felicidad: -1 }]],
    ['Cambiar de conversación cada vez que sale', [1, 'Durante un mes todo el mundo ha hablado de lo mismo, y tú del tiempo.', { felicidad: -4 }]],
  ], d({ repetirTras: 30 })),
];

/** Ya no salen. Se guardan para las partidas que se quedaron a medias con uno en pantalla. */
export const DELITO_RETIRADOS: FichaSuceso[] = [
  elige('del-insomnio', 16, 90, 'Te despiertas a las cuatro, otra vez, repasando lo que hiciste.', [
    ['Hablarlo con alguien profesional', [1, 'No ha hecho muecas. Solo ha preguntado, y has contestado.', { felicidad: 6, dinero: ['Consultas', -300] }]],
    ['Escribirlo y romperlo', [1, 'Has llenado seis hojas y las has roto muy despacio.', { felicidad: 2 }]],
    ['Esperar a que se pase', [1, 'Se pasa. Y luego vuelve, siempre a la misma hora.', { felicidad: -5, salud: -2 }]],
  ], d()),
];
