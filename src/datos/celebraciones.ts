import { op, type Lance } from './lances';

/** La despedida de antes de la boda. */
export type Despedida = 'cena' | 'fiesta' | 'viaje' | 'juntos';
export const DESPEDIDAS: Record<Despedida, { nombre: string; detalle: string; coste: number; animo: number; /** Lo fácil que es que pase algo. */ lio: number }> = {
  cena: { nombre: 'Una cena tranquila', detalle: 'Con quienes siempre han estado ahí', coste: 90, animo: 5, lio: 0.35 },
  fiesta: { nombre: 'Una noche de fiesta', detalle: 'Disfraces, banda y poco sentido del ridículo', coste: 260, animo: 8, lio: 1 },
  viaje: { nombre: 'Un fin de semana fuera', detalle: 'Lo que pase allí, en teoría, se queda allí', coste: 620, animo: 10, lio: 1 },
  juntos: { nombre: 'Celebrarla con tu pareja', detalle: 'Los dos grupos de amigos en la misma mesa', coste: 180, animo: 6, lio: 0 },
};
/** Lo que puede pasar en la despedida. `secreto` se guarda y puede salir a la luz años después. */
export const LANCES_DESPEDIDA: Lance[] = [
  { id: 'beso', desde: 18, texto: 'En la pista, alguien que no conoces lleva un rato mirándote. Se acerca y te pregunta si de verdad te casas.', opciones: [
    op('Decirle que sí, y muy feliz', ['Has enseñado la foto de {persona} a media discoteca. Tus amigos te lo recordarán siempre.', { felicidad: 4, persona: 4 }]),
    op('Tontear un poco', ['Ha sido un rato de risas y nada más. Aun así, prefieres no contarlo.', { felicidad: 2, secreto: 1 }]),
    op('Dejarte llevar', ['Os habéis besado. Has vuelto al hotel con un nudo en el estómago y un secreto.', { felicidad: -3, secreto: 3 }]),
  ] },
  { id: 'tatuaje', desde: 18, texto: 'A las tres de la mañana hay un estudio de tatuajes abierto. Tus amigos han decidido por ti que es una idea estupenda.', opciones: [
    op('Tatuarte el nombre de tu pareja', ['Ha quedado bien. O eso parecía con aquella luz.', { felicidad: 4, persona: 3 }], { coste: 120, mal: ['Le falta una letra al nombre. Has dicho que es así como te gusta.', { felicidad: -3, persona: -4 }] }),
    op('Que se lo tatúe otra persona', ['Tu mejor amistad lleva ahora un pimiento en el tobillo. No hay más preguntas.', { felicidad: 5 }]),
    op('Llevaros a todos a cenar', ['Has salvado varias pieles esa noche.', { felicidad: 2 }]),
  ] },
  { id: 'anillo', texto: 'Te has quitado el anillo de compromiso para lavarte las manos. Ya no está donde lo dejaste.', opciones: [
    op('Poner el local patas arriba', ['Estaba dentro del vaso de otra persona. Nadie ha querido saber más.', { felicidad: 2 }], { prueba: ['disciplina', 45], mal: ['No ha aparecido. Has comprado otro casi igual y no se lo has dicho a nadie.', { felicidad: -5, dinero: -300, secreto: 2 }] }),
    op('Llamar a tu pareja y contárselo', ['Ha dicho que lo importante sigue en pie. Al día siguiente el anillo estaba en tu bolsillo.', { felicidad: 3, persona: 4 }]),
  ] },
  { id: 'dudas', texto: 'Quien mejor te conoce te lleva aparte. «¿Seguro que quieres esto? Aún estás a tiempo», te dice en voz baja.', opciones: [
    op('Decirle que nunca has tenido algo tan claro', ['Al decirlo en voz alta te has dado cuenta de que era verdad.', { felicidad: 6, persona: 3 }]),
    op('Confesarle que tienes dudas', ['Habéis hablado hasta el amanecer. Las dudas siguen, pero pesan menos.', { felicidad: 1, secreto: 1 }]),
    op('Enfadarte', ['La noche se ha enfriado. Le has pedido perdón a la mañana siguiente.', { felicidad: -4 }]),
  ] },
  { id: 'video', texto: 'Hay un vídeo tuyo encima de una mesa, cantando fatal y diciendo de tu suegra algo que no deberías haber dicho.', opciones: [
    op('Pedir que lo borren', ['Lo han borrado delante de ti. Casi todas las copias.', { secreto: 1 }]),
    op('Enviárselo tú a tu pareja', ['Se ha reído diez minutos seguidos. Tu suegra, de momento, no lo ha visto.', { felicidad: 5, persona: 5 }], { prueba: ['carisma', 40], mal: ['No le ha hecho ninguna gracia, sobre todo lo de su madre.', { felicidad: -4, persona: -7 }] }),
  ] },
  { id: 'apuesta', desde: 18, texto: 'Alguien propone jugarse el dinero de la cena a una sola carta, a doble o nada.', opciones: [
    op('Aceptar', ['Ha salido la carta buena. Has invitado a todo el mundo.', { felicidad: 6, dinero: 250 }], { mal: ['Ha salido la otra. Has pagado la cena de once personas.', { felicidad: -4, dinero: -350, secreto: 1 }] }),
    op('Pagar cada uno lo suyo', ['Aburrido, sí. Y barato.', { felicidad: 1 }]),
  ] },
];

export type Destino = 'playa' | 'isla' | 'ciudad' | 'montana' | 'safari' | 'crucero';
export const DESTINOS: Record<Destino, { nombre: string; en: string; detalle: string; coste: number; /** Lo que puede torcerse. */ riesgo: number; animo: number }> = {
  playa: { nombre: 'Una playa cercana', en: 'en una playa cercana', detalle: 'Sol, siesta y arena en todas partes', coste: 900, riesgo: 0.08, animo: 7 },
  montana: { nombre: 'Una cabaña en la montaña', en: 'en una cabaña en la montaña', detalle: 'Chimenea y nada de cobertura', coste: 750, riesgo: 0.12, animo: 7 },
  ciudad: { nombre: 'Una gran ciudad', en: 'en una gran ciudad', detalle: 'Museos, luces y pies destrozados', coste: 1500, riesgo: 0.12, animo: 8 },
  crucero: { nombre: 'Un crucero', en: 'en un crucero', detalle: 'Un puerto cada día y bufé sin fin', coste: 2400, riesgo: 0.18, animo: 9 },
  isla: { nombre: 'Una isla en el otro extremo del mundo', en: 'en una isla al otro lado del mundo', detalle: 'Veinte horas de vuelo y agua transparente', coste: 4200, riesgo: 0.18, animo: 11 },
  safari: { nombre: 'Un safari', en: 'de safari', detalle: 'Madrugones, polvo y leones a lo lejos', coste: 4800, riesgo: 0.24, animo: 11 },
};
export type NivelLuna = 'justo' | 'normal' | 'lujo';
export const NIVELES_LUNA: Record<NivelLuna, { nombre: string; detalle: string; factor: number; suma: number }> = {
  justo: { nombre: 'Lo más barato posible', detalle: 'Con sorpresas', factor: 0.55, suma: -0.12 }, normal: { nombre: 'Un viaje normal', detalle: 'Bien, sin locuras', factor: 1, suma: 0.04 }, lujo: { nombre: 'A lo grande', detalle: 'Solo se hace una vez, en teoría', factor: 2.3, suma: 0.16 },
};
export type Sale = 'genial' | 'bien' | 'regular' | 'desastre';
export const COMO_SALE: Record<Sale, { felicidad: number; persona: number; textos: string[] }> = {
  genial: { felicidad: 14, persona: 12, textos: ['Ha sido el mejor viaje de vuestra vida. Seguís usando bromas que nadie más entiende.', 'Un día os quedasteis sin hablar mirando el horizonte, y era justo lo que hacía falta.'] },
  bien: { felicidad: 8, persona: 6, textos: ['Habéis vuelto con mil fotos, la piel de otro color y ganas de repetir.', 'Nada ha salido como en el plan, y casi todo ha salido mejor.'] },
  regular: { felicidad: 1, persona: -2, textos: ['Ha llovido cinco días de siete y habéis descubierto que a la hora de viajar no os parecéis en nada.', 'La maleta llegó el último día. Las discusiones, el primero.'] },
  desastre: { felicidad: -9, persona: -11, textos: ['Intoxicación, reserva perdida y una bronca en recepción que oyó el hotel entero. Habéis vuelto dos días antes, en asientos separados.', 'Os habéis dicho cosas que no se dicen en una luna de miel. En el avión de vuelta nadie ha abierto la boca.'] },
};
/** Un momento del viaje que cambia cómo acaba: los puntos van a favor o en contra. */
export const LANCES_LUNA: Lance[] = [
  { id: 'maletas', texto: 'Las maletas no han llegado. {persona} se ha sentado en el suelo del aeropuerto y no quiere hablar.', opciones: [
    op('Ir de compras y reírse de ello', ['Habéis pasado la semana con camisetas de recuerdo. Son vuestras fotos favoritas.', { puntos: 20 }], { coste: 160 }),
    op('Pelearte con la compañía', ['Has conseguido una indemnización y la envidia de la cola.', { puntos: 5, dinero: 250 }], { prueba: ['carisma', 50], mal: ['Tres horas de mostrador. El primer día, perdido.', { puntos: -14 }] }),
    op('Decirle que no es para tanto', ['Para {persona} sí lo era.', { puntos: -16 }]),
  ] },
  { id: 'enfermo', texto: '{persona} se ha puesto fatal después de la cena, justo la víspera de la excursión que ya está pagada.', opciones: [
    op('Quedarte a su lado', ['Habéis visto cuatro películas malísimas desde la cama. No lo cambiarías.', { puntos: 18, persona: 4 }]),
    op('Ir tú a la excursión', ['Era preciosa. A la vuelta, el silencio también era notable.', { puntos: -22, felicidad: 2 }]),
  ] },
  { id: 'movil', texto: 'Tu trabajo te escribe. Dicen que es urgente y que serán «solo diez minutos».', opciones: [
    op('Apagar el teléfono', ['Resultó que el mundo seguía girando sin ti.', { puntos: 15 }]),
    op('Contestar', ['Han sido tres horas. {persona} ha cenado sin ti en la terraza.', { puntos: -20 }]),
  ] },
  { id: 'aventura', texto: 'Os ofrecen lanzaros desde un puente atados a una cuerda. {persona} dice que sí antes de que acaben la frase.', opciones: [
    op('Saltar de la mano', ['Habéis gritado tan fuerte que os ha oído el pueblo de al lado.', { puntos: 18, felicidad: 3 }], { prueba: ['fisico', 35], mal: ['Has mirado abajo y te has quedado en la plataforma. Todavía os reís.', { puntos: 4 }] }),
    op('Hacer tú las fotos', ['Son buenísimas. En ninguna sales tú.', { puntos: 2 }]),
  ] },
  { id: 'cuenta', texto: 'El restaurante no tenía precios en la carta. La cuenta acaba de llegar y {persona} te mira esperando tu reacción.', opciones: [
    op('Pagar y brindar', ['Una noche es una noche. Aún habláis de aquel postre.', { puntos: 14 }], { coste: 380 }),
    op('Protestar la cuenta', ['Se habían equivocado de mesa. Os han invitado al postre.', { puntos: 10 }], { prueba: ['carisma', 45], mal: ['Todo el comedor se ha girado. {persona} quería desaparecer.', { puntos: -15 }] }),
  ] },
];

export type Bienvenida = 'ceremonia' | 'fiesta' | 'intima' | 'nada';
export const BIENVENIDAS: Record<Bienvenida, { nombre: string; detalle: string; coste: number; animo: number; familia: number }> = {
  ceremonia: { nombre: 'Un bautizo con toda la familia', detalle: 'O la ceremonia de vuestra tradición, y comida después', coste: 1100, animo: 7, familia: 5 },
  fiesta: { nombre: 'Una fiesta de bienvenida en casa', detalle: 'Globos, tortilla y cola para cogerlo en brazos', coste: 280, animo: 6, familia: 4 },
  intima: { nombre: 'Algo pequeño, con los más cercanos', detalle: 'Cuatro personas y una foto bonita', coste: 60, animo: 4, familia: 2 },
  nada: { nombre: 'No celebrar nada', detalle: 'Dormir también es celebrar', coste: 0, animo: 0, familia: -1 },
};
/** Lo que hace quien apadrina, según la edad del ahijado. Los textos los protagoniza `{persona}`; `{hijo}` es el ahijado. */
export const GESTOS_PADRINO: { edad: [number, number]; texto: string; dinero?: number; hijo: number; persona: number }[] = [
  { edad: [1, 6], texto: '{persona} se ha quedado un fin de semana con {hijo} para que durmierais. Habéis dormido.', hijo: 4, persona: 4 },
  { edad: [3, 10], texto: '{persona} le ha regalado a {hijo} una batería de verdad. Todavía no le habláis.', hijo: 6, persona: -1 },
  { edad: [5, 12], texto: '{persona} ha enseñado a {hijo} a montar en bici. Ha vuelto con dos rodillas menos.', hijo: 5, persona: 3 },
  { edad: [8, 15], texto: '{persona} ha llevado a {hijo} a su primer concierto. No ha parado de hablar en una semana.', hijo: 5, persona: 3 },
  { edad: [12, 18], texto: '{hijo} no quería contaros qué le pasaba. A {persona}, sí.', hijo: 7, persona: 4 },
  { edad: [16, 24], texto: '{persona} ha estado ayudando a {hijo} a decidir qué hacer con su vida.', hijo: 5, persona: 3 },
  { edad: [18, 30], texto: '{persona} le ha dado a {hijo} un sobre «para empezar». Dentro había más de lo que esperabais.', hijo: 5, persona: 5 },
  { edad: [20, 45], texto: '{persona} sigue llamando a {hijo} por su cumpleaños antes que nadie. Antes, incluso, que tú.', hijo: 3, persona: 2 },
];
