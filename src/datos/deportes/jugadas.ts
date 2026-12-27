import type { DeporteId } from './deportes';

/** Lo que puedes hacer en una jugada. `gana` y `cae` son lo que suma si sale bien o cuesta si sale mal: puntos, o ventaja en un set, un asalto o una carrera. */
export interface OpcionJugada { id: string; texto: string; clave: string; dif: number; gana: number; cae: number; detalle: string; bien: string; mal: string }
export interface Jugada { id: string; texto: string; /** Solo para algunos puestos. */ pos?: number[]; opciones: OpcionJugada[] }

/** Cada jugada: «* puestos | lo que pasa» y debajo «texto | habilidad | dificultad | gana | cae | explicación | si sale bien | si sale mal». */
const leer = (deporte: string, texto: string): Jugada[] => texto.trim().split(/\n\s*\* /).map((bloque, i) => {
  const [cabeza, ...lineas] = bloque.replace(/^\* /, '').trim().split('\n'), [pos, que] = cabeza!.split('|').map((x) => x.trim()) as [string, string];
  return {
    id: `${deporte}${i}`, texto: que, ...(pos && { pos: [...pos].map(Number) }),
    opciones: lineas.map((l, k) => { const [t, clave, dif, gana, cae, detalle, bien, mal] = l.split('|').map((x) => x.trim()) as [string, string, string, string, string, string, string, string]; return { id: String(k), texto: t, clave, dif: Number(dif), gana: Number(gana), cae: Number(cae), detalle, bien, mal }; }),
  };
});

export const JUGADAS: Record<DeporteId, Jugada[]> = {
  futbol: leer('fut', `
* 23 | Te llega el balón en el borde del área
Tirar a puerta | tiro | 25 | 1 | 0 | Si entra, es gol tuyo. | Le has pegado con el empeine y ha entrado por la escuadra. | Se ha ido por encima. La grada ha hecho «uy».
Pasar a quien entra solo | pase | 15 | 1 | 0 | El gol sería de otro, y el pase tuyo. | Se la has dejado de cara y la ha empujado. | El defensa ha metido la bota en el último momento.
Regatear al central | regate | 23 | 1 | 0 | Si te vas, te quedas solo delante del portero. | Has amagado, se ha sentado y has marcado a placer. | Te ha quitado el balón limpiamente.
* 3 | Balón a la espalda de la defensa y sales con ventaja
Correr y definir | velocidad | 18 | 1 | 0 | Tienes que llegar antes que nadie. | Has llegado antes y la has picado por encima. | El defensa te ha alcanzado justo a tiempo.
Controlar y levantar la cabeza | control | 12 | 1 | 0 | Más lento, pero eliges mejor. | Has esperado, el portero ha caído y la has colocado. | El control se te ha ido un palmo. Bastaba.
Esperar al compañero | pase | 5 | 1 | 0 | Entre dos es más fácil. | Pared, devolución y gol. De los que se entrenan. | El pase ha salido un segundo tarde.
* 23 | Penalti a favor. Te miran todos
Tirarlo fuerte | tiro | -10 | 1 | 0 | A un lado y sin pensarlo. | Fuerte y pegado al palo. El portero ni se ha movido. | Al palo. El ruido se ha oído en toda la ciudad.
Esperar al portero | cabeza | 0 | 1 | 0 | Hay que tener mucha calma. | Se ha tirado antes de tiempo y has marcado andando. | No se ha movido, y tú ya no sabías qué hacer.
Dejárselo a otro | pase | -20 | 1 | 0 | Menos gloria, menos riesgo. | Lo ha marcado y ha venido corriendo a abrazarte. | Lo ha tirado a la grada y ahora los dos miráis al suelo.
* 123 | Córner a favor en un momento caliente
Ir a rematar | aereo | 23 | 1 | 0 | Hay que ganar por arriba. | Has saltado más que nadie. Gol de cabeza. | Has saltado bien, pero la ha tocado otro.
Quedarte al rechace | tiro | 21 | 1 | 0 | A veces el balón cae fuera. | Te ha caído botando y la has clavado. | Te ha caído, y ha salido del estadio.
Vigilar la contra | defensa | -16 | 0 | 1 | Si pierden el balón, no os pillan. | Han querido salir corriendo y estabas tú. | Te han ganado la carrera por un metro.
* 12 | Su mejor delantero se va hacia el área
Entrarle ahora | defensa | -6 | 0 | 1 | Si fallas, se queda solo. | Le has quitado el balón sin tocarle. | Te ha dejado sentado en el césped.
Aguantar y cerrar el paso | aguante | -14 | 0 | 1 | Le obligas a ir hacia fuera. | Se ha aburrido de buscar un hueco que no existía. | Ha encontrado un hueco del tamaño del balón.
Correr a cruzarte | velocidad | -9 | 0 | 1 | Hay que llegar justo a tiempo. | Has llegado con la punta de la bota. | Has llegado para verlo de cerca.
* 12 | Tienes el balón y te vienen dos a presionar
Salir jugando | control | 15 | 1 | 0 | Si sales, tu equipo ataca con ventaja. | Has salido entre los dos y de ahí ha nacido el gol. | La has perdido, y por suerte no ha pasado nada.
Pase largo al hueco | pase | 21 | 1 | 0 | Un balón así cambia un partido. | Cuarenta metros y al pie. Gol en dos toques. | Al portero contrario, con cariño.
Asegurar atrás | cabeza | -16 | 0 | 0 | No arriesgas nada. | Habéis respirado y vuelto a empezar. | La grada ha silbado un poco.
* 0 | Se te planta un delantero solo delante
Salir a taparle | defensa | -15 | 0 | 1 | Le quitas ángulo. | Has crecido delante de él. Parada con el pecho. | Te la ha picado por encima.
Esperar en la línea | control | -13 | 0 | 1 | Le dejas decidir. | Ha dudado y la has atrapado abajo. | Ha elegido el palo contrario.
Adivinar el lado | cabeza | -9 | 0 | 1 | Si aciertas, sales en todas las fotos. | Has volado hacia donde iba. Parada enorme. | Has volado precioso, hacia el otro lado.
* 0 | Balón colgado al área pequeña, con mucha gente
Salir de puños | aereo | -18 | 0 | 1 | Hay que llegar el primero. | La has mandado fuera del área de un puñetazo. | No has llegado y ha rematado a placer.
Quedarte bajo palos | defensa | -16 | 0 | 1 | Confías en tus reflejos. | Ha rematado a quemarropa y la has sacado. | El remate ha ido a la única esquina libre.
Gritar y ordenar a la defensa | cabeza | -23 | 0 | 1 | Que la despejen ellos. | Te han oído hasta en la grada. Despejado. | Cada uno ha entendido una cosa.
* 0 | Penalti en contra
Tirarte a tu derecha | cabeza | 16 | 0 | 1 | Es donde suele tirarlos. | Lo has parado. Os habéis caído todos encima de ti. | Lo ha tirado al otro lado.
Aguantar hasta el final | defensa | 18 | 0 | 1 | Solo te mueves cuando chuta. | Has aguantado y lo has sacado con el pie. | Muy ajustado. No se podía hacer más.
Ponerle nervioso | labia | 17 | 0 | 1 | Tardas, hablas, señalas un lado. | Lo ha mandado fuera. No ha querido darte la mano. | Se ha reído y ha marcado.
* 0 | Has atrapado el balón y el rival está descolocado
Sacar rápido con la mano | pase | 8 | 1 | 0 | Puede ser medio gol. | Tres segundos después estaba dentro de la otra portería. | Se han replegado a tiempo.
Pase largo | control | 14 | 1 | 0 | A la carrera del delantero. | Bote, control y gol. La asistencia es tuya. | Se ha ido directa fuera.
Dormir el partido | cabeza | -20 | 0 | 0 | Un respiro no viene mal. | Habéis descansado treinta segundos enteros. | El árbitro te ha pedido prisa.
* 0 | Disparo desde muy lejos y hay gente delante
Moverte a ver el balón | velocidad | -16 | 0 | 1 | Dos pasos cambian mucho. | Lo has visto salir y has llegado a tiempo. | Lo has visto cuando ya estaba dentro.
Quedarte en el centro | defensa | -19 | 0 | 1 | Cubres lo más posible. | Te ha venido directo al pecho. | Ha ido justo a la esquina.
Pedir que se aparten | labia | -17 | 0 | 1 | Si te hacen caso, lo ves todo. | Se han apartado y la has blocado sin esfuerzo. | Se han apartado hacia donde iba el balón.
* 123 | Falta al borde del área
Tirarla por encima de la barrera | tiro | 26 | 1 | 0 | De las que salen en los resúmenes. | Por encima de todos y al palo: has marcado de falta. | A la barrera, y uno se ha dolido.
Colgarla al segundo palo | pase | 18 | 1 | 0 | Que alguien la remate. | Cabezazo y gol. Medio es tuyo. | La ha cogido el portero sin saltar.
Jugada ensayada | cabeza | 20 | 1 | 0 | La que hacéis los jueves. | Ha salido como los jueves. | Los jueves no hay defensas.
* 1 | Te toca salir con el balón y nadie se mueve
Subir tú por la banda | velocidad | 22 | 1 | 0 | Dejas hueco atrás. | Has llegado hasta el fondo y la has puesto. Gol. | Has tenido que volver corriendo el doble.
Cambiar de lado | pase | 17 | 1 | 0 | De punta a punta. | Se la has dejado sola a quien venía. Gol a los tres toques. | La ha cortado un rival con la cabeza.
Tocar atrás | control | -18 | 0 | 0 | Sin prisa. | Todo en orden. | Un poco de susto, nada más.`),
  baloncesto: leer('bal', `
* | Última posesión del cuarto. El balón es tuyo
Lanzar el triple | triples | 14 | 3 | 0 | Si entra, vale por tres. | Ha entrado sin tocar el aro. El banquillo, encima de ti. | Ha salido escupido cuando ya lo estabas celebrando.
Entrar a canasta | dos | 6 | 2 | 0 | Entre dos defensores. | Has entrado entre dos y la has dejado arriba. | Has llegado al aro, y el aro ya estaba ocupado.
Buscar al que está solo | pase | -2 | 3 | 0 | Mira la esquina. | Estaba solo en la esquina. Se lo has puesto fácil. | Estaba solo por algo.
* | Te vienen a presionar al subir el balón
Botar entre los dos | manejo | 9 | 2 | 2 | Si pasas, hay ventaja. | Te has colado y habéis anotado en tres contra dos. | Te la han robado de las manos.
Pase rápido por arriba | pase | 4 | 2 | 2 | Llega antes que ellos. | El pase ha roto la presión. Canasta fácil. | La ha leído el base contrario.
Pedir calma y parar | cabeza | -12 | 0 | 0 | Que se organicen los tuyos. | Habéis vuelto a empezar con orden. | Habéis perdido el ritmo.
* | Falta: dos tiros libres con el pabellón gritando
Tirar con tu rutina | libres | -14 | 2 | 0 | Tres botes, respirar y tirar. | Los dos, limpios. | Uno ha hecho una corbata. El otro, también.
No pensar en nada | cabeza | -6 | 2 | 0 | Cuanto antes, mejor. | Dentro los dos antes de que gritaran. | Demasiado deprisa.
Hablar con el árbitro antes | labia | 4 | 2 | 0 | Para que se callen un poco. | Se ha hecho un silencio raro, y los has metido. | Se han puesto a gritar más.
* | Rebote largo en vuestro tablero
Ir a por él | rebotes | 4 | 0 | 2 | Hay cuatro personas debajo. | Has saltado entre todos y lo has bajado con una mano. | Te lo han quitado de la punta de los dedos.
Cerrar a tu par | bloqueos | -4 | 0 | 2 | Que lo coja otro de los tuyos. | Nadie ha podido saltar por encima de ti. | Se te ha escapado por la línea de fondo.
Salir ya al contraataque | velocidad | 8 | 2 | 2 | Apuestas a que lo cogen. | Lo han cogido y te han encontrado solo arriba. | Lo han cogido ellos, y tú estabas en la otra punta.
* | Su estrella pide el balón y te toca defenderle
Pegarte a él | defensa | 8 | 0 | 3 | Sin dejarle respirar. | Ha tenido que pasarla. Eso no le pasa nunca. | Se ha dado la vuelta y ha anotado.
Dejarle tirar de lejos | cabeza | 2 | 0 | 3 | Hoy no está fino. | Aro. Lo sabías. | Se ha acordado de cómo se hacía.
Saltar a taponar | bloqueos | 12 | 2 | 2 | Arriesgado, pero se recuerda. | Tapón y canasta en la otra canasta. | Ha amagado y has pasado volando.
* | Contraataque: solo queda un defensor
Machacar | mates | 9 | 2 | 0 | El pabellón lo está pidiendo. | El aro ha temblado un rato largo. | Te has quedado corto. Mejor no ver la repetición.
Dejarla con suavidad | dos | -6 | 2 | 0 | Dos puntos son dos puntos. | A tablero y dentro. | El defensor ha llegado por detrás.
Parar y triple | triples | 14 | 3 | 0 | Nadie se lo espera. | Nadie se lo esperaba. Dentro. | Tu entrenador tampoco se lo esperaba.
* 34 | Recibes de espaldas al aro
Girarte y tirar | dos | 4 | 2 | 0 | Un paso y arriba. | Giro perfecto. Dos puntos. | Se la ha tragado el defensor.
Empujar hasta el aro | fuerza | 8 | 2 | 0 | A ver quién aguanta más. | Le has llevado hasta debajo del aro. | Falta en ataque.
Sacarla fuera | pase | 0 | 3 | 0 | Alguien estará solo. | Triple desde la esquina gracias a ti. | El tiro ha salido desviado.`),
  rugby: leer('rug', `
* | Estáis a cinco metros de su línea
Ir de frente | fuerza | 8 | 7 | 0 | Bajar la cabeza y empujar. | Has cruzado la línea con dos rivales encima. Ensayo. | Te han parado a medio metro.
Abrir el balón a la banda | pase | 6 | 7 | 0 | Hay más sitio fuera. | Dos pases y ensayo en la esquina. | El último pase se ha ido fuera.
Pedir melé | mele | 0 | 5 | 0 | Que empujen todos. | Los habéis llevado hacia atrás hasta ensayar. | Han aguantado más de lo que parecía.
* | Golpe de castigo a cuarenta metros
Tirar a palos | patada | 6 | 3 | 0 | Tres puntos si entra. | Entre los dos palos, sin discusión. | Se ha quedado corta.
Buscar la banda | patada | -8 | 0 | 0 | Ganas metros y sigues atacando. | Habéis ganado treinta metros. | Ha salido menos lejos de lo que querías.
Jugar rápido | velocidad | 14 | 7 | 3 | Nadie está mirando. | Has salido corriendo y nadie ha podido alcanzarte. | Os han robado el balón.
* | Un rival enorme viene hacia ti con el balón
Placarle abajo | placaje | 5 | 0 | 7 | A las piernas, como en los entrenamientos. | Ha caído como un árbol. | Ha pasado por encima.
Pararle entre dos | fuerza | -2 | 0 | 5 | Llamas al compañero. | Entre los dos le habéis dejado quieto. | Ha soltado el balón a tiempo.
Taparle el pase | cabeza | 8 | 0 | 5 | Le dejas correr, pero solo. | Se ha quedado solo y le han echado fuera. | No necesitaba pasarla.
* 1 | Recibes con espacio por delante
Correr por fuera | carrera | 6 | 7 | 0 | Hasta donde den las piernas. | Sesenta metros sin mirar atrás. Ensayo. | Te han empujado fuera.
Cambiar de dirección | agilidad | 10 | 7 | 0 | Un paso y otra dirección. | Has dejado a tres mirando al otro lado. | Has cambiado hacia donde estaban ellos.
Patear y perseguir | patada | 12 | 5 | 0 | El bote decide. | El bote ha sido tuyo. | El bote ha sido suyo.
* | Melé en vuestro campo y el equipo está cansado
Empujar más | mele | 4 | 0 | 5 | Un último esfuerzo. | Han retrocedido ellos. | Os han movido entera la melé.
Marcar el ritmo tú | resistencia | 0 | 0 | 5 | Que te sigan. | Han empujado al compás. | Nadie tenía aire.
Animar uno a uno | labia | 2 | 0 | 3 | A veces basta un nombre. | Se han levantado todos. | Te han mirado sin fuerzas para contestar.
* | Balón suelto en el suelo
Tirarte a por él | placaje | 4 | 3 | 3 | Alguien se va a llevar un golpe. | Lo has abrazado como si fuera tuyo. | Ha acabado debajo de otro.
Limpiar la zona | mele | 0 | 0 | 3 | Que lo recoja otro. | Has apartado a todos y es vuestro. | Se ha colado una mano.
Patearlo lejos | patada | -4 | 0 | 0 | Fuera problemas. | Ha salido por la banda, muy lejos. | Ha ido a parar a sus manos.`),
  voleibol: leer('vol', `
* | Te toca sacar en el momento importante del set
Saque fuerte | saque | 12 | 1.4 | 0.8 | Puede ser punto directo. | Punto directo. Nadie la ha tocado. | A la red.
Saque flotante | saque | 2 | 1 | 0.6 | Se mueve en el aire. | La han recibido mal y habéis cerrado. | La han recibido sin problemas.
Asegurar | cabeza | -14 | 0.5 | 0.5 | Que no se pierda el punto. | Dentro, y lo habéis defendido bien. | Se la has puesto cómoda.
* | Balón alto en la red y dos manos delante
Rematar fuerte | remate | 9 | 1.4 | 0.9 | Por encima o por el medio. | Ha botado en la línea. | Bloqueo. Te ha vuelto a los pies.
Tocar suave detrás del bloqueo | colocacion | 6 | 1.2 | 0.8 | Esperan un golpe fuerte. | Ha caído como una pluma donde no había nadie. | Había alguien.
Buscar las manos del bloqueo | remate | 4 | 1 | 0.7 | Que rebote fuera. | Manos fuera. Punto vuestro. | Ha rebotado dentro.
* | Su mejor remate viene hacia tu zona
Recibir de antebrazos | recepcion | 5 | 1.1 | 1 | Bajar y aguantar el golpe. | La has levantado perfecta. | Se ha ido a la grada.
Saltar a bloquear | bloqueo | 9 | 1.5 | 1 | A su altura. | La has devuelto a su campo. | Te ha pasado por encima.
Leer hacia dónde va | cabeza | 6 | 1.1 | 0.9 | Te mueves antes. | Estabas justo ahí. | Ha cambiado en el último momento.
* | Punto de set y tu equipo te mira
Pedir el balón | remate | 8 | 1.5 | 1 | Lo cierras tú. | Lo has cerrado tú. | Se ha ido un palmo larga.
Colocar para otro | colocacion | 2 | 1.2 | 0.8 | Al que nadie espera. | Has engañado a todos, incluida la cámara. | Se han quedado cortos de altura.
Jugar con calma | cabeza | -4 | 0.8 | 0.7 | Que fallen ellos. | Han fallado ellos. | No han fallado.
* | Jugada larguísima y ya nadie respira
Lanzarte al suelo | recepcion | 7 | 1.3 | 0.6 | Por si llegas. | Has llegado con dos dedos y ha valido. | Has llegado con uno.
Aguantar el ritmo | resistencia | 0 | 1 | 0.8 | Un toque más. | Se han cansado antes que tú. | El último toque ha sido suyo.
Terminarla ya | remate | 10 | 1.4 | 1 | Desde donde sea. | Desde atrás del todo, y dentro. | Fuera por mucho.
* | Han pedido tiempo y vuelven con otra táctica
Avisar al equipo | labia | 0 | 1 | 0.6 | Ya sabes qué van a hacer. | Tenías razón en todo. | Han hecho otra cosa.
Sacar corto | saque | 7 | 1.2 | 0.8 | Para romperla. | Se han chocado dos al ir a por ella. | Se ha quedado en vuestro campo.
Subir el bloqueo | bloqueo | 5 | 1.2 | 0.9 | Que vean manos. | Han tirado fuera por miedo. | Han tirado por el otro lado.`),
  beisbol: leer('bei', `
* 1 | Dos corredores en base y te toca batear
Buscar el golpe largo | bateo | 18 | 3 | 0 | Si sale, vuelven todos a casa. | Se ha ido por encima de la valla. | Tres intentos y a sentarte.
Golpe corto | bateo | 5 | 1 | 0 | Que entre uno. | Ha pasado entre dos y ha entrado uno. | Directa al guante.
Esperar una mala | cabeza | 2 | 1 | 0 | Que se equivoque quien lanza. | Cuatro malas y carrera. | Eran buenas.
* 1 | Estás en segunda y quien lanza no te mira
Robar la base | bases | 9 | 1 | 0 | Salir antes de que lance. | Has llegado deslizándote. Al siguiente golpe has entrado. | Te esperaban con la bola en la mano.
Alejarte un poco | agilidad | 2 | 1 | 0 | Ganas dos pasos. | Con esos dos pasos has llegado a casa. | Has tenido que volver de cabeza.
Quedarte quieto | cabeza | -14 | 0 | 0 | No pasa nada. | No ha pasado nada. | No ha pasado nada, y se ha notado.
* 1 | Bola altísima hacia tu zona
Correr hacia atrás | velocidad | 5 | 0 | 2 | Sin perderla de vista. | La has cogido de espaldas. | Ha caído un metro detrás.
Esperarla bajo el sol | recogida | 0 | 0 | 2 | Cuestión de cálculo. | Al guante, como si nada. | El sol ha hecho su trabajo.
Lanzarte | recogida | 10 | 0 | 2 | Todo o nada. | La has cogido a un palmo del suelo. | La has visto pasar desde el suelo.
* 0 | Última bola con las bases llenas
Lanzar lo más fuerte posible | lanzamiento | 8 | 0 | 3 | A ver si la ve. | No la ha visto. | La ha visto.
Una lenta que engañe | lanzamiento | 5 | 0 | 2 | Moverá el bate antes. | Ha bateado al aire. | Ha esperado lo justo.
Llamar al receptor | cabeza | 0 | 0 | 2 | Lo pensáis juntos. | El plan ha funcionado. | El plan era bueno.
* 0 | Golpe raso que pasa cerca de ti
Tirarte a por ella | recogida | 6 | 0 | 1 | Está muy cerca. | Al guante y eliminado. | Te ha rozado el guante.
Cubrir la primera base | velocidad | 0 | 0 | 1 | Que la recoja otro. | Has llegado un paso antes. | Ha llegado un paso antes.
Avisar a voces | labia | -2 | 0 | 1 | Alguien la verá mejor. | La ha recogido quien debía. | Han ido dos y no la ha cogido nadie.
* | Entrada larga y mucho calor
Mantener la atención | resistencia | -2 | 1 | 1 | Hasta el último lanzamiento. | Cuando ha llegado la tuya, estabas ahí. | Te has despistado justo entonces.
Animar en el banquillo | labia | 0 | 1 | 0 | Hace falta ruido. | Dos carreras seguidas después de tus gritos. | Te han pedido que bajaras la voz.
Estudiar al rival | cabeza | 2 | 1 | 0 | Siempre repite algo. | Has visto la señal y la habéis aprovechado. | Has visto señales donde no había.
* | Un corredor intenta llegar a casa
Lanzar tú a la base | lanzamiento | 7 | 0 | 1 | Lejos y recto. | Eliminado por un palmo. | Se ha ido alta.
Pasar a quien está más cerca | recogida | 0 | 0 | 1 | Dos pases rápidos. | Dos pases y eliminado. | Un pase de más.
Pedir calma | cabeza | 3 | 0 | 1 | Que no entren dos. | Se ha quedado a medio camino y le habéis cogido. | Ha entrado tranquilamente.
* | Empate y toca decidir quién sale
Pedir ser tú | labia | 4 | 1 | 0 | Alguien tiene que hacerlo. | Te han dejado, y has cumplido. | Han elegido a otro.
Correr a la primera de cambio | bases | 7 | 1 | 0 | Sin mirar atrás. | Has dado la vuelta entera. | Te han cogido en la tercera.
Aguantar de pie | resistencia | 0 | 1 | 0 | Quien se canse antes pierde. | Se han cansado antes ellos. | Ha sido larguísimo.`),
  tenis: leer('ten', `
* | Bola de rotura a tu favor
Atacar su segundo saque | devolucion | 7 | 1.4 | 0.6 | Un paso dentro de la pista. | Has restado a la línea. No se ha movido. | La has tirado fuera por un dedo.
Buscar su revés | derecha | 2 | 1.1 | 0.6 | Es su lado flojo. | Tres bolas al revés y ha fallado. | Hoy el revés le funciona.
Subir a la red | volea | 9 | 1.4 | 0.8 | Le quitas tiempo. | Volea corta y punto. | Te ha pasado por donde solo cabía la bola.
* | Sacas para ganar el set
Saque al centro | saque | 6 | 1.4 | 0.7 | Fuerte y pegado a la línea. | Saque directo. | Doble falta. De las que duelen.
Saque abierto | saque | 3 | 1.1 | 0.6 | Le sacas de la pista. | Le has sacado y has cerrado con la derecha. | Ha restado cruzado.
Segundo saque seguro | precision | -8 | 0.7 | 0.5 | Dentro, y a pelear. | Dentro, y el punto ha sido tuyo. | Dentro, y ha atacado.
* | Punto larguísimo de lado a lado
Aguantar un golpe más | movilidad | 1 | 1.1 | 0.7 | Las piernas deciden. | Veinte golpes y el último ha sido tuyo. | Veinte golpes y el último ha sido suyo.
Cambiar a paralelo | reves | 9 | 1.4 | 0.8 | Arriesgas para acabar. | Paralelo a la esquina. Aplausos. | A la red.
Una dejada | precision | 10 | 1.3 | 0.7 | Está muy atrás. | Ha corrido y no ha llegado. | Ha llegado, y con tiempo.
* | Te busca siempre el mismo lado
Dar la vuelta y pegar de derecha | derecha | 5 | 1.3 | 0.7 | Dejas media pista libre. | Derecha invertida y punto. | Ha tirado a la media pista libre.
Contestar con más fuerza | potencia | 8 | 1.3 | 0.8 | A ver quién cede. | Ha cedido. | Se te ha ido larga.
Variar alturas | cabeza | 2 | 1 | 0.6 | Que no coja ritmo. | Se ha desesperado. | Le ha venido bien descansar.
* | Bola de set en contra
Jugarla sin miedo | potencia | 8 | 1.5 | 0.9 | Como si fuera la primera. | Ganador, y a seguir. | Set para el otro lado.
Meter todas dentro | precision | -2 | 1 | 0.9 | Que lo gane él. | Ha fallado la fácil. | No ha fallado ninguna.
Tomarte tu tiempo | cabeza | 0 | 1 | 0.8 | Toalla, respirar, volver. | Has vuelto con otra cara. | El otro también tenía toalla.
* | El viento mueve la bola
Jugar al centro | cabeza | -6 | 0.8 | 0.5 | Menos riesgo. | Los errores los ha puesto el otro. | Le has dado tiempo de sobra.
Usarlo a favor | precision | 6 | 1.3 | 0.7 | Hay que calcular. | El viento ha hecho el último empujón. | El viento ha cambiado de equipo.
Acortar los puntos | volea | 4 | 1.1 | 0.7 | A la red cuanto antes. | Dos voleas y listo. | Un globo con viento es una crueldad.`),
  boxeo: leer('box', `
* | Suena la campana y os estudiáis
Salir a mandar | ritmo | 6 | 1.3 | 1 | Que vea quién lleva el combate. | Has mandado todo el asalto. | Te ha frenado enseguida.
Esperar y observar | estrategia | -2 | 0.9 | 0.7 | El primer asalto enseña mucho. | Ya sabes lo que hace antes de cada ataque. | Se lo han dado por actividad.
Moverte sin parar | desplazamiento | 1 | 1 | 0.8 | Difícil de alcanzar. | No te ha encontrado. | Te ha cerrado el espacio.
* | Se nota que el rival está cansado
Subir el ritmo | ritmo | 5 | 1.5 | 0.9 | Es el momento, si tú no lo estás. | Era el momento y lo has visto. | Era un truco viejo y has picado.
Sumar con cabeza | tecnica | 0 | 1.1 | 0.7 | Sin prisas. | Punto a punto, el asalto es tuyo. | Se ha recuperado.
Guardar fuerzas | guardia | -8 | 0.6 | 0.5 | Quedan asaltos. | Has descansado sin perder terreno. | Le has regalado un asalto.
* | Te ha arrinconado
Cubrirte y salir | guardia | 2 | 0.9 | 1 | Aguantar y girar. | Has salido por el lado y ha quedado mal colocado. | No has salido hasta la campana.
Contestar | tecnica | 9 | 1.5 | 1.3 | Si aciertas, le cambias la cara. | Ha dado dos pasos atrás. | Ha contestado mejor.
Usar los pies | desplazamiento | 5 | 1.1 | 0.9 | Un paso y otro ángulo. | Ha atacado al aire. | El rincón seguía ahí.
* | Asalto igualado y queda un minuto
Cerrarlo fuerte | condicion | 6 | 1.4 | 0.9 | Los jueces recuerdan el final. | Has terminado mandando. | Ha terminado mandando él.
No cometer errores | guardia | -4 | 0.8 | 0.6 | Que no te cojan. | Limpio de principio a fin. | Limpio, pero sin sumar.
Escuchar a tu rincón | cabeza | 0 | 1 | 0.7 | Ven cosas que tú no. | Tenían razón. | No has entendido qué gritaban.
* | Notas el cansancio en las piernas
Respirar y ordenar el combate | resistencia | 0 | 0.9 | 0.8 | Menos golpes, mejor elegidos. | Has recuperado el aire y el asalto. | No ha habido manera.
Disimular | labia | 6 | 1.1 | 0.9 | Sonríes y sigues. | Se lo ha creído y se ha frenado. | No se lo ha creído nadie.
Pelear en el centro | tecnica | 5 | 1.3 | 1.1 | Sin moverte tanto. | Has ganado los intercambios. | Te ha faltado un punto de velocidad.
* | El público se pone de su parte
Callarlo con un buen asalto | ritmo | 7 | 1.4 | 1 | Se puede. | Se ha hecho el silencio. | Han gritado más.
No escuchar | cabeza | -2 | 1 | 0.7 | Solo existe el cuadrilátero. | Ni te has enterado. | Se oía mucho.
Llevártelo a tu terreno | estrategia | 3 | 1.2 | 0.9 | Que haga lo que tú quieres. | Ha caído en todo. | Conocía el plan.`),
  mma: leer('mma', `
* | Empieza el asalto y nadie cede el centro
Tomar el centro | ritmo | 5 | 1.3 | 1 | Que retroceda. | Ha retrocedido todo el asalto. | Te ha obligado a girar.
Mantener la distancia | pie | 2 | 1.1 | 0.8 | De pie estás a gusto. | Has marcado el ritmo de pie. | Ha entrado cuando ha querido.
Esperar su error | estrategia | 0 | 1 | 0.8 | Siempre hay uno. | Lo ha cometido. | Lo has cometido tú.
* | Se ha pegado a ti contra la reja
Ganar la posición | cuerpo | 4 | 1.2 | 1 | A fuerza y equilibrio. | Le has dado la vuelta. | No le has movido.
Separarte | guardia | 0 | 0.9 | 0.8 | Volver al centro. | Has salido limpio. | Te ha costado medio asalto.
Llevarlo al suelo | suelo | 8 | 1.5 | 1.1 | Donde le gusta menos. | Has controlado hasta el final. | Se ha levantado enseguida.
* | El combate está en el suelo
Controlar | suelo | 2 | 1.2 | 0.9 | Sumar tiempo arriba. | Has pasado tres minutos arriba. | Te ha dado la vuelta.
Levantarte | agilidad | 4 | 1 | 0.9 | De pie todo cambia. | De pie otra vez y con aire. | Te ha vuelto a bajar.
Tener paciencia | cabeza | -4 | 0.8 | 0.7 | Quien se precipita pierde. | Se ha precipitado él. | El árbitro os ha pedido actividad.
* | Notas que respira por la boca
Apretar ahora | ritmo | 6 | 1.5 | 0.9 | Antes de que se recupere. | No se ha recuperado. | Tenía más de lo que enseñaba.
Cansarle más | cuerpo | 2 | 1.2 | 0.8 | Que cargue con tu peso. | Ha acabado agotado. | Os habéis cansado los dos.
Asegurar el asalto | estrategia | -4 | 0.9 | 0.6 | Sin regalar nada. | Asalto tuyo. | Muy justo, y ha sido suyo.
* | Último minuto del asalto, muy igualado
Cerrar mandando | condicion | 6 | 1.4 | 0.9 | Lo último es lo que se recuerda. | Los jueces lo han visto. | Los jueces han visto otra cosa.
Defenderlo | guardia | -4 | 0.8 | 0.7 | Que pase el tiempo. | Ha pasado el tiempo. | Ha pasado muy despacio.
Sorprenderle | pie | 9 | 1.6 | 1.1 | Algo que no has hecho en todo el combate. | No se lo esperaba. | Se lo esperaba.
* | Tu rincón te pide que cambies de plan
Hacerles caso | cabeza | -2 | 1.1 | 0.7 | Lo ven desde fuera. | Tenían razón. | Era mejor el tuyo.
Seguir con el tuyo | estrategia | 4 | 1.3 | 1 | Lo notas mejor que nadie. | Lo notabas bien. | No lo notabas tan bien.
Mezclar los dos | agilidad | 6 | 1.3 | 0.9 | A ver qué sale. | Ha salido estupendamente. | Ha salido un lío.`),
  atletismo: leer('atl', `
* | En la línea de salida
Salir como un rayo | salida | 8 | 1.4 | 1 | Ganas metros desde el principio. | La mejor salida de tu vida. | Un segundo tarde, que aquí es un año.
Salir con calma | tactica | -6 | 0.8 | 0.6 | Sin gastar de más. | Bien colocado y sin prisas. | Te has quedado dentro del grupo.
Fijarte en quien manda | cabeza | 0 | 1 | 0.7 | Seguir su paso. | Te has pegado a su espalda. | Hoy no era su día.
* | El grupo se estira
Cambiar de ritmo | ritmo | 6 | 1.4 | 1 | A ver quién aguanta. | Se han quedado tres. | El que se ha quedado has sido tú.
Mantener tu zancada | zancada | -4 | 0.9 | 0.6 | Lo que has entrenado. | Has ido adelantando sin querer. | Se han ido un poco.
Correr por dentro | tactica | 3 | 1.1 | 0.8 | Menos metros. | Has ganado tres puestos en la curva. | Te han encerrado.
* | Te empiezan a pesar las piernas
Apretar los dientes | resistencia | 5 | 1.2 | 0.9 | Se pasa, o no. | Se ha pasado. | No se ha pasado.
Soltar brazos y respirar | zancada | -3 | 0.9 | 0.6 | Recuperar sin parar. | Has vuelto a correr suelto. | Has perdido el contacto.
Pensar en la siguiente línea | cabeza | 0 | 1 | 0.7 | Un trozo cada vez. | Trozo a trozo, has llegado delante. | Los trozos eran largos.
* | Tienes a dos rivales al lado
Atacar ya | velocidad | 7 | 1.6 | 1 | Antes de que lo hagan ellos. | No han podido contestar. | Han contestado.
Esperar a la recta | tactica | 2 | 1.2 | 0.8 | Con lo que te quede. | Te quedaba más que a ellos. | Te quedaba lo mismo.
Que se piquen entre ellos | cabeza | 3 | 1.1 | 0.7 | Tú, detrás. | Se han gastado los dos. | Se han ido los dos.
* | Última recta
Darlo todo | fuerza | 6 | 1.8 | 0.9 | No hay después. | Has cruzado con los ojos cerrados. | Te han pasado en los últimos metros.
Correr limpio | zancada | 0 | 1.3 | 0.7 | Sin ponerte rígido. | Perfecto hasta la línea. | Limpio, pero lento.
Inclinarte al llegar | tactica | 4 | 1.3 | 0.7 | Se gana por el pecho. | Por una centésima. | Por una centésima, el otro.`),
  natacion: leer('nat', `
* | En el poyete, silencio total
Reaccionar al instante | salida | 7 | 1.4 | 1 | Todo en el primer salto. | Has entrado antes que nadie. | Has dudado una décima.
Salto largo | fuerza | 3 | 1.1 | 0.8 | Ganas metros en el aire. | Has salido un metro por delante. | Te has hundido demasiado.
Sin nervios | cabeza | -6 | 0.8 | 0.6 | A tu ritmo. | Entrada limpia. | Un poco dormido.
* | Primer viraje
Viraje rápido | viraje | 5 | 1.3 | 0.9 | Pegado a la pared. | Has salido por delante de la calle de al lado. | Has tocado mal la pared.
Aguantar bajo el agua | resistencia | 4 | 1.2 | 0.8 | Más metros sin respirar. | Has aparecido el primero. | Has salido sin aire.
Viraje seguro | viraje | -8 | 0.7 | 0.5 | Sin arriesgar. | Correcto, y sin perder nada. | Se han ido medio cuerpo.
* | Mitad de carrera
Subir la frecuencia | brazada | 6 | 1.4 | 0.9 | Más brazadas por largo. | Te has puesto a su altura. | Has perdido la técnica.
Alargar la brazada | brazada | 0 | 1 | 0.6 | Más metros con menos. | Avanzas sin esfuerzo. | Te has quedado un poco.
Guardar para el final | ritmo | -4 | 0.9 | 0.6 | El último largo es largo. | Has llegado con fuerzas. | Te has guardado demasiado.
* | Ves una sombra en la calle de al lado
Responderle | velocidad | 6 | 1.3 | 0.9 | Que no te pase. | No te ha pasado. | Te ha pasado.
Ignorarla | cabeza | -2 | 1 | 0.7 | Tu carrera es la tuya. | Se ha quedado atrás. | Se ha ido delante.
Mirar el ritmo | ritmo | 0 | 1 | 0.7 | Contar brazadas. | El cálculo era perfecto. | Te has descontado.
* | Último largo
Sin respirar | resistencia | 8 | 1.8 | 1 | Hasta la pared. | Has tocado y has visto tu nombre arriba. | Has necesitado aire a cinco metros.
A todo ritmo | velocidad | 4 | 1.5 | 0.9 | Lo que quede. | Has pasado a dos en veinte metros. | Los brazos ya no iban.
Medir la llegada | brazada | 1 | 1.2 | 0.7 | Tocar con el brazo estirado. | Has tocado una uña antes. | Te ha faltado una brazada.`),
  ciclismo: leer('cic', `
* | Empieza el primer puerto
Marcar el ritmo | montana | 6 | 1.3 | 0.9 | Que sufran todos. | Detrás de ti solo quedan ocho. | Detrás de ti quedan todos.
Ir a rueda | cabeza | -6 | 0.8 | 0.5 | Gastar lo justo. | Has subido hablando. | Has quedado detrás de un corte.
Atacar de lejos | montana | 14 | 2 | 1.2 | Una locura bonita. | Te has ido y no han reaccionado. | Te han cogido a dos kilómetros.
* | Descenso con curvas
Bajar deprisa | descenso | 7 | 1.5 | 1.1 | Hay tiempo que ganar. | Has abierto hueco en cada curva. | Has tenido que poner el pie.
Bajar seguro | cabeza | -8 | 0.6 | 0.4 | Llegar entero. | Sin sustos. | Se ha ido un grupo.
Seguir a quien sabe | descenso | 0 | 1 | 0.7 | Por donde pase él. | Has aprendido tres trazadas. | Se ha ido él solo.
* | Viento de lado y el pelotón se rompe
Meterte delante | fuerza | 5 | 1.4 | 0.9 | Ahora o nunca. | Estás en el grupo bueno. | Te has quedado en tierra de nadie.
Buscar relevos | labia | 2 | 1.1 | 0.7 | Entre varios se rueda mejor. | Os habéis entendido y habéis llegado delante. | Nadie quería tirar.
Rodar a tu ritmo | contrarreloj | 3 | 1.2 | 0.8 | Como en una contrarreloj. | Has cerrado el hueco en solitario. | El hueco ha crecido.
* | Se escapan dos y el resto duda
Salir a por ellos | resistencia | 6 | 1.5 | 1 | Con todo. | Has llegado y ahora sois tres. | Te has quedado a cincuenta metros.
Que tiren otros | cabeza | 0 | 0.9 | 0.8 | Alguien lo hará. | Lo han hecho. | No lo ha hecho nadie.
Esperar al final | esprint | 3 | 1.2 | 0.8 | Confías en tu llegada. | Los habéis cogido en la pancarta. | Han llegado con cinco segundos.
* | Último kilómetro
Lanzar el esprint | esprint | 6 | 1.9 | 1 | De lejos y con todo. | Nadie ha podido salir de tu rueda. | Te han pasado a treinta metros.
Esperar a los doscientos metros | cabeza | 2 | 1.4 | 0.8 | Hay que tener nervios. | Has salido en el momento exacto. | Te han encerrado contra la valla.
Atacar por sorpresa | contrarreloj | 9 | 1.9 | 0.9 | Nadie mira. | Has llegado con tres metros de ventaja. | Sí miraban.`),
  golf: leer('gol', `
* | Hoyo largo con agua a la derecha
Pasar por encima del agua | salida | 10 | 1.5 | 1.1 | Te ahorras un golpe. | Ha volado el lago entero. | Ha hecho «plof».
Jugar al centro | salida | -8 | 0.8 | 0.4 | Sin complicaciones. | En mitad de la calle. | Un poco corto.
Preguntar a tu ayudante | cabeza | -2 | 1 | 0.6 | Conoce el campo. | El palo que decía era el bueno. | No contaba con el viento.
* | La bola ha caído entre los árboles
Pasarla por el hueco | hierros | 11 | 1.5 | 1 | Hay sitio. Poco. | Ha pasado sin tocar una hoja. | Ha tocado todas.
Sacarla a la calle | hierros | -8 | 0.7 | 0.4 | Pierdes un golpe, no el hoyo. | De vuelta al campo. | Ha rebotado en una raíz.
Rodarla por debajo | juegocorto | 4 | 1.1 | 0.7 | Bajita, sin levantarla. | Ha rodado hasta el borde. | Se ha quedado a medias.
* | Bola en la arena, junto al green
Levantarla mucho | juegocorto | 7 | 1.4 | 0.9 | Que caiga blanda. | Ha caído y se ha parado a un palmo. | Sigue en la arena.
Golpe normal | juegocorto | -2 | 1 | 0.6 | El de siempre. | Bien fuera y cerca. | Se ha pasado de largo.
Con mucha calma | cabeza | 0 | 1 | 0.6 | Respirar y luego pegar. | Limpio. | Demasiada calma.
* | Putt de seis metros con caída
Tirar a meterla | putt | 9 | 1.5 | 0.8 | Con fuerza. | Dentro, dando media vuelta al hoyo. | Se ha ido tres metros.
Dejarla cerca | putt | -6 | 0.8 | 0.4 | Y rematar luego. | A un palmo. | Se ha quedado corta.
Mirar la línea otra vez | cabeza | 2 | 1.2 | 0.6 | Desde el otro lado. | Habías visto bien la caída. | Has visto otra distinta.
* | Último hoyo y mucha gente mirando
Ir directo a la bandera | hierros | 8 | 1.8 | 1.1 | Si sale, sale en la tele. | A un metro. Ovación. | A la grada, y se han apartado.
Al centro del green | hierros | -4 | 1 | 0.6 | Dos putts y listo. | Seguro, y a firmar la tarjeta. | Tres putts.
Repetir lo que te ha funcionado | cabeza | 2 | 1.3 | 0.7 | Lo de toda la semana. | Ha vuelto a funcionar. | Hoy ya no.`),
  automovilismo: leer('aut', `
* | Se apagan los semáforos
Salida agresiva | frenada | 8 | 1.5 | 1.2 | Por el hueco de dentro. | Has ganado tres puestos en la primera curva. | Te has pasado de frenada.
Salida limpia | trazada | -4 | 0.9 | 0.6 | Sin tocar a nadie. | Uno menos delante. | Te han pasado dos por fuera.
Esperar los líos de otros | cabeza | 0 | 1 | 0.7 | Siempre hay alguno. | Se han tocado dos delante de ti. | Hoy se han portado bien.
* | El coche de delante deja un hueco
Frenar más tarde | frenada | 9 | 1.5 | 1.1 | Le pasas en esta curva, o te vas largo. | Le has pasado por dentro. | Te has ido largo.
Pasarle a la salida | trazada | 4 | 1.2 | 0.7 | Más velocidad en la recta. | Le has ganado en la recta. | Ha cerrado la puerta.
Quedarte detrás | ruedas | -8 | 0.6 | 0.4 | Guardas ruedas para el final. | Ruedas como nuevas. | Se te ha ido un poco.
* | Te llaman a boxes
Parar ya | ruedas | 1 | 1.2 | 0.8 | Ruedas nuevas y pista libre. | Has salido delante de dos. | Has salido entre el tráfico.
Aguantar tres vueltas más | ruedas | 7 | 1.5 | 1 | Si aguantan, ganas tiempo. | Han aguantado. | Has perdido un segundo por vuelta.
Hacer lo contrario que tu rival | cabeza | 3 | 1.3 | 0.8 | Si él para, tú no. | Le has ganado sin adelantarle. | Tenía razón él.
* | Empieza a llover
Seguir con lisas | lluvia | 11 | 1.8 | 1.3 | Puede que pare. | Ha parado. Eres un genio. | No ha parado.
Cambiar a mojado | lluvia | 0 | 1.1 | 0.7 | Lo que haría cualquiera. | Has volado sobre el agua. | Ha dejado de llover al salir.
Bajar el ritmo | cabeza | -8 | 0.7 | 0.4 | Que se salgan otros. | Se han salido tres. | No se ha salido nadie.
* | Bandera amarilla y todos se juntan
Preparar la resalida | trazada | 3 | 1.3 | 0.8 | Pegarte y salir antes. | Has saltado dos puestos. | Te han saltado a ti.
Cuidar los frenos | frenada | -4 | 0.8 | 0.5 | Que no se enfríen. | Has frenado mejor que nadie. | Estaban fríos.
Parar aprovechando | ruedas | 4 | 1.3 | 0.9 | La parada sale barata. | Ruedas nuevas casi gratis. | Han parado todos.
* | Última vuelta con uno pegado delante
Intentarlo | frenada | 9 | 1.9 | 1.1 | Una sola oportunidad. | Le has pasado en la última curva. | No cabíais los dos.
Rebufo hasta la meta | trazada | 5 | 1.6 | 0.6 | Se decide en la recta. | Por medio coche. | Por medio coche, él.
Asegurar los puntos | cabeza | -14 | 0.3 | 0.3 | Un buen puesto es un buen puesto. | A casa con los puntos. | Te han pasado por mirar atrás.`),
  motociclismo: leer('mot', `
* | Se apagan los semáforos
Salir por dentro | frenada | 7 | 1.5 | 1.2 | Primera curva a la derecha. | Has frenado el último y has salido el segundo. | Has tenido que levantar la moto.
Salir por fuera | curva | 3 | 1.2 | 0.8 | Más largo, más limpio. | Has pasado a cuatro por fuera. | Te han abierto.
Con cuidado | cabeza | -8 | 0.7 | 0.4 | Las ruedas están frías. | Sin sustos y bien colocado. | Te han pasado tres.
* | Quien va delante ha frenado pronto y deja un hueco por dentro
Frenar más tarde y meterte | frenada | 9 | 1.5 | 1.1 | Le pasas en esta curva, pero puedes irte largo. | Le has pasado por dentro. | Te has ido largo a la grava. Pierdes sitio, pero sigues.
Pasarle a la salida | curva | 4 | 1.3 | 0.7 | Abres gas antes y le ganas en la recta. | Le has ganado en la recta. | Te ha cerrado la trazada.
Quedarte detrás | ruedas | -8 | 0.6 | 0.4 | Guardas neumáticos para las últimas vueltas. | Has guardado neumáticos. | Has perdido el rebufo.
* | Los neumáticos empiezan a caer
Cambiar la forma de pilotar | ruedas | 2 | 1.3 | 0.7 | Menos gas al salir. | Te has quedado con más goma que nadie. | Has perdido demasiado tiempo.
Apretar mientras duren | curva | 8 | 1.5 | 1.1 | Pan para hoy. | Has abierto un hueco enorme. | Has derrapado y casi te vas al suelo.
Copiar a quien va bien | cabeza | 0 | 1 | 0.6 | Mira qué hace. | Has aprendido la trazada buena. | Iba tan mal como tú.
* | Caen cuatro gotas
Seguir igual | lluvia | 9 | 1.7 | 1.2 | A lo mejor no es nada. | No ha sido nada y has sacado cinco segundos. | Era algo.
Bajar el ritmo | cabeza | -8 | 0.7 | 0.4 | Que se caigan otros. | Se han caído dos. | No se ha caído nadie.
Cambiar de moto | lluvia | 3 | 1.4 | 0.9 | Con ruedas de agua. | Ha caído un diluvio. | Ha salido el sol.
* | Un rival se ha caído delante de ti
Esquivar por fuera | curva | 3 | 1.2 | 1 | Rápido, pero hay grava. | Has pasado limpio. | Has pisado la grava.
Frenar y pasar | frenada | -2 | 0.9 | 0.7 | Seguridad primero. | Sin problemas, y un puesto más. | Has perdido el grupo.
Aprovechar el hueco | agilidad | 7 | 1.5 | 1 | Los demás dudan. | Has ganado dos puestos. | Los demás no han dudado.
* | Última vuelta, última frenada
Jugártela por dentro | frenada | 9 | 2 | 1.2 | Todo o nada. | Rueda con rueda, y la tuya delante. | Os habéis tocado y has perdido sitio.
Tirar por fuera | curva | 7 | 1.7 | 0.8 | Nadie lo hace. | Por fuera. Lo van a repetir años. | Había una razón para no hacerlo.
Quedarte con lo que tienes | cabeza | -14 | 0.3 | 0.3 | Sumar también vale. | Puntos y a casa. | Te han pasado al relajarte.`),
  invierno: leer('inv', `
* | Puerta de salida, frío y niebla
Empujar con todo | fuerza | 5 | 1.3 | 0.9 | Los primeros metros cuentan. | Has salido disparado. | Has patinado al empujar.
Salir con ritmo | equilibrio | -4 | 0.9 | 0.5 | Entrar bien en la primera puerta. | Primera puerta perfecta. | Has entrado tarde.
Repasar el recorrido | cabeza | -2 | 1 | 0.6 | Con los ojos cerrados. | Sabías cada curva. | La niebla no estaba en tu recuerdo.
* | Zona de curvas muy cerradas
Pegarte a los palos | giro | 8 | 1.5 | 1.1 | La línea más corta. | Has rozado todas las puertas. | Te has enganchado.
Línea redonda | giro | -2 | 1 | 0.6 | Más larga y más limpia. | Limpio de arriba abajo. | Has perdido velocidad.
Fuerza en las piernas | fuerza | 3 | 1.2 | 0.8 | Aguantar el canto. | Los cantos han mordido el hielo. | Se han ido.
* | Tramo recto y muy rápido
Encogerte y dejar correr | velocidad | 5 | 1.5 | 0.9 | Ciento veinte por hora. | El mejor tiempo del tramo. | Un bache te ha levantado.
Controlar | equilibrio | -6 | 0.8 | 0.5 | Llegar de pie. | De pie y rápido. | De pie, y poco más.
Buscar la nieve buena | cabeza | 2 | 1.1 | 0.6 | La sombra desliza mejor. | Tenías razón. | Estaba blanda.
* | Llega el salto
Saltar largo | salto | 8 | 1.6 | 1.2 | Más metros, peor aterrizaje. | Has volado cuarenta metros. | Has aterrizado sentado.
Absorberlo | salto | 0 | 1 | 0.6 | Tocar suelo cuanto antes. | Casi ni has despegado. | Te ha frenado.
Prepararlo antes | agilidad | 3 | 1.2 | 0.8 | Colocarte dos puertas antes. | Colocación perfecta. | Has llegado torcido.
* | Últimas puertas y te arden las piernas
Aguantar la posición | resistencia | 5 | 1.6 | 0.9 | Quedan diez segundos. | Has cruzado y se ha encendido la luz verde. | Te has levantado antes de tiempo.
Atacar la última curva | giro | 8 | 1.8 | 1.1 | Se gana ahí. | La has clavado. | Te has ido abierto.
Llegar limpio | equilibrio | -4 | 1 | 0.5 | Sin fallos hasta la meta. | Limpio, y con buen tiempo. | Limpio, y lento.`),
};

/** Cuándo se para el partido, según el deporte. */
export const PASOS: Record<DeporteId, string[]> = {
  futbol: ['Minuto 12', 'Minuto 34', 'Minuto 56', 'Minuto 74', 'Minuto 89'], rugby: ['Minuto 10', 'Minuto 31', 'Minuto 52', 'Minuto 68', 'Minuto 79'],
  baloncesto: ['Primer cuarto', 'Segundo cuarto', 'Tercer cuarto', 'Último cuarto', 'Última posesión'], beisbol: ['2.ª entrada', '4.ª entrada', '6.ª entrada', '8.ª entrada', '9.ª entrada'],
  voleibol: ['Primer set', 'Segundo set', 'Tercer set', 'Cuarto set', 'Quinto set'], tenis: ['Primer set', 'Segundo set', 'Tercer set', 'Cuarto set', 'Quinto set'],
  boxeo: ['Asalto 1', 'Asalto 4', 'Asalto 7', 'Asalto 10', 'Asalto 12'], mma: ['Asalto 1', 'Final del asalto 1', 'Asalto 2', 'Final del asalto 2', 'Asalto 3'],
  atletismo: ['Salida', 'Primer tramo', 'Mitad de carrera', 'Último tramo', 'Recta final'], natacion: ['Salida', 'Primer viraje', 'Mitad de carrera', 'Tercer viraje', 'Último largo'], ciclismo: ['Primer puerto', 'Descenso', 'El llano', 'A diez kilómetros', 'Último kilómetro'],
  golf: ['Hoyo 3', 'Hoyo 8', 'Hoyo 12', 'Hoyo 16', 'Hoyo 18'], automovilismo: ['Salida', 'Vuelta 16', 'Vuelta 31', 'Vuelta 47', 'Última vuelta'], motociclismo: ['Salida', 'Vuelta 6', 'Vuelta 14', 'Vuelta 18', 'Última vuelta'], invierno: ['Salida', 'Primeras puertas', 'Tramo rápido', 'El salto', 'La meta'],
};

/** Lo que se elige antes de empezar, y contra qué rival viene mejor. */
export const PLANES = [
  { id: 'atacar', texto: 'Salir a atacar', detalle: 'Mejor al principio. Llegas más justo al final', contra: 'atras' },
  { id: 'plan', texto: 'Seguir el plan', detalle: 'Parejo todo el tiempo. A quien te entrena le gusta', contra: 'nervios' },
  { id: 'reservar', texto: 'Reservarte para el final', detalle: 'Empiezas más flojo y acabas más fuerte', contra: 'cansancio' },
] as const;
export type Plan = (typeof PLANES)[number]['id'];
export type Debil = (typeof PLANES)[number]['contra'];
export const DEBIL: Record<Debil, string> = { atras: 'le cuesta defenderse cuando le atacan desde el principio', nervios: 'se pone nervioso si todo va con orden', cansancio: 'llega muy cansado al final' };
/** Los que se deciden al empezar o al terminar: por su orden en la lista. */
export const DE_ORDEN = new Set<DeporteId>(['atletismo', 'natacion', 'golf', 'automovilismo', 'motociclismo', 'ciclismo', 'invierno']);
