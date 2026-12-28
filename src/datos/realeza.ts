import type { NombreLugar } from '../dibujos/lugares.mjs';
import { op, type Lance } from './lances';

/** Países con una casa real propia. La familia siempre es inventada. */
type Corona = 'rey' | 'emperador' | 'emir' | 'sultan' | 'duque' | 'principe';
const CORONAS: Record<Corona, string> = {
  rey: 'es gb nl be dk se no th kh jo ma bt to ls sz bh sa', emperador: 'jp', emir: 'kw qa', sultan: 'om bn', duque: 'lu', principe: 'li mc',
};
const DE = new Map(Object.entries(CORONAS).flatMap(([c, ids]) => ids.split(' ').map((id) => [id, c as Corona] as const)));
export const tieneCorona = (paisId: string) => DE.has(paisId);
const TITULOS: Record<Corona, [ellos: string, ellas: string]> = {
  rey: ['Rey', 'Reina'], emperador: ['Emperador', 'Emperatriz'], emir: ['Emir', 'Emira'], sultan: ['Sultán', 'Sultana'], duque: ['Gran duque', 'Gran duquesa'], principe: ['Príncipe soberano', 'Princesa soberana'],
};
export const tituloMonarca = (paisId: string, hombre: boolean) => TITULOS[DE.get(paisId) ?? 'rey'][hombre ? 0 : 1];

export const CASAS_REALES = ['Valdoria', 'Arlén', 'Miravent', 'Sorelle', 'Norén', 'Adelmar', 'Belisar', 'Orlán', 'Zahirán', 'Montevira', 'Casteluna', 'Ravenor'];
export const NOMBRES_REALES: Record<'hombre' | 'mujer', string[]> = {
  hombre: ['Leandro', 'Teodoro', 'Aurelio', 'Conrado', 'Evaristo', 'Fabián'], mujer: ['Leonora', 'Teodora', 'Aurelia', 'Constanza', 'Octavia', 'Fabiana'],
};

/** Lo que cobra cada uno al año, en euros de España. */
export const ASIGNACION = { monarca: 150_000, heredero: 65_000, consorte: 60_000, familia: 30_000 };
export const REALEZA = {
  /** Desde qué edad se hacen actos y desde cuándo se puede reinar. */
  actos: 12, reinar: 18,
  escena: 0.38,
  /** Por debajo de esta popularidad, el país puede votar quedarse sin corona. */
  peligro: 20, votacion: 0.22,
};

export interface FichaActo {
  nombre: string; detalle: string; lugar: NombreLugar; dibujo: string; energia: number; edad?: number; coste?: number;
  prueba: ['carisma' | 'inteligencia' | 'social' | 'disciplina' | 'fisico', dificultad: number];
  bien: [popular: number, felicidad: number, textos: string[]];
  mal: [popular: number, felicidad: number, textos: string[]];
}
export const ACTOS_DE_SIEMPRE: Record<string, FichaActo> = {
  hospital: { nombre: 'Visitar un hospital', detalle: 'Casi siempre sienta bien', lugar: 'hospital', dibujo: 'hospital', energia: 10, prueba: ['social', 30],
    bien: [5, 2, ['Has visitado un hospital y te has quedado dos horas más de lo previsto. Nadie lo ha filtrado, y se ha sabido igual.', 'Una niña del hospital te ha preguntado dónde estaba tu corona. Le has dicho que en la lavadora.']],
    mal: [-3, -1, ['En la foto del hospital sales mirando el reloj. Lo mirabas un segundo.']] },
  discurso: { nombre: 'Dar un discurso', detalle: 'Depende de tu carisma', lugar: 'atril', dibujo: 'atril', energia: 12, edad: 16, prueba: ['carisma', 50],
    bien: [8, 4, ['Tu discurso ha durado seis minutos y lo han puesto entero en las noticias.', 'Has dejado el papel a mitad de discurso y has seguido de memoria. La gente se ha puesto en pie.']],
    mal: [-6, -4, ['Has leído dos veces la misma página del discurso. Algunos han aplaudido las dos.', 'Tu discurso ha dejado una frase que ya está en las tazas de desayuno. No en el buen sentido.']] },
  causa: { nombre: 'Apoyar una causa', detalle: 'Pones dinero tuyo y tu nombre', lugar: 'parque', dibujo: 'voluntariado', energia: 12, edad: 18, coste: 6000, prueba: ['disciplina', 25],
    bien: [9, 5, ['Has puesto dinero y nombre a una escuela de oficios. En la placa han escrito mal tu apellido y has pedido que la dejen así.', 'Tu apoyo a los bomberos forestales ha llenado la cuenta de donaciones en tres días.']],
    mal: [1, -2, ['La causa era buena, pero la gestora no tanto. Has pedido perdón y has devuelto las donaciones.']] },
  viaje: { nombre: 'Hacer un viaje oficial', detalle: 'Seis días, once cenas', lugar: 'aeropuerto', dibujo: 'avion', energia: 18, edad: 18, prueba: ['inteligencia', 46],
    bien: [7, 3, ['En el viaje oficial has saludado en el idioma de allí. Lo habías ensayado en la ducha toda la semana.', 'El viaje ha ido tan bien que os han regalado un caballo. Ahora hay que ver qué se hace con el caballo.']],
    mal: [-5, -3, ['En el viaje oficial has felicitado al país equivocado. Las dos banderas se parecían.']] },
  entrevista: { nombre: 'Conceder una entrevista', detalle: 'Puede salir muy bien o muy mal', lugar: 'plato', dibujo: 'tele', energia: 10, edad: 18, prueba: ['carisma', 58],
    bien: [12, 5, ['Has contestado a todo en la entrevista, hasta a lo que no estaba pactado. El país ha cenado viéndote.']],
    mal: [-13, -7, ['En la entrevista has dicho que madrugar «tampoco es para tanto». Mañana lo explicarás mejor.', 'Una pregunta sencilla sobre el precio del pan ha terminado en portada.']] },
  escapada: { nombre: 'Escaparte sin escolta', detalle: 'Un día normal, si no te ven', lugar: 'calle', dibujo: 'gafassol', energia: 6, edad: 14, prueba: ['disciplina', 42],
    bien: [0, 9, ['Has pasado un día entero sin que nadie te reconozca. Has hecho cola en una heladería y te ha parecido maravilloso.']],
    mal: [-6, 2, ['Te han grabado saliendo de un karaoke a las cinco de la mañana. La canción, al menos, era buena.']] },
};

export const LANCES_REALES: Lance[] = [
  { id: 'saludo', con: 'menor', texto: 'Hay desfile y te toca saludar desde el balcón durante cuarenta minutos.', opciones: [
    op('Saludar sin parar', ['Has saludado hasta que se te ha dormido el brazo. Has seguido con el otro.', { popular: 6, felicidad: -2 }]),
    op('Poner una cara divertida', ['La foto ha dado la vuelta al país. Tu cara está hasta en las galletas.', { popular: 9, felicidad: 5 }], { prueba: ['carisma', 40], mal: ['La cara ha coincidido con el minuto de silencio.', { popular: -7, felicidad: -4 }] }),
    op('Decir que te duele la tripa', ['Has visto el desfile por la tele, en pijama. Se veía mejor.', { popular: -3, felicidad: 5 }]),
  ] },
  { id: 'colegio', con: 'menor', texto: 'En clase todo el mundo sabe quién eres. Hoy han pintado una corona en tu mesa.', opciones: [
    op('Reírte y firmarla', ['Has firmado debajo. A la semana había firmas de toda la clase.', { popular: 3, felicidad: 6 }]),
    op('Pedir una mesa nueva', ['Te han traído otra mesa en diez minutos. Eso no ha ayudado.', { popular: -3, felicidad: -4 }]),
    op('Limpiarla sin decir nada', ['Has limpiado la mesa en el recreo. Alguien se ha acercado a ayudarte.', { felicidad: 2 }]),
  ] },
  { id: 'fotografo', con: 'menor', texto: 'Un fotógrafo lleva tres días escondido delante de tu casa.', opciones: [
    op('Llevarle un vaso de agua', ['Le has llevado agua y se ha marchado un poco avergonzado. Eso también lo han contado.', { popular: 8, felicidad: 3 }]),
    op('Pedir que lo echen', ['Lo han echado. Mañana habrá otro.', { popular: -2, felicidad: 1 }]),
    op('Salir por la puerta de atrás', ['Has salido entre los cubos de basura. Ha sido lo mejor de la semana.', { felicidad: 4 }]),
  ] },
  { id: 'cuadro', con: 'adulto', texto: 'Han presentado tu retrato oficial. No se parece a ti. No se parece a nadie.', opciones: [
    op('Decir que es precioso', ['Has dicho que es precioso sin mover la cara. El pintor ha llorado.', { popular: 4, felicidad: -1 }], { prueba: ['carisma', 45], mal: ['Se te ha escapado la risa en directo. El pintor también lo ha visto.', { popular: -4, felicidad: 2 }] }),
    op('Bromear con el parecido', ['Has preguntado quién era esa persona. Las entradas del museo se han agotado.', { popular: 9, felicidad: 4 }], { prueba: ['carisma', 55], mal: ['Nadie ha entendido la broma, y el pintor menos que nadie.', { popular: -6, felicidad: -3 }] }),
    op('Pedir otro', ['El segundo ha costado el doble y tampoco se parece.', { popular: -7 }]),
  ] },
  { id: 'gastos', con: 'adulto', texto: 'Un periódico publica lo que ha costado arreglar tu residencia. Hay una lámpara que sale en todas partes.', opciones: [
    op('Pagarla de tu bolsillo', ['La has pagado y la has donado a una biblioteca. Ahora leen debajo.', { popular: 10 }], { coste: 9000 }),
    op('Enseñar todas las cuentas', ['Has publicado las cuentas enteras. Son tan aburridas que el asunto se ha terminado.', { popular: 6 }], { prueba: ['inteligencia', 48], mal: ['En las cuentas ha aparecido una segunda lámpara.', { popular: -11, felicidad: -5 }] }),
    op('No decir nada', ['El silencio ha durado una semana y la lámpara, un mes.', { popular: -8, felicidad: -3 }]),
  ] },
  { id: 'libro', con: 'adulto', texto: 'Alguien que trabajó en palacio va a publicar un libro con lo que vio.', opciones: [
    op('Dejar que lo publique', ['Lo peor que cuenta es que roncas. Ha vendido mucho.', { popular: 3, felicidad: -1 }], { prueba: ['social', 45], mal: ['El capítulo siete es sobre ti. El ocho también.', { popular: -10, felicidad: -7 }] }),
    op('Intentar pararlo', ['No lo has conseguido, y ahora lo quiere leer todo el mundo.', { popular: -9, felicidad: -4 }]),
    op('Escribir tú el prólogo', ['Has escrito dos páginas con mucha gracia. Nadie ha pasado de ahí.', { popular: 8, felicidad: 4 }], { prueba: ['inteligencia', 55], mal: ['El prólogo confirmaba lo que nadie se había creído.', { popular: -8, felicidad: -4 }] }),
  ] },
  { id: 'pueblo', con: 'adulto', texto: 'Una riada ha dejado un pueblo lleno de barro. Te aconsejan esperar a que limpien para ir.', opciones: [
    op('Ir ahora, con botas', ['Has pasado el día sacando barro. Te han gritado, te han abrazado y te han dado una pala mejor.', { popular: 14, felicidad: 3, salud: -2 }]),
    op('Esperar a que limpien', ['Has ido cuando ya estaba limpio. Lo han notado.', { popular: -8, felicidad: -3 }]),
    op('Mandar dinero sin contarlo', ['Has mandado dinero sin decirlo. Una vecina lo ha contado en la radio.', { popular: 7, felicidad: 5 }], { coste: 8000 }),
  ] },
  { id: 'amistad', con: 'adulto', texto: 'Una amistad de la infancia te pide que la presentes a cierta gente. Quiere hacer negocios con tu apellido.', opciones: [
    op('Decir que no', ['Le has dicho que no y ha tardado un mes en contestar un mensaje.', { felicidad: -3, popular: 1 }]),
    op('Presentarla', ['Ha salido bien y nadie ha preguntado. Has dormido regular.', { dinero: 14_000, felicidad: -2 }], { prueba: ['inteligencia', 66], mal: ['El negocio ha acabado en los tribunales y tu nombre, en la primera página.', { popular: -19, felicidad: -9, reputacion: -6 }] }),
    op('Contarlo en la Casa', ['Lo han arreglado con una llamada. No has querido saber cuál.', { popular: 2, felicidad: -1 }]),
  ] },
  { id: 'gobierno', con: 'rey', texto: 'El gobierno te pide que firmes una ley con la que no estás de acuerdo. Es tu papel, y es solo una firma.', opciones: [
    op('Firmar', ['Has firmado. La pluma era preciosa.', { popular: 1, felicidad: -4 }]),
    op('Firmar y decir lo que piensas', ['Has firmado y has dicho una frase. Una sola, y la han entendido todos.', { popular: 10, felicidad: 5 }], { prueba: ['carisma', 60], mal: ['Tu frase ha abierto todos los informativos y ha molestado a los dos lados.', { popular: -12, felicidad: -5 }] }),
    op('Negarte', ['Te has negado y durante dos semanas no se ha hablado de otra cosa. Al final han cambiado una coma y has firmado.', { popular: -9, felicidad: 3 }]),
  ] },
  { id: 'navidad', con: 'rey', texto: 'Toca el discurso de fin de año. Te pasan un texto que podría ser el del año pasado.', opciones: [
    op('Leerlo tal cual', ['Lo has leído tal cual. Era el del año pasado, y solo lo ha notado una profesora jubilada.', { popular: -2 }]),
    op('Escribirlo tú', ['Has hablado de la gente que cena sola. Al día siguiente ha llamado medio país a su tía.', { popular: 13, felicidad: 6 }], { prueba: ['inteligencia', 52], mal: ['Se te ha hecho largo. Las campanadas te han pillado hablando.', { popular: -6, felicidad: -3 }] }),
    op('Hacerlo desde la cocina', ['Has hablado delante de los fogones, con algo en el horno. Han preguntado más por la receta que por el discurso.', { popular: 8, felicidad: 4 }]),
  ] },
  { id: 'recorte', con: 'rey', texto: 'El país pasa un mal año y todo el mundo mira lo que cuesta la Casa.', opciones: [
    op('Renunciar a parte de lo tuyo', ['Has devuelto una parte. Es poco para el país y bastante para ti.', { popular: 13 }], { coste: 30_000 }),
    op('Abrir el palacio al público', ['Has abierto el palacio los domingos. Han encontrado un paraguas perdido desde hace cuarenta años.', { popular: 8, felicidad: 2 }]),
    op('Seguir igual', ['Has seguido igual. Las pancartas, también.', { popular: -14, felicidad: -4 }]),
  ] },
];
