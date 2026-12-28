import { AFICIONES } from './aficiones';
import { CINTURONES } from './variantes';

/** Lo que se puede hacer con una afición cuando ya se tiene nivel. */
export interface Fruto {
  id: string;
  nombre: string;
  /** Nivel desde el que se puede. */
  nivel: number;
  /** Probabilidad de que salga bien con el nivel justo. */
  base: number;
  /** Lo que se cobra y lo que cuesta, a precios de España. */
  paga?: number;
  coste?: number;
  /** Puntos de popularidad y de reputación si sale bien. */
  fama?: number;
  prestigio?: number;
  edad?: number;
  /** En las artes marciales no cuenta el nivel, sino el cinturón. */
  cinturon?: string;
  lugar: string;
  bien: string;
  mal: string;
}
const f = (id: string, nombre: string, nivel: number, base: number, lugar: string, bien: string, mal: string, extra: Partial<Fruto> = {}): Fruto => ({ id, nombre, nivel, base, lugar, bien, mal, ...extra });
const clases = (de: string, nivel = 55, lugar: string = 'taller') => f('clases', `Dar clases de ${de}`, nivel, 0.82, lugar, `Has dado clases de ${de}. Uno de tus alumnos ya hace algo que tú tardaste un año en aprender.`, `Has dado clases de ${de}. Se apuntaron seis y acabaron dos, pero esos dos no se perdieron ni una.`, { paga: 1900, edad: 16, prestigio: 1 });

const PROPIOS: Record<string, Fruto[]> = {
  dibujo: [
    f('retratos', 'Hacer retratos en la calle', 24, 0.62, 'calle', 'Has pasado el verano haciendo retratos en la plaza. Casi todos se han reconocido.', 'Has hecho retratos en la plaza. Una señora ha dicho que era igualita a su hermana.', { paga: 260, edad: 12 }),
    clases('pintura', 50),
  ],
  musica: [
    f('tocar', 'Tocar para los tuyos', 15, 0.75, 'salon', 'Has tocado en una reunión de casa y te han pedido otra.', 'Has tocado en casa. Te has perdido a la mitad y has seguido como si fuera así.'),
    f('bar', 'Actuar en un bar', 35, 0.6, 'bar', 'Has actuado en un bar. A la tercera canción han bajado el volumen de las conversaciones.', 'Has actuado en un bar. La máquina de hielo también, y a la vez que tú.', { paga: 180, fama: 1, edad: 16 }),
    clases('música', 50),
  ],
  escritura: [
    f('relato', 'Escribir un relato', 15, 0.72, 'dormitorio', 'Has terminado un relato y se lo has dejado leer a alguien. Lo ha leído dos veces.', 'Has terminado un relato. El final no convence, y el principio tampoco, pero el título es buenísimo.'),
    f('certamen', 'Presentarte a un certamen', 36, 0.42, 'escenario', 'Has ganado un certamen de relatos. Han leído tu nombre bien a la primera.', 'Te has presentado a un certamen y no has ganado. Han dado las gracias a los cuatrocientos participantes.', { paga: 900, prestigio: 2, edad: 12 }),
    clases('escritura', 52, 'aula'),
  ],
  cocina: [
    f('cena', 'Cocinar para todos', 15, 0.75, 'cocina', 'Has cocinado para todos y han rebañado el plato con pan.', 'Has cocinado para todos. Habéis terminado pidiendo la cena por teléfono.', { coste: 60 }),
    f('concurso', 'Presentarte a un concurso', 40, 0.45, 'cocina', 'Has ganado un concurso de cocina con la receta más sencilla de la mesa.', 'Has ido a un concurso de cocina y se te ha cortado la salsa delante del jurado.', { paga: 700, fama: 1, edad: 14 }),
    clases('cocina', 52, 'cocina'),
    f('cenas', 'Organizar cenas de pago', 62, 0.66, 'restaurante', 'Has organizado cenas en casa para doce personas que no se conocían de nada. Hay lista de espera.', 'Has organizado una cena de pago y se ha ido la luz con todo en el horno.', { paga: 4100, coste: 700, edad: 18 }),
    f('libro', 'Publicar tus recetas', 78, 0.58, 'tienda', 'Has publicado un libro de recetas. Ya has visto uno con manchas de aceite, que es buena señal.', 'Has publicado un libro de recetas. Se te olvidó poner la sal en una, y es la que todos han hecho.', { paga: 4800, fama: 4, prestigio: 2, edad: 18 }),
  ],
  manualidades: [
    f('mueble', 'Hacer un mueble', 15, 0.72, 'taller', 'Has hecho una estantería y aguanta peso de verdad.', 'Has hecho una estantería. Está recta si inclinas un poco la cabeza.', { coste: 70 }),
    f('feria', 'Vender en una feria', 38, 0.62, 'tienda', 'Has montado un puesto en una feria de artesanía y has vuelto a casa casi sin nada.', 'Has montado un puesto en una feria. Ha llovido los dos días.', { paga: 650, coste: 90, edad: 14 }),
    clases('bricolaje', 52),
    f('encargos', 'Hacer muebles por encargo', 65, 0.68, 'taller', 'Has pasado meses haciendo muebles por encargo. Uno ha salido en una revista de casas.', 'Has hecho una mesa por encargo que no cabía por la puerta.', { paga: 5200, coste: 900, prestigio: 2, edad: 18 }),
  ],
  teatro: [
    f('obra', 'Actuar en una obra del barrio', 18, 0.68, 'escenario', 'Has actuado en una obra del barrio y se han reído cuando tocaba.', 'Te has quedado en blanco a mitad de la obra. Alguien del público te ha soplado la frase.'),
    f('protagonista', 'Conseguir el papel principal', 42, 0.48, 'escenario', 'Te han dado el papel principal. Al final han salido todos a saludar y te han empujado un paso adelante.', 'Has hecho la prueba para el papel principal y te han dado el del vecino que pasa por allí.', { fama: 1 }),
    clases('teatro', 54, 'escenario'),
  ],
  coro: [
    f('solo', 'Cantar un solo', 20, 0.66, 'escenario', 'Has cantado un solo y nadie ha tosido.', 'Has cantado un solo medio tono por encima. El coro ha subido contigo, por solidaridad.'),
    f('bodas', 'Cantar en bodas', 42, 0.7, 'boda', 'Has cantado en varias bodas. En una ha llorado hasta el fotógrafo.', 'Has cantado en una boda y el novio ha llegado tarde. Has repetido la misma canción cuatro veces.', { paga: 720, edad: 16 }),
    clases('canto', 56),
    f('concurso', 'Ir a un concurso de canto', 68, 0.42, 'plato', 'Has llegado a la final de un concurso de canto. Te saluda gente en el mercado.', 'Te han eliminado a la primera, con mucha educación y música triste.', { fama: 6, paga: 1500, edad: 16 }),
  ],
  fotografia: [
    f('serie', 'Hacer una serie de fotos', 15, 0.74, 'calle', 'Has hecho una serie de fotos de tu calle. La señora del quinto ha pedido una copia.', 'Has hecho doscientas fotos. En todas sale el mismo dedo.'),
    f('revista', 'Vender fotos a una revista', 40, 0.5, 'despacho', 'Una revista ha publicado una foto tuya a doble página.', 'Has mandado tus fotos a seis revistas. Una ha contestado, y era un mensaje automático.', { paga: 480, edad: 14 }),
    clases('fotografía', 52),
    f('exposicion', 'Exponer tus fotos', 64, 0.6, 'subasta', 'Has expuesto tus fotos. Una pareja se ha reconocido en una y se la ha llevado.', 'Has expuesto tus fotos en un bar. Han puesto una pizarra delante de la mejor.', { paga: 2600, coste: 450, fama: 3, prestigio: 2, edad: 16 }),
  ],
  ceramica: [
    f('vajilla', 'Hacer una vajilla', 18, 0.7, 'taller', 'Has hecho una vajilla para casa. Ahora fregar da un poco de pena.', 'El horno ha hecho su trabajo y de seis platos han salido cuatro y un cenicero.', { coste: 40 }),
    f('mercado', 'Vender en un mercado de artesanía', 40, 0.62, 'tienda', 'Has vendido casi todas las piezas. Las tazas, las primeras.', 'Has vendido dos cuencos y te han preguntado seis veces por el baño.', { paga: 560, coste: 60, edad: 14 }),
    clases('cerámica', 54),
    f('restaurante', 'Hacer los platos de un restaurante', 72, 0.6, 'restaurante', 'Un restaurante sirve en platos tuyos. Has ido a cenar solo para verlos.', 'Has entregado los platos y no cabían en el lavavajillas.', { paga: 3900, coste: 500, prestigio: 2, edad: 18 }),
  ],
  costura: [
    f('prenda', 'Hacerte una prenda', 15, 0.72, 'taller', 'Te has hecho una chaqueta y ya te han preguntado dónde la has comprado.', 'Te has hecho una chaqueta. Una manga opina otra cosa.', { coste: 30 }),
    f('arreglos', 'Hacer arreglos a otros', 36, 0.76, 'taller', 'Has arreglado media ropa del edificio. Te pagan y te traen bizcocho.', 'Has acortado un pantalón. Los dos no, uno.', { paga: 540, edad: 14 }),
    clases('costura', 52),
    f('vestido', 'Coser un traje de boda', 70, 0.62, 'boda', 'Has cosido un traje de boda. Has llorado antes que la familia.', 'Has terminado el traje la misma mañana de la boda, dentro del coche.', { paga: 2300, coste: 300, prestigio: 2, edad: 18 }),
  ],
  dj: [
    f('casa', 'Pinchar en una fiesta en casa', 15, 0.72, 'fiesta', 'Has pinchado en una fiesta y nadie ha pedido cambiar la canción.', 'Has pinchado en una fiesta. A la hora ya habían enchufado otro móvil.'),
    f('bar', 'Pinchar en un bar', 36, 0.62, 'bar', 'Has pinchado en un bar y el dueño ha cerrado una hora más tarde.', 'Has pinchado en un bar. Te han pedido la misma canción once veces.', { paga: 190, fama: 1, edad: 16 }),
    clases('mezclas', 54),
    f('sala', 'Cerrar una gran sala', 70, 0.56, 'escenario', 'Has cerrado una gran sala. Con las luces encendidas seguían bailando.', 'Se ha ido el sonido en mitad de tu mejor momento.', { paga: 2600, fama: 4, edad: 18 }),
  ],
  baile: [
    f('fiesta', 'Lucirte en una fiesta', 15, 0.75, 'fiesta', 'Te has puesto a bailar y han hecho corro.', 'Has intentado un giro. Hay vídeo.'),
    f('certamen', 'Ir a un campeonato', 42, 0.46, 'escenario', 'Has quedado en el podio de un campeonato de baile.', 'Has ido a un campeonato y se te ha soltado un zapato. Ha llegado más lejos que tú.', { paga: 450, fama: 1 }),
    clases('baile', 54, 'gimnasio'),
  ],
  lectura: [
    f('club', 'Montar un club de lectura', 25, 0.75, 'salon', 'Has montado un club de lectura y casi todos se leen el libro.', 'Has montado un club de lectura. Se habla de todo menos de libros.'),
    f('resenas', 'Escribir reseñas', 48, 0.62, 'despacho', 'Te publican reseñas en un periódico. Una autora te ha escrito para darte las gracias.', 'Te han publicado una reseña con el título de otro libro.', { paga: 520, prestigio: 1, edad: 16 }),
    f('charla', 'Dar una charla en la biblioteca', 66, 0.72, 'atril', 'Has dado una charla en la biblioteca. Han faltado sillas.', 'Has dado una charla en la biblioteca para cinco personas. Una se había equivocado de sala.', { paga: 300, prestigio: 2, edad: 16 }),
  ],
  ajedrez: [
    f('torneo', 'Jugar un torneo de barrio', 20, 0.52, 'juegos', 'Has ganado el torneo del barrio. El finalista te ha pedido la revancha allí mismo.', 'Te ha ganado un niño de nueve años que balanceaba los pies en la silla.'),
    f('simultaneas', 'Jugar contra diez a la vez', 48, 0.6, 'juegos', 'Has jugado contra diez a la vez y has ganado ocho.', 'Has jugado contra diez a la vez. A partir de la hora ya no sabías cuál era cuál.', { paga: 160, prestigio: 1 }),
    clases('ajedrez', 56, 'aula'),
    f('abierto', 'Ir a un abierto internacional', 74, 0.42, 'juegos', 'Has quedado entre los primeros de un abierto internacional. Han publicado una de tus partidas.', 'Has ido a un abierto internacional y has perdido con mucha dignidad y pocas piezas.', { paga: 2600, coste: 350, fama: 2, prestigio: 2 }),
  ],
  videojuegos: [
    f('torneo', 'Jugar un torneo local', 22, 0.5, 'juegos', 'Has ganado un torneo local. El trofeo es de plástico y está en el mejor sitio de tu cuarto.', 'Te han eliminado del torneo en cuatro minutos. Tres eran la presentación.', { paga: 120 }),
    f('probar', 'Probar juegos antes que nadie', 46, 0.68, 'despacho', 'Un estudio te ha pagado por probar un juego antes de que saliera. Has encontrado cuarenta y un fallos.', 'Te han pagado por probar un juego. Era siempre el mismo pasillo.', { paga: 850, edad: 16 }),
    f('campeonato', 'Ir a un gran campeonato', 74, 0.38, 'estadio', 'Has llegado a la final de un gran campeonato, con el público gritando tu apodo.', 'Has ido a un gran campeonato y se te ha dormido una mano en el momento clave.', { paga: 9000, fama: 5, edad: 16 }),
  ],
  astronomia: [
    f('observar', 'Organizar una noche de estrellas', 20, 0.7, 'campo', 'Has organizado una noche de estrellas y todos han visto Saturno por primera vez.', 'Has organizado una noche de estrellas. Se ha nublado a las diez y cinco.'),
    f('foto', 'Fotografiar una nebulosa', 45, 0.55, 'campo', 'Has fotografiado una nebulosa. Un planetario te ha pedido permiso para usar la imagen.', 'Llevas seis noches intentando fotografiar una nebulosa. Tienes una foto buenísima de un avión.', { paga: 260 }),
    f('cometa', 'Buscar algo nuevo en el cielo', 72, 0.22, 'campo', 'Has encontrado un asteroide que no estaba en ninguna lista. Llevará un número, y quizá tu apellido.', 'Has pasado meses mirando el mismo trozo de cielo. Sigue ahí.', { fama: 5, prestigio: 6 }),
  ],
  magia: [
    f('truco', 'Hacer trucos en una reunión', 15, 0.72, 'salon', 'Has adivinado la carta. Todavía te preguntan cómo.', 'La carta no era esa. Ni la segunda.'),
    f('fiestas', 'Actuar en cumpleaños', 38, 0.68, 'fiesta', 'Has actuado en cumpleaños todo el año. Los niños vigilan la manga equivocada.', 'En un cumpleaños, un niño ha contado en alto dónde estaba la moneda.', { paga: 780, edad: 14 }),
    f('teatro', 'Montar tu propio espectáculo', 68, 0.55, 'escenario', 'Has montado tu propio espectáculo y ha estado un mes en cartel.', 'El gran truco final se ha quedado a medias. Lo has hecho pasar por un chiste.', { paga: 4600, coste: 800, fama: 4, edad: 18 }),
  ],
  inventos: [
    f('aparato', 'Construir un aparato', 18, 0.65, 'taller', 'Has construido un aparato que riega solo. Las plantas están mejor que nunca.', 'Has construido un aparato que riega solo. También cuando no toca.', { coste: 60 }),
    f('feria', 'Presentarlo en una feria', 45, 0.5, 'escenario', 'Tu invento ha ganado un premio en una feria de ciencia.', 'Tu invento ha funcionado toda la semana menos el día de la feria.', { paga: 1200, prestigio: 2 }),
    f('patente', 'Patentar un invento', 72, 0.38, 'despacho', 'Has patentado un invento y una empresa te paga por usarlo.', 'Has intentado patentar un invento. Ya existía, desde 1931.', { paga: 14_000, coste: 1100, prestigio: 3, fama: 2, edad: 18 }),
  ],
  debate: [
    f('torneo', 'Ir a un torneo de debate', 22, 0.52, 'atril', 'Has ganado un torneo de debate defendiendo justo lo contrario de lo que piensas.', 'Has perdido un debate, y lo peor es que te han convencido.'),
    f('presentar', 'Presentar un acto', 46, 0.7, 'atril', 'Has presentado un acto y te han pedido que repitas el año que viene.', 'Has presentado un acto y has confundido a la alcaldesa con la cantante.', { paga: 320, fama: 1, edad: 16 }),
    f('conferencia', 'Dar una conferencia', 68, 0.64, 'atril', 'Has dado una conferencia y te han hecho preguntas hasta que han apagado las luces.', 'Has dado una conferencia. El micrófono ha ido a ratos.', { paga: 1500, prestigio: 3, edad: 18 }),
  ],
  mercadillo: [
    f('puesto', 'Montar un puesto', 15, 0.7, 'tienda', 'Has montado un puesto y has vendido hasta la mesa.', 'Has montado un puesto. Has comprado más de lo que has vendido.', { paga: 140 }),
    f('restaurar', 'Restaurar y revender', 45, 0.62, 'taller', 'Has comprado una cómoda por nada y, arreglada, se han peleado por ella.', 'Has restaurado una cómoda y, al terminar, has descubierto por qué era tan barata.', { paga: 1400, coste: 250, edad: 16 }),
    f('subasta', 'Encontrar una joya oculta', 72, 0.3, 'subasta', 'Entre trastos has encontrado una pieza buena de verdad. En la subasta no dejaban de levantar la mano.', 'Estabas seguro[|a] de haber encontrado algo valioso. Era una copia, y no de las buenas.', { paga: 9000, edad: 18 }),
  ],
  exploradores: [
    f('campamento', 'Organizar una acampada', 22, 0.72, 'hoguera', 'Has organizado una acampada y nadie quería volver.', 'Has organizado una acampada. Os habéis dejado las tiendas en casa.'),
    f('monitor', 'Ser monitor de campamento', 48, 0.75, 'hoguera', 'Has sido monitor[|a] de campamento todo el verano. Veinte niños saben ya hacer tu nudo.', 'Has sido monitor[|a] de campamento. Has dormido, en total, nueve horas.', { paga: 850, edad: 16, prestigio: 1 }),
  ],
  senderismo: [
    f('cima', 'Subir una gran montaña', 25, 0.62, 'campo', 'Has llegado a la cima al amanecer. No se oía absolutamente nada.', 'Te has dado la vuelta a una hora de la cima porque venía niebla. Has hecho bien.'),
    f('guia', 'Guiar excursiones', 50, 0.76, 'campo', 'Has guiado excursiones los fines de semana. Todos han vuelto, y casi todos contentos.', 'Has guiado una excursión por un atajo que no era un atajo.', { paga: 1100, edad: 18 }),
    f('travesia', 'Hacer una gran travesía', 72, 0.58, 'campo', 'Has cruzado una cordillera a pie en dieciséis días.', 'Has dejado la travesía a la mitad por una rodilla. La primera mitad era la bonita.', { coste: 700, prestigio: 1, edad: 18 }),
  ],
  huerto: [
    f('cosecha', 'Llenar la despensa', 18, 0.72, 'huerto', 'Has cosechado tantos tomates que los vecinos ya no te abren.', 'Los caracoles han cenado muy bien este año.'),
    f('mercado', 'Vender en el mercado', 42, 0.68, 'tienda', 'Has vendido tu verdura en el mercado y hay quien pregunta solo por la tuya.', 'Has llevado tu verdura al mercado el mismo día que todos los demás.', { paga: 620, edad: 16 }),
    f('jardin', 'Diseñar jardines', 66, 0.66, 'huerto', 'Has diseñado el jardín de una familia y te han mandado fotos en primavera.', 'Has diseñado un jardín precioso. El perro de la casa no opinaba lo mismo.', { paga: 3300, edad: 18 }),
  ],
  pesca: [
    f('pieza', 'Ir a por una buena pieza', 18, 0.55, 'campo', 'Has sacado una pieza enorme, le has hecho una foto y la has devuelto al agua.', 'Has pescado una bota. Del pie izquierdo.'),
    f('concurso', 'Ir a un concurso de pesca', 46, 0.46, 'campo', 'Has ganado un concurso de pesca sin decir una palabra en seis horas.', 'Has ido a un concurso de pesca y han ganado los peces.', { paga: 380, edad: 14 }),
  ],
  aves: [
    f('lista', 'Buscar un ave rara', 20, 0.5, 'campo', 'Has visto un ave rarísima. Has tardado diez minutos en atreverte a respirar.', 'Has madrugado para ver un ave rara. Has visto palomas.'),
    f('censo', 'Ayudar en un censo de aves', 46, 0.8, 'campo', 'Has participado en un censo de aves y tus datos salen en un estudio.', 'Has contado mil doscientas gaviotas. Puede que alguna dos veces.', { prestigio: 2, edad: 14 }),
    f('guia', 'Publicar una guía de aves', 72, 0.55, 'tienda', 'Has publicado una guía de las aves de tu zona. Los colegios la usan en las excursiones.', 'Has publicado una guía de aves con dos dibujos cambiados.', { paga: 1700, prestigio: 3, edad: 16 }),
  ],
  yoga: [
    f('retiro', 'Ir a un retiro', 22, 0.78, 'campo', 'Has ido a un retiro de fin de semana y has vuelto sin prisa.', 'Has ido a un retiro de silencio. Se te ha escapado la risa el primer día.', { coste: 180, edad: 16 }),
    clases('yoga', 52, 'gimnasio'),
  ],
  gimnasio: [
    f('marca', 'Batir tu marca', 20, 0.62, 'gimnasio', 'Has batido tu marca y te ha aplaudido gente que no conocías.', 'Has intentado batir tu marca. La barra ha dicho que hoy no.'),
    f('certamen', 'Competir en fuerza', 48, 0.45, 'gimnasio', 'Has quedado en el podio de una competición de fuerza.', 'Has competido en fuerza y el calentamiento se te ha hecho largo.', { paga: 350, edad: 16 }),
    f('entrenar', 'Entrenar a otras personas', 58, 0.8, 'gimnasio', 'Has entrenado a varias personas todo el año. Una ha subido las escaleras sin pararse y te ha llamado para contártelo.', 'Has entrenado a varias personas. En febrero quedaba una.', { paga: 2300, edad: 18, prestigio: 1 }),
  ],
  correr: [
    f('popular', 'Correr una carrera popular', 18, 0.65, 'calle', 'Has corrido una carrera popular y has adelantado a gente en la última cuesta.', 'Has salido demasiado rápido en la carrera. En el kilómetro cuatro ya lo sabías.', { coste: 15 }),
    f('maraton', 'Correr un maratón', 50, 0.55, 'ciudad', 'Has terminado un maratón. Has bajado las escaleras de espaldas tres días.', 'Has dejado el maratón en el kilómetro treinta. Te han abrazado tres personas que no conocías.', { coste: 90, edad: 18 }),
    f('grupo', 'Llevar un grupo de corredores', 62, 0.78, 'parque', 'Llevas un grupo que sale a correr contigo cada semana, llueva o no.', 'Tu grupo de corredores se ha convertido en un grupo de desayunos.', { paga: 900, edad: 18, prestigio: 1 }),
  ],
};
/** Lo que comparten casi todos los deportes jugados por gusto. */
const deporte = (nombre: string): Fruto[] => [
  f('amistoso', 'Jugar un torneo de aficionados', 20, 0.52, 'estadio', `Has ganado un torneo de aficionados de ${nombre}. El premio era una cesta con embutido.`, `Os han eliminado pronto en el torneo de ${nombre}, pero habéis ganado la comida de después.`, { coste: 20 }),
  f('exhibicion', 'Participar en una exhibición', 45, 0.62, 'estadio', `Te han invitado a una exhibición de ${nombre} y ha salido redonda.`, `Has hecho una exhibición de ${nombre}. El viento también ha participado.`, { fama: 1, edad: 12 }),
  { ...clases(nombre, 58, 'gimnasio'), nombre: `Enseñar ${nombre} a principiantes` },
];
/** Lo de las artes marciales que van por cinturones. */
const arteMarcial = (nombre: string): Fruto[] => [
  f('amistoso', 'Hacer una exhibición con tu grupo', 12, 0.7, 'gimnasio', `Has hecho una exhibición de ${nombre} y tu familia ha grabado a la persona de al lado.`, `Has hecho una exhibición de ${nombre}. Se te ha desatado el cinturón a la mitad.`),
  f('campeonato', 'Competir en un campeonato', 0, 0.5, 'estadio', `Has subido al podio de un campeonato de ${nombre}.`, `Te han eliminado pronto en el campeonato de ${nombre}. El rival te ha dado un abrazo.`, { paga: 420, fama: 1, coste: 40, edad: 12, cinturon: 'azul' }),
  { ...clases(nombre, 0, 'gimnasio'), edad: 18, cinturon: 'negro' },
];
const CON_GRACIA = new Set(Object.keys(PROPIOS));

/** Lo que se puede sacar de cada afición, de menos a más nivel. */
export const FRUTOS: Record<string, Fruto[]> = Object.fromEntries(AFICIONES.filter((a) => a.id !== 'idiomas').map((a) => [a.id, CON_GRACIA.has(a.id) ? PROPIOS[a.id]! : CINTURONES[a.id] ? arteMarcial(a.nombre.toLowerCase()) : deporte(a.nombre.toLowerCase())]));
