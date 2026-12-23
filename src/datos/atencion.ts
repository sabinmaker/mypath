/** Pruebas, coberturas y cuidados. Los precios son los de una clínica privada en España. */
export type Prueba = 'analitica' | 'corazon' | 'cribado' | 'imagen' | 'sentidos' | 'genetica';
export interface FichaPrueba { id: Prueba; nombre: string; detalle: string; edad: number; coste: number; ve: string[] }
export const PRUEBAS: FichaPrueba[] = [
  { id: 'analitica', nombre: 'Analítica completa', detalle: 'Azúcar, colesterol, tiroides, riñón e hígado', edad: 16, coste: 80, ve: ['colesterol', 'diabetes1', 'diabetes2', 'tiroides', 'celiaquia', 'rinon', 'higado', 'cirrosis', 'leucemia', 'lupus', 'gota', 'drepanocitosis', 'hemofilia'] },
  { id: 'corazon', nombre: 'Pruebas del corazón', detalle: 'Tensión, electrocardiograma y esfuerzo', edad: 16, coste: 150, ve: ['tension', 'corazon', 'miocardiopatia', 'arritmia', 'epoc'] },
  { id: 'cribado', nombre: 'Detección temprana de cáncer', detalle: 'Las pruebas que tocan por edad y antecedentes', edad: 25, coste: 220, ve: ['mama', 'prostata', 'colon', 'ovario', 'piel', 'vejiga', 'garganta', 'pulmon', 'estomago-c'] },
  { id: 'imagen', nombre: 'Resonancia', detalle: 'Cabeza, espalda y abdomen por dentro', edad: 16, coste: 380, ve: ['cerebro', 'pancreas', 'linfoma', 'rinon-c', 'higado', 'esclerosis', 'demencia', 'parkinson', 'ela', 'epilepsia', 'lumbar', 'artrosis', 'crohn', 'reflujo'] },
  { id: 'sentidos', nombre: 'Vista y oído', detalle: 'Media hora entre letras y pitidos', edad: 16, coste: 60, ve: ['cataratas', 'macular', 'oido'] },
  { id: 'genetica', nombre: 'Estudio genético', detalle: 'Lo que has heredado. Se hace una sola vez', edad: 18, coste: 450, ve: ['miocardiopatia', 'hemofilia', 'fibrosis', 'drepanocitosis'] },
];
export const pruebaPorId = (id: string): FichaPrueba => {
  const p = PRUEBAS.find((x) => x.id === id);
  if (!p) throw new Error(`No existe la prueba ${id}`);
  return p;
};

export type Cobertura = 'normal' | 'completa' | 'ninguna';
export const COSTE_COMPLETA = 650;

/** Lo que tarda en curarse una lesión, de 0 a 100. A partir de 20 impide el esfuerzo físico. */
export const RECUPERACION: Record<string, number> = { fractura: 60, esguince: 38, espalda: 34, quemadura: 18, golpe: 24, muscular: 42, rodilla: 78, trafico: 110, cadera: 115 };

/** Dónde te haces daño y qué suele pasarte. */
export type Lugar = 'deporte' | 'viaje' | 'trabajo';
export const LESIONES_EN: Record<Lugar, { peso: number; id: string; texto: string }[]> = {
  deporte: [
    { peso: 5, id: 'esguince', texto: 'Has apoyado mal el pie entrenando y el tobillo se te ha hinchado como un melón.' },
    { peso: 4, id: 'muscular', texto: 'Has notado un tirón a mitad del entrenamiento. No has podido terminarlo.' },
    { peso: 2, id: 'fractura', texto: 'Una mala caída haciendo deporte te ha dejado con una escayola.' },
    { peso: 1.5, id: 'rodilla', texto: 'La rodilla se te ha ido hacia donde no debía. Te esperan meses de recuperación.' },
  ],
  viaje: [
    { peso: 5, id: 'esguince', texto: 'Te has torcido un tobillo en pleno viaje y has visto media ciudad sentad[o|a].' },
    { peso: 2, id: 'fractura', texto: 'Te has caído y has conocido el hospital local. El personal, encantador.' },
    { peso: 1, id: 'golpe', texto: 'Un golpe tonto en el hotel te ha tenido una noche en observación.' },
  ],
  trabajo: [
    { peso: 4, id: 'espalda', texto: 'Has levantado peso de más en el trabajo y la espalda ha dicho basta.' },
    { peso: 3, id: 'esguince', texto: 'Has resbalado en el trabajo y te has torcido un tobillo.' },
    { peso: 2, id: 'fractura', texto: 'Un accidente en el trabajo te ha dejado con un brazo escayolado.' },
    { peso: 1, id: 'quemadura', texto: 'Te has quemado una mano en el trabajo.' },
  ],
};
/** Accidentes al año por cada persona, según el sector. */
export const PELIGRO_SECTOR: Record<string, number> = { construccion: 0.045, industria: 0.032, tecnicos: 0.03, transporte: 0.03, campo: 0.035, deporte: 0.045, ejercito: 0.035, hosteleria: 0.018, seguridad: 0.02, turismo: 0.012, arte: 0.01, cuidados: 0.014, publico: 0.014, sanidad: 0.012 };

/** Lo que alivia por dentro. No cura nada de golpe: se nota con los meses. */
export type Cuidado = 'hablar' | 'escribir' | 'naturaleza' | 'desconectar' | 'terapia';
export const CUIDADOS: { id: Cuidado; nombre: string; detalle: string; edad: number; energia: number; coste: number; alivio: number; estres: number; textos: string[] }[] = [
  { id: 'hablar', nombre: 'Hablar con alguien de confianza', detalle: 'Con quien mejor te entiende', edad: 6, energia: 4, coste: 0, alivio: 6, estres: -3, textos: ['Has hablado con {persona} hasta que se ha enfriado el café. No ha arreglado nada y lo ha mejorado todo.', '{persona} te ha escuchado sin mirar el reloj ni una vez.'] },
  { id: 'escribir', nombre: 'Escribir cómo te sientes', detalle: 'Un cuaderno y diez minutos', edad: 9, energia: 3, coste: 0, alivio: 3.5, estres: -2, textos: ['Has llenado medio cuaderno. Leído del revés, tenía bastante más sentido.', 'Has puesto por escrito lo que te daba vueltas. En el papel ocupaba menos.'] },
  { id: 'naturaleza', nombre: 'Pasear al aire libre', detalle: 'Sin móvil, a ser posible', edad: 6, energia: 5, coste: 0, alivio: 4, estres: -4, textos: ['Has caminado sin rumbo toda la tarde. Has vuelto con barro y con menos peso.', 'Has encontrado un banco con buenas vistas. Ya es tu banco.'] },
  { id: 'desconectar', nombre: 'Un fin de semana para ti', detalle: 'Teléfono apagado y nada en la agenda', edad: 16, energia: -5, coste: 140, alivio: 6.5, estres: -7, textos: ['Has desaparecido dos días. El mundo te ha guardado el sitio.', 'Has dormido, has comido y no has contestado a nadie. Un éxito.'] },
  { id: 'terapia', nombre: 'Ir a terapia', detalle: 'Unos meses, con un profesional', edad: 14, energia: 7, coste: 700, alivio: 13, estres: -6, textos: ['Has empezado terapia. La primera sesión se te ha hecho larga; la quinta, corta.', 'En terapia has dicho en voz alta algo que llevabas años rodeando.'] },
];
