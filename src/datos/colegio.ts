import type { Atributo } from './caracter';

/** Con quién te juntas en clase: qué piden para dejarte entrar y qué te llevas de allí. */
export type Grupo = 'populares' | 'deportistas' | 'estudiosos' | 'artistas' | 'rebeldes' | 'tranquilos';
export interface FichaGrupo {
  nombre: string; con: string; detalle: string;
  /** El atributo en el que se fijan y desde qué nivel lo tienes fácil. */
  mira: Atributo; pide: number;
  cada: Partial<Record<Atributo, number>>;
  /** Décimas de nota, ánimo y lo que protege de que se metan contigo. */
  notas: number; animo: number; protege: number;
  entra: string; fuera: string;
}
export const GRUPOS_CLASE: Record<Grupo, FichaGrupo> = {
  populares: { nombre: 'Los populares', con: 'los populares', detalle: 'Todo el mundo sabe quiénes son. Se fijan en el carisma', mira: 'carisma', pide: 58, cada: { carisma: 1 }, notas: -0.1, animo: 3, protege: 0.8, entra: 'Te han guardado sitio en su mesa. De pronto, medio colegio sabe cómo te llamas.', fuera: 'Has ido a sentarte con ellos y, qué casualidad, estaba todo ocupado.' },
  deportistas: { nombre: 'Los del equipo', con: 'los del equipo', detalle: 'Siempre hay un balón cerca. Se fijan en lo físico', mira: 'fisico', pide: 54, cada: { fisico: 0.9, disciplina: 0.3 }, notas: -0.05, animo: 2.5, protege: 0.65, entra: 'Te han elegido el tercero. La semana que viene, dicen, el segundo.', fuera: 'Te han dejado de reserva. En el recreo no hay reservas.' },
  estudiosos: { nombre: 'Los que sacan buenas notas', con: 'los que sacan buenas notas', detalle: 'Biblioteca y risas en voz baja. Se fijan en la inteligencia', mira: 'inteligencia', pide: 54, cada: { inteligencia: 0.8, disciplina: 0.5 }, notas: 0.35, animo: 1.5, protege: 0.2, entra: 'Te han pasado sus apuntes con subrayados de cuatro colores. Es su forma de decir hola.', fuera: 'Te han preguntado la media. Han sido amables, pero ha sido lo último que te han preguntado.' },
  artistas: { nombre: 'Los del teatro y la música', con: 'los del teatro y la música', detalle: 'Ensayan en cualquier rincón. Se fijan en la creatividad', mira: 'creatividad', pide: 52, cada: { creatividad: 0.9, carisma: 0.3 }, notas: 0, animo: 3, protege: 0.35, entra: 'Te han dado un papel de árbol. Has sido un árbol inolvidable.', fuera: 'Han dicho que ya tenían a alguien para eso, sin aclarar qué era eso.' },
  rebeldes: { nombre: 'Los de la última fila', con: 'los de la última fila', detalle: 'Se ríen mucho y los castigan más. Entrar es fácil', mira: 'carisma', pide: 38, cada: { carisma: 0.6, disciplina: -0.8 }, notas: -0.4, animo: 3.5, protege: 0.75, entra: 'Te han hecho sitio atrás del todo. Desde ahí la pizarra casi no se ve.', fuera: 'Te han mirado los zapatos y han dicho que hoy no.' },
  tranquilos: { nombre: 'Los de siempre', con: 'los de siempre', detalle: 'No llaman la atención, y están bien así. No piden nada', mira: 'carisma', pide: 0, cada: { carisma: 0.4 }, notas: 0.1, animo: 2, protege: 0.45, entra: 'Os habéis sentado juntos sin acordarlo. Mañana, lo mismo.', fuera: '' },
};
export const EDAD_GRUPO = 9;

export interface Travesura { id: string; nombre: string; edad: [number, number]; pilla: number; animo: number; peso: 1 | 2 | 3; bien: string; mal: string }
export const TRAVESURAS: Travesura[] = [
  { id: 'notitas', nombre: 'Pasar notitas en clase', edad: [7, 18], pilla: 0.28, animo: 2, peso: 1, bien: 'La nota ha dado la vuelta entera a la clase y ha vuelto con tres dibujos más.', mal: 'La nota la ha leído en alto quien no debía. Con entonación.' },
  { id: 'recreo', nombre: 'Volver tarde del recreo', edad: [6, 18], pilla: 0.35, animo: 2.5, peso: 1, bien: 'Diez minutos más de sol. Nadie ha contado cuántos erais.', mal: 'Os esperaban en la puerta con los brazos cruzados.' },
  { id: 'reloj', nombre: 'Adelantar el reloj de clase', edad: [9, 18], pilla: 0.38, animo: 4, peso: 2, bien: 'La clase ha terminado doce minutos antes. Has guardado el secreto con mucha dignidad.', mal: 'Te han encontrado encima de la silla, con el reloj en la mano.' },
  { id: 'imitar', nombre: 'Imitar a tu profesor delante de todos', edad: [8, 18], pilla: 0.45, animo: 4.5, peso: 2, bien: 'Te ha salido clavado. Te lo han pedido otra vez, y otra.', mal: 'Se han dejado de reír de golpe. Estaba detrás de ti.' },
  { id: 'saltarse', nombre: 'Saltarte una clase', edad: [12, 18], pilla: 0.42, animo: 3.5, peso: 2, bien: 'Has pasado la hora en un banco sin hacer nada. Ha sido una hora perfecta.', mal: 'Han llamado a casa antes de que llegaras tú.' },
  { id: 'copiar', nombre: 'Copiar en un examen', edad: [10, 18], pilla: 0.36, animo: 1, peso: 3, bien: 'Has aprobado algo que no te sabes. Ya veremos cuando haga falta.', mal: 'Te han retirado el examen con dos dedos, como si quemara.' },
  { id: 'rana', nombre: 'Meter una rana en el aula', edad: [7, 14], pilla: 0.5, animo: 5.5, peso: 2, bien: 'La rana ha visto más matemáticas que tú ese día. La habéis devuelto a su charca entre veinte.', mal: 'La rana ha ido directa a tu mochila. Caso cerrado.' },
  { id: 'timbre', nombre: 'Tocar el timbre antes de hora', edad: [11, 18], pilla: 0.55, animo: 6, peso: 3, bien: 'Ha salido todo el colegio a la calle. Nadie sabrá nunca quién fue.', mal: 'Había una cámara justo encima. Has salido muy bien.' },
];
export const TRAVESURAS_POR_CURSO = 4;

/** Lo que se acumula en el expediente este curso, y lo que pasa al llegar. */
export const CASTIGOS = { expulsion: 5, fuera: 9 };
export const CASTIGO_TEXTO: Record<1 | 2 | 3, string[]> = {
  1: ['Te has quedado sin recreo.', 'Has copiado cien veces una frase que ya no olvidarás.'],
  2: ['Dos tardes de castigo, recogiendo la biblioteca.', 'Has llevado una nota a casa y la has traído firmada.'],
  3: ['Han citado a tu familia. El silencio del coche ha durado todo el camino.', 'Una semana entera saliendo una hora más tarde que los demás.'],
};

/** Cuando se meten contigo. Los porcentajes son lo probable que es que se acabe. */
export type Respuesta = 'casa' | 'profesor' | 'cara' | 'amigos' | 'callar';
export const RESPUESTAS: Record<Respuesta, { nombre: string; acaba: number; bien: string; mal: string }> = {
  casa: { nombre: 'Contarlo en casa', acaba: 0.62, bien: 'En casa han dejado lo que estaban haciendo para escucharte. A la semana siguiente hubo una reunión, y se ha acabado.', mal: 'En casa te han creído y han hablado con el centro. De momento ha cambiado poco, pero ya no lo llevas a solas.' },
  profesor: { nombre: 'Hablar con alguien del centro', acaba: 0.6, bien: 'Te han escuchado sin prisa y han actuado de verdad. {persona} ya no se te acerca.', mal: 'Ha dicho que estará pendiente. Tú también lo estarás.' },
  cara: { nombre: 'Plantar cara', acaba: 0.45, bien: 'Le has dicho a {persona}, delante de todos, que ya basta. Se ha oído hasta en el pasillo.', mal: 'Has plantado cara y se han reído. Aun así, has vuelto a casa andando un poco más alto.' },
  amigos: { nombre: 'Apoyarte en tus amigos', acaba: 0.58, bien: 'Ahora vais siempre juntos. {persona} lo ha notado y ha dejado de intentarlo.', mal: 'Tus amigos no se han separado de ti. No lo ha parado, pero pesa menos.' },
  callar: { nombre: 'No decir nada', acaba: 0.12, bien: 'Se ha cansado. Tú también lo estabas.', mal: 'No se lo has contado a nadie. Llevarlo a solas pesa el doble.' },
};
export const ACOSO = { base: 0.03, edades: [7, 16] as const, testigo: 0.07, porAnio: { felicidad: -8, notas: -0.4 } };

/** El baile o la fiesta con la que se despide el instituto. */
export const BAILE = {
  /** No todos los institutos lo organizan: sale en unas cuatro de cada diez vidas. */
  probable: 0.4,
  llegar: ['Has bajado las escaleras con cuidado de no pisarte nada. En casa os han hecho cuarenta fotos y han salido bien dos.', 'Habéis llegado cuando ya estaba todo el mundo. Era justo la idea.'],
  /** Para ganar cuentan tu apariencia, el atributo de lo que eliges y cómo te llevas con la clase. */
  corona: [
    { id: 'saludar', texto: 'Saludar a todo el mundo, mesa por mesa', de: 'carisma' as Atributo },
    { id: 'reir', texto: 'Pedir los votos haciendo reír', de: 'humor' as Atributo },
    { id: 'ceder', texto: 'Pedir que voten a otra persona', de: null },
  ],
  momentos: [
    { id: 'bailar', texto: 'Salir a bailar el primero de todos', bien: 'Al principio ha bailado una sola persona: tú. A la segunda canción no cabía nadie más.', mal: 'Has bailado a solas una canción entera. Larguísima. Mañana habrá vídeo.', de: 'carisma' as Atributo, animo: [10, -3] },
    { id: 'hablar', texto: 'Quedarte hablando fuera', bien: 'Habéis hablado de todo lo que no os habíais dicho en años. Han apagado las luces y seguíais ahí.', mal: 'Hacía frío, habéis hablado de los exámenes y habéis vuelto a entrar.', de: 'carisma' as Atributo, animo: [9, 1] },
    { id: 'discurso', texto: 'Subir a decir unas palabras', bien: 'Has nombrado a todo el mundo, hasta al conserje. Te han aplaudido de pie.', mal: 'El micrófono ha pitado y se te ha olvidado el final. Has dicho «y ya» y te han aplaudido igual.', de: 'inteligencia' as Atributo, animo: [9, 0] },
  ],
};
