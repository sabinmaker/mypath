import { elige, type FichaSuceso } from './fichas';

/** Más acontecimientos de todos los estilos. El título de cada uno está en `titulos.ts`. */
export const MAS_VIDA: FichaSuceso[] = [
  // Infancia
  elige('m-cumple', 5, 10, 'Es tu cumpleaños y puedes elegir cómo celebrarlo.', [
    ['Invitar a toda la clase', [2, 'Han venido casi todos. Ha sobrado un zapato y no ha faltado de nada.', { felicidad: 8, atributos: { carisma: 1 } }], [1, 'Han venido cuatro. Han sido los cuatro mejores.', { felicidad: 5 }]],
    ['Una excursión con la familia', [1, 'Habéis comido tarta en el campo, con hormigas incluidas.', { felicidad: 7 }]],
    ['Quedarte en casa con tus juegos', [1, 'Nadie te ha dicho que apagaras la luz. El mejor regalo.', { felicidad: 5 }]],
  ]),
  elige('m-de-mayor', 5, 11, 'En el colegio toca contar qué quieres ser de mayor, delante de todas las familias.', [
    ['Contar la verdad', [2, 'Te han aplaudido. {madre} lo ha grabado entero.', { felicidad: 6, atributos: { carisma: 1 } }], [1, 'Te has quedado a la mitad, pero lo que has dicho era cierto.', { felicidad: 2 }]],
    ['Decir algo gracioso', [1, 'Se ha reído hasta el director.', { felicidad: 6, atributos: { carisma: 1 } }]],
    ['Pasar el turno', [1, 'Has pasado. Por la noche se lo has contado a tu almohada.', { felicidad: -1 }]],
  ], { familiar: 'madre' }),
  elige('m-excursion', 6, 11, 'En la excursión del colegio te has separado del grupo.', [
    ['Quedarte donde estás', [1, 'Han tardado diez minutos en encontrarte. Lo has hecho perfecto.', { felicidad: 3, atributos: { disciplina: 1 } }]],
    ['Buscar a un adulto con uniforme', [1, 'Han dicho tu nombre por megafonía. Te han saludado toda la visita.', { felicidad: 4, atributos: { carisma: 1 } }]],
    ['Seguir andando', [1, 'Has dado con ellos por casualidad, delante de los helados.', { felicidad: 4 }], [1, 'Una hora de susto para todos. Nadie ha gritado, y eso ha sido peor.', { felicidad: -6 }]],
  ], { si: 'colegio' }),
  elige('m-mascota-clase', 6, 10, 'Este fin de semana te toca llevarte a casa el hámster de la clase.', [
    ['Cuidarlo con un horario', [1, 'Ha vuelto el lunes más gordo y más feliz.', { felicidad: 5, atributos: { disciplina: 1 } }]],
    ['Enseñárselo a todo el barrio', [2, 'Ha conocido a medio barrio y no se ha quejado.', { felicidad: 6 }], [1, 'Se ha escondido detrás del sofá hasta el domingo por la noche.', { felicidad: -3 }]],
    ['Decir que mejor otro', [1, 'Se lo ha llevado otra persona. Lo has echado de menos sin conocerlo.', { felicidad: -1 }]],
  ], { si: 'colegio' }),
  elige('m-mentira', 6, 11, 'Has dicho en clase que tienes una piscina en casa. Ahora quieren venir.', [
    ['Reconocer que era mentira', [1, 'Se han reído un rato y luego se les ha olvidado. A ti también.', { felicidad: 1, caracter: ['leal', 1] }]],
    ['Decir que está en obras', [1, 'Ha colado. Llevas la obra ya por el tercer mes.', { felicidad: -2 }], [1, 'Alguien ha pasado por tu casa. No hay piscina ni obras.', { felicidad: -5, reputacion: -2 }]],
    ['Invitarles a un barreño', [1, 'Ha sido la mejor piscina del barrio.', { felicidad: 7, atributos: { creatividad: 1, carisma: 1 } }]],
  ]),
  // Adolescencia
  elige('m-primer-beso', 14, 17, '{persona} y tú os habéis quedado a solas al salir de una fiesta. Hay un silencio de los que duran.', [
    ['Darle un beso', [2, 'Ha sido corto y torpe, y no lo cambiarías por ninguno.', { felicidad: 9, cercania: 10 }], [1, 'Os habéis dado con la nariz. Todavía os reís.', { felicidad: 6, cercania: 7 }]],
    ['Decirle que te gusta', [1, 'Se ha puesto <rojo|roja>. Luego te ha dicho que también.', { felicidad: 8, cercania: 8, atributos: { carisma: 1 } }]],
    ['Despedirte con la mano', [1, 'Has llegado a casa pensando en otra cosa. En esa cosa.', { felicidad: -1 }]],
    ['Salir corriendo', [1, 'Has corrido dos calles sin saber por qué. Te ha escrito riéndose.', { felicidad: 1, cercania: 2 }]],
  ], { con: 'interes', importante: true, peso: 3 }),
  elige('m-suspenso', 12, 17, 'Has suspendido y hay que firmar la nota en casa.', [
    ['Enseñarla nada más llegar', [1, 'Ha habido charla, pero corta. Os habéis puesto un plan.', { felicidad: 1, atributos: { disciplina: 1 } }]],
    ['Falsificar la firma', [1, 'Nadie lo ha notado. Tú sí, cada mañana.', { felicidad: -3 }], [2, 'Han llamado a casa. Un mes sin salir.', { felicidad: -8, reputacion: -2 }]],
    ['Esperar al mejor momento', [1, 'No existía. Lo has contado el domingo, con la nota arrugada.', { felicidad: -3 }]],
  ], { si: 'colegio' }),
  elige('m-corte-pelo', 13, 18, 'El corte de pelo no ha salido como en la foto. Mañana hay clase.', [
    ['Llevarlo con la cabeza alta', [2, 'El miércoles ya lo llevaban dos más.', { felicidad: 6, atributos: { carisma: 1 } }], [1, 'Mote para tres semanas. Se pasó.', { felicidad: -3 }]],
    ['Ponerte un gorro', [1, 'Has llevado gorro en mayo. Nadie se ha atrevido a preguntar.', { felicidad: 1 }]],
    ['Arreglarlo en casa', [1, 'Ha mejorado algo. Algo.', { felicidad: 0, atributos: { creatividad: 0.5 } }], [1, 'Ahora hay que raparlo todo. Queda bien, en realidad.', { felicidad: 2 }]],
  ]),
  elige('m-examen-robado', 14, 18, 'Alguien ha conseguido las preguntas del examen y las está pasando por el móvil.', [
    ['Mirarlas', [1, 'Has sacado un nueve que no te alegra.', { felicidad: -1 }], [1, 'Han cambiado el examen. No habías estudiado.', { felicidad: -6 }]],
    ['Borrarlas sin abrirlas', [1, 'Has sacado lo que sabías. Duermes estupendamente.', { felicidad: 3, atributos: { disciplina: 1 }, caracter: ['leal', 1] }]],
    ['Avisar a un profesor', [1, 'Han repetido el examen y nadie sabe quién avisó.', { felicidad: 1, reputacion: 2 }]],
  ], { si: 'colegio' }),
  elige('m-primer-trabajo', 16, 19, 'Una heladería busca a alguien para los fines de semana.', [
    ['Apuntarte', [2, 'Has cobrado tu primer sueldo, y no has vuelto a pedir pistacho.', { dinero: ['Fines de semana en la heladería', 700], felicidad: 5, atributos: { disciplina: 1 } }], [1, 'Has aguantado un mes. Los clientes, contigo, también.', { dinero: ['Fines de semana en la heladería', 220], felicidad: -1 }]],
    ['Pedir solo los sábados', [1, 'Han aceptado. Medio sueldo y los domingos para ti.', { dinero: ['Sábados en la heladería', 340], felicidad: 4 }]],
    ['Preferir tus fines de semana', [1, 'Has dormido hasta las once. No te arrepientes.', { felicidad: 3 }]],
  ]),
  elige('m-banda', 14, 20, 'Unos amigos montan un grupo de música en un garaje y falta alguien.', [
    ['Cantar', [1, 'Primer concierto: dieciséis personas y un perro. Triunfo total.', { felicidad: 8, atributos: { carisma: 1 } }], [1, 'Los vecinos han firmado una carta. La habéis enmarcado.', { felicidad: 4 }]],
    ['Tocar lo que haga falta', [1, 'Te ha tocado la batería, que es un cubo. Suena de maravilla.', { felicidad: 6, habilidad: ['musica', 3] }]],
    ['Llevar los carteles', [1, 'El grupo ha durado un verano; los carteles siguen puestos.', { felicidad: 4, atributos: { creatividad: 1 } }]],
  ]),
  // Amor
  elige('m-cita-lluvia', 18, 70, 'Teníais una cena preparada al aire libre y ha empezado a diluviar. {persona} te mira.', [
    ['Cenar bajo la lluvia', [2, 'La sopa no bajaba nunca. Lo contaréis toda la vida.', { felicidad: 9, cercania: 7 }], [1, 'Catarro doble, y aun así repetiríais.', { felicidad: 5, cercania: 5, salud: -2 }]],
    ['Improvisar en el suelo del salón', [1, 'Una manta, una vela y la cena fría. Perfecto.', { felicidad: 7, cercania: 6 }]],
    ['Dejarlo para otro día', [1, 'Habéis visto una serie, cada uno en su lado del sofá.', { felicidad: -2, cercania: -1 }]],
  ], { con: 'pareja' }),
  elige('m-quiere-dejarlo', 17, 80, '{persona} te dice que necesita hablar. Cree que os habéis ido alejando y no sabe si quiere seguir.', [
    ['Pedirle otra oportunidad', [1, 'Os habéis quedado hablando hasta que se ha hecho de día. Seguís.', { felicidad: 2, cercania: 9, trato: { confianza: 4 } }], [1, 'Te ha escuchado hasta el final. Luego ha hecho la maleta.', { felicidad: -14, romance: 'romper' }]],
    ['Aceptarlo y desearle lo mejor', [1, 'Os habéis abrazado en la puerta más rato de lo normal.', { felicidad: -10, romance: 'romper', cercania: 6, trato: { respeto: 8 } }]],
    ['Proponer ayuda para los dos', [2, 'Habéis ido a hablar con alguien que sabe escuchar. Va mejor.', { felicidad: 3, cercania: 8, dinero: ['Terapia de pareja', -350] }], [1, 'Ha servido para despediros bien.', { felicidad: -8, romance: 'romper', cercania: 4 }]],
    ['Echarle la culpa', [1, 'Ha durado cinco minutos. Ha cerrado la puerta sin dar un portazo.', { felicidad: -12, romance: 'romper', cercania: -18, trato: { roce: 25 } }]],
  ], { con: 'pareja', repetirTras: 14, importante: true }),
  elige('m-declaracion', 18, 60, '{persona} y tú lleváis meses inventando excusas para veros.', [
    ['Decírselo claramente', [2, 'Te ha interrumpido a la mitad para decir que sí.', { felicidad: 11, cercania: 12, romance: 'empezar' }], [1, 'Prefiere no estropear lo que tenéis. Ha sido amable, y ha dolido igual.', { felicidad: -6, cercania: -4 }]],
    ['Escribirle una carta', [1, 'La ha leído tres veces delante de ti.', { felicidad: 10, cercania: 12, romance: 'empezar' }], [1, 'Te la ha devuelto con las faltas corregidas. Seguís siendo amigos.', { felicidad: -2 }]],
    ['No decir nada', [1, 'Otra excusa más para el jueves. Vale también.', { felicidad: 1 }]],
  ], { con: 'interes', importante: true, peso: 2 }),
  elige('m-ronquidos', 28, 80, '{persona} ronca. Lo niega. Tienes una grabación.', [
    ['Enseñársela', [1, 'Dice que eso es un camión. Lleva una semana durmiendo de lado.', { felicidad: 4, cercania: 2 }], [1, 'Resulta que tú también roncas. También hay grabación.', { felicidad: 3, cercania: 3 }]],
    ['Comprarte unos tapones', [1, 'El mejor dinero que has gastado este año.', { dinero: ['Tapones', -12], salud: 2, felicidad: 2 }]],
    ['Mudarte al sofá', [1, 'Tu espalda no opina lo mismo que tus oídos.', { salud: -2, cercania: -2 }]],
  ], { con: 'pareja', si: 'conviven' }),
  // Familia
  elige('m-receta-familia', 20, 70, '{madre} quiere enseñarte la receta de la familia. No está escrita en ningún sitio.', [
    ['Apuntarlo todo', [1, '«Un puñado» no es una medida, pero ya la tienes escrita.', { felicidad: 5, habilidad: ['cocina', 3] }]],
    ['Grabarla mientras cocina', [1, 'Dura una hora y media y no la borrarás nunca.', { felicidad: 8 }]],
    ['Cambiarle un ingrediente', [1, 'Silencio en la mesa. Luego ha pedido repetir.', { felicidad: 6, habilidad: ['cocina', 4] }], [1, 'No se habla de aquello en las comidas.', { felicidad: -2 }]],
  ], { familiar: 'madre' }),
  elige('m-brindis', 22, 60, 'Te toca hablar en una celebración de la familia, copa en mano, y todos te miran.', [
    ['Contar una anécdota', [2, 'Han reído y han llorado, por ese orden.', { felicidad: 8, reputacion: 2 }], [1, 'Era la anécdota que no había que contar.', { felicidad: -4, reputacion: -2 }]],
    ['Leer algo preparado', [1, 'Ha sido breve y bonito. Lo han pedido por escrito.', { felicidad: 6, atributos: { disciplina: 1 } }]],
    ['Proponer un brindis y sentarte', [1, 'Ocho segundos. Récord de la familia.', { felicidad: 3 }]],
  ]),
  elige('m-hijo-primer-dia', 24, 55, 'Es un día importante para {persona} y se agarra a tu pierna en la puerta.', [
    ['Quedarte cinco minutos más', [1, 'Se ha soltado al tercero. Tú, al décimo.', { felicidad: 4, cercania: 5 }]],
    ['Darle algo tuyo para que lo guarde', [1, 'Ha vuelto con tu llavero y una sonrisa.', { felicidad: 7, cercania: 8 }]],
    ['Irte sin mirar atrás', [1, 'Ha dejado de llorar al minuto. Te lo han contado, porque tú ibas llorando.', { felicidad: 1, cercania: 1 }]],
  ], { con: 'hijoPequeno' }),
  elige('m-mudanza-padres', 40, 68, '{persona} ya no se apaña igual en casa, y hay que hablarlo.', [
    ['Ir a verle más a menudo', [1, 'Los martes son vuestros. A veces solo veis la tele.', { felicidad: 4, cercania: 9, energia: -4 }]],
    ['Buscar a alguien que le ayude', [1, 'La primera semana, guerra. La segunda, ya juegan a las cartas.', { dinero: ['Ayuda en casa de tus padres', -1800], felicidad: 3, cercania: 3 }]],
    ['Preguntarle qué quiere', [1, 'Nadie se lo había preguntado. Lo tenía clarísimo.', { felicidad: 6, cercania: 8, trato: { respeto: 6 } }]],
  ], { con: 'progenitor', importante: true }),
  elige('m-foto-antigua', 25, 75, 'En una caja ha aparecido una foto de {persona} con tu edad. Sois iguales.', [
    ['Repetir la foto', [1, 'Misma postura, misma cara. Está en la nevera de toda la familia.', { felicidad: 7, cercania: 6 }]],
    ['Preguntarle qué hacía entonces', [1, 'Te ha contado una vida que no conocías.', { felicidad: 6, cercania: 9 }]],
    ['Guardarla para ti', [1, 'La llevas en la cartera, detrás de las tarjetas.', { felicidad: 4 }]],
  ], { con: 'familiar' }),
  // Amistad
  elige('m-amigo-boda', 23, 60, '{persona} te pide que organices su despedida. Espera algo inolvidable.', [
    ['Una casa rural con todos', [2, 'Tres días, una tortilla quemada y ninguna queja.', { dinero: ['Una despedida', -260], felicidad: 8, cercania: 9 }], [1, 'Se ha ido la luz el viernes. Ha sido mejor.', { dinero: ['Una despedida', -260], felicidad: 7, cercania: 8 }]],
    ['Algo tranquilo y barato', [1, 'Una cena larga. Se ha emocionado con las fotos.', { dinero: ['Una despedida', -60], felicidad: 6, cercania: 7 }]],
    ['Decir que no puedes', [1, 'Lo ha entendido. O eso ha dicho.', { cercania: -7, felicidad: -2 }]],
  ], { con: 'mejorAmigo' }),
  elige('m-amigo-hospital', 18, 80, '{persona} está en el hospital por una operación y no se lo ha dicho a casi nadie.', [
    ['Ir esa misma tarde', [1, 'Has llevado revistas y ninguna pregunta. Era lo que hacía falta.', { felicidad: 4, cercania: 12, trato: { confianza: 8 } }]],
    ['Mandarle un mensaje cada día', [1, 'Los ha guardado todos.', { felicidad: 3, cercania: 7 }]],
    ['Esperar a que salga', [1, 'Ha salido bien. No te ha dicho nada, y se ha notado.', { cercania: -5 }]],
  ], { con: 'amigo' }),
  elige('m-apuesta-movil', 16, 60, '{persona} y tú os habéis apostado quién aguanta más sin mirar el móvil.', [
    ['Ir en serio', [1, 'Has ganado por once minutos. Os ha dado tiempo a hablar.', { felicidad: 6, cercania: 6 }], [1, 'Ha sonado una alarma y has caído. Invitas tú.', { felicidad: 4, cercania: 5, dinero: ['Una apuesta perdida', -20] }]],
    ['Cambiar la apuesta por una cena', [1, 'Los móviles en una caja y vosotros en la mesa. Ha sonado uno y nadie ha ido.', { felicidad: 7, cercania: 7 }]],
    ['Hacer trampas', [1, 'Te ha pillado en el baño, a oscuras, con la cara azul.', { felicidad: 5, cercania: 3 }]],
  ], { con: 'amigo' }),
  // Trabajo y dinero
  elige('m-entrevista-rara', 20, 50, 'Te llaman para algo que no recuerdas haber pedido. Pagan bien.', [
    ['Ir a ver de qué va', [2, 'Era un puesto de verdad y les has gustado.', { oferta: true, felicidad: 4 }], [1, 'Vendían batidos. Has salido por la puerta de atrás.', { felicidad: -1 }]],
    ['Investigar antes la empresa', [1, 'Has ido con los deberes hechos y se ha notado.', { oferta: true, atributos: { inteligencia: 1 } }], [1, 'Tenía tres nombres en dos años. Ni te has acercado.', { felicidad: 2 }]],
    ['No contestar', [1, 'Han vuelto a llamar cuatro veces, y luego silencio.', {}]],
  ], { si: 'paro' }),
  elige('m-jefe-cumple', 20, 64, 'Hacen una colecta para el cumpleaños de {persona}. Nadie sabe cuánto poner.', [
    ['Poner lo justo', [1, 'Le han regalado una taza. Otra.', { dinero: ['Colecta del trabajo', -5] }]],
    ['Encargarte tú del regalo', [2, 'Has acertado de lleno. Ha preguntado de quién era la idea.', { dinero: ['Colecta del trabajo', -25], cercania: 7, rendimiento: 2 }], [1, 'Ya lo tenía. Ha disimulado muy mal.', { dinero: ['Colecta del trabajo', -25], cercania: 1 }]],
    ['Hacerte [el despistado|la despistada]', [1, 'Se han acordado. Hay una lista.', { cercania: -4, reputacion: -1 }]],
  ], { con: 'jefe' }),
  elige('m-ahorros', 25, 70, 'Un conocido asegura que conoce una inversión que «no puede fallar».', [
    ['Poner {dinero:2000}', [1, 'Ha salido bien, para sorpresa de todos, incluido él.', { dinero: ['Una inversión', 1500], felicidad: 6 }], [3, 'Ha fallado.', { dinero: ['Una inversión', -2000], felicidad: -8 }]],
    ['Pedir los papeles', [1, 'No había papeles. Has cambiado de tema.', { felicidad: 2, atributos: { inteligencia: 1 } }]],
    ['Decir que no', [1, 'Tres meses después ha dejado de hablar del asunto.', { felicidad: 2 }]],
  ], { si: 'conDinero' }),
  elige('m-invento-oficina', 24, 62, 'Tienes una idea que ahorraría horas a todo el equipo.', [
    [{ texto: 'Presentarla en la reunión', prueba: { de: 'carisma', dificultad: 50 } }, [1, 'La han puesto en marcha el lunes. Con tu nombre.', { rendimiento: 9, prestigio: 4, felicidad: 6 }], [1, 'Se han quedado con la diapositiva equivocada.', { rendimiento: -1, felicidad: -3 }]],
    ['Aplicarla tú sin decir nada', [1, 'Sales a tu hora. Nadie entiende cómo.', { felicidad: 5, rendimiento: 3 }]],
    ['Guardártela', [1, 'Sigue en un cuaderno, con una mancha de café.', { felicidad: -1 }]],
  ], { si: 'trabaja' }),
  elige('m-multa', 20, 80, 'Una multa en el parabrisas. Lo habías dejado perfectamente, o casi.', [
    ['Pagarla ya, con descuento', [1, 'Pagada. Tema olvidado.', { dinero: ['Una multa', -60], felicidad: -2 }]],
    [{ texto: 'Reclamar', prueba: { de: 'inteligencia', dificultad: 52 } }, [1, 'Te han dado la razón. Has guardado la carta.', { felicidad: 7 }], [1, 'Te han contestado en catorce páginas. Que no.', { dinero: ['Una multa', -120], felicidad: -4 }]],
    ['Hacer como si nada', [1, 'Ha vuelto, y ha crecido.', { dinero: ['Una multa con recargo', -190], felicidad: -5 }]],
  ], { si: 'conCoche', repetirTras: 15 }),
  elige('m-regalo-caro', 22, 75, 'Has visto en un escaparate justo lo que llevas años queriendo. Cuesta {dinero:480}.', [
    ['Comprarlo', [2, 'Lo miras cada mañana. Bien gastado.', { dinero: ['Un capricho', -480], felicidad: 9 }], [1, 'A la semana ya no te decía nada.', { dinero: ['Un capricho', -480], felicidad: -1 }]],
    ['Ahorrar tres meses', [1, 'Cuando has vuelto estaba rebajado.', { dinero: ['Un capricho', -330], felicidad: 9, atributos: { disciplina: 1 } }], [1, 'Lo han vendido. Has descubierto que se vive igual.', { felicidad: 1, atributos: { disciplina: 1 } }]],
    ['Seguir andando', [1, 'Has pasado por la otra acera una semana.', { felicidad: -1 }]],
  ], { si: 'conDinero' }),
  // Salud
  elige('m-dolor-muela', 14, 80, 'Una muela lleva tres noches avisándote.', [
    ['Ir al dentista', [1, 'Media hora de miedo y ya está. Era pequeñísimo.', { dinero: ['Dentista', -90], salud: 3, felicidad: 2 }]],
    ['Probar los remedios de la familia', [1, 'Un clavo de olor y mucha fe. Te ha dado una semana de tregua, y luego has ido al dentista igual.', { dinero: ['Dentista', -90], salud: 1 }]],
    ['Esperar a que se pase', [1, 'Se ha pasado. Por ahora.', { felicidad: 0 }], [2, 'No se ha pasado. Ha llamado a sus amigas.', { dinero: ['Urgencia del dentista', -320], salud: -3, felicidad: -5 }]],
  ]),
  elige('m-donar-sangre', 18, 65, 'Hay un autobús de donación de sangre en la plaza.', [
    ['Entrar', [1, 'Un pinchazo, un zumo y alguien que mañana estará mejor.', { felicidad: 6, reputacion: 1 }]],
    ['Acompañar a otra persona', [1, 'Le has dado la mano a alguien que lo necesitaba más que tú.', { felicidad: 4 }]],
    ['Otro día', [1, 'Has cogido el folleto. Está en la nevera.', {}]],
  ]),
  elige('m-gimnasio', 20, 60, 'Te has apuntado a un gimnasio en enero. Estamos en marzo y has ido dos veces.', [
    ['Volver mañana', [2, 'Has vuelto. Nadie te ha mirado, que era lo que temías.', { salud: 3, felicidad: 4, habito: ['ejercicio', 1] }], [1, 'Mañana ha sido el jueves. El jueves ha sido abril.', { felicidad: -2, dinero: ['Un gimnasio al que no vas', -120] }]],
    ['Darte de baja', [1, 'Ha sido más difícil que cualquier ejercicio.', { felicidad: 2, atributos: { disciplina: 0.5 } }]],
    ['Ir andando a todas partes', [1, 'Conoces cada banco del barrio.', { salud: 3, felicidad: 3, habito: ['ejercicio', 1] }]],
  ], { si: 'parado' }),
  elige('m-operacion', 45, 85, 'Tienes que pasar por una operación sencilla. Aun así, es una operación.', [
    ['Hacerlo cuanto antes', [4, 'Ha ido bien. El postre del hospital, no tanto.', { salud: 5, felicidad: 3 }], [1, 'Se ha complicado un poco. Dos semanas más de reposo.', { salud: -4, felicidad: -4 }]],
    ['Pedir una segunda opinión', [2, 'Los dos médicos coinciden. Entras con otra cara.', { salud: 5, felicidad: 4, dinero: ['Segunda opinión', -120] }], [1, 'No hacía falta operar todavía.', { salud: 1, felicidad: 6, dinero: ['Segunda opinión', -120] }]],
    ['Aplazarla', [1, 'Has ganado un año de molestias.', { salud: -5, felicidad: -2 }]],
  ], { importante: true }),
  // Casa y vecinos
  elige('m-vecina-llaves', 22, 80, 'Una vecina mayor se ha quedado fuera de casa, en zapatillas y sin móvil.', [
    ['Invitarla a esperar en la tuya', [1, 'Ha llegado el cerrajero y no quería irse. Tú tampoco.', { felicidad: 6, reputacion: 2 }]],
    ['Intentar abrir con una radiografía', [1, 'Ha funcionado. No sabes si alegrarte.', { felicidad: 5 }], [1, 'Se ha roto la radiografía. Y era tuya.', { felicidad: 1 }]],
    ['Llamar a su hijo', [1, 'Ha venido en veinte minutos con las llaves y unas flores.', { felicidad: 4, reputacion: 1 }]],
  ]),
  elige('m-apagon', 10, 85, 'Se ha ido la luz en todo el barrio. No vuelve hasta mañana.', [
    ['Bajar a la calle con los vecinos', [1, 'Alguien ha sacado una guitarra. Has aprendido seis nombres.', { felicidad: 8, atributos: { carisma: 1 } }]],
    ['Contar historias a oscuras', [1, 'La última ha dado demasiado miedo. Habéis dormido todos juntos.', { felicidad: 6, atributos: { creatividad: 1 } }]],
    ['Irte a dormir a las nueve', [1, 'Hacía años que no descansabas así.', { salud: 2, energia: 6 }]],
  ]),
  elige('m-reforma', 28, 75, 'Al colgar un cuadro has hecho un agujero que da a otra habitación.', [
    ['Taparlo con el cuadro', [1, 'Nadie sospecha nada. El cuadro está un poco bajo.', { felicidad: 3 }]],
    [{ texto: 'Arreglarlo tú', prueba: { de: 'manualidades', dificultad: 42 } }, [1, 'Ha quedado mejor que antes. Buscas otra cosa que arreglar.', { felicidad: 6, habilidad: ['manualidades', 4] }], [1, 'Ahora son dos agujeros.', { felicidad: -2, dinero: ['Un albañil', -180] }]],
    ['Convertirlo en ventana', [1, 'Tienes una ventana interior. La gente pregunta por el arquitecto.', { felicidad: 7, dinero: ['Una ventana inesperada', -260], atributos: { creatividad: 1 } }]],
  ]),
  // Aventura y azar
  elige('m-globo', 20, 75, 'Has ganado un paseo en globo en un sorteo de la radio.', [
    ['Subir', [3, 'El mundo entero en silencio. Has llorado un poco, por el viento.', { felicidad: 11 }], [1, 'Habéis aterrizado en el campo de un señor muy serio. Os ha invitado a comer.', { felicidad: 9 }]],
    ['Regalárselo a alguien', [1, 'Te ha mandado cuarenta fotos.', { felicidad: 5, reputacion: 1 }]],
    ['Cambiarlo por la batidora', [1, 'La batidora funciona. No vuela.', { felicidad: 1 }]],
  ]),
  elige('m-tren-equivocado', 17, 70, 'Te has subido al tren que no era. Próxima parada: dentro de dos horas.', [
    ['Bajarte y conocer el sitio', [1, 'Has comido el mejor guiso de tu vida en un pueblo de cuarenta casas.', { felicidad: 8 }], [1, 'El pueblo cerraba los lunes. Todo el pueblo.', { felicidad: 1 }]],
    ['Hablar con quien va al lado', [1, 'También iba en el tren equivocado. Habéis partido un bocadillo y os habéis reído dos horas.', { felicidad: 7, atributos: { carisma: 1 } }]],
    ['Buscar cómo volver', [1, 'Has llegado a las once de la noche, con una historia.', { felicidad: -1, energia: -5 }]],
  ]),
  elige('m-carta-equivocada', 18, 80, 'Ha llegado a tu buzón una carta de amor. No es para ti.', [
    ['Buscar a quien la escribió', [1, 'Llevaba tres meses esperando respuesta. La ha tenido.', { felicidad: 8, reputacion: 1 }]],
    ['Llevarla a su destino', [1, 'La ha abierto delante de ti y te ha dado un abrazo sin conocerte.', { felicidad: 7 }]],
    ['Leerla', [1, 'Era preciosa. Te has sentido fatal y la has entregado.', { felicidad: 2 }]],
  ]),
  elige('m-karaoke', 18, 70, 'Es noche de karaoke y alguien ha apuntado tu nombre sin preguntar.', [
    [{ texto: 'Cantar en serio', prueba: { de: 'musica', dificultad: 40 } }, [1, 'Han pedido otra. Hay un vídeo y esta vez te gusta.', { felicidad: 9, popularidad: 1 }], [1, 'Han cantado contigo para taparte. Con cariño.', { felicidad: 4 }]],
    ['Elegir la canción más tonta', [1, 'Todo el local de pie. No recuerdas haber sudado tanto.', { felicidad: 8, atributos: { carisma: 1 } }]],
    ['Irte al baño', [1, 'Han esperado. Han esperado mucho.', { felicidad: -1 }]],
  ]),
  // Vejez
  elige('m-nieto-tarea', 58, 88, '{persona} tiene que entrevistar a alguien mayor para el colegio, y te ha elegido.', [
    ['Contarle la verdad de tu juventud', [1, 'Ha sacado un diez y una visión distinta de ti.', { felicidad: 9, cercania: 9 }]],
    ['Adornarla un poco', [1, 'Según la redacción, conociste a un domador de leones.', { felicidad: 7, cercania: 7 }]],
    ['Enseñarle fotos', [1, 'Se ha llevado prestadas seis. Las cuida como un tesoro.', { felicidad: 8, cercania: 8 }]],
  ], { con: 'nieto' }),
  elige('m-conducir-mayor', 72, 92, 'En casa te piden que dejes de conducir.', [
    ['Dejarlo', [1, 'Has regalado las llaves con un lazo. El autobús tiene mejores vistas.', { felicidad: -2, reputacion: 1 }]],
    ['Hacerte una revisión y decidir', [2, 'Vista y reflejos en regla. Un año más, con papeles.', { felicidad: 5 }], [1, 'El médico ha sido claro. Mejor saberlo.', { felicidad: -3, salud: 1 }]],
    ['Ni hablar', [1, 'Una columna del garaje ha tenido la última palabra.', { felicidad: -5, salud: -2, dinero: ['Chapa y pintura', -450] }]],
  ], { si: 'conCoche' }),
  elige('m-amor-tarde', 66, 90, '{persona} te ha guardado el sitio de al lado todos los jueves de este año.', [
    ['Llevarle un café', [1, 'Ahora lo traéis una semana cada uno. Llegáis antes que nadie.', { felicidad: 9, cercania: 12, romance: 'empezar' }]],
    ['Preguntarle por qué', [1, '«Porque te ríes bajito», ha dicho.', { felicidad: 8, cercania: 10 }]],
    ['Sentarte en otro sitio', [1, 'El asiento se ha quedado vacío. Has vuelto al jueves siguiente.', { felicidad: 1 }]],
  ], { con: 'interes' }),
  elige('m-ultimo-viaje', 70, 90, 'Tus amigos de siempre proponen volver al sitio donde pasabais los veranos.', [
    ['Ir', [1, 'Todo era más pequeño, menos vosotros.', { felicidad: 11, dinero: ['Un viaje con los de siempre', -280] }]],
    ['Invitarlos a casa', [1, 'Habéis ido con las fotos. Llegasteis igual de lejos.', { felicidad: 8 }]],
    ['Recordarlo como era', [1, 'Has preferido guardarlo entero.', { felicidad: 1 }]],
  ]),
];
