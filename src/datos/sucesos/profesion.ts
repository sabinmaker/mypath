import { elige, pasa, type FichaSuceso } from './fichas';

/** Lo que pasa en el trabajo, por cuenta propia, en un cuartel y en política. */
export const PROFESION: FichaSuceso[] = [
  elige('prof-conflicto', 20, 66, '{persona} y tú lleváis semanas sin poneros de acuerdo, y ya se nota en todo el equipo.', [
    [{ texto: 'Invitarle a un café y hablarlo', prueba: { de: 'carisma', dificultad: 26 } }, [1, 'Resulta que los dos estabais cansados de lo mismo. Os habéis reído y todo.', { cercania: 13, felicidad: 4, rendimiento: 3 }], [1, 'El café ha acabado frío y la conversación, también.', { cercania: -4, felicidad: -3 }]],
    ['Pedir que os separen de mesa', [1, 'Ahora os separan tres mesas y una planta de plástico. Funciona.', { cercania: -5, felicidad: 1 }]],
    ['Contárselo a quien manda', [1, 'Han tomado nota y han puesto orden. El equipo también ha tomado nota.', { cercania: -13, rendimiento: 2 }], [1, 'Os han dicho que lo arregléis como adultos.', { cercania: -9, rendimiento: -3, felicidad: -3 }]],
  ], { con: 'companeroTrabajo', repetirTras: 9 }),
  elige('prof-favoritismo', 21, 64, 'Han dado el mejor encargo del año a {persona}, y todo el mundo sabe que come los jueves con quien decide.', [
    [{ texto: 'Pedir el siguiente encargo', prueba: { de: 'carisma', dificultad: 52 } }, [1, 'Te han prometido el próximo, y esta vez ha sido verdad.', { rendimiento: 6, felicidad: 4, prestigio: 2 }], [1, 'Te han dicho que lo tendrán en cuenta. Lo han dicho mirando el reloj.', { felicidad: -4 }]],
    ['Felicitarle y seguir a lo tuyo', [1, 'Le has felicitado. Se ha puesto <colorado|colorada> y te ha contado cómo lo consiguió.', { cercania: 7 }]],
    ['Hacer correr el comentario', [1, 'El comentario ha dado la vuelta a la oficina y ha vuelto a tu mesa con tu nombre.', { cercania: -12, reputacion: -4, felicidad: -3 }]],
  ], { con: 'companeroTrabajo', si: 'empresaPrivada', repetirTras: 12 }),
  pasa('prof-apoyo', 20, 66, 'Tenías una semana imposible y {persona} se ha quedado a ayudarte sin que se lo pidieras.', { con: 'companeroTrabajo', cercania: 10, felicidad: 4, repetirTras: 8 }),
  elige('prof-rival', 22, 60, 'Hay un puesto libre por encima del tuyo y {persona} también lo quiere.', [
    ['Trabajar más que nadie este año', [2, 'Han visto quién apagaba la luz cada noche.', { rendimiento: 10, energia: -8, cercania: -3 }], [1, 'Has trabajado como nunca y han congelado el puesto.', { rendimiento: 5, energia: -8, felicidad: -4 }]],
    ['Hablarlo y competir limpio', [1, 'Os habéis dado la mano. Gane quien gane, invita a cenar.', { cercania: 8, rendimiento: 3 }]],
    ['Contar sus errores a quien decide', [1, 'Ha funcionado a medias: ya no se fían ni de <él|ella> ni de ti.', { cercania: -20, rendimiento: -2, reputacion: -6 }], [1, 'Le han descartado. Sabe quién ha sido.', { cercania: -26, rendimiento: 5 }]],
  ], { con: 'companeroTrabajo', si: 'empresaPrivada', repetirTras: 12 }),
  elige('prof-ascensor', 22, 64, 'Coincides en el ascensor con {persona}, que dirige la empresa. Quedan siete pisos.', [
    [{ texto: 'Contarle una idea', prueba: { de: 'carisma', dificultad: 56 } }, [1, 'Se ha bajado en tu piso para que acabaras de contársela.', { cercania: 12, prestigio: 3, felicidad: 6 }], [1, 'Has empezado por el final y se han abierto las puertas.', { felicidad: -3 }]],
    ['Hablar del tiempo', [1, 'Habéis coincidido en que ha refrescado. Es un principio.', { cercania: 3 }]],
    ['Mirar el móvil', [1, 'Has mirado el móvil con muchísima atención. Estaba apagado.', { felicidad: -1 }]],
  ], { con: 'directivo', repetirTras: 10 }),
  elige('prof-cliente', 20, 66, '{persona}, que lleva años siendo cliente, te pide un favor fuera de las normas.', [
    ['Hacérselo', [2, 'Ha salido bien y se lo cuenta a todo el mundo, que era justo lo que no debía hacer.', { cercania: 11, rendimiento: 2 }], [1, 'Se ha sabido, y te han leído las normas en voz alta.', { cercania: 6, rendimiento: -9, felicidad: -4 }]],
    ['Explicarle por qué no puedes', [1, 'Lo ha entendido y te ha respetado un poco más.', { cercania: 3, caracter: ['sincero', 1] }]],
    ['Buscar otra manera de ayudarle', [1, 'Has encontrado un camino dentro de las normas. Ha tardado el triple y ha valido la pena.', { cercania: 9, rendimiento: 3, energia: -5 }]],
  ], { con: 'cliente', repetirTras: 9 }),
  elige('prof-aprendiz', 26, 66, '{persona}, que está a tu cargo, ha cometido un error que os puede costar caro.', [
    ['Dar la cara por <él|ella>', [1, 'Has dicho que era cosa del equipo. No lo va a olvidar nunca.', { cercania: 17, rendimiento: -3, habilidad: ['liderazgo', 2] }]],
    ['Arreglarlo con <él|ella> paso a paso', [1, 'Habéis tardado dos días y ahora sabe hacerlo mejor que tú.', { cercania: 9, rendimiento: 3, energia: -6, habilidad: ['liderazgo', 3] }]],
    ['Dejar que asuma las consecuencias', [1, 'Lo ha pasado mal y ha aprendido. Contigo habla lo justo.', { cercania: -12 }]],
  ], { con: 'aCargo', repetirTras: 8 }),
  pasa('prof-jefe-comida', 28, 66, 'Tu equipo te ha regalado una taza: «[El mejor jefe|La mejor jefa] del año». Has decidido que es un cumplido.', { si: 'mandas', felicidad: 5 }),
  elige('prof-caza', 24, 60, 'Te escribe alguien que busca gente para otra empresa. «Solo un café», dice.', [
    ['Tomar ese café', [2, 'El café ha durado dos horas y ha acabado en propuesta.', { externa: true, felicidad: 3 }], [1, 'Buscaban otro perfil, pero han apuntado tu nombre.', { prestigio: 1 }]],
    ['Decir que ahora no', [1, 'Has contestado que estás bien donde estás. Al escribirlo, has comprobado que era casi verdad.', { felicidad: 2 }]],
    ['Recomendar a alguien que lo necesita', [1, 'Has pasado el contacto a una persona que estaba sin trabajo. Le han llamado.', { reputacion: 4, felicidad: 4, caracter: ['generoso', 1] }]],
  ], { si: ['empresaPrivada', 'prestigioso'], repetirTras: 9, peso: 1.5 }),
  elige('prof-charla', 28, 70, 'Te invitan a contar tu experiencia delante de trescientas personas de tu profesión.', [
    [{ texto: 'Aceptar y prepararlo bien', prueba: { de: 'carisma', dificultad: 52 } }, [1, 'Han tomado apuntes. ¡Apuntes! Luego se ha formado una cola para saludarte.', { prestigio: 7, felicidad: 8, energia: -6, reputacion: 3 }], [1, 'Se ha estropeado el proyector y has contado las fotos de memoria.', { prestigio: 1, felicidad: -3, energia: -6 }]],
    ['Proponer a alguien de tu equipo', [1, 'Le ha cambiado la carrera, y todavía te lo recuerda.', { reputacion: 3, felicidad: 3 }]],
    ['Decir que no', [1, 'Has dicho que no. Trescientas personas han escuchado a otra.', {}]],
  ], { si: ['trabaja', 'prestigioso'], repetirTras: 12 }),
  elige('prof-mal-cuerpo', 30, 64, 'Llevas semanas yendo a trabajar con mala cara. Hasta el conserje te ha preguntado.', [
    ['Pedir unos días y descansar', [1, 'Has dormido una semana entera. El trabajo te ha esperado, con intereses.', { salud: 4, felicidad: 3, rendimiento: -3, energia: 8 }]],
    ['Ir al médico', [2, 'Te han mandado descanso y menos café. Te ha dolido más lo del café.', { salud: 3, felicidad: 1 }], [1, 'Los análisis han salido bien. El cansancio, dice, tiene nombre: tu horario.', { felicidad: -1, salud: 1 }]],
    ['Aguantar hasta vacaciones', [1, 'Has llegado a vacaciones y te has puesto [malo|mala] el primer día.', { salud: -5, felicidad: -4, rendimiento: 2 }], [1, 'Se te ha pasado solo, a ratos.', { salud: -2 }]],
  ], { si: ['trabaja', 'enfermo'], repetirTras: 7, peso: 3 }),
  elige('prof-idea-robada', 24, 62, 'Una empresa de la competencia ha sacado algo idéntico a lo que tú propusiste hace un año.', [
    ['Recordárselo a tu empresa', [1, 'Han sacado del cajón tu propuesta y, esta vez, la han leído.', { rendimiento: 5, prestigio: 3, felicidad: 3 }], [1, 'Han dicho que no recordaban la propuesta. Era un cajón muy hondo.', { felicidad: -5 }]],
    ['Escribir a esa empresa', [1, 'Han contestado con mucha amabilidad y con una oferta.', { externa: true }], [2, 'No han contestado.', { felicidad: -2 }]],
    ['Reírte y contarlo en la cena', [1, 'Lo cuentas tan bien que te piden que lo repitas.', { felicidad: 3 }]],
  ], { si: 'empresaPrivada' }),
  pasa('prof-jubilado-vuelve', 66, 82, 'Te han llamado de tu antiguo trabajo porque nadie sabía dónde estaba una carpeta. Sabías dónde estaba.', { si: 'jubilado', felicidad: 5 }),

  // Por cuenta propia
  elige('auto-moroso', 20, 76, 'Un cliente lleva cuatro meses sin pagarte. Siempre está «a punto».', [
    [{ texto: 'Llamarle hasta que pague', prueba: { de: 'disciplina', dificultad: 50 } }, [1, 'Ha pagado para dejar de oír tu voz.', { dinero: ['Factura atrasada', 900], felicidad: 4 }], [1, 'Ha cambiado de número.', { felicidad: -6 }]],
    ['Proponerle pagar a plazos', [1, 'Te va pagando poco a poco. Muy poco, y muy a poco.', { dinero: ['Factura atrasada', 500] }]],
    ['Darlo por perdido', [1, 'Has aprendido a pedir una parte por adelantado. Ha sido un curso caro.', { felicidad: -4, habilidad: ['negocios', 3] }]],
  ], { si: 'autonomo', repetirTras: 7, peso: 2 }),
  pasa('auto-boca', 20, 78, 'Una clienta contenta te ha recomendado a su familia, que es enorme.', { si: 'autonomo', prestigio: 3, felicidad: 5, dinero: ['Encargos nuevos', 450], repetirTras: 8, peso: 1.6 }),
  pasa('auto-pijama', 20, 70, 'Has hecho una reunión importante con camisa y pantalón de pijama. Te has levantado a por agua.', { si: 'autonomo', felicidad: 2, peso: 1.4 }),

  // Uniforme
  pasa('mil-paquete', 18, 58, 'Te ha llegado un paquete de casa: calcetines, embutido y una nota que has guardado en la cartera.', { si: 'militar', felicidad: 6, peso: 3, repetirTras: 6 }),
  elige('mil-novato', 22, 58, 'Alguien recién llegado a tu unidad quiere dejarlo la primera semana.', [
    ['Contarle tu primera semana', [1, 'Se ha reído por primera vez en días. Al final se ha quedado.', { felicidad: 5, habilidad: ['liderazgo', 2], rendimiento: 2 }]],
    ['Ayudarle a preparar los papeles', [1, 'Se ha ido contento. Meses después te ha escrito desde su panadería.', { felicidad: 3 }]],
    ['Decirle que aguante', [1, 'Ha aguantado, con los dientes apretados.', { rendimiento: 1 }], [1, 'Se ha marchado sin despedirse.', { felicidad: -2 }]],
  ], { si: 'militar', peso: 2.5, repetirTras: 9 }),
  pasa('mil-desfile', 18, 58, 'Te ha tocado desfilar un día de agosto. Has descubierto músculos nuevos y todos sudaban.', { si: 'militar', felicidad: 1, atributos: { disciplina: 0.5 }, peso: 2 }),

  // Política
  elige('pol-invita', 19, 62, '{persona} se ha metido en un partido y te anima a acompañarle a una reunión.', [
    ['Ir y apuntarte', [1, 'Has ido por curiosidad y has salido con un carné y una tarea.', { partido: true, cercania: 7, felicidad: 3 }]],
    ['Ir solo a escuchar', [1, 'Has escuchado tres horas. Has aprendido lo que es una enmienda, por desgracia.', { cercania: 4, atributos: { inteligencia: 0.5 } }]],
    ['Decirle que la política no es lo tuyo', [1, 'Lo ha entendido y te ha enviado el folleto igualmente.', { cercania: -1 }]],
  ], { con: 'amigo', si: 'sinPartido', repetirTras: 18 }),
  elige('pol-fama', 30, 64, 'Un partido quiere que alguien con buen nombre entre en su lista, y ha pensado en ti.', [
    ['Aceptar', [1, 'Tu nombre abre los periódicos locales. Han escrito mal el segundo apellido.', { partido: true, apoyo: 14, felicidad: 4 }]],
    ['Ofrecerte a ayudar sin aparecer', [1, 'Has ayudado con el programa. Reconoces una coma tuya.', { reputacion: 2, prestigio: 2 }]],
    ['Decir que no', [1, 'Has dicho que no con mucha educación. Han llamado al siguiente de la lista.', {}]],
  ], { si: ['sinPartido', 'buenaFama'], repetirTras: 15, peso: 1.4 }),
  elige('pol-campana', 18, 70, 'Tu partido busca a alguien para organizar la campaña del barrio. Hay mucho que hacer y nadie levanta la mano.', [
    ['Levantar la mano', [2, 'Has pegado carteles hasta la medianoche. Ahora te conoce hasta el del quiosco.', { apoyo: 7, energia: -8, felicidad: 3, habilidad: ['liderazgo', 2] }], [1, 'Ha llovido toda la campaña y los carteles han quedado abstractos.', { apoyo: 2, energia: -8, felicidad: -2 }]],
    ['Ofrecerte para una sola tarde', [1, 'La tarde ha durado tres semanas.', { apoyo: 3, energia: -4 }]],
    ['Mirar al suelo', [1, 'El suelo de la sede necesita un arreglo.', {}]],
  ], { si: 'politico', repetirTras: 6, peso: 3 }),
  pasa('pol-vecina', 18, 75, 'Una vecina te ha parado para darte las gracias por algo que hizo otro partido. Has dicho que de nada.', { si: 'politico', apoyo: 3, felicidad: 3, peso: 2.5, repetirTras: 9 }),
];
