import type { DeporteId } from '../deportes/deportes';
import { elige, type Efecto, type FichaSuceso } from './fichas';

/**
 * Lo que pasa en cada deporte y en ningún otro. Una línea por acontecimiento:
 * título # qué ocurre # opción > resultado [efectos] # opción > un resultado [efectos] // otro posible [efectos].
 * Efectos: R rendimiento, E energía, F felicidad, P reputación, G prestigio, S salud.
 */
const LINEAS: Record<DeporteId | 'solo', string> = {
  futbol: `
El penalti del minuto 90#El lanzador habitual te pone el balón en las manos. «Hoy tíralo tú.»#Tirarlo>Dentro. El portero ni se ha movido.[R7F8P2]//Al larguero. El balón todavía está subiendo.[R-4F-7]#Devolvérselo>Lo ha marcado y te ha señalado a ti en la celebración.[F3]
Una entrada fea#Un defensa te ha entrado tarde y el árbitro no ha visto nada.#Levantarte y seguir>Tres minutos después le has hecho un regate que se verá durante años.[R5F4]#Protestar>Amarilla para ti. Ninguna para él.[R-3F-3]
Las botas nuevas#La marca que te calza quiere que estrenes unas botas verde fosforito en el partido grande.#Estrenarlas>Dos ampollas y un golazo. Las botas se han agotado en las tiendas.[P3S-1F3]#Llevar las de siempre>La marca ha puesto mala cara. Tus pies, no.[R3P-1]
Cambio de sistema#El entrenador quiere que juegues donde no has jugado nunca.#Probar>Has tardado un mes en entenderlo. Ahora ves el campo entero.[R6E-6]//Has corrido detrás del balón toda la tarde.[R-4E-6]#Decirle que no lo ves>Lo ha respetado. También te ha sentado dos partidos.[R-4F-2]
El niño de la grada#Un niño lleva una pancarta: «Cambio camiseta por croquetas de mi abuela».#Dársela>Las croquetas han llegado al vestuario en una nevera azul. No han durado nada.[F7P3]#Saludarle de lejos>Te ha devuelto el saludo con las croquetas en la mano.[F2]
Derbi en la calle#Semana de derbi. El panadero, que es del otro equipo, te ha cobrado el pan con mala cara.#Seguirle la broma>Habéis apostado una barra. Llevas tres semanas desayunando gratis.[F5P2]#Cambiar de panadería>La nueva también es del otro equipo.[F-1]
Gol anulado#Has marcado y tras cuatro minutos de revisión lo anulan por una uña.#Encogerte de hombros>Has marcado otro cinco minutos después. Ese ha contado.[R6F6]#Seguir dándole vueltas>Has pasado el resto del partido mirando la pantalla.[R-4F-4]
El campo helado#Partido de copa en un pueblo, a dos bajo cero y con el césped de la época de tu abuelo.#Tomártelo en serio>Habéis pasado por los pelos. El pueblo os ha invitado a caldo.[R4F4E-4]#Reservarte>Os han tenido contra las cuerdas y mañana sale en todos los periódicos.[P-4R-3]
Descanso con gritos#Vais perdiendo y en el vestuario nadie se atreve a hablar.#Hablar tú>Has dicho cuatro frases. Habéis remontado.[P4G3F6]//Has dicho cuatro frases. Habéis perdido por más.[F-3]#Atarte las botas en silencio>Ha hablado el portero suplente. Bastante bien, por cierto.[R1]
El balón de la suerte#Alguien ha encontrado tu balón de cuando eras pequeño y lo vende por internet.#Comprarlo>Está desinflado y huele a garaje. Es perfecto.[F6]#Contarlo en una entrevista>Te lo ha regalado. Ahora hay tres personas más que dicen tener el verdadero.[P3F3]
Fuera de la lista#No estás en la lista del partido más bonito del año y te enteras por el grupo de mensajes.#Ir a preguntarlo>Era descanso. Te quería fresco para el siguiente.[R4E5]#Entrenar con rabia>El lunes siguiente has vuelto a la lista.[R6E-7]
Un himno cambiado#En un amistoso fuera, por megafonía ha sonado el himno equivocado y el estadio espera.#Aplaudir igual>La grada se ha puesto a aplaudir contigo. Ha quedado casi solemne.[P4F3]#Aguantar la risa>No la has aguantado. Hay fotos.[F4P-1]`,
  rugby: `
La melé que no avanza#Lleváis cinco minutos empujando en la misma melé y nadie cede.#Un último empujón>Han cedido ellos. Has visto las estrellas, pero desde arriba.[R6E-7S-1]#Jugar rápido por fuera>Les ha pillado a todos en el suelo.[R5F4]
Una oreja hinchada#La oreja se te ha puesto como una coliflor pequeña.#Ir al médico>Te la ha arreglado en diez minutos y con mucha ironía.[S2]#Llevarla con orgullo>Tu familia la ha bautizado.[S-1F3]
El tercer tiempo#Después de haceros polvo ochenta minutos, los rivales os esperan con comida.#Quedarte hasta el final>Has acabado cantando abrazos con quien te hizo el placaje.[F8E-4]#Saludar y marcharte>Han guardado tu plato. Con una nota.[F1E3]
Golpe en la cabeza#Un choque te ha dejado viendo doble unos segundos. El médico pregunta cómo estás.#Decir la verdad>Te ha sacado del campo. Era lo que tocaba.[S3R-1]#Decir que bien>Te has quedado y has entregado el balón al árbitro.[S-4R-5]
El campo es barro#Ha llovido tres días y ya no se distinguen las camisetas.#Jugar al pie>Patadas largas y a correr. Ha salido redondo.[R6F3]#Jugar a la mano>El balón parecía jabón.[R-3F2]
Capitán por un día#El brazalete está libre este domingo y te miran a ti.#Cogerlo>Has hablado con el árbitro con una educación que no te conocías.[G4R4]#Pasárselo a otro>Te lo ha agradecido con un placaje de menos.[F2]
La patada a palos#Última jugada, a cuarenta metros y con viento.#Patear>Entre los dos palos. Has dejado de oír.[R8F9P2]//Fuera por un palmo.[F-6R-2]#Jugar a la touch>Habéis ganado la línea y el ensayo. Más largo, mismo final.[R5F5]
Un rival más grande#Tu par te saca una cabeza y treinta kilos.#Placarlo abajo>Ha caído como un armario. Tú, debajo, pero ha caído.[R6S-1F4]#Esperar ayuda>Lo habéis parado entre tres. El rugby va de eso.[R3]
Botas prestadas#Se te ha roto la bota en el calentamiento y solo hay unas dos números mayores.#Jugar con ellas>Has perdido una en pleno ensayo. Ha valido igual.[F6R3]#Esperar a que traigan otras>Has entrado en el minuto veinte, con hambre.[R1]
Rugby en el cole#Un colegio te pide enseñar rugby a treinta niños.#Ir>Te han placado los treinta a la vez.[F7E-5P2]#Mandar un vídeo>Lo han visto. Preferían placarte.[P1]
Una tarjeta amarilla#Te han expulsado diez minutos por un placaje alto.#Pedir perdón al rival>Te ha dado la mano antes de que salieras.[P4F1]#Discutirla en la banda>Han sido diez minutos y tres puntos más en contra.[R-4P-2]
La camiseta del otro#Tu rival de siempre se retira y te ofrece cambiar la camiseta.#Cambiarla>La tuya le queda pequeña. Se la ha puesto igual.[F6P2]#Pedirle que la firme>Ha escrito: «Al que más me ha dolido».[F5]`,
  baloncesto: `
El último tiro#Quedan cuatro segundos, perdéis de uno y el balón te llega a ti.#Tirar>Limpia. La red casi no se ha movido.[R7F9P2]//Ha rodado por el aro y se ha salido.[F-6R-3]#Pasar al que está solo>La ha metido. Tu pase sale en todos los resúmenes.[R6G2F5]
Triple contra la rutina#El entrenador te reta: cien triples antes de irte a casa.#Aceptar>Has metido sesenta y uno. Mañana, más.[R6E-7]#Dejarlo para mañana>Mañana te ha pedido doscientos.[R1E-3]
El mate de la bandera#Contraataque, nadie por delante y el pabellón de pie.#Machacarla>El aro sigue temblando.[F7P3S-1]//Te has quedado colgando del aire. Han puesto música.[F-4P-2]#Dejar una bandeja>Dos puntos. Valen lo mismo.[R3]
Zapatillas rotas#Se te ha abierto la suela en mitad de un cuarto.#Seguir>Has terminado casi en calcetines y con catorce puntos.[R4S-1F4]#Pedir cambio>Has vuelto con zapatillas nuevas y ampollas nuevas.[R1S-1]
Defiende a la estrella#Te toca defender a quien mete treinta cada noche.#Pegarte como una sombra>Se ha quedado en once. No te ha dado las buenas noches.[R8E-7P2]//Treinta y cuatro. Lo has visto todo desde muy cerca.[E-7F-4]#Pedir ayuda al equipo>Entre todos, dieciocho.[R4]
Tiempo muerto#El entrenador ha dibujado una jugada que no entiende ni él.#Decirlo>Se ha reído, la ha borrado y habéis hecho la de siempre. Canasta.[R4F3]#Asentir>Cinco personas han ido a cinco sitios distintos.[R-4]
Los tiros libres#Dos tiros libres y toda la grada rival agitando churros de piscina.#Botar tres veces, como siempre>Los dos dentro. Alguien ha guardado el churro.[R5F3]#Mirarles y sonreír>Uno dentro y uno fuera. Bastante digno.[R1F2]
Partido en el barrio#En la cancha donde aprendiste hay un tres contra tres y falta uno.#Jugar>Un chaval de doce años te ha puesto un tapón. Lo cuenta cada día.[F8E-3P2]#Mirar desde la valla>Te han pedido que arbitres. Peor.[F2]
Una falta que no era#El árbitro te pita la quinta falta y ha sido a un compañero.#Salir sin decir nada>Lo ha visto luego en el vídeo y te ha pedido disculpas.[P3F1]#Decirle lo que piensas>Técnica, dos tiros y balón.[R-4P-3]
Cambio de número#Llega un veterano y quiere tu número.#Regalárselo>Te ha regalado un reloj y veinte años de consejos.[F5R3]#Quedártelo>Lleva el tuyo multiplicado por dos. Dice que juega el doble.[F2]
El rebote#Llevas tres partidos sin coger un rebote decente y te han puesto un vídeo.#Aprender a colocarte>No saltas más. Llegas antes.[R6E-4]#Saltar más fuerte>Has caído sobre un pie ajeno.[S-3R1]
La gira de noche#Tercer partido en cuatro días y tercera ciudad.#Dormir en cuanto puedas>Te has dormido en la camilla, en el autobús y en una rueda de prensa.[E6R2]#Enseñarles la ciudad a los nuevos>Has visto tres monumentos de noche. Muy bonitos, supones.[F5E-6]`,
  voleibol: `
El saque de partido#Punto de partido y te toca sacar.#Con todo>Directo. No la ha tocado nadie.[R7F8]//A la red. Se ha oído hasta en la calle.[R-3F-5]#Asegurar>La han devuelto fatal y la habéis cerrado.[R4F4]
Dedos en el bloqueo#Has parado un remate con dos dedos. Los dos se quejan.#Vendarlos y volver>Has bloqueado otros dos. Con los otros dedos.[R5S-2]#Salir a que los miren>Nada roto. Has vuelto en el siguiente set.[S1]
Defender lo imposible#El balón se va a la segunda fila de la grada.#Tirarte a por él>Lo has salvado y has aterrizado en unas palomitas.[R5F6S-1]#Dejarlo ir>El entrenador ha anotado algo en su libreta.[R-3]
La colocadora mira a otro lado#Hace tres partidos que no te llega un balón bueno.#Hablarlo a solas>No era nada personal. Era la rodilla. Ya te llegan.[R5F3]#Pedirlo a gritos>Te ha llegado uno. A la cara.[F-2]
Voley en la playa#Un torneo de arena te invita a jugar por parejas.#Apuntarte>Habéis quedado últimos y morenos.[F7E-5]#Decir que prefieres el pabellón>El pabellón tiene goteras. La playa, no.[F-1R1]
El set eterno#El tercer set va por 34 a 33 y nadie se acuerda ya del marcador.#Pedir tú el balón>Has cerrado el set. Te temblaban hasta las cejas.[R7E-6F6]#Confiar en el equipo>Lo ha cerrado la líbero, que no remata nunca.[F6]
Rodilleras de la suerte#Alguien ha lavado tus rodilleras de la suerte.#Jugar con ellas limpias>Has ganado igual. Se acabó el misterio.[F3R3]#No jugar hasta que huelan>Has llegado tarde al calentamiento oliendo a armario.[P-1F1]
Cambio de posición#Falta gente y te piden jugar de líbero, con otra camiseta y otras normas.#Probar>Has recibido todo lo que venía. Te lo han vuelto a pedir.[R6]//Has rematado por costumbre. No se puede.[R-3F2]#Decir que no>Lo ha hecho un juvenil. Muy bien, además.[R-2]
Un balón a la mesa#Tu remate ha tirado los papeles, la botella y el portátil de la mesa de anotadores.#Ayudar a recogerlo>El portátil funciona. El anotador te ha perdonado.[P3F2]#Pedir el punto>Era punto. El café también cuenta.[R3P-1]
La grada pequeña#Hoy hay veintitrés personas en la grada, y ocho son tu familia.#Jugar como en una final>Las veintitrés han vuelto con amigos.[R4F4P2]#Dejarte llevar>Tu tía lo ha notado.[F-3]
Vídeo del rival#El segundo entrenador tiene tres horas de vídeo del rival.#Verlas>Sabías dónde iba a rematar antes que nadie.[R7E-4]#Pedir el resumen>El resumen eran dos horas y media.[R3E-3]
Saludo en la red#El rival te ha dicho algo feo en la red justo antes del saludo.#Darle la mano igual>Se ha quedado sin nada que decir.[P4F2]#Pasar de largo>Te han fotografiado a ti. A él, no.[P-3]`,
  tenis: `
Bola de partido en contra#Estás a un punto de irte a casa.#Subir a la red>Volea ganadora. Has acabado ganando el partido.[R8F9P2]//Te ha pasado por la línea.[F-5]#Aguantar desde el fondo>Treinta y un golpes. El último, suyo a la red.[R6E-7F5]
La raqueta#Has fallado una bola fácil y la raqueta te pesa en la mano.#Respirar y mirar las cuerdas>Las cuerdas estaban bien. Tú, al minuto, también.[R5]#Estamparla>Multa, abucheo y una raqueta con forma de lazo.[P-5F1R-2]
Un silencio y un móvil#En pleno saque ha sonado un teléfono con música de verbena.#Reírte>Ha reído toda la pista. Saque directo.[F4P3R2]#Pedir silencio>Doble falta. El móvil ha vuelto a sonar.[R-3F-2]
Lluvia en la pista#Tres horas de retraso por lluvia, metido en un pasillo con tu rival.#Jugar a las cartas>Has perdido a las cartas y ganado el partido.[F5R3]#Ponerte los cascos>Te has dormido. Has salido con la marca de la toalla en la cara.[E4F1]
El recogepelotas#Una recogepelotas se ha mareado con el calor.#Darle tu agua y tu sombra>El público se ha puesto en pie.[P6F5]#Avisar al árbitro>La han atendido enseguida. Os ha saludado al final.[P2]
Cambio de superficie#Has pasado de tierra a hierba en cinco días.#Entrenar el doble>Ya no resbalas. Casi.[R6E-7]#Fiarte de tu saque>Primera ronda y a casa.[R-3F-3E3]
Un cruce con tu amigo#El sorteo te enfrenta a quien comparte contigo pista cada semana.#Ir a ganar>Has ganado y habéis cenado juntos. Ha pagado quien ha perdido.[R5F3]#Tomártelo con calma>Ha ganado él. Sin ninguna calma.[R-3F1]
Tu entrenador en la grada#Tu entrenador te hace señas que nadie entiende. Tú tampoco.#Hacerle caso igualmente>Resulta que quería decir «bebe agua». Ha servido.[R3S1]#Jugar a tu manera>Al final ha dicho que era justo eso.[R4]
La muñeca#Notas un pinchazo en la muñeca cada vez que golpeas de revés.#Parar una semana>Ha vuelto como nueva.[S4R-2]#Cambiar el golpe y seguir>Has inventado un revés feo que funciona.[R4S-3]
Partido a las dos de la mañana#El partido anterior se ha alargado y sales a pista a la una y media.#Salir a mil>Has ganado en una hora y media. Quedaban doscientos valientes en la grada.[R6E-7P3]#Proponer aplazarlo>Os lo han puesto a las once. Tampoco has dormido.[E-3]
Un golpe por debajo de las piernas#La bola te ha superado y solo queda un golpe absurdo.#Intentarlo>Ha entrado. Lo pondrán en tu biografía.[F8P4]//Te la has dado en la rodilla.[F1S-1]#Dejarla ir>El siguiente punto ha sido tuyo.[R2]
El circuito pequeño#Te piden jugar un torneo modesto en tu ciudad, gratis.#Jugarlo>Lleno por primera vez en quince años.[P5F6E-4]#Mandar raquetas para la escuela>Las usan niños que ya sacan mejor que tú.[P3F3]`,
  beisbol: `
La novena entrada#Última entrada, bases llenas y te toca batear.#Buscar la valla>Se ha ido al aparcamiento.[R8F9P3]//Tres veces al aire.[F-6R-3]#Tocar la bola corta>Ha entrado la carrera que hacía falta.[R6F5]
Una bola a la espalda#El lanzador te ha dado en la espalda. Dice que se le ha escapado.#Ir a primera y callar>Le has robado la segunda y la tercera.[R6F4]#Ir a preguntárselo>Han salido los dos banquillos. Mucho empujar chaquetas.[P-3E-3]
El guante viejo#El guante que usas desde niño se ha descosido.#Llevarlo a arreglar>Cuesta más que uno nuevo. No era una pregunta.[F5]#Estrenar uno>Se te han caído dos bolas fáciles. Hay que domarlo.[R-3]
Racha sin batear#Llevas veinte turnos sin tocar la bola y alguien propone cambiarte de calcetines.#Cambiarlos>Dos golpes seguidos. Los calcetines no se lavan más.[R5F4]#Ver vídeo>Bajabas el hombro. Era eso.[R7E-4]
Lluvia de pipas#El banquillo ha montado un concurso de pipas en mitad del partido.#Participar>Has quedado segundo y nadie se acuerda del resultado del partido.[F5R-1]#Pedir seriedad>Te han llenado el casco de cáscaras.[F-1R2]
El corredor#Has llegado a primera y ves al lanzador distraído.#Robar la base>A salvo, con medio campo en el pantalón.[R6F4]//Te esperaban con la bola en el guante.[R-3]#Quedarte>El siguiente la ha sacado del campo. Habéis entrado andando.[F3]
Doble jugada#Te llega una bola rapidísima con corredor en primera.#Lanzar a segunda>Dos fuera en dos segundos.[R6F4]#Asegurar uno>Uno fuera. Los puristas asienten.[R3]
El niño del guante#Un niño ha estirado el guante para coger tu bola fuera de límites y te ha quitado el eliminado.#Chocar con él>Es la foto del año.[P6F4]#Mirar al árbitro>El niño ha bajado el guante despacito. Te sientes fatal.[F-4P-2]
Viaje en autobús#Once horas de autobús por una avería del avión.#Organizar un campeonato de chistes>Ha ganado el conductor.[F5E-3]#Dormir>Te han pintado un bigote.[E4F1]
Cara a cara con un amigo#Lanza quien fue tu compañero de habitación tres años. Sabe todos tus defectos.#Cambiar de postura>No se lo esperaba. Doble.[R6F5]#Batear como siempre>Bola lenta abajo. Claro.[R-3]
La señal#No entiendes la seña que te hace el entrenador desde tercera.#Pedir tiempo y preguntar>Se estaba rascando.[F3R1]#Inventarla>Has hecho toque. Era quieto. Ha salido bien.[R3F3]
Homenaje#Retiran el número del jugador que te hizo querer jugar a esto.#Pedirle una foto>Te ha dicho que sigue tus partidos.[F8]#Darle las gracias en público>No ha quedado un ojo seco en el estadio.[F5P4]`,
  boxeo: `
El cara a cara#En el pesaje, tu rival te pega la frente y no parpadea.#Aguantarle la mirada>Ha parpadeado antes.[F4R3P2]#Sonreír>No sabía qué hacer con una sonrisa.[P3F3]
Cien gramos de más#Faltan dos horas para el pesaje y te sobran cien gramos.#Correr abrigado>Has dado el peso justo. Luego has comido despacio y feliz.[E-6R2]#Cortarte el pelo>Ha funcionado. El peluquero ya presume de ello.[F4]
Compañero de guantes#Quien entrena contigo hoy pega como si fuera el título.#Bajar el ritmo y hablarlo>Tenía un mal día. Os habéis ido a comer.[F3S1]#Seguirle>Habéis aprendido mucho los dos. Sobre todo a poner hielo.[R5S-3]
Revancha#Quien te ganó por un punto te ofrece la revancha.#Aceptarla>Las cuentas han quedado en paz.[R7F7G2E-6]//Otra vez por un punto. Ya es personal.[F-5E-6]#Seguir tu camino>Se ha hecho un silencio y luego otro rival.[R1]
Un gimnasio sin luz#Al gimnasio donde empezaste le han cortado la luz por no pagar.#Hacer una velada benéfica>Hay luz para tres años y goteras arregladas.[P6F6E-5]#Entrenar allí a oscuras>Has oído los golpes mejor que nunca.[R4F2]
El asalto que no recuerdas#Has acabado el combate de pie, pero te falta un trozo de la memoria.#Contárselo al médico>Un mes sin guantes. Ha hecho bien.[S5R-3]#No decir nada>Tu madre lo ha notado por teléfono. El médico, al día siguiente.[S-4F-3]
La música de salida#El organizador quiere elegir él la canción con la que sales.#Elegir la tuya>El pabellón entero la cantaba.[F5P3]#Dejarle>Has salido con una sintonía de anuncio de seguros.[P1F-2]
Doce por la mañana#Tu entrenador adelanta la carrera de las siete a las cinco.#Ir>Has visto amanecer cuarenta días seguidos.[R6E-5F2]#Negociar las seis>Ha aceptado, y ha añadido una cuesta.[R4E-5]
Un golpe bajo#El rival te ha dado por debajo del cinturón y el árbitro miraba el reloj.#Tomarte tu minuto>Has vuelto con la cabeza fría y las cuentas claras.[R5]#Devolvérselo>El árbitro ya no miraba el reloj.[P-4R-4]
La rosa del vestuario#Ha llegado una rosa sin tarjeta antes del combate.#Preguntar quién>Era de tu abuela. Quería que supieras que lo ve con un ojo cerrado.[F7]#Dejarla en la esquina>Ahora todos los rivales piden una.[F3P2]
Manos vendadas#El encargado de los vendajes está enfermo y te las tienes que vendar tú.#Hacerlo despacio>Te han quedado perfectas. Has tardado una hora.[R3]#Pedir ayuda al rival>Su esquina te ha prestado a alguien. Esto también es boxeo.[P5F4]
Clases a jubilados#Un centro de mayores quiere clases de boxeo sin golpes.#Darlas>Una señora de ochenta y uno tiene mejor juego de pies que tú.[F7P3]#Recomendar a alguien>Tu recomendado se ha quedado fijo. Está encantado.[P1]`,
  mma: `
La lona#Tu rival te ha llevado al suelo y pesa como un piano.#Buscar la salida con calma>Has salido por donde nadie esperaba.[R7E-4F3]#Aguantar hasta la campana>Cinco minutos mirando los focos.[R1E-6]
Un corte de peso#Quedan tres kilos y dos días.#Hacer caso al nutricionista>Has llegado con fuerzas y de mal humor, que es lo normal.[R5S1F-2]#Subir de categoría>Comes mejor y los rivales son más grandes.[F4R-2S2]
Provocaciones#Tu rival ha subido un vídeo riéndose de tu forma de entrenar.#No contestar>Ha subido tres más. Luego has contestado en la jaula.[R5P3]#Contestar con humor>Tu vídeo ha tenido el triple de visitas.[P5F3R-1]
Un arte nuevo#Un maestro de lucha te ofrece un mes en su academia, durmiendo en el suelo.#Ir>Has vuelto con la espalda rota y tres llaves nuevas.[R7E-8]#Traerlo a tu gimnasio>Duerme en tu sofá. Ronca en japonés.[R4F2]
La mano dolorida#Te duele la mano a dos semanas del combate.#Hacerte una placa>Solo está hinchada. Has peleado con cabeza.[S2R2]#Vendarla más>Has peleado con la otra.[S-4R1]
Combate de sustituto#Te ofrecen pelear en diez días por una baja.#Aceptar>Todo el mundo sabe ya tu nombre.[P6R4E-7]//Diez días eran pocos.[R-4E-7S-2]#Esperar tu momento>El sustituto ha durado un minuto.[F2R1]
El gesto#Has ganado y el rival sigue en el suelo.#Esperar a que se levante>Os habéis abrazado. Es la imagen de la noche.[P6F4]#Celebrarlo por todo lo alto>Te lo han recordado durante meses.[P-4F4]
Un entrenamiento a puerta abierta#Vienen cien aficionados a verte entrenar.#Dejar que prueben>Has enseñado cien veces el mismo agarre.[F5P4E-5]#Hacer lo tuyo>Han visto de verdad lo que cuesta.[R3P1]
La decisión dividida#Los jueces te han dado perdedor por la mínima. El público pita.#Darle la mano al ganador>Hasta él ha dicho que ha sido raro.[P5F-3]#Pedir una revisión>Tres semanas de papeles para lo mismo.[F-4E-2]
Miedo en el vestuario#Diez minutos antes de salir te tiemblan las manos.#Decirlo en voz alta>«A mí también», ha dicho todo el mundo.[F4R5]#Moverte sin parar>Has salido ya con el calentamiento de dos combates.[E-4R2]
Un tatuaje de la afición#Un seguidor se ha tatuado tu cara. Parece tu tío.#Hacerte una foto con él>Tu tío ya la tiene enmarcada.[F6P3]#Mandarle entradas>Ha ido con otro que lleva la oreja de tu rival.[P2F2]
Compañera de equipo en apuros#Alguien de tu equipo quiere dejarlo tras tres derrotas.#Entrenar a su lado>Ha ganado el siguiente. Tú también.[F6R3E-4]#Darle espacio>Ha vuelto en un mes, con otra cara.[F2]`,
  atletismo: `
Salida nula#Te has adelantado una centésima. Una más y estás fuera.#Salir con calma>Has salido el último y has llegado el primero.[R6F6]#Salir igual de rápido>Perfecta. No respirabas.[R7F6]//Nula. Al vestuario.[F-7R-3]
Viento a favor#Has hecho la marca de tu vida, pero el viento soplaba demasiado y no vale.#Apuntarla en tu cuaderno>Ahora sabes que está ahí.[R5F3]#Protestar al viento>No ha contestado.[F-2]
La vuelta de campana#En el último obstáculo se te ha enganchado el pie.#Levantarte y terminar>Has llegado con las rodillas raspadas y el estadio en pie.[P5F3S-1]#Retirarte>El entrenador te ha puesto la mano en el hombro. No hacía falta más.[F-4S1]
Pista a las seis#La única hora libre de la pista es a las seis de la mañana.#Ir>La compartes con un zorro. Corre más.[R6E-5F2]#Correr en el parque>Has hecho series entre patinetes y perros.[R3E-3]
Las zapatillas prohibidas#Han prohibido el modelo que mejor te iba.#Volver a las antiguas>Dos décimas más lento y mucho más tranquilo.[R1F1]#Probar otras cinco>Las quintas eran las buenas. Tu salón parece una tienda.[R5E-3]
Relevo#Te toca la última posta y el testigo llega con retraso.#Arriesgar en la entrega>Entrega perfecta. Has remontado dos puestos.[R7F6]//El testigo ha botado tres veces.[F-6R-3]#Asegurar>Terceros. Una medalla es una medalla.[R3F4]
Un dolor en el gemelo#El gemelo se ha quejado en la penúltima serie.#Parar ahí>Era solo una contractura. Mañana corres.[S3]#Hacer la última>Han sido tres semanas de parón.[S-5R-3]
Carrera popular#Te invitan a dar la salida de la carrera de tu barrio.#Correrla también>Has ido hablando con todos y has llegado a la hora de comer.[F7P3E-3]#Dar solo la salida>Has disparado antes de tiempo. Nadie se ha quejado.[P2F2]
El rival que ya no está#Tu rival de siempre ha dejado el atletismo.#Llamarle>Ahora entrena niños. Te ha pedido que vayas.[F5]#Seguir a lo tuyo>Las series se hacen más largas sin nadie a quien perseguir.[R-2F-2]
La centésima#Has perdido una medalla por una centésima.#Ver la foto una vez>Una. Y a entrenar.[R6F-2]#Ver la foto cien veces>La medalla sigue sin estar en ninguna.[F-6]
Doblete#Te clasificas en dos pruebas con cuarenta minutos entre una y otra.#Correr las dos>Dos finales y unas piernas de gelatina.[P4R4E-9]#Elegir una>Has salido con las piernas nuevas.[R6E-2]
Un récord antiguo#Estás a nada de batir un récord de tu ciudad de hace cuarenta años.#Ir a por él>Batido. Su dueño te ha mandado una botella.[F8P4G2]//Por tres centésimas, no.[F-3R2]#Buscarle a él antes>Te ha contado cómo lo hizo. Con otras zapatillas y un bocadillo.[F5R2]`,
  natacion: `
Gafas llenas de agua#Te has tirado y las gafas se te han llenado.#Nadar contando brazadas>Has tocado la pared en la brazada exacta.[R7F5]#Quitártelas al girar>Has perdido un segundo y la corchera.[R-3F-2]
El agua a dieciséis grados#Se ha roto la caldera de la piscina.#Entrar igual>Nunca habías nadado tan rápido.[R5E-5F2]#Gimnasio>Al menos allí había mantas.[R2]
Un bañador roto#Se ha rasgado el bañador en la cámara de salida.#Pedir uno a un rival>Te lo ha dejado. Habéis subido juntos al podio.[P4F5]#Coserlo con prisa>Ha aguantado ciento noventa y ocho metros de doscientos.[F2R1]
La calle ocho#Has pasado a la final con el peor tiempo y te toca la calle del rincón.#Salir a morir>Nadie te miraba. Has ganado.[R8F9P4]//Séptimo puesto y unas ganas enormes de otra.[R3E-6]#Nadar tu carrera>Quinto puesto y mejor marca personal.[R5F4]
Hombros cansados#Los hombros te crujen como una puerta vieja.#Fisioterapia y paciencia>Ya no crujen. Solo la puerta.[S4R-1]#Seguir sumando metros>Has perdido el estilo y luego los metros.[S-4R-2]
Cloro en el pelo#El pelo se te ha puesto verde a una semana de una sesión de fotos.#Ir así>La marca ha sacado una edición verde.[P4F4]#Teñírtelo>Ahora es marrón con ideas verdes.[F-1]
Un tramo de mar#Te invitan a una travesía en mar abierto.#Nadarla>Has llegado con una medusa de recuerdo y una sonrisa enorme.[F7E-6S-1]#Seguirla en barca>Te has mareado en la barca.[S-1F1]
El viraje#El vídeo dice que pierdes tres décimas en cada viraje.#Repetirlo mil veces>Ya ganas una.[R7E-6]#Nadar más fuerte entre virajes>Funciona, pero llegas con lo justo.[R3E-5]
Una clase para miedosos#Hay un grupo de adultos que nunca ha aprendido a nadar.#Ayudarles un mes>El día que se soltaron del borde lloró hasta el socorrista.[F8P4E-3]#Regalarles los gorros>Los llevan puestos hasta en la ducha.[P2F1]
Madrugar otra vez#Llevas doce años levantándote a las cinco y hoy no puedes.#Ir>Ha sido el mejor entrenamiento del mes.[R5E-5]#Quedarte en la cama>Has descubierto que existe el desayuno.[E6F4R-1]
La falsa salida del rival#Quien nada a tu lado se ha movido antes y no lo han visto.#Avisar al juez>Lo han comprobado. Tenías razón y mala prensa.[R2P-2]#Nadar>Le has ganado igual.[R5F6]
Relevo mixto#Os falta alguien para el relevo y te piden nadar un estilo que no es el tuyo.#Nadarlo>Has tragado media piscina y habéis sido terceros.[F6R2E-4]#Buscar a otra persona>Ha aparecido una juvenil que va a dar que hablar.[F2]`,
  ciclismo: `
La escapada#Quedan ochenta kilómetros y tres locos se han marchado por delante.#Irte con ellos>Os han cogido a doscientos metros. Tu nombre lo sabe ya todo el país.[P5E-8R3]//Has llegado en solitario. Ni te lo crees.[R9F9P5E-8]#Quedarte en el pelotón>Has llegado con piernas al esprint.[R4]
Un pinchazo#Has pinchado en el peor sitio y el coche está atrás.#Pedir la rueda a un compañero>Se la has devuelto en forma de cena.[R4F3]#Esperar al coche>Dos minutos muy largos.[R-4F-3]
Adoquines mojados#Llueve y el siguiente tramo es de adoquines.#Entrar en cabeza>Has visto por detrás cómo se caía medio pelotón.[R6E-3]#Ir a cola>Has esquivado a once y bebido barro.[R1E-3]
La puerta de un coche#Entrenando en carretera, alguien ha abierto la puerta sin mirar.#Frenar y hablarlo>Le has explicado cómo abrirla con la otra mano. Lo hace.[P2F1]#Esquivar y seguir>Has contado hasta mil.[F-2S-1]
Un gregario#El líder no puede más y te necesita en la subida.#Tirar de él>Ha ganado. Lo primero que ha dicho ha sido tu nombre.[G4F5E-8]#Buscar tu etapa>Has quedado cuarto y la cena ha sido fría.[R3F-3]
El maillot#Llevas por un día el maillot de líder.#Defenderlo>Tres días más. Tu madre lo ha enmarcado sin lavar.[P5F8E-6]#Disfrutarlo y soltarlo>Has saludado a todo el mundo desde primera fila.[F6P2]
Subida con niebla#No se ve ni la rueda de delante.#Subir a tu ritmo>Al salir de la niebla no había nadie delante.[R7F7]#Seguir a la moto>La moto también se había perdido.[F3R-2]
Hambre a media etapa#Se te ha olvidado comer y te están temblando las piernas.#Pedir comida al rival>Te ha dado medio plátano. El mejor de tu vida.[E3F3]#Aguantar>Has visto conejos que no estaban.[E-7R-4]
La contrarreloj#Mañana hay contrarreloj y tu manillar va un milímetro alto.#Cambiarlo>Los nervios han bajado también un milímetro.[R5]#Dejarlo>Has pensado en ese milímetro cuarenta y dos kilómetros.[R-1F-2]
Caída en el descenso#Te has ido al suelo en una curva y la carrera sigue.#Subirte a la bici>Has llegado con media camiseta y toda la carretera aplaudiendo.[P5S-3F3]#Esperar al médico>Nada roto. Mañana será otra etapa.[S1R-2]
Un niño en bici#Un niño con ruedines se ha puesto a tu altura en un entrenamiento y te reta.#Dejarte ganar>Ha levantado los dos brazos y se ha caído en un seto. Feliz.[F7]#Ganarle por poco>Quiere la revancha el martes.[F5R1]
El invierno#Tres grados, viento y cinco horas de plan.#Salir>No sentías los pies hasta marzo. Las piernas, sí.[R7E-6S-1]#Rodillo en casa>Cinco horas mirando una pared y una serie malísima.[R4E-4F-1]`,
  golf: `
Un putt de un metro#Un metro. Lo has metido diez mil veces. Hoy vale un torneo.#Tirar sin pensarlo>Dentro. Luego sí lo has pensado.[R7F8]//Ha dado la vuelta al hoyo y te ha mirado.[F-7R-3]#Pedir otra lectura>Había una caída mínima. Dentro.[R6F5]
La bola en el agua#Tu bola está medio hundida en la orilla.#Quitarte los zapatos y jugarla>Barro hasta la gorra y bola en el green.[F6P3R3]//Barro hasta la gorra.[F1R-3]#Penalizar>Un golpe menos y los calcetines secos.[R2]
Una regla rara#Has movido la bola sin querer y no lo ha visto nadie.#Decirlo>Un golpe de castigo y el respeto de todo el campo.[P7F2R-1]#Callarte>Había una cámara. Siempre hay una cámara.[P-8F-4]
Tu caddie no está de acuerdo#Tú ves un hierro siete. Tu caddie, un seis.#Hacerle caso>A medio metro. No ha dicho nada, muy alto.[R6F3]#Ir con el siete>Al búnker. Tampoco ha dicho nada.[R-3]
Un hoyo en uno#La bola ha botado dos veces y ha desaparecido.#Celebrarlo corriendo>Has corrido ciento sesenta metros gritando.[F10P4]#Fingir normalidad>Te ha durado hasta que has mirado dentro.[F9P2]
Viento de mar#En este campo la bola sale hacia la derecha y vuelve sola.#Jugar bajo>Feo y perfecto.[R6]#Jugar alto>Has conocido una playa muy bonita.[R-4F1]
Partido con empresarios#Te pagan por jugar con tres señores que no aciertan a la bola.#Animarles>Uno ha metido un putt y ha llorado.[P3F4E-3]#Jugar en serio>Has ganado por cuarenta y uno.[F1P-1]
El drive nuevo#Una marca te ofrece un palo que promete veinte metros más.#Usarlo>Veinte metros más. Hacia los árboles.[R-2F2]//Veinte metros más, y rectos.[R6]#Seguir con el tuyo>Os conocéis hace años. Se nota.[R3]
Un pájaro se lleva tu bola#Una gaviota ha cogido tu bola de la calle y se ha ido.#Reponerla y reírte>Te han hecho un dibujo animado.[F5P4]#Perseguirla>Ha ganado la gaviota.[F2E-3]
La espalda#El swing te da un latigazo al terminar.#Cambiar el gesto>Tres meses raros y una espalda nueva.[S4R-2]#Apretar los dientes>Un latigazo por cada golpe largo.[S-4R1]
Domingo en cabeza#Sales el último día con dos golpes de ventaja y no has dormido.#Jugar conservador>Has ganado por uno, sin hacer un solo golpe bonito.[R6F6]//Te han alcanzado en el dieciocho.[F-5]#Atacar cada bandera>Has ganado por cinco.[R7F8P3]//Dos bolas al agua en el doce.[F-6R-2]
Un campo público#El campo municipal donde aprendiste quiere cerrar.#Dar la cara por él>Sigue abierto y hay cola los sábados.[P6F6E-3]#Jugar allí una última vez>Has metido la última bola y te la has llevado.[F4]`,
  automovilismo: `
Safety car#Hay coche de seguridad y en el muro discuten si parar.#Parar>Gomas nuevas y seis coches por delante. Has pasado a los seis.[R7F6]#Quedarte fuera>Primero durante once vueltas. Luego, no.[P3R-1]
Un coche imposible#El coche se va de atrás en cada curva.#Darles datos a los ingenieros>A las tres de la mañana han encontrado la pieza.[R6E-5]#Adaptarte>Ya sabes conducir de lado.[R4E-3]
La radio#Te piden por radio que dejes pasar a tu compañero.#Dejarle pasar>El equipo te debe una. Y lo sabe.[G3F-3R2]#No oír bien>«Se corta», has dicho. No se cortaba.[P2F3R-3]
Lluvia repentina#Llueve en media pista y el sol brilla en la otra media.#Seguir con lisas>Han sido las tres vueltas más largas de tu vida. Has ganado veinte segundos.[R7E-5F5]//Trompo completo, muy elegante.[R-4F-3]#Entrar a por las de lluvia>Has salido justo cuando paraba.[R1F-1]
El simulador#Tienes ocho horas de simulador antes de un circuito nuevo.#Hacerlas>Te sabías hasta los árboles.[R6E-5]#Dar una vuelta andando>Has encontrado un bache que no salía en el simulador.[R4F3]
Un toque en la primera curva#Tu compañero y tú habéis llegado juntos a la primera curva. Demasiado juntos.#Pedir perdón antes de que pregunten>Os habéis reído en la cena. El jefe, no.[F2P2]#Ver primero el vídeo>Era culpa de los dos. El vídeo lo ha visto todo el mundo.[P-2R-1]
El casco#Tu casco lleva el dibujo que te hizo tu sobrina: un pez con ruedas.#Correr con él>El pez ya tiene club de fans.[F6P4]#Guardarlo y llevar el del patrocinador>Lo ha preguntado por teléfono. Has cambiado de casco.[F2P1]
Ampollas en los neumáticos#Las ruedas se deshacen y quedan nueve vueltas.#Cuidarlas>Has cruzado la meta casi sobre los cables.[R7G2]#Apretar>Parada de más y décimo puesto.[R-3F-3]
La pole#Última vuelta de clasificación y vas en morado en los dos primeros sectores.#Ir a por ella>Por ocho milésimas.[R8F9P3]//Has tocado el muro en la última curva.[F-6R-2]#Asegurar la vuelta>Tercero, con el coche entero.[R3F2]
Mecánico lesionado#Quien cambia tu rueda trasera se ha hecho daño en la mano.#Esperar con él en la enfermería>El equipo entero ha tomado nota.[F4G3]#Mandarle un mensaje>Ha contestado con la otra mano.[F1]
Coche de calle#Te ha parado la policía por ir demasiado despacio.#Explicarlo>Les has firmado la libreta. La de multas, no.[F4P1]#Asentir>«Un poco más de alegría», te han dicho. A ti.[F5]
Karts con niños#Una pista de karts te invita a correr contra diez críos de ocho años.#Ir>Has quedado sexto. Había nivel.[F8P3]#Enviar un casco firmado>Lo sortean cada año y siempre gana el dueño.[P2F1]`,
  motociclismo: `
Una rueda delante#Última vuelta y vas pegado a la rueda del líder.#Lanzarte por dentro>Has ganado por una rueda. Exactamente.[R8F9P3]//Os habéis ido largos los dos.[F-5R-2]#Esperar su error>No lo ha cometido. Segundo puesto y mucho aprendido.[R4]
Caída en los entrenamientos#Has salido volando en una curva lenta, delante de todos.#Volver con la segunda moto>Has hecho tu mejor vuelta del fin de semana.[R6S-2F4]#Dejarlo por hoy>El hielo también es entrenamiento.[S2]
El mono roto#El mono tiene un agujero en el codo a veinte minutos de salir.#Cinta americana>Ha quedado hasta bonito.[F4R2]#Pedir uno prestado>Llevas el nombre de otro en la espalda. Ha ganado muchos puntos.[P2F3]
Suspensiones#Tu mecánico propone un ajuste que nadie ha probado.#Probarlo>La moto parece otra. Mejor.[R7F4]//La moto parece otra. Una lavadora.[R-4]#Dejarla como está>Ya sabes de qué pie cojea.[R2]
Chispas de rodilla#Te salen chispas en una curva y la foto da la vuelta al mundo.#Enmarcarla>Está en el salón. Tu madre la ha tapado con una planta.[F6P4]#Revisar la trazada>Ibas demasiado cerrado. Ya no hay chispas, hay décimas.[R6]
Salida desde el fondo#Un problema eléctrico te manda a salir el último.#Remontar a lo loco>Dieciséis adelantamientos. Has dejado de contarlos.[R7P5E-6]//Dos adelantamientos y grava.[F-4S-2]#Ir uno a uno>Décimo, sin un solo susto.[R4E-3]
Lluvia en Mugello#Llueve, resbala y tú siempre has odiado la lluvia.#Fiarte de las manos>Ya no la odias. Podio.[R7F8]#Rodar para acabar>Has sumado cuatro puntos y ningún golpe.[R3S1]
Una clavícula#La clavícula te molesta a cada bache y el domingo hay carrera.#Correr>Has puntuado con un brazo y medio.[R3S-4P3]#Quedarte en el muro>Has visto cosas en los demás que nunca habías visto.[S4R3]
El vuelta de honor#Has ganado en casa y un aficionado salta con una bandera.#Subirla a la moto>La vuelta ha durado un cuarto de hora.[F9P4]#Saludar sin parar>Ha corrido detrás hasta la meta.[F5]
Compañero de box#Tu compañero ha pedido ver tus datos.#Enseñárselos>Él te ha enseñado los suyos. Los dos corréis más.[R5G2]#Guardártelos>Ha puesto una pared en mitad del box. De verdad.[F-3R1]
Moto de calle#Un repartidor te reconoce en un semáforo y acelera en vacío.#Reírte y dejarle salir>Lo cuenta como su primera victoria.[F6P2]#Saludar con la mano>Se le ha calado.[F4]
Escuela de minimotos#Diez niños esperan que les enseñes a frenar.#Enseñarles>Lo más difícil ha sido que dejaran de acelerar.[F7P3E-3]#Enseñarles a caerse>Es lo primero que se aprende. Te lo agradecerán.[F5P2]`,
  invierno: `
Niebla en la bajada#No se ve la siguiente puerta y el juez pregunta si sales.#Salir de memoria>La habías bajado mil veces con los ojos cerrados. Hoy ha servido.[R7F6]//Te has saltado una puerta que no existía en tu memoria.[R-3F-3]#Pedir esperar>Cuarenta minutos de té y luego sol.[R3E2]
Cera equivocada#La nieve ha cambiado y la cera que llevas es para otro día.#Cambiarla deprisa>Has salido con las manos negras y los esquís volando.[R6E-2]#Salir así>Ha sido como esquiar sobre pan.[R-4F-2]
Un alud pequeño#Han cerrado la pista de entrenamiento por riesgo de nieve suelta.#Respetar el cierre>Por la tarde ha bajado media ladera. Buena decisión.[S2P2]#Quejarte al jefe de pista>Te ha enseñado la foto de la ladera. Te has callado.[F-1]
El salto#El viento cambia justo cuando estás arriba del trampolín.#Esperar la bandera verde>El mejor salto del día.[R7F6]#Lanzarte ya>Has aterrizado corto y de pie, que ya es mucho.[R1S-1]
Dedos helados#No sientes los dedos desde hace un cuarto de hora.#Entrar a calentarte>Duelen al volver. Es buena señal.[S2]#Terminar la serie>Han tardado dos días en volver a ser tuyos.[S-3R3]
Verano sin nieve#Es julio y toca entrenar con ruedas en el asfalto.#Ir>Los turistas te graban. Tú sudas con casco.[R5E-5F1]#Volar a un glaciar>Nieve en agosto y la cara quemada.[R6E-3S-1]
La avería del telesilla#Llevas cincuenta minutos colgando en una silla con un desconocido.#Hablar con él>Era quien diseña las pistas. Te ha contado un secreto de la tercera curva.[R5F4]#Mirar el paisaje>Muy bonito los primeros diez minutos.[F1E-2]
Esquí roto#Se te ha partido un esquí a mitad de carrera.#Llegar con uno>Has cruzado la meta a la pata coja entre aplausos.[P6F5]#Bajar andando>Te han ofrecido chocolate en tres casas.[F3]
Un ciervo en la pista#Un ciervo cruza la pista cuando vas a cien por hora.#Abrirte y evitarlo>Los dos estáis bien. Él, más tranquilo.[P3F2]#Frenar en seco>Has dejado una zanja que lleva tu nombre.[F2S-1]
La puerta de salida#El pitido, tres, dos, uno, y tienes una bota mal cerrada.#Salir igual>Has bajado con el pie bailando. Séptimo puesto.[R2F1]#Pedir repetir>Te lo han concedido. Has bajado con rabia.[R5]
Tu pueblo con nieve#En el pueblo de tu familia ha nevado por primera vez en veinte años.#Ir con los esquís>Has bajado la calle de la iglesia con el alcalde detrás en una bandeja.[F9P3]#Pedir vídeos>Te ha llegado uno de tu abuelo en una bolsa de basura. Sin frenos.[F5]
Fisio de montaña#La rodilla cruje al bajar escaleras.#Reforzarla todo el verano>Ya solo crujen las escaleras.[S4R2E-4]#Ponerle una rodillera y seguir>La rodillera es nueva. La rodilla, no.[S-3R2]`,
  solo: `
Solo contra todos#Hoy no hay banquillo ni compañeros: si sale mal, es cosa tuya.#Repetirte que has entrenado>Lo habías hecho. Se ha notado.[R5F3]#Llamar a casa>Han hablado de la lavadora. Era justo lo que necesitabas.[F6R2]
Maleta perdida#Tu material se ha quedado en otro aeropuerto y compites mañana.#Pedir prestado>Te han prestado lo mejor que tenían, y era tu rival directo.[P3F4R2]#Comprar lo básico>Has competido con cosas que olían a nuevo.[R-2F-1]
Un patrocinador indeciso#Quien paga tus viajes duda si seguir el año que viene.#Enseñarle tus resultados>Se queda dos años más.[R3F5G2]#Invitarle a verte>Ha gritado más que tu familia.[P2F4]
El hotel del ascensor#Sexta semana durmiendo en hoteles y hoy el ascensor hace ruido toda la noche.#Bajar a recepción>Te han cambiado a una habitación con vistas a un muro. Silencioso.[E5]#Contar viajes>Doscientos catorce. Los has contado todos.[E-6F1]
Preparador nuevo#Tu preparador se marcha y te recomienda a alguien con métodos raros.#Probar>Has bailado, has hecho equilibrios y ahora corres más.[R7E-3]//Has bailado. Punto.[R-2F2]#Buscar a alguien clásico>Pesas, silbato y nada de bailar.[R3]
El himno#Te han subido al podio y te tiemblan los labios.#Cantar>Desafinas muchísimo. A nadie le ha importado.[F7P3]#Mirar al frente>Una lágrima se ha escapado sola.[F6P2]
Domingo sin nada#Es el primer domingo libre en cuatro meses.#No hacer absolutamente nada>Has mirado una planta durante una hora. Muy bien.[E8F4]#Ver competir a los demás>Descansar, descansar, no has descansado.[R3F2]
Una carta de alguien pequeño#Una niña te escribe que ha empezado a practicar por ti.#Contestarle a mano>Ha llevado la carta a clase. Dos veces.[F8P2]#Invitarla a un entrenamiento>Te ha corregido la postura.[F7P3]`,
};

const CLAVES = { R: 'rendimiento', E: 'energia', F: 'felicidad', P: 'reputacion', G: 'prestigio', S: 'salud' } as const;
const efectos = (t: string): Efecto => Object.fromEntries([...t.matchAll(/([REFPGS])(-?\d+)/g)].map(([, k, n]) => [CLAVES[k as keyof typeof CLAVES], Number(n)]));
/** Los títulos de sus cuadros, por acontecimiento. */
export const TITULOS_CANCHA: Record<string, string> = {};
/** Los acontecimientos propios de cada deporte. No se repiten hasta pasados muchos años. */
export const CANCHAS: FichaSuceso[] = Object.entries(LINEAS).flatMap(([deporte, texto]) => texto.trim().split('\n').map((linea, i) => {
  const [titulo, que, ...opciones] = linea.split('#') as [string, string, ...string[]], id = `cancha-${deporte}-${i + 1}`;
  TITULOS_CANCHA[id] = titulo;
  const f = elige(id, 18, 45, que, opciones.map((o) => { const [t, r] = o.split('>') as [string, string]; return [t, ...r.split('//').map((x): [number, string, Efecto] => { const [, dicho, e] = /^(.*)\[(.*)\]$/.exec(x)!; return [1, dicho!, efectos(e!)]; })]; }) as Parameters<typeof elige>[4], { si: 'deportePro', peso: 3, repetirTras: 11 });
  return { ...f, deporte: deporte as DeporteId | 'solo' };
}));
