/** La gala benéfica: tres momentos, una persona que se acerca y un final que depende de cómo hayas estado. Entre corchetes, [si es mujer|si es hombre]. */
import type { Atributo } from './caracter';

export const GALA = { edad: [18, 80] as [number, number], coste: 350, energia: 12, realeza: 0.24 };
export const CAUSAS = ['un hospital infantil', 'becas de música', 'un refugio de animales', 'la investigación de enfermedades raras', 'un comedor social', 'reconstruir una escuela'];

export interface OpcionGala {
  texto: string; detalle: string;
  /** Qué cuenta para que salga bien. Sin nada, siempre pasa lo primero. */
  cuenta?: [Atributo, dificultad: number];
  bien: string; mal?: string;
  /** Cuánto acerca si sale bien. */
  gusta?: number;
  coste?: number;
  /** Se cambia de compañía. */
  otra?: true;
}
export interface MomentoGala { texto: string; opciones: OpcionGala[] }

export const LLEGADA: MomentoGala[] = [
  { texto: 'Te dan una copa, un número de mesa y un folleto: hoy se recauda para {causa}. El salón está lleno y no conoces a casi nadie.', opciones: [
    { texto: 'Presentarte en tu mesa', detalle: 'Son ocho y ya se conocen todos', cuenta: ['carisma', 42], gusta: 1, bien: 'En dos minutos ya te estaban contando la boda de alguien.', mal: 'Has saludado a siete. El octavo era el camarero.' },
    { texto: 'Dar una vuelta por el salón', detalle: 'Con paso de saber adónde vas', cuenta: ['carisma', 46], gusta: 1, bien: 'Has cruzado el salón y más de una cabeza se ha girado.', mal: 'Has cruzado el salón y has acabado en la cocina.' },
    { texto: 'Leer el folleto entero', detalle: 'Así tendrás de qué hablar', cuenta: ['inteligencia', 38], gusta: 1, bien: 'Ya sabes más de la causa que quien da el discurso.', mal: 'Te lo has leído dos veces. Las dos, del revés.' } ] },
  { texto: 'En la puerta hay fotógrafos y una alfombra azul. Hoy se recauda para {causa}.', opciones: [
    { texto: 'Posar con calma', detalle: 'Os verá todo el mundo mañana', cuenta: ['carisma', 48], gusta: 1, bien: 'Has posado como si lo hicieras cada semana.', mal: 'En la foto sales con un ojo cerrado. En las ocho fotos.' },
    { texto: 'Pasar deprisa y sonreír', detalle: 'Nadie se tropieza andando deprisa', bien: 'Has entrado sin que nadie preguntara nada. También es un arte.' },
    { texto: 'Parar a hablar con quien lleva la puerta', detalle: 'Lleva cinco horas de pie', cuenta: ['carisma', 34], gusta: 1, bien: 'Te ha contado quién es quién en el salón. Vale más que la entrada.', mal: 'Has hecho cola detrás de ti sin darte cuenta, y han protestado.' } ] },
  { texto: 'Tu silla está al lado de una columna. Han servido la sopa y está fría. Hoy se recauda para {causa}.', opciones: [
    { texto: 'Comértela sin decir nada', detalle: 'Alguien se fijará', cuenta: ['disciplina', 40], gusta: 1, bien: 'Te la has terminado. Desde otra mesa te han mirado con respeto.', mal: 'La cara que has puesto se ha visto desde el escenario.' },
    { texto: 'Hacer una broma con la sopa', detalle: 'La mesa entera está pensando lo mismo', cuenta: ['carisma', 44], gusta: 1, bien: 'Se ha reído la mesa entera, y la de al lado ha preguntado.', mal: 'La sopa era receta de quien se sienta a tu izquierda.' },
    { texto: 'Cambiarte de silla', detalle: 'Junto a la columna no se ve nada', bien: 'Has encontrado un sitio con vistas a todo el salón.' } ] },
];
export const ENCUENTRO: MomentoGala[] = [
  { texto: '[Una mujer|Un hombre] se ha acercado a tu mesa. Te pregunta si a ti también te ha parecido mala la sopa. Todo el salón [la|le] mira.', opciones: [
    { texto: '[Sacarla|Sacarle] a bailar', detalle: 'Muy directo, y os verá todo el mundo', cuenta: ['carisma', 56], gusta: 2, bien: 'Habéis bailado tres canciones.', mal: 'Has pisado dos veces el mismo pie. No era el tuyo.' },
    { texto: 'Reírte y darle conversación', detalle: 'Podéis pasar así media gala', cuenta: ['carisma', 42], gusta: 1, bien: 'Habéis repasado el menú entero. Con el postre habéis sido crueles.', mal: 'Te has reído muy fuerte justo cuando se callaba la orquesta.' },
    { texto: 'Hablarle de la causa', detalle: 'Hoy se recauda para {causa}', cuenta: ['inteligencia', 46], gusta: 1, bien: 'Sabía del tema bastante más de lo que esperabas, y le ha gustado que preguntaras.', mal: 'Has dado un dato que no era. Te ha corregido con mucha educación.' } ] },
  { texto: 'En la terraza hace frío y solo hay otra persona: [una mujer|un hombre] que intenta quitarse los zapatos sin que se note.', opciones: [
    { texto: 'Quitarte tú también los tuyos', detalle: 'Es una locura pequeña', cuenta: ['carisma', 48], gusta: 2, bien: 'Habéis pasado un rato descalzos hablando de dolor de pies. Ha sido lo mejor de la noche.', mal: 'Tenías un agujero en el calcetín. Muy grande.' },
    { texto: 'Prestarle tu abrigo', detalle: 'Hace tres grados', cuenta: ['carisma', 36], gusta: 1, bien: 'Te lo ha devuelto media hora después, templado y con las gracias.', mal: 'Has olvidado qué llevabas en el bolsillo. Eran canapés.' },
    { texto: 'Hacer como que miras las estrellas', detalle: 'Es noche nublada', cuenta: ['creatividad', 44], gusta: 1, bien: 'Te has inventado tres constelaciones. Te ha pedido una cuarta.', mal: '«Está nublado», te ha dicho.' } ] },
  { texto: 'Alguien ha volcado una copa sobre tu manga. Es [una mujer|un hombre], y tres personas corren hacia vosotros con servilletas.', opciones: [
    { texto: 'Decir que combina con el traje', detalle: 'Quitarle importancia', cuenta: ['carisma', 46], gusta: 2, bien: 'Se ha echado a reír y ha mandado a las tres personas a paseo.', mal: 'Nadie ha entendido la broma y te han traído un paño más grande.' },
    { texto: 'Preguntarle si está bien', detalle: 'Se ha puesto [blanca|blanco]', cuenta: ['carisma', 38], gusta: 1, bien: 'Hacía tiempo que nadie se lo preguntaba. Os habéis sentado un rato.', mal: 'Has preguntado a la vez que las otras tres personas.' },
    { texto: 'Enseñarle a quitar la mancha', detalle: 'Hay un truco', cuenta: ['inteligencia', 40], gusta: 1, bien: 'Agua fría y paciencia. Habéis hecho una demostración completa.', mal: 'Ahora la mancha es más grande y es verde.' } ] },
  { texto: 'La persona que tenía que dar las gracias se ha puesto mala. [Una mujer|Un hombre] te pasa un papel: «¿Me ayudas con esto? Salgo en cuatro minutos».', opciones: [
    { texto: 'Escribirle el final', detalle: 'Le falta la última frase', cuenta: ['creatividad', 46], gusta: 2, bien: 'Tu frase ha sido la más aplaudida. Te ha mirado al decirla.', mal: 'Tu letra no se entendía. Ha improvisado, y mejor.' },
    { texto: 'Calmar sus nervios', detalle: 'Respira muy deprisa', cuenta: ['carisma', 40], gusta: 1, bien: 'Ha salido respirando hondo. Al volver ha venido directamente a tu mesa.', mal: 'Le has contado la vez que te desmayaste. No ha ayudado.' },
    { texto: 'Salir también al escenario', detalle: 'Entre dos da menos miedo', cuenta: ['carisma', 54], gusta: 2, bien: 'Habéis dado las gracias a medias y ha parecido ensayado.', mal: 'Has aplaudido tú tu propia frase.' } ] },
];
/** Se puede dejar esa compañía por otra. */
export const A_LO_TUYO: OpcionGala = { texto: 'Seguir a lo tuyo', detalle: 'Hay más gente interesante en la sala. Podrás hablar con otra persona', otra: true, bien: 'Has sonreído y has seguido tu camino.' };
export const CIERRE: MomentoGala[] = [
  { texto: 'Empieza la subasta. Sale un paraguas sin ningún valor, y [ella|él] te mira con una ceja levantada.', opciones: [
    { texto: 'Pujar por el paraguas', detalle: 'Todo va a la causa', coste: 900, gusta: 2, bien: 'El paraguas es tuyo. El aplauso ha sido enorme y el paraguas, no.' },
    { texto: 'Inventar la historia del paraguas', detalle: 'Al oído', cuenta: ['creatividad', 48], gusta: 2, bien: 'Según tú, el paraguas ha sobrevivido a dos divorcios. Todavía os estáis riendo.', mal: 'Era el paraguas de su abuela.' },
    { texto: 'Aplaudir a quien puja', detalle: 'Es gratis', gusta: 0, bien: 'Lo ha comprado un señor muy contento. Tú también lo estabas, por él.' } ] },
  { texto: 'Suena la última canción de la noche. La pista se queda casi vacía y [ella|él] sigue ahí.', opciones: [
    { texto: 'Bailar aunque no sepas', detalle: 'Queda poca gente mirando', cuenta: ['carisma', 46], gusta: 2, bien: 'Bailáis mal los dos, y al mismo ritmo.', mal: 'Has girado hacia el lado contrario y has saludado a una columna.' },
    { texto: 'Contarle algo tuyo', detalle: 'Algo de verdad', cuenta: ['carisma', 44], gusta: 2, bien: 'Le has contado algo que no cuentas nunca, y te ha contado algo peor.', mal: 'Has empezado por el principio. El principio era largo.' },
    { texto: 'Recordarle el nombre de la canción', detalle: 'Lo tienes en la punta de la lengua', cuenta: ['inteligencia', 44], gusta: 1, bien: 'Lo has dicho a la primera. Llevaba toda la noche buscándolo.', mal: 'No era esa. Tampoco la siguiente.' } ] },
  { texto: 'Se ha ido la luz en todo el salón. Se oye una bandeja, un «perdón» y [su voz|su voz] muy cerca.', opciones: [
    { texto: 'Encender la linterna del móvil', detalle: 'Y mirar por dónde pisáis', cuenta: ['disciplina', 38], gusta: 1, bien: 'Habéis sacado a doce personas hasta el pasillo. Os han dado las gracias en tres idiomas.', mal: 'Te quedaba un uno por ciento de batería.' },
    { texto: 'Seguir hablando a oscuras', detalle: 'Como si nada', cuenta: ['carisma', 42], gusta: 2, bien: 'A oscuras se habla mejor. Cuando ha vuelto la luz, os ha dado un poco de pena.', mal: 'Llevabas un rato hablando con otra persona.' },
    { texto: 'Ponerte a cantar', detalle: 'Alguien tiene que hacerlo', cuenta: ['carisma', 58], gusta: 2, bien: 'A la segunda estrofa cantaba el salón entero.', mal: 'Ha vuelto la luz justo en la nota más alta.' } ] },
  { texto: 'Quien organiza pide a alguien que cuente en un minuto por qué ha venido. [Ella|Él] te da un codazo suave.', opciones: [
    { texto: 'Salir y contarlo', detalle: 'Un minuto, delante de trescientas personas', cuenta: ['carisma', 54], gusta: 2, bien: 'Has hablado cuarenta segundos y han donado durante cuarenta minutos.', mal: 'Has empezado bien y has terminado dando las gracias a tu dentista.' },
    { texto: 'Donar algo más', detalle: 'Sin decirlo', coste: 700, gusta: 2, bien: 'Lo has dejado en un sobre. [Ella|Él] lo ha visto y no ha dicho nada.' },
    { texto: 'Empujar a otra persona', detalle: 'Con cariño', cuenta: ['carisma', 40], gusta: 1, bien: 'Ha salido la señora de tu mesa y ha estado maravillosa.', mal: 'Has empujado a quien organiza.' } ] },
];

/** La que organiza la familia real: aquí lo que se gana es dinero para la causa y cariño para la Casa. */
export const PROPIA: MomentoGala[][] = [
  [ { texto: 'La gala es tuya y se recauda para {causa}. Falta decidir quién se sienta en las primeras mesas.', opciones: [
      { texto: 'Quien trabaja en la causa', detalle: 'Son los que saben de qué va', gusta: 2, bien: 'En la primera mesa se sentaban dos celadores y una bióloga. Los donantes han ido a hablar con ellos.' },
      { texto: 'Quien más dinero puede dar', detalle: 'Se llenan las cajas y se habla de ello', cuenta: ['carisma', 50], gusta: 2, bien: 'Han competido entre ellos a ver quién daba más. Tú has mirado el techo.', mal: 'Han comido mucho y han dado poco.' },
      { texto: 'Gente famosa', detalle: 'Traerá cámaras', cuenta: ['carisma', 48], gusta: 2, bien: 'Han venido todos y nadie ha hablado de su ropa. Casi nadie.', mal: 'Dos no se hablaban y estaban juntos.' } ] },
    { texto: 'Organizas una gala para {causa}. La cocina pregunta qué se cena.', opciones: [
      { texto: 'Lo mismo que se come allí', detalle: 'Un guiso sencillo', gusta: 2, bien: 'Trescientas personas con traje comiendo lentejas. Se ha entendido todo.' },
      { texto: 'Un menú de estrella', detalle: 'Impresiona y sale caro', cuenta: ['inteligencia', 46], gusta: 1, bien: 'Lo ha regalado la cocinera, y se ha dicho.', mal: 'La cena ha costado más que lo del primer año de la causa.' },
      { texto: 'Bocadillos, y que se pueda bailar', detalle: 'Rompe con todo', cuenta: ['carisma', 46], gusta: 2, bien: 'Es la primera gala de la que nadie se ha querido ir.', mal: 'Hay fotos de tu tía con mostaza.' } ] } ],
  [ { texto: 'Te toca hablar. Tienes el discurso escrito y a una niña de la causa sentada en la primera fila.', opciones: [
      { texto: 'Leer el discurso', detalle: 'Está bien escrito', gusta: 1, bien: 'Lo has leído sin equivocarte. Han aplaudido lo justo.' },
      { texto: 'Pasarle el micrófono a la niña', detalle: 'Si ella quiere', cuenta: ['carisma', 40], gusta: 2, bien: 'Ha dicho cuatro frases. No ha quedado una servilleta seca.', mal: 'Ha contado que aquí la sopa está más rica que tú de simpática la gente. Más o menos.' },
      { texto: 'Hablar sin papel', detalle: 'Dos minutos', cuenta: ['carisma', 54], gusta: 2, bien: 'Has contado por qué te importa. Se ha notado que era verdad.', mal: 'Has dicho mal el nombre de la causa. Dos veces.' } ] } ],
  [ { texto: 'La noche acaba y falta poco para llegar a lo que os habíais propuesto.', opciones: [
      { texto: 'Poner tú lo que falta', detalle: 'De tu dinero', coste: 5000, gusta: 3, bien: 'Lo has puesto tú y has pedido que no se diga. Se ha dicho.' },
      { texto: 'Subastar algo de palacio', detalle: 'Un sillón muy incómodo', cuenta: ['creatividad', 44], gusta: 2, bien: 'El sillón se ha vendido por una barbaridad. Ya nadie volverá a sentarse en él.', mal: 'El sillón no era vuestro. Era del Estado.' },
      { texto: 'Dar las gracias y cerrar', detalle: 'Ya es mucho', gusta: 1, bien: 'Has dado las gracias mesa por mesa. Son cuarenta mesas.' } ] },
    { texto: 'Al final de la gala hay periodistas en la puerta. Preguntan cuánto ha costado la fiesta.', opciones: [
      { texto: 'Dar la cifra exacta', detalle: 'Al céntimo', gusta: 2, bien: 'Has dado la cifra y también la de lo recaudado. No ha habido más preguntas.' },
      { texto: 'Hablar solo de lo recaudado', detalle: 'Es verdad, pero no es la respuesta', cuenta: ['carisma', 56], gusta: 1, bien: 'Lo has contado tan bien que se les ha olvidado la pregunta.', mal: 'Han titulado con la pregunta.' },
      { texto: 'Invitarles a pasar', detalle: 'Queda tarta', cuenta: ['carisma', 46], gusta: 2, bien: 'Han cenado tarde y han escrito bien.', mal: 'Uno ha contado las botellas.' } ] } ],
];
