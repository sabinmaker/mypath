import type { Atributo } from './caracter';
import type { Momento } from './sucesos/fichas';

/** Para añadir un plan basta con una ficha: la energía que pide y las veces al año se dicen aquí mismo. */
export type CategoriaPlan = 'fiestas' | 'cultura' | 'restaurantes' | 'libre';
export const CATEGORIAS_PLAN: Record<CategoriaPlan, string> = { fiestas: 'Fiestas', cultura: 'Cultura', restaurantes: 'Restaurantes', libre: 'Aire libre y relax' };
/** Lo que surge mientras tanto, si la ficha no dice otra cosa. */
export const MOMENTO_CATEGORIA: Record<CategoriaPlan, Momento> = { fiestas: 'fiesta', cultura: 'cultura', restaurantes: 'restaurante', libre: 'naturaleza' };

export interface FichaPlan {
  id: string;
  nombre: string;
  categoria: CategoriaPlan;
  /** Una línea que ayuda a elegir. */
  detalle?: string;
  edad: [number, number];
  /** Lo que pagas desde los 18 años; si lo organizas tú, además de lo que cuesta cada invitado. */
  coste: number;
  energia: number;
  veces: number;
  animo: number;
  salud?: number;
  aprende?: Partial<Record<Atributo, number>>;
  /** Puede acabar en dependencia. */
  riesgo?: 'alcohol' | 'apuestas';
  gente?: number;
  momento?: Momento;
  /** Lo montas tú: hacen falta invitados, y a cada uno hay que darle de comer y de beber. */
  organiza?: { porPersona: number; aforo: number; soloFamilia?: true };
  /** Hace falta algo para poder hacerlo. */
  pide?: 'celebracion' | 'contactos';
  /** Da para hablar con desconocidos y para que salte alguna chispa. */
  social?: true;
  /** Probabilidad de que salga bien. */
  base: number;
  /** Con alguien se usan los textos con {persona}; a solas, los otros. Si lo organizas tú, siempre el primero. */
  bien: [solo: string, con: string];
  mal: [solo: string, con: string];
}
type Datos = Omit<FichaPlan, 'id' | 'nombre' | 'categoria' | 'edad' | 'coste' | 'energia' | 'veces' | 'animo' | 'base' | 'bien' | 'mal'>;
const plan = (categoria: CategoriaPlan, id: string, nombre: string, edad: [number, number], [coste, energia, veces, animo, base]: [number, number, number, number, number], bien: FichaPlan['bien'], mal: FichaPlan['mal'], datos: Datos = {}): FichaPlan =>
  ({ id, nombre, categoria, edad, coste, energia, veces, animo, base, bien, mal, ...datos });

export const PLANES: FichaPlan[] = [
  plan('fiestas', 'fiesta', 'Salir de fiesta', [18, 65], [110, 18, 3, 3.4, 0.85], ['Has cerrado la noche bailando con gente que no conocías.', 'Has salido de fiesta con {persona} y habéis vuelto con el sol en la cara.'], ['Has perdido las llaves, el abrigo y parte de la dignidad.', 'La noche con {persona} ha terminado en una discusión en la parada de taxis.'], { salud: -1, riesgo: 'alcohol', gente: 0.25, social: true, detalle: 'Bares, música y lo que surja' }),
  plan('fiestas', 'discoteca', 'Ir a una discoteca', [18, 50], [75, 16, 3, 3.2, 0.82], ['Has bailado cuatro horas seguidas. Los pies han presentado una queja.', 'Has ido a la discoteca con {persona}. Tenéis un paso de baile propio y no pensáis enseñarlo.'], ['Una hora de cola para que dentro no se pudiera ni respirar.', '{persona} se ha querido ir a los diez minutos. Tenía razón.'], { salud: -0.8, riesgo: 'alcohol', gente: 0.3, social: true, detalle: 'Se conoce gente' }),
  plan('fiestas', 'bar', 'Tomar algo en un bar', [18, 100], [35, 6, 4, 2, 0.88], ['Te has quedado en la barra arreglando el mundo con gente a la que no conocías.', 'Una caña con {persona} ha acabado siendo cinco horas de conversación.'], ['El bar estaba vacío y la tele, muy alta.', '{persona} ha pasado media tarde mirando el móvil.'], { riesgo: 'alcohol', gente: 0.12, social: true }),
  plan('fiestas', 'encasa', 'Hacer una fiesta en casa', [16, 80], [90, 18, 2, 3.6, 0.82], ['Tu casa ha estado llena hasta las tantas. Has encontrado vasos hasta en la ducha.', ''], ['La fiesta en casa ha acabado con una lámpara rota y una vecina en la puerta.', ''], { gente: 0.2, social: true, organiza: { porPersona: 14, aforo: 14 }, detalle: 'La organizas tú' }),
  plan('fiestas', 'cumple', 'Celebrar tu cumpleaños', [5, 110], [70, 12, 1, 4, 0.9], ['Has soplado las velas a la segunda. Has pedido un deseo y no piensas contarlo.', ''], ['Tu cumpleaños ha sido raro: media lista de invitados ha avisado esa misma tarde.', ''], { gente: 0.06, social: true, organiza: { porPersona: 22, aforo: 16 }, detalle: 'Con quien tú quieras' }),
  plan('fiestas', 'celebrar', 'Celebrar algo especial', [14, 110], [120, 12, 1, 4.2, 0.92], ['Has juntado a los tuyos para celebrarlo. Alguien ha dado un discurso y nadie se lo había pedido.', ''], ['La celebración ha quedado deslucida: el restaurante se había equivocado de día.', ''], { gente: 0.05, organiza: { porPersona: 30, aforo: 20 }, pide: 'celebracion', detalle: 'Un ascenso, un título, una casa: algo importante que te haya pasado hace poco' }),
  plan('fiestas', 'reunion', 'Reunir a la familia', [16, 110], [60, 13, 2, 2.8, 0.76], ['Has sentado a toda la familia a la misma mesa. Se han contado las historias de siempre, y han vuelto a hacer gracia.', ''], ['En la comida familiar ha salido el tema del que nadie habla. Ya se habla.', ''], { momento: 'casa', organiza: { porPersona: 13, aforo: 14, soloFamilia: true }, detalle: 'Comida en tu casa' }),
  plan('fiestas', 'privado', 'Ir a un evento privado', [21, 90], [260, 12, 2, 3.6, 0.84], ['Tu nombre estaba en la lista. Has brindado con gente que solo habías visto en fotos.', 'Has llevado a {persona} a una fiesta privada. No ha soltado la bandeja de canapés.'], ['Has pasado la noche sujetando una copa y sonriendo a gente que buscaba a otra gente.', 'Has ido con {persona} a un evento privado. Os habéis marchado a por una hamburguesa.'], { gente: 0.35, social: true, pide: 'contactos', aprende: { carisma: 0.5 }, detalle: 'Gente influyente. Tienen que conocerte' }),
  plan('fiestas', 'festival', 'Ir a un festival de música', [16, 60], [240, 24, 1, 4.4, 0.85], ['Tres días de música, polvo y muy poco sueño. Volverías mañana.', 'Has ido a un festival con {persona}. Habéis dormido en una tienda pensada para nadie.'], ['Ha llovido los tres días. Las botas siguen en el balcón, por si acaso.', '{persona} y tú os habéis perdido la primera noche y os habéis encontrado el domingo.'], { salud: -1, riesgo: 'alcohol', gente: 0.35, social: true }),
  plan('fiestas', 'casino', 'Noche de casino', [18, 90], [180, 10, 2, 2.6, 0.4], ['Has recuperado lo apostado y algo más. Has salido corriendo antes de tentar a la suerte.', 'Has ido al casino con {persona}. Habéis ganado lo justo para la cena.'], ['La ruleta tenía otros planes para tu dinero.', '{persona} y tú habéis perdido en una hora lo de toda la noche.'], { riesgo: 'apuestas' }),

  plan('cultura', 'cine', 'Ir al cine', [4, 100], [14, 5, 4, 2, 0.85], ['Has visto una película sin que nadie te pidiera palomitas.', 'Has ido al cine con {persona}. La discusión sobre el final ha durado más que la película.'], ['La película era tan mala que te has quedado a los créditos por si mejoraba.', 'Has ido al cine con {persona}. Uno de los dos se ha dormido. No diremos quién.']),
  plan('cultura', 'teatro', 'Ir al teatro', [6, 100], [38, 6, 3, 2.3, 0.86], ['Has aplaudido de pie, y no por compromiso.', 'Has ido al teatro con {persona}. En el descanso ya teníais dos teorías sobre el asesino.'], ['Dos horas y media sin descanso, y la butaca era de otra época.', '{persona} ha roncado en el monólogo final. El actor ha hecho una pausa.'], { aprende: { creatividad: 0.3 } }),
  plan('cultura', 'museo', 'Visitar un museo', [5, 100], [16, 7, 3, 1.6, 0.85], ['Te has quedado media hora delante del mismo cuadro.', 'Has recorrido un museo con {persona} inventando la historia de cada cuadro.'], ['El museo estaba en obras y solo se podía ver la tienda.', 'Has llevado a {persona} a un museo. Ha preguntado cuatro veces por la cafetería.'], { aprende: { inteligencia: 0.5 } }),
  plan('cultura', 'concierto', 'Ir a un concierto', [12, 85], [70, 12, 2, 3.4, 0.88], ['Has cantado hasta perder la voz.', 'Has ido a un concierto con {persona}. Cuando ha sonado vuestra canción, os habéis mirado.'], ['Tenías delante a la persona más alta de {ciudad}.', 'Han cancelado el concierto con {persona} y tú ya en la puerta.'], { gente: 0.08 }),
  plan('cultura', 'opera', 'Ir a la ópera o al ballet', [12, 100], [95, 7, 2, 2.5, 0.78], ['Se ha apagado la luz, ha empezado la orquesta y se te ha erizado la piel.', 'Has ido a la ópera con {persona}. Habéis salido hablando bajito y con la espalda muy recta.'], ['Has seguido el argumento hasta el segundo acto. Después, solo las lámparas.', '{persona} esperaba algo más corto. Bastante más corto.'], { aprende: { creatividad: 0.4 }, detalle: 'Entradas caras' }),
  plan('cultura', 'monologos', 'Noche de monólogos', [14, 95], [22, 6, 2, 2.6, 0.82], ['Te has reído tanto que la persona de al lado se reía de tu risa.', 'Has ido a ver monólogos con {persona}. Os habéis pasado la semana repitiendo el mismo chiste.'], ['El cómico te ha elegido a ti. Veinte minutos.', 'El cómico ha preguntado a {persona} y a ti cuánto lleváis juntos. Silencio.']),
  plan('cultura', 'circo', 'Ver un espectáculo', [4, 95], [55, 7, 2, 2.8, 0.88], ['Has visto acrobacias que deberían venir con un aviso médico.', 'Has visto un gran espectáculo con {persona}. Ha gritado más que el público infantil.'], ['El mago ha perdido una paloma y nadie sabe dónde está.', 'El espectáculo no ha estado a la altura, y {persona} lo ha comentado durante todo el camino.'], { detalle: 'Circo, magia, acrobacias o danza' }),
  plan('cultura', 'partido', 'Ver un partido en el estadio', [5, 95], [50, 8, 3, 2.2, 0.6], ['Tu equipo ha ganado en el descuento. Has abrazado a quien tenías al lado.', 'Has ido al estadio con {persona} y habéis visto una remontada histórica.'], ['Tu equipo ha perdido cero a cuatro.', 'Has ido al estadio con {persona}. Mejor hablar de otra cosa.'], { detalle: 'Fútbol, baloncesto o lo que haya ese día' }),
  plan('cultura', 'carreras', 'Ver una carrera de motor', [8, 90], [95, 11, 1, 2.9, 0.8], ['El suelo ha temblado en la salida. Tú también.', 'Has ido a las carreras con {persona}. Habéis vuelto sin oír nada y con mucho que contar.'], ['Ha llovido y han dado cuatro vueltas detrás del coche de seguridad.', '{persona} ha preguntado cuándo empezaba. Había empezado.']),

  plan('restaurantes', 'comidarapida', 'Comida rápida', [5, 90], [12, 3, 4, 1.3, 0.86], ['Una hamburguesa con todo. No te arrepientes de nada.', 'Has compartido patatas con {persona}. Compartir es un decir.'], ['Se han equivocado con el pedido y te has comido lo de otra persona.', 'A {persona} le ha dado un antojo a medianoche. A la una, dolor de barriga.'], { salud: -0.3 }),
  plan('restaurantes', 'economico', 'Restaurante económico', [16, 100], [18, 4, 4, 1.6, 0.84], ['Menú del día, mantel de papel y el mejor guiso del barrio.', 'Has comido de menú con {persona}. Habéis pedido lo mismo y habéis repetido pan.'], ['La sopa estaba fría y la ensalada, tibia.', '{persona} ha encontrado un pelo. Era de color verde.']),
  plan('restaurantes', 'cena', 'Restaurante tradicional', [16, 100], [42, 5, 4, 2.4, 0.88], ['Has cenado a solas en un buen restaurante. Muy buena compañía.', 'Has cenado con {persona} sin prisa, hasta que han empezado a recoger las sillas.'], ['Has esperado hora y media por un plato frío.', 'Has cenado con {persona}. El marisco ha tenido la última palabra.']),
  plan('restaurantes', 'italiano', 'Restaurante italiano', [14, 100], [34, 5, 3, 2.3, 0.87], ['Has mojado pan en la salsa hasta dejar el plato como nuevo.', 'Has cenado en un italiano con {persona}. Habéis discutido por el último trozo de pizza y ha ganado <él|ella>.'], ['La pasta llevaba nata. El dueño ha dicho que era a propósito.', '{persona} se ha manchado la camisa blanca con el primer bocado.']),
  plan('restaurantes', 'japones', 'Restaurante japonés', [14, 100], [48, 5, 3, 2.5, 0.85], ['Has comido con palillos sin que nada saliera volando.', 'Has ido a un japonés con {persona}. El wasabi os ha hecho llorar a la vez.'], ['Has confundido el wasabi con aguacate. Una sola vez.', '{persona} ha pedido pollo empanado en el mejor sitio de pescado de la ciudad.']),
  plan('restaurantes', 'chino', 'Restaurante chino', [14, 100], [26, 5, 3, 2.1, 0.86], ['La mesa giratoria ha dado veinte vueltas y tú has probado de todo.', 'Has cenado en un chino con {persona}. En la galleta ponía algo muy oportuno.'], ['Has pedido «un poco picante». No era un poco.', '{persona} y tú habéis pedido para seis. Erais dos.']),
  plan('restaurantes', 'mexicano', 'Restaurante mexicano', [14, 100], [32, 5, 3, 2.3, 0.86], ['Unos tacos al pastor que te han arreglado la semana.', 'Has cenado en un mexicano con {persona}. Han cantado los mariachis y <él|ella> también.'], ['La salsa roja ha ganado el combate en el primer asalto.', '{persona} ha dicho «esto no pica» y ha pasado media hora bebiendo leche.']),
  plan('restaurantes', 'elegante', 'Restaurante elegante', [18, 100], [98, 6, 2, 3, 0.86], ['Tres copas, cuatro tenedores y una noche para ti.', 'Has invitado a {persona} a un sitio elegante. Os habéis reído del nombre de todos los platos.'], ['Has salido con hambre y con la cartera más ligera.', '{persona} ha devuelto el vino con mucha seguridad. No tenía nada malo.'], { aprende: { carisma: 0.2 } }),
  plan('restaurantes', 'lujo', 'Restaurante de lujo', [18, 100], [240, 7, 2, 4, 0.88], ['Doce platos pequeños y ninguno se olvida. Has saludado al chef.', 'Has llevado a {persona} a uno de los mejores restaurantes del país. En el postre nadie hablaba.'], ['Humo, espuma y una servilleta que resulta que se comía. Has cenado otra vez en casa.', 'En pleno restaurante de lujo, {persona} ha preguntado si había kétchup.'], { aprende: { carisma: 0.3 }, detalle: 'Una noche para recordar' }),

  plan('libre', 'parque', 'Pasar el día en el campo', [3, 100], [12, 8, 4, 2, 0.85], ['Has pasado el día en el campo sin mirar el reloj.', 'Has ido de pícnic con {persona}. Las hormigas también.'], ['Ha llovido desde que has llegado hasta que te has ido.', '{persona} y tú os habéis perdido y habéis cenado galletas en el arcén.'], { salud: 0.8 }),
  plan('libre', 'atracciones', 'Parque de atracciones', [5, 70], [58, 14, 1, 3.2, 0.88], ['Has subido cinco veces a la montaña rusa.', 'Has ido al parque de atracciones con {persona}. En la foto salís con la boca abierta.'], ['Tres horas de cola para noventa segundos de caída.', '{persona} se ha mareado en la primera atracción y habéis pasado la tarde en un banco.'], { momento: 'vacaciones' }),
  plan('libre', 'juegos', 'Tarde de juegos de mesa', [5, 100], [12, 6, 4, 2, 0.86], ['Has organizado una tarde de juegos y has ganado sin hacer trampas.', 'Has pasado la tarde jugando con {persona}. Las reglas de la casa siempre te perjudican.'], ['Nadie ha entendido las reglas.', 'Has jugado con {persona} y el tablero ha acabado en el suelo.'], { momento: 'juego', aprende: { inteligencia: 0.2 } }),
  plan('libre', 'voluntariado', 'Hacer voluntariado', [14, 88], [0, 15, 2, 2.6, 0.92], ['Has repartido comida cada sábado. Ya te llaman por tu nombre.', 'Has hecho voluntariado con {persona}. Os lleváis más de lo que habéis dado.'], ['Ha sido un año duro en el voluntariado: no siempre se puede ayudar.', 'El voluntariado con {persona} os ha enseñado lo que no se ve desde fuera.'], { momento: 'solidario', aprende: { carisma: 0.4, disciplina: 0.3 }, gente: 0.3 }),
  // Un balneario no cansa: devuelve energía.
  plan('libre', 'spa', 'Escaparte a un balneario', [18, 100], [120, -8, 1, 3, 0.92], ['Has flotado en agua caliente hasta olvidar el día que era.', 'Has ido a un balneario con {persona}. Nadie ha mirado el móvil.'], ['El balneario estaba lleno de una despedida de soltero.', 'Has ido al balneario con {persona}, que se ha pasado el día contestando correos.'], { momento: 'descanso', salud: 1 }),
];
const porId = new Map(PLANES.map((p) => [p.id, p]));
export const planPorId = (id: string): FichaPlan => {
  const p = porId.get(id);
  if (!p) throw new Error(`No existe el plan ${id}`);
  return p;
};

/** Con quién se puede ir cuando vais varios. */
export type Grupo = 'grupo:amigos' | 'grupo:familia' | 'grupo:companeros' | 'grupo:todos';
export const GRUPOS: Record<Grupo, { nombre: string; con: string; maximo: number }> = {
  'grupo:amigos': { nombre: 'Con tus amistades', con: 'con tus amistades', maximo: 6 },
  'grupo:familia': { nombre: 'Con tu familia', con: 'con tu familia', maximo: 8 },
  'grupo:companeros': { nombre: 'Con gente del trabajo o de clase', con: 'con gente con la que coincides cada día', maximo: 6 },
  'grupo:todos': { nombre: 'Con todo el mundo', con: 'con todo el mundo', maximo: 20 },
};
export const esGrupo = (con: string | null): con is Grupo => !!con && con in GRUPOS;

/** Cuando vais varios, lo que cuenta es el grupo. */
export const EN_GRUPO: Record<CategoriaPlan, { bien: string[]; mal: string[] }> = {
  fiestas: { bien: ['Os habéis reído hasta tener que salir a respirar.', 'Alguien ha pedido «la última» seis veces.', 'Hay fotos que no van a salir del grupo.'], mal: ['La mitad quería irse y la otra mitad acababa de llegar.', 'Se ha hablado más de adónde ir que de cualquier otra cosa.'] },
  cultura: { bien: ['Cada cual ha entendido una cosa distinta, y eso ha dado para la cena.', 'Habéis aplaudido en los momentos equivocados, todos a la vez.'], mal: ['No había dos asientos juntos y cada cual lo ha visto por su lado.', 'Alguien ha contado el final antes de empezar.'] },
  restaurantes: { bien: ['Habéis juntado cuatro mesas y dos conversaciones.', 'El reparto de la cuenta ha requerido una calculadora y mucha paciencia.', 'Todo se ha pedido para compartir y nadie ha compartido.'], mal: ['La comida ha llegado en cinco tandas y con cinco disculpas.', 'Ha salido un tema de esos que es mejor no sacar en la mesa.'] },
  libre: { bien: ['Habéis vuelto con agujetas de reír.', 'Nadie ha mirado la hora hasta que ha oscurecido.'], mal: ['Ha empezado a llover en cuanto os habéis sentado.', 'Os habéis dividido en dos grupos que llevaban las dos mitades de la comida.'] },
};
/** De vez en cuando sale redondo, o todo lo contrario. */
export const REDONDO: Record<CategoriaPlan, string[]> = {
  fiestas: ['Ha sido una de esas noches que se cuentan durante años.', 'Has acabado subid[o|a] a un escenario. Te han pedido otra.'],
  cultura: ['Has salido con esa sensación de haber visto algo irrepetible.', 'Al terminar, los artistas han bajado a saludar y te han firmado la entrada.'],
  restaurantes: ['Ha sido, sin discusión, la mejor comida de tu vida.', 'La casa ha invitado a todo. Era el aniversario del restaurante.'],
  libre: ['Un día perfecto. De los que hay pocos.', 'Todo ha salido tan bien que da miedo repetirlo.'],
};
export const DESASTRE: Record<CategoriaPlan, { texto: string; animo: number; salud?: number; dinero?: number }[]> = {
  fiestas: [{ texto: 'Te han robado el móvil y la cartera en un descuido.', animo: -4, dinero: 180 }, { texto: 'Ha habido una pelea a tu lado y te has llevado un golpe sin comerlo ni beberlo.', animo: -4, salud: -3 }],
  cultura: [{ texto: 'Las entradas eran falsas. Has tenido que comprarlas otra vez en la puerta.', animo: -3, dinero: 60 }],
  restaurantes: [{ texto: 'Algo de lo que has comido estaba en mal estado: dos días de cama.', animo: -4, salud: -4 }, { texto: 'La cuenta traía una sorpresa: «precio según mercado».', animo: -2, dinero: 90 }],
  libre: [{ texto: 'Te has torcido un tobillo a la vuelta.', animo: -3, salud: -3 }, { texto: 'Al volver al coche, la ventanilla estaba rota.', animo: -4, dinero: 160 }],
};
