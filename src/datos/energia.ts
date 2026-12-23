/**
 * Todos los valores de la energía, juntos para poder ajustarlos sin tocar ninguna regla.
 * La energía va de 0 a 100. Cada año se recupera hasta lo que permitan la edad y la vida que llevas.
 */
export const ENERGIA = {
  /** Lo que recupera alguien sano y descansado, según la edad. Entre dos edades se calcula en línea recta. */
  porEdad: [[0, 100], [35, 100], [50, 92], [65, 80], [80, 60], [100, 42]] as [edad: number, energia: number][],
  /** Por mal que vaya todo, el año empieza al menos con esto. */
  minimo: 15,
  /** Lo que ocupa tu día a día. */
  jornadaCompleta: -25,
  mediaJornada: -12,
  vehiculoPropio: 6,
  estudios: -12,
  estudiarAFondo: -10,
  /** En el trabajo. */
  aFondo: -12,
  negocio: -12,
  variosNegocios: -20,
  hijosPequenos: -12,
  /** Quién lleva la casa cuando se vive en pareja. */
  embarazo: -7,
  casaTuya: -6,
  casaSuya: 4,
  /** El descanso y los hábitos. */
  sueno: [-15, 0, 8] as const,
  ejercicio: [-6, 4, 6] as const,
  adiccionFuerte: -8,
  /** Lo que resta como mucho cada cosa. */
  estres: -12,
  enfermedad: -40,
  /** Quien termina el año por debajo de `agotado` arrastra el cansancio al siguiente. */
  agotado: 10,
  arrastre: -10,
  /** Con la edad o con mala salud, el esfuerzo físico cansa más: hasta este tanto por uno añadido. */
  extraFisico: 0.8,
  /** Con esta baja (de 0 a 1) el cuerpo no permite actividades físicas. */
  bajaSinEsfuerzo: 0.6,
  saludSinEsfuerzo: 22,
};

/** Lo que cuesta cada cosa. */
export const COSTE = {
  aficion: {
    musica: 12, deporte: 17, gimnasio: 14, correr: 14, dibujo: 10, cocina: 12, escritura: 10, manualidades: 13,
    futbol: 18, baloncesto: 18, padel: 15, natacion: 15, ciclismo: 20, artes: 20, yoga: 12, baile: 14,
    tenis: 17, golf: 12, rugby: 20, voleibol: 15, beisbol: 15, boxeo: 20, kickboxing: 20, muaythai: 20, karate: 17, taekwondo: 18, judo: 18, jiujitsu: 18, lucha: 19, karts: 13, motos: 15, esqui: 17,
    teatro: 16, coro: 12, fotografia: 11, lectura: 8, ajedrez: 9, idiomas: 13, videojuegos: 8, astronomia: 9, magia: 10,
    senderismo: 17, huerto: 12, pesca: 11, aves: 9,
    inventos: 12, debate: 10, mercadillo: 11, exploradores: 16,
  } as Record<string, number>,
  viajeCerca: 20,
  viajeLejos: 35,
  accion: {
    jugar: 7, hablar: 3, comoesta: 2, ayudar: 8, pedirayuda: 2, plan: 7, regalo: 7, regalar: 3, consejo: 3, aconsejar: 3, felicitar: 2, animar: 4, agradecer: 2, cumplido: 2, broma: 2, secreto: 3, perdon: 4, discutir: 5,
    cita: 8, cena: 6, cine: 6, paseo: 4, escapada: 12, aniversario: 6, aficion: 6, problemas: 5,
    tiempo: 8, estudios: 7, talento: 5, problema: 5, acto: 5, viajehijo: 14, dinerohijo: 1, libertad: 2, limites: 4,
    recuerdos: 3, cotilleo: 2, debatir: 4, promesa: 2, llamada: 2, cocinar: 5, partida: 4, pelicula: 3, ejercicio: 9, ensenar: 6, aprender: 5, tomaralgo: 4, vuelta: 4, cinejuntos: 5, comerfuera: 5, compras: 6, concierto: 8, excursion: 9,
    abrazo: 1, carta: 3, foto: 1, sorpresa: 7, bailar: 4, desayuno: 2, cuento: 3, parque: 6, paga: 1, mayores: 4, burlarse: 2, ignorar: 0, mentir: 1,
    cuidar: 14, amistad: 3, salir: 4, suegros: 6, convivir: 5, casarse: 6, intimidad: 5, intimidadSin: 5, hijo: 5, aventura: 8, dejaraventura: 4, confesar: 5, volver: 4, custodia: 5, volverjuntos: 5, separarse: 6, romper: 8, bloquear: 0, desbloquear: 0, alejarse: 2,
  } as Record<string, number>,
  conocerGente: 10,
  /** Un plan con toda la clase o con todas tus amistades. */
  quedar: 14,
  entrevista: 6,
  proyecto: 18,
  examenCarnet: 12,
};

/** Cuántas veces al año se puede repetir. Lo que no figura, solo una. */
export const VECES: Record<string, number> = {
  aficion: 3, quedar: 2,
};
/** Acciones con una misma persona en un año. */
export const ACCIONES_POR_PERSONA = 4;
/** Con la pareja y los hijos se comparte más. */
export const ACCIONES_CON_LOS_TUYOS = 6;
/** Lo que rinde la primera vez, la segunda, la tercera… */
export const REPETIDO = [1, 0.55, 0.35, 0.25, 0.2, 0.15];
/** Lo que ilusiona lo primero que haces en el año, lo segundo… */
export const ILUSION = [1, 0.7, 0.45, 0.3, 0.2];
