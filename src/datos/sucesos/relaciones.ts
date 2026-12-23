import { elige, pasa, type FichaSuceso } from './fichas';

/** Sucesos con otras personas y sucesos marcados por la personalidad. */
export const RELACIONES: FichaSuceso[] = [
  // Familia
  pasa('hermano-secreto', 5, 16, '{persona} y tú tenéis un idioma secreto. Nadie más en casa lo entiende.', { con: 'hermano', cercania: 9, felicidad: 5 }),
  pasa('abuelo-cuento', 3, 14, 'Tu <abuelo|abuela> {persona} te ha contado cómo era todo cuando tenía tu edad. Has pedido otra historia.', { con: 'abuelo', cercania: 9, felicidad: 6, peso: 1.5 }),
  pasa('abuelo-receta', 8, 30, 'Tu <abuelo|abuela> {persona} te ha enseñado su receta secreta. Has jurado no contarla.', { con: 'abuelo', cercania: 8, felicidad: 5, habilidad: ['cocina', 9] }),
  pasa('nieto-juego', 45, 95, '{persona} ha venido a pasar el fin de semana. Has jugado en el suelo y levantarte ha sido otra historia.', { con: 'nieto', cercania: 10, felicidad: 9, repetirTras: 5, peso: 2 }),
  pasa('nieto-pregunta', 50, 100, '{persona} te ha preguntado cuál ha sido el mejor día de tu vida. Has tardado en responder.', { con: 'nieto', cercania: 7, felicidad: 7, importante: true }),
  pasa('hijo-dibujo', 20, 55, '{persona} te ha dibujado con una capa. Lo has puesto en la nevera.', { con: 'hijoPequeno', cercania: 8, felicidad: 8, repetirTras: 6, peso: 1.5 }),
  pasa('hijo-noche', 20, 55, '{persona} ha tenido fiebre y has pasado la noche en vela a su lado.', { con: 'hijoPequeno', cercania: 9, felicidad: -2, salud: -1, repetirTras: 6 }),
  pasa('hijo-llamada', 45, 95, '{persona} te ha llamado sin motivo, solo para hablar.', { con: 'hijoAdulto', cercania: 7, felicidad: 7, repetirTras: 6, peso: 1.5 }),
  elige('hermano-culpa', 6, 15, '{persona} ha roto una ventana y te mira suplicando que no digas nada.', [
    ['Guardar el secreto', [3, 'No has dicho nada. {persona} te debe una para toda la vida.', { cercania: 13, felicidad: 2 }], [1, 'Se ha sabido igualmente y habéis acabado con castigo doble.', { cercania: 7, felicidad: -4 }]],
    ['Contar la verdad', [1, 'Has contado la verdad. {persona} lleva días sin dirigirte la palabra.', { cercania: -14 }]],
    [{ texto: 'Decir que has sido tú', solo: 'generoso' }, [1, 'Has cargado con la culpa. {persona} no lo olvidará nunca.', { cercania: 24, felicidad: 2 }]],
    ['Pagar entre los dos el cristal', [1, 'Habéis vaciado las dos huchas. Nadie se ha enfadado mucho.', { cercania: 10, felicidad: 2 }]],
  ], { con: 'hermano' }),
  elige('hermano-ayuda', 22, 70, '{persona} pasa por un mal momento y no quiere que nadie se preocupe.', [
    ['Presentarte en su casa', [4, 'Has aparecido sin avisar con la cena hecha. Ha llorado y luego os habéis reído.', { cercania: 18, felicidad: 5 }], [1, 'Has aparecido sin avisar y le ha sentado fatal.', { cercania: -8, felicidad: -3 }]],
    ['Respetar su silencio', [1, 'Le has dejado espacio. No sabes si has hecho bien.', { cercania: -4, felicidad: -2 }]],
    ['Escribirle para que sepa que estás', [1, 'Ha tardado una semana en contestar: «Gracias. En serio».', { cercania: 6, felicidad: 1 }]],
    ['Contárselo al resto de la familia', [1, 'Habéis aparecido todos con comida. Se ha enfadado y se ha emocionado.', { cercania: 5, felicidad: 2 }], [1, 'Te ha dicho que era lo único que te había pedido que no hicieras.', { cercania: -9, felicidad: -4 }]],
  ], { con: 'hermano', repetirTras: 18 }),
  elige('hijo-mentira', 28, 60, 'Has pillado a {persona} en una mentira de las gordas.', [
    ['Hablarlo con calma', [3, 'Lo habéis hablado sin gritos. Te ha contado lo que pasaba de verdad.', { cercania: 10, felicidad: 3 }], [1, 'Has intentado hablarlo. Ha puesto los ojos en blanco y se ha encerrado en su cuarto.', { cercania: -4 }]],
    ['Castigar sin contemplaciones', [1, 'Castigo ejemplar. En casa se oye cada portazo.', { cercania: -9, felicidad: -3, atributos: { disciplina: 1 } }]],
    ['Hacerte [el loco|la loca]', [1, 'Has fingido no darte cuenta. {persona} sabe que lo sabes.', { cercania: -2, felicidad: -2 }]],
  ], { con: 'hijoPequeno', repetirTras: 9 }),
  elige('hijo-consejo', 45, 90, '{persona} te pide tu opinión sobre su pareja. No te gusta nada.', [
    ['Ser [sincero|sincera]', [1, 'Has sido claro. Al principio ha dolido; después te lo ha agradecido.', { cercania: 6 }], [1, 'Has dicho lo que pensabas. Lleva meses sin venir a comer.', { cercania: -18, felicidad: -7 }]],
    ['Decir que lo importante es su felicidad', [1, 'Has sonreído y has cambiado de tema.', { cercania: 3 }]],
    ['Hacerle preguntas para que lo piense', [2, 'No le has dicho lo que opinabas. No ha hecho falta.', { cercania: 6, felicidad: 2 }], [1, 'Te ha visto venir a la segunda pregunta.', { cercania: -3 }]],
  ], { con: 'hijoAdulto' }),
  elige('familia-cena', 16, 85, 'La cena familiar se calienta por una discusión absurda entre los de siempre.', [
    [{ texto: 'Poner paz', prueba: { de: 'carisma', dificultad: 52 } }, [1, 'Has contado una anécdota en el momento justo y todo el mundo ha acabado riendo.', { cercania: 8, felicidad: 6 }], [1, 'Has intentado poner paz y te han gritado los dos bandos.', { felicidad: -5 }]],
    ['Tomar partido por {persona}', [1, 'Has defendido a {persona}. Media mesa te mira mal.', { cercania: 14, felicidad: -2 }]],
    ['Irte a fregar los platos', [1, 'Los platos nunca habían quedado tan limpios.', { felicidad: 1 }]],
  ], { con: 'familiar', repetirTras: 14, peso: 1.5 }),

  pasa('favoritismo', 7, 17, 'En casa le han comprado a {persona} lo que tú llevas un año pidiendo. Nadie ha dicho nada, y tú tampoco.', { con: 'hermano', felicidad: -4, trato: { roce: 14 }, repetirTras: 8 }),
  elige('rivalidad-hermano', 8, 17, 'Os comparan otra vez a {persona} y a ti, delante de todos.', [
    ['Demostrar que puedes más', [1, 'Lo has demostrado. {persona} no te ha hablado en la cena.', { cercania: -5, trato: { roce: 10, respeto: 5 }, atributos: { disciplina: 1 } }], [1, 'No ha salido como esperabas, y encima delante de todos.', { felicidad: -4 }]],
    ['Defender a {persona}', [1, 'Has dicho que cada cual es como es. {persona} te ha guiñado un ojo.', { cercania: 11, trato: { confianza: 6 } }]],
    ['Decir que estás [harto|harta] de comparaciones', [1, 'Se ha hecho un silencio muy largo. Ha servido.', { felicidad: 2, trato: { respeto: 4 } }]],
  ], { con: 'hermano', repetirTras: 7 }),
  pasa('dos-casas', 6, 16, 'Llevas la mochila a medio deshacer: los lunes en una casa y los viernes en la otra.', { si: 'padresSeparados', felicidad: -2, repetirTras: 6 }),
  elige('padres-discuten', 8, 17, 'Tus padres vuelven a discutir por teléfono, y es por ti.', [
    ['Ponerte de parte de {persona}', [1, '{persona} te ha abrazado. Luego has pensado en quien estaba al otro lado del teléfono.', { cercania: 8, felicidad: -3 }]],
    ['Pedirles que lo dejen', [2, 'Se han callado los dos a la vez. Desde entonces lo hablan cuando no estás.', { felicidad: 2, trato: { respeto: 6 } }], [1, 'Has levantado la voz tú también. Ahora sois tres.', { felicidad: -4 }]],
    ['Subir la música', [1, 'Has subido la música. Es lo que se hace.', { felicidad: -1 }]],
  ], { si: 'padresSeparados', con: 'progenitor', repetirTras: 7 }),
  elige('hermanastro-cuarto', 6, 17, 'Te toca compartir cuarto con {persona}. No lo habéis elegido ninguno de los dos.', [
    ['Hacerle sitio', [1, 'Le has dejado la cama de arriba. Es más de lo que parece.', { cercania: 14, felicidad: 2 }]],
    ['Marcar una línea en el suelo', [1, 'Hay una cinta adhesiva en mitad del cuarto. La respetáis los dos.', { cercania: -4 }]],
    ['Pedir dormir en el salón', [1, 'Duermes en el sofá. Al mes te ha pedido que vuelvas: se aburría.', { cercania: 6, energia: -3 }]],
  ], { con: 'hermanastro', peso: 2 }),
  elige('decision-padres', 17, 32, '{persona} no está de acuerdo con la vida que has elegido, y hoy lo ha dicho.', [
    ['Explicarle por qué lo haces', [2, 'No lo entiende del todo, pero te ha escuchado hasta el final.', { cercania: 6, trato: { respeto: 8 } }], [1, 'Ha dicho «tú verás». Es lo que dice cuando no lo ve.', { cercania: -5, trato: { roce: 9 } }]],
    ['Decirle que es tu vida', [1, 'Os habéis dicho demasiado. Lleváis un mes sin hablar.', { cercania: -12, felicidad: -3, trato: { roce: 20, respeto: 4 } }]],
    ['Darle la razón y seguir igual', [1, 'Le has dado la razón. No has cambiado nada.', { trato: { confianza: -6 } }]],
  ], { con: 'progenitor', repetirTras: 9 }),
  elige('hermano-negocio', 26, 60, '{persona} te propone montar algo a medias. Lleva una libreta llena de números.', [
    ['Entrar con lo que tengas', [2, 'Os ha ido bien. Discutís por el nombre, pero no por el dinero.', { cercania: 12, felicidad: 5, dinero: ['Negocio con tu familia', 3500], trato: { confianza: 8 } }], [1, 'No ha salido. Habéis perdido dinero y ganas de veros en Navidad.', { cercania: -15, felicidad: -5, dinero: ['Negocio con tu familia', -3500], trato: { roce: 22 } }]],
    ['Ayudarle sin poner dinero', [1, 'Le has pasado los números a limpio tres noches seguidas.', { cercania: 8, energia: -4 }]],
    ['Decirle que mejor no mezclar', [1, 'Ha dicho que lo entiende. Ha cerrado la libreta.', { cercania: -4 }]],
  ], { con: 'hermano', si: 'conDinero', repetirTras: 25 }),
  elige('hermano-reencuentro', 28, 85, 'En una reunión familiar, {persona} se ha sentado a tu lado. Hacía años que no os decíais nada de verdad.', [
    ['Dar el primer paso', [3, 'Has dicho «lo siento» y ha contestado «yo más». Os habéis quedado los últimos.', { cercania: 26, felicidad: 9, trato: { roce: -40, confianza: 10 } }], [1, 'Lo has intentado. Ha mirado el plato.', { cercania: -2, felicidad: -3 }]],
    ['Hablar del tiempo', [1, 'Habéis hablado del tiempo veinte minutos. Por algo se empieza.', { cercania: 7, trato: { roce: -8 } }]],
    ['Cambiarte de sitio', [1, 'Te has ido a la otra punta. Lo ha visto todo el mundo.', { cercania: -8, trato: { roce: 10 } }]],
  ], { con: 'hermanoLejos', repetirTras: 8, peso: 3, importante: true }),
  pasa('cena-navidad', 5, 95, 'La comida de las fiestas se ha alargado hasta la cena. {persona} ha contado otra vez la misma historia y os habéis reído igual.', { con: 'familiar', cercania: 6, felicidad: 6, repetirTras: 9, peso: 1.3 }),
  elige('suegros-domingo', 22, 75, '{persona} se ha presentado en casa sin avisar, y con opiniones sobre cómo la tenéis.', [
    ['Poner otro plato', [2, 'Ha acabado fregando los platos y contándote la infancia de tu pareja.', { cercania: 10, felicidad: 2 }], [1, 'Ha pasado el dedo por la estantería. Dos veces.', { cercania: -3, felicidad: -2 }]],
    ['Decirle que otro día avise', [1, 'Ha avisado. Desde entonces avisa a tu pareja, no a ti.', { cercania: -9, trato: { respeto: 4 } }]],
    ['Hacer como que ibas a salir', [1, 'Has dado tres vueltas a la manzana. Al volver, seguía allí.', { cercania: -2, felicidad: -1 }]],
  ], { con: 'politica', repetirTras: 10 }),
  elige('hijo-estudia-fuera', 36, 70, '{persona} quiere irse a estudiar a otra ciudad. Ya ha mirado hasta los horarios del tren.', [
    ['Apoyarle y ayudarle con los gastos', [1, 'Le has ayudado a subir las cajas a un cuarto sin ascensor. Has llorado en el coche.', { cercania: 14, felicidad: -2, dinero: ['Estudios de tus hijos', -2800], trato: { confianza: 8 } }]],
    ['Decirle que busque algo cerca', [1, 'Se ha quedado. No te lo ha perdonado del todo.', { cercania: -10, trato: { roce: 14 } }]],
    ['Decirle que se lo pague trabajando', [2, 'Trabaja los fines de semana y te llama los lunes. Se le nota el orgullo.', { cercania: 3, trato: { respeto: 8 } }], [1, 'No ha llegado al primer alquiler y lo ha dejado.', { cercania: -8, felicidad: -2 }]],
  ], { con: 'hijoAdolescente', repetirTras: 3, importante: true, peso: 1.4 }),
  elige('hijo-puerta', 32, 65, '{persona} ha llegado a las cuatro de la mañana. Había dicho a las doce.', [
    ['Hablarlo por la mañana', [2, 'Lo habéis hablado con el desayuno. Ha pedido perdón mirando la tostada.', { cercania: 5, trato: { respeto: 6 } }], [1, 'Has preguntado y ha contestado con la puerta.', { cercania: -4, trato: { roce: 6 } }]],
    ['Quitarle las salidas un mes', [1, 'Un mes sin salir. Ha contado los días en voz alta.', { cercania: -7, trato: { roce: 10, respeto: 4 } }]],
    ['Alegrarte de que haya vuelto', [1, 'Le has dicho que estabas despiert[o|a] y nada más. No ha vuelto a pasar.', { cercania: 6 }]],
  ], { con: 'hijoAdolescente', repetirTras: 5 }),
  elige('hijo-elige', 45, 85, '{persona} ha dejado lo que estudió para dedicarse a otra cosa. Te lo cuenta cuando ya está hecho.', [
    ['Decirle que confías en su criterio', [1, 'Ha soltado el aire que llevaba guardando toda la comida.', { cercania: 12, trato: { confianza: 10 } }]],
    ['Decirle que se equivoca', [1, 'Ha dicho que puede ser, pero que se equivoca <él|ella>.', { cercania: -9, trato: { roce: 12 } }]],
    ['Preguntarle si es feliz', [1, 'Se lo ha pensado. «Creo que sí», ha dicho, y os ha bastado.', { cercania: 9, felicidad: 2, trato: { intimidad: 8 } }]],
  ], { con: 'hijoAdulto', repetirTras: 20 }),

  // Vivir en pareja
  elige('convivencia-tareas', 20, 80, 'La lavadora lleva dos días terminada. {persona} y tú la habéis visto. Los dos.', [
    ['Tenderla y no decir nada', [1, 'La has tendido. Lo has pensado muy fuerte.', { trato: { roce: 5 }, energia: -2 }]],
    ['Repartir las tareas en un papel', [2, 'Hay una lista en la nevera y, contra todo pronóstico, funciona.', { cercania: 6, trato: { roce: -12 } }], [1, 'La lista sigue en la nevera. La ropa, en la lavadora.', { trato: { roce: 4 } }]],
    ['Echárselo en cara', [1, 'Habéis acabado hablando de vuestras madres. Mal asunto.', { cercania: -8, felicidad: -4, trato: { roce: 14 } }]],
  ], { con: 'pareja', si: 'conviven', repetirTras: 8 }),
  elige('convivencia-callar', 24, 85, 'Hace semanas que {persona} y tú solo habláis de la compra y de horarios.', [
    ['Apagar la tele y preguntar', [3, 'Os habéis quedado hablando hasta que ha salido el sol. Había muchas cosas.', { cercania: 14, felicidad: 6, trato: { intimidad: 14, roce: -14 } }], [1, 'Ha dicho que no pasa nada. Pasa.', { cercania: -4, trato: { intimidad: -5 } }]],
    ['Esperar a que se pase', [1, 'No se ha pasado. Se ha hecho costumbre.', { cercania: -8, trato: { intimidad: -10 } }]],
    ['Proponer una noche fuera', [2, 'Una cena sin móviles. Al volver habéis dado un rodeo para no llegar todavía.', { cercania: 9, felicidad: 4, dinero: ['Salidas', -70] }], [1, 'Habéis cenado mirando a la mesa de al lado.', { cercania: -2, dinero: ['Salidas', -70] }]],
  ], { con: 'pareja', si: 'conviven', repetirTras: 9, peso: 1.3 }),
  elige('celos-tuyos', 18, 65, '{persona} habla mucho de alguien del trabajo. Mucho.', [
    ['Decirle que te sientes [inseguro|insegura]', [2, 'Te ha cogido la mano y te ha presentado a esa persona. Es encantadora, para colmo.', { cercania: 8, trato: { confianza: 8 } }], [1, 'Se lo ha tomado como una acusación.', { cercania: -6, trato: { roce: 9 } }]],
    ['Soltar una ironía', [1, 'La ironía ha caído en mitad de la mesa y nadie la ha recogido.', { cercania: -7, trato: { roce: 10, confianza: -4 } }]],
    ['Callártelo', [1, 'Te lo has callado. Por ahora.', { felicidad: -3, trato: { confianza: -4 } }]],
  ], { con: 'pareja', repetirTras: 9 }),
  elige('pareja-futuro', 24, 50, '{persona} quiere hablar del futuro: dónde vivir, hijos, qué esperáis cada uno.', [
    ['Hablarlo todo', [2, 'Queréis cosas parecidas. Da vértigo y alivio.', { cercania: 11, felicidad: 5, trato: { intimidad: 10 } }], [1, 'No queréis lo mismo. Al menos ahora lo sabéis.', { cercania: -9, felicidad: -5, trato: { confianza: 5 } }]],
    ['Decir que ya se verá', [1, '«Ya se verá», has dicho. No es la primera vez.', { cercania: -6, trato: { confianza: -5 } }]],
    ['Preguntarle primero qué quiere', [1, 'Has escuchado mucho y dicho poco. Te ha dado las gracias por lo primero.', { cercania: 5, trato: { intimidad: 6 } }]],
  ], { con: 'pareja', repetirTras: 12, importante: true }),

  // Amistad
  elige('amigo-plantado', 12, 80, 'Se te ha olvidado que habías quedado con {persona}. Tienes siete llamadas perdidas.', [
    ['Presentarte en su casa a pedir perdón', [3, 'Has llegado con helado. Ha tardado una cucharada en perdonarte.', { cercania: 5, trato: { roce: -6 } }], [1, 'No te ha abierto. Has dejado el helado en la puerta.', { cercania: -8, trato: { roce: 12 } }]],
    ['Escribirle una excusa', [1, 'Se la ha creído a medias, que es peor que no creérsela.', { cercania: -8, trato: { confianza: -10, roce: 8 } }]],
    ['Llamar y contar la verdad', [1, '«Se me ha olvidado», has dicho. Se ha reído, aunque no enseguida.', { cercania: -1, trato: { confianza: 4 } }]],
  ], { con: 'amigo', repetirTras: 9 }),
  elige('amigo-secreto-roto', 13, 75, 'Te enteras de que {persona} ha contado algo que le dijiste en confianza.', [
    ['Decírselo a la cara', [2, 'Ha pedido perdón sin excusas. Se agradece.', { cercania: -3, trato: { confianza: -8, respeto: 6 } }], [1, 'Lo ha negado. Eso ha sido lo peor.', { cercania: -16, felicidad: -5, trato: { roce: 25, confianza: -20 } }]],
    ['No volver a contarle nada', [1, 'Seguís quedando. Habláis de series.', { cercania: -7, trato: { intimidad: -18, confianza: -14 } }]],
    ['Dejarlo pasar', [1, 'Lo has dejado pasar. Es un buen amigo con la boca grande.', { trato: { confianza: -7 } }]],
  ], { con: 'amigo', repetirTras: 14 }),
  pasa('amigo-triunfa', 25, 65, 'A {persona} le va todo de cara últimamente. Te alegras, y también te escuece un poco.', { con: 'amigo', felicidad: -1, cercania: 3, trato: { respeto: 6 }, repetirTras: 15 }),
  pasa('amigo-risa', 10, 90, 'A {persona} y a ti os ha dado un ataque de risa en el peor momento posible.', { con: 'amigo', cercania: 8, felicidad: 7, repetirTras: 10, peso: 1.5, atrae: ['alegre'] }),
  pasa('amigo-aparece', 18, 95, 'Has tenido un mal día y {persona} ha aparecido en tu puerta sin que le dijeras nada.', { con: 'mejorAmigo', cercania: 9, felicidad: 9, importante: true, repetirTras: 25 }),
  elige('amigo-pillado', 10, 17, '{persona} te pide que mientas por <él|ella> ante sus padres.', [
    ['Mentir', [1, 'Has mentido sin pestañear. {persona} sabe que puede contar contigo.', { cercania: 12 }], [1, 'Te han pillado la mentira. Ahora hay dos castigados.', { cercania: 6, felicidad: -6 }]],
    ['Negarte', [1, 'Te has negado. {persona} ha dicho que lo entiende, pero no del todo.', { cercania: -9 }]],
    ['Convencerle de que diga la verdad', [2, 'Lo habéis contado juntos. Ha sido menos terrible de lo que parecía.', { cercania: 7, reputacion: 2 }], [1, 'Te ha dicho que para eso no necesitaba un amigo.', { cercania: -6 }]],
  ], { con: 'amigo' }),
  elige('amigo-favor', 24, 65, '{persona} necesita que <lo|la> acojas en casa «un par de semanas».', [
    ['Decir que sí', [2, 'Han sido dos meses. Pero qué dos meses.', { cercania: 18, felicidad: 7 }], [1, 'Han sido dos meses muy largos. Habéis acabado sin hablaros.', { cercania: -26, felicidad: -9 }]],
    ['Buscarle otra solución', [1, 'Le has ayudado a encontrar una habitación. Te lo ha agradecido.', { cercania: 3 }]],
    [{ texto: 'Decir que no y punto', solo: 'egoista' }, [1, 'Has dicho que no. Has dormido estupendamente.', { cercania: -16, felicidad: 3 }]],
    ['Ofrecerle una semana, ni un día más', [2, 'Ha cumplido el plazo y ha dejado la cocina reluciente.', { cercania: 8, felicidad: 2, energia: -4 }], [1, 'La semana ha tenido doce días. Lo habéis hablado y ya está.', { cercania: 1, energia: -6 }]],
  ], { con: 'amigo', repetirTras: 25 }),
  elige('amigo-distancia', 25, 80, 'Te das cuenta de que hace meses que no hablas con {persona}.', [
    ['Llamar ahora mismo', [1, 'Has llamado. Parecía que os hubierais visto ayer.', { cercania: 16, felicidad: 6 }]],
    ['Dejarlo para luego', [1, 'Has pensado en llamar luego. Luego no ha llegado.', { cercania: -9 }]],
    ['Mandarle una foto antigua', [1, 'Ha contestado con otra peor. Habéis quedado para el jueves.', { cercania: 9, felicidad: 4 }]],
  ], { con: 'amigo', repetirTras: 14, peso: 1.5 }),
  elige('amigo-critica', 14, 60, 'Oyes a unos conocidos burlarse de {persona} a sus espaldas.', [
    ['Defender a {persona}', [1, 'Has cortado las risas en seco. {persona} se ha enterado y te ha dado un abrazo.', { cercania: 15, felicidad: 4 }]],
    ['Callarte', [1, 'Te has callado. La vergüenza te ha durado más que a ellos la broma.', { felicidad: -5 }]],
    [{ texto: 'Reírte con ellos', solo: 'egoista' }, [1, 'Te has reído. {persona} lo ha sabido.', { cercania: -30 }]],
    ['Contárselo después a {persona}', [1, 'Ha preferido saberlo. Te ha dado las gracias con la voz muy baja.', { cercania: 7 }], [1, 'Se ha disgustado y, de paso, contigo.', { cercania: -5, felicidad: -2 }]],
  ], { con: 'amigo' }),
  elige('enemigo-cruce', 9, 85, 'Te has cruzado con {persona}. Lleváis tiempo sin poder ni veros.', [
    [{ texto: 'Tender la mano', prueba: { de: 'carisma', dificultad: 48 } }, [1, 'Habéis hablado por fin. No recordabais ni cómo empezó.', { cercania: 40, felicidad: 8 }], [1, 'Has tendido la mano y se ha quedado en el aire.', { felicidad: -5 }]],
    ['Pasar de largo', [1, 'Habéis fingido no veros. Los dos habéis fingido fatal.', { felicidad: -1 }]],
    [{ texto: 'Devolvérsela con creces', solo: 'rencoroso' }, [1, 'Te has vengado. Ha sabido mejor de lo que debería.', { cercania: -10, felicidad: 4 }]],
    ['Saludar con educación y seguir', [1, 'Dos palabras secas. Es más de lo que os habíais dicho en años.', { cercania: 4, felicidad: 1 }]],
  ], { con: 'enemigo', repetirTras: 8, peso: 2.5, importante: true }),

  // Amor
  elige('te-piden-salir', 14, 85, '{persona} lleva un rato dando rodeos. Al final lo suelta: ¿quieres salir con <él|ella>?', [
    ['Decir que sí', [1, 'Has dicho que sí. {persona} no se lo acaba de creer.', { romance: 'empezar', cercania: 22, felicidad: 14 }]],
    ['Decir que no con tacto', [2, 'Le has dicho que no. Se ha quedado chafad<o|a>, pero seguís bien.', { cercania: -7, felicidad: -2 }], [1, 'Le has dicho que no. Desde entonces te evita.', { cercania: -20, felicidad: -3 }]],
    ['Pedirle tiempo para pensarlo', [1, 'Te ha dicho que claro. Sigue todo igual de raro y de bonito.', { cercania: 3 }], [1, 'Se lo ha tomado como un no.', { cercania: -7, felicidad: -2 }]],
  ], { con: 'interes', repetirTras: 3, peso: 3, importante: true }),
  pasa('pareja-domingo', 18, 95, 'Domingo de lluvia, manta y ningún plan con {persona}. No cambiarías nada.', { con: 'pareja', cercania: 7, felicidad: 7, repetirTras: 12 }),
  pasa('pareja-canción', 16, 95, 'Ha sonado vuestra canción en mitad de la calle y {persona} te ha sacado a bailar.', { con: 'pareja', cercania: 9, felicidad: 8, repetirTras: 25 }),
  pasa('pareja-roces', 18, 90, 'Llevas semanas discutiendo con {persona} por los platos, que nunca son los platos.', { con: 'pareja', cercania: -11, felicidad: -6, repetirTras: 9, atrae: ['impulsivo', 'rencoroso'] }),
  elige('pareja-aniversario', 17, 90, 'Se te ha olvidado por completo el aniversario con {persona}. Quedan dos horas.', [
    [{ texto: 'Improvisar algo', prueba: { de: 'inteligencia', dificultad: 45 } }, [1, 'Has improvisado una cena con velas y ha jurado que era el mejor aniversario.', { cercania: 14, felicidad: 6 }], [1, 'Has aparecido con flores de gasolinera. Con el precio puesto.', { cercania: -8, felicidad: -4 }]],
    ['Confesar el olvido', [2, 'Lo has reconocido. {persona} también se había olvidado.', { cercania: 9, felicidad: 6 }], [1, 'Lo has reconocido. La cena ha sido muy silenciosa.', { cercania: -9, felicidad: -4 }]],
    ['Decir que la sorpresa es mañana', [1, 'Has pasado la noche organizando una sorpresa de verdad. Ha colado.', { cercania: 6, felicidad: 3, energia: -8 }], [1, '«¿Mañana?», ha dicho {persona}. Los dos sabíais la verdad.', { cercania: -7, felicidad: -3 }]],
  ], { con: 'pareja', repetirTras: 18 }),
  elige('pareja-boda', 24, 80, '{persona} se arrodilla en mitad del paseo. La gente se para a mirar.', [
    ['Decir que sí', [1, 'Has dicho que sí. Han aplaudido hasta los de la terraza.', { romance: 'casarse', cercania: 14, felicidad: 18 }]],
    ['Pedir tiempo', [1, '{persona} ha dicho que esperará. Le ha costado sonreír.', { cercania: -12, felicidad: -5 }]],
    ['Decir que no y terminar', [1, 'Le has dicho la verdad: no es lo que quieres. Habéis vuelto a casa por separado.', { romance: 'romper', cercania: -30, felicidad: -10 }]],
  ], { con: 'pareja', repetirTras: 8, importante: true, peso: 1.2 }),
  elige('ex-mensaje', 18, 80, 'Un mensaje de madrugada: «¿Sigues despiert[o|a]?». Es {persona}.', [
    ['Contestar', [1, 'Habéis hablado hasta el amanecer. Os habéis perdonado muchas cosas.', { cercania: 20, felicidad: 5 }], [1, 'Habéis hablado y han vuelto los reproches de siempre.', { cercania: -8, felicidad: -7 }]],
    ['Apagar el teléfono', [1, 'Has apagado el teléfono. Has tardado en dormirte.', { cercania: -5, felicidad: 1 }]],
    ['Contestar por la mañana', [1, 'Le has contestado con un café en la mano y las ideas claras. Os deseáis lo mejor.', { cercania: 3, felicidad: 2 }]],
  ], { con: 'ex', repetirTras: 12, peso: 1.5 }),

  // Personalidad
  pasa('timido-silencio', 8, 40, 'Has tenido la respuesta perfecta todo el rato. No la has dicho en voz alta.', { atrae: ['timido'], felicidad: -2, peso: 0.4 }),
  pasa('melancolia', 15, 90, 'Una canción vieja te ha tenido la tarde entera mirando por la ventana.', { atrae: ['melancolico'], felicidad: -1, repetirTras: 20, peso: 0.5 }),
  pasa('curioso-desmontar', 7, 14, 'Has desmontado la radio de casa para ver cómo funcionaba. Han sobrado tres piezas.', { atrae: ['curioso'], atributos: { inteligencia: 2 }, habilidad: ['manualidades', 7], felicidad: 4, peso: 0.6 }),
  elige('examen-valor', 9, 16, 'Tienes que hablar delante de mucha gente y te tiemblan las piernas.', [
    [{ texto: 'Lanzarte', prueba: { de: 'carisma', dificultad: 45 } }, [1, 'Te has lanzado y te han escuchado en silencio. Te sientes capaz de todo.', { atributos: { carisma: 4 }, felicidad: 8 }], [1, 'Se te ha quedado la mente en blanco. Has sobrevivido, que ya es algo.', { atributos: { carisma: 1 }, felicidad: -5 }]],
    ['Inventarte un dolor de tripa', [1, 'Te has librado. El dolor de tripa ha llegado después, de verdad.', { atributos: { carisma: -1 }, felicidad: -2 }]],
    [{ texto: 'Improvisar un chiste', solo: 'alegre' }, [1, 'Has empezado con un chiste y ya eran tuyos.', { atributos: { carisma: 4 }, felicidad: 9 }]],
    ['Llevarlo escrito y leerlo', [1, 'Has leído sin levantar la vista, pero hasta el final. Los folios temblaban menos en la última página.', { felicidad: 3, atributos: { carisma: 0.6 } }]],
  ], { importante: true }),
  elige('constancia', 14, 60, 'Te has propuesto cambiar de hábitos de una vez por todas.', [
    [{ texto: 'Hacer un plan y cumplirlo', prueba: { de: 'disciplina', dificultad: 52 } }, [1, 'Has cumplido el plan. Nadie apostaba por ti y tú tampoco.', { atributos: { disciplina: 4 }, salud: 4, felicidad: 7 }], [1, 'El plan ha durado hasta el jueves.', { felicidad: -4 }]],
    ['Empezar el lunes', [1, 'Han pasado muchos lunes.', { atributos: { disciplina: -1 } }]],
    ['Cambiar una sola cosa', [3, 'Has empezado por algo pequeño. Un año después, sigue ahí.', { atributos: { disciplina: 2 }, felicidad: 3 }], [1, 'Era pequeña y, aun así, se te ha escapado.', { felicidad: -1 }]],
  ], { repetirTras: 16 }),
  elige('dinero-suelo', 8, 80, 'Encuentras una cartera en el suelo. Dentro hay una foto de familia y varios billetes.', [
    ['Devolverla', [1, 'Has localizado a su dueña. Lo que más le importaba era la foto.', { felicidad: 7 }]],
    ['Quedarte los billetes', [1, 'Te has quedado los billetes. La foto te mira desde el cajón.', { felicidad: -5 }]],
    [{ texto: 'Quedártela sin remordimientos', solo: 'egoista' }, [1, 'Quien la encuentra se la queda. Son tus normas.', { felicidad: 3 }]],
    ['Dejarla en la comisaría', [1, 'Te han hecho rellenar un papel. A la semana te han llamado: ya tenía dueño.', { felicidad: 3, reputacion: 1 }]],
  ]),
  elige('incendio', 18, 60, 'Sale humo del portal de al lado y se oyen gritos en el primero.', [
    ['Llamar a los bomberos', [1, 'Has llamado enseguida. Han llegado a tiempo.', { felicidad: 4, reputacion: 4 }]],
    ['Avisar puerta por puerta', [1, 'Has llamado a todos los timbres. Ha salido la escalera entera en pijama, sana y salva.', { felicidad: 7, reputacion: 10 }]],
    [{ texto: 'Entrar sin pensarlo', solo: 'valiente' }, [3, 'Has sacado a un anciano en brazos. El barrio entero te saluda por tu nombre.', { salud: -5, felicidad: 15, atributos: { carisma: 3 }, reputacion: 25, deja: 'heroe' }], [1, 'Has entrado y el humo te ha tumbado. Os han sacado a los dos.', { salud: -20, felicidad: -3, reputacion: 12, deja: 'cicatriz' }]],
    ['Guiar desde la calle a quien está dentro', [2, 'Le has ido diciendo por dónde salir. Ha salido.', { felicidad: 9, reputacion: 12 }], [1, 'Los bomberos han llegado a tiempo. Tus indicaciones les han servido.', { felicidad: 5, reputacion: 6 }]],
  ], { categoria: 'extraordinario', importante: true }),
  elige('dibujo-concurso', 9, 70, 'El barrio busca a alguien que pinte el mural de la plaza.', [
    [{ texto: 'Presentar un boceto', prueba: { de: 'dibujo', dificultad: 38 } }, [1, 'Han elegido tu boceto. Pasas por la plaza más de lo necesario.', { felicidad: 13, habilidad: ['dibujo', 5] }], [1, 'Han elegido otro. El jurado ha dicho que el tuyo «tenía personalidad».', { felicidad: -3, habilidad: ['dibujo', 2] }]],
    ['Ir a verlo cuando esté terminado', [1, 'Ha quedado un mural precioso.', { felicidad: 2 }]],
    ['Ofrecerte a ayudar a quien gane', [1, 'Has pintado el cielo entero. Es casi todo el mural, si lo piensas.', { habilidad: ['dibujo', 2], felicidad: 4, reputacion: 2 }]],
  ], { repetirTras: 20 }),
  elige('relato-concurso', 12, 85, 'Un concurso de relatos cierra el plazo esta noche.', [
    [{ texto: 'Enviar el tuyo', prueba: { de: 'escritura', dificultad: 40 } }, [1, 'Tu relato ha ganado. Lo han leído en voz alta y no sabías dónde meterte.', { felicidad: 13, habilidad: ['escritura', 5] }], [1, 'No ha ganado, pero alguien del jurado te ha escrito una nota de ánimo.', { felicidad: 1, habilidad: ['escritura', 3] }]],
    ['Dejarlo pasar', [1, 'El plazo ha pasado. Siempre hay otro.', {}]],
    ['Pedirle a alguien que lo lea antes', [1, 'Te ha señalado un fallo enorme en el final. Lo has enviado con diez minutos de margen, y mejor.', { habilidad: ['escritura', 3], felicidad: 4 }]],
  ], { repetirTras: 15 }),
];
