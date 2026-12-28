import { COCINAS, PLATOS, type Articulo, type Cocina } from './cocina';

/** Lo que cada tipo de empresa tiene de suyo: qué vende, qué puede hacer y qué encargos le llegan. */
export interface Jugada { id: string; nombre: string; detalle: string; /** Parte de las ventas de un año corriente. */ coste: number; exito: number; bien: string; mal: string; fama: number; clientes: number; caja: number }
export interface Encargo { nombre: string; /** Lo que deja si sale bien y lo que cuesta si sale mal, en parte de las ventas de un año. */ gana: number; pierde: number; /** De 0 a 100: el equipo que hace falta. */ pide: number; bien: string; mal: string }
export interface Propio {
  /** Cómo se llama lo que ofrece, y cómo se cuenta lo vendido. */
  oferta: string; unidad: string; articulos: Articulo[]; base: number;
  jugadas: Jugada[];
  encargos?: { titulo: string; lista: Encargo[] };
}
const lista = (tipo: string, texto: string): Articulo[] => texto.split(';').map((t, i) => { const [nombre, precio, coste, gusta] = t.trim().split('|'); return { id: `${tipo}-${i}`, nombre: nombre!, precio: Number(precio), coste: Number(coste), gusta: Number(gusta) }; });
const j = (id: string, nombre: string, detalle: string, [coste, exito, fama, clientes, caja]: [number, number, number, number, number], bien: string, mal: string): Jugada => ({ id, nombre, detalle, coste, exito, bien, mal, fama, clientes, caja });
const c = (nombre: string, gana: number, pierde: number, pide: number, bien: string, mal: string): Encargo => ({ nombre, gana, pierde, pide, bien, mal });
const p = (tipo: string, oferta: string, unidad: string, base: number, articulos: string, jugadas: Jugada[], encargos?: Propio['encargos']): Propio => ({ oferta, unidad, base, articulos: lista(tipo, articulos), jugadas, ...(encargos && { encargos }) });

export const PROPIO: Record<string, Propio> = {
  restaurante: { oferta: 'La carta', unidad: 'platos', base: 7, articulos: PLATOS.mediterranea, jugadas: [
    j('critico', 'Invitar a un crítico', 'Viene, prueba y escribe', [0.012, 0.55, 14, 1.06, 0], 'La crítica habla de tu cocina con tres adjetivos buenos y ninguno malo.', 'El crítico se fijó en la única mesa coja.'),
    j('menudia', 'Poner menú del día', 'Llena los mediodías entre semana', [0.01, 0.7, 2, 1.08, 0.02], 'A las dos no queda una mesa libre.', 'Mucho plato, poco margen y la cocina agotada.'),
    j('degustacion', 'Noche de degustación', 'Una cena especial con reserva', [0.02, 0.6, 9, 1.02, 0.045], 'Se han llenado las dos noches y han pedido una tercera.', 'Había más camareros que clientes.'),
  ] },
  bar: p('bar', 'La barra', 'servicios', 5, 'Caña y tapa|3|0.9|1.5;Bocadillos|5|1.7|1.3;Menú del día|13|5.2|1.25;Tortilla recién hecha|4|0.9|1.35;Desayuno completo|4|1.2|1.2;Raciones para compartir|11|4|1.15;Vermú de grifo|4|1|1;Cócteles|8|2.2|0.95;Hamburguesa de la casa|10|3.6|1.05;Postres caseros|5|1.3|0.8', [
    j('futbol', 'Poner los partidos', 'Pantalla grande y barra llena', [0.012, 0.75, 1, 1.07, 0.02], 'En los partidos grandes no cabe nadie más.', 'Los vecinos han llamado tres veces. Y el equipo perdió.'),
    j('tapas', 'Concurso de tapas', 'Presentar una tapa al certamen del barrio', [0.006, 0.5, 13, 1.05, 0], 'Tu tapa ha quedado entre las tres mejores.', 'El jurado pidió otra servilleta. Solo eso.'),
    j('terraza', 'Abrir terraza', 'Mesas en la calle', [0.03, 0.72, 3, 1.1, 0], 'La terraza se llena en cuanto sale el sol.', 'Ha llovido casi todos los fines de semana.'),
  ]),
  cafeteria: p('cafeteria', 'La carta', 'consumiciones', 5, 'Café de especialidad|3|0.7|1.5;Tarta de zanahoria|5|1.4|1.3;Cruasanes|2|0.7|1.35;Tostadas|4|1.1|1.2;Chocolate caliente|4|1|1;Té e infusiones|3|0.4|0.9;Zumo natural|4|1.7|1;Bocadillos calientes|6|2.1|1.05;Batidos|5|1.5|1;Desayuno para dos|15|5.4|0.95', [
    j('tueste', 'Tostar tu propio café', 'Una mezcla que solo tienes tú', [0.025, 0.6, 9, 1.07, 0], 'Ya hay quien cruza la ciudad por tu mezcla.', 'El primer saco sabía a cartón tostado.'),
    j('taller', 'Taller de café', 'Tardes para aprender a prepararlo', [0.006, 0.7, 6, 1.03, 0.015], 'Los talleres se llenan y todos salen con un paquete.', 'Vinieron dos personas, y una esperaba el autobús.'),
    j('portatiles', 'Mesas para trabajar', 'Enchufes, internet y silencio', [0.012, 0.6, 4, 1.06, 0], 'Entre semana parece una oficina, pero consumen.', 'Un café cada cuatro horas por mesa.'),
  ]),
  panaderia: p('panaderia', 'El mostrador', 'piezas', 5, 'Barra de pan|1|0.3|1.4;Pan de masa madre|4|1.2|1.35;Cruasanes de mantequilla|2|0.6|1.4;Empanada|9|3.2|1.1;Magdalenas|1|0.3|1.1;Tartas de encargo|28|10|1.05;Pan integral|3|0.9|1;Bollos rellenos|2|0.6|1.2;Galletas artesanas|5|1.6|0.95;Pan sin gluten|5|2.2|0.8', [
    j('temporada', 'Dulces de temporada', 'Lo típico de cada fiesta', [0.012, 0.78, 5, 1.03, 0.035], 'La cola daba la vuelta a la esquina.', 'Han sobrado bandejas para media familia.'),
    j('bares', 'Servir a los bares', 'Pan para los locales de la zona', [0.01, 0.6, 1, 1.09, 0], 'Seis bares se llevan tu pan cada mañana.', 'Dos pagan tarde y uno no paga.'),
    j('horno', 'Enseñar el obrador', 'Visitas para ver cómo se hace el pan', [0.004, 0.75, 9, 1.02, 0], 'Los niños del colegio han salido con harina hasta en las cejas.', 'Ese día se ha quemado una hornada, con público.'),
  ]),
  fruteria: p('fruteria', 'El género', 'kilos', 5, 'Fruta de temporada|2|1.2|1.45;Verdura fresca|2|1.2|1.35;Fruta exótica|6|3.8|0.95;Cestas a domicilio|22|13|1.15;Zumos recién hechos|3|1.4|1.1;Producto ecológico|4|2.5|1;Frutos secos|11|6.5|0.95;Conservas caseras|5|2.7|0.85;Ensaladas preparadas|4|2.1|1.05', [
    j('huerta', 'Comprar directo a la huerta', 'Sin intermediarios', [0.015, 0.65, 5, 1.03, 0.03], 'Mejor género y más barato. Te levantas antes, eso sí.', 'La mitad llegó golpeada.'),
    j('hoteles', 'Servir a comedores', 'Ofrecerte a colegios y hoteles', [0.008, 0.5, 2, 1.1, 0], 'Un comedor entero depende ahora de tus manzanas.', 'Querían precio de almacén.'),
    j('fea', 'Vender la fruta fea', 'Golpeada o torcida, a mitad de precio', [0.002, 0.8, 7, 1.03, 0.01], 'Se la llevan por cajas y no tiras casi nada.', 'Se han llevado solo la barata.'),
  ]),
  peluqueria: p('peluqueria', 'Los servicios', 'servicios', 5, 'Corte de mujer|24|2|1.45;Corte de hombre|14|1|1.4;Color|45|9|1.3;Mechas|65|13|1.15;Recogidos de fiesta|50|5|0.95;Barba|10|1|1.05;Tratamiento de hidratación|28|6|0.95;Alisado|90|20|0.9;Manicura|18|3|1.05;Corte infantil|11|1|1', [
    j('tendencia', 'Aprender un corte nuevo', 'Curso para todo el equipo', [0.012, 0.7, 8, 1.05, 0], 'Media ciudad pide el corte que habéis aprendido.', 'El corte de moda no le queda bien a nadie.'),
    j('bodas', 'Especializarse en bodas', 'Paquetes para novias e invitadas', [0.008, 0.6, 5, 1.04, 0.03], 'Cada sábado de primavera está reservado.', 'Una novia lloró. Y no de emoción.'),
    j('bono', 'Tarjeta de cliente fiel', 'El sexto corte, gratis', [0.004, 0.75, 3, 1.06, 0], 'Vuelven, y traen a alguien.', 'Han venido todos justo a por el gratis.'),
  ]),
  gimnasio: p('gimnasio', 'Las clases', 'plazas', 5, 'Sala de máquinas|34|3|1.45;Clases de fuerza|42|5|1.25;Yoga|40|4|1.2;Ciclismo de sala|42|6|1.1;Baile|36|4|1.05;Boxeo sin contacto|45|6|1.1;Pilates|48|5|1.2;Entrenador personal|160|45|0.8;Natación|50|16|0.9;Clases para mayores|28|3|0.95', [
    j('enero', 'Campaña de enero', 'Los propósitos de año nuevo', [0.015, 0.78, 1, 1.06, 0.05], 'Lleno absoluto. En marzo ya veremos.', 'La gente se apuntó al de enfrente.'),
    j('maquinas', 'Renovar las máquinas', 'Fuera las que chirrían', [0.045, 0.82, 10, 1.07, 0], 'Ya no hay carteles de «no funciona».', 'Son preciosas y nadie sabe usarlas.'),
    j('reto', 'Reto de noventa días', 'Un antes y un después, con premio', [0.006, 0.6, 8, 1.04, 0.01], 'Ha terminado casi todo el mundo, y lo cuentan.', 'Quedaron cuatro, y dos eran del equipo.'),
  ]),
  academia: p('academia', 'Las clases', 'alumnos', 5, 'Refuerzo de primaria|65|4|1.35;Matemáticas|80|4|1.45;Inglés|75|5|1.4;Preparar exámenes oficiales|120|9|1.1;Técnicas de estudio|50|3|0.95;Física y química|85|4|1.15;Programación para jóvenes|80|8|1;Conversación en otros idiomas|70|5|0.95;Clases particulares|180|10|0.9', [
    j('aprobado', 'Garantizar el aprobado', 'Si suspenden, repiten gratis', [0.01, 0.6, 9, 1.08, 0], 'Han aprobado casi todos.', 'Tienes la clase llena de repetidores que no pagan.'),
    j('verano', 'Curso de verano', 'Julio también cuenta', [0.012, 0.7, 2, 1.02, 0.05], 'Aulas llenas con treinta y cinco grados.', 'La piscina ha ganado por goleada.'),
    j('colegios', 'Hablar con los colegios', 'Que te recomienden', [0.004, 0.55, 5, 1.07, 0], 'Tres tutores mandan alumnos cada semana.', 'Te han dado las gracias y un folleto suyo.'),
  ]),
  fotografia: p('fotografia', 'Las sesiones', 'sesiones', 5, 'Fotos de carné|10|1|1.2;Bodas|950|140|1.3;Recién nacidos|160|22|1.2;Retrato profesional|90|9|1.15;Familias|140|18|1.1;Producto para empresas|280|35|1;Mascotas|85|10|0.9;Álbumes impresos|120|48|0.9', [
    j('exposicion', 'Exponer tus fotos', 'Dos semanas en una sala', [0.02, 0.55, 14, 1.05, 0], 'Han vendido tres y te han hecho una entrevista.', 'Fue tu familia. Dos veces.'),
    j('equipo', 'Cambiar de equipo', 'Cámaras y luces nuevas', [0.06, 0.8, 7, 1.06, 0], 'Se nota en cada foto.', 'Sigue siendo culpa de la luz.'),
    j('escuelas', 'Fotos de colegio', 'Orlas y clases enteras', [0.008, 0.65, 1, 1.03, 0.05], 'Trescientos niños sonriendo, más o menos a la vez.', 'La mitad salió con los ojos cerrados.'),
  ], { titulo: 'Encargos', lista: [
    c('Boda en una finca', 0.05, 0.02, 40, 'Los novios han llorado viendo el álbum.', 'La tarjeta de memoria con el banquete no aparece.'), c('Catálogo de una marca de ropa', 0.09, 0.03, 58, 'La marca quiere repetir la temporada que viene.', 'Los colores no eran los colores.'), c('Campaña para un hotel', 0.13, 0.05, 72, 'Tus fotos están en las paradas del autobús.', 'Llovió los tres días.'), c('Orla de una facultad', 0.04, 0.015, 30, 'Cuatrocientas caras y ninguna repetida.', 'Hay dos personas con el nombre cambiado.'),
  ] }),
  'tienda-linea': p('tienda-linea', 'El catálogo', 'pedidos', 5, 'Fundas y accesorios|14|7|1.3;Cosas para casa|28|16|1.3;Regalos personalizados|24|12|1.2;Ropa deportiva|32|18|1.1;Juguetes|22|13|1.05;Cosmética natural|19|9|1.05;Papelería bonita|12|6|0.95;Cosas para mascotas|20|11|1.15;Electrónica pequeña|45|31|1', [
    j('rebajas', 'Gran día de rebajas', 'Todo a la vez y con cuenta atrás', [0.02, 0.65, 0, 1.03, 0.07], 'La página ha aguantado. Casi.', 'La web se cayó a los cuatro minutos.'),
    j('envio', 'Envío en el día', 'Pedirlo por la mañana y tenerlo por la tarde', [0.03, 0.6, 9, 1.09, 0], 'La gente no se lo cree hasta que llaman al timbre.', 'Prometer es fácil. Repartir, no tanto.'),
    j('caraconocida', 'Pagar a alguien con seguidores', 'Que enseñe tu producto', [0.025, 0.5, 5, 1.12, 0], 'Se ha agotado en una tarde.', 'Lo enseñó al revés y cinco segundos.'),
  ]),
  libreria: p('libreria', 'Las estanterías', 'libros', 5, 'Novedades|21|13.5|1.4;Novela negra|19|12|1.2;Infantil|14|9|1.35;Cómic y manga|12|7.6|1.2;Clásicos de bolsillo|10|6.4|1;Libros de texto|32|24|1.05;Segunda mano|6|2|1;Papelería|7|3.4|1.05;Ensayo|22|14|0.85;Poesía|14|9|0.7', [
    j('firma', 'Firma de libros', 'Traer a alguien que escribe', [0.008, 0.65, 11, 1.04, 0.015], 'La cola llegaba a la panadería.', 'Firmó cinco. Uno era para ti.'),
    j('club', 'Club de lectura', 'Un libro al mes, y a discutirlo', [0.003, 0.8, 8, 1.05, 0], 'Cada mes son más, y todos compran el libro.', 'Hablan de todo menos del libro.'),
    j('cafe', 'Poner una barra de café', 'Leer y merendar', [0.04, 0.6, 5, 1.08, 0], 'Se quedan dos horas y se van con dos libros.', 'Hay migas en la sección de arte.'),
  ]),
  ropa: p('ropa', 'La colección', 'prendas', 5, 'Básicos|18|8|1.4;Vestidos|45|22|1.2;Vaqueros|42|21|1.3;Abrigos|95|50|1;Ropa de fiesta|70|33|0.95;Ropa infantil|24|12|1.1;Zapatos|58|31|1.1;Bolsos y complementos|32|14|1.1;Ropa de segunda mano|16|4|1;Deporte|34|18|1.05', [
    j('temporada', 'Apostar por una tendencia', 'Media tienda del mismo color', [0.03, 0.45, 8, 1.12, 0.04], 'Has acertado: es lo que lleva todo el mundo.', 'El color del año no era ese.'),
    j('liquidar', 'Liquidación', 'Todo fuera, a lo que den', [0.004, 0.85, -3, 1, 0.045], 'El almacén respira y la caja también.', 'Han venido a mirar.'),
    j('escaparate', 'Escaparate de concurso', 'Llamar a alguien que sabe', [0.01, 0.7, 7, 1.05, 0], 'La gente se para, y luego entra.', 'Es arte. Nadie entiende dónde está la ropa.'),
  ]),
  floristeria: p('floristeria', 'Las flores', 'ramos', 5, 'Ramos del día|22|9|1.4;Rosas|30|13|1.25;Plantas de interior|18|8|1.25;Coronas|85|36|1;Centros de mesa|35|15|1.05;Ramo de novia|120|45|0.95;Flores secas|24|9|1;Suscripción semanal|60|25|0.9;Macetas y tierra|14|7|0.9', [
    j('enamorados', 'Prepararse para San Valentín', 'Rosas para toda la ciudad', [0.03, 0.75, 1, 1.01, 0.085], 'No ha quedado ni una rosa.', 'El camión llegó el día quince.'),
    j('taller', 'Taller de ramos', 'Enseñar a hacerlos', [0.004, 0.72, 7, 1.03, 0.015], 'Cada persona se fue con el suyo, y con ganas de volver.', 'Hubo una alergia. Dos, en realidad.'),
    j('hoteles', 'Flores para hoteles', 'Un centro nuevo cada lunes', [0.006, 0.5, 4, 1.09, 0], 'Dos vestíbulos llevan ya tus flores.', 'Se han pasado a las de plástico.'),
  ], { titulo: 'Encargos', lista: [
    c('Boda en el campo', 0.07, 0.025, 42, 'Los invitados se han llevado los centros. Todos.', 'Las peonías se abrieron un día tarde.'), c('Decorar un teatro', 0.1, 0.04, 62, 'El estreno olía a jazmín.', 'La protagonista era alérgica.'), c('Congreso de tres días', 0.06, 0.02, 35, 'Han pedido presupuesto para el próximo.', 'El segundo día ya estaban mustias.'),
  ] }),
  taller: p('taller', 'Los trabajos', 'trabajos', 5, 'Cambio de aceite|75|32|1.4;Frenos|180|78|1.25;Neumáticos|260|150|1.25;Revisión completa|140|42|1.3;Chapa y pintura|420|170|1;Aire acondicionado|95|30|1.05;Motor|850|390|0.9;Coches eléctricos|320|120|0.9;Motos|110|40|1', [
    j('itv', 'Revisión gratis antes de viajar', 'Mirar el coche sin cobrar', [0.01, 0.75, 9, 1.06, 0.01], 'Uno de cada tres necesitaba algo. Y te creen.', 'Todos gratis y todos perfectos.'),
    j('electrico', 'Formarse en eléctricos', 'Máquinas y curso', [0.04, 0.7, 6, 1.08, 0], 'Eres de los pocos que saben abrirlos.', 'Todavía no ha entrado ninguno.'),
    j('flota', 'Cuidar una flota', 'Los coches de una empresa', [0.008, 0.5, 2, 1.11, 0], 'Treinta furgonetas pasan por aquí cada mes.', 'Querían pagar a seis meses.'),
  ], { titulo: 'Restauraciones', lista: [
    c('Un descapotable de los sesenta', 0.12, 0.05, 66, 'Ha arrancado a la primera. Su dueño ha llorado.', 'Falta una pieza que ya no fabrica nadie.'), c('Una furgoneta para vivir', 0.07, 0.025, 45, 'Tiene hasta ducha.', 'La cama no cabe. Se midió mal.'), c('Una moto heredada', 0.035, 0.012, 32, 'Suena como cuando la llevaba su padre.', 'El color no era ese verde.'),
  ] }),
  fisioterapia: p('fisioterapia', 'Los tratamientos', 'sesiones', 5, 'Espalda y cuello|40|2|1.5;Lesiones deportivas|45|3|1.25;Suelo pélvico|50|3|1.05;Rehabilitación|42|3|1.25;Masaje de descarga|38|2|1.3;Pilates terapéutico|30|2|1.1;A domicilio|60|8|0.9;Niños y bebés|45|3|0.95', [
    j('club', 'Llevar a un equipo', 'Los tobillos de un club local', [0.008, 0.6, 9, 1.07, 0], 'Los domingos en el banquillo traen clientes los lunes.', 'Querían que fuera gratis.'),
    j('aparatos', 'Comprar un aparato nuevo', 'Lo último para recuperar antes', [0.06, 0.75, 6, 1.07, 0], 'La gente se cura antes y lo cuenta.', 'Pita. Nadie sabe por qué.'),
    j('empresas', 'Charlas en oficinas', 'Cómo sentarse bien', [0.003, 0.72, 5, 1.05, 0], 'Media oficina ha pedido cita.', 'Te escucharon todos encorvados.'),
  ]),
  gestoria: p('gestoria', 'Los servicios', 'expedientes', 5, 'Contabilidad de autónomos|70|3|1.45;Nóminas|45|2|1.3;Crear empresas|380|25|1;Herencias|320|18|0.95;Contratos|110|6|1.1;Permisos y licencias|160|9|1.05;Trámites de extranjería|140|8|1.05;Asesoría mensual|120|5|1.15', [
    j('digital', 'Quitar el papel', 'Que todo se haga por el móvil', [0.03, 0.65, 5, 1.08, 0], 'Los clientes mandan una foto y listo.', 'Hay quien sigue trayendo cajas de zapatos.'),
    j('gratis', 'Primera consulta gratis', 'Que pierdan el miedo', [0.003, 0.75, 6, 1.06, 0], 'La mitad se queda como cliente.', 'Preguntan y se van a hacerlo solos.'),
    j('plazos', 'Prometer cero retrasos', 'Si se pasa un plazo, lo pagas tú', [0.008, 0.62, 10, 1.05, 0], 'Ni un día tarde en todo el año.', 'Un plazo. Solo uno. Carísimo.'),
  ]),
  programacion: p('programacion', 'Lo que hacéis', 'proyectos', 4, 'Páginas de empresa|1800|120|1.35;Tiendas por internet|4200|320|1.25;Aplicaciones de móvil|12000|1100|1.1;Mantenimiento|350|20|1.3;Programas a medida|15000|1200|1.05;Arreglar lo de otros|900|60|1.15;Automatizar tareas|3200|240|1.1', [
    j('libre', 'Publicar algo gratis', 'Una herramienta para la comunidad', [0.015, 0.6, 14, 1.05, 0], 'La usa gente de cuarenta países.', 'Llegan cien quejas y ningún gracias.'),
    j('pruebas', 'Parar a ordenar el código', 'Un mes sin nada nuevo', [0.025, 0.8, 6, 1.05, 0], 'Los fallos han bajado a la mitad.', 'Ahora está ordenado y falla igual.'),
    j('charla', 'Dar una charla', 'En el congreso del sector', [0.004, 0.65, 9, 1.04, 0], 'Ha venido gente a pedirte tarjeta.', 'Falló la demostración. Siempre falla.'),
  ], { titulo: 'Proyectos', lista: [
    c('La página de un ayuntamiento', 0.09, 0.035, 45, 'Funciona hasta el buzón de quejas.', 'Han cambiado de idea catorce veces.'), c('Aplicación para una clínica', 0.15, 0.06, 62, 'Las citas ya no se pierden.', 'El plazo se dobló, y el precio no.'), c('Un juego para un museo', 0.07, 0.025, 38, 'Los niños no quieren irse.', 'Se puede ganar sin entrar al museo.'), c('El sistema de un banco pequeño', 0.26, 0.12, 80, 'Nadie ha notado el cambio. Ese era el éxito.', 'Un lunes sin cajeros. Tu lunes.'),
  ] }),
  aplicaciones: p('aplicaciones', 'Las funciones', 'suscripciones', 4, 'Versión gratuita con anuncios|3|0.3|1.4;Suscripción mensual|6|0.6|1.25;Versión para empresas|40|5|1;Compras dentro|4|0.4|1.15;Modo sin conexión|2|0.2|1;Asistente inteligente|9|2.4|1.15;Versión para niños|5|0.7|0.95;Para el reloj|2|0.3|0.8', [
    j('actualizar', 'Gran actualización', 'Rehacerla de arriba abajo', [0.05, 0.6, 10, 1.14, 0], 'Medio país ha vuelto a abrirla.', 'Todos piden que vuelva la de antes.'),
    j('viral', 'Buscar que se comparta', 'Un reto dentro de la aplicación', [0.02, 0.4, 6, 1.25, 0.02], 'Se ha compartido sola durante tres semanas.', 'Lo ha compartido tu madre.'),
    j('datos', 'Proteger bien los datos', 'Que alguien de fuera lo revise', [0.025, 0.85, 9, 1.03, 0], 'Encontraron dos agujeros y ya están cerrados.', 'El informe tiene cien páginas y ninguna conclusión.'),
  ]),
  hotel: p('hotel', 'Las habitaciones y servicios', 'noches', 5, 'Habitación doble|95|14|1.45;Suite con vistas|210|28|1;Habitación familiar|130|19|1.15;Desayuno bufé|14|5|1.25;Zona de aguas|35|8|1.05;Restaurante propio|32|14|0.95;Salones para eventos|900|180|0.9;Se admiten mascotas|18|4|0.95;Aparcamiento|16|2|1.05', [
    j('estrella', 'Buscar otra estrella', 'Reformar para subir de categoría', [0.07, 0.6, 16, 1.07, 0], 'Ya hay una más en la puerta.', 'Faltaban tres centímetros de armario.'),
    j('paginas', 'Mejorar en las webs de viajes', 'Fotos nuevas y contestar a todo', [0.008, 0.72, 8, 1.07, 0], 'Has subido a la primera página.', 'Alguien se ha quejado de que el mar suena.'),
    j('baja', 'Llenar la temporada baja', 'Ofertas para el invierno', [0.012, 0.68, 1, 1.03, 0.05], 'En febrero hay luz en todas las ventanas.', 'Dos huéspedes, y uno se equivocó de fecha.'),
  ], { titulo: 'Grupos y eventos', lista: [
    c('Un congreso de dentistas', 0.07, 0.025, 45, 'Se han lavado los dientes y han reservado para el año que viene.', 'Faltaron doce habitaciones.'), c('El rodaje de una serie', 0.12, 0.05, 60, 'El hotel sale en cuatro capítulos.', 'Han pintado una pared. Sin permiso.'), c('Una boda de trescientas personas', 0.09, 0.04, 55, 'Los últimos se fueron con el desayuno.', 'La tarta y la escalera, un mal encuentro.'),
  ] }),
  'casa-rural': p('casa-rural', 'Lo que ofreces', 'noches', 4, 'Casa entera|180|18|1.4;Habitaciones sueltas|65|8|1.15;Desayuno de la huerta|10|3|1.25;Rutas a caballo|35|12|1;Taller de queso|25|8|0.95;Piscina|15|4|1.2;Chimenea y leña|12|4|1.15;Observar estrellas|18|3|0.95', [
    j('huerto', 'Plantar un huerto', 'Para que los niños recojan tomates', [0.012, 0.75, 7, 1.04, 0], 'Se llevan tomates y dejan cinco estrellas.', 'Los jabalíes han llegado antes.'),
    j('retiro', 'Semana de desconexión', 'Sin móviles y con silencio', [0.01, 0.6, 9, 1.04, 0.03], 'Se fueron más despacio de lo que vinieron.', 'A las dos horas pidieron la clave del wifi.'),
    j('fiestas', 'Aceptar despedidas', 'Pagan bien y hacen ruido', [0.004, 0.5, -4, 1.02, 0.07], 'Lo dejaron todo mejor de lo que estaba.', 'Hay una silla en el tejado.'),
  ]),
  fabrica: p('fabrica', 'Las líneas de producción', 'lotes', 4, 'Tornillería|900|430|1.35;Piezas para coches|3200|1600|1.2;Material eléctrico|2400|1150|1.1;Muebles metálicos|2800|1350|1.05;Piezas a medida|5200|2250|0.95;Maquinaria agrícola|7800|4000|0.9;Envases|1100|560|1.15', [
    j('robots', 'Automatizar una línea', 'Menos manos y más piezas', [0.06, 0.7, 2, 1.1, 0.02], 'La línea no se ha parado ni una vez.', 'El robot saluda, pero no atornilla.'),
    j('calidad', 'Sacarse un sello de calidad', 'Auditorías durante meses', [0.02, 0.68, 13, 1.06, 0], 'Ahora te llaman los que antes no contestaban.', 'Suspenso por una etiqueta.'),
    j('noche', 'Abrir turno de noche', 'Producir también a las tres', [0.03, 0.6, -2, 1.12, 0.01], 'Los pedidos salen el doble de rápido.', 'La gente está agotada y se nota en las piezas.'),
  ], { titulo: 'Grandes pedidos', lista: [
    c('Piezas para una marca de coches', 0.11, 0.05, 60, 'Cero defectos en diez mil piezas.', 'Un lote entero salió medio milímetro mal.'), c('Bancos para toda una ciudad', 0.07, 0.025, 42, 'Media ciudad se sienta en lo que fabricas.', 'El color era «gris» y había nueve grises.'), c('Exportar a otro continente', 0.17, 0.09, 74, 'Ha llegado todo, y a tiempo.', 'El barco estuvo seis semanas parado.'),
  ] }),
  conservas: p('conservas', 'Las latas', 'cajas', 4, 'Atún|42|22|1.4;Mejillones|38|20|1.15;Sardinas|28|13|1.2;Tomate|18|8|1.25;Pimientos asados|24|11|1.1;Fabada|30|14|1.05;Melocotón en almíbar|22|10|0.95;Paté|26|12|0.95', [
    j('etiqueta', 'Rediseñar la lata', 'Tan bonita que no se tire', [0.015, 0.68, 10, 1.06, 0], 'Hay quien las colecciona.', 'Nadie reconoce ya la de siempre.'),
    j('gourmet', 'Sacar una línea de lujo', 'Lo mejor, en lata pequeña', [0.03, 0.55, 9, 1.05, 0.03], 'Se vende en tiendas con moqueta.', 'Sabe igual y cuesta el triple. Se han dado cuenta.'),
    j('super', 'Entrar en una cadena de tiendas', 'Mucho volumen y poco margen', [0.01, 0.5, 2, 1.13, 0], 'Tus latas están a la altura de los ojos.', 'Las han puesto en el estante de abajo.'),
  ], { titulo: 'Grandes pedidos', lista: [
    c('Raciones para un ejército', 0.1, 0.04, 52, 'Han repetido pedido.', 'Pedían abrefácil. No lo era.'), c('Cestas de Navidad', 0.07, 0.025, 40, 'Medio millón de cestas llevan tu lata.', 'Llegaron el ocho de enero.'), c('Una cadena de otro país', 0.15, 0.07, 70, 'Allí las llaman «las de la etiqueta azul».', 'La etiqueta traducida decía otra cosa.'),
  ] }),
  constructora: p('constructora', 'Lo que construyes', 'obras', 4, 'Viviendas unifamiliares|140000|76000|1.25;Edificios de pisos|900000|500000|1.15;Reformas de fachadas|65000|34000|1.2;Naves industriales|320000|172000|1.05;Obra pública|480000|275000|1;Rehabilitar edificios antiguos|210000|108000|1.05;Casas prefabricadas|85000|45000|1', [
    j('verde', 'Construir sin gastar energía', 'Certificado de edificio eficiente', [0.03, 0.65, 13, 1.06, 0], 'La factura de la luz de los vecinos es una anécdota.', 'El certificado llegó después que los vecinos.'),
    j('seguridad', 'Invertir en seguridad', 'Formación y material nuevo', [0.015, 0.88, 8, 1.03, 0], 'Un año entero sin un solo accidente.', 'El papeleo ha parado dos obras.'),
    j('plano', 'Vender sobre plano', 'Cobrar antes de poner un ladrillo', [0.006, 0.55, -1, 1.02, 0.07], 'Todo vendido antes de la primera grúa.', 'La gente quiere ver paredes.'),
  ], { titulo: 'Concursos de obra', lista: [
    c('Un colegio nuevo', 0.09, 0.05, 50, 'Ha abierto en septiembre. Este septiembre.', 'El patio quedó donde iba el gimnasio.'), c('Un puente sobre el río', 0.17, 0.1, 74, 'El primer coche en cruzarlo fue el tuyo.', 'El terreno no era el que ponía en los planos.'), c('Cuarenta pisos', 0.13, 0.07, 62, 'Entregados con llaves y sin goteras.', 'Los plazos se fueron, y los clientes también.'), c('La reforma de un mercado', 0.06, 0.025, 38, 'Los puestos han vuelto y no se han quejado.', 'Han aparecido restos antiguos. Todo parado.'),
  ] }),
  'autonomo-reformas': p('autonomo-reformas', 'Los trabajos', 'trabajos', 5, 'Cambiar un baño|3200|1250|1.35;Reformar la cocina|5800|2300|1.25;Pintar|650|190|1.4;Arreglos pequeños|70|15|1.35;Suelos|1800|760|1.15;Ventanas|2400|1150|1.05;Fontanería urgente|120|28|1.2;Electricidad|240|75|1.15;Muebles a medida|1500|540|0.95', [
    j('garantia', 'Dar dos años de garantía', 'Si se rompe, vuelves', [0.006, 0.7, 11, 1.05, 0], 'Solo has tenido que volver una vez. A merendar.', 'Has vuelto a doce casas.'),
    j('furgoneta', 'Comprar otra furgoneta', 'Dos obras a la vez', [0.07, 0.75, 2, 1.11, 0], 'Una sale mientras la otra vuelve.', 'Están las dos en el taller.'),
    j('vecinos', 'Ofrecerte a comunidades', 'Portales, tejados y ascensores', [0.003, 0.58, 3, 1.07, 0], 'Te han dado las llaves de tres portales.', 'Llevan cuatro juntas hablando de ti sin decidir.'),
  ], { titulo: 'Encargos', lista: [
    c('Reformar un piso entero', 0.14, 0.06, 48, 'No lo reconocen ni los dueños.', 'La pared que se tiró era importante.'), c('Arreglar el tejado de una ermita', 0.08, 0.03, 40, 'El pueblo te ha invitado a comer.', 'Siguen cayendo gotas, pero en otro sitio.'), c('Montar tres tiendas iguales', 0.2, 0.09, 64, 'Iguales de verdad.', 'La tercera es un espejo de las otras dos.'),
  ] }),
  inmobiliaria: p('inmobiliaria', 'Lo que ofreces', 'operaciones', 4, 'Venta de pisos|5400|320|1.35;Alquileres|750|45|1.4;Locales|1900|120|1.05;Casas de lujo|18000|1700|0.85;Pisos para estudiantes|420|25|1.1;Administrar alquileres|60|3|1.1;Obra nueva|4800|300|1', [
    j('fotos', 'Visitas virtuales', 'Ver el piso sin moverse', [0.015, 0.75, 7, 1.07, 0], 'Llegan a la visita ya convencidos.', 'En el vídeo se veía la humedad.'),
    j('honradez', 'Anuncios sin mentiras', 'Interior es interior', [0.001, 0.7, 14, 1.03, 0], 'La gente te cree. En tu sector, eso es rarísimo.', 'Nadie llama por «pequeño y sin ascensor».'),
    j('puertas', 'Buscar pisos puerta a puerta', 'Preguntar portal por portal', [0.004, 0.62, -2, 1.08, 0.01], 'Seis propietarios te han dado las llaves.', 'Un perro te ha perseguido dos calles.'),
  ], { titulo: 'Inmuebles en exclusiva', lista: [
    c('Un ático con vistas', 0.09, 0.02, 48, 'Vendido el primer fin de semana.', 'Las vistas eran a otra ventana.'), c('Un palacete por restaurar', 0.17, 0.05, 72, 'Lo ha comprado alguien que lo va a cuidar.', 'Un año enseñándolo. Y nada.'), c('Un edificio entero', 0.13, 0.04, 60, 'Una sola firma para dieciocho puertas.', 'Dos herederos no se hablan.'),
  ] }),
  mensajeria: p('mensajeria', 'Los envíos', 'paquetes', 4, 'Paquete normal|6|2|1.45;Urgente en dos horas|18|7|1.15;Mudanzas pequeñas|160|62|1.05;Envíos frágiles|22|8|0.95;Comida a domicilio|5|2|1.15;Internacional|38|17|1;Recogida en tienda|4|1|1.2;Documentos|9|2|1', [
    j('bicis', 'Repartir en bici', 'Por el centro, sin atascos', [0.02, 0.72, 11, 1.05, 0], 'Llegáis antes que las furgonetas.', 'Las cuestas no salían en el plano.'),
    j('seguimiento', 'Seguir el paquete en directo', 'Ver el puntito acercarse', [0.025, 0.7, 7, 1.07, 0], 'Ya no llama nadie a preguntar.', 'El puntito lleva dos días en una rotonda.'),
    j('navidad', 'Reforzar en Navidad', 'Más manos en diciembre', [0.02, 0.7, 4, 1.02, 0.06], 'Ni un regalo tarde.', 'Los Reyes han llegado antes que vosotros.'),
  ]),
  camiones: p('camiones', 'Las cargas', 'portes', 4, 'Carga general|900|420|1.35;Alimentos en frío|1400|660|1.2;Coches|2100|980|1.05;Materiales de obra|1100|500|1.15;Mercancía delicada|2600|1080|0.9;Rutas internacionales|3400|1650|1;Mudanzas grandes|1800|760|0.95', [
    j('cabinas', 'Mejores cabinas', 'Que se pueda dormir de verdad', [0.03, 0.82, 6, 1.04, 0], 'Los conductores se quedan. En este sector, es noticia.', 'Las cabinas, bien. Los horarios, igual.'),
    j('vuelta', 'No volver nunca de vacío', 'Buscar carga para el regreso', [0.006, 0.65, 0, 1.05, 0.045], 'Cada viaje paga dos.', 'La carga de vuelta estaba a trescientos kilómetros.'),
    j('limpios', 'Camiones menos contaminantes', 'Cambiar parte de la flota', [0.08, 0.72, 13, 1.07, 0], 'Entráis donde los demás ya no pueden.', 'Falta un sitio donde cargarlos.'),
  ], { titulo: 'Rutas especiales', lista: [
    c('Llevar un escenario de gira', 0.09, 0.04, 52, 'Veinte ciudades y ni un retraso.', 'El bajo se quedó en la ciudad anterior.'), c('El aspa de un molino gigante', 0.13, 0.07, 72, 'Setenta metros, a paso de tortuga y sin un rasguño.', 'Una rotonda. Era una rotonda.'), c('Ayuda para una zona inundada', 0.03, 0.01, 35, 'Llegasteis los primeros.', 'La carretera ya no estaba.'),
  ] }),
  consultora: p('consultora', 'Los servicios', 'informes', 4, 'Estrategia|9000|350|1.15;Recortar gastos|6500|240|1.3;Marketing|5200|320|1.2;Recursos humanos|4300|180|1.1;Entrar en otros países|14000|900|0.9;Cursos para directivos|2800|160|1.05;Sostenibilidad|6000|260|1', [
    j('informe', 'Publicar un informe', 'Con una frase que copien los periódicos', [0.012, 0.6, 14, 1.05, 0], 'Tu frase ha salido en tres portadas.', 'Lo ha leído quien lo escribió.'),
    j('fichaje', 'Fichar a una estrella', 'Alguien con agenda', [0.05, 0.6, 8, 1.12, 0], 'Ha traído a cuatro clientes en el bolsillo.', 'Su agenda era de hace diez años.'),
    j('exito', 'Cobrar solo si funciona', 'Arriesgar como el cliente', [0.002, 0.5, 9, 1.04, 0.07], 'Funcionó, y has cobrado el doble.', 'El plan era bueno. No lo siguieron.'),
  ], { titulo: 'Clientes', lista: [
    c('Salvar una fábrica familiar', 0.09, 0.03, 48, 'No han cerrado. Os mandan chorizos cada Navidad.', 'Los tres hermanos no se hablaban.'), c('Juntar dos empresas', 0.18, 0.07, 72, 'Dos logotipos, un café para todos.', 'Cada una se fue por su puerta.'), c('Ordenar un hospital', 0.13, 0.05, 62, 'Las esperas han bajado a la mitad.', 'El informe está en un cajón muy ordenado.'),
  ] }),
  sala: p('sala', 'La programación', 'entradas', 5, 'Grupos locales|10|3|1.2;Grupos conocidos|28|14|1.25;Sesiones de DJ|15|4|1.35;Noche de micro abierto|5|1|1;Monólogos|14|5|1.15;Jazz|18|7|0.9;Barra|8|2|1.35;Alquiler para fiestas|600|90|1;Conciertos infantiles|9|3|0.9', [
    j('sonido', 'Cambiar el sonido', 'Que se oiga bien hasta en la barra', [0.05, 0.8, 11, 1.06, 0], 'Los grupos piden tocar aquí.', 'Ahora también se oye al técnico.'),
    j('insonorizar', 'Insonorizar', 'Hacer las paces con los vecinos', [0.035, 0.85, 7, 1.02, 0], 'El del tercero ha venido a un concierto.', 'Ahora se quejan de la cola.'),
    j('festival', 'Montar un festival propio', 'Tres días, doce grupos', [0.06, 0.5, 14, 1.06, 0.1], 'Se agotó en una semana.', 'Llovió dentro. No preguntes.'),
  ], { titulo: 'Conciertos', lista: [
    c('Un grupo que empieza a sonar', 0.045, 0.02, 34, 'Dentro de un año no podrás pagarlos.', 'Vinieron sus primos.'), c('Una leyenda de vuelta', 0.12, 0.07, 58, 'Tres bises y medio público llorando.', 'Canceló dos horas antes, por la garganta.'), c('Fiesta de fin de año', 0.09, 0.04, 48, 'Las doce campanadas y ni un hueco.', 'Se fue la luz a las doce menos dos.'),
  ] }),
  productora: p('productora', 'Lo que grabas', 'trabajos', 4, 'Anuncios|7500|1500|1.25;Vídeos para redes|650|90|1.4;Bodas|1400|210|1.15;Videoclips|3200|700|1.1;Documentales|16000|3600|0.85;Vídeos de empresa|2400|360|1.2;Directos|1800|320|1', [
    j('corto', 'Rodar un corto propio', 'Sin cliente y sin cobrar', [0.04, 0.5, 18, 1.06, 0], 'Seleccionado en dos festivales.', 'Es muy personal. Demasiado.'),
    j('plato', 'Montar un plató', 'Dejar de alquilar el de otros', [0.06, 0.78, 4, 1.08, 0.01], 'Y los días libres, lo alquiláis vosotros.', 'Pasa el tren cada veinte minutos.'),
    j('premio', 'Presentarse a unos premios', 'La inscripción no es barata', [0.006, 0.42, 15, 1.05, 0], 'Hay una estatuilla fea en la entrada. La mejor del mundo.', 'Ganó el de siempre.'),
  ], { titulo: 'Rodajes', lista: [
    c('El anuncio de una marca de coches', 0.12, 0.05, 60, 'El coche parece hasta mejor.', 'El coche no arrancó en todo el día.'), c('El videoclip de un artista nuevo', 0.05, 0.02, 38, 'Dos millones de visitas en un mes.', 'El artista llegó siete horas tarde.'), c('Una serie de seis capítulos', 0.22, 0.12, 80, 'Hay segunda temporada.', 'Se acabó el dinero en el cuarto.'),
  ] }),
  canina: p('canina', 'Lo que hacéis', 'visitas', 5, 'Baño y secado|22|3|1.45;Corte completo|38|4|1.35;Uñas y oídos|12|1|1.15;Quitar nudos|28|3|0.95;Perros grandes|55|7|1.05;Gatos valientes|45|5|0.8;Colonia y lazo|9|2|1', [
    j('cachorros', 'Primer baño gratis', 'Para cachorros con miedo al agua', [0.006, 0.76, 8, 1.06, 0], 'Vuelven solos. Tiran de la correa hacia la puerta.', 'Uno se escapó enjabonado.'),
    j('concurso', 'Concurso del perro más guapo', 'En la plaza, con jurado', [0.012, 0.62, 12, 1.05, 0], 'Ganó un perro sin raza y lloró todo el jurado.', 'Hubo empate y casi una pelea. Entre dueños.'),
    j('furgobano', 'Baño a domicilio', 'Una furgoneta con bañera', [0.06, 0.62, 5, 1.1, 0], 'La gente saca al perro y vuelve limpio.', 'La furgoneta huele a perro mojado para siempre.'),
  ]),
  optica: p('optica', 'Lo que vendes', 'ventas', 5, 'Gafas graduadas|165|62|1.45;Gafas de sol|85|34|1.2;Lentillas|24|11|1.25;Revisión de la vista|20|1|1.2;Gafas infantiles|95|36|1.05;Cristales especiales|210|88|0.9;Audífonos|890|420|0.7', [
    j('colegios', 'Revisar la vista en colegios', 'Un día entero de letras y dibujos', [0.008, 0.76, 9, 1.07, 0], 'Dos de cada diez no veían la pizarra. Ahora sí.', 'Se habían aprendido las letras de memoria.'),
    j('monturas', 'Diseñar unas gafas propias', 'Con el nombre de la tienda en la patilla', [0.045, 0.52, 10, 1.08, 0.01], 'Se ven por la calle. Se ven por todas partes.', 'Quedaban bien en el dibujo.'),
    j('dosporuno', 'Segundas gafas a mitad de precio', 'Para quien las pierde siempre', [0.004, 0.72, 1, 1.05, 0.025], 'Resulta que las pierde todo el mundo.', 'Se llevaron las caras a mitad de precio.'),
  ]),
  autoescuela: p('autoescuela', 'Las clases', 'clases', 4, 'Prácticas de coche|32|9|1.5;Teórico intensivo|140|18|1.25;Prácticas de moto|38|9|1;Camión y autobús|85|28|0.85;Reciclaje para quien le da miedo|36|9|0.95;Simulador|25|3|1;Teórico por horas|18|2|1.15', [
    j('garantia', 'Si suspendes, pagamos nosotros', 'Solo la segunda vez', [0.012, 0.6, 9, 1.09, 0], 'Aprueban casi todos. El resto lo cuenta igual.', 'Suspendió medio pueblo.'),
    j('coches', 'Estrenar coches', 'Que no se calen solos', [0.09, 0.8, 7, 1.06, 0.005], 'Ahora se calan por culpa del alumno.', 'El primer día, el primer golpe.'),
    j('institutos', 'Charla en institutos', 'Con vídeos y sin sermones', [0.003, 0.7, 5, 1.07, 0], 'Se han apuntado catorce de golpe.', 'Preguntaron si se podía ir en patinete.'),
  ]),
  camping: p('camping', 'Lo que ofreces', 'noches', 5, 'Parcela para tienda|24|3|1.4;Cabaña de madera|78|12|1.3;Sitio para caravana|32|4|1.2;Bar del camping|14|6|1.2;Piscina|6|1|1.15;Alquiler de bicicletas|15|3|0.95;Noche en globo de tela|95|16|0.85', [
    j('cabanas', 'Construir más cabañas', 'Con porche y mosquitera', [0.1, 0.76, 6, 1.09, 0.005], 'En julio no queda ni una.', 'Una ha salido torcida. Es la más pedida.'),
    j('estrellasfugaces', 'La noche de las estrellas', 'Apagar todo y mirar arriba', [0.006, 0.66, 9, 1.04, 0.012], 'Trescientas personas en silencio. Un milagro.', 'Nublado. Completamente nublado.'),
    j('duchas', 'Arreglar las duchas', 'Agua caliente a cualquier hora', [0.04, 0.84, 9, 1.05, 0], 'Las opiniones han subido dos estrellas.', 'Ahora sale hirviendo.'),
  ]),
  videojuegos: p('videojuegos', 'Los juegos', 'copias', 3, 'Juego de plataformas|15|1|1.2;Juego de puzles|8|0.6|1.2;Aventura con historia|25|2|1.15;Juego de granja|12|1|1.3;Carreras locas|18|1.4|1.05;Juego de móvil gratis|2|0.2|1.25;Encargos de otras empresas|4200|380|0.9', [
    j('demo', 'Dar a probar el primer nivel', 'Gratis para todo el mundo', [0.014, 0.6, 9, 1.12, 0], 'La gente se ha pasado el nivel cuarenta veces.', 'Nadie encontró la puerta de salida.'),
    j('feria', 'Ir a la feria de videojuegos', 'Un puesto pequeño y mucho café', [0.03, 0.55, 14, 1.08, 0], 'Había cola. Cola de verdad.', 'El ordenador se colgó con cien personas mirando.'),
    j('segunda', 'Hacer la segunda parte', 'De lo que mejor funcionó', [0.08, 0.55, 5, 1.15, 0.02], 'Dicen que es mejor que la primera.', 'Dicen que era mejor la primera.'),
  ]),
  solar: p('solar', 'Lo que instaláis', 'instalaciones', 4, 'Tejado de una casa|5200|2900|1.45;Bloque de vecinos|18000|10800|0.95;Naves y granjas|32000|20500|0.85;Baterías|3400|2150|1.1;Mantenimiento|180|40|1.2;Cargador de coche|950|520|1.15;Placas para furgonetas|620|330|0.95', [
    j('vecinos', 'Convencer a una calle entera', 'Reunión en el portal, con refrescos', [0.006, 0.55, 6, 1.11, 0], 'Ocho tejados seguidos. Se ve desde el aire.', 'El del tercero no quiere. Y es el presidente.'),
    j('sinentrada', 'Pagar con lo que se ahorra', 'Sin poner nada al principio', [0.03, 0.66, 5, 1.1, 0], 'Firman antes de acabarse el café.', 'Este año ha llovido más que nunca.'),
    j('escuela', 'Poner placas en una escuela', 'A precio de coste', [0.025, 0.82, 13, 1.04, 0], 'En el patio hay una pantalla que cuenta los rayos.', 'Un balón. El primer día.'),
  ]),
  jugueteria: p('jugueteria', 'Lo que hay en las estanterías', 'juguetes', 5, 'Juegos de mesa|28|15|1.35;Muñecos y peluches|19|9|1.3;Construcciones|42|25|1.25;Coches y trenes|24|13|1.1;Juguetes de madera|32|15|1;Disfraces|26|12|1.05;Ciencia para niños|30|15|1', [
    j('escaparate', 'El escaparate de Navidad', 'Con un tren que da vueltas', [0.018, 0.78, 8, 1.03, 0.045], 'Hay marcas de nariz en todo el cristal.', 'El tren descarriló en la primera curva.'),
    j('tardes', 'Tardes de juegos de mesa', 'Los jueves, con merienda', [0.006, 0.72, 8, 1.06, 0], 'Los padres no se quieren ir.', 'Se perdieron catorce fichas.'),
    j('reparar', 'Hospital de juguetes', 'Arreglar los rotos', [0.008, 0.7, 11, 1.03, 0], 'Un señor de setenta años ha recuperado su oso.', 'Un oso ha salido con tres brazos.'),
  ]),
  instrumentos: p('instrumentos', 'Lo que vendes', 'ventas', 5, 'Guitarras|240|135|1.35;Teclados y pianos|620|370|1.05;Baterías|480|285|0.9;Cuerdas y púas|11|4|1.35;Instrumentos de viento|390|225|0.95;Clases|25|3|1.2;Afinar y reparar|40|6|1.1', [
    j('jam', 'Noche de micro abierto', 'En la tienda, entre guitarras', [0.007, 0.68, 10, 1.05, 0], 'Tocó hasta la panadera, y muy bien.', 'Seis personas y la misma canción.'),
    j('colegiosm', 'Alquilar a los colegios', 'Un instrumento por curso', [0.03, 0.72, 5, 1.08, 0.008], 'Media escuela toca el violín. Media calle se queja.', 'Han vuelto con menos teclas.'),
    j('artesano', 'Guitarras hechas a mano', 'Con quien las fabrica en su taller', [0.05, 0.56, 13, 1.05, 0.01], 'Una la toca alguien famoso. Se oye en un disco.', 'Preciosas. Carísimas. Ahí siguen.'),
  ]),
  vivero: p('vivero', 'Lo que cultivas', 'ventas', 5, 'Plantas de casa|16|6|1.35;Árboles frutales|34|15|1.05;Flores de temporada|6|2|1.25;Verdura de la huerta|3|1.2|1.3;Semillas|4|1|1.05;Macetas|14|6|1.05;Diseñar jardines|1200|480|0.85', [
    j('cestas', 'Cestas cada semana', 'Verdura a la puerta de casa', [0.012, 0.7, 8, 1.09, 0], 'Hay lista de espera para una caja de acelgas.', 'Demasiadas acelgas.'),
    j('huertos', 'Alquilar huertos pequeños', 'Un trozo de tierra por familia', [0.01, 0.74, 8, 1.05, 0.01], 'Compiten por el tomate más grande.', 'Riegan todos los domingos, y solo los domingos.'),
    j('urgencias', 'Urgencias de plantas', 'Traerlas mustias y llevárselas vivas', [0.004, 0.68, 10, 1.05, 0], 'Has salvado un ficus de tres generaciones.', 'Llegó de plástico.'),
  ]),
  balneario: p('balneario', 'Los tratamientos', 'visitas', 5, 'Circuito de aguas|34|5|1.45;Masaje relajante|55|7|1.35;Baño de barro|48|9|0.95;Sauna y vapor|22|3|1.15;Tratamiento facial|60|11|1.1;Tarde en pareja|120|18|1.1;Bono del mes|140|22|1.05', [
    j('noche', 'Abrir de noche', 'Velas, y nadie habla', [0.012, 0.7, 9, 1.05, 0.02], 'Los viernes se reserva con un mes de tiempo.', 'Alguien se quedó dormido hasta el lunes.'),
    j('regalo', 'Tarjetas de regalo', 'Para quien no sabe qué regalar', [0.004, 0.8, 3, 1.05, 0.035], 'La mitad de la ciudad no sabía qué regalar.', 'Las regalan, pero no vienen.'),
    j('piscina', 'Piscina en la azotea', 'Agua caliente con vistas', [0.12, 0.62, 15, 1.12, 0], 'Todas las fotos de la ciudad se hacen aquí.', 'Los vecinos de enfrente también tienen vistas.'),
  ]),
};
/** Lo que puede vender un negocio: en un restaurante depende de su cocina. */
export const articulosDe = (tipo: string, cocina?: Cocina): Articulo[] => (tipo === 'restaurante' ? PLATOS[cocina ?? 'mediterranea'] : PROPIO[tipo]?.articulos ?? []);
export { COCINAS };

/** Lo que se puede hacer con alguien de tu plantilla. No se parece a tratar con un amigo: aquí mandas tú. */
export const CON_EL_PERSONAL = {
  conversar: { nombre: 'Conversar', detalle: 'Hablar de cualquier cosa que no sea el trabajo' },
  cumplido: { nombre: 'Hacerle un cumplido', detalle: 'Algo que te guste de su forma de ser' },
  subir: { nombre: 'Subirle el sueldo', detalle: 'Casi siempre se nota en cómo trabaja' },
  felicitar: { nombre: 'Reconocer su trabajo', detalle: 'No cuesta nada y anima' },
  motivar: { nombre: 'Motivar', detalle: 'A cada persona le mueve una cosa distinta' },
  formar: { nombre: 'Pagarle un curso', detalle: 'Aprende y rinde más para siempre' },
  hablar: { nombre: 'Preguntar qué le pasa', detalle: 'Para entender por qué rinde así' },
  exigir: { nombre: 'Llamarle la atención', detalle: 'Puede espabilar o quemarse' },
  ascender: { nombre: 'Ponerle de encargado', detalle: 'Cobra más y tira de los demás' },
  insultar: { nombre: 'Insultarle', detalle: 'Baja vuestra relación y sus ganas de trabajar' },
  bajar: { nombre: 'Bajarle el sueldo', detalle: 'Ahorras, y se lo toma mal' },
  despedir: { nombre: 'Despedir', detalle: 'Se paga de la caja de la empresa' },
} as const;
export type ConPersonal = keyof typeof CON_EL_PERSONAL;
/** `{t}` es su nombre y [o|a], su género. */
export const CHARLAS = {
  bien: ['{t} te ha contado que está aprendiendo a hacer pan. Mañana trae uno, avisa.', 'Has hablado con {t} de series, y habéis acabado defendiendo a la misma villana.', 'Has tomado un café con {t}. Ibais a estar diez minutos y han sido cuarenta.', '{t} te ha enseñado fotos de su gato. Había sesenta y ocho.', 'Has preguntado a {t} por su pueblo. Ahora sabes quién se peleó con quién en 1994.', '{t} y tú habéis descubierto que os da miedo la misma tontería.', 'Has hablado con {t} de lo que quería ser de pequeñ[o|a]. No era esto, pero se ha reído.', '{t} te ha recomendado un disco. Lo has escuchado de verdad, y se lo has dicho.'],
  mal: ['Has intentado hablar con {t} del tiempo. Ha dicho que sí, que hace tiempo.', 'Has ido a charlar con {t} justo cuando le entraba una llamada. Y luego otra.', 'Le has contado una anécdota a {t}. Ha preguntado si eso era una indirecta.'],
};
export const PIROPOS = {
  bien: ['Le has dicho a {t} que da gusto hablar con alguien que escucha. Ha sonreído hasta la hora de salir.', 'Le has dicho a {t} que tiene muy buen gusto. Se ha mirado los zapatos, contenid[o|a].', 'Le has dicho a {t} que con su risa se trabaja mejor. Se ha reído, claro.', 'Le has dicho a {t} que es de fiar, y que eso se encuentra poco. No sabía dónde meterse.', 'Le has dicho a {t} que cuenta las cosas mejor que nadie. Te ha contado otra.', 'Le has dicho a {t} que hoy tenía muy buena cara. Te ha confesado que por fin ha dormido.'],
  mal: ['Le has hecho un cumplido a {t} y ha preguntado qué necesitabas.', 'Le has dicho a {t} que se le veía descansad[o|a]. Lo ha entendido como que trabaja poco.'],
};
/** Lo que puede mover a alguien. `coste` es por persona. */
export const MOTIVOS = {
  reto: { nombre: 'Darle un reto', detalle: 'Un encargo suyo, de principio a fin', coste: 0, pista: 'Lo que le gustaría es llevar algo por su cuenta.', bien: '{t} se ha hecho [dueño|dueña] del encargo. Lo cuenta hasta a los clientes.', mal: '{t} ha cumplido con el encargo. Habría preferido otra cosa.' },
  horario: { nombre: 'Darle un horario más cómodo', detalle: 'Para que le cuadre la vida', coste: 0, pista: 'Lo que le vendría bien es otro horario.', bien: 'Con el horario nuevo, {t} llega con otra cara y se le va el día volando.', mal: '{t} agradece el horario nuevo, aunque el de antes tampoco le molestaba.' },
  prima: { nombre: 'Prometerle una prima', detalle: 'Si cumple un objetivo', coste: 600, pista: 'Lo que le animaría es ver un extra a final de mes.', bien: '{t} ha llegado al objetivo dos meses antes. La prima, bien ganada.', mal: '{t} ha cobrado la prima y te ha dado las gracias. Poco más.' },
} as const;
export type Motivo = keyof typeof MOTIVOS;
export const MOTIVOS_EQUIPO = {
  charla: { nombre: 'Hacer una charla de ánimo', detalle: 'Depende de cómo hables', coste: 0 },
  comida: { nombre: 'Llevarles a comer', detalle: 'El equipo se conoce mejor', coste: 45 },
  objetivo: { nombre: 'Prima para todos por objetivos', detalle: 'Lo que más se nota, y lo más caro', coste: 420 },
} as const;
export type MotivoEquipo = keyof typeof MOTIVOS_EQUIPO;
/** El puesto de cada quien según el negocio: hombre, mujer. */
const PUESTOS: Record<string, string> = {
  restaurante: 'Cocinero|Cocinera;Camarero|Camarera;Ayudante de cocina|Ayudante de cocina;Jefe de sala|Jefa de sala', bar: 'Camarero|Camarera;Cocinero|Cocinera', cafeteria: 'Barista|Barista;Pastelero|Pastelera', panaderia: 'Panadero|Panadera;Dependiente|Dependienta', fruteria: 'Dependiente|Dependienta;Repartidor|Repartidora',
  peluqueria: 'Peluquero|Peluquera;Esteticista|Esteticista', gimnasio: 'Monitor|Monitora;Recepcionista|Recepcionista', academia: 'Profesor|Profesora', fotografia: 'Fotógrafo|Fotógrafa;Retocador|Retocadora', 'tienda-linea': 'Preparador de pedidos|Preparadora de pedidos;Atención al cliente|Atención al cliente',
  libreria: 'Librero|Librera', ropa: 'Dependiente|Dependienta;Escaparatista|Escaparatista', floristeria: 'Florista|Florista;Repartidor|Repartidora', taller: 'Mecánico|Mecánica;Chapista|Chapista', fisioterapia: 'Fisioterapeuta|Fisioterapeuta;Recepcionista|Recepcionista', gestoria: 'Gestor|Gestora;Administrativo|Administrativa',
  programacion: 'Programador|Programadora;Diseñador|Diseñadora', aplicaciones: 'Programador|Programadora;Diseñador|Diseñadora;Atención al cliente|Atención al cliente', hotel: 'Recepcionista|Recepcionista;Camarero de pisos|Camarera de pisos;Cocinero|Cocinera', 'casa-rural': 'Encargado de la casa|Encargada de la casa;Cocinero|Cocinera',
  fabrica: 'Operario|Operaria;Técnico de calidad|Técnica de calidad;Jefe de turno|Jefa de turno', conservas: 'Operario|Operaria;Técnico de calidad|Técnica de calidad', constructora: 'Albañil|Albañil;Encofrador|Encofradora;Jefe de obra|Jefa de obra', 'autonomo-reformas': 'Albañil|Albañil;Pintor|Pintora;Fontanero|Fontanera', inmobiliaria: 'Agente|Agente',
  canina: 'Peluquero canino|Peluquera canina', optica: 'Óptico|Óptica;Dependiente|Dependienta', autoescuela: 'Profesor de autoescuela|Profesora de autoescuela;Administrativo|Administrativa', camping: 'Recepcionista|Recepcionista;Socorrista|Socorrista;Jardinero|Jardinera', videojuegos: 'Programador|Programadora;Artista|Artista;Guionista|Guionista', solar: 'Instalador|Instaladora;Electricista|Electricista', jugueteria: 'Dependiente|Dependienta', instrumentos: 'Dependiente|Dependienta;Afinador|Afinadora', vivero: 'Jardinero|Jardinera;Dependiente|Dependienta', balneario: 'Masajista|Masajista;Recepcionista|Recepcionista;Socorrista|Socorrista',
  mensajeria: 'Repartidor|Repartidora;Mozo de almacén|Moza de almacén', camiones: 'Conductor|Conductora;Mecánico|Mecánica', consultora: 'Consultor|Consultora;Analista|Analista', sala: 'Técnico de sonido|Técnica de sonido;Camarero|Camarera;Taquillero|Taquillera', productora: 'Cámara|Cámara;Montador|Montadora;Productor|Productora',
};
export const puestosDe = (tipo: string): [string, string][] => (PUESTOS[tipo] ?? 'Empleado|Empleada').split(';').map((x) => x.split('|') as [string, string]);
