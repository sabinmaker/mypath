/**
 * Todos los valores de la energía, juntos para poder ajustarlos sin tocar ninguna regla.
 * La energía va de 0 a 100. Cada año se recupera hasta lo que permitan la edad y la vida que llevas.
 */
export const ENERGIA = {
  /** Lo que recupera alguien sano y descansado, según la edad. Entre dos edades se calcula en línea recta. */
  porEdad: [[0, 100], [30, 100], [40, 92], [50, 85], [60, 78], [70, 70], [80, 65]] as [edad: number, energia: number][],
  /** Por mal que vaya todo, el año empieza al menos con esto. Con una enfermedad grave puede bajar más. */
  minimo: 60,
  minimoGrave: 35,
  /** Desde esta baja (de 0 a 1) o por debajo de `saludSinEsfuerzo`, la enfermedad es grave; desde `bajaQueSeNota`, ya no estás sano. */
  bajaGrave: 0.5,
  bajaQueSeNota: 0.15,
  /** El día a día no cansa a quien es joven y está sano. Empieza a notarse a la primera edad y del todo a la segunda. */
  empiezaANotarse: [30, 40] as const,
  /** De lo que ocupa el día a día, la parte que se nota, y lo máximo que resta entre todo. */
  parteDelDia: 0.25,
  topeDelDia: 10,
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
  sueno: [-8, 0, 4] as const,
  ejercicio: [-3, 3, 4] as const,
  adiccionFuerte: -8,
  /** Lo que resta como mucho cada cosa. */
  estres: -8,
  enfermedad: -40,
  /** Quien termina el año por debajo de `agotado` arrastra el cansancio al siguiente. */
  agotado: 10,
  arrastre: -5,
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
    escalada: 18, surf: 18, patinaje: 15, hipica: 15, ceramica: 11, costura: 10, dj: 12,
    inventos: 12, debate: 10, mercadillo: 11, exploradores: 16,
  } as Record<string, number>,
  viajeCerca: 20,
  viajeLejos: 35,
  /** Salir a conocer gente nueva. El trato con quien ya conoces no gasta energía: lo limitan las veces al año. */
  conocerGente: 10,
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
