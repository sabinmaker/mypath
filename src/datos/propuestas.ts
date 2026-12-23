import type { Atributo } from './caracter';

type Tipo = 'plan' | 'dinero' | 'alojamiento' | 'trabajo' | 'cuidar' | 'negocio' | 'invitacion' | 'reencuentro' | 'viaje' | 'presentar' | 'prestarte' | 'mayor' | 'hijo' | 'ex';
interface Ficha {
  peso: number;
  /** Años que pasan como poco hasta que alguien vuelve a pedirte lo mismo. */
  cada: number;
  texto: string[];
  /** La opción «no» siempre es negarse. */
  opciones: [id: string, texto: string][];
  /** Cercanía que se pierde al decir que no. */
  rechazo: number;
  alNegarse: string[];
}
export const ATRIBUTO_CONFIANZA: Atributo = 'disciplina';

export const PROPUESTAS: Record<Tipo, Ficha> = {
  dinero: { peso: 3, cada: 4, texto: ['{quien} te ha pedido {importe}. {motivo}'], opciones: [['todo', 'Dejarle {importe}'], ['mitad', 'Dejarle la mitad'], ['no', 'Decirle que no puedes']], rechazo: -7, alNegarse: ['Le has dicho a {persona} que ahora no puedes. Lo ha entendido, o eso ha dicho.', 'No le has dejado dinero a {persona}. La despedida ha sido un poco fría.'] },
  alojamiento: { peso: 3, cada: 6, texto: ['{quien} te pregunta si puede quedarse en tu casa una temporada. {motivo}'], opciones: [['si', 'Hacerle sitio'], ['no', 'Decirle que en tu casa no']], rechazo: -8, alNegarse: ['Le has dicho a {persona} que en casa no hay sitio. Ha acabado en un sofá más lejano.'] },
  trabajo: { peso: 2.4, cada: 4, texto: ['{quien} trabaja en {empresa} y buscan a alguien. Ha pensado en ti.'], opciones: [['si', 'Decirle que te interesa'], ['no', 'Agradecérselo y pasar']], rechazo: 0, alNegarse: ['Le has dicho a {persona} que estás bien como estás. Tenía que preguntar.'] },
  cuidar: { peso: 2, cada: 2, texto: ['{quien} necesita que alguien se quede con los niños unos días.'], opciones: [['si', 'Quedarte con ellos'], ['no', 'Decirle que esta vez no']], rechazo: -4, alNegarse: ['No has podido quedarte con los niños de {persona}. Se ha apañado.'] },
  negocio: { peso: 1.6, cada: 6, texto: ['{quien} quiere abrir su propio negocio y te propone poner {importe}. Si sale bien, ganáis los dos.'], opciones: [['si', 'Poner {importe}'], ['no', 'Desearle suerte']], rechazo: -3, alNegarse: ['No has entrado en el negocio de {persona}. Ha doblado los planos y los ha guardado.'] },
  invitacion: { peso: 2.2, cada: 2, texto: ['{quien} te ha invitado. {motivo}'], opciones: [['si', 'Ir'], ['no', 'Poner una excusa']], rechazo: -4, alNegarse: ['Le has puesto una excusa a {persona}. Se ha notado un poco.'] },
  viaje: { peso: 2, cada: 3, texto: ['{quien} está organizando unas vacaciones y quiere que vayas. Tocáis a {importe}.', '{quien} te propone un viaje, sin mucho plan: {importe} y una maleta pequeña.'], opciones: [['si', 'Apuntarte'], ['no', 'Decirle que no puedes']], rechazo: -3, alNegarse: ['No te has apuntado al viaje de {persona}. Las fotos eran muy buenas.'] },
  // Los planes tienen sus propias fichas más abajo: aquí solo consta que existen.
  plan: { peso: 0, cada: 0, texto: ['{quien} te propone un plan.'], opciones: [['si', 'Apuntarte'], ['no', 'Decirle que no']], rechazo: 0, alNegarse: ['Le has dicho a {persona} que esta vez no.'] },
  presentar: { peso: 1.6, cada: 3, texto: ['{quien} dice que tienes que conocer a alguien. Que os vais a caer muy bien.'], opciones: [['si', 'Dejar que os presente'], ['no', 'Agradecérselo y pasar']], rechazo: -1, alNegarse: ['Le has dicho a {persona} que ahora no te apetece conocer a nadie.'] },
  prestarte: { peso: 3, cada: 4, texto: ['{quien} sabe que vas [justo|justa] de dinero. Te ofrece {importe}, sin prisa por que se los devuelvas.'], opciones: [['si', 'Aceptar {importe}'], ['no', 'Agradecérselo y apañarte']], rechazo: 0, alNegarse: ['Le has dicho a {persona} que ya saldrás adelante. Ha insistido dos veces.'] },
  mayor: { peso: 3, cada: 4, texto: ['{quien} ya no se maneja bien a solas. Te pregunta, sin querer molestar, si puedes echarle una mano.'], opciones: [['cuidar', 'Ir tú a ayudarle'], ['pagar', 'Pagar a alguien: {importe}'], ['no', 'Decirle que no puedes']], rechazo: -11, alNegarse: ['Le has dicho a {persona} que ahora no puedes. «No te preocupes», ha dicho, y ha sido peor.'] },
  hijo: { peso: 3, cada: 3, texto: ['{quien} no está bien. {motivo} Te ha llamado a ti.'], opciones: [['hablar', 'Escucharle el tiempo que haga falta'], ['dinero', 'Ayudarle con {importe}'], ['no', 'Decirle que tiene que resolverlo sin ayuda']], rechazo: -10, alNegarse: ['Le has dicho a {persona} que tiene que aprender a resolver sus cosas. Ha colgado antes que tú.'] },
  ex: { peso: 1.8, cada: 4, texto: ['{quien} te ha escrito: «He pensado en ti. ¿Cómo te va la vida?».', '{quien} te pide quedar. Dice que hay cosas que nunca os dijisteis.'], opciones: [['quedar', 'Quedar a tomar algo'], ['escribir', 'Contestar con amabilidad'], ['no', 'No contestar']], rechazo: -4, alNegarse: ['No has contestado a {persona}. El mensaje sigue ahí, en azul.'] },
  reencuentro: { peso: 2.4, cada: 4, texto: ['{quien} te ha escrito. Hace {anios} años que no sabíais nada el uno del otro.', 'Te has cruzado con {quien}. Han pasado {anios} años y os habéis reconocido a la primera.'], opciones: [['quedar', 'Quedar para poneros al día'], ['escribir', 'Seguir hablando por mensajes'], ['no', 'Dejarlo en un saludo']], rechazo: 0, alNegarse: ['Has saludado a {persona} y cada cual ha seguido su camino.'] },
};

/** Planes que proponen los demás. Quién los propone depende de lo que sea para ti. */
export interface Invitacion {
  id: string; de: 'amigo' | 'pareja' | 'familia' | 'companero';
  edad: [number, number];
  peso: number;
  texto: string;
  si: string;
  /** Euros de España; en los viajes lo pone el destino. */
  coste: number; energia: number; animo: number; cercania: number; salud?: number;
  base: number;
  bien: string[]; mal: string[]; no: string[];
  /** Es un viaje de verdad: dentro del país o a uno cercano. */
  viaje?: 'mismo' | 'cerca';
  aprende?: 'deporte' | 'baile' | 'musica';
  gente?: number;
}
export const INVITACIONES: Invitacion[] = [
  { id: 'salir', de: 'amigo', edad: [16, 70], peso: 3, texto: '{quien} te escribe: «¿Salimos esta noche? No acepto un no».', si: 'Salir', coste: 55, energia: 8, animo: 4, cercania: 8, base: 0.84, bien: ['Has salido con {persona} «solo un rato». Habéis desayunado juntos.', 'La noche con {persona} ha empezado tranquila. Lo demás es secreto.'], mal: ['{persona} ha estado toda la noche pendiente de otra persona y tú, de la hora.'], no: ['Le has dicho a {persona} que hoy sofá y manta. Te ha mandado fotos toda la noche.'], gente: 0.15 },
  { id: 'cine', de: 'companero', edad: [10, 75], peso: 2.4, texto: '{quien} tiene dos entradas para el cine y ha pensado en ti.', si: 'Ir al cine', coste: 8, energia: 4, animo: 3, cercania: 9, base: 0.86, bien: ['Has ido al cine con {persona}. Resulta que os reís de las mismas cosas.', 'La película era mala, y criticarla con {persona} ha sido lo mejor de la semana.'], mal: ['{persona} ha contado toda la película en voz alta. Ya la había visto.'], no: ['Le has dicho a {persona} que ya habías visto la película. No la habías visto.'] },
  { id: 'fiesta', de: 'companero', edad: [14, 60], peso: 2, texto: '{quien} da una fiesta en casa y te ha puesto en la lista.', si: 'Ir a la fiesta', coste: 18, energia: 8, animo: 4, cercania: 8, base: 0.8, bien: ['En la fiesta de {persona} has acabado en la cocina, que es donde pasan las cosas.', 'La fiesta de {persona} ha terminado con todo el mundo cantando fatal.'], mal: ['No conocías a nadie en la fiesta de {persona}. Has hablado mucho con el perro.'], no: ['No has ido a la fiesta de {persona}. El lunes, todos se reían de algo que tú no entendías.'], gente: 0.35 },
  { id: 'deporte', de: 'amigo', edad: [8, 68], peso: 2, texto: '{quien} necesita a alguien más para completar el equipo este domingo.', si: 'Apuntarte', coste: 6, energia: 9, animo: 3.5, cercania: 7, salud: 0.8, base: 0.8, bien: ['Has jugado con {persona} y habéis perdido de paliza. Repetís el domingo que viene.', 'Has marcado el tanto de la victoria. {persona} lo cuenta como si hubiera sido suyo.'], mal: ['Has durado veinte minutos. {persona} te ha traído hielo y ningún reproche.'], no: ['Le has dicho a {persona} que no puedes. Han jugado con uno menos.'], aprende: 'deporte' },
  { id: 'comida', de: 'familia', edad: [8, 110], peso: 3, texto: '{quien} organiza una comida con toda la familia y cuenta contigo.', si: 'Ir a comer', coste: 15, energia: 4, animo: 3, cercania: 8, base: 0.8, bien: ['Has comido en casa de {persona}. Te has llevado tres recipientes con sobras.', 'En la comida de {persona} ha salido la foto de siempre. Nadie se cansa de ella.'], mal: ['En la comida de {persona} se ha hablado de política antes de los postres. No ha habido postres.'], no: ['No has ido a la comida de {persona}. Te han guardado un plato, y eso ha sido casi peor.'] },
  { id: 'escapada', de: 'pareja', edad: [18, 90], peso: 3, texto: '{quien} te propone una escapada: {destino}, los dos, sin mirar el reloj. Os sale a {importe} por cabeza.', si: 'Hacer la maleta', coste: 0, energia: 8, animo: 0, cercania: 0, base: 1, bien: [], mal: [], no: ['Le has dicho a {persona} que ahora no es buen momento. Ha guardado la maleta sin hacer ruido.'], viaje: 'mismo' },
  { id: 'cena', de: 'pareja', edad: [16, 100], peso: 2, texto: '{quien} ha reservado mesa y no te ha dicho dónde.', si: 'Dejarte llevar', coste: 0, energia: 4, animo: 5, cercania: 7, base: 0.9, bien: ['{persona} te ha llevado a cenar al sitio de vuestra primera cita. Se acordaba hasta de la mesa.', 'La cena sorpresa de {persona} era en la azotea, con velas y mucho viento.'], mal: ['La reserva de {persona} era para otro día. Habéis cenado un bocadillo en un banco.'], no: ['Has cancelado la cena sorpresa de {persona}. La sorpresa ha sido otra.'] },
  { id: 'vacaciones', de: 'familia', edad: [18, 85], peso: 2, texto: '{quien} quiere juntar a la familia unos días en {destino}. Tu parte serían {importe}.', si: 'Apuntarte', coste: 0, energia: 10, animo: 0, cercania: 0, base: 1, bien: [], mal: [], no: ['No has ido a las vacaciones familiares. {persona} ha mandado un vídeo de cada atardecer.'], viaje: 'cerca' },
  { id: 'viaje', de: 'amigo', edad: [18, 75], peso: 2, texto: '{quien} está organizando un viaje a {destino} y quiere que vayas. Tocáis a {importe}.', si: 'Apuntarte', coste: 0, energia: 10, animo: 0, cercania: 0, base: 1, bien: [], mal: [], no: ['No te has apuntado al viaje de {persona}. Las fotos eran muy buenas.'], viaje: 'cerca' },
  { id: 'baile', de: 'amigo', edad: [16, 90], peso: 1, texto: '{quien} se ha apuntado a clases de baile y le falta pareja.', si: 'Probar', coste: 20, energia: 6, animo: 3.5, cercania: 7, base: 0.82, bien: ['Has bailado con {persona}. Tenéis dos pies izquierdos cada uno y mucha moral.', 'Resulta que bailas mejor de lo que creías. {persona} también lo cree.'], mal: ['Has pisado a {persona} catorce veces. Las ha contado.'], no: ['Le has dicho a {persona} que lo tuyo no es bailar.'], aprende: 'baile' },
  { id: 'musica', de: 'companero', edad: [14, 70], peso: 1.2, texto: '{quien} toca este viernes en un local y quiere caras conocidas en primera fila.', si: 'Ir a verle', coste: 14, energia: 5, animo: 3.5, cercania: 9, base: 0.8, bien: ['Has aplaudido a {persona} como si lo hiciera bien. Y lo hacía bien.', 'Has ido a ver tocar a {persona}. Te ha dedicado una canción y ha dicho mal tu nombre.'], mal: ['En el concierto de {persona} erais cuatro, contando al del sonido.'], no: ['No has ido al concierto de {persona}. Te ha dicho que hubo mucha gente. No hubo mucha gente.'], aprende: 'musica' },
];
