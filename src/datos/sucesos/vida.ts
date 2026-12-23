import { elige, pasa, type FichaSuceso } from './fichas';

export const VIDA: FichaSuceso[] = [
  // Primeros años
  pasa('primeros-pasos', 1, 1, 'Has dado tus primeros pasos, directo a los brazos de {madre}.', { felicidad: 4, importante: true, familiar: 'madre', peso: 3 }),
  pasa('primera-palabra', 1, 2, 'Tu primera palabra ha sido «agua». {padre} insiste en que has dicho «papá».', { felicidad: 3, importante: true, familiar: 'padre', peso: 3 }),
  pasa('peluche', 2, 5, 'Te has encariñado con un conejo de peluche y no sales de casa sin él.', { felicidad: 4 }),
  pasa('primer-mar', 2, 6, 'Has visto el mar por primera vez. Has intentado llevártelo a casa en un cubo.', { felicidad: 6, importante: true }),
  pasa('pared', 2, 5, 'Has pintado un mural en la pared del salón con el pintalabios de {madre}.', { felicidad: 3, familiar: 'madre' }),
  elige('verdura', 2, 6, '{madre} te ha puesto un plato de brócoli delante.', [
    ['Comértelo', [3, 'Te has comido el brócoli. No estaba tan malo.', { salud: 3 }], [1, 'Te has comido el brócoli y te ha gustado. {madre} no se lo cree.', { salud: 3, felicidad: 3 }]],
    ['Escondérselo bajo la servilleta', [1, 'Has escondido el brócoli y nadie se ha dado cuenta.', { felicidad: 3 }], [1, '{madre} ha encontrado el brócoli escondido. Te has quedado sin dibujos.', { felicidad: -4 }]],
    ['Negociar: tres trozos y postre', [2, 'Trato hecho. Has comido tres trozos, contados en voz alta.', { salud: 1, felicidad: 2 }], [1, '{madre} no negocia. Te los has comido todos.', { salud: 3, felicidad: -2 }]],
  ], { familiar: 'madre' }),
  elige('tobogan', 3, 6, 'En el parque hay un tobogán enorme. Los mayores se tiran sin miedo.', [
    ['Tirarte', [3, 'Te has tirado por el tobogán grande. Has repetido once veces.', { felicidad: 7 }], [1, 'Has bajado de lado y te has abierto una ceja. Tres puntos.', { salud: -6, felicidad: -2 }]],
    ['Dejarlo para otro día', [1, 'Has preferido los columpios. El tobogán seguirá ahí.', { felicidad: 1 }]],
    ['Pedir que se tire alguien contigo', [1, 'Habéis bajado en fila, chillando. Mucho mejor así.', { felicidad: 5 }]],
  ]),

  // Infancia
  pasa('diente', 6, 7, 'Se te ha caído el primer diente. El Ratoncito Pérez ha cumplido.', { felicidad: 5, importante: true, paises: ['es'], peso: 2 }),
  pasa('mejor-amigo', 6, 10, 'Has conocido a {persona}, que se ríe de las mismas tonterías que tú. Ya sois inseparables.', { conoce: 74, felicidad: 7, importante: true, peso: 3 }),
  pasa('gafas', 6, 14, 'No veías bien de lejos y te han puesto gafas. Los árboles tienen hojas separadas, quién lo diría.', { felicidad: 1 }),
  pasa('cumple-lluvia', 6, 11, 'Llovió el día de tu cumpleaños y la fiesta acabó en el salón de casa. Fue la mejor de todas.', { felicidad: 6 }),
  pasa('libro', 7, 13, 'Has leído un libro entero en dos días, a escondidas y con linterna.', { felicidad: 5, atributos: { inteligencia: 2 }, atrae: ['curioso', 'timido'] }),
  pasa('nadar', 5, 10, '{padre} te ha enseñado a nadar. Has tragado media piscina, pero ya flotas.', { salud: 2, felicidad: 5, familiar: 'padre', importante: true }),
  elige('bici', 5, 9, '{padre} quiere quitarle los ruedines a tu bicicleta.', [
    ['Que los quite ya', [2, 'Has aprendido a montar en bici sin ruedines en una sola tarde.', { felicidad: 8, salud: 1 }], [1, 'Te has caído varias veces, pero has acabado montando en bici.', { felicidad: 5, salud: -3 }]],
    ['Esperar un poco más', [1, 'Has seguido con los ruedines un verano más, sin prisa.', { felicidad: 1 }]],
    ['Quitar solo uno', [1, 'Con un solo ruedín has ido en círculos toda la tarde. Al menos ha sido divertido.', { felicidad: 4, habilidad: ['deporte', 1] }]],
  ], { familiar: 'padre', importante: true, peso: 2 }),
  elige('perro-abandonado', 7, 14, 'Un perro sin collar te ha seguido hasta casa desde el parque.', [
    ['Suplicar para quedártelo', [2, 'Tras una semana de súplicas, el perro se queda. Duerme a los pies de tu cama.', { felicidad: 8, mascota: 'perro' }], [1, 'En casa han dicho que no, pero una vecina lo ha adoptado y puedes visitarlo.', { felicidad: 2 }]],
    ['Llevarlo a la protectora', [1, 'Lo has llevado a la protectora. Encontró familia en pocos días.', { felicidad: 4 }]],
    ['Buscar a su dueño', [2, 'Has llenado el barrio de carteles y ha aparecido. Lloraba más que el perro.', { felicidad: 6, reputacion: 3 }], [1, 'Nadie ha llamado. Una vecina se lo ha quedado y te deja pasearlo.', { felicidad: 4 }]],
  ], { si: 'sinPerro', importante: true, peso: 1.5 }),
  elige('jarron', 6, 11, 'Has roto el jarrón favorito de {madre} jugando al balón en el pasillo.', [
    ['Confesar', [3, 'Has confesado. {madre} se ha enfadado, pero ha valorado que dijeras la verdad.', { felicidad: 1 }], [1, 'Has confesado y te has quedado una semana sin balón.', { felicidad: -3 }]],
    ['Echarle la culpa al viento', [1, 'Ha colado. Aún te sientes un poco culpable.', { felicidad: -2 }], [2, 'Las ventanas estaban cerradas. Doble castigo.', { felicidad: -6 }]],
    ['Pegarlo antes de que vuelva', [1, 'Ha quedado tan bien que nadie se ha dado cuenta.', { habilidad: ['manualidades', 3], felicidad: 2 }], [1, 'Se le ha caído un trozo en mitad de la cena.', { felicidad: -3 }]],
  ], { familiar: 'madre' }),
  elige('abuson', 8, 13, 'Un grupo se burla cada día de un niño más pequeño.', [
    ['Plantarles cara', [2, 'Les has plantado cara y han parado. El niño te saluda desde entonces con una sonrisa enorme.', { felicidad: 7 }], [1, 'Les has plantado cara y te has llevado un empujón, pero no has sido el único en decir basta.', { salud: -3, felicidad: 4 }]],
    ['Avisar a un adulto', [1, 'Has avisado a un adulto y las burlas se han acabado.', { felicidad: 4 }]],
    ['No meterte', [1, 'Has mirado hacia otro lado. Le has dado vueltas durante semanas.', { felicidad: -5 }]],
  ]),

  // Adolescencia
  pasa('granos', 13, 17, 'Te ha salido un grano en la frente justo el día de la foto de grupo.', { felicidad: -3 }),
  pasa('estiron', 12, 16, 'Has pegado un estirón. Ningún pantalón te llega ya a los tobillos.', { salud: 1, felicidad: 2 }),
  pasa('concierto', 14, 24, 'Has ido a tu primer concierto. Te has quedado sin voz tres días.', { felicidad: 8, importante: true }),
  pasa('pelea-amigo', 13, 18, 'Has discutido con {persona} y lleváis semanas sin hablaros.', { con: 'amigo', cercania: -26, felicidad: -8 }),
  pasa('mirada', 13, 17, 'Hay alguien que te gusta. Has ensayado un saludo durante días y al final has dicho «igualmente».', { felicidad: 3 }),
  pasa('noche-estrellas', 13, 25, 'Has pasado una noche de verano mirando las estrellas con tus amigos, hablando de todo y de nada.', { felicidad: 7 }),
  elige('tabaco', 14, 18, 'En una fiesta te ofrecen un cigarrillo. Todos miran.', [
    ['Probarlo', [1, 'Lo has probado. Una cosa ha llevado a la otra y ahora fumas.', { salud: -3, adiccion: ['tabaco', 30] }], [1, 'Lo has probado, has tosido cinco minutos seguidos y no piensas repetir.', { salud: -1 }]],
    ['Pasar', [1, 'Has dicho que no. A los dos minutos nadie se acordaba.', { felicidad: 2 }]],
    ['Decir que te sienta mal', [1, 'Nadie ha insistido. A los cinco minutos hablabais de otra cosa.', { felicidad: 1 }]],
    ['Decirles lo que piensas del tabaco', [1, 'Uno ha apagado el suyo. Los demás se han reído un rato.', { atributos: { disciplina: 1 }, reputacion: 1 }]],
  ], { si: 'noFuma', peso: 2 }),
  elige('guitarra', 11, 18, 'Has encontrado en el trastero una guitarra vieja a la que le falta una cuerda.', [
    ['Aprender a tocarla', [3, 'Meses de dedos doloridos después, ya suenas a canción. La guitarra se queda contigo.', { felicidad: 7, habilidad: ['musica', 12], deja: 'guitarra' }], [1, 'Lo has dejado a las tres semanas. Los vecinos lo agradecen.', { felicidad: -1 }]],
    ['Dejarla donde estaba', [1, 'Has cerrado el trastero. La guitarra sigue esperando.', {}]],
    ['Arreglarla y venderla', [1, 'Le has puesto la cuerda y la has vendido. Suena bien, tener dinero.', { dinero: ['Venta de una guitarra', 60], felicidad: 2 }]],
  ], { impide: 'guitarra', importante: true }),
  elige('fiesta-hora', 15, 17, 'La fiesta está en su mejor momento, pero tenías que estar en casa hace diez minutos.', [
    ['Volver corriendo', [1, 'Has llegado tarde por poco. {madre} te esperaba despierta, pero no ha dicho nada.', { felicidad: 1 }]],
    ['Quedarte', [1, 'Has vivido una noche memorable y un mes de castigo.', { felicidad: 2 }], [1, 'Has vuelto al amanecer. {madre} no había dormido y le has visto llorar.', { felicidad: -7 }]],
    ['Llamar y pedir una hora más', [1, 'Ha dicho que sí, con un suspiro larguísimo.', { felicidad: 7 }], [1, 'Ha dicho que no y que ya estabas tardando.', { felicidad: -3 }]],
  ], { familiar: 'madre' }),
  elige('salto-rocas', 14, 22, 'Tus amigos saltan al agua desde unas rocas muy altas.', [
    ['Saltar', [4, 'Has saltado. El grito se ha oído en toda la cala.', { felicidad: 9 }], [1, 'Has caído mal y te has lesionado la espalda.', { salud: -16, felicidad: -8 }]],
    ['Bañarte desde la orilla', [1, 'Has entrado andando, como las personas sensatas. El agua estaba igual de buena.', { felicidad: 2 }]],
    ['Buscar una roca más baja', [1, 'Has saltado desde la mitad. Has tragado media bahía, y a repetir.', { felicidad: 5 }]],
  ]),

  // Juventud
  pasa('mayoria', 18, 18, 'Has cumplido 18 años. Oficialmente eres [un adulto|una adulta]; en la práctica, ya veremos.', { felicidad: 6, importante: true, peso: 12 }),
  pasa('madrugada', 18, 30, 'Una charla que iba a durar un café ha terminado a las cinco de la mañana.', { felicidad: 5, repetirTras: 8 }),
  pasa('muela', 18, 30, 'Te han quitado las muelas del juicio. Has vivido de helado una semana.', { salud: -2, felicidad: -2 }),
  pasa('receta', 19, 40, 'Has conseguido que te salga la tortilla de {madre}. Casi igual.', { felicidad: 5, habilidad: ['cocina', 8], familiar: 'madre' }),
  pasa('mal-ano', 20, 60, 'Ha sido una racha gris, de esas en que cuesta levantarse sin saber muy bien por qué.', { felicidad: -10, repetirTras: 15 }),
  elige('deporte', 18, 50, 'Te cansas al subir dos pisos. Un cartel anuncia un grupo para salir a correr por {ciudad}.', [
    ['Apuntarte', [3, 'Los primeros días han sido una tortura. Ahora no perdonas una salida.', { salud: 3, felicidad: 5, habito: ['ejercicio', 2] }], [1, 'Has aguantado dos semanas y te has lesionado una rodilla.', { salud: -5, felicidad: -3 }]],
    ['Coger el ascensor', [1, 'Has cogido el ascensor. Hoy, mañana y todos los días.', { felicidad: 1, habito: ['ejercicio', 0] }]],
    ['Ir por tu cuenta, a tu ritmo', [2, 'Has empezado andando deprisa. Al mes ya corrías un poco.', { salud: 2, felicidad: 2, habito: ['ejercicio', 1] }], [1, 'Has ido dos días. Las zapatillas están nuevas.', { felicidad: -1 }]],
  ], { repetirTras: 18, peso: 1.5 }),
  elige('adoptar-perro', 22, 65, 'En una protectora hay un perro mayor que nadie quiere adoptar.', [
    ['Llevártelo a casa', [1, 'Has vuelto a casa con el perro. Ha elegido tu sofá en menos de un minuto.', { felicidad: 8, mascota: 'perro' }]],
    ['Hacer un donativo', [1, 'Has hecho un donativo y le has rascado las orejas un buen rato.', { felicidad: 3 }]],
    ['Ofrecerte a pasearlo los domingos', [1, 'Cada domingo te espera en la puerta. Eres su día favorito.', { felicidad: 6, reputacion: 2 }]],
  ], { si: 'sinPerro', repetirTras: 20 }),
  elige('ruido-vecino', 20, 80, 'Tu vecino pone música a todo volumen de madrugada, por tercera noche seguida.', [
    ['Hablar con él', [3, 'Se ha disculpado y ha bajado el volumen. Resulta que es buena gente.', { felicidad: 4 }], [1, 'Te ha cerrado la puerta en la cara.', { felicidad: -4 }]],
    ['Dar golpes en la pared', [1, 'Has dado golpes. Él ha subido el volumen.', { felicidad: -5 }], [1, 'Has dado golpes y, sorprendentemente, ha funcionado.', { felicidad: 2 }]],
    ['Comprar tapones', [1, 'Has dormido del tirón con tapones.', { salud: 1 }]],
  ], { repetirTras: 25 }),
  elige('dejar-fumar', 22, 70, 'El médico escucha tus pulmones y frunce el ceño. Deberías dejar el tabaco.', [
    ['Dejarlo hoy mismo', [1, 'Lo has dejado. Han sido los tres meses más largos de tu vida.', { salud: 5, felicidad: -2, supera: 'tabaco' }], [1, 'Has aguantado cinco semanas y has recaído.', { felicidad: -5 }]],
    ['Seguir fumando', [1, 'Has salido de la consulta y has encendido un cigarrillo.', { salud: -3 }]],
    ['Prometer que fumarás menos', [1, 'Has pasado de veinte a doce. El médico ha torcido el gesto.', { salud: 1 }], [2, 'Has vuelto a la cajetilla entera en una semana.', { felicidad: -2 }]],
  ], { si: 'fuma', repetirTras: 5, importante: true, peso: 3 }),

  // Madurez
  pasa('canas', 30, 48, 'Te has encontrado la primera cana. La has arrancado y han vuelto dos.', { felicidad: -2 }),
  pasa('foto-antigua', 30, 90, 'Has encontrado una foto de cuando tenías seis años. Has reconocido la risa.', { felicidad: 5 }),
  pasa('atardecer', 30, 100, 'Una tarde cualquiera, el cielo de {ciudad} se ha puesto naranja y te has quedado mirándolo hasta el final.', { felicidad: 5, repetirTras: 25 }),
  pasa('padre-consejo', 25, 55, '{padre} te ha contado algo de su juventud que no sabías. Le has visto de otra manera.', { felicidad: 6, familiar: 'padre', importante: true }),
  pasa('madre-visita', 30, 60, 'Has pasado una semana entera con {madre}, sin prisa. Hacía años que no ocurría.', { felicidad: 7, familiar: 'madre' }),
  pasa('concierto-casa', 25, 75, 'Has tocado la guitarra ante tus amigos. Alguien ha pedido otra, y no era por compromiso.', { necesita: 'guitarra', felicidad: 8, repetirTras: 20 }),
  pasa('carrera', 25, 60, 'Has terminado tu primera carrera de diez kilómetros. Has esprintado los últimos cien metros.', { si: 'activo', felicidad: 9, salud: 2, importante: true }),
  elige('huerto', 40, 78, 'El barrio reparte parcelas para un huerto urbano. Queda una libre.', [
    ['Quedártela', [3, 'Tus tomates no ganan concursos, pero saben a tomate.', { felicidad: 7, deja: 'huerto' }], [1, 'Una plaga ha arrasado con todo y has devuelto la parcela.', { felicidad: -2 }]],
    ['Dejarla para otro', [1, 'Has dejado la parcela a una vecina. A veces te trae calabacines.', { felicidad: 2 }]],
    ['Compartirla con los vecinos', [1, 'Entre todos sale más barato y se riega siempre. Las discusiones, por el perejil.', { felicidad: 5, salud: 1, reputacion: 2 }]],
  ], { impide: 'huerto' }),
  elige('ayuda-calle', 25, 85, 'Una persona se ha desplomado en la calle y la gente forma un corro sin hacer nada.', [
    ['Atenderla', [3, 'Has llamado a emergencias y no te has separado de ella. Semanas después te ha buscado para darte las gracias.', { felicidad: 10 }], [1, 'Has hecho todo lo posible, pero no ha sobrevivido. Tardas en quitártelo de la cabeza.', { felicidad: -9 }]],
    ['Llamar y seguir tu camino', [1, 'Has llamado a emergencias. Han llegado en pocos minutos.', { felicidad: 2 }]],
    ['Pedir ayuda a gritos y organizar a la gente', [2, 'Uno ha llamado, otra ha traído una manta. La ambulancia ha llegado a tiempo.', { felicidad: 5, reputacion: 4 }], [1, 'Todos hablaban a la vez, pero alguien sabía primeros auxilios.', { felicidad: 2 }]],
  ], { importante: true }),
  elige('comida-rapida', 30, 65, 'Últimamente cenas cualquier cosa de pie frente a la nevera.', [
    ['Volver a cocinar', [1, 'Has vuelto a cocinar. Comes mejor y hasta lo disfrutas.', { felicidad: 3, habito: ['comida', 2] }]],
    ['Seguir así', [1, 'La nevera y tú seguís teniendo cenas íntimas.', { habito: ['comida', 0] }]],
    ['Cocinar los domingos para toda la semana', [2, 'Tu congelador parece una biblioteca. Funciona.', { habito: ['comida', 1], habilidad: ['cocina', 2], felicidad: 2 }], [1, 'El miércoles ya no quedaba nada.', { felicidad: -1 }]],
  ], { repetirTras: 18 }),
  elige('cometa', 28, 75, 'Una niña llora porque su cometa se ha quedado enganchada en un árbol.', [
    ['Trepar a por ella', [3, 'Has bajado la cometa entre aplausos. Hacía décadas que no trepabas.', { felicidad: 8 }], [1, 'Has rescatado la cometa y te has torcido un tobillo al bajar.', { salud: -5, felicidad: 4 }]],
    ['Buscar un palo largo', [1, 'Con un palo y mucha paciencia, la cometa ha vuelto a volar.', { felicidad: 5 }]],
    ['Comprarle otra', [1, 'La nueva vuela mejor. La vieja sigue saludando desde el árbol.', { dinero: ['Regalos', -12], felicidad: 3 }]],
  ]),

  // Vejez
  pasa('banco', 66, 100, 'Tienes un banco favorito al sol y ya conoces a todos los que pasan.', { felicidad: 5 }),
  pasa('cataratas', 65, 88, 'Te han operado de cataratas. Los colores han vuelto.', { salud: 2, felicidad: 6 }),
  pasa('amigos-faltan', 70, 100, 'Has ido al entierro de un amigo. Cada vez sois menos.', { felicidad: -9, repetirTras: 7 }),
  pasa('siesta', 68, 100, 'Has perfeccionado el arte de la siesta. Veinte minutos exactos, sin despertador.', { felicidad: 4 }),
  pasa('historias', 68, 100, 'Unos chavales te han preguntado cómo era la vida antes. Se han quedado a escucharte toda la tarde.', { felicidad: 8, repetirTras: 12 }),
  pasa('memoria', 74, 100, 'Has entrado en la cocina sin saber a qué ibas. Te pasa más de lo que admites.', { felicidad: -4 }),
  pasa('cumple-90', 90, 90, 'Has cumplido 90 años. Has soplado las velas a la primera.', { felicidad: 9, importante: true, peso: 15 }),
  pasa('cumple-100', 100, 100, 'Has cumplido 100 años. El alcalde de {ciudad} ha venido a hacerse una foto contigo.', { felicidad: 12, importante: true, peso: 30 }),
  elige('viaje-tarde', 65, 85, 'Llevas toda la vida diciendo que algún día verías una aurora boreal.', [
    ['Ir este invierno', [4, 'El cielo se ha puesto verde y has llorado sin darte cuenta.', { felicidad: 16 }], [1, 'Se ha nublado cada noche. Aun así, ha sido un gran viaje.', { felicidad: 6, salud: -2 }]],
    ['Verla en un documental', [1, 'Has visto el documental dos veces. Es muy bueno.', { felicidad: 1 }]],
    ['Proponérselo a toda la familia', [2, 'Habéis ido seis. La aurora ha durado once minutos y nadie ha dicho nada.', { dinero: ['Viaje', -1600], felicidad: 13 }], [1, 'Nadie podía. Lo habéis dejado para el año que viene, otra vez.', { felicidad: -3 }]],
  ], { importante: true }),
  elige('baston', 74, 96, 'El médico insiste en que uses bastón.', [
    ['Usarlo', [1, 'Has elegido un bastón con empuñadura de madera. Te da cierto aire.', { salud: 4, felicidad: 1 }]],
    ['Negarte', [1, 'Has prescindido del bastón y, de momento, sigues en pie.', { felicidad: 2 }], [1, 'Te has negado y has acabado en el suelo.', { salud: -10, felicidad: -5 }]],
    ['Comprar uno con estilo', [1, 'Llevas un bastón con empuñadura de pato. Ahora te paran por la calle.', { dinero: ['Bastón', -70], salud: 1, felicidad: 4 }]],
  ]),
  elige('memorias', 68, 98, 'Tienes un cuaderno en blanco y muchas cosas que contar.', [
    ['Escribir tus memorias', [1, 'Has llenado tres cuadernos. Ordenar tu vida te ha sentado bien.', { felicidad: 11 }]],
    ['Guardarte los recuerdos', [1, 'Hay cosas que prefieres que se queden contigo.', { felicidad: 1 }]],
    ['Grabarlos en voz alta', [1, 'Has grabado veinte horas. A veces te ríes tanto que no se entiende nada.', { felicidad: 6 }]],
  ], { importante: true }),
  elige('baile', 64, 95, 'En la plaza suena tu canción y una mano se extiende hacia ti.', [
    ['Bailar', [5, 'Has bailado hasta que se han apagado las luces de la plaza.', { felicidad: 10, salud: 1 }], [1, 'Has bailado y al día siguiente no podías ni atarte los zapatos. Ha merecido la pena.', { felicidad: 8, salud: -3 }]],
    ['Mirar desde el banco', [1, 'Has llevado el ritmo con el pie desde el banco.', { felicidad: 2 }]],
    ['Pedir otra canción', [1, 'Han puesto una lenta. Eso sí que lo has bailado.', { felicidad: 7 }], [1, 'El músico no se la sabía, pero la ha inventado.', { felicidad: 5 }]],
  ], { repetirTras: 12 }),
];
