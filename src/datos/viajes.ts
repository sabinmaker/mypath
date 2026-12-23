/** Los sitios a los que se va dentro de un país, además de sus ciudades. */
export interface FichaViaje {
  id: string;
  nombre: string;
  pais: string;
  recuerdo: string;
}
const viaje = (id: string, nombre: string, pais: string, recuerdo: string): FichaViaje => ({ id, nombre, pais, recuerdo });

export const VIAJES: FichaViaje[] = [
  viaje('granada', 'Granada', 'España', 'Has visto la Alhambra encenderse al atardecer.'),
  viaje('sansebastian', 'San Sebastián', 'España', 'Has cenado de pie, de bar en bar, mejor que nunca en una mesa.'),
  viaje('santiago', 'Santiago de Compostela', 'España', 'Has llegado a la plaza con la lluvia y las campanas.'),
  viaje('toledo', 'Toledo', 'España', 'Te has perdido por callejones de hace ochocientos años.'),
  viaje('menorca', 'Menorca', 'España', 'Has nadado en una cala de agua transparente.'),
  viaje('cadiz', 'Cádiz', 'España', 'Has comido pescado frito descalz[o|a] sobre la arena.'),
  viaje('fuerteventura', 'Fuerteventura', 'España', 'Has caminado por una playa sin fin.'),
  viaje('picos', 'Picos de Europa', 'España', 'Has desayunado por encima de las nubes.'),
  viaje('teide', 'El Teide', 'España', 'Has visto amanecer desde lo más alto de España.'),
  viaje('ordesa', 'Ordesa', 'España', 'Has seguido el río hasta la cascada del fondo del valle.'),
  viaje('sierranevada', 'Sierra Nevada', 'España', 'Has bajado tu primera pista sin frenar con el trasero.'),
  viaje('camino', 'Camino de Santiago', 'España', 'Has caminado cien kilómetros con todo lo que necesitabas a la espalda.'),

  viaje('paris', 'París', 'Francia', 'Has cruzado el Sena de noche, con la torre centelleando.'),
  viaje('roma', 'Roma', 'Italia', 'Has tirado una moneda a la fuente y has comido la mejor pasta de tu vida.'),
  viaje('lisboa', 'Lisboa', 'Portugal', 'Has escuchado un fado que te ha puesto la piel de gallina.'),
  viaje('londres', 'Londres', 'Reino Unido', 'Has recorrido los mercados bajo una lluvia muy educada.'),
  viaje('berlin', 'Berlín', 'Alemania', 'Has tocado lo que queda del muro.'),
  viaje('praga', 'Praga', 'Chequia', 'Has cruzado el puente de Carlos al amanecer, sin nadie.'),
  viaje('amsterdam', 'Ámsterdam', 'Países Bajos', 'Has recorrido los canales en bici sin caer a ninguno.'),
  viaje('estambul', 'Estambul', 'Turquía', 'Has desayunado en Europa y cenado en Asia.'),
  viaje('grecia', 'Islas griegas', 'Grecia', 'Has visto ponerse el sol detrás de casas blancas.'),
  viaje('croacia', 'Costa de Croacia', 'Croacia', 'Has saltado al Adriático desde un muelle de piedra.'),
  viaje('islandia', 'Islandia', 'Islandia', 'El cielo se ha puesto verde y has dejado de sentir el frío.'),
  viaje('noruega', 'Fiordos noruegos', 'Noruega', 'Has navegado entre paredes de mil metros en silencio.'),
  viaje('escocia', 'Tierras Altas de Escocia', 'Reino Unido', 'Has buscado al monstruo del lago. Has encontrado muchas ovejas.'),
  viaje('alpes', 'Los Alpes', 'Suiza', 'Has caminado sobre un glaciar.'),

  viaje('nuevayork', 'Nueva York', 'Estados Unidos', 'Has salido del metro en pleno Manhattan y has mirado hacia arriba.'),
  viaje('tokio', 'Tokio', 'Japón', 'Has visto los cerezos en flor junto a un templo.'),
  viaje('marrakech', 'Marrakech', 'Marruecos', 'Has regateado media hora por una lámpara que no cabía en la maleta.'),
  viaje('buenosaires', 'Buenos Aires', 'Argentina', 'Has aprendido tres pasos de tango en una plaza.'),
  viaje('mexico', 'Ciudad de México', 'México', 'Has comido en la calle lo que ningún restaurante sabe hacer.'),
  viaje('bali', 'Bali', 'Indonesia', 'Has dormido con el sonido de los arrozales.'),
  viaje('caribe', 'Caribe', 'República Dominicana', 'Has pasado una semana sin ponerte zapatos.'),
  viaje('tailandia', 'Tailandia', 'Tailandia', 'Has buceado entre peces de todos los colores.'),
  viaje('kenia', 'Safari en Kenia', 'Kenia', 'Un elefante ha pasado tan cerca que has contenido la respiración.'),
  viaje('costarica', 'Costa Rica', 'Costa Rica', 'Un perezoso te ha saludado desde su rama. O eso quieres creer.'),
  viaje('australia', 'Australia', 'Australia', 'Has visto un canguro cruzar la carretera al amanecer.'),
  viaje('machupicchu', 'Machu Picchu', 'Perú', 'Las nubes se han abierto justo cuando has llegado arriba.'),
  viaje('egipto', 'Egipto', 'Egipto', 'Has entrado en una pirámide y has salido hablando más bajo.'),
  viaje('patagonia', 'Patagonia', 'Argentina', 'Has oído romperse un glaciar.'),
  viaje('nepal', 'Campo base del Everest', 'Nepal', 'Has llegado a cinco mil metros con el corazón en la boca.'),
];
/** «Has viajado…»: los nombres que necesitan artículo. */
const A: Record<string, string> = {
  picos: 'a los Picos de Europa', teide: 'al Teide', camino: 'a Galicia para hacer el Camino de Santiago', grecia: 'a las islas griegas', croacia: 'a la costa de Croacia', noruega: 'a los fiordos noruegos',
  escocia: 'a las Tierras Altas de Escocia', alpes: 'a los Alpes', caribe: 'al Caribe', kenia: 'a Kenia de safari', patagonia: 'a la Patagonia', nepal: 'al campo base del Everest',
};
export const haciaViaje = (v: FichaViaje): string => A[v.id] ?? `a ${v.nombre}`;


/** Lo que se cuenta de una ciudad que no tiene ficha propia. */
export const RECUERDOS: Record<'costa' | 'montana' | 'interior', string[]> = {
  costa: ['Has cenado pescado con los pies en la arena.', 'El puerto al atardecer valía el viaje entero.', 'Has vuelto con sal en el pelo y arena en todo lo demás.', 'Has nadado cada mañana antes de desayunar.', 'Has visto entrar los barcos de pesca con un café en la mano.'],
  montana: ['Desde arriba, el valle parecía dibujado.', 'Has respirado aire frío hasta que te han dolido los dientes.', 'Has subido a pie lo que casi todo el mundo sube en coche.', 'Has desayunado con las nubes por debajo.'],
  interior: ['Te has perdido por el casco antiguo y no has querido encontrarte.', 'El mercado olía a algo que todavía intentas recordar.', 'Has aprendido a dar las gracias en el idioma de allí. A veces, hasta te han entendido.', 'Has pasado una tarde entera en una plaza viendo pasar la vida.', 'Has subido a la torre más alta. Las vistas, muy bien; los escalones, regular.'],
};

export type Transporte = 'avion' | 'coche' | 'barco';
export type Clase = 'economica' | 'business' | 'primera';
type Tramo = 'mismo' | 'cerca' | 'lejos';
/** Ida y vuelta en euros de España. El coche se paga una vez; lo demás, por persona. */
export const TRANSPORTES: Record<Transporte, { nombre: string; en: string; coste: Partial<Record<Tramo, number>>; energia: number }> = {
  avion: { nombre: 'Avión', en: 'en avión', coste: { mismo: 110, cerca: 190, lejos: 790 }, energia: 0 },
  coche: { nombre: 'Coche', en: 'en coche', coste: { mismo: 75, cerca: 290 }, energia: 4 },
  barco: { nombre: 'Barco', en: 'en barco', coste: { mismo: 120, cerca: 340, lejos: 1650 }, energia: -2 },
};
export const CLASES: Record<Clase, { nombre: string; precio: number; descanso: number; animo: number }> = {
  economica: { nombre: 'Económica', precio: 1, descanso: 0, animo: 0 },
  business: { nombre: 'Business', precio: 3.1, descanso: 4, animo: 0.25 },
  primera: { nombre: 'Primera clase', precio: 6, descanso: 7, animo: 0.45 },
};
export interface FichaAlojamiento { id: string; nombre: string; en: string; /** Por persona y noche. */ noche: number; /** Lo que ayuda a que el viaje salga bien. */ calidad: number; /** Cuánto se complica: 1 es lo normal. */ lios: number; detalle: string }
export const ALOJAMIENTOS: FichaAlojamiento[] = [
  { id: 'camping', nombre: 'Camping', en: 'camping', noche: 14, calidad: 0, lios: 1.6, detalle: 'Barato y con estrellas de verdad' },
  { id: 'economico', nombre: 'Hotel económico', en: 'hotel económico', noche: 32, calidad: 0.1, lios: 1.4, detalle: 'Una cama y poco más' },
  { id: 'apartamento', nombre: 'Apartamento turístico', en: 'apartamento', noche: 42, calidad: 0.35, lios: 1.2, detalle: 'A tu aire y con cocina' },
  { id: 'rural', nombre: 'Casa rural', en: 'casa rural', noche: 46, calidad: 0.45, lios: 0.9, detalle: 'Silencio, chimenea y buen desayuno' },
  { id: 'estandar', nombre: 'Hotel estándar', en: 'hotel', noche: 60, calidad: 0.5, lios: 1, detalle: 'Cómodo y sin sorpresas' },
  { id: 'superior', nombre: 'Hotel superior', en: 'hotel de cuatro estrellas', noche: 110, calidad: 0.85, lios: 0.7, detalle: 'Buenas vistas y buen servicio' },
  { id: 'todoincluido', nombre: 'Complejo con todo incluido', en: 'complejo con todo incluido', noche: 135, calidad: 0.9, lios: 0.7, detalle: 'No sacas la cartera en toda la semana' },
  { id: 'lujo', nombre: 'Hotel de lujo', en: 'hotel de lujo', noche: 290, calidad: 1.35, lios: 0.4, detalle: 'Te llaman por tu apellido' },
];
export const alojamientoPorId = (id: string): FichaAlojamiento => {
  const a = ALOJAMIENTOS.find((x) => x.id === id);
  if (!a) throw new Error(`No existe el alojamiento ${id}`);
  return a;
};
export const NOTAS = ['', 'Un desastre', 'Regular', 'Buen viaje', 'Muy buen viaje', 'Inolvidable'];

/** Lo que puede torcerse. `en` limita a un transporte; `cama`, a los líos con el alojamiento. */
export interface Percance { peso: number; texto: string; animo: number; salud?: number; dinero?: number; lesion?: boolean; en?: Transporte; cama?: true }
export const PERCANCES: Percance[] = [
  { peso: 3, texto: 'La maleta ha hecho su propio viaje y ha llegado el último día.', animo: -2, en: 'avion' },
  { peso: 2, texto: 'El vuelo de vuelta se ha cancelado y has dormido en el aeropuerto.', animo: -3, en: 'avion' },
  { peso: 3, texto: 'Siete horas de retraso en la ida. Has leído la revista del avión tres veces, incluidos los anuncios.', animo: -1.5, en: 'avion' },
  { peso: 3, texto: 'El coche ha dicho basta en mitad de la nada. La grúa ha tardado una puesta de sol entera.', animo: -2.5, dinero: 190, en: 'coche' },
  { peso: 2, texto: 'Has seguido al navegador hasta un corral. El dueño ya estaba acostumbrado.', animo: -0.5, en: 'coche' },
  { peso: 3, texto: 'El mar ha estado revuelto dos noches y tu estómago también.', animo: -2, salud: -1, en: 'barco' },
  { peso: 2, texto: 'La reserva no aparecía por ningún sitio. Has acabado en una habitación con vistas al ascensor.', animo: -2, cama: true },
  { peso: 2, texto: 'En la habitación vivía alguien más. Tenía seis patas.', animo: -2, cama: true },
  { peso: 2, texto: 'El alojamiento no se parecía en nada a las fotos. Has tenido que buscar otro sobre la marcha.', animo: -2.5, dinero: 160, cama: true },
  { peso: 2, texto: 'Te han robado la cartera el segundo día.', animo: -4, dinero: 220 },
  { peso: 2, texto: 'Algo de la cena te ha tenido dos días en la habitación.', animo: -3, salud: -4 },
  { peso: 1, texto: 'El último día no ha ido como esperabas.', animo: -2, lesion: true },
];
/** Lo que también puede pasar, casi siempre para bien. */
export const HALLAZGOS: { peso: number; texto: string; animo: number; aprende?: 'deporte' | 'dibujo' | 'cocina' | 'musica' }[] = [
  { peso: 3, texto: 'Una familia de allí te ha invitado a comer. No compartíais ni una palabra y habéis hablado tres horas.', animo: 3 },
  { peso: 2, texto: 'Te has colado sin querer en una boda. Sales en las fotos.', animo: 3 },
  { peso: 2, texto: 'En la recepción te han subido de categoría sin explicar por qué. No has preguntado.', animo: 2.5 },
  { peso: 2, texto: 'Has probado un deporte que no conocías y se te ha dado sospechosamente bien.', animo: 2.5, aprende: 'deporte' },
  { peso: 2, texto: 'Has hecho tantas fotos que alguien te ha preguntado si te dedicas a ello.', animo: 2, aprende: 'dibujo' },
  { peso: 2, texto: 'Te has apuntado a una clase de cocina local. Has vuelto con tres recetas y una quemadura.', animo: 2, aprende: 'cocina' },
  { peso: 1, texto: 'Unos músicos te han dejado tocar con ellos en la calle. Han echado más monedas que otros días.', animo: 2.5, aprende: 'musica' },
];
