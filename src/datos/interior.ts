/** Tu casa por dentro: habitaciones, decoración, muebles, lo que se puede hacer en cada una y lo que puede pasar. */
import type { Atributo, Habilidad } from './caracter';
import { op, type Lance } from './lances';

/** Lo que puedes poner en una habitación que sobra. */
export type Libre = 'gimnasio' | 'musica' | 'invitados' | 'despacho' | 'biblioteca' | 'bebe';
export type Cuarto = 'salon' | 'cocina' | 'dormitorio' | 'ninos' | 'garaje' | 'cosas' | 'jardin' | 'terraza' | Libre;
export const NOMBRE_CUARTO: Record<Cuarto, string> = {
  salon: 'Salón', cocina: 'Cocina', dormitorio: 'Dormitorio', ninos: 'Cuarto de los niños', garaje: 'Garaje', cosas: 'Lo que has reunido', jardin: 'Jardín', terraza: 'Terraza',
  gimnasio: 'Gimnasio', musica: 'Sala de música', invitados: 'Cuarto de invitados', despacho: 'Despacho', biblioteca: 'Biblioteca', bebe: 'Cuarto del bebé',
};

export type Estilo = 'sencillo' | 'acogedor' | 'moderno' | 'lujo';
/** Euros de un salón en España; las demás habitaciones van en proporción. */
export const ESTILOS: Record<Estilo, { nombre: string; coste: number; /** Lo bonito que queda, de 0 a 100. */ gusto: number }> = {
  sencillo: { nombre: 'Sencillo', coste: 500, gusto: 38 }, acogedor: { nombre: 'Acogedor', coste: 1500, gusto: 62 }, moderno: { nombre: 'Moderno', coste: 4200, gusto: 78 }, lujo: { nombre: 'De lujo', coste: 18_000, gusto: 97 },
};
export type Calidad = 'sencillos' | 'buenos' | 'excelentes';
export const CALIDADES: Record<Calidad, { nombre: string; coste: number; comodidad: number; /** Años que tardan en quedarse en la mitad. */ aguante: number }> = {
  sencillos: { nombre: 'Sencillos', coste: 1100, comodidad: 52, aguante: 11 }, buenos: { nombre: 'Buenos', coste: 3600, comodidad: 76, aguante: 18 }, excelentes: { nombre: 'Excelentes', coste: 10_500, comodidad: 97, aguante: 27 },
};
/** Lo grande que es la obra o el mobiliario de cada una, si el salón es 1. */
export const TALLA_CUARTO: Partial<Record<Cuarto, number>> = { salon: 1, cocina: 1.25, dormitorio: 0.75, ninos: 0.55, invitados: 0.6, despacho: 0.55, biblioteca: 0.65, musica: 0.6, gimnasio: 0.6, bebe: 0.4 };
/** Las que cambian de aspecto al decorarlas. */
export const DECORABLES: Cuarto[] = ['salon', 'cocina', 'dormitorio', 'ninos'];

export const LIBRES: Record<Libre, { nombre: string; que: string; mejora: string; coste: number }> = {
  gimnasio: { nombre: 'Gimnasio', que: 'Entrenas sin salir de casa.', mejora: 'Mejora tu físico y tu salud', coste: 3200 },
  musica: { nombre: 'Sala de música', que: 'Para tus instrumentos y tu banda.', mejora: 'Aprendes música más deprisa', coste: 2600 },
  invitados: { nombre: 'Cuarto de invitados', que: 'Puede vivir contigo un amigo o un familiar.', mejora: 'Mejora la relación con quien viene', coste: 1500 },
  despacho: { nombre: 'Despacho', que: 'Un sitio tranquilo para trabajar o estudiar.', mejora: 'Rindes más y con menos estrés', coste: 1900 },
  biblioteca: { nombre: 'Biblioteca', que: 'Libros hasta el techo y un buen sillón.', mejora: 'Mejora tu inteligencia', coste: 2200 },
  bebe: { nombre: 'Cuarto del bebé', que: 'Cuna, móvil de colores y luz suave.', mejora: 'Más calma con hijos muy pequeños', coste: 1300 },
};
export const ORDEN_LIBRES = Object.keys(LIBRES) as Libre[];

/** Con quién se hace: los que viven contigo, tu pareja, tus hijos pequeños, los que van a clase, tus animales, alguien a quien invitas o a solas. */
export type ConQuien = 'casa' | 'pareja' | 'pequenos' | 'escolares' | 'mascota' | 'invita' | 'solo';
export interface AccionCasa {
  id: string; en: Cuarto; nombre: string; detalle: string; con: ConQuien; textos: string[];
  edad?: number; energia?: number; coste?: number; animo?: number; estres?: number; salud?: number; cercania?: number;
  atributos?: Partial<Record<Atributo, number>>; habilidad?: [Habilidad, number];
  /** Lo que aprenden los demás, en los deberes. */
  ensena?: Partial<Record<Atributo, number>>;
  /** Ayuda en el trabajo o en el curso. */
  rinde?: number;
}
export const ACCIONES_CASA: AccionCasa[] = [
  { id: 'pelicula', en: 'salon', nombre: 'Tarde de película en familia', detalle: 'Mejora vuestra relación', con: 'casa', animo: 4, estres: -3, cercania: 5, textos: ['Tarde de película en casa. Elegirla ha durado más que verla.', 'Habéis visto una película todos juntos, con una sola manta y varias opiniones sobre el final.', 'Película y palomitas en el salón. Alguien se ha dormido antes del giro y lo ha negado.'] },
  { id: 'invitar', en: 'salon', nombre: 'Invitar a alguien a casa', detalle: 'Un amigo, tus padres…', con: 'invita', edad: 12, coste: 25, animo: 4, cercania: 8, textos: ['{persona} ha venido a casa y se ha ido cuando ya no quedaba café.', 'Has invitado a {persona} a casa. Habéis arreglado el mundo desde el sofá.', '{persona} ha pasado la tarde en tu casa. Le has enseñado hasta el armario de las escobas.'] },
  { id: 'sofa', en: 'salon', nombre: 'Tarde de sofá', detalle: 'Baja el estrés', con: 'solo', animo: 2, estres: -6, textos: ['Tarde de sofá, manta y nada más. Ha sido un gran plan.', 'Te has echado un momento en el sofá y han pasado tres horas.', 'Una tarde entera sin moverte del sofá. El sofá también lo ha agradecido.'] },
  { id: 'cocinar', en: 'cocina', nombre: 'Cocinar para los tuyos', detalle: 'Mejora vuestra relación y aprendes', con: 'casa', edad: 10, coste: 30, animo: 4, cercania: 5, habilidad: ['cocina', 1.6], textos: ['Has cocinado para toda la casa. No ha sobrado nada, que es la mejor nota.', 'Has preparado una comida de las que se alargan. Han fregado los demás.', 'Has cocinado para los tuyos. El humo ha sido parte de la receta.'] },
  { id: 'receta', en: 'cocina', nombre: 'Probar una receta nueva', detalle: 'Aprendes a cocinar', con: 'solo', edad: 9, coste: 18, animo: 2, habilidad: ['cocina', 2], atributos: { creatividad: 0.4 }, textos: ['Has probado una receta nueva. Se parecía a la foto si entornabas los ojos.', 'Has hecho una receta con un ingrediente que no sabías pronunciar. Estaba buenísima.', 'Receta nueva. La cocina ha quedado peor que el plato.'] },
  { id: 'dormir', en: 'dormitorio', nombre: 'Descansar de verdad', detalle: 'Baja el estrés y cuida tu salud', con: 'solo', animo: 1, estres: -7, salud: 1, textos: ['Un fin de semana de dormir sin despertador. Has descubierto que el domingo tiene mañana.', 'Te has acostado temprano varios días seguidos. Pareces otra persona, y mejor.'] },
  { id: 'pareja', en: 'dormitorio', nombre: 'Noche tranquila en pareja', detalle: 'Os acerca', con: 'pareja', edad: 18, animo: 5, estres: -3, cercania: 6, textos: ['Os habéis quedado hablando en la cama hasta las tantas, como al principio.', 'Mañana de domingo con {persona}: desayuno en la cama y migas por todas partes.'] },
  { id: 'jugar', en: 'ninos', nombre: 'Jugar en su cuarto', detalle: 'Mejora vuestra relación', con: 'pequenos', edad: 14, animo: 5, estres: -2, cercania: 7, textos: ['Has pasado la tarde jugando en el suelo. Levantarte ha sido otra historia.', 'Habéis montado un fuerte con sábanas. Está prohibido desmontarlo hasta nuevo aviso.', 'Has perdido a todos los juegos. En alguno, incluso queriendo ganar.'] },
  { id: 'deberes', en: 'ninos', nombre: 'Ayudar con los deberes', detalle: 'Les va mejor en clase', con: 'escolares', edad: 18, animo: 1, cercania: 4, ensena: { inteligencia: 0.7, disciplina: 0.6 }, textos: ['Has ayudado con los deberes. Habéis aprendido los dos, sobre todo a dividir.', 'Tarde de deberes en la mesa pequeña. El volcán de cartón funciona demasiado bien.'] },
  { id: 'ordenar', en: 'ninos', nombre: 'Cambiar tu cuarto de sitio', detalle: 'Te sube el ánimo', con: 'solo', animo: 3, estres: -2, textos: ['Has movido todos los muebles de tu cuarto. Ahora la cama mira a la ventana.', 'Has puesto tu cuarto del revés y luego del derecho. Parece nuevo.'] },
  { id: 'barbacoa', en: 'jardin', nombre: 'Comida en el jardín', detalle: 'Mejora vuestra relación', con: 'casa', edad: 18, coste: 40, animo: 5, estres: -2, cercania: 5, textos: ['Comida en el jardín con los de casa. Todo el barrio sabía lo que ibais a comer.', 'Has encendido la barbacoa para los de casa. A la tercera cerilla, pero la has encendido.'] },
  { id: 'huerto', en: 'jardin', nombre: 'Cuidar el huerto', detalle: 'Relaja y te mueves un poco', con: 'solo', coste: 20, animo: 3, estres: -5, salud: 0.5, atributos: { disciplina: 0.3 }, textos: ['Has recogido del huerto siete tomates. Has hecho fotos de los siete.', 'Tarde de huerto. Las lechugas van bien y los caracoles también.', 'Has plantado calabacines. En agosto regalarás calabacines.'] },
  { id: 'correr', en: 'jardin', nombre: 'Jugar fuera con tus animales', detalle: 'Os hace bien a los dos', con: 'mascota', animo: 4, estres: -3, textos: ['Tarde de jardín con {mascota}. La pelota ya no tiene arreglo.', '{mascota} ha hecho un agujero nuevo en el césped y tú has fingido enfadarte.'] },
  { id: 'cena', en: 'terraza', nombre: 'Cenar al fresco', detalle: 'Con luces y buena compañía', con: 'invita', edad: 16, coste: 40, animo: 5, estres: -3, cercania: 7, textos: ['Cena en la terraza con {persona}. Se han apagado antes las velas que la conversación.', 'Has sacado la mesa a la terraza para cenar con {persona}. Ha refrescado y nadie ha querido entrar.'] },
  { id: 'estrellas', en: 'terraza', nombre: 'Mirar las estrellas', detalle: 'Baja el estrés', con: 'solo', animo: 3, estres: -5, textos: ['Has subido a la terraza a mirar el cielo. Has contado cuatro estrellas y un avión.', 'Un rato en la terraza, de noche, sin hacer nada. Falta hacía.'] },
  { id: 'lavarcoche', en: 'garaje', nombre: 'Ordenar el garaje', detalle: 'Aparecen cosas perdidas', con: 'solo', edad: 14, animo: 2, estres: -2, atributos: { disciplina: 0.4 }, textos: ['Has ordenado el garaje. Había tres destornilladores iguales y ninguna explicación.', 'Has encontrado en el garaje una caja con cosas que buscabas desde la mudanza.'] },
  { id: 'vitrina', en: 'cosas', nombre: 'Enseñar lo que has reunido', detalle: 'Cada pieza tiene su historia', con: 'invita', edad: 12, animo: 4, cercania: 6, textos: ['Le has enseñado a {persona} todo lo que has reunido, con historia incluida.', '{persona} ha preguntado por una pieza y le has contado la vida de las demás.'] },
  { id: 'entrenar', en: 'gimnasio', nombre: 'Entrenar', detalle: 'Mejora tu físico y tu salud', con: 'solo', edad: 14, energia: 8, animo: 2, estres: -3, salud: 1.5, atributos: { fisico: 1.8, disciplina: 0.6 }, textos: ['Has entrenado en casa toda la temporada. Ya no usas la cinta de perchero.', 'Meses entrenando en tu gimnasio. Las escaleras se han hecho más cortas.'] },
  { id: 'ensayar', en: 'musica', nombre: 'Ensayar', detalle: 'Aprendes música', con: 'solo', edad: 6, animo: 3, estres: -3, habilidad: ['musica', 2.6], atributos: { creatividad: 0.6 }, textos: ['Has ensayado hasta que ha salido. Los vecinos también se la saben.', 'Tardes de música en casa. Hoy ha sonado como en tu cabeza.'] },
  { id: 'huesped', en: 'invitados', nombre: 'Preparar una cena de bienvenida', detalle: 'Mejora la relación con quien vive aquí', con: 'casa', edad: 14, coste: 25, animo: 3, cercania: 5, textos: ['Cena en casa para celebrar que compartís techo. Han salido temas pendientes, todos de cocina.', 'Habéis cenado juntos y habéis repartido, por fin, los estantes de la nevera.'] },
  { id: 'concentrarse', en: 'despacho', nombre: 'Ponerte al día', detalle: 'Rindes más en el trabajo o en clase', con: 'solo', edad: 12, animo: 0, estres: -2, rinde: 4, atributos: { disciplina: 0.5 }, textos: ['Una semana con la puerta del despacho cerrada. Lo atrasado ya no está atrasado.', 'Has puesto al día todos los papeles. Queda uno que nadie sabe de qué es.'] },
  { id: 'leer', en: 'biblioteca', nombre: 'Leer sin prisa', detalle: 'Mejora tu inteligencia', con: 'solo', edad: 6, animo: 3, estres: -4, atributos: { inteligencia: 0.9 }, textos: ['Has terminado un libro de los gordos. Te ha dejado un hueco del mismo tamaño.', 'Tardes de lectura en tu sillón. Ya tiene tu forma.'] },
  { id: 'nana', en: 'bebe', nombre: 'Dormirle con un cuento', detalle: 'Mejora vuestra relación', con: 'pequenos', edad: 14, animo: 4, estres: -2, cercania: 6, textos: ['Has leído el mismo cuento catorce noches. Si te saltas una frase, te lo dicen.', 'Has cantado para que se durmiera. Has caído tú antes.'] },
];
export const accionCasa = (id: string): AccionCasa => {
  const a = ACCIONES_CASA.find((x) => x.id === id);
  if (!a) throw new Error(`No existe la acción ${id}`);
  return a;
};

/** Lo que pasa en casa. `h`: con quien vive contigo en el cuarto de invitados. `en`: la habitación que hace falta. */
export type LanceHogar = Lance & { en?: Cuarto; solo?: 'propia' | 'alquiler' };
export const LANCES_HOGAR: LanceHogar[] = [
  { id: 'lavadora', texto: 'La lavadora ha empezado a andar sola por la cocina y ha dejado un charco.', opciones: [
    op('Llamar a alguien que la arregle', ['Era una moneda. Ha costado bastante más que la moneda, pero lava.', { felicidad: 1 }], { coste: 90 }),
    op('Comprar una nueva', ['La nueva no hace ruido. Al principio pensabas que no funcionaba.', { felicidad: 3 }], { coste: 420 }),
    op('Arreglarla tú con un vídeo', ['La has desmontado, la has montado y te han sobrado dos piezas. Funciona.', { felicidad: 5 }], { mal: ['Ahora hay dos charcos. Has acabado comprando otra, de segunda mano.', { felicidad: -4, dinero: -250 }] }),
  ] },
  { id: 'hormigas', texto: 'Una fila de hormigas cruza la cocina como si pagara alquiler.', en: 'cocina', opciones: [
    op('Avisar a una empresa', ['Ha venido alguien muy serio con un maletín. No ha vuelto a aparecer ninguna.', { felicidad: 1 }], { coste: 110 }),
    op('Buscar por dónde entran y taparlo', ['Entraban por un enchufe. Lo has sellado y has guardado la miel.', { felicidad: 3 }], { mal: ['Las has desviado al dormitorio.', { felicidad: -4 }] }),
    op('Convivir con ellas', ['Se llevan las migas y tú barres menos. Las visitas no lo ven igual.', { felicidad: -2, reputacion: -0.5 }]),
  ] },
  { id: 'pared', texto: 'Al colgar un cuadro has dado con un hueco en la pared. Dentro hay una caja de lata.', solo: 'propia', opciones: [
    op('Abrirla', ['Cartas de amor de quienes vivieron aquí. Las has leído todas en el suelo del pasillo.', { felicidad: 6 }]),
    op('Buscar a la familia y devolverla', ['Has encontrado a una nieta. Ha llorado por teléfono y te ha mandado bombones.', { felicidad: 5, reputacion: 2 }]),
    op('Dejarla donde estaba y taparlo', ['Hay secretos que son de la casa. El cuadro ha quedado torcido.', { felicidad: 1 }]),
  ] },
  { id: 'casero', texto: 'Tu casero quiere entrar a «echar un vistazo». Otra vez.', solo: 'alquiler', opciones: [
    op('Poner una fecha y estar delante', ['Ha mirado los grifos, ha dicho «muy bien» y se ha ido. Ya no ha vuelto en meses.', { felicidad: 1 }]),
    op('Aprovechar para pedir que arregle algo', ['Ha cambiado la persiana rota. Llevaba así desde antes que tú.', { felicidad: 4 }], { prueba: ['carisma', 48], mal: ['Ha prometido mirarlo. Sigue prometiéndolo.', { felicidad: -2 }] }),
    op('Decirle que no', ['Tienes derecho a tu intimidad y se lo has explicado con calma. No le ha gustado, pero no ha entrado.', { felicidad: -1 }]),
  ] },
  { id: 'arbol', texto: 'La tormenta ha tirado una rama enorme en tu jardín. Una mitad está en tu lado y la otra, en el de al lado.', en: 'jardin', opciones: [
    op('Pagar para que la retiren entera', ['En una mañana no quedaba ni una hoja. Al otro lado de la valla te han dado las gracias.', { felicidad: 1, reputacion: 1 }], { coste: 160 }),
    op('Cortarla tú poco a poco', ['Te ha llevado dos fines de semana y tienes leña para tres inviernos.', { felicidad: 4 }], { prueba: ['fisico', 48], mal: ['Al tercer corte te ha dicho basta la espalda.', { felicidad: -2, salud: -2 }] }),
    op('Cortar justo tu mitad', ['Ha quedado media rama perfectamente recta. En el barrio se habla de ello.', { felicidad: 0, reputacion: -1 }]),
  ] },
  { id: 'platos', texto: '{persona} vive en tu casa y lleva una semana sin fregar un plato. La pila tiene ya vistas.', con: 'h', opciones: [
    op('Hablarlo con calma', ['Pensaba que preferías hacerlo tú. Habéis puesto un calendario en la nevera.', { persona: 4, felicidad: 2 }], { prueba: ['carisma', 44], mal: ['Se ha ofendido. Ahora friega de madrugada y con mucho ruido.', { persona: -6, felicidad: -2 }] }),
    op('Fregarlos y callarte', ['Los has fregado tú. Por dentro has dado un discurso magnífico.', { felicidad: -3 }]),
    op('Dejarle la pila en su cuarto', ['Lo ha entendido enseguida. También ha entendido otras cosas.', { persona: -9, felicidad: 1 }]),
  ] },
  { id: 'ruido', texto: '{persona} ha traído a tu casa a seis amistades sin avisar, y mañana madrugas.', con: 'h', opciones: [
    op('Unirte un rato', ['Te has acostado tardísimo y conoces a seis personas nuevas. Mañana ya se verá.', { persona: 7, felicidad: 4 }]),
    op('Pedir que bajen la voz', ['Han bajado la voz, que no la risa. Has dormido con tapones.', { persona: 1, felicidad: -1 }]),
    op('Mandar a todo el mundo a casa', ['Se han ido en fila y en calcetines. {persona} no te ha hablado en dos días.', { persona: -8, felicidad: -1 }]),
  ] },
  { id: 'luz', texto: 'Cada vez que enciendes el horno se va la luz en toda la casa.', solo: 'propia', opciones: [
    op('Renovar la instalación', ['Ahora puedes encender todo a la vez. Lo has probado, por supuesto.', { felicidad: 3 }], { coste: 750 }),
    op('Apagar lo demás antes de cocinar', ['Cenáis asado a oscuras. Tiene su encanto hasta marzo.', { felicidad: -2 }]),
    op('Pedir a alguien conocido que lo mire', ['Era un cable. Se ha ido con una bandeja de croquetas como pago.', { felicidad: 3 }], { mal: ['Ahora se va la luz también con la tostadora.', { felicidad: -4, dinero: -300 }] }),
  ] },
];
