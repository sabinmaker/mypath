import { elige, pasa, type FichaSuceso } from './fichas';

/** Clase, trabajo y dinero. */
export const OCUPACION: FichaSuceso[] = [
  // Colegio e instituto
  pasa('excursion', 6, 15, 'Excursión de clase. Has cantado en el autobús hasta quedarte sin voz.', { si: 'colegio', felicidad: 6 }),
  pasa('delegado', 9, 17, 'Te han elegido [delegado|delegada] de clase. Tu primera promesa ha sido imposible de cumplir.', { si: 'colegio', felicidad: 5, atributos: { carisma: 1.5 }, atrae: ['sociable', 'valiente'] }),
  pasa('profe-inspira', 8, 25, '{persona} ha explicado algo de una manera que no vas a olvidar. Has salido de clase con ganas de saber más.', { con: 'profesor', felicidad: 6, cercania: 10, atributos: { inteligencia: 1.5 } }),
  pasa('grupo-trabajo', 10, 26, 'Trabajo en grupo con {persona}. Habéis discutido hasta por la portada, pero ha quedado bien.', { con: 'companeroClase', cercania: 8, felicidad: 2, repetirTras: 6 }),
  elige('copiar', 11, 24, '{persona} te pide que le dejes copiar en el examen de mañana.', [
    ['Dejarle copiar', [3, 'Ha copiado sin que nadie se diera cuenta. Te debe una.', { cercania: 12 }], [2, 'Os han pillado. El examen queda anulado para los dos.', { felicidad: -9, cercania: 3, reputacion: -5 }]],
    ['Ofrecerte a estudiar con <él|ella>', [1, 'Habéis estudiado hasta las tantas. A los dos os ha ido mejor.', { cercania: 9, felicidad: 3, atributos: { disciplina: 0.8 } }]],
    ['Decirle que no', [1, 'No le ha hecho gracia, pero lo ha entendido.', { cercania: -7 }]],
  ], { con: 'companeroClase', repetirTras: 7 }),
  elige('pellas', 13, 17, 'Hace un sol espléndido y {persona} propone saltaros las clases.', [
    ['Ir al parque', [2, 'Habéis pasado la mañana tirados en la hierba. Nadie se ha enterado.', { felicidad: 7, cercania: 9 }], [1, 'El instituto ha llamado a casa antes de que llegaras.', { felicidad: -6, cercania: 4 }]],
    ['Entrar en clase', [1, 'Has entrado en clase y has mirado por la ventana toda la mañana.', { atributos: { disciplina: 1 } }]],
    ['Proponer ir después de clase', [1, 'Habéis ido por la tarde. Seguía haciendo sol, resulta que el sol espera.', { cercania: 6, felicidad: 4 }]],
  ], { con: 'companeroClase' }),
  elige('profe-injusto', 12, 23, 'Crees que {persona} te ha puesto una nota injusta.', [
    [{ texto: 'Pedir una revisión', prueba: { de: 'carisma', dificultad: 45 } }, [1, 'Has defendido tu examen con calma. Te ha subido la nota y te ha felicitado.', { felicidad: 6, cercania: 6 }], [1, 'Has pedido la revisión y te ha encontrado dos errores más.', { felicidad: -5, cercania: -5 }]],
    ['Dejarlo pasar', [1, 'Has preferido no decir nada. Escuece, pero se pasa.', { felicidad: -2 }]],
    ['Preguntarle cómo mejorar la próxima', [1, 'Se ha quedado media hora explicándotelo. La nota no ha cambiado; tu forma de estudiar, sí.', { cercania: 8, atributos: { inteligencia: 1 } }]],
  ], { con: 'profesor' }),

  // Universidad y FP
  pasa('biblioteca', 18, 30, 'Época de exámenes. Ya tienes sitio fijo en la biblioteca y cuenta en la máquina de café.', { si: 'superior', salud: -1, atributos: { disciplina: 1 }, repetirTras: 3 }),
  pasa('novatada', 17, 21, 'Tu primera semana de curso ha sido un mar de caras nuevas y nombres que ya has olvidado.', { si: 'superior', felicidad: 5 }),
  elige('fiesta-examen', 18, 27, 'Mañana tienes un examen y esta noche es la fiesta del año.', [
    ['Ir a la fiesta', [1, 'Has ido, has bailado y has aprobado por los pelos.', { felicidad: 9 }], [1, 'Has escrito tu nombre en el examen y poco más. La fiesta, eso sí, fue legendaria.', { felicidad: -2, atributos: { disciplina: -1 } }]],
    ['Quedarte a estudiar', [1, 'Has estudiado con la música de la fiesta de fondo. Ha merecido la pena.', { felicidad: 1, atributos: { disciplina: 1 } }]],
    ['Pasarte solo una hora', [1, 'Has cumplido la hora. Nadie lo ha visto nunca antes.', { felicidad: 5 }], [1, 'La hora ha durado cinco.', { felicidad: 4, energia: -8 }]],
  ], { si: 'superior' }),
  elige('dudas-carrera', 19, 26, 'A mitad de curso te preguntas si esto es de verdad lo tuyo.', [
    ['Hablarlo con alguien de confianza', [1, 'Hablarlo te ha ayudado. Las dudas no se han ido, pero pesan menos.', { felicidad: 5 }]],
    ['Apretar los dientes y seguir', [2, 'Has seguido adelante. Con los meses le has vuelto a coger el gusto.', { felicidad: 2, atributos: { disciplina: 1 } }], [1, 'Has seguido, pero cada mañana cuesta un poco más.', { felicidad: -6 }]],
    ['Preguntar a gente que ya trabaja de eso', [2, 'Te han contado lo bueno y lo malo. Ahora sabes a qué vas.', { felicidad: 3, atributos: { inteligencia: 0.6 } }], [1, 'Todos te han dicho que huyas, riéndose. No sabes si bromeaban.', { felicidad: -3 }]],
  ], { si: 'superior' }),

  // Trabajo
  pasa('primer-sueldo', 16, 30, 'Has cobrado tu primer sueldo. Has mirado la cuenta cuatro veces seguidas.', { si: 'trabaja', felicidad: 8, importante: true, peso: 12 }),
  pasa('cafe-equipo', 20, 66, 'El café de media mañana con {persona} se ha convertido en lo mejor de la jornada.', { con: 'companeroTrabajo', cercania: 11, felicidad: 4, repetirTras: 6 }),
  pasa('correo-todos', 20, 66, 'Has respondido a toda la empresa un correo que era solo para una persona.', { si: 'trabaja', felicidad: -4 }),
  pasa('cliente-dificil', 18, 66, 'Un cliente te ha gritado por algo que no era culpa tuya. Has respirado hondo y has contado hasta veinte.', { si: 'trabaja', felicidad: -4, repetirTras: 9 }),
  pasa('madrugon', 18, 66, 'Llevas meses madrugando. Te despiertas antes que la alarma, incluso los domingos.', { si: 'trabaja', atributos: { disciplina: 1 } }),
  elige('error-trabajo', 18, 66, 'Has cometido un error serio en el trabajo y nadie se ha dado cuenta todavía.', [
    ['Contarlo cuanto antes', [2, '{persona} ha agradecido tu sinceridad y lo habéis arreglado a tiempo.', { cercania: 9, rendimiento: 3, felicidad: 2 }], [1, '{persona} se ha enfadado, pero ha valorado que dieras la cara.', { cercania: -3, rendimiento: -4 }]],
    ['Arreglarlo en silencio', [1, 'Te has quedado hasta la medianoche y nadie se ha enterado.', { felicidad: -2, rendimiento: 2 }], [1, 'Se ha descubierto el pastel, y además que lo escondiste.', { cercania: -16, rendimiento: -14, felicidad: -8, reputacion: -10 }]],
    ['Pedir ayuda a alguien del equipo', [2, 'Entre los dos lo habéis arreglado en una tarde. Le debes una muy grande.', { rendimiento: 2, felicidad: 1 }], [1, 'Se lo ha contado a {persona} antes de que acabaras la frase.', { cercania: -7, rendimiento: -6 }]],
  ], { con: 'jefe', repetirTras: 12 }),
  elige('horas-extra', 18, 64, '{persona} te pide que te quedes tres horas más, otra vez y sin cobrarlas.', [
    ['Quedarte', [1, 'Te has quedado. El proyecto ha salido y tu cena se ha enfriado.', { rendimiento: 7, cercania: 5, felicidad: -5 }]],
    [{ texto: 'Negarte con buenas palabras', prueba: { de: 'carisma', dificultad: 45 } }, [1, 'Lo ha entendido y ha buscado otra solución.', { felicidad: 4 }], [1, 'Te ha dicho que «ya hablaréis».', { cercania: -9, rendimiento: -3 }]],
    ['Pedir que las paguen', [1, 'Tras mucho insistir, te las han pagado.', { dinero: ['Horas extra', 420], felicidad: 3 }], [1, 'Las has pedido y se han reído. No te has quedado.', { cercania: -8, felicidad: -2 }]],
  ], { con: 'jefe', repetirTras: 8 }),
  elige('merito-ajeno', 20, 66, '{persona} se ha llevado el mérito de un trabajo que era tuyo.', [
    ['Hablarlo a solas', [2, 'Se ha puesto <rojo|roja> de vergüenza y ha acabado pidiéndote perdón.', { cercania: 4, felicidad: 3 }], [1, 'Lo ha negado todo. Ahora sabes con quién tratas.', { cercania: -14, felicidad: -4 }]],
    ['Contarlo delante de todos', [1, 'Has enseñado los correos en plena reunión. Se ha hecho un silencio larguísimo.', { cercania: -22, rendimiento: 5, felicidad: 2 }]],
    ['Callarte', [1, 'Te has callado. Te lo has llevado a casa y no te ha dejado dormir.', { felicidad: -7 }]],
  ], { con: 'companeroTrabajo', repetirTras: 15 }),
  elige('formacion', 23, 58, 'La empresa ofrece un curso muy bueno, pero es por las tardes y durante tres meses.', [
    ['Apuntarte', [1, 'Has acabado el curso [agotado|agotada] y sabiendo bastante más.', { rendimiento: 9, felicidad: -2, atributos: { inteligencia: 1 } }]],
    ['Dejarlo pasar', [1, 'Has preferido tus tardes libres. También son importantes.', { felicidad: 3 }]],
    ['Negociar hacerlo en horas de trabajo', [1, 'Han aceptado. Nadie lo había pedido nunca.', { rendimiento: 6, atributos: { inteligencia: 1 }, felicidad: 3 }], [1, 'Han dicho que no, pero han tomado nota de tu interés.', { rendimiento: 2 }]],
  ], { si: 'trabaja', repetirTras: 10 }),
  elige('agotamiento', 26, 62, 'Llevas semanas sin dormir bien. El trabajo se te aparece hasta en sueños.', [
    ['Pedir una baja', [1, 'Has parado unas semanas. Ha hecho falta parar para darte cuenta de lo mal que estabas.', { salud: 6, felicidad: 7, rendimiento: -5 }]],
    ['Aguantar', [1, 'Has aguantado. El cuerpo ha tomado nota.', { salud: -7, felicidad: -6 }], [1, 'Has aguantado hasta que ha pasado la tormenta.', { felicidad: -2, rendimiento: 4 }]],
    ['Pedir que repartan parte de tu trabajo', [1, 'Te han quitado dos encargos. Has vuelto a cenar sin mirar el correo.', { salud: 2, felicidad: 5 }], [1, 'Te han dicho que todos están igual.', { felicidad: -4, salud: -2 }]],
  ], { si: 'trabaja', repetirTras: 12 }),
  pasa('cena-empresa', 20, 66, 'Cena de Navidad de la empresa. Has descubierto que {persona} canta de maravilla.', { con: 'companeroTrabajo', cercania: 9, felicidad: 5, repetirTras: 9 }),

  // Paro
  pasa('paro-rutina', 20, 64, 'Sin trabajo, los días se parecen demasiado. Te has puesto un horario para no perderte.', { si: 'paro', felicidad: -4, repetirTras: 6 }),
  elige('paro-oferta', 20, 64, 'Alguien te ofrece trabajar unas semanas sin contrato, cobrando en mano.', [
    ['Aceptar', [3, 'Has cobrado lo acordado, sin papeles ni garantías.', { dinero: ['Trabajo sin contrato', 1100], felicidad: 1 }], [1, 'Has trabajado tres semanas y no te han pagado.', { felicidad: -11 }]],
    ['Decir que no', [1, 'Has dicho que no. Necesitas el dinero, pero no así.', { felicidad: 1 }]],
    ['Aceptar solo con contrato', [1, 'Han puesto mala cara y han hecho el contrato.', { dinero: ['Trabajo por semanas', 950], felicidad: 5 }], [2, 'No han vuelto a llamar.', { felicidad: -1 }]],
  ], { si: 'paro', repetirTras: 8 }),

  // Dinero y casa
  pasa('caldera', 24, 90, 'Se ha roto la caldera en pleno enero. Te has duchado con agua fría y has pagado con lágrimas.', { si: 'casaPropia', dinero: ['Reparaciones', -480], felicidad: -4, repetirTras: 11 }),
  pasa('dentista', 22, 88, 'Un dolor de muelas te ha llevado al dentista. La factura ha dolido más.', { si: 'conDinero', dinero: ['Dentista', -650], felicidad: -3, repetirTras: 9 }),
  pasa('decimo', 19, 90, 'Te ha tocado una pedrea en la lotería de Navidad. Has brindado como si fuera el gordo.', { dinero: ['Lotería', 1000], felicidad: 8, peso: 0.25 }),
  pasa('nevera-vacia', 18, 80, 'Es día veinte y en la nevera quedan medio limón y un yogur. Has aprendido a hacer milagros con arroz.', { si: 'apuros', felicidad: -5, habilidad: ['cocina', 2], repetirTras: 6 }),
  elige('piso-goteras', 19, 60, 'En el piso hay una gotera y el casero no contesta.', [
    ['Insistir cada día', [2, 'Al decimoquinto mensaje ha mandado a alguien. Problema resuelto.', { felicidad: 3 }], [1, 'Sigue sin contestar. Has puesto un cubo y le has cogido cariño.', { felicidad: -4 }]],
    ['Arreglarla tú', [1, 'Has visto cuatro vídeos y la has tapado. Aguanta.', { dinero: ['Reparaciones', -90], habilidad: ['manualidades', 4], felicidad: 3 }]],
    ['Avisar de que descontarás el arreglo del alquiler', [1, 'Ha contestado en cuatro minutos. Milagro.', { felicidad: 5 }], [1, 'Os habéis cruzado seis correos muy educados y muy tensos.', { felicidad: -3 }]],
  ], { si: 'alquila', repetirTras: 14 }),
  elige('amigo-pide', 22, 75, '{persona} te pide {dinero:800}. Dice que te los devuelve en verano.', [
    ['Prestárselos', [3, 'Te los ha devuelto en verano, con una botella de vino.', { cercania: 14, felicidad: 5 }], [2, 'Han pasado dos veranos. Ya ni lo menciona.', { dinero: ['Dinero prestado', -800], cercania: -18, felicidad: -6 }]],
    ['Decirle que no puedes', [1, 'Lo ha entendido, aunque durante un tiempo ha estado algo <distante|distante>.', { cercania: -6 }]],
    ['Prestarle la mitad', [2, 'Te lo ha devuelto poco a poco, de cincuenta en cincuenta.', { cercania: 8, felicidad: 2 }], [1, 'De la mitad tampoco se ha vuelto a hablar.', { dinero: ['Dinero prestado', -400], cercania: -9, felicidad: -3 }]],
    ['Ayudarle a organizar sus cuentas', [1, 'Habéis hecho números toda una tarde. Al final no necesitaba el préstamo.', { cercania: 9, reputacion: 1 }], [1, 'Te ha dicho que no venía a por una clase.', { cercania: -5 }]],
  ], { con: 'amigo', si: 'conDinero', repetirTras: 15 }),
  elige('viaje-amigos', 20, 60, 'Tus amigos organizan un viaje de una semana. Toca poner {dinero:900}.', [
    ['Apuntarte', [4, 'Ha sido una semana de las que se cuentan durante años.', { dinero: ['Viaje', -900], felicidad: 14 }], [1, 'Ha llovido cada día y habéis acabado jugando a las cartas. Aun así, volverías.', { dinero: ['Viaje', -900], felicidad: 7 }]],
    ['Quedarte y ahorrar', [1, 'Has visto las fotos desde el sofá. Bonitas, sí.', { felicidad: -4 }]],
    ['Ir nada más que el fin de semana', [1, 'Has llegado cuando ya había anécdotas, y has participado en las mejores.', { dinero: ['Viaje', -320], felicidad: 7 }]],
  ], { si: 'conDinero', repetirTras: 10 }),

  // Jubilación
  pasa('ultimo-dia', 60, 72, 'Los primeros lunes sin despertador son raros. Los segundos, una maravilla.', { si: 'jubilado', felicidad: 7, peso: 5 }),
  elige('aprender-tarde', 63, 88, 'La universidad popular del barrio abre plazas para mayores. Hay un curso de historia.', [
    ['Apuntarte', [1, 'Te sientas en primera fila y preguntas más que nadie.', { felicidad: 9, atributos: { inteligencia: 1.5 } }]],
    ['Seguir con tus paseos', [1, 'Has preferido tus paseos y tus horarios.', { salud: 2 }]],
    ['Proponer dar tú una charla', [2, 'Has hablado de tu oficio durante una hora. Te han hecho veinte preguntas.', { felicidad: 11, reputacion: 4 }], [1, 'Han venido cuatro personas y una se ha dormido. Las otras tres, encantadas.', { felicidad: 4 }]],
  ], { si: 'jubilado' }),
];
