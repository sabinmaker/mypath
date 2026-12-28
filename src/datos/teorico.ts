import type { Pregunta } from './examenes';

/** Una pregunta por línea: texto | buena | mala | mala | dibujo. */
const leer = (t: string): Pregunta[] => t.trim().split('\n').map((l) => { const [texto, buena, ...otras] = l.split('|').map((x) => x.trim()) as [string, string, string, string, string?]; return { texto, opciones: [buena, otras[0]!, otras[1]!], ...(otras[2] && { dibujo: otras[2] }) }; });

export const MAS_TIERRA = leer(`
¿Qué te obliga a hacer esta señal?|Detenerte del todo, venga alguien o no|Reducir y pasar si no viene nadie|Tocar el claxon antes de pasar|stop
¿Qué indica esta señal?|Que cedas el paso a quien circula por la otra vía|Que tienes preferencia|Que hay un cruce sin prioridad|ceda
¿Puedes entrar por aquí?|No, la entrada está prohibida|Sí, si vas despacio|Solo si vives en la calle|entrada
¿Qué significa esta señal?|Prohibido circular a cualquier vehículo|Aparcamiento libre|Final de prohibiciones|circular
¿A qué velocidad puedes ir como mucho?|A 50|A 60 si no hay tráfico|A la que quieras, es un consejo|v50
¿Qué ocurre a partir de esta señal?|No puedes pasar de 30|Tienes que ir a 30 como mínimo|Faltan 30 kilómetros|v30
¿Qué significa esta señal?|Se acaba el límite de velocidad que había|Empieza una autopista|Prohibido ir a menos de 50|fin50
¿Qué no puedes hacer a partir de aquí?|Adelantar|Girar|Parar|adelantar
¿Qué te prohíbe esta señal?|Girar a la izquierda|Girar a la derecha|Seguir recto|noizq
¿Qué te prohíbe esta señal?|Dar la vuelta para ir en sentido contrario|Girar a la derecha|Aparcar|novuelta
¿Puedes dejar el coche aparcado aquí?|No|Sí, por la noche|Sí, con las luces puestas|noaparcar
¿Qué no puedes hacer junto a esta señal?|Ni parar ni estacionar|Estacionar, pero sí parar|Pasar por la calle|noparar
¿Qué te obliga a hacer esta señal?|Seguir por donde indica la flecha|Mirar a la derecha|Ceder el paso a la derecha|derecha
¿Qué te vas a encontrar?|Una rotonda|Una zona peatonal|Un punto de reciclaje|glorieta
¿Para quién es este camino?|Para bicicletas|Para motos|Para peatones|carrilbici
¿De qué avisa esta señal?|De un paso de peatones cercano|De una zona de juegos|De una escuela de conducir|peatones
¿De qué avisa esta señal?|De que puede haber niños cerca|De un parque acuático|De una zona sin coches|ninos
¿Qué hay delante?|Una curva peligrosa a la derecha|Una calle cortada|Un desvío obligatorio|curva
¿Qué hay delante?|Varias curvas seguidas|Una carretera de montaña cortada|Una pista de pruebas|curvas
¿De qué avisa esta señal?|De que el suelo puede resbalar|De curvas para derrapar|De un taller cercano|resbala
¿Qué te vas a encontrar?|Obras en la carretera|Una playa|Un mirador|obras
¿Qué pasa con la calzada más adelante?|Se estrecha|Se ensancha|Se acaba|estrecha
¿De qué avisa esta señal?|De animales sueltos que pueden cruzar|De un zoológico|De una granja que se visita|animales
¿Qué hay delante?|Un semáforo|Una discoteca|Un cruce sin señales|tresluces
¿Qué hay delante?|Un cruce de vías de tren sin barrera|Una estación|Un museo del ferrocarril|tren
¿Qué indica esta señal?|Un cruce en el que mandan las normas de prioridad|Un hospital|El final de la calle|cruce
¿Qué indica esta señal?|Que la pendiente baja mucho|Que la carretera sube|Que hay un diez por ciento de descuento en peajes|baja
¿Qué indica esta señal?|Tienes prioridad en los cruces|Hay un cambio de sentido|Se acaba la ciudad|prioridad
¿Qué indica esta señal?|Un aparcamiento|Una parada de policía|Un puerto|parking
¿Qué indica esta señal?|Que hay un hospital cerca|Que hay un hotel|Que hay un helipuerto|hospital
¿Qué indica esta señal?|Que la calle no tiene salida|Que hay un cruce en forma de T|Que hay un puente|sinsalida
¿Qué indica esta señal?|Un paso de peatones aquí mismo|Una salida de garaje|Una zona de baile|cebra
¿Qué indica esta señal?|Calle de un solo sentido|Subida fuerte|Vía rápida|unsentido
¿Qué indica esta señal?|Que empieza una autopista|Que hay un túnel|Que hay un puente|autopista
¿Qué indica esta señal?|Una gasolinera|Un cajero|Un taller|gasolina
¿Qué haces con el semáforo así?|Detenerte y esperar|Pasar si no viene nadie|Pasar solo si giras|srojo
¿Qué haces con el semáforo así?|Parar si puedes hacerlo sin peligro|Acelerar siempre|Pitar y pasar|sambar
El semáforo está así, pero la calle de delante está atascada.|Esperas antes del cruce|Entras y te quedas en medio|Pitas para que avancen|sverde
Se enciende este testigo rojo.|Paras el motor en cuanto puedas: falta presión de aceite|Echas gasolina|Bajas las ventanillas|taceite
Se enciende este testigo rojo.|El motor se ha calentado demasiado: paras y dejas que se enfríe|Hace buen tiempo|Falta agua en el limpiaparabrisas|ttemp
Se enciende este testigo mientras conduces.|La batería no se está cargando|Llevas la radio muy alta|El coche es eléctrico|tbateria
Se enciende este testigo.|Hay algo mal en los frenos o el de mano está puesto|Has frenado muy bien|Hay que cambiar una bombilla|tfreno
Este testigo está encendido.|Te queda poco combustible|El depósito está lleno|Se ha abierto el maletero|tgasolina
Este testigo se queda encendido al arrancar.|Alguien no lleva el cinturón|Hay una puerta abierta|El airbag ha saltado|tcinturon
Una línea continua separa los dos sentidos.|No puedes pisarla ni cruzarla|Puedes cruzarla para adelantar|Solo vale de noche|continua
La línea de tu lado es discontinua.|Puedes adelantar si hay sitio y nadie de frente|No puedes adelantar nunca|Tienes que cambiar de carril|discontinua
En una rotonda, ¿quién tiene preferencia?|Quien ya está dentro|Quien entra|Quien va más deprisa
¿Cuándo pones el intermitente en una rotonda?|Antes de salir|Al entrar, siempre a la izquierda|Nunca
¿Por dónde se adelanta, donde se circula por la derecha?|Por la izquierda|Por la derecha|Por donde haya sitio
En un cruce sin señales, ¿a quién cedes el paso?|A quien viene por tu derecha|A quien viene por tu izquierda|A nadie
Un agente te hace parar con el semáforo en verde.|Paras: manda el agente|Sigues: manda el semáforo|Bajas del coche a preguntar
¿Qué manda más si se contradicen?|Las indicaciones de un agente|Las señales pintadas en el suelo|El navegador
El navegador te dice que gires por una calle prohibida.|No giras y buscas otro camino|Giras, el mapa sabe más|Giras despacio
¿Cómo viaja un bebé en el coche?|En su silla, bien sujeta|En brazos de alguien|En el asiento de delante, sin nada
Un autobús escolar ha parado y bajan niños.|Reduces y estás pendiente|Lo adelantas deprisa|Pitas
Llevas un perro en el coche.|Va sujeto o en su transportín|Va en tus piernas|Va con la cabeza fuera, suelto
Vas a aparcar junto a una boca de incendios.|Buscas otro sitio|Aparcas un momento|Aparcas si es de noche
¿Puedes aparcar en una plaza para personas con discapacidad sin tarjeta?|Nunca|Cinco minutos|Si hay otra libre
¿Qué se comprueba en las ruedas?|La presión y el dibujo|Solo que estén limpias|La marca
¿Qué pasa si las ruedas van con poca presión?|El coche gasta más y frena peor|Agarra mejor siempre|Nada
¿Cuándo se mira la presión de las ruedas?|Con las ruedas frías|Después de un viaje largo|Solo al cambiarlas
Pasas por un charco profundo y el volante se queda flojo.|Levantas el pie y sujetas el volante recto|Frenas a fondo|Giras con fuerza
Tras cruzar un charco grande, ¿qué compruebas?|Que los frenos responden|El cuentakilómetros|La radio
Hay hielo en la calzada.|Vas despacio y sin movimientos bruscos|Frenas fuerte para probar|Aceleras en las cuestas
Bajas un puerto largo.|Usas una marcha corta para no quemar los frenos|Bajas en punto muerto|Vas frenando sin parar
Sales de un túnel con viento fuerte.|Sujetas bien el volante|Lo sueltas un poco|Aceleras
El sol te da de frente y no ves bien.|Reduces y bajas el parasol|Sigues igual, será un momento|Cierras un ojo
Has parado en el arcén por una avería.|Señalizas y te pones a salvo fuera de la calzada|Esperas de pie detrás del coche|Arreglas el coche en el carril
¿Qué te pones al salir del coche averiado en una carretera?|El chaleco reflectante|Las gafas de sol|Nada
Un vehículo de emergencia viene de frente en una calle estrecha.|Te apartas donde puedas y paras|Sigues: llegabas antes|Das marcha atrás a toda velocidad
¿Qué número se llama en casi toda Europa en una emergencia?|El 112|El 100 20|El del seguro
Alguien está herido y consciente tras un accidente.|No lo mueves salvo peligro y esperas ayuda|Le das agua y lo sientas|Lo llevas en tu coche
Un motorista herido lleva el casco puesto.|No se lo quitas|Se lo quitas enseguida|Se lo aflojas y lo giras
¿Qué efecto tiene el alcohol aunque sea poco?|Tardas más en reaccionar|Ves mejor de noche|Ninguno
Tomas una medicina que da sueño.|Preguntas o lees si puedes conducir, y si no, no conduces|Conduces con la ventanilla abierta|Tomas la mitad
¿Cada cuánto conviene parar en un viaje largo?|Cada dos horas más o menos|Cada seis horas|Solo para echar gasolina
Quien va detrás se pega mucho a tu coche.|Sigues con calma y dejas que te adelante|Frenas de golpe|Aceleras
Alguien te insulta desde otro coche.|No contestas y sigues|Le cortas el paso|Bajas en el semáforo
¿Cuándo se usa el claxon?|Para evitar un accidente|Para saludar|Cuando hay atasco
Vas a cambiar de carril. ¿Qué haces?|Miras espejos y ángulo muerto, y señalizas|Señalizas y te cambias a la vez|Miras solo el espejo de dentro
¿Qué es el ángulo muerto?|Lo que los espejos no enseñan|Una curva sin salida|El hueco del maletero
Conduces detrás de una moto.|Dejas la misma distancia o más que con un coche|Puedes ir más cerca|La adelantas por el mismo carril
Sales marcha atrás de un garaje.|Vas muy despacio y cedes a todo el mundo|Pitas y sales|Sales rápido para estorbar menos
¿Cuándo encienden las luces los coches en un túnel?|Siempre|Solo si es largo|Solo si es de noche
Un camión te tapa la vista en un cruce.|Esperas hasta ver bien|Avanzas y ya mirarás|Lo adelantas
Llegas a un paso a nivel y suena la campana.|Te detienes|Cruzas rápido|Cruzas si no ves el tren
¿Qué documento tienes que poder enseñar al conducir?|El carné|La factura del coche|El libro de instrucciones
Vas en moto. ¿Qué llevas siempre?|Casco abrochado|Casco en el brazo|Solo gafas
En una moto, ¿con qué se frena mejor?|Con los dos frenos, sin brusquedad|Solo con el de atrás|Con los pies
Quien te acompaña en la moto se inclina al revés en las curvas.|Le explicas que debe acompañar el movimiento|Vas más deprisa|Te inclinas el doble
El coche de delante enciende las cuatro luces intermitentes.|Reduces: puede haber un atasco o un problema|Lo adelantas enseguida|Le haces luces
Tienes que dejar pasar a una fila de patos.|Paras si puedes hacerlo sin peligro|Pitas y sigues|Los rodeas por el carril contrario
Un ciclista saca el brazo izquierdo.|Va a girar a la izquierda|Te saluda|Quiere que lo adelantes
Tu coche tiene un maletero muy cargado.|Tardas más en frenar|Frenas antes|No cambia nada
Se te cala el coche en un cruce.|Respiras, arrancas y sales con cuidado|Bajas a empujar sin avisar|Lo dejas ahí
`);

export const MAS_AGUA = leer(`
¿Qué indica esta boya al entrar en un puerto europeo?|Que la dejes a babor, a la izquierda|Que la dejes a estribor|Que puedes amarrar en ella|broja
¿Qué indica esta boya al entrar en un puerto europeo?|Que la dejes a estribor, a la derecha|Que la dejes a babor|Que el agua es poco profunda|bverde
¿Qué indica esta boya?|Un peligro aislado debajo|Una zona para fondear|El centro del puerto|baislado
¿Qué indica esta boya?|Aguas navegables alrededor|Peligro de rocas|Zona de pesca|bsegura
¿Qué señala esta boya?|Una zona especial, como la de baño|La entrada del puerto|Un barco hundido|bamarilla
¿Qué significa esta bandera?|Hay buceadores debajo: no te acerques|Se vende el barco|Todo va bien a bordo|bbuzo
¿Qué hace este nudo?|Una gaza que no se cierra sola: el as de guía|Un adorno|Une dos cabos de distinto grosor|nudo
¿Qué es la popa?|La parte de atrás|La parte de delante|El mástil
¿Qué lado es babor si miras hacia delante?|El izquierdo|El derecho|El de abajo
¿De qué color es la luz del lado derecho de un barco?|Verde|Roja|Amarilla
¿De qué color es la luz de la popa?|Blanca|Azul|Roja
¿Qué es un nudo cuando se habla de velocidad?|Una milla marina por hora|Un kilómetro por hora|Un metro por segundo
¿Qué es el calado?|Lo que se hunde el barco en el agua|Lo que mide de largo|Lo que pesa
¿Qué es la eslora?|El largo del barco|El ancho del barco|La altura del mástil
¿Qué es la manga?|El ancho del barco|El largo del barco|Un tipo de vela
Un velero y tú vais a motor y os acercáis.|Te apartas tú|Se aparta el velero|Aceleras y pasas antes
Alcanzas a otro barco por detrás.|Te apartas tú, sea cual sea|Se aparta él|Le pides que pare
Un barco grande navega por un canal estrecho.|No le cortas el paso|Tienes preferencia por ser más pequeño|Cruzas por delante
¿Qué se dice por radio en caso de peligro de muerte?|Mayday, tres veces|Hola, tres veces|Cambio y corto
¿Qué canal de radio se escucha para emergencias?|El 16|El 99|Ninguno
Alguien cae al agua de noche.|Lanzas aro y luz y no lo pierdes de vista|Apagas las luces|Lo buscas cuando amanezca
¿Cómo te acercas a quien ha caído al agua?|Despacio y con el motor parado al llegar|A toda velocidad|De popa con la hélice en marcha
Huele a gasolina en la bodega.|Ventilas y no arrancas|Arrancas para que se vaya|Enciendes un mechero para ver
¿Qué haces antes de arrancar un motor de gasolina interior?|Ventilar el compartimento|Tocar la bocina|Subir el ancla
¿Cuánta cadena o cabo se suelta al fondear?|Varias veces la profundidad|Justo la profundidad|La mitad
El ancla no agarra y el barco se mueve.|La levantas y vuelves a fondear|Sueltas el timón|Te vas a dormir
Va a cambiar el viento y estás fondeado cerca de rocas.|Te vas a un sitio más abrigado|Esperas a ver|Atas un cabo a las rocas
¿Cómo se entra en una ola grande?|En ángulo y despacio|De lado|Lo más rápido posible
¿Qué dice la marea?|Cuánto sube y baja el agua|La temperatura del mar|Dónde hay peces
La niebla te rodea.|Reduces, enciendes luces y haces señales de sonido|Vas más deprisa para salir|Apagas el motor y duermes
¿A quién le dejas dicho por dónde vas a navegar?|A alguien en tierra|A nadie, es más bonito|Al primer barco que veas
¿Qué haces cerca de delfines?|Mantienes la distancia y no los persigues|Los sigues de cerca|Les das de comer
¿Qué llevan los niños en cubierta?|El chaleco puesto|El chaleco cerca|Un flotador de playa
¿Qué se hace al amarrar con viento?|Preparar cabos y defensas antes de llegar|Llegar rápido|Saltar al muelle en marcha
¿Para qué sirven las bengalas?|Para pedir socorro|Para celebrar|Para ver el fondo
`);

export const MAS_AIRE = leer(`
¿De dónde viene el viento según esta manga?|De la izquierda, y sopla con fuerza|No hay viento|De arriba|manga
¿Qué te dicen estas luces junto a la pista?|Que vas bien de altura|Que vas muy bajo|Que la pista está cerrada|papi
¿Qué te dicen estas luces junto a la pista?|Que vas demasiado bajo|Que vas demasiado alto|Que puedes aparcar|papibajo
¿Qué significa el número 27 de esta pista?|Que apunta hacia el oeste|Que mide 27 metros|Que es la pista número 27|pista27
¿Qué significa esta marca en la pista?|Que está cerrada|Que hay que aterrizar justo ahí|Que es para helicópteros|pistax
¿Quién aterriza aquí?|Los helicópteros|Los heridos|Los aviones pequeños|heli
¿Qué instrumento es este?|El horizonte artificial|El reloj de combustible|La brújula|horizonte
¿Qué pasa si un ala pierde sustentación?|El avión entra en pérdida|El avión sube solo|Nada, tiene dos
Estás a punto de entrar en pérdida.|Bajas el morro y das potencia|Subes más el morro|Paras el motor
¿Qué hacen los flaps?|Permiten volar más despacio al aterrizar|Frenan las ruedas|Mueven el avión en tierra
¿Qué mueve el timón de cola?|El morro a derecha e izquierda|El tren de aterrizaje|La hélice
¿Qué hacen los alerones?|Inclinan el avión|Dan potencia|Suben la temperatura
¿Qué pasa en un día de mucho calor?|El avión necesita más pista|El avión sube mejor|No cambia nada
¿Qué pasa cuanto más alto está el aeródromo?|El aire es más fino y el avión rinde menos|El motor va mejor|Se aterriza más despacio
¿Qué se le dice a la torre lo primero?|Quién eres y dónde estás|Qué hora es|Cuántos sois
No has entendido una orden de la torre.|Pides que la repitan|Haces lo que crees|No contestas
¿Para qué se repite en voz alta lo que ordena la torre?|Para comprobar que lo has entendido bien|Por educación|Para que lo oigan los pasajeros
¿Qué palabra se usa en una emergencia grave?|Mayday|Atención|Cuidado
Entras en una nube y no sabes volar con instrumentos.|Das la vuelta y sales por donde has entrado|Subes hasta salir|Cierras los ojos y mantienes el rumbo
Se forma hielo en las alas.|Buscas aire más templado cuanto antes|Lo ignoras|Mueves las alas para que se caiga
Ves una tormenta delante.|La rodeas de lejos|La cruzas por debajo|La cruzas por encima si eres rápido
¿Cuántos minutos de reserva de combustible se llevan al menos de día?|Unos treinta|Ninguno|Dos
Se para el motor en pleno vuelo.|Mantienes la velocidad de planeo y buscas dónde aterrizar|Levantas el morro|Saltas
¿Dónde aterrizas en una emergencia fuera de pista?|En un campo llano, de cara al viento|En una carretera con coches|En un bosque
¿Qué revisas del combustible antes de volar?|La cantidad y que no tenga agua|El olor|El precio
¿Qué es el peso máximo al despegar?|Un límite que no se pasa nunca|Un consejo|Lo que pesa el piloto
¿Dónde se carga el equipaje?|Donde el reparto del peso lo permita|Todo atrás|Donde quepa
Vas a cruzar una pista en tierra.|Pides permiso y miras a los dos lados|Cruzas deprisa|Cruzas si ves la pista vacía
El aterrizaje se está torciendo.|Das potencia y vuelves a intentarlo|Lo terminas como sea|Cierras los mandos
Viento cruzado muy fuerte en la pista.|Buscas otra pista o aeródromo|Aterrizas más deprisa|Aterrizas de lado
¿Quién puede distraer al piloto al despegar?|Nadie|El copiloto, si es gracioso|Los pasajeros
¿Qué haces con un pasajero que quiere tocar los mandos?|Se lo impides con calma|Le dejas un poco|Le cedes el asiento
¿Qué marca la brújula?|El rumbo|La altura|La velocidad
¿Qué se hace al acabar el vuelo?|Apuntarlo en el cuaderno y avisar de cualquier fallo|Irse sin más|Dejar el motor en marcha
El helicóptero pierde potencia.|Bajas el mando y aprovechas el giro de las palas para posarte|Subes de golpe|Paras las palas
`);
