/** El trabajo de bailarín o bailarina exótica: lo que se hace en la sala y lo que pasa en ella. Nunca se describe lo que ocurre en escena. */
import type { Atributo } from './caracter';

export type Estilo = 'elegante' | 'divertido' | 'teatral' | 'acrobatico';
export const ESTILOS: Record<Estilo, { nombre: string; detalle: string; de: Atributo }> = {
  elegante: { nombre: 'Elegante', detalle: 'Música lenta y buena luz. Cuenta tu carisma', de: 'carisma' },
  divertido: { nombre: 'Divertido', detalle: 'La sala se ríe contigo. Cuenta tu don de gentes', de: 'carisma' },
  teatral: { nombre: 'Teatral', detalle: 'Con historia y vestuario. Cuenta tu creatividad', de: 'creatividad' },
  acrobatico: { nombre: 'Acrobático', detalle: 'Barra y mucha fuerza. Cuenta tu físico', de: 'fisico' },
};
export const NOMBRES_ARTISTICOS = ['Luna Zafiro', 'Medianoche', 'Terciopelo', 'Cometa', 'Ámbar', 'Tormenta', 'Eclipse', 'Seda Negra', 'Aurora Boreal', 'Carbón y Miel'];

export type AccionEspectaculo = 'numero' | 'grande' | 'despedida' | 'publico' | 'companeros' | 'normas' | 'contar';
/** Las que son hablar con gente no cansan. */
export const ACCIONES_ESPECTACULO: Record<Exclude<AccionEspectaculo, 'numero' | 'contar'>, { nombre: string; detalle: string; energia: number; porAnio: number }> = {
  grande: { nombre: 'Bailar en una noche grande', detalle: 'Cuanto más público tengas, más propinas', energia: 10, porAnio: 2 },
  despedida: { nombre: 'Actuar en una despedida', detalle: 'Pagan bien, y nunca se sabe', energia: 8, porAnio: 2 },
  publico: { nombre: 'Saludar entre números', detalle: 'Se gana público y a veces una amistad', energia: 0, porAnio: 2 },
  companeros: { nombre: 'Ayudar a quien acaba de llegar', detalle: 'Mejora el trato con tu equipo', energia: 0, porAnio: 1 },
  normas: { nombre: 'Dejar claras tus normas', detalle: 'Qué haces, qué no, y que nadie te toque', energia: 0, porAnio: 1 },
};

type Resultado = [texto: string, efecto: { dinero?: number; publico?: number; felicidad?: number; rinde?: number; salud?: number; equipo?: number; jefe?: number; estres?: number }];
/** `falla`: qué pasa si no sale bien, y con qué probabilidad sale. */
export interface Lance { id: string; texto: string; /** Con tus normas claras pasa mucho menos. */ normas?: true; opciones: { id: string; texto: string; detalle?: string; bien: Resultado; falla?: [sale: number, ...Resultado] }[] }
export const LANCES: Lance[] = [
  { id: 'insistente', normas: true, texto: 'Un cliente lleva toda la noche insistiendo en acompañarte a casa. Le has dicho que no dos veces.', opciones: [
    { id: 'seguridad', texto: 'Avisar a seguridad', bien: ['Seguridad le ha acompañado a la calle. No ha vuelto a entrar.', { felicidad: 1, rinde: 1 }] },
    { id: 'claro', texto: 'Decírselo una tercera vez, muy alto', bien: ['Lo ha oído toda la sala. Se ha ido, y te han aplaudido.', { felicidad: 3, publico: 3 }], falla: [0.7, 'Se ha hecho la víctima ante el encargado. Has tenido que explicarlo todo.', { felicidad: -4, jefe: -4, estres: 4 }] },
    { id: 'taxi', texto: 'Irte por la puerta de atrás en taxi', bien: ['Has llegado a casa sin problema. No es justo tener que irse por detrás.', { felicidad: -3, estres: 3 }] },
  ] },
  { id: 'regalo', texto: 'Alguien que viene cada semana te ha dejado un sobre con mucho dinero. No pide nada, dice.', opciones: [
    { id: 'repartir', texto: 'Repartirlo con el equipo', bien: ['Lo has repartido entre todos. Esa noche ha habido churros.', { dinero: 0.015, equipo: 8, felicidad: 4 }] },
    { id: 'quedar', texto: 'Darle las gracias y quedártelo', bien: ['Era verdad: no pedía nada. Le gusta el espectáculo.', { dinero: 0.05, felicidad: 3 }], falla: [0.65, 'A la semana ya pedía una cena. Se lo has devuelto.', { felicidad: -4, estres: 4 }] },
    { id: 'devolver', texto: 'Devolvérselo', bien: ['Se lo has devuelto con una sonrisa. Sigue viniendo, y ahora aplaude más.', { publico: 2, felicidad: 1 }] },
  ] },
  { id: 'video', texto: 'Alguien ha grabado tu número a escondidas y lo ha subido a internet.', opciones: [
    { id: 'retirar', texto: 'Pedir que lo retiren y denunciarlo', bien: ['Lo han retirado en dos días. En la sala ahora se guardan los móviles en la entrada.', { felicidad: 1, equipo: 5 }], falla: [0.75, 'Lo han retirado de un sitio y ha salido en otros tres.', { felicidad: -6, estres: 5 }] },
    { id: 'aprovechar', texto: 'Subir tú uno mejor', bien: ['El tuyo lo ha visto muchísima más gente, y con tu nombre artístico bien puesto.', { publico: 9, felicidad: 3 }] },
    { id: 'nada', texto: 'No hacer nada', bien: ['A la semana nadie se acordaba. Tú sí.', { felicidad: -4 }] },
  ] },
  { id: 'gira', texto: 'Una sala de otra ciudad quiere tu número durante un mes. Pagan el viaje y la habitación.', opciones: [
    { id: 'ir', texto: 'Aceptar', bien: ['Un mes fuera y un cartel con tu nombre en la fachada. Has vuelto con la maleta más llena.', { dinero: 0.09, publico: 7, felicidad: 4 }], falla: [0.8, 'La sala era la mitad de grande y la calefacción, imaginaria. Al menos han pagado.', { dinero: 0.05, felicidad: -2, salud: -1 }] },
    { id: 'mas', texto: 'Pedir el doble', bien: ['Han dicho que sí sin pensarlo. Tenías que haber pedido el triple.', { dinero: 0.15, publico: 6, felicidad: 6 }], falla: [0.35, 'Se lo han ofrecido a otra persona.', { felicidad: -2 }] },
    { id: 'no', texto: 'Quedarte en tu sala', bien: ['Tu sala te lo ha agradecido con las mejores noches del mes.', { jefe: 5, rinde: 3 }] },
  ] },
  { id: 'camerino', texto: 'Cinco minutos antes de salir, alguien de tu equipo está llorando en el camerino. Le toca a continuación.', opciones: [
    { id: 'quedarte', texto: 'Quedarte y que espere el público', bien: ['Habéis salido diez minutos tarde y riéndoos. Nadie se ha quejado.', { equipo: 11, felicidad: 3 }] },
    { id: 'cubrir', texto: 'Salir tú en su lugar', bien: ['Has hecho dos números seguidos. No te sientes las piernas, y te han dado un abrazo de los largos.', { equipo: 9, publico: 3, salud: -1 }], falla: [0.7, 'No te sabías la música. Has improvisado, y se ha notado.', { equipo: 6, publico: -2 }] },
    { id: 'avisar', texto: 'Avisar al encargado', bien: ['El encargado ha cambiado el orden. Correcto, y un poco frío.', { equipo: -2, jefe: 2 }] },
  ] },
  { id: 'encargado', normas: true, texto: 'El encargado quiere que os quedéis dos horas más cada noche, con la misma paga.', opciones: [
    { id: 'juntos', texto: 'Negaros todos a la vez', bien: ['No había espectáculo sin vosotros. Lo ha entendido enseguida.', { equipo: 9, felicidad: 4, jefe: -4 }], falla: [0.7, 'A la hora de la verdad os habéis quedado tres.', { equipo: 2, jefe: -9, felicidad: -4 }] },
    { id: 'cobrar', texto: 'Decirle que sí, si las paga', bien: ['Ha refunfuñado y las ha pagado.', { dinero: 0.05, estres: 4 }], falla: [0.5, 'Ha dicho que se lo pensará. Se lo sigue pensando.', { jefe: -3 }] },
    { id: 'aceptar', texto: 'Aceptarlo', bien: ['Sales a las seis de la mañana. El encargado está encantado; tus pies, no.', { jefe: 8, rinde: 4, felicidad: -6, estres: 8 }] },
  ] },
  { id: 'conocida', texto: 'En la segunda fila hay una persona que daba clase en tu antiguo colegio. Te ha reconocido.', opciones: [
    { id: 'saludar', texto: 'Saludarle al acabar', bien: ['Te ha dicho que siempre supo que acabarías en un escenario. Habéis hablado una hora.', { felicidad: 5 }] },
    { id: 'normal', texto: 'Hacer tu número como siempre', bien: ['Ha sido de tus mejores noches. Al salir te ha dejado una nota: «Sobresaliente».', { publico: 3, felicidad: 3 }] },
    { id: 'cambiar', texto: 'Pedir que alguien salga por ti', bien: ['Te has quedado en el camerino oyendo aplausos que eran para otra persona.', { felicidad: -4, rinde: -2 }] },
  ] },
  { id: 'rodilla', texto: 'La rodilla te avisa a mitad de semana. El sábado hay lleno.', opciones: [
    { id: 'parar', texto: 'Parar dos semanas', bien: ['Dos semanas de hielo y sofá. Has vuelto como si nada.', { salud: 2, publico: -2 }] },
    { id: 'sentado', texto: 'Montar un número sin barra ni saltos', bien: ['El número con una silla y un sombrero ha gustado más que el de siempre.', { publico: 6, felicidad: 4 }], falla: [0.65, 'La silla cojeaba. Tú también.', { publico: -2, salud: -1 }] },
    { id: 'seguir', texto: 'Bailar igual', bien: ['Ha aguantado. Has tenido suerte, y lo sabes.', { dinero: 0.02, publico: 3 }], falla: [0.45, 'La rodilla ha dicho basta en el segundo tema. Un mes de reposo.', { salud: -6, felicidad: -6, publico: -5 }] },
  ] },
];
