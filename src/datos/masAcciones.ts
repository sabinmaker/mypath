import type { FichaAccion } from './acciones';

/** Más cosas que hacer con la gente: salir, tener un detalle, contarse la vida o fastidiar. */
export const MAS_ACCIONES: FichaAccion[] = [
  // Hablar
  {
    id: 'recuerdos', nombre: 'Recordar viejos tiempos', clase: 'charla', edad: [16, 14], cercania: [40, 100], base: 0.86, ayuda: ['leal', 'melancolico'],
    bien: { cercania: 7, felicidad: 4, trato: { intimidad: 5 }, textos: ['Has recordado viejos tiempos con {persona}. Cada uno los cuenta distinto y los dos tenéis razón.', 'Has sacado las fotos antiguas con {persona}. Los peinados no se comentan.'] },
    regular: ['Has recordado viejos tiempos con {persona}. Siempre salen las mismas tres historias.'],
    mal: { cercania: -3, felicidad: -2, trato: { roce: 4 }, textos: ['Has recordado viejos tiempos con {persona} y ha salido justo lo que nadie quería recordar.'] },
  },
  {
    id: 'cotilleo', nombre: 'Contarle un cotilleo', clase: 'charla', edad: [9, 9], base: 0.66, atributo: 'carisma', ayuda: ['extrovertido', 'curioso'], molesta: ['leal', 'responsable'],
    bien: { cercania: 6, felicidad: 3, textos: ['Le has contado un cotilleo a {persona}. Ha pedido una silla y todos los detalles.'] },
    regular: ['Le has contado un cotilleo a {persona}. Ya lo sabía, y con más detalle que tú.'],
    mal: { cercania: -5, felicidad: -1, trato: { confianza: -6 }, textos: ['Le has contado un cotilleo a {persona} y ahora se pregunta qué contarás por ahí de su vida.'] },
  },
  {
    id: 'debatir', nombre: 'Debatir sobre algo', clase: 'charla', edad: [12, 12], base: 0.58, atributo: 'inteligencia', ayuda: ['curioso', 'tranquilo'], molesta: ['impulsivo', 'rencoroso'],
    bien: { cercania: 5, felicidad: 2, trato: { respeto: 7 }, aprende: { inteligencia: 0.5 }, textos: ['Has debatido con {persona} hasta las tantas. Ninguno ha cambiado de idea, pero os habéis escuchado.'] },
    regular: ['Has debatido con {persona}. Habéis acabado hablando de otra cosa.'],
    mal: { cercania: -6, felicidad: -2, trato: { roce: 7 }, textos: ['Has debatido con {persona} y el debate ha dejado de serlo a los cinco minutos.'] },
  },
  {
    id: 'promesa', nombre: 'Hacerle una promesa', clase: 'charla', edad: [6, 5], cercania: [35, 100], base: 0.68, atributo: 'disciplina', ayuda: ['leal', 'responsable'], molesta: ['desconfiado'],
    bien: { cercania: 7, felicidad: 2, trato: { confianza: 9, respeto: 3 }, textos: ['Le has hecho una promesa a {persona}, y la has cumplido.'] },
    regular: ['Le has hecho una promesa a {persona}. La has cumplido a medias, que también es cumplir.'],
    mal: { cercania: -7, felicidad: -3, trato: { confianza: -10 }, textos: ['Le has hecho una promesa a {persona} y se te ha olvidado. A <él|ella>, no.'] },
  },
  {
    id: 'llamada', nombre: 'Hacer una videollamada', clase: 'charla', edad: [8, 6], base: 0.84, ayuda: ['sociable'],
    bien: { cercania: 6, felicidad: 2, trato: { roce: -2 }, textos: ['Has hecho una videollamada con {persona}. Media hora para saludaros y otra media para despediros.'] },
    regular: ['Has hecho una videollamada con {persona}. Se ha pasado el rato enseñándote el techo.'],
    mal: { cercania: -1, textos: ['Has hecho una videollamada con {persona}. «¿Me oyes?» ha sido toda la conversación.'] },
  },
  // Hacer algo juntos
  {
    id: 'cocinar', nombre: 'Cocinar juntos', clase: 'juntos', edad: [7, 6], base: 0.76, atributo: 'creatividad', ayuda: ['paciente', 'creativo'], presencial: true, cria: 'escucha',
    bien: { cercania: 8, felicidad: 4, trato: { intimidad: 3 }, textos: ['Has cocinado con {persona}. La receta decía cuatro raciones y no ha sobrado nada.'] },
    regular: ['Has cocinado con {persona}. Se podía comer.'],
    mal: { cercania: -2, felicidad: -1, textos: ['Has cocinado con {persona}. Ha venido hasta el vecino a preguntar por el humo.'] },
  },
  {
    id: 'partida', nombre: 'Jugar a videojuegos', clase: 'juntos', edad: [7, 7], base: 0.78, ayuda: ['alegre', 'competitivo'],
    bien: { cercania: 7, felicidad: 4, textos: ['Has jugado con {persona} «la última» unas once veces.'] },
    regular: ['Has jugado a videojuegos con {persona}. Uno de los dos no ha soltado el mando bueno.'],
    mal: { cercania: -4, felicidad: -1, textos: ['Has jugado con {persona} y ha dicho que el mando no funcionaba. Ha perdido nueve veces.'] },
  },
  {
    id: 'pelicula', nombre: 'Ver una película en casa', clase: 'juntos', edad: [4, 3], base: 0.86, ayuda: ['tranquilo'], presencial: true,
    bien: { cercania: 6, felicidad: 3, textos: ['Has visto una película con {persona} y una manta para los dos.'] },
    regular: ['Has visto una película con {persona}. Habéis tardado más en elegirla que en verla.'],
    mal: { cercania: -1, textos: ['Has visto una película con {persona}, que te ha contado el final a la mitad.'] },
  },
  {
    id: 'ejercicio', nombre: 'Hacer deporte juntos', clase: 'juntos', edad: [8, 8], base: 0.74, atributo: 'disciplina', ayuda: ['trabajador', 'competitivo'], molesta: ['perezoso'], presencial: true,
    bien: { cercania: 8, felicidad: 4, aprende: { disciplina: 0.5 }, textos: ['Has hecho deporte con {persona}. Habéis quedado otra vez, y esta vez va en serio.'] },
    regular: ['Has hecho deporte con {persona}. El descanso ha durado más que el partido.'],
    mal: { cercania: -2, felicidad: -1, textos: ['Has hecho deporte con {persona}. Al día siguiente ninguno de los dos podía bajar escaleras.'] },
  },
  {
    id: 'ensenar', nombre: 'Enseñarle algo que sabes', clase: 'juntos', edad: [10, 5], base: 0.7, atributo: 'inteligencia', ayuda: ['paciente', 'generoso'], molesta: ['impulsivo'], cria: 'apoyo', ensena: { inteligencia: 0.6 },
    bien: { cercania: 7, felicidad: 3, trato: { respeto: 6 }, textos: ['Le has enseñado a {persona} algo que se te da bien. Ya lo hace casi mejor que tú.'] },
    regular: ['Le has enseñado algo a {persona}. Ha dicho que lo practicará en casa.'],
    mal: { cercania: -3, trato: { roce: 3 }, textos: ['Has querido enseñarle algo a {persona} y habéis perdido la paciencia a la vez.'] },
  },
  {
    id: 'aprender', nombre: 'Pedirle que te enseñe algo', clase: 'juntos', edad: [6, 12], base: 0.78, ayuda: ['curioso', 'paciente'], molesta: ['egoista'],
    bien: { cercania: 7, felicidad: 3, trato: { respeto: 5 }, aprende: { inteligencia: 0.5, creatividad: 0.4 }, textos: ['{persona} te ha enseñado algo que se le da de maravilla. Se le notaba el orgullo.'] },
    regular: ['Le has pedido a {persona} que te enseñe algo. Lo hace tan deprisa que no te has enterado.'],
    mal: { cercania: -2, textos: ['Le has pedido a {persona} que te enseñe algo y ha acabado haciéndolo todo <él|ella>.'] },
  },
  // Salir por ahí
  {
    id: 'tomaralgo', nombre: 'Tomar algo', clase: 'salir', edad: [13, 13], base: 0.82, atributo: 'carisma', ayuda: ['sociable', 'extrovertido'], presencial: true, coste: 9,
    bien: { cercania: 7, felicidad: 3, textos: ['Has quedado con {persona} para tomar algo rápido. Habéis vuelto de noche.'] },
    regular: ['Has tomado algo con {persona}. Os habéis puesto al día en un cuarto de hora.'],
    mal: { cercania: -2, textos: ['Has quedado con {persona} para tomar algo y ha llegado cuarenta minutos tarde.'] },
  },
  {
    id: 'vuelta', nombre: 'Dar una vuelta', clase: 'salir', edad: [5, 4], con: ['familia', 'amistad'], base: 0.86, ayuda: ['tranquilo'], presencial: true,
    bien: { cercania: 6, felicidad: 3, trato: { roce: -3 }, textos: ['Has dado una vuelta con {persona}. Caminando se dicen cosas que sentados no salen.'] },
    regular: ['Has dado una vuelta con {persona}. Hacía viento.'],
    mal: { cercania: -1, textos: ['Has salido a dar una vuelta con {persona} y habéis vuelto empapados.'] },
  },
  {
    id: 'cinejuntos', nombre: 'Ir al cine juntos', clase: 'salir', edad: [6, 5], con: ['familia', 'amistad'], base: 0.84, presencial: true, coste: 22,
    bien: { cercania: 7, felicidad: 4, textos: ['Has ido al cine con {persona}. Habéis comentado la película hasta la puerta de casa.'] },
    regular: ['Has ido al cine con {persona}. Las palomitas, lo mejor.'],
    mal: { cercania: -1, textos: ['Has ido al cine con {persona}, que se ha dormido antes de los títulos.'] },
  },
  {
    id: 'comerfuera', nombre: 'Invitarle a comer', clase: 'salir', edad: [16, 4], con: ['familia', 'amistad'], base: 0.84, ayuda: ['generoso'], presencial: true, coste: 45,
    bien: { cercania: 9, felicidad: 4, trato: { respeto: 3 }, textos: ['Has invitado a comer a {persona}. Habéis pedido un postre y dos cucharas.'] },
    regular: ['Has invitado a comer a {persona}. Ha dicho que la próxima la paga <él|ella>.'],
    mal: { cercania: -2, felicidad: -1, textos: ['Has invitado a comer a {persona} y han tardado hora y media en traer el primero.'] },
  },
  {
    id: 'compras', nombre: 'Ir de compras', clase: 'salir', edad: [13, 10], base: 0.74, ayuda: ['alegre', 'sociable'], molesta: ['perezoso'], presencial: true, coste: 40,
    bien: { cercania: 7, felicidad: 4, textos: ['Has ido de compras con {persona}. Te ha salvado de una chaqueta terrible.'] },
    regular: ['Has ido de compras con {persona}. Habéis vuelto con calcetines.'],
    mal: { cercania: -3, textos: ['Has ido de compras con {persona} y ha querido volver a la primera tienda. A las cuatro horas.'] },
  },
  {
    id: 'concierto', nombre: 'Ir a un concierto', clase: 'salir', edad: [14, 12], base: 0.84, ayuda: ['alegre', 'extrovertido'], molesta: ['tranquilo'], presencial: true, coste: 55,
    bien: { cercania: 10, felicidad: 6, textos: ['Has ido a un concierto con {persona}. Os habéis quedado sin voz en la misma canción.'] },
    regular: ['Has ido a un concierto con {persona}. Delante teníais a una persona altísima.'],
    mal: { cercania: -2, felicidad: -1, textos: ['Has ido a un concierto con {persona} y os habéis perdido el uno al otro en la primera canción.'] },
  },
  {
    id: 'excursion', nombre: 'Ir de excursión', clase: 'salir', edad: [8, 5], base: 0.8, ayuda: ['curioso', 'valiente'], molesta: ['perezoso'], presencial: true, coste: 25,
    bien: { cercania: 10, felicidad: 6, trato: { intimidad: 3 }, textos: ['Has ido de excursión con {persona}. El bocadillo sabía a gloria allí arriba.'] },
    regular: ['Has ido de excursión con {persona}. El mapa lo llevabais al revés.'],
    mal: { cercania: -3, felicidad: -2, textos: ['Has ido de excursión con {persona} y habéis discutido en cada cruce.'] },
  },
  // Tener un detalle
  {
    id: 'abrazo', nombre: 'Darle un abrazo', clase: 'detalle', edad: [2, 0], cercania: [35, 100], base: 0.9, ayuda: ['alegre', 'generoso'], molesta: ['timido'], presencial: true, cria: 'apoyo',
    bien: { cercania: 8, felicidad: 4, trato: { intimidad: 3, roce: -5 }, textos: ['Le has dado un abrazo a {persona}, de los largos.', 'Has abrazado a {persona} sin motivo. Resulta que hacía falta.'] },
    regular: ['Le has dado un abrazo a {persona}. Te ha dado dos palmaditas en la espalda.'],
    mal: { cercania: -3, textos: ['Has ido a abrazar a {persona} y te ha dado la mano. Ha sido un lío.'] },
  },
  {
    id: 'carta', nombre: 'Escribirle una carta', clase: 'detalle', edad: [8, 7], cercania: [30, 100], base: 0.84, atributo: 'creatividad', ayuda: ['creativo', 'timido'],
    bien: { cercania: 9, felicidad: 3, trato: { intimidad: 7 }, textos: ['Le has escrito una carta a {persona}, a mano. La guarda en el cajón de las cosas importantes.'] },
    regular: ['Le has escrito una carta a {persona}. Te ha contestado con un mensaje y un corazón.'],
    mal: { cercania: 0, felicidad: -1, textos: ['Le has escrito una carta a {persona}. No ha entendido tu letra.'] },
  },
  {
    id: 'foto', nombre: 'Haceros una foto', clase: 'detalle', edad: [6, 0], base: 0.9, ayuda: ['alegre'], presencial: true,
    bien: { cercania: 7, felicidad: 3, textos: ['Te has hecho una foto con {persona}. Salís con los ojos abiertos los dos, que ya es suerte.'] },
    regular: ['Te has hecho una foto con {persona}. Habéis repetido siete veces y sale mejor la primera.'],
    mal: { cercania: -2, textos: ['Te has hecho una foto con {persona} y ha pedido que la borres.'] },
  },
  {
    id: 'sorpresa', nombre: 'Prepararle una sorpresa', clase: 'detalle', edad: [12, 4], cercania: [40, 100], base: 0.76, atributo: 'carisma', ayuda: ['generoso', 'creativo'], molesta: ['timido'], presencial: true, coste: 60,
    bien: { cercania: 12, felicidad: 6, trato: { confianza: 4 }, textos: ['Le has preparado una sorpresa a {persona}. No se lo esperaba, o ha fingido de maravilla.'] },
    regular: ['Le has preparado una sorpresa a {persona}. Lo sabía desde el martes.'],
    mal: { cercania: -3, felicidad: -2, textos: ['Le has preparado una sorpresa a {persona}, que odia las sorpresas.'] },
  },
  // Con tu pareja
  {
    id: 'bailar', nombre: 'Bailar en el salón', clase: 'juntos', edad: [16, 16], con: ['pareja'], base: 0.84, ayuda: ['alegre'], presencial: true,
    bien: { cercania: 8, felicidad: 5, trato: { intimidad: 4 }, textos: ['Has bailado con {persona} en medio del salón, sin público y sin ritmo.'] },
    regular: ['Has bailado con {persona}. Os habéis pisado por turnos.'],
    mal: { cercania: -1, textos: ['Has sacado a bailar a {persona} justo cuando empezaba su programa.'] },
  },
  {
    id: 'desayuno', nombre: 'Llevarle el desayuno', clase: 'detalle', edad: [18, 18], con: ['pareja'], base: 0.88, ayuda: ['generoso'], presencial: true,
    bien: { cercania: 7, felicidad: 3, trato: { roce: -5 }, textos: ['Le has llevado el desayuno a {persona}. Hasta el café estaba en su punto.'] },
    regular: ['Le has llevado el desayuno a {persona}. Aún quedan migas.'],
    mal: { cercania: -1, textos: ['Le has llevado el desayuno a {persona} y ha acabado encima de la colcha.'] },
  },
  // Con tus hijos
  {
    id: 'cuento', nombre: 'Leerle un cuento', clase: 'hijos', hijos: true, edad: [16, 1], suyaMaxima: 9, base: 0.92, ayuda: ['paciente', 'creativo'], presencial: true, cria: 'escucha', ensena: { creatividad: 0.6, inteligencia: 0.4 },
    bien: { cercania: 8, felicidad: 4, textos: ['Le has leído un cuento a {persona} con todas las voces. Ha pedido otro. Y otro.'] },
    regular: ['Le has leído un cuento a {persona}. Te has dormido tú primero.'],
    mal: { cercania: -1, textos: ['Le has leído un cuento a {persona} y te has saltado una página. Se ha dado cuenta.'] },
  },
  {
    id: 'parque', nombre: 'Llevarle al parque', clase: 'hijos', hijos: true, edad: [16, 1], suyaMaxima: 11, base: 0.9, ayuda: ['alegre'], presencial: true, cria: 'libertad', ensena: { carisma: 0.6 },
    bien: { cercania: 7, felicidad: 4, textos: ['Has llevado a {persona} al parque. «Cinco minutos más» han sido cuarenta.'] },
    regular: ['Has llevado a {persona} al parque. Habéis vuelto con medio arenero en los zapatos.'],
    mal: { cercania: -2, felicidad: -1, textos: ['Has llevado a {persona} al parque y no quería irse. Lo ha oído todo el barrio.'] },
  },
  {
    id: 'paga', nombre: 'Darle una paga', clase: 'hijos', hijos: true, edad: [18, 6], suyaMaxima: 17, base: 0.84, coste: 120, cria: 'libertad', ensena: { disciplina: 0.5 },
    bien: { cercania: 5, felicidad: 1, trato: { confianza: 4 }, textos: ['Le has dado una paga a {persona} y ha ahorrado la mitad sin que se lo pidas.'] },
    regular: ['Le has dado una paga a {persona}. Ha durado una tarde.'],
    mal: { cercania: -2, trato: { roce: 4 }, textos: ['Le has dado una paga a {persona}, que ya tiene preparada la lista de lo que cobran los demás.'] },
  },
  {
    id: 'mayores', nombre: 'Hablar de hacerse mayor', clase: 'hijos', hijos: true, edad: [28, 11], suyaMaxima: 19, base: 0.64, atributo: 'carisma', ayuda: ['paciente', 'tranquilo'], molesta: ['timido'], cria: 'escucha', ensena: { carisma: 0.5 },
    bien: { cercania: 7, felicidad: 2, trato: { confianza: 8 }, textos: ['Has hablado con {persona} de hacerse mayor. Ha hecho más preguntas de las que esperabas.'] },
    regular: ['Has hablado con {persona} de hacerse mayor. Los dos mirabais al suelo.'],
    mal: { cercania: -3, textos: ['Has querido hablar con {persona} de hacerse mayor y se ha puesto los auriculares.'] },
  },
  // Malas maneras
  {
    id: 'insultar', nombre: 'Insultarle', clase: 'roce', edad: [4, 3], base: 0.2, duele: -9, ayuda: ['tranquilo'], molesta: ['rencoroso', 'impulsivo', 'melancolico'], cria: 'disputas',
    bien: { cercania: -5, felicidad: 1, trato: { roce: 8, respeto: -5 }, textos: ['Has insultado a {persona}. Te ha mirado, ha respirado hondo y ha seguido a lo suyo.', 'Has insultado a {persona}. Ha dicho que ya se te pasará.'] },
    regular: ['Has insultado a {persona}. Te lo ha devuelto, y habéis acabado los dos sin hablaros.', 'Has insultado a {persona}. Se ha ido de la habitación sin contestar.'],
    mal: { cercania: -17, felicidad: -4, trato: { roce: 22, respeto: -12, confianza: -8 }, textos: ['Has insultado a {persona} donde más duele. Tardará mucho en olvidarlo.', 'Has insultado a {persona} delante de todo el mundo. Se ha hecho un silencio larguísimo.'] },
  },
  {
    id: 'burlarse', nombre: 'Burlarte', clase: 'roce', edad: [6, 5], base: 0.28, atributo: 'carisma', ayuda: ['egoista', 'impulsivo'], molesta: ['timido', 'rencoroso'], cria: 'disputas',
    bien: { cercania: -1, felicidad: 3, trato: { respeto: -2 }, textos: ['Te has burlado de {persona} y ha contestado mejor que tú. Habéis acabado riéndoos.'] },
    regular: ['Te has burlado de {persona}. Ha hecho como que no lo oía.'],
    mal: { cercania: -13, felicidad: -2, trato: { roce: 15, respeto: -8, confianza: -6 }, textos: ['Te has burlado de {persona} delante de la gente. Se ha ido sin decir nada.'] },
  },
  {
    id: 'ignorar', nombre: 'Dejar de contestarle', clase: 'roce', edad: [9, 9], base: 0.25, ayuda: ['egoista'], molesta: ['rencoroso', 'melancolico'], cria: 'ausencia',
    bien: { cercania: -3, felicidad: 2, textos: ['Has dejado de contestar a {persona} unas semanas. Ha entendido que necesitabas aire.'] },
    regular: ['No le contestas a {persona}. Ha tardado en darse cuenta.'],
    mal: { cercania: -12, felicidad: -2, trato: { roce: 10, confianza: -8 }, textos: ['Has dejado de contestar a {persona}. Ve que lo lees, y duele más.'] },
  },
  {
    id: 'mentir', nombre: 'Contarle una mentira', clase: 'roce', edad: [5, 5], base: 0.45, atributo: 'carisma', ayuda: ['egoista'], molesta: ['desconfiado'],
    bien: { cercania: 1, felicidad: 2, textos: ['Le has contado una mentira a {persona} y ha colado. Ahora hay que acordarse de ella.'] },
    regular: ['Le has contado una mentira a {persona}. Ha levantado una ceja y no ha dicho nada.'],
    mal: { cercania: -10, felicidad: -3, trato: { confianza: -15, roce: 6 }, textos: ['Le has contado una mentira a {persona} y te ha pillado antes de que acabaras la frase.'] },
  },
];
