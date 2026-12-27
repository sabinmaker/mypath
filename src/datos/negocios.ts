import type { Atributo, Habilidad } from './caracter';
import type { Campo, Nivel } from './titulos';

export type SectorNegocio = 'restauracion' | 'hosteleria' | 'tecnologia' | 'comercio' | 'construccion' | 'inmobiliario' | 'transporte' | 'consultoria' | 'industria' | 'entretenimiento' | 'alimentacion' | 'profesionales' | 'otros';
export const SECTORES_NEGOCIO: Record<SectorNegocio, string> = {
  restauracion: 'Restauración', hosteleria: 'Hostelería', tecnologia: 'Tecnología', comercio: 'Tiendas', construccion: 'Construcción', inmobiliario: 'Inmobiliario', transporte: 'Transporte', consultoria: 'Consultoría', industria: 'Industria',
  entretenimiento: 'Entretenimiento', alimentacion: 'Alimentación', profesionales: 'Servicios profesionales', otros: 'Otros',
};
export interface FichaNegocio {
  id: string;
  sector: SectorNegocio;
  nombre: string;
  detalle: string;
  /** Lo que cuesta abrir: local, obra, máquinas y permisos. */
  inversion: number;
  /** Local, seguros y gestión al año. */
  fijos: number;
  /** Ventas anuales de un sitio corriente cuando ya lo conocen. */
  mercado: number;
  /** Lo que puede atender una persona en un año. */
  porPersona: number;
  /** Parte de cada venta que queda tras pagar género y materiales. */
  margen: number;
  atributo: Atributo;
  habilidad?: Habilidad;
  pide?: { campo: Campo; nivel: Nivel };
  nombres: string[];
}
const n = (sector: SectorNegocio, id: string, nombre: string, detalle: string, [inversion, fijos, mercado, porPersona, margen]: [number, number, number, number, number], atributo: Atributo, nombres: string, extra: Partial<FichaNegocio> = {}): FichaNegocio =>
  ({ id, sector, nombre, detalle, inversion, fijos, mercado, porPersona, margen, atributo, nombres: nombres.split('|'), ...extra });

export const NEGOCIOS: FichaNegocio[] = [
  n('comercio', 'tienda-linea', 'Tienda por internet', 'Se empieza con poco y se compite con todo el mundo.', [6000, 4200, 62_000, 85_000, 0.42], 'inteligencia', 'Llega Mañana|La Caja Azul|Casi Nuevo'),
  n('construccion', 'autonomo-reformas', 'Reformas y arreglos', 'Una furgoneta, herramientas y muchas llamadas.', [14_000, 7000, 66_000, 58_000, 0.62], 'disciplina', 'Reformas Nivel|Manitas y Punto|Todo a Escuadra', { habilidad: 'manualidades' }),
  n('profesionales', 'fotografia', 'Estudio de fotografía', 'Bodas, bebés y fotos de carné.', [16_000, 9000, 48_000, 52_000, 0.84], 'carisma', 'Luz de Tarde|Estudio Encuadre|El Revelado', { habilidad: 'dibujo' }),
  n('otros', 'academia', 'Academia de clases', 'Refuerzo escolar por las tardes.', [18_000, 13_500, 60_000, 46_000, 0.9], 'inteligencia', 'Academia Pizarra|El Repaso|Sobresaliente', { pide: { campo: 'educacion', nivel: 'sin' } }),
  n('tecnologia', 'programacion', 'Estudio de programación', 'Aplicaciones a medida para otras empresas.', [9000, 7000, 62_000, 62_000, 0.92], 'inteligencia', 'Punto y Coma|Buen Código|Tercer Intento', { pide: { campo: 'informatica', nivel: 'medio' } }),
  n('otros', 'peluqueria', 'Peluquería', 'Se vive de quien vuelve.', [28_000, 14_000, 76_000, 46_000, 0.88], 'carisma', 'Tijeras|Corte y Confidencia|El Flequillo', { pide: { campo: 'imagen', nivel: 'medio' } }),
  n('restauracion', 'bar', 'Bar de barrio', 'Desayunos, menús y muchas horas de pie.', [45_000, 23_000, 152_000, 62_000, 0.67], 'carisma', 'Bar La Esquina|Casa Paco|El Punto de Encuentro'),
  n('restauracion', 'cafeteria', 'Cafetería', 'Buen café, tartas y gente con portátil.', [42_000, 21_000, 112_000, 60_000, 0.72], 'carisma', 'Café Lento|La Miga|Segundo Café', { habilidad: 'cocina' }),
  n('restauracion', 'restaurante', 'Restaurante', 'El que más ilusiona y el que más cierra.', [95_000, 42_000, 270_000, 64_000, 0.67], 'disciplina', 'La Mesa Larga|Fuego Lento|El Mantel', { habilidad: 'cocina' }),
  n('alimentacion', 'panaderia', 'Panadería', 'Hay que levantarse a las cuatro.', [58_000, 21_000, 124_000, 66_000, 0.66], 'disciplina', 'Pan de Hoy|El Horno Viejo|Masa Madre', { habilidad: 'cocina' }),
  n('alimentacion', 'fruteria', 'Frutería', 'Género fresco y margen pequeño.', [22_000, 15_000, 128_000, 95_000, 0.38], 'carisma', 'La Huerta|Fruta Madura|De Temporada'),
  n('comercio', 'libreria', 'Librería', 'Nadie abre una para hacerse rico.', [36_000, 15_500, 108_000, 98_000, 0.34], 'inteligencia', 'Página Doblada|La Última Frase|Entre Líneas'),
  n('comercio', 'ropa', 'Tienda de ropa', 'Acertar con lo que se lleva, cada temporada.', [40_000, 19_500, 120_000, 82_000, 0.48], 'carisma', 'Percha|Dos Tallas|El Probador'),
  n('comercio', 'floristeria', 'Floristería', 'Bodas, entierros y San Valentín.', [20_000, 11_500, 68_000, 60_000, 0.56], 'carisma', 'Pétalo|La Regadera|Flor de Día', { habilidad: 'manualidades' }),
  n('otros', 'gimnasio', 'Gimnasio', 'Lleno en enero, medio vacío en agosto.', [110_000, 48_000, 162_000, 92_000, 0.9], 'disciplina', 'Gimnasio Impulso|Sala 9|Peso Libre', { habilidad: 'deporte' }),
  n('otros', 'taller', 'Taller mecánico', 'Trabajo no falta. Manos, sí.', [65_000, 22_000, 160_000, 72_000, 0.6], 'disciplina', 'Talleres Bujía|Motor y Aparte|El Gato Hidráulico', { pide: { campo: 'oficios', nivel: 'medio' }, habilidad: 'manualidades' }),
  n('profesionales', 'gestoria', 'Gestoría', 'Papeles de otros, plazos tuyos.', [16_000, 11_500, 72_000, 54_000, 0.94], 'disciplina', 'Gestoría Sello|Papeles en Regla|El Trámite', { pide: { campo: 'empresa', nivel: 'superior' } }),
  n('profesionales', 'fisioterapia', 'Clínica de fisioterapia', 'Espaldas, cuellos y paciencia.', [48_000, 18_500, 88_000, 58_000, 0.93], 'disciplina', 'Clínica Postura|Buena Espalda|Movimiento', { pide: { campo: 'salud', nivel: 'grado' } }),
  n('hosteleria', 'casa-rural', 'Casa rural', 'Fines de semana llenos y lunes tranquilos.', [165_000, 23_000, 96_000, 78_000, 0.84], 'carisma', 'La Era|Casa del Nogal|El Descanso'),
  n('industria', 'fabrica', 'Pequeña fábrica', 'Mucho dinero para empezar y pocos clientes, pero grandes.', [240_000, 72_000, 620_000, 118_000, 0.52], 'inteligencia', 'Industrias Tornillo|Manufacturas Norte|Piezas y Partes'),
  n('tecnologia', 'aplicaciones', 'Empresa de aplicaciones', 'Mucho gasto antes de la primera venta y, a veces, medio país usándola.', [60_000, 24_000, 190_000, 82_000, 0.86], 'inteligencia', 'Botón Verde|Siguiente Pantalla|Aviso Push'),
  n('hosteleria', 'hotel', 'Hotel pequeño', 'Veinte habitaciones y siempre alguien que pierde la llave.', [420_000, 88_000, 460_000, 78_000, 0.82], 'carisma', 'Hotel Mirador|Hotel del Reloj|Hotel Tres Balcones'),
  n('construccion', 'constructora', 'Constructora', 'Obras grandes, plazos imposibles.', [180_000, 52_000, 640_000, 112_000, 0.46], 'disciplina', 'Construcciones Cimiento|Obra Clara|Plomada'),
  n('inmobiliario', 'inmobiliaria', 'Agencia inmobiliaria', 'Pisos «con mucho encanto».', [26_000, 17_000, 112_000, 62_000, 0.92], 'carisma', 'Llave en Mano|Cuatro Paredes|Con Vistas'),
  n('transporte', 'mensajeria', 'Mensajería', 'Furgonetas, prisas y vecinos que recogen paquetes.', [38_000, 24_000, 176_000, 70_000, 0.66], 'disciplina', 'Llega Seguro|Portes Rápidos|Puerta a Puerta'),
  n('transporte', 'camiones', 'Empresa de camiones', 'Mercancía de una punta a otra del país.', [150_000, 58_000, 430_000, 104_000, 0.55], 'disciplina', 'Transportes Horizonte|Carga Norte|Ruta Larga'),
  n('consultoria', 'consultora', 'Consultoría', 'Dices a otras empresas lo que ya sabían, con gráficos.', [14_000, 12_000, 96_000, 68_000, 0.95], 'inteligencia', 'Segunda Opinión|Pizarra Blanca|Punto de Vista', { pide: { campo: 'empresa', nivel: 'grado' } }),
  n('entretenimiento', 'sala', 'Sala de conciertos', 'Noches largas y vecinos con el teléfono en la mano.', [130_000, 54_000, 285_000, 84_000, 0.72], 'carisma', 'Sala Bemol|El Bis|La Prueba de Sonido', { habilidad: 'musica' }),
  n('entretenimiento', 'productora', 'Productora de vídeo', 'Anuncios, bodas caras y un documental que nunca se acaba.', [48_000, 19_000, 138_000, 70_000, 0.82], 'creatividad', 'Toma Buena|Plano General|Corten'),
  n('alimentacion', 'conservas', 'Fábrica de conservas', 'Latas para medio mundo.', [190_000, 60_000, 540_000, 114_000, 0.5], 'disciplina', 'Conservas La Ría|Lata Buena|El Tarro'),
  n('otros', 'canina', 'Peluquería canina', 'Clientes que muerden y dueños que lloran.', [17_000, 10_500, 58_000, 44_000, 0.87], 'disciplina', 'Pata Limpia|Guau y Tijera|El Buen Pelo'),
  n('comercio', 'optica', 'Óptica', 'Gafas, lentillas y mucha paciencia con las letras pequeñas.', [62_000, 21_000, 142_000, 88_000, 0.61], 'inteligencia', 'Óptica Claridad|Buena Vista|Dos Cristales', { pide: { campo: 'salud', nivel: 'medio' } }),
  n('otros', 'autoescuela', 'Autoescuela', 'Dos pedales de freno y nervios de acero.', [44_000, 21_000, 118_000, 56_000, 0.8], 'disciplina', 'Autoescuela Rotonda|Primera Marcha|Ceda el Paso'),
  n('hosteleria', 'camping', 'Camping', 'Pinos, tiendas de campaña y colas en las duchas.', [135_000, 32_000, 150_000, 82_000, 0.83], 'carisma', 'Camping Los Pinos|La Piqueta|Bajo las Estrellas'),
  n('tecnologia', 'videojuegos', 'Estudio de videojuegos', 'Años de trabajo para que alguien se lo acabe en una tarde.', [38_000, 19_000, 152_000, 76_000, 0.88], 'creatividad', 'Botón Rojo Juegos|Vida Extra|Pantalla Final'),
  n('construccion', 'solar', 'Placas solares', 'Tejados, cables y vistas estupendas.', [36_000, 18_000, 228_000, 108_000, 0.42], 'disciplina', 'Sol y Tejado|Mediodía Energía|Rayo Claro', { habilidad: 'manualidades' }),
  n('comercio', 'jugueteria', 'Juguetería', 'Medio año de ventas en tres semanas de diciembre.', [34_000, 17_500, 116_000, 90_000, 0.43], 'carisma', 'La Peonza|Trasto|El Escondite'),
  n('comercio', 'instrumentos', 'Tienda de instrumentos', 'Todo el mundo prueba la misma canción.', [42_000, 16_500, 104_000, 84_000, 0.44], 'carisma', 'La Clave|Seis Cuerdas|Casa Metrónomo', { habilidad: 'musica' }),
  n('alimentacion', 'vivero', 'Vivero y huerta', 'Plantas, semillas y la espalda doblada.', [48_000, 16_000, 112_000, 72_000, 0.6], 'disciplina', 'El Invernadero|Semilla Buena|Raíz', { habilidad: 'manualidades' }),
  n('hosteleria', 'balneario', 'Balneario urbano', 'Agua caliente, música lenta y toallas. Muchas toallas.', [185_000, 52_000, 262_000, 76_000, 0.86], 'carisma', 'Aguas Quietas|El Vapor|Termas del Centro'),
];
const porId = new Map(NEGOCIOS.map((x) => [x.id, x]));
export function negocioPorId(id: string): FichaNegocio {
  const x = porId.get(id);
  if (!x) throw new Error(`No existe el negocio ${id}`);
  return x;
}

/** Lo que cuesta cada empleado al año. */
export const COSTE_EMPLEADO = 25_500;
export const DESPIDO = 1800;
export type Precios = 'bajos' | 'normales' | 'altos';
export const PRECIOS: Record<Precios, { nombre: string; clientes: number; margen: number; fama: number }> = {
  bajos: { nombre: 'Baratos', clientes: 1.17, margen: -0.1, fama: -1 }, normales: { nombre: 'Normales', clientes: 1, margen: 0, fama: 0 }, altos: { nombre: 'Altos', clientes: 0.8, margen: 0.09, fama: 0 },
};
export type Reparto = 'todo' | 'mitad' | 'nada';
export const REPARTOS: Record<Reparto, { nombre: string; parte: number }> = {
  todo: { nombre: 'Cobrarlo', parte: 1 }, mitad: { nombre: 'La mitad', parte: 0.5 }, nada: { nombre: 'Dejarlo en la empresa', parte: 0 },
};

/** Consecuencia: `caja` es una parte de las ventas de un año corriente. */
export interface ResultadoNegocio { peso: number; texto: string; caja?: number; fama?: number; animo?: number; clientes?: number }
export interface DilemaNegocio { id: string; texto: string; empleados?: true; opciones: [texto: string, ...resultados: ResultadoNegocio[]][] }
const r = (peso: number, texto: string, efecto: Omit<ResultadoNegocio, 'peso' | 'texto'> = {}): ResultadoNegocio => ({ peso, texto, ...efecto });

/** `{negocio}` es el nombre de tu empresa. */
export const DILEMAS: DilemaNegocio[] = [
  { id: 'resena', texto: 'Alguien ha dejado una reseña demoledora de {negocio}, y casi todo es mentira.', opciones: [
    ['Contestar con educación', r(3, 'Tu respuesta ha gustado más que la reseña.', { fama: 4, animo: 1 }), r(1, 'Ha seguido escribiendo. Durante semanas.', { fama: -3, animo: -3 })],
    ['Contestar como se merece', r(1, 'La respuesta se ha hecho famosa. Ha venido gente solo por eso.', { fama: 6, animo: 4 }), r(2, 'La captura de tu respuesta ha dado la vuelta al barrio.', { fama: -8, animo: -4 })],
    ['Dejarlo estar', r(1, 'En un mes nadie la recordaba.', { fama: -2 })],
  ] },
  { id: 'gran-pedido', texto: 'Un cliente enorme quiere encargarle a {negocio} el triple de lo habitual, con descuento y pagando a noventa días.', opciones: [
    ['Aceptar el encargo', r(3, 'Habéis llegado por los pelos, y ha pagado.', { caja: 0.09, fama: 4 }), r(2, 'Entregaste a tiempo. El dinero no ha llegado nunca.', { caja: -0.1, animo: -8 })],
    ['Pedir la mitad por adelantado', r(2, 'Ha protestado, pero ha pagado.', { caja: 0.06, fama: 2 }), r(2, 'Se ha ido con otro.', {})],
    ['Rechazarlo', r(1, 'Has dormido bien. Tus clientes de siempre, también contentos.', { fama: 1 })],
  ] },
  { id: 'aumento', empleados: true, texto: 'Tu mejor empleada tiene una oferta de la competencia. Pide un aumento para quedarse en {negocio}.', opciones: [
    ['Subirle el sueldo', r(1, 'Se queda, y se nota.', { caja: -0.02, fama: 4 })],
    ['Ofrecerle más días libres', r(2, 'Era lo que quería de verdad.', { caja: -0.006, fama: 3 }), r(1, 'Lo ha agradecido y se ha ido igualmente.', { fama: -5 })],
    ['Desearle suerte', r(1, 'Se ha ido, y con ella unos cuantos clientes.', { fama: -7, clientes: 0.96 })],
  ] },
  { id: 'inspeccion', texto: 'Ha aparecido un inspector en {negocio} con una carpeta y muy poca prisa.', opciones: [
    ['Enseñarle todo', r(4, 'Todo en orden. Hasta te ha dado un consejo.', { animo: 2 }), r(1, 'Faltaba un papel que no sabías que existía. Multa pequeña.', { caja: -0.012, animo: -3 })],
    ['Decirle que vuelva otro día', r(1, 'Ha vuelto al día siguiente, y de peor humor.', { caja: -0.03, animo: -5 }), r(1, 'Se le ha olvidado volver.', {})],
  ] },
  { id: 'competencia', texto: 'Una cadena ha abierto justo enfrente de {negocio}, con globos y precios de risa.', opciones: [
    ['Bajar precios una temporada', r(1, 'Has aguantado, pero ha dolido.', { caja: -0.05 }), r(1, 'Ellos los han bajado más.', { caja: -0.06, clientes: 0.92 })],
    ['Cuidar más a cada cliente', r(3, 'La gente ha vuelto en cuanto se han acabado los globos.', { fama: 6 }), r(2, 'Los tuyos siguen. Los demás han cruzado la calle.', { clientes: 0.88 })],
    ['Hacer algo que ellos no puedan', r(2, 'Has encontrado tu sitio, y es mejor que el de antes.', { caja: -0.02, clientes: 1.12, animo: 5 }), r(2, 'Era buena idea. Nadie la ha entendido.', { caja: -0.03, clientes: 0.92 })],
  ] },
  { id: 'averia', texto: 'Se ha estropeado la máquina de la que depende todo {negocio}.', opciones: [
    ['Comprar una nueva', r(1, 'Cara, pero ahora vais más rápido.', { caja: -0.05, clientes: 1.03 })],
    ['Repararla', r(3, 'Ha quedado bien.', { caja: -0.015 }), r(2, 'Se ha vuelto a romper en plena temporada.', { caja: -0.045, fama: -4 })],
  ] },
  { id: 'entrevista-local', texto: 'Un periódico quiere contar la historia de {negocio}.', opciones: [
    ['Contarlo todo, también lo malo', r(1, 'Ha quedado preciosa. La tienes enmarcada.', { fama: 7, animo: 4 })],
    ['Hablar solo de lo bueno', r(2, 'Parecía un anuncio, pero ha funcionado.', { fama: 4 }), r(1, 'Nadie ha pasado del segundo párrafo.', {})],
  ] },
  { id: 'subvencion', texto: 'Hay una ayuda pública para negocios como {negocio}. El formulario tiene cuarenta y dos páginas.', opciones: [
    ['Rellenarlo', r(1, 'Concedida. Ha merecido cada página.', { caja: 0.05, animo: 3 }), r(2, 'Denegada por una casilla.', { animo: -4 })],
    ['Pasar', r(1, 'Has recuperado tres fines de semana.', { animo: 1 })],
  ] },
  { id: 'cliente-fijo', texto: 'Un cliente de toda la vida de {negocio} lleva meses sin poder pagar.', opciones: [
    ['Perdonarle la deuda', r(1, 'Se lo ha contado a todo el barrio.', { caja: -0.01, fama: 5, animo: 3 })],
    ['Acordar un pago pequeño al mes', r(3, 'Ha cumplido, billete a billete.', { fama: 2 }), r(1, 'Pagó dos meses.', { caja: -0.01 })],
    ['Reclamársela', r(1, 'Has cobrado. Ya no saluda.', { fama: -4, animo: -2 })],
  ] },
  { id: 'local', texto: 'El dueño del local de {negocio} quiere subir el alquiler.', opciones: [
    ['Negociar', r(3, 'Se ha quedado en la mitad de lo que pedía.', { caja: -0.01 }), r(1, 'No ha movido ni un euro.', { caja: -0.025, animo: -2 })],
    ['Mudarse a dos calles', r(2, 'El sitio nuevo tiene más luz y más paso.', { caja: -0.04, clientes: 1.08 }), r(2, 'Media clientela todavía os busca.', { caja: -0.04, clientes: 0.9 })],
    ['Aceptar', r(1, 'Pagas más y no se habla del tema.', { caja: -0.025 })],
  ] },
  { id: 'novedad', texto: 'Tienes una idea nueva para {negocio}. Es cara y no sabes si funcionará.', opciones: [
    ['Lanzarla a lo grande', r(1, 'Ha sido un éxito. Hay lista de espera.', { caja: -0.06, clientes: 1.25, animo: 10 }), r(2, 'No la ha pedido casi nadie.', { caja: -0.07, animo: -6 })],
    ['Probarla en pequeño', r(2, 'Ha gustado. Se queda.', { caja: -0.015, clientes: 1.07, animo: 3 }), r(2, 'Menos mal que era en pequeño.', { caja: -0.015 })],
    ['Guardarla en un cajón', r(1, 'Sigue en el cajón, con otras cuantas.', {})],
  ] },
  { id: 'dia-gratis', texto: 'Una asociación pide a {negocio} que colabore en una fiesta benéfica.', opciones: [
    ['Colaborar con ganas', r(1, 'Un día agotador y precioso. Ha venido gente nueva.', { caja: -0.008, fama: 5, animo: 4 })],
    ['Dar un donativo', r(1, 'Vuestro nombre sale en el cartel, en letra pequeña.', { caja: -0.004, fama: 1 })],
    ['Decir que este año no', r(1, 'Lo han entendido.', {})],
  ] },
];
