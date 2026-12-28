/** El almacén de las tiendas: de cada clase de cosa, varias que comprar. Cada año salen unas cuantas al escaparate. */
import type { FichaObjeto, GrupoObjeto } from './objetos';

type Extra = Partial<Pick<FichaObjeto, 'aficion' | 'para' | 'dura' | 'gusta'>>;
/** Nombre | precio | color | marca | detalle propio, si lo tiene. */
interface Modelo { grupo: GrupoObjeto; forma: string; detalle: string; tendencia: number; oscila: number; extra: Extra; lista: string }
const de = (grupo: GrupoObjeto) => (forma: string, detalle: string, tendencia: number, oscila: number, extra: Extra, lista: string): Modelo => ({ grupo, forma, detalle, tendencia, oscila, extra, lista });
const lujo = de('Lujo'), musica = de('Instrumentos'), coleccion = de('Coleccionables'), material = de('Material'), regalo = de('Regalos'), toca = { aficion: 'musica' }, fan = (...gusta: string[]): Extra => ({ gusta });

const MODELOS: Modelo[] = [
  lujo('pluma', 'Plumín pulido a mano y cartucho recargable', -0.03, 0.04, { aficion: 'escritura' }, 'Pluma de resina azul|65|#2b4f9c|Tintal;Pluma de madera de olivo|120|#a8713c|Tintal;Pluma lacada en rojo|240|#a3282f|Lerroux;Pluma de nácar verde|690|#2f7f6a|Lerroux;Pluma de edición numerada|2900|#4a2f7a|Brandt & Oriel'),
  lujo('cristaleria', 'Copas para una mesa de fiesta', -0.03, 0.04, {}, 'Copas de vidrio soplado|90|#dfeef5|Claravid;Copas ahumadas|180|#aeb4bd|Claravid;Copas de cristal azul|420|#a9cdf0|Boemar;Copas con filo de plata|2300|#e9eef2|Boemar'),
  lujo('vajilla', 'Para seis, con su juego de café', -0.03, 0.04, {}, 'Vajilla de loza|95|#7a4a2a|Barro Fino;Vajilla de filo azul|290|#2f5fae|Barro Fino;Vajilla de flores|640|#b5405a|Boemar;Vajilla de palacio|6900|#7a1f4a|Boemar'),
  lujo('ajedrez', 'Tablero macizo y piezas con peso', -0.01, 0.05, { aficion: 'ajedrez' }, 'Ajedrez de haya|60|#d9a45c|Osadía;Ajedrez de olivo|210|#b98a50|Lerroux;Ajedrez de palisandro|540|#7a3f2a|Lerroux;Ajedrez de un gran torneo|7600|#8a5433|Sin marca'),
  lujo('lamina', 'Tirada corta, numerada a lápiz', -0.02, 0.09, {}, 'Lámina del mar en calma|45|#3a8fc0;Lámina de otoño|60|#d9772f;Lámina de una noche de verano|85|#3a4aa0;Serigrafía de autor|340|#b5405a'),
  lujo('fotografia', 'Copia en papel de algodón, con marco', 0, 0.14, {}, 'Fotografía de montaña|190|#23272e;Fotografía de un desierto|430|#8a5a38;Fotografía de una expedición|2600|#23272e;Fotografía de una gran retrospectiva|15500|#23272e'),
  lujo('cuadro', 'Óleo sobre lienzo, enmarcado', 0, 0.2, {}, 'Paisaje del rastro|80|#7fa8c9;Marina al atardecer|560|#e08a5a;Paisaje de invierno|2200|#9fb6d8;Valle de primavera|4300|#5fb0c0;Paisaje de un maestro olvidado|21000|#c98ab0'),
  lujo('escultura', 'Pieza firmada en la base', 0.005, 0.16, {}, 'Figura de barro cocido|130|#b9683f;Figura de mármol|1900|#e3e0da;Figura de piedra negra|3400|#30343b;Bronce de un escultor consagrado|46000|#8a6a35'),
  lujo('lienzo', 'Puede valer mucho o nada', 0, 0.36, {}, 'Lienzo de fin de carrera|260|#3a7ab8;Abstracto en verde|1200|#3f8f63;Abstracto en rojo|3100|#c1433a;Lienzo de una joven promesa|12500|#7a4aa8'),
  lujo('retrato', 'Con certificado y muchas preguntas', 0.015, 0.14, {}, 'Retrato de anticuario|1700|#6a2433;Retrato de una condesa|9800|#2f5b7a;Retrato de taller de maestro|78000|#a3282f'),
  lujo('firma', 'De las que se miran dos veces', 0.02, 0.2, {}, 'Composición en azul|64000|#2f5fae;Composición en naranja|118000|#e07a2f;Obra cumbre de un gran nombre|640000|#c1283c'),
  lujo('jarron', 'Torneado y pintado a mano', 0, 0.08, {}, 'Jarrón de cerámica|40|#c9744a|Barro Fino;Jarrón azul esmaltado|150|#2f5fae|Barro Fino;Jarrón de porcelana verde|720|#2f8f7a|Boemar;Jarrón imperial|18500|#a3282f|Sin marca'),
  lujo('lampara', 'Da una luz que lo mejora todo', -0.04, 0.03, {}, 'Lámpara de mesilla|55|#d9a45c|Luz Mansa;Lámpara de tela verde|130|#3f8f63|Luz Mansa;Lámpara de seda|480|#b5405a|Luz Mansa;Lámpara de cristal emplomado|3900|#3a7a9c|Sin marca'),
  lujo('terraqueo', 'Gira con un solo dedo', -0.01, 0.06, {}, 'Globo terráqueo|70|#3a7ab8|Lerroux;Globo terráqueo antiguo|560|#b98a50|Lerroux;Globo terráqueo de coleccionista|8800|#2f6f6a|Sin marca'),
  lujo('relojmesa', 'Da las horas, y también las medias', 0, 0.06, {}, 'Reloj de sobremesa|140|#a8713c|Tempora;Reloj de péndulo|760|#6b3a22|Tempora;Reloj de sobremesa francés|5600|#5a2a22|Helvar'),
  lujo('cuberteria', 'En su estuche forrado', -0.02, 0.04, {}, 'Cubertería de acero|120|#a8713c|Fogonia;Cubertería de fiesta|680|#7a4326|Boemar;Cubertería de plata|4200|#4a2a1c|Boemar'),
  lujo('alfombra', 'Anudada a mano, con flecos', 0, 0.06, {}, 'Alfombra de lana|160|#3f8f63|Nudo Alto;Alfombra azul|520|#2f4f8f|Nudo Alto;Alfombra de nómadas|2700|#a3282f|Nudo Alto;Alfombra de seda|14800|#6a2f6f|Nudo Alto'),
  lujo('baul', 'Huele a madera y a viaje', 0.005, 0.07, {}, 'Baúl de pino|110|#c98a4a;Baúl de viaje|480|#7a4a2a;Baúl de un transatlántico|3600|#5a2f22'),
  lujo('espejo', 'Con el marco tallado', -0.01, 0.05, {}, 'Espejo dorado|95|#d9a942|Luz Mansa;Espejo de plata envejecida|430|#b9c2ca|Luz Mansa;Espejo de salón de baile|7200|#d9a942|Sin marca'),
  lujo('candelabro', 'Tres brazos y mucha ceremonia', 0, 0.05, {}, 'Candelabro de latón|75|#c9a24a|Luz Mansa;Candelabro de plata|1500|#c3ccd4|Boemar;Candelabro de oro viejo|9400|#d9a942|Sin marca'),
  lujo('gramofono', 'Suena con ruido de lluvia', 0.01, 0.09, {}, 'Gramófono restaurado|580|#2f6f5a;Gramófono de bocina roja|1400|#a3282f;Gramófono de colección|6300|#c9a24a'),
  lujo('escribir', 'Cinta nueva y todas las teclas', 0.005, 0.08, { aficion: 'escritura' }, 'Máquina de escribir verde|180|#5a9a82|Lerroux;Máquina de escribir roja|390|#c1433a|Lerroux;Máquina de una escritora famosa|11200|#2b333d|Lerroux'),

  musica('armonica', 'Diez agujeros y cabe en un bolsillo', -0.05, 0.03, toca, 'Armónica de iniciación|18|#3a7ab8|Volari;Armónica de blues|75|#a3282f|Volari;Armónica cromática|260|#23272e|Volari'),
  musica('ukelele', 'Cuatro cuerdas y buen humor', -0.04, 0.03, toca, 'Ukelele de colores|38|#3fa7b8|Costa Brava;Ukelele amarillo|52|#f0c04f|Costa Brava;Ukelele de koa|420|#a0522d|Costa Brava'),
  musica('guitarra', 'Tapa maciza y buen sonido', -0.02, 0.04, toca, 'Guitarra de estudio|130|#dca45a|Costa Brava;Guitarra acústica|290|#c97a3a|Costa Brava;Guitarra negra|360|#2a2d33|Redwave;Guitarra flamenca|1650|#e8c07a|Taller Ansaldi;Guitarra de concierto|6400|#b5622f|Taller Ansaldi'),
  musica('electrica', 'Tres pastillas y palanca', -0.03, 0.05, toca, 'Guitarra eléctrica de estreno|190|#23272e|Redwave;Guitarra eléctrica roja|540|#c1283c|Redwave;Guitarra eléctrica azul|1150|#2f6fc4|Redwave;Guitarra eléctrica verde mar|2100|#5fb7a5|Redwave;Guitarra de una gira histórica|24500|#d9a942|Redwave'),
  musica('bajo', 'Cuatro cuerdas que se notan en el pecho', -0.03, 0.04, toca, 'Bajo eléctrico|240|#3a63b8|Redwave;Bajo color crema|780|#ead9b0|Redwave;Bajo de estudio|2600|#8a2f3a|Redwave'),
  musica('violin', 'Con arco y estuche', 0, 0.05, toca, 'Violín de estudio|160|#b5622f|Volari;Violín de orquesta|1400|#8a4424|Taller Ansaldi;Violín de autor|12800|#a03f22|Taller Ansaldi'),
  musica('chelo', 'Suena como una voz', 0, 0.05, toca, 'Violonchelo de estudio|640|#a8562a|Volari;Violonchelo de orquesta|3900|#8a4424|Taller Ansaldi;Violonchelo de solista|39000|#7a2f1c|Taller Ansaldi'),
  musica('bateria', 'Avisa a los vecinos', -0.06, 0.04, toca, 'Batería compacta|390|#3a63b8|Redwave;Batería roja|890|#c1283c|Redwave;Batería de gira|3700|#23272e|Redwave'),
  musica('teclado', 'Se puede tocar con cascos', -0.12, 0.04, toca, 'Teclado de iniciación|110|#4a5058|Volari;Teclado de escenario|1900|#a3282f|Volari;Órgano de concierto|5200|#2b333d|Grauer'),
  musica('piano', 'Tres pedales y banqueta', -0.03, 0.04, toca, 'Piano de segunda mano|950|#8a5433|Grauer;Piano blanco|4300|#e9e5dc|Grauer;Piano de caoba|11500|#6b2a1c|Grauer'),
  musica('pianocola', 'Hace falta un salón', -0.015, 0.04, toca, 'Piano de media cola|18500|#23262d|Grauer;Piano de cola blanco|44000|#ece8df|Grauer;Piano de cola de un gran teatro|135000|#4a1f1a|Grauer'),
  musica('saxofon', 'Cañas de repuesto incluidas', -0.03, 0.04, toca, 'Saxofón de estudio|480|#d9a942|Lemaire;Saxofón plateado|3100|#c3ccd4|Lemaire;Saxofón de jazz|7900|#b8863a|Lemaire'),
  musica('flauta', 'Plateada y muy ligera', -0.03, 0.04, toca, 'Flauta de estudio|140|#c3ccd4|Lemaire;Flauta de plata|2400|#dfe5ea|Lemaire;Flauta de oro|22500|#d9a942|Lemaire'),
  musica('clarinete', 'Madera negra y llaves plateadas', -0.03, 0.04, toca, 'Clarinete de estudio|210|#2b2f36|Lemaire;Clarinete de granadillo|2900|#2a1c18|Lemaire'),
  musica('trompeta', 'Se oye desde la calle', -0.03, 0.04, toca, 'Trompeta de estudio|170|#d9a942|Lemaire;Trompeta plateada|1300|#c3ccd4|Lemaire;Trompeta de solista|5400|#c98a3a|Lemaire'),
  musica('acordeon', 'Fuelle nuevo y correas de piel', -0.02, 0.04, toca, 'Acordeón pequeño|260|#c1283c|Volari;Acordeón verde|1100|#2f7a5a|Volari;Acordeón de concierto|7300|#23272e|Volari'),
  musica('arpa', 'Cuarenta y siete cuerdas', 0, 0.04, toca, 'Arpa celta|1900|#b98050|Taller Ansaldi;Arpa de concierto|27500|#d9a942|Taller Ansaldi'),
  musica('cajon', 'Te sientas encima y a tocar', -0.03, 0.03, toca, 'Cajón flamenco|85|#c98a4a|Costa Brava;Cajón de abedul|230|#e0bd86|Costa Brava'),
  musica('banjo', 'Alegre hasta cuando no quiere', -0.02, 0.04, toca, 'Banjo de cinco cuerdas|320|#8a5433|Costa Brava;Banjo de feria|1250|#5a2f22|Costa Brava'),
  musica('tambor', 'Parche tensado con cuerda', -0.03, 0.03, toca, 'Tambor de banda|70|#c1283c|Redwave;Tambor de desfile|310|#2f5fae|Redwave'),
  musica('xilofono', 'Láminas afinadas una a una', -0.03, 0.03, toca, 'Xilófono de colores|45|#c1283c|Volari;Xilófono de orquesta|2700|#23272e|Volari'),

  musica('viola', 'Algo mayor que el violín y más grave', 0, 0.05, toca, 'Viola de estudio|210|#8a4424|Volari;Viola de orquesta|1700|#7a3f1f|Taller Ansaldi;Viola de autor|13500|#6b2f18|Taller Ansaldi'),
  musica('contrabajo', 'Se toca de pie y se nota en el suelo', 0, 0.05, toca, 'Contrabajo de estudio|890|#8a5433|Volari;Contrabajo de jazz|4600|#6b3a1e|Taller Ansaldi;Contrabajo de gran orquesta|32000|#5a2a16|Taller Ansaldi'),
  musica('trombon', 'Con vara y sin botones', -0.03, 0.04, toca, 'Trombón de estudio|260|#d9a942|Lemaire;Trombón plateado|1500|#c3ccd4|Lemaire;Trombón de solista|4800|#c98a3a|Lemaire'),

  material('bicicleta', 'Con timbre y luces', -0.12, 0.03, { aficion: 'ciclismo' }, 'Bicicleta de paseo|170|#3a7ab8|Rodalía;Bicicleta de montaña|480|#2f7a5a|Rodalía;Bicicleta de carretera|1350|#c1283c|Rodalía;Bicicleta de carbono|5200|#23272e|Cumbrera;Bicicleta de equipo profesional|11800|#e07a2f|Cumbrera'),
  material('telescopio', 'Trípode firme y dos oculares', -0.08, 0.03, { aficion: 'astronomia' }, 'Telescopio de iniciación|120|#3a63b8|Alta Noche;Telescopio de jardín|460|#26508f|Alta Noche;Telescopio de gran apertura|1900|#23272e|Alta Noche;Telescopio de observatorio|9400|#e3e0da|Alta Noche'),
  material('mesadj', 'Dos platos y un mezclador', -0.12, 0.03, { aficion: 'dj' }, 'Mesa de DJ para empezar|190|#3a63b8|Redwave;Mesa de DJ de fiesta|620|#30363d|Redwave;Mesa de DJ de sala|2300|#7a2f3a|Redwave;Mesa de DJ de festival|6900|#4a2f7a|Redwave'),

  coleccion('cromos', 'De los que ya nadie cambia', 0.005, 0.3, {}, 'Sobre de cromos antiguos|25|#c1283c;Cromos de un Mundial|190|#2f6fc4;Cromo con un error de imprenta|2900|#d98a2f'),
  coleccion('figuras', 'Pintadas a mano, en su caja', 0, 0.12, {}, 'Tres soldados de plomo|45|#a3282f|Miniaturas Belmar;Guardia de honor|320|#23272e|Miniaturas Belmar;Regimiento completo|1800|#6a2f6f|Miniaturas Belmar'),
  coleccion('vinilos', 'Funda original y sin rayas', 0.01, 0.1, {}, 'Lote de vinilos de los ochenta|85|#7a4aa8;Vinilo de edición japonesa|240|#c1283c;Vinilo firmado|1500|#23272e;Prensado de prueba|5800|#2f5fae'),
  coleccion('sellos', 'Dentados perfectos', -0.01, 0.07, {}, 'Sellos del mundo|35|#3a7a5a;Sellos de animales|140|#a8713c;Sellos con sobrecarga|2600|#7b2f3a;Una hoja entera sin usar|16500|#2b3f6a'),
  coleccion('comics', 'En funda y sin doblar', 0.012, 0.18, {}, 'Cómics de segunda mano|30|#3a63b8;Cómics de una serie completa|260|#c1283c;Primer número|3800|#7a4aa8;Primer número sin abrir|29000|#d98a2f'),
  coleccion('monedas', 'Clasificadas por año', 0.008, 0.1, {}, 'Monedas de cobre|40|#b5622f;Monedas de un naufragio|2900|#c3ccd4;Monedas de oro|7400|#d9a942'),
  coleccion('monedaoro', 'Con su certificado', 0.012, 0.1, {}, 'Moneda de bronce antigua|95|#a86a35;Moneda de plata griega|1900|#c3ccd4;Moneda de oro de un reino perdido|58000|#d9a942'),
  coleccion('camiseta', 'Con certificado y en su marco', 0.01, 0.18, { aficion: 'futbol' }, 'Camiseta de un filial|110|#2f7a5a;Camiseta de una final|920|#2f5fae;Camiseta de un debut|6100|#c1283c'),
  coleccion('vino', 'Guardadas a oscuras y a buena temperatura', 0.012, 0.13, {}, 'Botellas de una cooperativa|55|#5a2030|Bodegas Alcorán;Botellas de crianza|210|#24452f|Bodegas Alcorán;Botellas de una añada mítica|9800|#2a3a24|Viña Serena;Botellas centenarias|47000|#3a2417|Viña Serena'),
  coleccion('libro', 'Papel de hilo y lomo cosido', 0.012, 0.1, { aficion: 'lectura' }, 'Libro de viajes antiguo|70|#2f5f4a;Libro de botánica ilustrado|850|#3f6f3a;Libro de horas|13500|#7a1f2c;Primera edición de un clásico|88000|#2b3f6a'),
  coleccion('maqueta', 'Funciona, y pita', 0, 0.09, {}, 'Locomotora roja|95|#c1283c|Miniaturas Belmar;Locomotora verde|280|#2f7a5a|Miniaturas Belmar;Locomotora de latón|3300|#c9a24a|Miniaturas Belmar'),
  coleccion('miniatura', 'Abre las puertas y gira las ruedas', 0.005, 0.12, {}, 'Coche en miniatura|20|#3a7ab8|Miniaturas Belmar;Deportivo en miniatura|65|#c1283c|Miniaturas Belmar;Coche de hojalata|490|#3f8f63|Miniaturas Belmar;Prototipo en miniatura|4100|#23272e|Miniaturas Belmar'),
  coleccion('mineral', 'Sacado de la roca con cuidado', 0.003, 0.08, {}, 'Geoda de amatista|60|#8547b8;Cuarzo rosa|130|#e3a0b8;Fluorita verde|540|#4fa58a;Aguamarina en bruto|4700|#5fc3cf'),
  coleccion('fosil', 'Lleva aquí mucho más que tú', 0.006, 0.08, {}, 'Amonites pequeño|30|#b9a27c;Amonites pulido|210|#8a6a45;Amonites gigante|3500|#5f5548'),
  coleccion('mapa', 'Con costas que no existen', 0.01, 0.09, {}, 'Mapa antiguo de la comarca|80|#7a9a5a;Mapa de navegante|1700|#4a8a9c;Mapa de una isla perdida|19500|#a8713c'),
  coleccion('balonfirmado', 'Firmado por todo el equipo', 0.008, 0.17, { aficion: 'futbol' }, 'Balón firmado|230|#23272e;Balón de una final|2800|#2f5fae;Balón del gol más famoso|31000|#a3282f'),
  coleccion('cartel', 'De cuando se pegaban en la calle', 0.012, 0.13, {}, 'Cartel de cine|35|#3a63b8;Cartel de estreno|460|#a3282f;Cartel de una película perdida|8200|#2f6f5a'),

  regalo('rosas', 'Con el tallo largo', -0.9, 0.02, { para: 'pareja', dura: 1 }, 'Una rosa y ocho más|24|#e58fa8|Floristería Brisa;Rosas blancas|46|#f0ebdf|Floristería Brisa;Rosas amarillas|44|#f0c04f|Floristería Brisa;Cien rosas rojas|310|#a81e33|Floristería Brisa'),
  regalo('flores', 'Recién cortadas', -0.9, 0.02, { para: 'pareja', dura: 1 }, 'Ramo silvestre|16|#7a4aa8|Floristería Brisa;Ramo azul|34|#3a63b8|Floristería Brisa;Ramo enorme|120|#e2574c|Floristería Brisa'),
  regalo('comic', 'Tapa dura y a todo color', -0.1, 0.02, fan('lectura', 'videojuegos', 'dibujo'), 'Cómic de aventuras|18|#c1283c;Cómic de misterio|27|#3a3f6a;Cómic de edición especial|68|#d98a2f'),
  regalo('novela', 'De las que quitan el sueño', -0.15, 0.02, fan('lectura', 'escritura', 'debate'), 'Novela negra|19|#23272e;Novela histórica|26|#8a4424;Novela de amor|18|#b5405a;Novela en edición de lujo|85|#2f5f4a'),
  regalo('disco', 'Doble, con el libreto dentro', -0.04, 0.04, fan('musica', 'coro', 'baile'), 'Disco de jazz|29|#2f5fae|Surco Lento;Disco de baile|31|#c94f8f|Surco Lento;Disco en directo|58|#c1433a|Surco Lento;Caja de discos completa|195|#23272e|Surco Lento'),
  regalo('videojuego', 'Para jugar en compañía', -0.35, 0.02, fan('videojuegos', 'ajedrez', 'inventos'), 'Videojuego de carreras|45|#e07a2f|Mandovivo;Videojuego de estrategia|52|#3f8f63|Mandovivo;Videojuego de coleccionista|140|#7a4aa8|Mandovivo'),
  regalo('balon', 'Cosido a mano', -0.25, 0.02, fan('futbol', 'baloncesto', 'voleibol', 'rugby', 'deporte'), 'Balón de colores|20|#3a7ab8|Trotín;Balón rojo y blanco|36|#c1283c|Trotín;Balón de competición|115|#2f7a5a|Trotín'),
  regalo('mancuernas', 'Con buen agarre', -0.4, 0.02, fan('correr', 'gimnasio', 'deporte', 'senderismo', 'tenis', 'padel'), 'Mancuernas ligeras|35|#3fa7b8|Trotín;Mancuernas de goma|75|#30363d|Trotín;Juego completo de pesas|330|#a3282f|Trotín'),
  regalo('pinturas', 'Colores vivos y pinceles suaves', -0.2, 0.02, fan('dibujo', 'manualidades', 'fotografia'), 'Caja de acuarelas|22|#c98a4a|Carmín Viejo;Caja de óleos|95|#8a5433|Carmín Viejo;Estudio completo de pintura|260|#6b3a22|Carmín Viejo'),
  regalo('juegomesa', 'Se aprende en diez minutos', -0.1, 0.02, fan('ajedrez', 'magia', 'debate', 'idiomas'), 'Juego de cartas|14|#c1283c|Osadía;Juego de detectives|32|#3a3f6a|Osadía;Juego de imperios|74|#3f7a52|Osadía'),
  regalo('cocina', 'Para quien cocina de verdad', -0.15, 0.02, fan('cocina'), 'Sartén y cazo|42|#c1433a|Fogonia;Batería de cocina|190|#23272e|Fogonia;Batería de cobre|470|#b5622f|Fogonia'),
  regalo('planta', 'Fácil de cuidar', -0.2, 0.02, fan('huerto', 'aves', 'senderismo'), 'Planta en maceta roja|17|#b9573a|Floristería Brisa;Planta en maceta azul|29|#3a63b8|Floristería Brisa;Planta gigante|96|#e3e0da|Floristería Brisa'),
  regalo('mochila', 'Cómoda y con muchos bolsillos', -0.15, 0.02, fan('senderismo', 'exploradores', 'pesca', 'esqui', 'ciclismo', 'aves'), 'Mochila pequeña|38|#3a7ab8|Rodalía;Mochila roja|64|#a3382f|Rodalía;Mochila de gran travesía|215|#5a6a3a|Rodalía'),
  regalo('esterilla', 'Con su cojín a juego', -0.2, 0.02, fan('yoga', 'baile', 'gimnasio'), 'Esterilla verde|24|#4f9a7a|Alba Suave;Esterilla de corcho|68|#b98a5a|Alba Suave'),
  regalo('entradas', 'Dos, para la misma noche', -0.9, 0.02, { dura: 1, gusta: ['musica', 'coro', 'baile', 'teatro'] }, 'Entradas de grada|60|#3a7ab8;Entradas para el teatro|84|#a3282f;Entradas de primera fila|290|#c9932f'),
  regalo('jersey', 'Abriga y no pica', -0.3, 0.02, {}, 'Jersey rojo de invierno|42|#b03a3a|Alba Suave;Jersey verde|60|#3f7a5a|Alba Suave;Jersey de cachemir|240|#a88a70|Alba Suave'),
  regalo('bombones', 'No duran ni una tarde', -0.9, 0.02, { dura: 1 }, 'Bombones de leche|13|#8a4f2c|Cacaolina;Bombones en caja azul|28|#2f4f8f|Cacaolina;Bombones de maestro chocolatero|74|#4a2330|Cacaolina'),
  regalo('peluche', 'Blando, blandísimo', -0.2, 0.02, { para: 'ninos' }, 'Oso de peluche|18|#c98a4a|Osadía;Oso blanco de peluche|28|#e9e2d6|Osadía;Oso gris de peluche|46|#8b93a0|Osadía'),
  regalo('juguete', 'Madera lisa y colores que no se van', -0.12, 0.02, { para: 'ninos' }, 'Tren de tres vagones|34|#c1283c|Osadía;Tren con estación|98|#5da84e|Osadía'),
  regalo('casamunecas', 'Con muebles dentro', -0.06, 0.03, { para: 'ninos' }, 'Casita de muñecas|75|#e9c98a|Osadía;Mansión de muñecas|340|#e58fa8|Osadía'),
  regalo('muneca', 'Con trenzas y vestido de lunares', -0.12, 0.02, { para: 'ninos' }, 'Muñeca de trapo|22|#c1283c|Osadía;Muñeca con vestido azul|36|#3a63b8|Osadía;Muñeca de porcelana|165|#7a4aa8|Osadía'),
  regalo('cochejuguete', 'Se tira de la cuerda y anda', -0.15, 0.02, { para: 'ninos' }, 'Coche de arrastre|16|#c1283c|Osadía;Coche de madera|33|#5da84e|Osadía;Coche de bomberos sin escalera|48|#e07a2f|Osadía'),
  regalo('patines', 'Se ajustan según crece', -0.2, 0.02, { para: 'ninos' }, 'Patines azules|39|#3a63b8|Trotín;Patines rosas|44|#d9618f|Trotín;Patines de velocidad|125|#23272e|Trotín'),
  regalo('peonza', 'El récord está en dos minutos', -0.08, 0.02, { para: 'ninos' }, 'Peonza de madera|8|#c1283c|Osadía;Peonza de colores|14|#3fa7b8|Osadía'),
  regalo('cometa', 'Solo falta que haga viento', -0.2, 0.02, { para: 'ninos' }, 'Cometa roja|15|#c1283c|Osadía;Cometa de acrobacias|54|#5da84e|Osadía'),
  regalo('libro', 'Con una página en blanco al principio', -0.08, 0.02, fan('lectura', 'escritura'), 'Diario de piel|28|#7a4326|Tintal;Cuaderno de viaje|44|#2f5f6a|Tintal'),
  regalo('abierto', 'Con una frase escrita a mano', -0.1, 0.02, {}, 'Libro de poemas dedicado|26|#b5405a;Libro de recetas de familia|38|#a8713c'),
  regalo('album', 'Hecho a mano', -0.1, 0.02, {}, 'Álbum de un viaje|48|#2f6f8f;Álbum de toda una vida|160|#6b2a3a'),
  regalo('perfume', 'Huele a algo que ya no se olvida', -0.4, 0.02, { para: 'pareja' }, 'Colonia fresca|32|#5fb7c0|Isolde;Perfume de noche|130|#4a2f7a|Isolde;Perfume de autor|340|#c9a24a|Isolde'),
  regalo('cesta', 'Con lazo y todo', -0.9, 0.02, { dura: 1 }, 'Cesta de desayuno|45|#c99a5c|La Alacena;Cesta de lujo|290|#8a5a38|La Alacena'),
  regalo('cajamusica', 'Se le da cuerda por un lado', -0.03, 0.03, { para: 'pareja' }, 'Caja de música azul|85|#2f4f8f|Volari;Caja de música antigua|420|#6b3a22|Volari'),
  regalo('aerostatico', 'Un amanecer para dos', -0.9, 0.02, { para: 'pareja', dura: 1 }, 'Vuelo en globo compartido|180|#e2574c|Alto Vuelo;Vuelo en globo con desayuno|460|#7a4aa8|Alto Vuelo'),
  regalo('velas', 'Se quedan encendidas toda la cena', -0.7, 0.02, {}, 'Velas perfumadas|19|#8a5fb0|Luz Mansa;Velas de cera de abeja|37|#e0a03a|Luz Mansa'),
  regalo('taza', 'La favorita desde el primer día', -0.2, 0.02, {}, 'Taza con un corazón|11|#c1283c|Barro Fino;Taza azul|13|#2f5fae|Barro Fino;Taza de taller|29|#4f8a6a|Barro Fino'),
  regalo('te', 'Con cuatro tés distintos', -0.1, 0.02, {}, 'Tetera de flores|33|#4f8a9c|Barro Fino;Tetera roja|56|#b03a3a|Barro Fino;Tetera japonesa|145|#30363d|Barro Fino'),
  regalo('puzle', 'Falta una pieza, pero aparece', -0.1, 0.02, fan('ajedrez', 'manualidades', 'inventos'), 'Puzle de un lago|15|#3a7ab8|Osadía;Puzle de mil piezas|24|#5da84e|Osadía;Puzle de cinco mil piezas|62|#7a4aa8|Osadía'),
  regalo('paraguas', 'Aguanta el viento', -0.2, 0.02, {}, 'Paraguas rojo|21|#b5303c|Rodalía;Paraguas azul marino|39|#24406a|Rodalía;Paraguas de mango tallado|110|#2f5f4a|Rodalía'),
  regalo('marco', 'Con una foto vuestra', -0.1, 0.02, {}, 'Foto enmarcada|18|#8a5433;Foto en marco de plata|92|#c3ccd4'),
  regalo('tarta', 'Con su nombre escrito', -0.9, 0.02, { dura: 1 }, 'Tarta de fresa|30|#f0a8b8|Cacaolina;Tarta de chocolate|34|#7a4326|Cacaolina;Tarta de cuatro pisos|180|#cfe3ee|Cacaolina'),
  regalo('manta', 'Para pelearse por ella en el sofá', -0.2, 0.02, {}, 'Manta de cuadros|32|#a3382f|Alba Suave;Manta gris|45|#7b8692|Alba Suave;Manta de lana buena|135|#2f5f6a|Alba Suave'),
];

const llave = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/-$/, '');
type Hacer = (grupo: GrupoObjeto, id: string, nombre: string, marca: string | undefined, detalle: string, calidad: number, precio: number, tendencia: number, oscila: number, extra: Extra) => FichaObjeto;
export const surtir = (cosa: Hacer): FichaObjeto[] => MODELOS.flatMap((m) => m.lista.split(';').map((x) => {
  const [nombre, cuanto, color, marca] = x.split('|') as [string, string, string, string?], precio = Number(cuanto), tramos = m.grupo === 'Regalos' ? [40, 90, 1e9] : [100, 600, 8000];
  return { ...cosa(m.grupo, `t-${m.forma}-${llave(nombre)}`, nombre, marca, m.detalle, 1 + tramos.filter((t) => precio >= t).length, precio, m.tendencia, m.oscila, m.extra), pinta: [m.forma, color] as [string, string] };
}));

/** Forma y color de lo que se vende desde siempre. */
export const PINTAS: Record<string, [forma: string, color: string]> = {
  pluma: ['pluma', '#23272e'], cristaleria: ['cristaleria', '#dfeef5'], vajilla: ['vajilla', '#c99a3a'], 'ajedrez-marfil': ['ajedrez', '#8a5433'], lamina: ['lamina', '#7a4aa8'], 'fotografia-autor': ['fotografia', '#23272e'], 'cuadro-local': ['cuadro', '#5b9bd0'], escultura: ['escultura', '#a06a35'], 'pintor-emergente': ['lienzo', '#e07a2f'], 'pintura-siglo': ['retrato', '#2f6f5a'], 'gran-firma': ['firma', '#c98a4a'],
  armonica: ['armonica', '#8a5433'], ukelele: ['ukelele', '#b06a35'], guitarra: ['guitarra', '#d9954c'], electrica: ['electrica', '#ead9b0'], bateria: ['bateria', '#7a4aa8'], teclado: ['teclado', '#23272e'], saxofon: ['saxofon', '#d9a942'], violin: ['violin', '#a8562a'], piano: ['piano', '#7a4326'], 'piano-cola': ['pianocola', '#1b1e24'], 'violin-antiguo': ['violin', '#7a3418'],
  cromos: ['cromos', '#a3282f'], figuras: ['figuras', '#c1283c'], vinilos: ['vinilos', '#e2574c'], sellos: ['sellos', '#7b2f3a'], comics: ['comics', '#c1283c'], monedas: ['monedas', '#c3ccd4'], camiseta: ['camiseta', '#d8434e'], vino: ['vino', '#24452f'], 'primera-edicion': ['libro', '#7a2f2a'], 'moneda-oro': ['monedaoro', '#d9a942'],
  rosas: ['rosas', '#b3122e'], flores: ['flores', '#d9618f'], comic: ['comic', '#2f7f6a'], novela: ['novela', '#2f6a8a'], disco: ['disco', '#7a4aa8'], videojuego: ['videojuego', '#3fa7b8'], balon: ['balon', '#23272e'], mancuernas: ['mancuernas', '#30363d'], pinturas: ['pinturas', '#a8713c'], 'juego-mesa': ['juegomesa', '#3a63b8'], cuchillos: ['cocina', '#2b333d'], planta: ['planta', '#c9744a'], mochila: ['mochila', '#2f7a5a'], esterilla: ['esterilla', '#7a5fb0'], entradas: ['entradas', '#7a3fb5'], jersey: ['jersey', '#2f5d8a'], bombones: ['bombones', '#a3203c'], peluche: ['peluche', '#b57a45'], juguete: ['juguete', '#7a4aa8'], 'casa-munecas': ['casamunecas', '#cfe3ee'], 'libro-dedicado': ['abierto', '#26508f'], 'album-fotos': ['album', '#8a5a38'], perfume: ['perfume', '#e79f7a'], cesta: ['cesta', '#b98050'], 'caja-musica': ['cajamusica', '#a33f4c'], globo: ['aerostatico', '#c1283c'],
  movil: ['movil', '#23272e'], portatil: ['portatil', '#4a5058'], consola: ['consola', '#23272e'], camara: ['camara', '#23272e'], televisor: ['televisor', '#15171b'], telescopio: ['telescopio', '#26508f'],
};

const cifra = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h ^ (h >>> 15)) >>> 0; };
/**
 * Lo que hay este año, de barato a caro. Todo el almacén se parte en tramos de precio y cada tramo es una rueda barajada
 * que avanza con los años: siempre hay algo para cada bolsillo y nada vuelve hasta que ha salido lo demás.
 */
export function deTemporada(todas: FichaObjeto[], anio: number, vida: number, cuantas: number): FichaObjeto[] {
  const orden = [...todas].sort((a, b) => a.precio - b.precio || (a.id < b.id ? -1 : 1)), tramos = Math.ceil(cuantas / 3);
  return Array.from({ length: tramos }, (_, i) => {
    const tramo = orden.slice(Math.floor((i * orden.length) / tramos), Math.floor(((i + 1) * orden.length) / tramos)).sort((a, b) => cifra(`${vida}${a.id}`) - cifra(`${vida}${b.id}`));
    return Array.from({ length: Math.min(3, tramo.length) }, (_, k) => tramo[(anio * 3 + k) % tramo.length]!);
  }).flat().sort((a, b) => a.precio - b.precio);
}
