import { elige, pasa, type FichaSuceso } from './fichas';

/** Imprevistos que surgen mientras haces algo. `momentos` dice dónde. */
export const ACTIVIDADES: FichaSuceso[] = [
  // De viaje
  elige('viaje-pueblo', 18, 80, 'En pleno viaje, una familia que acabas de conocer os invita a la fiesta de su pueblo. Hay que desviarse dos horas.', [
    ['Ir a la fiesta', [3, 'Has bailado en una plaza llena de gente que ya te llamaba por tu nombre. Lo mejor del viaje no salía en la guía.', { felicidad: 9 }], [1, 'Has llegado cuando recogían. Os han dado de cenar igualmente.', { felicidad: 4 }]],
    ['Seguir con lo previsto', [1, 'Has visto todo lo que tenías apuntado, a su hora.', { felicidad: 2 }]],
    ['Pasarte un rato, nada más', [1, 'El rato ha durado hasta el amanecer. Has dormido en el autobús.', { felicidad: 7, energia: -8 }]],
  ], { momentos: ['viaje'], repetirTras: 12 }),
  elige('viaje-cartera', 18, 85, 'Encuentras una cartera en la estación con {dinero:700} y una foto familiar.', [
    ['Buscar a su dueño', [2, 'Era de una abuela que iba a conocer a su nieta. Te ha abrazado durante un minuto entero.', { felicidad: 8, reputacion: 2 }], [1, 'Has perdido el tren, pero no el sueño.', { felicidad: 4 }]],
    ['Entregarla en información', [1, 'Han apuntado tu nombre. Dos meses después ha llegado una postal de agradecimiento.', { felicidad: 4 }]],
    ['Quedarte el dinero', [1, 'Has cenado muy bien esa noche. La foto, en cambio, no se te ha ido de la cabeza.', { dinero: ['Dinero encontrado', 700], felicidad: -3, deja: 'secreto' }]],
  ], { momentos: ['viaje'] }),
  elige('viaje-quedarse', 20, 55, 'Una pequeña pensión del lugar busca a alguien que eche una mano. Pagan poco, pero el sitio es precioso.', [
    ['Quedarte unas semanas más', [2, 'Has aprendido a hacer camas perfectas y a no mirar el reloj.', { felicidad: 11, dinero: ['Trabajo en una pensión', 420], rendimiento: -6, atributos: { carisma: 1 } }], [1, 'Ha llovido tres semanas. Has fregado mucho y has visto poco.', { felicidad: -2, dinero: ['Trabajo en una pensión', 420] }]],
    ['Volver a casa', [1, 'Has vuelto con una piedra en el bolsillo y ganas de regresar.', { felicidad: 2 }]],
    ['Apuntar el teléfono, por si acaso', [1, 'El papel sigue en tu cartera. A veces lo miras.', { felicidad: 1 }]],
  ], { momentos: ['viaje'] }),
  pasa('viaje-anciano', 18, 90, 'Un anciano te ha enseñado un camino que no sale en los mapas. Al final había una cala vacía.', { momentos: ['viaje'], felicidad: 5 }),
  pasa('viaje-idioma', 18, 90, 'Has pedido algo señalando la carta con el dedo. Todavía no sabes qué era, pero has repetido.', { momentos: ['viaje'], felicidad: 3, repetirTras: 15 }),
  elige('vacaciones-discusion', 20, 80, 'A mitad de las vacaciones, {persona} y tú habéis discutido por el plan del día. Lleváis una hora sin hablaros.', [
    ['Dar tú el primer paso', [3, 'Un helado a medias lo ha arreglado casi todo.', { cercania: 7, felicidad: 3 }], [1, 'Ha dicho que necesitaba caminar. Ha vuelto con mejor cara.', { cercania: 2 }]],
    ['Que cada uno haga su plan', [1, 'Os habéis encontrado por la noche con mil cosas que contaros.', { cercania: 4, felicidad: 3 }], [1, 'El silencio ha durado hasta el avión.', { cercania: -9, felicidad: -4 }]],
    ['Esperar a que se disculpe', [1, 'Ha tardado un día entero. Un día muy largo.', { cercania: -4, felicidad: -3 }]],
  ], { momentos: ['vacaciones'], con: 'pareja', repetirTras: 10 }),
  elige('vacaciones-hotel', 18, 85, 'Al llegar al alojamiento, nadie encuentra tu reserva. Es de noche y está todo lleno.', [
    [{ texto: 'Hablar con calma con quien atiende', prueba: { de: 'carisma', dificultad: 42 } }, [1, 'Ha llamado a medio pueblo hasta encontrarte sitio en casa de su tía. Desayuno incluido.', { felicidad: 6 }], [1, 'Te ha ofrecido un sofá en la recepción. Has dormido con la luz puesta.', { felicidad: -3, energia: -6 }]],
    ['Pagar un hotel caro', [1, 'Había albornoz. Has decidido que la noche salía a cuenta.', { dinero: ['Viajes', -240], felicidad: 3 }]],
    ['Dormir donde se pueda', [1, 'Has visto amanecer desde un banco. Era un amanecer bastante bueno.', { felicidad: 1, energia: -10, salud: -1 }]],
  ], { momentos: ['viaje', 'vacaciones'], repetirTras: 15 }),

  // En un restaurante
  elige('cena-reencuentro', 20, 90, 'En la mesa de al lado está {persona}. Hace tiempo que no os veis.', [
    ['Juntar las mesas', [3, 'Habéis cerrado el restaurante. Los camareros ya apagaban las luces.', { cercania: 14, felicidad: 7 }], [1, 'Ha sido agradable y un poco raro, como ponerse un abrigo antiguo.', { cercania: 5, felicidad: 2 }]],
    ['Saludar y quedar otro día', [1, 'Habéis puesto fecha, cosa que casi nadie hace.', { cercania: 7, felicidad: 3 }]],
    ['Hacer como que no <le|la> has visto', [1, 'Has estudiado la carta durante veinte minutos.', { cercania: -4, felicidad: -2 }]],
  ], { momentos: ['restaurante'], con: 'conocido', repetirTras: 8 }),
  elige('cena-ex', 20, 85, 'Entra {persona} en el restaurante. Te ha visto. No hay otra puerta.', [
    ['Levantarte a saludar', [2, 'Dos frases amables y una sonrisa de verdad. Ya está, ya no duele.', { cercania: 8, felicidad: 5 }], [1, 'Ha sido más breve de lo que esperabas.', { felicidad: -2 }]],
    ['Seguir cenando con toda la dignidad posible', [1, 'La dignidad ha durado hasta que se te ha caído la copa.', { felicidad: -1 }]],
    ['Pedir la cuenta y salir', [1, 'Has pagado un segundo plato que no has probado.', { felicidad: -4 }]],
  ], { momentos: ['restaurante'], con: 'ex', repetirTras: 12 }),
  elige('cena-chef', 25, 80, 'La cocinera sale a preguntar por la cena y acabáis hablando. Busca socios para abrir otro local.', [
    ['Poner {dinero:2000}', [2, 'El local ha abierto con cola en la puerta. Te han devuelto lo tuyo y bastante más.', { dinero: ['Participación en un restaurante', 2400], felicidad: 7 }], [2, 'El local ha durado ocho meses. La tarta era buenísima.', { dinero: ['Participación en un restaurante', -2000], felicidad: -5 }]],
    ['Ofrecerle ideas, no dinero', [1, 'Ha usado dos. Tienes mesa siempre que quieras.', { felicidad: 5, reputacion: 2 }]],
    ['Desearle suerte', [1, 'Te ha regalado el postre. Era el momento de pedir otro.', { felicidad: 2 }]],
  ], { momentos: ['restaurante'], si: 'conDinero' }),
  pasa('cena-cuenta', 18, 90, 'Alguien de otra mesa ha pagado tu cena y se ha ido sin decir por qué.', { momentos: ['restaurante'], felicidad: 5 }),
  pasa('cena-camarero', 18, 90, 'El camarero ha recitado los platos del día en verso. Le ha salido hasta el lenguado.', { momentos: ['restaurante'], felicidad: 3 }),

  // Haciendo deporte
  elige('deporte-ojeador', 13, 22, 'Al terminar de entrenar se acerca una mujer con una libreta. Es ojeadora de un equipo y quiere hacerte una prueba.', [
    [{ texto: 'Hacer la prueba', prueba: { de: 'deporte', dificultad: 45 } }, [1, 'Te han cogido para el equipo juvenil. Entrenas con gente que da miedo de lo buena que es.', { felicidad: 13, habilidad: ['deporte', 10], atributos: { disciplina: 2 }, reputacion: 6, luego: ['deporte-decision', 2, 4] }], [1, 'Has dado lo que tenías. Te han dicho que vuelvas a intentarlo.', { felicidad: -3, atributos: { disciplina: 1.5 } }]],
    ['Decir que no: es solo una afición', [1, 'Ha cerrado la libreta sonriendo. Sigues jugando porque te gusta.', { felicidad: 3 }]],
    ['Hablarlo antes en casa', [1, 'Entre todos habéis decidido que primero, el curso. Te han dejado entrenar dos días más.', { habilidad: ['deporte', 5], felicidad: 2 }]],
  ], { momentos: ['deporte'], importante: true, peso: 2 }),
  elige('deporte-lesion', 14, 75, 'Has oído un crujido en la rodilla en mitad del ejercicio. Duele, pero puedes andar.', [
    ['Parar e ir al médico', [3, 'Un esguince pequeño. Tres semanas de reposo y como nueva.', { salud: -2, energia: -6 }], [1, 'Has llegado justo a tiempo: un poco más y habría que operar.', { salud: -4, energia: -10 }]],
    ['Seguir con cuidado', [1, 'Se ha pasado sola. Esta vez.', { felicidad: 1 }], [2, 'La rodilla no ha vuelto a ser la misma.', { salud: -7, felicidad: -4, deja: 'cicatriz' }]],
    ['Ponerte hielo y descansar', [1, 'Hielo, sofá y una serie entera.', { salud: -2, energia: -4, felicidad: 1 }]],
  ], { momentos: ['deporte'], repetirTras: 12 }),
  elige('deporte-carrera', 16, 65, 'Tu grupo se apunta a una carrera solidaria dentro de un mes. Falta una persona para completar el equipo.', [
    ['Apuntarte', [3, 'Habéis llegado los últimos y los más aplaudidos.', { felicidad: 7, salud: 1, reputacion: 3, energia: -8 }], [1, 'Has acabado a cuatro patas, pero has acabado.', { felicidad: 5, energia: -14 }]],
    ['Ayudar con la organización', [1, 'Has repartido quinientas botellas de agua. Conoces a medio barrio.', { felicidad: 4, reputacion: 3 }]],
    ['Esta vez no', [1, 'Los has visto pasar desde el balcón, con café.', { felicidad: 1 }]],
  ], { momentos: ['deporte'], repetirTras: 8 }),
  pasa('deporte-marca', 10, 80, 'Hoy el cuerpo ha respondido como si tuviera ruedas. Has mejorado tu marca sin proponértelo.', { momentos: ['deporte'], felicidad: 4, habilidad: ['deporte', 1.5], repetirTras: 6 }),
  pasa('deporte-companero', 12, 75, 'Entrenando has coincidido tres días seguidos con {persona}. Al cuarto ya habéis ido juntos.', { momentos: ['deporte'], conoce: 46, felicidad: 3, repetirTras: 9 }),

  // De fiesta
  elige('fiesta-importante', 21, 60, 'En la fiesta acabas hablando con {persona}, que dirige una empresa y no para de hacerte preguntas.', [
    [{ texto: 'Contarle lo que sabes hacer', prueba: { de: 'carisma', dificultad: 50 } }, [1, 'Te ha dado su tarjeta de verdad, no la de compromiso. A la semana te ha llamado.', { felicidad: 7, cercania: 10, oferta: true, reputacion: 3 }], [1, 'Has hablado demasiado de ti. Ha ido a por hielo y no ha vuelto.', { felicidad: -3, cercania: -6 }]],
    ['Preguntarle por su vida', [1, 'Le ha hecho ilusión que alguien no le pidiera nada. Habéis quedado para comer.', { cercania: 16, felicidad: 4 }]],
    ['Sacar<le|la> a bailar', [1, 'Baila fatal y le da igual. Ha sido lo mejor de la noche.', { cercania: 12, felicidad: 6 }], [1, 'Le has pisado dos veces. Ha tenido el detalle de reírse.', { cercania: 4, felicidad: 2 }]],
  ], { momentos: ['fiesta'], conoce: 38, repetirTras: 12 }),
  elige('fiesta-pelea', 18, 50, 'Dos personas empiezan a empujarse a tu lado. Una de ellas es {persona}.', [
    [{ texto: 'Separarlos hablando', prueba: { de: 'carisma', dificultad: 48 } }, [1, 'Has conseguido que se rieran. Nadie sabe cómo, tú tampoco.', { cercania: 12, felicidad: 5, reputacion: 4 }], [1, 'El codazo te lo has llevado tú.', { salud: -4, cercania: 6, felicidad: -3 }]],
    ['Llevártel<o|a> de allí', [1, '<Le|La> has metido en un taxi. Al día siguiente te ha pedido perdón.', { cercania: 10, felicidad: 1 }]],
    ['Avisar a seguridad', [1, 'Los han echado a los dos. Está un poco molest<o|a> contigo.', { cercania: -4, felicidad: -1 }]],
    ['Apartarte', [1, 'Has mirado para otro lado. Se ha enterado de que estabas.', { cercania: -9, felicidad: -4 }]],
  ], { momentos: ['fiesta'], con: 'amigo', repetirTras: 12 }),
  elige('fiesta-coche', 18, 45, 'Es tarde y quien os iba a llevar a casa ha bebido. Insiste en que controla.', [
    ['Quitarle las llaves', [3, 'Se ha enfadado mucho. Por la mañana te ha dado las gracias.', { felicidad: 3, reputacion: 3 }], [1, 'Ha montado una escena, pero nadie ha conducido.', { felicidad: -2, reputacion: 2 }]],
    ['Llamar a alguien que no haya bebido', [1, 'Ha venido en pijama y habéis cantado todo el trayecto. En pijama también se canta.', { felicidad: 4 }]],
    ['Subirte igualmente', [3, 'No ha pasado nada. Has bajado del coche temblando.', { felicidad: -3 }], [1, 'Os habéis salido en una curva. Dos costillas rotas y una suerte inmensa.', { salud: -16, felicidad: -10, deja: 'miedo' }]],
    ['Volver andando', [1, 'Dos horas de paseo y una ampolla. Has visto salir el sol.', { energia: -8, felicidad: 2 }]],
  ], { momentos: ['fiesta'], repetirTras: 15 }),
  pasa('fiesta-cancion', 18, 70, 'Han puesto la canción de aquel verano. Toda la sala la ha cantado mal y a la vez.', { momentos: ['fiesta'], felicidad: 5, repetirTras: 10 }),

  elige('fiesta-chispa', 18, 60, 'Llevas toda la noche hablando con {persona} y ninguno de los dos quiere irse a casa.', [
    ['Pedirle el teléfono', [3, 'Te lo ha apuntado y te ha escrito antes de que llegaras a casa.', { cercania: 16, felicidad: 8 }], [1, 'Te ha dado las gracias con mucha amabilidad. Ya te has hecho una idea.', { cercania: -4, felicidad: -2 }]],
    ['Quedaros a ver amanecer', [1, 'Habéis desayunado churros a las siete. No recuerdas de qué hablabais, solo que no parabais.', { cercania: 20, felicidad: 9, energia: -8 }]],
    ['Despedirte sin más', [1, 'Te has pasado el camino de vuelta pensando en lo que podrías haber dicho.', { felicidad: -1 }]],
  ], { momentos: ['fiesta'], si: 'sinPareja', conoce: 40, peso: 1.4, repetirTras: 7 }),
  elige('fiesta-comentario', 16, 65, '{persona} ha contado delante de todos algo tuyo que no debía contar. Se ha hecho un silencio larguísimo.', [
    [{ texto: 'Reírte y darle la vuelta', prueba: { de: 'carisma', dificultad: 46 } }, [1, 'Te has llevado el aplauso de la noche. {persona} se ha puesto como un tomate.', { felicidad: 5, reputacion: 3, cercania: -2 }], [1, 'La risa te ha salido rara y todos lo han notado.', { felicidad: -4, cercania: -6 }]],
    ['Decírselo a la cara', [1, 'Habéis discutido en la cocina. Se ha enterado hasta el perro.', { cercania: -16, felicidad: -3, trato: { roce: 14 } }], [1, 'Ha pedido perdón allí mismo. No era fácil.', { cercania: 3, felicidad: 2 }]],
    ['Hablarlo mañana, en frío', [1, 'Os habéis tomado un café y ha quedado claro lo que no se cuenta.', { cercania: 4, felicidad: 1 }]],
  ], { momentos: ['fiesta'], con: 'conocido', repetirTras: 10 }),
  pasa('fiesta-vecinos', 18, 70, 'Los vecinos han subido a quejarse del ruido y se han quedado hasta el final.', { momentos: ['fiesta'], felicidad: 4, reputacion: 1, repetirTras: 12 }),

  // De compras
  elige('compras-devuelven', 14, 90, 'Al llegar a casa descubres que te han cobrado {dinero:80} de menos.', [
    ['Volver y decirlo', [1, 'La dependienta casi llora: se lo descontaban a ella. Te saluda por tu nombre desde entonces.', { felicidad: 4, reputacion: 2, dinero: ['Compras', -80] }]],
    ['Quedártelo', [1, 'Has decidido que era un descuento. No has vuelto a pasar por esa calle.', { felicidad: -1 }]],
    ['Donarlo a una buena causa', [1, 'No era tuyo y ahora tampoco. Te ha parecido una solución bastante redonda.', { felicidad: 2, dinero: ['Donaciones', -80] }]],
  ], { momentos: ['compras'], repetirTras: 15 }),
  pasa('compras-encuentro', 16, 90, 'En la tienda os habéis fijado en lo mismo {persona} y tú. Habéis acabado tomando algo.', { momentos: ['compras'], conoce: 42, felicidad: 3, repetirTras: 10 }),
  pasa('compras-historia', 16, 95, 'El dueño de la tienda te ha contado la historia de media calle mientras envolvía. Ha sido lo mejor de la compra.', { momentos: ['compras'], felicidad: 3, repetirTras: 12 }),

  // Paseando a tu mascota
  pasa('paseo-conocido', 14, 90, 'Tu mascota ha hecho una amistad en el parque, y tú otra: {persona}. Ya paseáis a la misma hora.', { momentos: ['mascota'], conoce: 46, felicidad: 4, repetirTras: 8 }),
  elige('paseo-perdido', 10, 85, 'Te has despistado un segundo y tu mascota ha desaparecido entre los árboles.', [
    ['Buscarla hasta que aparezca', [3, 'Estaba esperándote sentada junto a tu portal, muy digna.', { felicidad: 6, energia: -5 }], [1, 'Ha vuelto al anochecer con barro hasta las orejas.', { felicidad: 3, energia: -9 }]],
    ['Pedir ayuda en el barrio', [1, 'Veinte vecinos con linternas. La ha encontrado una niña de seis años.', { felicidad: 6, reputacion: 1 }]],
    ['Esperar en casa con la puerta abierta', [2, 'Ha entrado a la hora de cenar, puntual.', { felicidad: 2 }], [1, 'La ha traído una vecina a la mañana siguiente. No has dormido nada.', { felicidad: -4, energia: -6 }]],
  ], { momentos: ['mascota'], repetirTras: 12 }),

  // En el trabajo
  elige('trabajo-propuesta', 22, 60, 'En mitad del proyecto, un cliente te aparta un momento: quiere que trabajes para él.', [
    ['Escuchar su oferta', [1, 'Te ha enviado una propuesta seria. La tienes entre tus ofertas de trabajo.', { oferta: true, felicidad: 4 }]],
    ['Contárselo a tu jefe', [2, 'Tu jefe ha tomado nota de que otros te quieren.', { rendimiento: 5, felicidad: 2, reputacion: 1 }], [1, 'Te ha preguntado si te estás yendo. El ambiente se ha enfriado.', { rendimiento: -4, felicidad: -2 }]],
    ['Darle las gracias y seguir', [1, 'Has terminado el proyecto. Te ha dicho que la puerta sigue abierta.', { reputacion: 2 }]],
  ], { momentos: ['trabajo'], repetirTras: 6 }),
  elige('trabajo-problema', 18, 66, 'Falta una semana para entregar y descubres que las cuentas están mal desde el principio.', [
    ['Avisar a todo el equipo', [2, 'Habéis rehecho todo en cinco días. Agotador, pero limpio.', { rendimiento: 7, energia: -10, reputacion: 3 }], [1, 'Se ha retrasado la entrega y ha habido caras largas, ninguna para ti.', { rendimiento: 1, felicidad: -2 }]],
    ['Corregirlo tú por las noches', [1, 'Has llegado a tiempo y nadie sabe lo cerca que estuvo.', { rendimiento: 9, energia: -18, salud: -2 }], [1, 'Con el sueño has metido otro error.', { rendimiento: -8, energia: -15, felicidad: -4 }]],
    ['Entregarlo así y callar', [1, 'Nadie se ha dado cuenta. De momento.', { deja: 'secreto', luego: ['trabajo-descubierto', 1, 3] }]],
  ], { momentos: ['trabajo'], repetirTras: 9 }),
  elige('trabajo-merito', 20, 66, 'El proyecto ha ido bien y la dirección quiere saber de quién fue la idea. Fue de {persona}, pero te están mirando a ti.', [
    ['Decir que fue de <él|ella>', [1, '{persona} no se lo esperaba. Desde entonces te trae café.', { cercania: 18, reputacion: 4, felicidad: 4 }]],
    ['Decir que fue cosa de todos', [1, 'Es casi verdad. {persona} ha asentido despacio.', { cercania: 2, rendimiento: 2 }]],
    ['Quedarte el mérito', [1, 'Te han felicitado. {persona} no ha dicho nada, y eso ha sido peor.', { cercania: -25, rendimiento: 9, reputacion: -3, luego: ['trabajo-venganza', 1, 4] }]],
  ], { momentos: ['trabajo'], con: 'companeroTrabajo', repetirTras: 10 }),
  pasa('trabajo-risas', 18, 66, 'A las once de la noche, con la mesa llena de cajas de pizza, el proyecto ha empezado a tener gracia.', { momentos: ['trabajo'], felicidad: 3, rendimiento: 2, repetirTras: 7 }),
  pasa('entrevista-ascensor', 18, 66, 'Te has quedado media hora en el ascensor con otra persona que venía a la misma entrevista. Se llama {persona}.', { momentos: ['entrevista'], conoce: 44, felicidad: 3 }),
  pasa('entrevista-perro', 18, 66, 'En la entrevista había un perro debajo de la mesa. Le has caído muy bien.', { momentos: ['entrevista'], felicidad: 2 }),

  // Cultura, arte y estudio
  elige('cultura-escenario', 12, 85, 'En mitad del espectáculo piden un voluntario y el foco se detiene justo en ti.', [
    ['Subir', [3, 'Has improvisado dos minutos. Se han reído contigo y no de ti.', { felicidad: 7, atributos: { carisma: 1.5 } }], [1, 'Te has quedado en blanco. El público ha aplaudido igual, que es peor.', { felicidad: -3, atributos: { carisma: 0.5 } }]],
    ['Señalar a la persona de al lado', [1, 'Ha subido encantada. De nada.', { felicidad: 3 }]],
    ['Hundirte en la butaca', [1, 'El foco ha seguido su camino. Has respirado.', {}]],
  ], { momentos: ['cultura'], repetirTras: 15 }),
  pasa('cultura-cola', 14, 90, 'En la cola de las entradas has hablado con {persona} de la película equivocada. Ha dado para mucho.', { momentos: ['cultura'], conoce: 42, felicidad: 3, repetirTras: 10 }),
  elige('arte-encargo', 16, 85, 'Alguien ha visto lo que haces y quiere encargarte una obra para un regalo.', [
    ['Aceptar y cobrar lo justo', [3, 'Le ha encantado. Tu nombre va de boca en boca.', { dinero: ['Encargo', 260], felicidad: 6, reputacion: 3, energia: -8 }], [1, 'Has tardado el doble de lo previsto, pero ha quedado contento.', { dinero: ['Encargo', 260], felicidad: 2, energia: -14 }]],
    ['Hacerlo gratis', [1, 'Ha llorado al verlo. Lo has cobrado de otra manera.', { felicidad: 7, reputacion: 4, energia: -8 }]],
    ['Decir que no: es solo para ti', [1, 'Has preferido que siga siendo un juego.', { felicidad: 2 }]],
  ], { momentos: ['arte'], si: 'artista', repetirTras: 8 }),
  elige('arte-derechos', 18, 80, 'Una productora quiere usar una pieza tuya en un anuncio de yogures.', [
    ['Venderla', [1, 'Te han pagado bien. Ahora la gente la tararea con cuchara en la mano.', { dinero: ['Venta de una obra', 1800], felicidad: 3 }]],
    ['Pedir un porcentaje', [2, 'Han aceptado. Durante años llegará un poco cada enero.', { deja: 'derechos', felicidad: 6 }], [1, 'Han buscado a otra persona.', { felicidad: -3 }]],
    ['Negarte', [1, 'Tu obra no lleva cuchara. Has dormido muy bien.', { felicidad: 4 }]],
  ], { momentos: ['arte'], si: 'artista', peso: 0.6, categoria: 'importante' }),
  pasa('estudio-idea', 9, 95, 'Dándole vueltas a otra cosa, de pronto has entendido algo que llevaba años sin encajar.', { momentos: ['estudio'], felicidad: 4, atributos: { inteligencia: 0.8 }, repetirTras: 12 }),
  pasa('estudio-club', 14, 90, 'Por tu afición has acabado en un grupo rarísimo y maravilloso. Allí está {persona}.', { momentos: ['estudio', 'juego'], conoce: 48, felicidad: 4, repetirTras: 14 }),

  // Naturaleza, casa, solidaridad, juegos y descanso
  elige('monte-perdido', 12, 80, 'Se ha echado la niebla y el camino ha desaparecido. Te quedan dos horas de luz.', [
    ['Quedarte quiet[o|a] y pedir ayuda', [3, 'Te han encontrado en una hora, con chocolate caliente.', { felicidad: 2, energia: -6 }], [1, 'Han tardado hasta la madrugada. Has contado todas las estrellas que ha dejado ver la niebla.', { salud: -3, energia: -14 }]],
    [{ texto: 'Orientarte y bajar', prueba: { de: 'inteligencia', dificultad: 52 } }, [1, 'Has seguido el ruido del río hasta el pueblo. Te sientes invencible.', { felicidad: 8, atributos: { disciplina: 1 } }], [1, 'Has bajado por el lado que no era. Mucho más largo y con zarzas.', { salud: -4, energia: -12, felicidad: -2 }]],
    ['Volver sobre tus pasos', [1, 'Despacio, piedra a piedra, has llegado al aparcamiento.', { energia: -10, felicidad: 1 }]],
  ], { momentos: ['naturaleza'], repetirTras: 18 }),
  pasa('monte-animal', 6, 95, 'Un corzo se ha quedado mirándote a diez metros. No habéis respirado ninguno de los dos.', { momentos: ['naturaleza'], felicidad: 4, repetirTras: 12 }),
  pasa('campo-tormenta', 6, 90, 'Te ha pillado la tormenta a mitad de camino. Has vuelto a casa hech[o|a] una sopa y muert[o|a] de risa.', { momentos: ['naturaleza'], felicidad: 3, energia: -4, repetirTras: 10 }),
  pasa('casa-humo', 14, 95, 'Has hecho saltar la alarma de humos. Los vecinos han bajado en pijama y habéis acabado cenando juntos.', { momentos: ['casa'], felicidad: 4, reputacion: 1 }),
  pasa('casa-tesoro', 10, 95, 'Ordenando has encontrado una caja con cartas antiguas de la familia. Has leído hasta la noche.', { momentos: ['casa', 'descanso'], felicidad: 4 }),
  elige('solidario-chico', 25, 80, 'En el voluntariado conoces a un chico muy brillante que va a dejar los estudios porque en casa no llegan.', [
    ['Ayudarle con el dinero', [1, 'Le ayudarás durante unos años. Te escribe cada vez que aprueba algo.', { deja: 'ahijado', felicidad: 7, reputacion: 4, luego: ['solidario-graduacion', 4, 6] }]],
    ['Buscarle una beca', [2, 'Tres formularios, cuatro llamadas y una beca.', { felicidad: 7, reputacion: 4, energia: -6 }], [1, 'El plazo había terminado. Lo volveréis a intentar.', { felicidad: -2 }]],
    ['Darle ánimos', [1, 'Te ha dado las gracias con mucha educación.', { felicidad: -1 }]],
  ], { momentos: ['solidario'], si: 'conDinero' }),
  pasa('solidario-gracias', 14, 90, 'Una mujer a la que ayudaste hace meses te ha reconocido por la calle. No recordabas haber hecho tanto.', { momentos: ['solidario'], felicidad: 6, reputacion: 2, repetirTras: 12 }),
  pasa('solidario-gente', 14, 85, 'Entre cajas de comida has conocido a {persona}. Se ríe de todo, incluso de las cajas.', { momentos: ['solidario'], conoce: 50, felicidad: 4, repetirTras: 10 }),
  pasa('juego-regla', 7, 95, 'Habéis descubierto que llevabais quince años jugando mal. Nadie quiere cambiar la regla.', { momentos: ['juego'], felicidad: 3 }),
  pasa('descanso-siesta', 16, 95, 'Has dormido una siesta tan larga que te has despertado sin saber qué día era.', { momentos: ['descanso'], energia: 5, felicidad: 2, repetirTras: 8 }),
  pasa('descanso-llamada', 16, 95, 'Con el teléfono por fin tranquilo, has pensado en qué quieres hacer de verdad el año que viene.', { momentos: ['descanso'], felicidad: 2, atributos: { disciplina: 0.5 }, repetirTras: 15 }),
];
