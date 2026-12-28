import { elige, pasa, type FichaSuceso } from './fichas';

/** De uno a seis años: muchos y muy repartidos, para que cada infancia empiece distinta. */
export const PRIMEROS: FichaSuceso[] = [
  pasa('p-gateo', 1, 1, 'Has descubierto que, gateando, llegas a sitios donde nadie quiere que llegues.', { felicidad: 3 }),
  pasa('p-llaves', 1, 2, 'Has escondido las llaves de casa. Han aparecido tres días después, dentro de una bota.', { felicidad: 3 }),
  pasa('p-dientes', 1, 2, 'Te están saliendo los dientes. Has mordido una mesa, un mando y a tu abuela.', { felicidad: -2 }),
  pasa('p-pelo', 1, 3, 'Primer corte de pelo. Has llorado como si te cortaran una pierna.', { felicidad: -2 }),
  pasa('p-siesta', 1, 3, 'Has decidido que ya no duermes la siesta. El resto de la casa no lo ha votado.', { felicidad: 2 }),
  pasa('p-gato', 1, 4, 'Un gato del barrio se ha dejado acariciar por ti. Has ido a buscarlo todas las tardes.', { felicidad: 4 }),
  pasa('p-fiebre', 1, 4, 'Tres noches de fiebre. {madre} no se ha movido de tu lado.', { salud: -2, familiar: 'madre' }),
  pasa('p-porque', 3, 4, 'Has empezado a preguntar «¿por qué?». Van por la respuesta número cuatrocientos.', { atributos: { inteligencia: 1 }, felicidad: 2 }),
  pasa('p-ropa', 2, 4, 'Te has vestido sin ayuda por primera vez. El jersey iba en las piernas.', { felicidad: 4, atributos: { disciplina: 0.5 } }),
  pasa('p-nieve', 2, 6, 'Has visto granizar y has salido a recoger las bolas en una taza, muy en serio.', { felicidad: 5 }),
  pasa('p-imaginario', 3, 6, 'Tienes un amigo invisible. Se llama Tomate y hay que ponerle plato.', { felicidad: 5, atributos: { creatividad: 1 } }),
  pasa('p-susto', 2, 5, 'Te has perdido en un pasillo del mercado durante dos minutos. Te han parecido dos años.', { felicidad: -4 }),
  pasa('p-baile', 2, 5, 'Has bailado en mitad de una boda y te han hecho corro. Has pedido otra canción.', { felicidad: 6, atributos: { carisma: 1 } }),
  pasa('p-caracol', 2, 6, 'Has tenido un caracol en una caja durante una semana. Se escapó. Despacio, pero se escapó.', { felicidad: 2 }),
  pasa('p-canto', 2, 5, 'Te has inventado una canción de una sola palabra y la has cantado todo el verano.', { felicidad: 4, atributos: { creatividad: 1 } }),
  pasa('p-abuela-pan', 3, 7, '{persona} te ha dejado amasar pan. El tuyo tenía forma de piedra y se lo ha comido entero.', { con: 'abuelo', cercania: 9, felicidad: 6 }),
  pasa('p-hombros', 2, 5, '{padre} te ha llevado a hombros para ver un desfile. Lo recuerdas todo desde muy arriba.', { felicidad: 6, familiar: 'padre' }),
  pasa('p-cuento', 2, 5, '{madre} te lee el mismo cuento cada noche. Si se salta una línea, la corriges.', { felicidad: 4, familiar: 'madre', atributos: { inteligencia: 0.5 } }),
  pasa('p-tormenta-casa', 2, 6, 'Se ha ido la luz una noche entera. Habéis cenado con velas y has pedido que se vaya más veces.', { felicidad: 5 }),
  elige('p-charco', 2, 5, 'Hay un charco enorme delante de ti y llevas zapatos nuevos.', [
    ['Saltar dentro', [3, 'Has saltado hasta vaciarlo. Los zapatos no volvieron a ser nuevos.', { felicidad: 7 }], [1, 'Era más hondo de lo que parecía. Resfriado de una semana.', { felicidad: 3, salud: -3 }]],
    ['Rodearlo', [1, 'Has pasado por el borde. Te has girado a mirarlo tres veces.', { felicidad: -1, atributos: { disciplina: 0.5 } }]],
    ['Tirar una piedra', [1, 'Has salpicado a un señor. Se ha reído, por suerte.', { felicidad: 4 }]],
  ]),
  elige('p-juguete', 2, 5, 'Otro niño quiere el camión con el que estás jugando y tira de él.', [
    ['Tirar más fuerte', [1, 'Has ganado el camión, sin una rueda.', { felicidad: 1 }], [1, 'Os habéis quedado los dos sentados en el suelo, llorando.', { felicidad: -4 }]],
    ['Dejárselo', [1, 'Se lo has dejado y al rato ha vuelto a pedirte que jugaras con él.', { felicidad: 4, caracter: ['generoso', 0.6] }]],
    ['Proponer que uno conduce y otro carga', [1, 'Habéis movido media arena del parque. Obra terminada.', { felicidad: 6, atributos: { carisma: 1 } }]],
  ]),
  elige('p-supositorio', 2, 6, 'Toca vacuna. La enfermera esconde algo detrás de la espalda.', [
    ['Poner el brazo', [1, 'No ha sido para tanto. Te han dado una pegatina y la has llevado un mes.', { salud: 1, felicidad: 2 }]],
    ['Llorar muy alto', [1, 'Te han oído en la sala de espera. Dos niños se han ido.', { felicidad: -3, salud: 1 }]],
    ['Salir corriendo', [1, 'Has llegado hasta el ascensor. No alcanzabas el botón.', { felicidad: 1, salud: 1 }]],
  ]),
  elige('p-galletas', 3, 6, 'La caja de galletas está en el estante más alto. No hay nadie mirando.', [
    ['Trepar por los cajones', [2, 'Has llegado. Sabían mejor desde arriba.', { felicidad: 6 }], [1, 'Se ha caído el cajón, la caja y tú, por ese orden.', { salud: -4, felicidad: -2 }]],
    ['Pedir una', [1, 'Te han dado dos por pedirlo bien. Apuntas el dato.', { felicidad: 4 }]],
    ['Mandar a otra persona', [1, 'Tu cómplice se ha comido la mitad por el camino.', { felicidad: 2, atributos: { carisma: 0.5 } }]],
  ]),
  elige('p-disfraz', 3, 6, 'Hay fiesta de disfraces y todo el mundo opina sobre el tuyo.', [
    ['Ir de dragón', [1, 'Has escupido fuego de papel toda la tarde. No has querido quitártelo para dormir.', { felicidad: 7 }]],
    ['Ir de nube', [1, 'Nadie lo ha adivinado. Tú sabías perfectamente lo que eras.', { felicidad: 5, atributos: { creatividad: 1 } }]],
    ['No disfrazarte', [1, 'Has dicho que ibas de ti. Han tenido que aceptarlo.', { felicidad: 2 }]],
  ]),
  elige('p-monstruo', 3, 6, 'Hay algo debajo de la cama. Has oído un ruido.', [
    ['Mirar', [1, 'Era un calcetín y una canica. Has dormido como un tronco.', { felicidad: 5, atributos: { disciplina: 0.5 } }]],
    ['Correr a la cama de tus padres', [1, 'Has dormido en medio, en horizontal.', { felicidad: 4 }]],
    ['Hablarle', [1, 'Le has explicado las normas de la habitación. Desde entonces, silencio.', { felicidad: 5, atributos: { creatividad: 1 } }]],
  ]),
  elige('p-bichos', 3, 6, 'Has encontrado una fila de hormigas que cruza todo el patio.', [
    ['Seguirla hasta el final', [1, 'Terminaba en una magdalena de hace un mes. Has vuelto con noticias.', { felicidad: 5, atributos: { inteligencia: 1 } }]],
    ['Dejarles comida', [1, 'Al día siguiente había el triple. En la cocina.', { felicidad: 4 }]],
    ['Llamar a alguien para que las vea', [1, 'Os habéis pasado la tarde tumbados boca abajo.', { felicidad: 5, atributos: { carisma: 0.5 } }]],
  ]),
  elige('p-dormir-fuera', 4, 7, 'Primera noche fuera de casa. Es la hora de apagar la luz.', [
    ['Aguantar', [2, 'Has aguantado. Por la mañana había tortitas y ya no querías irte.', { felicidad: 6, atributos: { disciplina: 1 } }], [1, 'A las dos han tenido que venir a buscarte en pijama.', { felicidad: -2 }]],
    ['Pedir que dejen la puerta abierta', [1, 'Con una raya de luz se duerme muy bien.', { felicidad: 4 }]],
    ['Pedir volver a casa', [1, 'Has vuelto envuelt[o|a] en una manta. Nadie te ha dicho nada.', { felicidad: 1 }]],
  ]),
  elige('p-tijeras', 3, 6, 'Has encontrado unas tijeras y te sobra pelo.', [
    ['Cortarte el flequillo', [1, 'Queda exactamente un centímetro. Las fotos de ese año son famosas en tu familia.', { felicidad: 3 }]],
    ['Cortárselo a un muñeco', [1, 'Has abierto peluquería. No le ha vuelto a crecer.', { felicidad: 4 }]],
    ['Devolverlas', [1, 'Las has devuelto. Se han puesto muy pálidos y luego muy orgullosos.', { felicidad: 2, caracter: ['responsable', 0.5] }]],
  ]),
  elige('p-abeja', 3, 7, 'Una abeja se ha posado en tu mano.', [
    ['Quedarte muy quiet[o|a] el rato que haga falta', [2, 'Se ha ido sola. Has respirado al minuto.', { felicidad: 5 }], [1, 'Te ha picado igual. Qué injusticia.', { salud: -2, felicidad: -3 }]],
    ['Agitar la mano', [1, 'Picadura. Y luego otra, de su prima.', { salud: -3, felicidad: -4 }], [1, 'Ha salido volando, con tanto susto como tú.', { felicidad: 1 }]],
    ['Soplarle flojito', [1, 'Ha despegado. Te ha parecido que se despedía.', { felicidad: 5 }]],
  ]),
  elige('p-foto', 2, 5, 'Hay que hacerse una foto de familia y te piden que sonrías.', [
    ['Sonreír', [1, 'Has enseñado todos los dientes, también los que faltaban.', { felicidad: 3 }]],
    ['Sacar la lengua', [1, 'Es la foto que han acabado enmarcando.', { felicidad: 5 }]],
    ['Esconderte detrás de alguien', [1, 'Sale una familia feliz y un zapato.', { felicidad: 2, caracter: ['timido', 0.4] }]],
  ]),
  elige('p-sopa', 2, 6, 'La sopa tiene algo verde flotando. {madre} dice que es solo perejil.', [
    ['Probarla', [2, 'Era perejil. {madre} uno, tú cero.', { salud: 2, felicidad: 1 }]],
    ['Dársela al perro del vecino', [1, 'Al perro tampoco le ha gustado.', { felicidad: 3 }]],
    ['Pescar lo verde, trozo a trozo', [1, 'Has tardado cuarenta minutos. La sopa estaba helada y limpia.', { felicidad: 2, atributos: { disciplina: 0.5 } }]],
  ], { familiar: 'madre', peso: 0.8 }),
  elige('p-ola', 3, 7, 'En la playa, una ola se ha llevado tu cubo.', [
    ['Ir a por él', [2, 'Lo has rescatado, con el agua por las rodillas.', { felicidad: 6 }], [1, 'La siguiente ola te ha llevado a ti. Te han sacado de un brazo.', { felicidad: -4, salud: -2 }]],
    ['Pedir ayuda', [1, 'Ha entrado un señor vestido y ha vuelto con el cubo y sin gafas.', { felicidad: 4 }]],
    ['Decirle adiós', [1, 'Has decidido que ahora es de los peces.', { felicidad: 3, atributos: { creatividad: 0.5 } }]],
  ]),
  elige('p-regalo', 3, 6, 'Te han regalado algo que no te gusta nada y todos esperan tu cara.', [
    ['Decir la verdad', [1, '«Esto no lo quería». El silencio ha durado hasta la tarta.', { felicidad: 1 }]],
    ['Dar las gracias', [1, 'Has dado las gracias. A los dos días no lo soltabas.', { felicidad: 4, atributos: { carisma: 0.5 } }]],
    ['Jugar con la caja', [1, 'La caja ha sido un barco, un castillo y una cárcel. El regalo sigue dentro.', { felicidad: 6, atributos: { creatividad: 1 } }]],
  ]),
  elige('p-columpio', 3, 6, 'Llevas mucho rato en el columpio y se ha formado cola.', [
    ['Bajar', [1, 'Has bajado y te has puesto al final de la cola para volver a subir.', { felicidad: 3, caracter: ['generoso', 0.4] }]],
    ['Diez veces más', [1, 'Han sido treinta. Contar también se aprende así.', { felicidad: 4 }]],
    ['Enseñar a los demás a columpiarse de pie', [1, 'Os habéis quedado sin columpio, pero con público.', { felicidad: 5, salud: -1 }]],
  ]),
  elige('p-hermano-culpa', 4, 9, 'Se ha roto una lámpara. {persona} jura que has sido tú.', [
    ['Decir que ha sido al revés', [1, 'Os han castigado a los dos, en rincones opuestos.', { cercania: -4, felicidad: -3 }]],
    ['Cargar con la culpa', [1, 'Te ha dejado su postre una semana entera, sin decir por qué.', { cercania: 12, felicidad: 1 }]],
    ['Proponer que ha sido el gato', [1, 'No tenéis gato, pero ha colado un rato.', { cercania: 8, felicidad: 5 }]],
  ], { con: 'hermano' }),
];
