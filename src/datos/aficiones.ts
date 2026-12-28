import type { Atributo, Habilidad } from './caracter';

export type GrupoAficion = 'Cuerpo' | 'Arte' | 'Casa' | 'Mente' | 'Aire libre';

export interface FichaAficion {
  id: string;
  nombre: string;
  grupo: GrupoAficion;
  /** «Has dedicado parte del año a…» */
  hacer: string;
  /** Edad mínima y máxima para practicarla. */
  edad: [number, number];
  /** Coste anual desde los 18 años. */
  coste: number;
  /** El talento del que depende la facilidad, y que se descubre practicándola. */
  don: Habilidad;
  salud: number;
  animo: number;
  /** Probabilidad de conocer a alguien. */
  gente: number;
  /** Lo que ocurre al llegar a nivel 25, 50 y 75. */
  logros: [string, string, string];
}

const aficion = (grupo: GrupoAficion, id: string, nombre: string, hacer: string, edad: [number, number], coste: number, don: FichaAficion['don'], [salud, animo, gente]: [number, number, number], ...logros: FichaAficion['logros']): FichaAficion =>
  ({ id, nombre, grupo, hacer, edad, coste, don, salud, animo, gente, logros });

/** Las que se llaman como una habilidad (música, deporte, arte, cocina, escritura, trabajo manual y teatro) guardan su nivel en `caracter`. */
export const AFICIONES: FichaAficion[] = [
  aficion('Arte', 'musica', 'Tocar un instrumento', 'practicar música', [5, 100], 180, 'musica', [0, 2, 0.1], 'Has tocado una canción entera sin equivocarte.', 'Has dado un pequeño concierto en un bar. Han pedido otra.', 'Te han invitado a grabar un disco con músicos de verdad.'),
  aficion('Cuerpo', 'deporte', 'Atletismo', 'entrenar en la pista', [5, 85], 280, 'deporte', [2, 1.8, 0.15], 'Has batido tu propia marca por primera vez.', 'Has quedado entre los diez primeros de una carrera de {ciudad}.', 'Has ganado una prueba regional. La medalla pesa más de lo que parece.'),
  aficion('Arte', 'dibujo', 'Dibujo y pintura', 'dibujar', [5, 100], 120, 'dibujo', [0, 2, 0.05], 'Has hecho un retrato y se reconoce a la persona.', 'Un café ha colgado tres de tus cuadros.', 'Has inaugurado tu primera exposición. Has vendido la mitad.'),
  aficion('Casa', 'cocina', 'Cocina', 'cocinar', [6, 100], 200, 'cocina', [0.5, 1.8, 0.03], 'Por fin te sale una tortilla que no hay que explicar.', 'Has cocinado para doce personas y nadie ha dejado nada en el plato.', 'Has ganado el concurso de cocina del barrio frente a dos profesionales.'),
  aficion('Arte', 'escritura', 'Escritura', 'escribir', [7, 100], 20, 'escritura', [0, 2, 0.03], 'Has terminado tu primer relato.', 'Has ganado un certamen de relatos y te han publicado en una antología.', 'Una editorial pequeña ha publicado tu novela.'),
  aficion('Casa', 'manualidades', 'Bricolaje y manualidades', 'hacer cosas con las manos', [5, 95], 150, 'manualidades', [0, 1.8, 0.03], 'Has arreglado una silla y no cojea.', 'Has construido una mesa con tus propias manos.', 'Te hacen encargos: tus muebles tienen lista de espera.'),

  aficion('Cuerpo', 'gimnasio', 'Gimnasio', 'ir al gimnasio', [14, 120], 380, 'deporte', [2.2, 1.6, 0.12], 'Has levantado tu propio peso por primera vez.', 'La ropa de hace un año ya no te cierra en los hombros.', 'En el gimnasio te preguntan a ti cómo se hace.'),
  aficion('Cuerpo', 'correr', 'Correr', 'salir a correr', [7, 80], 90, 'deporte', [2.4, 1.6, 0.1], 'Has corrido cinco kilómetros sin parar.', 'Has terminado tu primera media maratón.', 'Has cruzado la meta de un maratón. No podías hablar y no hacía falta.'),
  aficion('Cuerpo', 'futbol', 'Fútbol', 'jugar al fútbol', [5, 55], 150, 'deporte', [2, 2, 0.35], 'Has marcado tu primer gol en un partido de verdad.', 'Tu equipo ha ganado la liga del barrio.', 'Te han nombrado mejor jugador[|a] del torneo.'),
  aficion('Cuerpo', 'baloncesto', 'Baloncesto', 'jugar al baloncesto', [6, 55], 150, 'deporte', [2, 2, 0.35], 'Has metido un triple sin que rozara el aro.', 'Has anotado la canasta de la victoria en el último segundo.', 'Has capitaneado a tu equipo hasta ganar el campeonato local.'),
  aficion('Cuerpo', 'padel', 'Pádel', 'jugar al pádel', [10, 78], 420, 'deporte', [1.5, 2, 0.35], 'Ya no chocas con tu pareja de juego.', 'Has ganado un torneo de aficionados.', 'En el club hay cola para jugar contigo.'),
  aficion('Cuerpo', 'natacion', 'Natación', 'nadar', [5, 92], 300, 'deporte', [2.5, 1.5, 0.12], 'Has nadado un kilómetro sin parar.', 'Has cruzado a nado una bahía.', 'Has ganado una travesía en aguas abiertas.'),
  aficion('Cuerpo', 'ciclismo', 'Ciclismo', 'salir en bici', [8, 80], 350, 'deporte', [2.2, 1.8, 0.2], 'Has subido tu primer puerto.', 'Has hecho cien kilómetros en un día.', 'Has terminado una marcha de tres días por los Pirineos.'),
  aficion('Cuerpo', 'artes', 'Artes marciales', 'entrenar artes marciales', [6, 65], 420, 'deporte', [1.8, 1.8, 0.22], 'Ya no te sale el saludo al revés.', 'Has ganado tu primer combate.', 'Quien te enseñaba te pide ahora que enseñes tú.'),
  aficion('Cuerpo', 'tenis', 'Tenis', 'jugar al tenis', [6, 80], 420, 'deporte', [2, 2, 0.25], 'Has ganado un punto largo de los que se cuentan luego.', 'Has ganado el torneo del club.', 'Has llegado a la final de un torneo regional.'),
  aficion('Cuerpo', 'golf', 'Golf', 'jugar al golf', [8, 90], 900, 'deporte', [1.2, 1.9, 0.25], 'Has terminado los dieciocho hoyos sin perder todas las bolas.', 'Has bajado de cien golpes.', 'Has metido una bola de un solo golpe, y había testigos.'),
  aficion('Cuerpo', 'rugby', 'Rugby', 'jugar al rugby', [8, 45], 180, 'deporte', [1.6, 2, 0.4], 'Has posado tu primer ensayo.', 'Tu equipo ha ganado el derbi del barrio.', 'Te han nombrado capit[án|ana] del equipo.'),
  aficion('Cuerpo', 'voleibol', 'Voleibol', 'jugar al voleibol', [7, 60], 130, 'deporte', [1.8, 2, 0.35], 'Has devuelto un remate imposible.', 'Has ganado un torneo de playa.', 'Tu equipo ha ganado la liga local.'),
  aficion('Cuerpo', 'beisbol', 'Béisbol', 'jugar al béisbol', [7, 55], 170, 'deporte', [1.5, 2, 0.35], 'Has bateado tu primera bola fuera del cuadro.', 'Has completado tu primer jonrón.', 'Has lanzado un partido entero sin que nadie llegara a casa.'),
  aficion('Cuerpo', 'boxeo', 'Boxeo', 'entrenar en el gimnasio de boxeo', [10, 60], 380, 'deporte', [1.9, 1.7, 0.22], 'Ya no terminas el primer asalto pidiendo la hora.', 'Has ganado tu primer torneo de aficionados.', 'En el gimnasio han colgado una foto tuya.'),
  aficion('Cuerpo', 'kickboxing', 'Kickboxing', 'entrenar kickboxing', [10, 55], 380, 'deporte', [1.9, 1.7, 0.22], 'Has aguantado una clase entera sin sentarte.', 'Has ganado una velada de aficionados.', 'Te piden que ayudes a dar las clases.'),
  aficion('Cuerpo', 'muaythai', 'Muay thai', 'entrenar muay thai', [10, 50], 390, 'deporte', [1.9, 1.7, 0.2], 'Has aprendido la danza de saludo entera.', 'Has competido en una velada de aficionados.', 'Has pasado un mes entrenando en Tailandia.'),
  aficion('Cuerpo', 'karate', 'Karate', 'practicar karate', [6, 80], 320, 'deporte', [1.8, 1.8, 0.2], 'Has hecho una kata entera sin perderte.', 'Has ganado un campeonato de katas.', 'Te han elegido para la exhibición de fin de año.'),
  aficion('Cuerpo', 'taekwondo', 'Taekwondo', 'practicar taekwondo', [6, 60], 320, 'deporte', [1.9, 1.8, 0.2], 'Has roto tu primera tabla.', 'Has subido al podio de un torneo local.', 'Te ponen de ejemplo hasta cuando no estás.'),
  aficion('Cuerpo', 'judo', 'Judo', 'practicar judo', [6, 65], 280, 'deporte', [1.8, 1.8, 0.24], 'Has aprendido a caer, que es lo más difícil.', 'Has ganado una medalla en el campeonato provincial.', 'Hay quien viaja para entrenar una tarde contigo.'),
  aficion('Cuerpo', 'jiujitsu', 'Jiu-jitsu', 'practicar jiu-jitsu', [8, 65], 420, 'deporte', [1.8, 1.8, 0.24], 'Has aguantado un combate entero con alguien que te dobla el peso.', 'Has ganado un torneo regional.', 'Te llaman para dar un seminario en otra ciudad.'),
  aficion('Cuerpo', 'lucha', 'Lucha', 'practicar lucha olímpica', [8, 50], 220, 'deporte', [1.8, 1.6, 0.22], 'Has aguantado un asalto entero contra alguien mejor.', 'Has ganado un torneo universitario.', 'Has quedado en el podio del campeonato nacional.'),
  aficion('Cuerpo', 'karts', 'Karts', 'correr en karts', [7, 65], 1100, 'deporte', [0.6, 2.3, 0.2], 'Has dejado de salirte en la segunda curva.', 'Has ganado una carrera del circuito.', 'Tienes el récord de la pista.'),
  aficion('Cuerpo', 'motos', 'Motos de circuito', 'rodar en moto por un circuito', [8, 60], 1200, 'deporte', [0.4, 2.3, 0.2], 'Has tocado el suelo con la rodilla. A propósito.', 'Has ganado una carrera de aficionados.', 'Tienes el mejor tiempo de la temporada.'),
  aficion('Aire libre', 'esqui', 'Esquí y nieve', 'esquiar', [5, 75], 700, 'deporte', [1.8, 2.3, 0.2], 'Has bajado una pista roja sin caerte.', 'Has bajado una negra y has querido repetir.', 'Has ganado una prueba de la estación.'),
  aficion('Cuerpo', 'yoga', 'Yoga', 'practicar yoga', [12, 95], 380, 'deporte', [1.5, 2.2, 0.15], 'Ya te tocas los pies sin negociar.', 'Has hecho el pino diez respiraciones seguidas.', 'Has empezado a dar alguna clase.'),
  aficion('Cuerpo', 'baile', 'Baile', 'bailar', [5, 90], 330, 'musica', [1.5, 2.5, 0.35], 'Has bailado una canción entera sin mirarte los pies.', 'Has actuado en el teatro del barrio.', 'Has ganado un concurso de baile.'),
  aficion('Cuerpo', 'escalada', 'Escalada', 'escalar', [8, 70], 340, 'deporte', [2, 2.1, 0.25], 'Has llegado arriba del rocódromo sin mirar abajo.', 'Has escalado tu primera pared de roca de verdad.', 'Has terminado una vía que nadie de tu grupo había terminado.'),
  aficion('Cuerpo', 'surf', 'Surf', 'hacer surf', [8, 65], 360, 'deporte', [2, 2.4, 0.25], 'Te has puesto de pie en la tabla. Tres segundos enteros.', 'Has cogido una ola de las buenas y la has llevado hasta la orilla.', 'Has ganado el campeonato de la playa. Aún tienes arena en los oídos.'),
  aficion('Cuerpo', 'patinaje', 'Patinaje', 'patinar', [5, 65], 160, 'deporte', [1.9, 2.1, 0.22], 'Has dado una vuelta a la pista sin tocar la barandilla.', 'Has clavado tu primer salto.', 'Has ganado un trofeo regional de patinaje.'),

  aficion('Arte', 'teatro', 'Teatro', 'hacer teatro', [7, 90], 250, 'teatro', [0, 2.4, 0.4], 'Has salido a escena con tres frases. Las has dicho todas.', 'Has hecho de protagonista con el teatro lleno.', 'Tu grupo ha ganado un festival nacional de aficionados.'),
  aficion('Arte', 'coro', 'Canto', 'cantar', [6, 92], 90, 'musica', [0.3, 2.3, 0.35], 'Has afinado una canción completa.', 'Has cantado un solo en la catedral de {ciudad}.', 'Tu coro ha ganado un certamen en el extranjero.'),
  aficion('Arte', 'fotografia', 'Fotografía', 'hacer fotos', [9, 95], 260, 'dibujo', [0.2, 1.8, 0.08], 'Has hecho una foto que alguien ha enmarcado.', 'Una revista ha publicado una de tus fotos.', 'Has ganado un premio nacional de fotografía.'),

  aficion('Arte', 'ceramica', 'Cerámica', 'hacer cerámica', [7, 98], 240, 'manualidades', [0.2, 2.1, 0.12], 'Has hecho una taza y no se sale el café.', 'Has cocido una vajilla entera, y todos los platos se parecen.', 'Un restaurante usa tus platos.'),
  aficion('Casa', 'costura', 'Costura', 'coser', [8, 100], 130, 'manualidades', [0, 1.8, 0.06], 'Has cosido una prenda y te la has puesto para salir.', 'Has hecho un traje a medida que parecía comprado.', 'Has vestido a una boda entera.'),
  aficion('Arte', 'dj', 'Pinchar música', 'pinchar música', [12, 75], 260, 'musica', [0, 2.4, 0.3], 'Has enlazado dos canciones sin que se notara.', 'Has pinchado hasta el amanecer y nadie se ha ido.', 'Te llaman de fuera para cerrar una fiesta.'),

  aficion('Mente', 'lectura', 'Lectura', 'leer', [6, 105], 90, 'intelecto', [0, 1.8, 0.05], 'Has leído veinte libros en un año.', 'Llevas un club de lectura.', 'Tu biblioteca ya no cabe en las estanterías, y los has leído todos.'),
  aficion('Mente', 'ajedrez', 'Ajedrez', 'jugar al ajedrez', [6, 100], 50, 'intelecto', [0, 1.6, 0.18], 'Has ganado a quien te enseñó a jugar.', 'Has quedado en el podio de un torneo local.', 'Te has proclamado campe[ón|ona] provincial.'),
  aficion('Mente', 'idiomas', 'Idiomas', 'estudiar un idioma', [7, 95], 0, 'intelecto', [0, 1.3, 0.15], 'Has pedido la cena en otro idioma y te han traído lo que querías.', 'Has mantenido una conversación de dos horas sin traducir de cabeza.', 'Has soñado en otro idioma.'),
  aficion('Mente', 'videojuegos', 'Videojuegos', 'jugar a videojuegos', [6, 85], 180, 'ingenio', [-0.5, 2.3, 0.15], 'Te has pasado un juego que creías imposible.', 'Has ganado un torneo en línea.', 'Miles de personas han visto una de tus partidas.'),
  aficion('Mente', 'astronomia', 'Astronomía', 'mirar las estrellas', [8, 100], 200, 'intelecto', [0, 2, 0.08], 'Has visto los anillos de Saturno.', 'Has fotografiado una galaxia.', 'Has descubierto un asteroide. Lleva un número larguísimo, pero es tuyo.'),
  aficion('Mente', 'magia', 'Magia', 'practicar trucos de magia', [7, 95], 90, 'teatro', [0, 1.9, 0.15], 'Un truco te ha salido tan bien que te has sorprendido tú.', 'Has actuado en una fiesta y nadie ha pillado el truco.', 'Te han invitado a un congreso de magos.'),
  aficion('Mente', 'inventos', 'Inventos y robótica', 'construir inventos', [7, 95], 160, 'ingenio', [0, 2, 0.1], 'Has construido un robot que esquiva las paredes. Casi todas.', 'Has ganado una feria de inventos con algo que nadie sabía que necesitaba.', 'Has patentado un invento. Alguien lo usa a diario sin saber que es tuyo.'),
  aficion('Mente', 'debate', 'Club de debate', 'debatir', [10, 95], 60, 'social', [0, 1.8, 0.35], 'Has convencido a una sala de algo en lo que ni tú creías.', 'Tu equipo ha ganado el torneo de debate de {ciudad}.', 'Te llaman para moderar debates y nadie se levanta de la silla.'),
  aficion('Casa', 'mercadillo', 'Vender cosas', 'comprar y vender cosas', [8, 95], 40, 'negocios', [0, 1.7, 0.15], 'Has vendido limonada, pulseras o lo que hiciera falta. Y has ganado dinero.', 'Tienes clientes fijos en el mercadillo.', 'Compras por diez lo que otros ven inútil y lo vendes por cien.'),

  aficion('Aire libre', 'exploradores', 'Grupo de tiempo libre', 'organizar excursiones con un grupo', [7, 90], 70, 'liderazgo', [1, 2, 0.4], 'Has guiado a tu grupo de vuelta al campamento sin perder a nadie.', 'Has organizado un campamento entero y ha salido bien.', 'Medio grupo dice que, contigo, iría a cualquier parte.'),
  aficion('Aire libre', 'senderismo', 'Senderismo', 'caminar por la montaña', [6, 85], 140, 'deporte', [2, 2.2, 0.2], 'Has llegado a tu primera cumbre.', 'Has recorrido el Camino de Santiago.', 'Has coronado un pico de más de tres mil metros.'),
  aficion('Aire libre', 'hipica', 'Hípica', 'montar a caballo', [6, 80], 980, 'deporte', [1.6, 2.4, 0.2], 'El caballo ha ido hacia donde tú querías.', 'Has completado un recorrido de saltos sin tirar ningún palo.', 'Has ganado un concurso de saltos. El mérito lo habéis repartido entre los dos.'),
  aficion('Aire libre', 'huerto', 'Jardinería y huerto', 'cuidar las plantas', [6, 98], 90, 'manualidades', [0.8, 2.1, 0.08], 'Te has comido un tomate plantado por ti.', 'Repartes calabacines por todo el edificio.', 'Tus rosas han ganado el concurso de la ciudad.'),
  aficion('Aire libre', 'pesca', 'Pesca', 'pescar', [7, 95], 160, 'manualidades', [0.4, 1.9, 0.1], 'Has pescado algo más grande que el cebo.', 'Has sacado una lubina de tres kilos.', 'Los pescadores del puerto te piden consejo.'),
  aficion('Aire libre', 'aves', 'Observar aves', 'observar aves', [7, 100], 80, 'intelecto', [0.6, 1.9, 0.08], 'Distingues veinte pájaros por su canto.', 'Has visto un quebrantahuesos en libertad.', 'Tu registro de aves lo usa una universidad.'),
];
/** Lo que cada una mejora aparte de su habilidad. Las que no figuran, lo de su grupo. */
export const MEJORA: Record<string, Partial<Record<Atributo, number>>> = {
  gimnasio: { fisico: 2.6, disciplina: 1 }, correr: { fisico: 2.1, disciplina: 0.9 }, natacion: { fisico: 2, disciplina: 0.8 }, yoga: { fisico: 1.1, disciplina: 0.7 }, baile: { fisico: 1.2, carisma: 0.45, creatividad: 0.2, disciplina: 0.4 },
  lectura: { inteligencia: 0.6, creatividad: 0.15 }, ajedrez: { inteligencia: 0.6, disciplina: 0.3 }, idiomas: { inteligencia: 0.5, carisma: 0.3, disciplina: 0.3 }, debate: { inteligencia: 0.3, carisma: 0.5 },
  teatro: { creatividad: 0.35, carisma: 0.5 }, cocina: { creatividad: 0.3, disciplina: 0.2 }, manualidades: { creatividad: 0.3, disciplina: 0.25 },
};
/** Con nivel, algunas aficiones dan para vivir de ellas trabajando por tu cuenta. */
export const OFICIO_DE: Record<string, string> = { fotografia: 'fotografo', cocina: 'cocinero', manualidades: 'artesano', ceramica: 'artesano', gimnasio: 'entrenador', deporte: 'entrenador', videojuegos: 'creador', inventos: 'programador' };

const porId = new Map(AFICIONES.map((a) => [a.id, a]));
export function aficionPorId(id: string): FichaAficion {
  const a = porId.get(id);
  if (!a) throw new Error(`No existe la afición ${id}`);
  return a;
}
