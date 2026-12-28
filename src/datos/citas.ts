import type { Atributo } from './caracter';

/** Lo que se busca en la aplicación y cómo es la foto. */
export const BUSCA = { serio: 'Algo serio', ver: 'Lo que surja', amistad: 'Conocer gente' } as const;
export type Busca = keyof typeof BUSCA;
export const FOTOS = { natural: 'Una foto tal como eres', favorecida: 'Tu mejor foto, con retoque' } as const;
export type FotoPerfil = keyof typeof FOTOS;

export interface SitioCita { id: string; nombre: string; detalle: string; coste: number; /** A quién le encanta y a quién no. */ gusta: string[]; aburre: string[]; texto: string }
export const SITIOS_CITA: SitioCita[] = [
  { id: 'paseo', nombre: 'Un paseo largo', detalle: 'Sin prisa y sin gastar', coste: 0, gusta: ['tranquilo', 'introvertido', 'curioso', 'melancolico'], aburre: ['impulsivo', 'ambicioso'], texto: 'Habéis paseado por {ciudad} sin mirar el mapa' },
  { id: 'cafe', nombre: 'Un café por la tarde', detalle: 'Lo de siempre, que por algo es', coste: 9, gusta: ['timido', 'prudente', 'responsable', 'paciente'], aburre: ['valiente'], texto: 'Os habéis sentado en una cafetería con sillas que no hacían juego' },
  { id: 'cena', nombre: 'Cenar en un sitio bonito', detalle: 'Mantel, velas y una carta sin precios', coste: 65, gusta: ['ambicioso', 'alegre', 'optimista'], aburre: ['timido', 'desordenado'], texto: 'Habéis cenado en un sitio con velas' },
  { id: 'museo', nombre: 'Un museo', detalle: 'Para mirar cuadros y mirarse de reojo', coste: 18, gusta: ['creativo', 'curioso', 'introvertido'], aburre: ['impulsivo', 'perezoso'], texto: 'Habéis ido a un museo y os habéis parado mucho en el cuadro más raro' },
  { id: 'juegos', nombre: 'Bolos y recreativos', detalle: 'Quien pierda invita', coste: 28, gusta: ['competitivo', 'extrovertido', 'alegre', 'sociable'], aburre: ['melancolico', 'introvertido'], texto: 'Habéis ido a los bolos y habéis hecho trampas los dos' },
  { id: 'escalada', nombre: 'Algo con adrenalina', detalle: 'Escalada, o lo que haya con arnés', coste: 40, gusta: ['valiente', 'impulsivo', 'competitivo'], aburre: ['prudente', 'perezoso', 'timido'], texto: 'Habéis ido a escalar y habéis bajado temblando de risa' },
];

export interface MomentoCita { id: string; texto: string; opciones: { id: string; texto: string; mira: Atributo; gusta: string[]; molesta: string[]; bien: string; mal: string }[] }
/** Lo que pasa a mitad de una cita. `mira` es lo tuyo que cuenta; `gusta` y `molesta`, cómo es la otra persona. */
export const MOMENTOS_CITA: MomentoCita[] = [
  { id: 'silencio', texto: 'Se hace un silencio de los largos.', opciones: [
    { id: 'preguntar', texto: 'Preguntarle algo que quieras saber de verdad', mira: 'carisma', gusta: ['curioso', 'timido', 'introvertido'], molesta: ['desconfiado'], bien: 'Le has preguntado por lo que más le gustaba de pequeñ<o|a> y ha estado hablando veinte minutos.', mal: 'Ha contestado con una palabra. Era una buena pregunta, pero no el día.' },
    { id: 'broma', texto: 'Soltar una broma', mira: 'humor', gusta: ['alegre', 'extrovertido', 'optimista'], molesta: ['melancolico'], bien: 'Se ha reído con la boca llena y ha tenido que taparse con la servilleta.', mal: 'La broma necesitaba explicación. Se la has dado. Ha sido peor.' },
    { id: 'callar', texto: 'Disfrutar del silencio', mira: 'disciplina', gusta: ['tranquilo', 'introvertido', 'paciente'], molesta: ['extrovertido', 'impulsivo'], bien: 'Nadie ha dicho nada durante un rato, y ha estado bien.', mal: 'Ha mirado el móvil. Dos veces.' },
  ] },
  { id: 'cuenta', texto: 'Llega la cuenta y los dos la miráis a la vez.', opciones: [
    { id: 'mitad', texto: 'Proponer pagar a medias', mira: 'disciplina', gusta: ['responsable', 'prudente', 'trabajador'], molesta: ['egoista'], bien: 'A medias, hasta el último céntimo. Ha dicho que así da gusto.', mal: 'Ha dicho «ah, vale» con un tono que todavía estás descifrando.' },
    { id: 'invitar', texto: 'Invitar tú', mira: 'carisma', gusta: ['egoista', 'ambicioso', 'perezoso'], molesta: ['responsable'], bien: 'Has invitado sin darle importancia. Ha dicho que la próxima le toca: ha dicho «la próxima».', mal: 'No quería que le invitaran y habéis discutido cinco minutos delante del camarero.' },
    { id: 'azar', texto: 'Jugárosla a cara o cruz', mira: 'creatividad', gusta: ['competitivo', 'valiente', 'alegre', 'impulsivo'], molesta: ['prudente', 'desconfiado'], bien: 'La moneda se ha caído debajo de la mesa y habéis acabado los dos en el suelo, riéndoos.', mal: 'Ha perdido y no le ha hecho ninguna gracia.' },
  ] },
  { id: 'ex', texto: 'Te pregunta por tus relaciones anteriores.', opciones: [
    { id: 'verdad', texto: 'Contarlo con sinceridad', mira: 'carisma', gusta: ['leal', 'responsable', 'desconfiado'], molesta: ['impulsivo'], bien: 'Lo has contado sin adornos y te ha contado lo suyo. Os habéis entendido bastante bien.', mal: 'Has hablado cuarenta minutos seguidos. De otra persona.' },
    { id: 'corto', texto: 'Contestar en una frase y seguir', mira: 'inteligencia', gusta: ['tranquilo', 'optimista', 'introvertido'], molesta: ['curioso', 'desconfiado'], bien: '«Aprendí mucho», has dicho. Le ha valido, y habéis pasado al postre.', mal: 'Ha notado que esquivabas el tema y ha vuelto a preguntarlo dos veces.' },
    { id: 'devolver', texto: 'Decir que prefieres hablar de hoy', mira: 'carisma', gusta: ['alegre', 'valiente', 'optimista'], molesta: ['melancolico', 'rencoroso'], bien: 'Ha sonreído y ha dicho que buena respuesta.', mal: 'Le ha sonado a frase de película mala.' },
  ] },
  { id: 'sorpresa', texto: 'Empieza a llover a cántaros.', opciones: [
    { id: 'correr', texto: 'Echar a correr bajo la lluvia', mira: 'fisico', gusta: ['valiente', 'impulsivo', 'alegre'], molesta: ['prudente', 'perezoso'], bien: 'Habéis corrido tres calles y habéis acabado empapados y con flato, felices.', mal: 'Se ha resbalado. Está bien. El abrigo, no.' },
    { id: 'portal', texto: 'Meteros en un portal a esperar', mira: 'carisma', gusta: ['timido', 'paciente', 'tranquilo'], molesta: ['impulsivo'], bien: 'En un portal cabían dos personas si se ponían muy cerca. Os habéis puesto.', mal: 'Ha llovido una hora y media. Se os ha acabado la conversación en la primera media.' },
    { id: 'taxi', texto: 'Dejarle tu abrigo', mira: 'carisma', gusta: ['generoso', 'melancolico', 'leal'], molesta: ['competitivo'], bien: 'Se ha llevado tu abrigo puesto. Tendrá que devolvértelo otro día, claro.', mal: 'Ha dicho que tenía el suyo. Lo tenía. Tú ya te habías quitado el tuyo.' },
  ] },
  { id: 'planes', texto: 'Te pregunta dónde te ves dentro de diez años.', opciones: [
    { id: 'familia', texto: 'Hablar de una casa con gente dentro', mira: 'carisma', gusta: ['leal', 'responsable', 'generoso'], molesta: ['impulsivo', 'ambicioso'], bien: 'Ha dicho que le gustaba esa casa, y ha preguntado si tenía ventanas grandes.', mal: 'Se le ha puesto cara de estar buscando la salida.' },
    { id: 'lejos', texto: 'Hablar de lo lejos que quieres llegar', mira: 'inteligencia', gusta: ['ambicioso', 'trabajador', 'competitivo'], molesta: ['tranquilo', 'perezoso'], bien: 'Le han brillado los ojos. Ha sacado su propia lista.', mal: 'Ha dicho que estaba muy bien, sí, y ha mirado la carta.' },
    { id: 'nose', texto: 'Reconocer que no tienes ni idea', mira: 'creatividad', gusta: ['desordenado', 'creativo', 'alegre', 'perezoso'], molesta: ['responsable', 'ambicioso'], bien: 'Ha soltado una carcajada: tampoco lo sabía. Habéis brindado por ello.', mal: 'Esperaba algo más, y se le ha notado.' },
  ] },
];
