import type { Habilidad } from './caracter';
import { leerCasos, type Caso } from './casos';
import type { Sector } from './oficios';

/** La vida militar, contada por sus oficios y sus temporadas fuera. Nunca se describe cómo se combate. */
export type Cuerpo = 'tierra' | 'mar' | 'aire';
export const CUERPOS: Record<Cuerpo, { nombre: string; detalle: string; base: string }> = {
  tierra: { nombre: 'Ejército de Tierra', detalle: 'El más numeroso. Muchas especialidades y destinos', base: 'Base' },
  mar: { nombre: 'Marina', detalle: 'Temporadas embarcado y puertos lejanos', base: 'Puerto' },
  aire: { nombre: 'Fuerza Aérea', detalle: 'Mucha técnica y bases con pista', base: 'Base aérea' },
};
export type Escala = 'tropa' | 'oficial';
export const ESCALAS: Record<Escala, { nombre: string; oficio: string; edad: [number, number]; fisico: number; pide: string }> = {
  tropa: { nombre: 'Tropa y suboficiales', oficio: 'militar', edad: [18, 29], fisico: 42, pide: 'La enseñanza obligatoria' },
  oficial: { nombre: 'Oficiales', oficio: 'oficialMilitar', edad: [21, 32], fisico: 38, pide: 'Una carrera universitaria' },
};

/** `civil`: donde sirve fuera lo que se aprende. */
export interface EspecialidadMilitar { id: string; nombre: string; cuerpos: Cuerpo[]; habilidad: Habilidad; civil: Sector }
export const ESPECIALIDADES_MILITARES: EspecialidadMilitar[] = [
  { id: 'sanidad', nombre: 'Sanidad', cuerpos: ['tierra', 'mar', 'aire'], habilidad: 'intelecto', civil: 'sanidad' },
  { id: 'logistica', nombre: 'Logística y abastecimiento', cuerpos: ['tierra', 'mar', 'aire'], habilidad: 'negocios', civil: 'transporte' },
  { id: 'comunicaciones', nombre: 'Comunicaciones', cuerpos: ['tierra', 'mar', 'aire'], habilidad: 'ingenio', civil: 'tecnologia' },
  { id: 'mecanica', nombre: 'Mecánica y mantenimiento', cuerpos: ['tierra', 'mar', 'aire'], habilidad: 'manualidades', civil: 'tecnicos' },
  { id: 'obras', nombre: 'Puentes y obras', cuerpos: ['tierra'], habilidad: 'manualidades', civil: 'construccion' },
  { id: 'rescate', nombre: 'Rescate y emergencias', cuerpos: ['tierra', 'mar', 'aire'], habilidad: 'deporte', civil: 'seguridad' },
  { id: 'navegacion', nombre: 'Navegación', cuerpos: ['mar'], habilidad: 'intelecto', civil: 'transporte' },
  { id: 'vuelo', nombre: 'Apoyo al vuelo', cuerpos: ['aire'], habilidad: 'intelecto', civil: 'transporte' },
  { id: 'informatica', nombre: 'Seguridad informática', cuerpos: ['tierra', 'mar', 'aire'], habilidad: 'ingenio', civil: 'tecnologia' },
  { id: 'musica', nombre: 'Banda de música', cuerpos: ['tierra', 'mar'], habilidad: 'musica', civil: 'arte' },
];
export const especialidadMilitar = (id: string) => ESPECIALIDADES_MILITARES.find((e) => e.id === id)!;

/** Años en el empleo y formación que hacen falta para el siguiente. */
export const REQUISITOS_ASCENSO: Record<Escala, { anios: number; formacion: number }[]> = {
  tropa: [{ anios: 2, formacion: 30 }, { anios: 3, formacion: 40 }, { anios: 3, formacion: 52 }, { anios: 5, formacion: 64 }, { anios: 5, formacion: 76 }],
  oficial: [{ anios: 3, formacion: 40 }, { anios: 5, formacion: 52 }, { anios: 5, formacion: 62 }, { anios: 5, formacion: 74 }, { anios: 5, formacion: 86 }],
};
export const ANIOS_CONTRATO = 4, PERMANENTE = 12;

export interface Mision { /** Lo que hay que decidir allí. */ caso: Caso; id: string; nombre: string; cuerpos: Cuerpo[]; dureza: 1 | 2 | 3; propuesta: string; vuelta: string[] }
const MISIONES_SIN_CASO: Omit<Mision, 'caso'>[] = [
  { id: 'inundaciones', nombre: 'Ayuda tras unas inundaciones', cuerpos: ['tierra', 'mar', 'aire'], dureza: 1, propuesta: 'Hay unas inundaciones y piden gente para ayudar a los vecinos.', vuelta: ['Has pasado semanas sacando barro de casas ajenas. Una señora te ha dado un bocadillo cada día, sin preguntar.'] },
  { id: 'incendios', nombre: 'Apoyo en los incendios del verano', cuerpos: ['tierra', 'aire'], dureza: 2, propuesta: 'El monte arde y tu unidad sale a ayudar a los bomberos.', vuelta: ['El humo no se te ha ido de la ropa en un mes. El pueblo, en cambio, sigue en su sitio.'] },
  { id: 'humanitaria', nombre: 'Reparto de comida y medicinas', cuerpos: ['tierra', 'mar', 'aire'], dureza: 1, propuesta: 'Tu unidad va a llevar comida y medicinas a otro país durante unos meses.', vuelta: ['Has descargado más cajas de las que se pueden contar. Un niño te ha enseñado a decir «gracias» y luego a jugar a las canicas.'] },
  { id: 'paz', nombre: 'Misión de paz', cuerpos: ['tierra', 'mar', 'aire'], dureza: 3, propuesta: 'Tu unidad sale a una misión de paz en una zona en conflicto.', vuelta: ['Has vuelto de la misión. Contestas que bien cuando te preguntan, y cambias de tema.', 'Meses lejos, muchas guardias y cartas releídas. Has vuelto con menos cosas que decir y más ganas de oír a los demás.'] },
  { id: 'costa', nombre: 'Rescate en el mar', cuerpos: ['mar', 'aire'], dureza: 2, propuesta: 'Piden voluntarios para una temporada de rescates en el mar.', vuelta: ['Habéis traído a tierra a mucha gente. De algunas caras te acuerdas todos los días.'] },
  { id: 'polar', nombre: 'Campaña científica', cuerpos: ['mar'], dureza: 1, propuesta: 'Un barco sale con científicos hacia el frío y necesita tripulación.', vuelta: ['Has visto hielo de todos los colores, que son dos. Los pingüinos no saludan, pero acompañan.'] },
  { id: 'terremoto', nombre: 'Buscar a gente tras un terremoto', cuerpos: ['tierra', 'mar', 'aire'], dureza: 2, propuesta: 'Ha habido un terremoto en otro país y vuestra unidad sale esta noche.', vuelta: ['Habéis sacado a once personas y a un gato. El gato ha arañado a todo el mundo.'] },
  { id: 'vacunas', nombre: 'Llevar vacunas a pueblos de montaña', cuerpos: ['tierra', 'aire'], dureza: 1, propuesta: 'Hay que subir vacunas a unos pueblos a los que no llega la carretera.', vuelta: ['Habéis vacunado a tres mil personas. Lloraban más los mayores que los niños.'] },
  { id: 'nevada', nombre: 'Una nevada que lo ha parado todo', cuerpos: ['tierra', 'aire'], dureza: 1, propuesta: 'Lleva cuatro días nevando y hay coches atrapados en la autopista.', vuelta: ['Habéis repartido mantas y caldo durante dos noches. Alguien os ha hecho un muñeco de nieve con galones.'] },
  { id: 'puente', nombre: 'El puente que se ha caído', cuerpos: ['tierra'], dureza: 1, propuesta: 'Una riada se ha llevado un puente, y con él el camino al colegio.', vuelta: ['El puente nuevo lleva una placa pequeña con el nombre de tu unidad. Y una pintada de los niños, más grande.'] },
  { id: 'evacuar', nombre: 'Sacar a unas familias de una zona peligrosa', cuerpos: ['tierra', 'mar', 'aire'], dureza: 3, propuesta: 'Hay familias que tienen que salir de una zona en conflicto, y hace falta quien las acompañe.', vuelta: ['Han llegado todos. Una niña no te ha soltado la mano en nueve horas.'] },
  { id: 'hospital', nombre: 'Un hospital de campaña', cuerpos: ['tierra', 'mar', 'aire'], dureza: 2, propuesta: 'Van a montar un hospital en un campo de refugiados y buscan gente de todas las especialidades.', vuelta: ['Han nacido veintitrés niños en el hospital. Dos llevan el nombre de alguien de tu unidad.'] },
  { id: 'vigilar', nombre: 'Vigilar un alto el fuego', cuerpos: ['tierra', 'aire'], dureza: 3, propuesta: 'Dos países han dejado de pelear y alguien tiene que comprobar que sigue siendo verdad.', vuelta: ['El alto el fuego ha aguantado. Has pasado seis meses mirando una carretera por la que no pasaba nada, que era la idea.'] },
  { id: 'ballena', nombre: 'Una mancha de petróleo', cuerpos: ['mar', 'tierra'], dureza: 1, propuesta: 'Un barco ha perdido petróleo y la costa está negra.', vuelta: ['Has limpiado rocas con un cepillo durante semanas. En una ha vuelto a posarse un pájaro.'] },
  { id: 'tormenta', nombre: 'Un velero perdido en una tormenta', cuerpos: ['mar', 'aire'], dureza: 3, propuesta: 'Un velero con cinco personas ha pedido auxilio en mitad de una tormenta.', vuelta: ['Los cinco están en casa. Te han mandado una postal del velero, que ahora es un restaurante.'] },
  { id: 'maniobras', nombre: 'Maniobras con otros países', cuerpos: ['tierra', 'mar', 'aire'], dureza: 1, propuesta: 'Este año las maniobras son con otros ocho países y hace falta gente que se entienda.', vuelta: ['Has hecho amigos de seis países y has aprendido a decir «no funciona» en todos.'] },
  { id: 'desierto', nombre: 'Una base en el desierto', cuerpos: ['tierra', 'aire'], dureza: 2, propuesta: 'Piden personal para una base pequeña en mitad del desierto.', vuelta: ['De día, cuarenta y cinco grados. De noche, todas las estrellas que hay.'] },
  { id: 'minas', nombre: 'Señalar caminos seguros', cuerpos: ['tierra'], dureza: 3, propuesta: 'En una zona que estuvo en guerra hay que marcar por dónde se puede andar.', vuelta: ['Por el camino que habéis marcado pasan ya los niños para ir a clase. Van en fila y cantando.'] },
  { id: 'escolta', nombre: 'Acompañar a barcos con comida', cuerpos: ['mar'], dureza: 2, propuesta: 'Unos barcos llevan trigo por una zona complicada y piden compañía.', vuelta: ['Han llegado los once barcos. En el puerto olía a pan antes de descargar.'] },
  { id: 'ciudad', nombre: 'Agua para una ciudad', cuerpos: ['tierra', 'mar', 'aire'], dureza: 2, propuesta: 'Una ciudad entera se ha quedado sin agua potable.', vuelta: ['La primera mañana, la cola daba la vuelta a la plaza. La última, no había cola.'] },
];
/** Uno por misión, en el mismo orden. Quien se fija acierta. */
const CASOS_MISION = leerCasos('mision', `
La casa del fondo#Queda una casa por revisar y anochece. Los vecinos dicen que allí ya no vive nadie.#Hay humo en la chimenea;El perro ladra hacia la puerta;El agua sube despacio#+Ir ahora con dos personas y una barca|Había un matrimonio mayor en el piso de arriba, jugando a las cartas.#~Avisar a los bomberos|Han llegado a medianoche. Estaban bien, y muy enfadados.#-Creer a los vecinos|A la mañana siguiente ha aparecido una sábana en la ventana.
Cambia el viento#Lleváis seis horas y el viento empieza a girar.#La ceniza cae ya al otro lado;El camino de vuelta es estrecho;Quedan dos casas#+Sacar primero a la gente y luego las cosas|Media hora después el camino estaba cortado. Con todos fuera.#~Mandar a la mitad de vuelta|Habéis sudado para juntaros otra vez.#-Aguantar un poco más|Os ha sacado un helicóptero, con cara de pocos amigos.
Cajas para todos#Hay ochocientas cajas y mil doscientas familias.#Algunas familias son de dos personas;La próxima entrega llega en tres días;Hay quien ya hace cola desde anoche#+Repartir según cuántos son en cada casa|Ha llegado para todos. Han ayudado hasta los de la cola.#~Dar una por familia hasta que se acaben|Cuatrocientas familias han esperado tres días.#-Que se organicen ellos|Se han organizado. Los más altos, sobre todo.
Dos pueblos y un pozo#Dos pueblos discuten por el mismo pozo y te piden que decidas.#Uno lo usa por la mañana;El otro tiene ganado;Los dos ancianos fueron juntos a la escuela#+Sentar a los dos ancianos a la misma mesa|Han hablado cuatro horas, tres de ellas de un profesor. Hay turnos.#~Poner un horario|Se cumple cuando miráis.#-Cerrar el pozo hasta que se entiendan|Ahora se entienden: están los dos contra vosotros.
Dos avisos a la vez#Llegan dos avisos de auxilio. Solo podéis ir a uno.#Uno es una lancha que hace agua;El otro, un velero sin motor, pero entero;Hay otro barco a una hora del velero#+Ir a la lancha y mandar al velero el otro barco|Todos a salvo. En la lancha ya achicaban con zapatos.#~Ir al que está más cerca|Era el velero. A la lancha han llegado por los pelos.#-Pedir confirmación de los dos|Veinte minutos de confirmaciones.
Grietas#El hielo hace un ruido raro delante del barco. Los científicos quieren acercarse más.#Hay una grieta nueva desde ayer;Tienen muestras de sobra;Mañana mejora el tiempo#+Esperar a mañana|Por la noche se ha partido justo ahí. Nadie ha protestado.#~Acercaros la mitad|Han tenido su muestra. Tú, un susto.#-Acercaros del todo|Dos días atrapados. Los pingüinos miraban.
Un golpe bajo los escombros#Habéis parado las máquinas. Alguien cree haber oído un golpe.#Los perros no se mueven del sitio;Las máquinas hacen vibrar todo;Quedan otras tres calles#+Mantener el silencio y escuchar|Tres golpes. Una mujer y su nieto, siete horas después, al sol.#~Dejar a dos personas escuchando|La han encontrado al anochecer.#-Seguir con la calle siguiente|Han tenido que llamaros otra vez.
La nevera#Se ha estropeado la nevera de las vacunas. Quedan cuatro pueblos.#Fuera hiela por las noches;Las vacunas no pueden congelarse;Hay un arroyo helado y cajas aisladas#+Usar las cajas con agua del arroyo y medir cada hora|Han llegado todas en buen estado.#~Vacunar a todo el que puedas aquí mismo|Han venido andando desde dos de los cuatro pueblos.#-Dejarlas fuera por la noche|Mil dosis para tirar.
Un autobús en la cuneta#Hay cien coches parados y un autobús escolar algo más lejos.#En los coches tienen calefacción;El autobús se ha quedado sin gasóleo;Son treinta niños#+Ir primero al autobús|Cantaban para no tener frío. Ahora te sabes la canción.#~Ir coche por coche|Habéis llegado al autobús de madrugada.#-Esperar a la quitanieves|Ha tardado cinco horas.
La crecida#El río vuelve a subir y el puente está a medias.#Queda por fijar un lado;Han anunciado lluvia arriba;La grúa tarda una hora en salir#+Sacar la grúa y asegurar lo hecho|El río ha pasado por encima. El puente, quieto.#~Terminar deprisa|Ha aguantado. Hay que rehacer un trozo.#-Dejarlo como está|Habéis encontrado el puente dos kilómetros más abajo.
El último autobús#Hay sitio para cuarenta y son cuarenta y seis.#Seis son niños pequeños;Llevan mucho equipaje;La carretera se cierra a las cinco#+Dejar las maletas y subir a los cuarenta y seis|Las maletas llegaron tres semanas después. Todas.#~Hacer dos viajes|El segundo ha pasado a las cinco menos dos.#-Seguir la norma: cuarenta|Han subido todos. Conducía otro.
Una noche con mucha gente#Se va la luz en mitad de un parto. Hay un solo generador.#La nevera de las medicinas aguanta seis horas;Hay linternas de sobra;El médico pide luz ya#+Pasar el generador al quirófano|Niña, tres kilos. Las medicinas, frías.#~Usar las linternas|Ocho personas alumbrando. Ha nacido con público.#-Intentar arreglar la luz|Ha vuelto la luz. El niño ya lloraba.
Una carretera vacía#Un camión pasa cada noche por donde no debería.#Va siempre a la misma hora;Lleva los faros apagados;Huele muchísimo a queso#+Pararlo y preguntar con calma|Contrabando de queso. De los dos lados. Os han invitado.#~Apuntarlo en el informe|El informe ha dado la vuelta a tres despachos.#-Dar la alarma|Ocho vehículos para un camión de queso.
Un pájaro negro#Encontráis cientos de aves cubiertas de petróleo.#Hay un centro de animales a una hora;El jabón corriente funciona;Tenéis turnos de doce horas#+Hacer una cadena: recoger, lavar y llevar|Se han salvado más de la mitad. Uno te ha picado.#~Llevarlas todas al centro|En el centro no cabía ni una pluma.#-Seguir con las rocas|Las rocas han quedado muy limpias.
La ola#Estáis a cien metros del velero y las olas no dejan acercarse.#El velero aguanta de costado;Tenéis una balsa con cabo;Dentro de una hora afloja#+Mandar la balsa con el cabo|Uno a uno, los cinco. El último traía el loro.#~Esperar esa hora|Ha sido una hora muy larga para todos.#-Acercaros del todo|Os habéis dado un golpe. Los habéis sacado igual, con un agujero nuevo.
Nadie se entiende#Tres países hacen tres cosas distintas con la misma orden.#Dos usan millas y uno kilómetros;El traductor está enfermo;Todos entienden los dibujos#+Dibujarlo en una pizarra|El dibujo está enmarcado en el comedor.#~Repetirlo más despacio|A la tercera ha salido.#-Repetirlo más alto|Te han oído hasta en un cuarto país.
Arena en todas partes#Se acerca una tormenta de arena y falta un vehículo por volver.#Lleva agua para dos días;Conocen un refugio de piedra;Salir ahora es perderse#+Quedarse y hablarles por radio|Han pasado la noche en el refugio, contando chistes por radio.#~Encender todas las luces|Las han visto cuando ya paraba.#-Salir a buscarlos|Ahora había dos vehículos perdidos.
El atajo#El pueblo pide abrir un atajo. No está revisado.#Los niños tardan una hora por el camino largo;Faltan tres días para revisarlo;Ya hay huellas en él#+Cortar el paso, y trabajar también de noche|Dos días. Lo ha estrenado la maestra.#~Poner un cartel|El cartel lo ha leído casi todo el mundo.#-Abrirlo ya|Os han ordenado cerrarlo. Menos mal.
Una lancha desconocida#De noche se acerca una lancha a los barcos y no contesta.#Va despacio;Lleva redes en la popa;La radio de la zona falla mucho#+Alumbrarla y saludar en su idioma|Pescadores. Han cambiado sardinas por café.#~Cambiar un poco el rumbo|Os han seguido una hora, para vender sardinas.#-Mandarle un aviso muy serio|Mañana saldrás en el periódico de los pescadores.
La tubería#Hay dos sitios donde puede estar la avería y solo da tiempo a mirar uno.#En un barrio hay un charco que no se seca;En el otro no hay agua desde antes;El plano es de hace cuarenta años#+Cavar donde el charco|Ahí estaba. Os ha duchado a todos.#~Seguir el plano|El plano se equivocaba de acera. Un día más.#-Cavar en los dos a la vez, a medias|Dos agujeros muy buenos.`);
export const MISIONES: Mision[] = MISIONES_SIN_CASO.map((m, i) => ({ ...m, caso: CASOS_MISION[i]! }));
export const misionPorId = (id: string) => MISIONES.find((m) => m.id === id)!;
export const MEDALLAS = { servicio: 'Medalla a los años de servicio', solidaria: 'Medalla de ayuda humanitaria', paz: 'Medalla de misión de paz', merito: 'Cruz al mérito', valor: 'Medalla al valor', heridas: 'Medalla por heridas en servicio' };

export type AccionMilitar = 'entrenar' | 'curso' | 'permiso' | 'companeros';
export const ACCIONES_MILITARES: { id: AccionMilitar; nombre: string; detalle: string; energia: number; fisica?: true; porAnio: number; textos: string[] }[] = [
  { id: 'entrenar', nombre: 'Entrenar', detalle: 'Mejora tu forma física y tu rendimiento', energia: 13, fisica: true, porAnio: 2, textos: ['Has corrido antes del amanecer con una mochila que no era tuya, pero pesaba como si lo fuera.', 'Has bajado tu marca. El instructor ha asentido, que en su idioma es un abrazo.'] },
  { id: 'curso', nombre: 'Hacer un curso', detalle: 'La formación cuenta para ascender', energia: 11, porAnio: 2, textos: ['Has hecho un curso de tu especialidad. Las siglas, a estas alturas, ya las sueñas.', 'Has aprobado un curso con buena nota. Tu expediente ha engordado una página.'] },
  { id: 'permiso', nombre: 'Pedir permiso para ir a casa', detalle: 'Recuperas energía y ves a los tuyos', energia: 0, porAnio: 1, textos: ['Has pasado el permiso en casa. Te han hecho la cama y casi se te saltan las lágrimas: estaba mal hecha.'] },
  { id: 'companeros', nombre: 'Echar una mano a la unidad', detalle: 'Mejora el trato con todos', energia: 0, porAnio: 2, textos: ['Le has cambiado la guardia a {persona}. Ahora te debe una, y lo sabe todo el cuartel.', 'Has ayudado a {persona} con los exámenes del ascenso. Habéis estudiado en las literas, con linterna.'] },
];
