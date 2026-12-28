import { op, type Lance } from './lances';

/**
 * Lo que os hacéis dos personas que no se soportan. `puntos` mueve la rivalidad (más es peor), `respeto` tu trabajo y `riesgo` lo que se acuerda la gente.
 * Los textos los protagoniza `{persona}`.
 */
export const LANCES_TRABAJO: Lance[] = [
  { id: 'merito', texto: 'En la reunión, {persona} ha presentado tu idea como si fuera suya. Todo el mundo aplaude.', opciones: [
    op('Decirlo allí mismo', ['Lo has dicho con calma y con las fechas delante. {persona} no ha sabido dónde meterse.', { felicidad: 5, respeto: 6, puntos: 8 }], { prueba: ['carisma', 50], mal: ['Ha sonado a pataleta. {persona} te ha dado las gracias «por tu aportación».', { felicidad: -6, respeto: -5, puntos: 10 }] }),
    op('Guardar pruebas y hablar con tu jefe', ['Tu jefe ha tomado nota. La próxima vez, tu nombre irá el primero.', { felicidad: 2, respeto: 4, puntos: 4 }]),
    op('Dejarlo pasar', ['Nadie se ha dado cuenta. Tú, cada noche durante una semana.', { felicidad: -4, puntos: 1 }]),
  ] },
  { id: 'ascenso', texto: 'Hay un ascenso y solo dos nombres en la lista: el tuyo y el de {persona}.', opciones: [
    op('Trabajar más que nadie', ['Te lo has llevado tú. {persona} te ha felicitado con los dientes apretados.', { felicidad: 8, respeto: 12, puntos: 10 }], { prueba: ['disciplina', 55], mal: ['Se lo han dado a {persona}. Ahora firma tus vacaciones.', { felicidad: -9, respeto: -3, puntos: 12 }] }),
    op('Contar en la empresa lo que sabes', ['Ha salido a la luz lo de aquella vez y {persona} se ha caído de la lista. No duermes del todo bien.', { felicidad: -1, respeto: 6, puntos: 18, reputacion: -4 }]),
    op('Retirarte de la lista', ['Has dicho que no te interesaba. {persona} ha brindado por ti, mirándote.', { felicidad: -6, puntos: -4 }]),
  ] },
  { id: 'queja', texto: 'Te han llamado de Personal. Alguien ha puesto una queja sobre ti, y solo hay una persona que escriba «inadmisible» tres veces.', opciones: [
    op('Defenderte con hechos', ['Tenías correos, fechas y testigos. La queja ha acabado en la papelera.', { felicidad: 3, respeto: 3, puntos: 6 }], { prueba: ['inteligencia', 45], mal: ['Has perdido los nervios a mitad de frase. Constará en tu expediente.', { felicidad: -6, respeto: -8, puntos: 8 }] }),
    op('Poner tú otra queja', ['Ahora hay dos quejas y un mediador que se lleva las manos a la cabeza.', { respeto: -4, puntos: 12 }]),
    op('Ir a hablarlo en persona', ['Habéis hablado diez minutos en la escalera. No sois amigos, pero la ha retirado.', { felicidad: 2, puntos: -14 }], { prueba: ['carisma', 55], mal: ['Ha sonreído y ha dicho que no sabe de qué le hablas.', { felicidad: -4, puntos: 5 }] }),
  ] },
  { id: 'proyecto', texto: 'Os han puesto a {persona} y a ti en el mismo proyecto. Tres meses, un despacho y una sola ventana.', opciones: [
    op('Tragar y sacarlo adelante', ['Ha salido muy bien, y eso os fastidia un poco a los dos.', { felicidad: 2, respeto: 8, puntos: -12 }], { prueba: ['disciplina', 45], mal: ['Habéis pasado más tiempo discutiendo por la calefacción que trabajando.', { felicidad: -5, respeto: -6, puntos: 7 }] }),
    op('Repartirlo y no veros', ['Dos mitades que no encajaban del todo, entregadas a tiempo.', { respeto: 1 }]),
    op('Pedir que te cambien', ['Te han cambiado. {persona} se ha quedado con la ventana.', { felicidad: -1, respeto: -3, puntos: 2 }]),
  ] },
  { id: 'cafe', texto: '{persona} está contando algo en la sala del café. Al entrar tú, se calla todo el mundo.', opciones: [
    op('Preguntar qué tiene tanta gracia', ['Silencio. Luego, una excusa. Luego, nadie más se ha reído con {persona}.', { felicidad: 3, puntos: 5 }], { prueba: ['carisma', 45], mal: ['«Nada, cosas nuestras». Te has ido con el café a medio hacer.', { felicidad: -4, puntos: 4 }] }),
    op('Hacer como si nada', ['Te has servido un café. Muy despacio.', { felicidad: -2 }]),
    op('Contar tú algo peor', ['La sala del café tiene desde hoy dos bandos.', { felicidad: 1, puntos: 12, reputacion: -2 }]),
  ] },
];
export const LANCES_CALLE: Lance[] = [
  { id: 'rumor', texto: 'Alguien está contando por ahí una versión muy fea de una historia tuya. Todo apunta a {persona}.', opciones: [
    op('Contar la verdad a quien te importa', ['Quienes te conocen se han reído del rumor. El resto se cansará.', { felicidad: 1, puntos: 2 }]),
    op('Pagarle con la misma moneda', ['Ahora circulan dos historias. La tuya está mejor contada.', { felicidad: 2, puntos: 13, reputacion: -3 }]),
    op('Plantarte en su puerta', ['No ha negado nada. Tampoco lo ha repetido desde entonces.', { felicidad: 3, puntos: 4 }], { prueba: ['carisma', 50], mal: ['Ha acabado a gritos, con los vecinos asomados.', { felicidad: -5, puntos: 12, reputacion: -2 }] }),
  ] },
  { id: 'boda-ajena', texto: 'Estás en la fiesta de unos conocidos y, en tu misma mesa, la tarjeta de al lado lleva el nombre de {persona}.', opciones: [
    op('Cambiar las tarjetas', ['Has cenado con una tía abuela encantadora. {persona}, con los niños.', { felicidad: 4, puntos: 2 }]),
    op('Sentarte y hablar del tiempo', ['Cuatro platos y ni una mala palabra. Alguien debería daros un premio.', { felicidad: -1, puntos: -9 }]),
    op('Irte pronto', ['Has dicho que te dolía la cabeza. A los diez minutos era verdad.', { felicidad: -3, puntos: 1 }]),
  ] },
  { id: 'triunfo', texto: 'A {persona} le va estupendamente, y la vida se está encargando de que te enteres: ya te lo han contado cuatro personas.', opciones: [
    op('Alegrarte, aunque cueste', ['Has dicho «me alegro» y casi ha sido verdad. Pesa menos.', { felicidad: 2, puntos: -8 }]),
    op('Usarlo como gasolina', ['Llevas un mes trabajando como si hubiera un marcador.', { felicidad: 1, respeto: 6, puntos: 4 }]),
    op('Mirar su perfil a las dos de la mañana', ['Cuarenta minutos. Una foto de 2019. Casi le das a «me gusta».', { felicidad: -5, puntos: 5 }]),
  ] },
  { id: 'caida', texto: '{persona} lo está pasando mal de verdad. Podrías ayudar con una llamada. También podrías no hacer nada.', opciones: [
    op('Hacer la llamada', ['No te ha dado las gracias. Pero una semana después te ha saludado por la calle.', { felicidad: 4, puntos: -22, reputacion: 3 }]),
    op('No hacer nada', ['Has cambiado de canal. Has vuelto a pensarlo al acostarte.', { felicidad: -1 }]),
    op('Asegurarte de que se entere todo el mundo', ['Se ha enterado todo el mundo. También de quién lo ha contado.', { felicidad: -2, puntos: 16, reputacion: -7 }]),
  ] },
  { id: 'coche', texto: 'Tu coche, o el que llevabas hoy, tiene un arañazo de punta a punta. Al otro lado de la calle, {persona} mira el móvil con mucho interés.', opciones: [
    op('Preguntarle a la cara', ['No lo ha reconocido, pero te ha llegado un sobre sin nombre con el dinero del taller.', { felicidad: 2, puntos: 3 }], { prueba: ['carisma', 55], mal: ['«Demuéstralo». Y no puedes.', { felicidad: -5, puntos: 9, dinero: -250 }] }),
    op('Pagar el arreglo y olvidarlo', ['Lo has arreglado. Olvidarlo ha costado algo más.', { felicidad: -3, dinero: -250, puntos: 2 }]),
  ] },
  { id: 'paz', texto: 'Han pasado años. {persona} te para por la calle y dice, sin mirarte del todo: «¿Tú te acuerdas de por qué empezó esto?».', opciones: [
    op('Decirle que no, y que ya da igual', ['Os habéis reído los dos a la vez. Es la primera vez.', { felicidad: 7, puntos: -45 }]),
    op('Decirle que sí, y contárselo', ['Lo has contado con detalle. Ha escuchado hasta el final, y eso ya es algo.', { felicidad: 1, puntos: -12 }], { prueba: ['carisma', 45], mal: ['Cada uno recordaba una historia distinta. Habéis vuelto a empezar.', { felicidad: -5, puntos: 10 }] }),
    op('Seguir andando', ['No te has girado. Has notado que se quedaba mirando desde la acera.', { felicidad: -2, puntos: 4 }]),
  ] },
];
