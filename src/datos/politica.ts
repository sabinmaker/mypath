import type { Atributo, Habilidad } from './caracter';

/** Política inventada: los partidos no existen ni se parecen a ninguno real. Las ideas se cuentan en general, sin juzgarlas. */
export type Ideologia = 'socialdemocracia' | 'liberalismo' | 'conservadurismo' | 'ecologismo' | 'socialismo' | 'tradicionalismo' | 'centrismo' | 'regionalismo';
export const IDEOLOGIAS: Record<Ideologia, { nombre: string; programa: string[]; color: string; peso: number }> = {
  socialdemocracia: { nombre: 'Socialdemocracia', color: '#c2574a', peso: 10, programa: ['Más plazas de guardería', 'Reforzar la sanidad pública', 'Subir el salario mínimo', 'Alquileres asequibles', 'Becas para quien las necesite'] },
  liberalismo: { nombre: 'Liberalismo', color: '#d9a441', peso: 8, programa: ['Premiar el ahorro', 'Menos papeleo para abrir un negocio', 'Más libertad para elegir colegio', 'Facilitar el comercio', 'Una administración más pequeña'] },
  conservadurismo: { nombre: 'Conservadurismo', color: '#3f6fa3', peso: 10, programa: ['Más seguridad en las calles', 'Ayudas a las familias', 'Cuentas públicas equilibradas', 'Apoyo a las empresas de siempre', 'Cambios despacio y con cuidado'] },
  ecologismo: { nombre: 'Ecologismo', color: '#5b9455', peso: 5, programa: ['Más árboles y menos asfalto', 'Transporte público barato', 'Energía limpia', 'Proteger ríos y montes', 'Comida de cerca en los colegios'] },
  socialismo: { nombre: 'Socialismo', color: '#a33f5c', peso: 5, programa: ['Más empresas públicas', 'Repartir mejor la riqueza', 'Vivienda pública para todos', 'Más derechos para quien trabaja', 'Transporte gratuito'] },
  tradicionalismo: { nombre: 'Tradicionalismo', color: '#7d5a44', peso: 4, programa: ['Cuidar las costumbres', 'Apoyo al campo', 'Proteger las fiestas populares', 'Más peso de los pueblos', 'Mantener las instituciones de siempre'] },
  centrismo: { nombre: 'Centrismo', color: '#7a7fb8', peso: 5, programa: ['Acuerdos entre todos', 'Una administración que funcione', 'Educación sin cambios cada año', 'Cuentas claras', 'Reformas poco a poco'] },
  regionalismo: { nombre: 'Regionalismo', color: '#3f9a94', peso: 3, programa: ['Decidir más cosas desde aquí', 'Cuidar la lengua y la cultura locales', 'Mejores trenes para la región', 'Fiestas y mercados locales', 'Que el dinero se quede cerca'] },
};
/** Objetos y sitios cotidianos: nada que recuerde a una formación de verdad. */
export const NOMBRES_PARTIDO = ['Partido del Almendro', 'Alianza del Campanario', 'Partido de la Brújula', 'Unión del Farol', 'Partido del Faro', 'Plataforma del Puente', 'Partido de la Veleta', 'Agrupación del Molino', 'Partido del Reloj', 'Alianza de la Orilla', 'Partido de la Cometa', 'Unión de la Colina', 'Partido del Paraguas', 'Círculo del Banco de Piedra', 'Partido de la Encina Alta', 'Alianza del Tranvía', 'Partido de la Tetera', 'Unión del Balcón', 'Partido del Ancla', 'Plataforma del Mirador', 'Partido de la Linterna', 'Agrupación del Sauce', 'Partido del Tejado', 'Unión de la Noria'];

export type AccionPolitica = 'reunion' | 'calle' | 'discurso' | 'entrevista' | 'debate' | 'propuesta' | 'contactos';
export interface FichaPolitica {
  id: AccionPolitica; nombre: string; detalle: string; energia: number; porAnio: number; prueba: { de: Atributo | Habilidad; dificultad: number };
  /** Lo que da si sale bien y si sale mal: apoyo de la gente y peso en el partido. */
  bien: [apoyo: number, peso: number]; mal: [apoyo: number, peso: number];
  /** Solo durante una campaña. */ campana?: true;
  textos: { bien: string[]; mal: string[] };
}
export const ACCIONES_POLITICAS: FichaPolitica[] = [
  { id: 'reunion', nombre: 'Ir a las reuniones del partido', detalle: 'Ganas peso dentro del partido', energia: 6, porAnio: 3, prueba: { de: 'social', dificultad: 28 }, bien: [0, 7], mal: [0, 2],
    textos: { bien: ['La reunión ha durado cuatro horas y has salido en dos comisiones. Vas bien.', 'Has ayudado a que dos personas que no se hablan firmen el mismo papel.'], mal: ['Se ha discutido hora y media el orden del día. Mañana se discute el resto.'] } },
  { id: 'calle', nombre: 'Hablar con los vecinos', detalle: 'La gente te conoce', energia: 9, porAnio: 3, prueba: { de: 'carisma', dificultad: 48 }, bien: [5, 1], mal: [1, 0],
    textos: { bien: ['Has hablado con medio barrio. Sabes el nombre de todos los perros y de casi todos los dueños.', 'Una vecina te ha contado su problema con una farola. Lo has apuntado, y se ha notado que lo apuntabas.'], mal: ['Llovía y has repartido ideas bajo un paraguas. Se han llevado, sobre todo, el paraguas.'] } },
  { id: 'discurso', nombre: 'Dar un discurso', detalle: 'Si convence, sube mucho tu apoyo', energia: 10, porAnio: 2, prueba: { de: 'carisma', dificultad: 58 }, bien: [8, 4], mal: [-4, -1],
    textos: { bien: ['Has dejado los papeles y has hablado mirando a la gente. Ha habido silencio, y luego muchísimo ruido.', 'Te han aplaudido antes de que acabaras. Has tenido que improvisar el final.'], mal: ['Se te han mezclado los folios y has saludado dos veces. La segunda, a otra ciudad.'] } },
  { id: 'entrevista', nombre: 'Dar una entrevista', detalle: 'Te escucha mucha gente, para bien o para mal', energia: 7, porAnio: 2, prueba: { de: 'inteligencia', dificultad: 58 }, bien: [6, 2], mal: [-5, -1],
    textos: { bien: ['Has contestado a la pregunta que te hacían, y al presentador se le ha caído el bolígrafo.'], mal: ['Has dicho una frase larguísima y han publicado solo la mitad. La mitad mala.'] } },
  { id: 'debate', nombre: 'Participar en un debate', detalle: 'Solo en campaña. Puede cambiarlo todo', energia: 12, porAnio: 2, prueba: { de: 'inteligencia', dificultad: 62 }, bien: [10, 3], mal: [-6, -2], campana: true,
    textos: { bien: ['Has ganado el debate sin levantar la voz. Los demás la habían gastado toda.'], mal: ['Te han hecho una pregunta sobre el precio del pan y has tardado nueve segundos en contestar. Los han contado.'] } },
  { id: 'propuesta', nombre: 'Preparar una propuesta', detalle: 'Da prestigio y peso en el partido', energia: 11, porAnio: 2, prueba: { de: 'disciplina', dificultad: 54 }, bien: [2, 8], mal: [0, 2],
    textos: { bien: ['Tu propuesta va en el programa, en la página once, con una errata y todo.'], mal: ['Has escrito cuarenta páginas y te han pedido un resumen. Del resumen, una frase.'] } },
  { id: 'contactos', nombre: 'Buscar apoyos', detalle: 'Contactos y donaciones para la campaña', energia: 8, porAnio: 2, prueba: { de: 'negocios', dificultad: 32 }, bien: [3, 5], mal: [0, 1],
    textos: { bien: ['Has conseguido que tres asociaciones te apoyen. Entre ellas no se soportan.'], mal: ['Has comido con mucha gente importante. Has pagado tú.'] } },
];
export const politicaPorId = (id: AccionPolitica) => ACCIONES_POLITICAS.find((a) => a.id === id)!;

/** Lo que hace falta para aspirar a cada cargo. El orden es el de los puestos del oficio `politico`. */
export const CARGOS: { peso: number; edad: number; urnas: 'local' | 'general' | null; pide: string; antes: number[] }[] = [
  { peso: 12, edad: 18, urnas: 'local', pide: 'Un poco de peso en tu partido', antes: [] },
  { peso: 34, edad: 21, urnas: 'local', pide: 'Haber sido concejal o mucho peso en tu partido', antes: [0] },
  { peso: 36, edad: 21, urnas: 'general', pide: 'Peso en tu partido', antes: [] },
  { peso: 52, edad: 25, urnas: null, pide: 'Que tu partido gobierne y cuente contigo', antes: [1, 2] },
  { peso: 66, edad: 30, urnas: 'general', pide: 'Haber sido parlamentario, alcalde o ministro', antes: [1, 2, 3] },
  { peso: 60, edad: 40, urnas: 'general', pide: 'Una larga carrera y el respeto de casi todos', antes: [2, 3, 4] },
];
/** Lo que cobra un concejal, en euros de España: no da para vivir de ello. */
export const DIETAS = 5200;

export const ESCANDALOS: { id: string; texto: string; gravedad: number }[] = [
  { id: 'gastos', texto: 'Un periódico publica unas facturas de comidas a tu nombre que nadie sabe explicar.', gravedad: 2 },
  { id: 'primo', texto: 'Se ha sabido que un contrato público acabó en la empresa de un familiar tuyo.', gravedad: 3 },
  { id: 'titulo', texto: 'Alguien ha mirado tu currículum y dice que uno de los cursos no aparece por ninguna parte.', gravedad: 2 },
  { id: 'microfono', texto: 'Un micrófono abierto ha recogido lo que de verdad piensas de tus votantes.', gravedad: 1 },
  { id: 'mensajes', texto: 'Han salido a la luz unos mensajes en los que te burlabas de tu propio partido.', gravedad: 1 },
];
export const MEDIDAS: { texto: string; opciones: [string, string][] }[] = [
  { texto: 'Hay dinero para una sola cosa este año. ¿En qué lo gastas?', opciones: [['escuelas', 'Arreglar las escuelas'], ['calles', 'Arreglar las calles'], ['ahorrar', 'Guardarlo por si acaso']] },
  { texto: 'Quieren construir en un parque muy querido. Dicen que traerá trabajo.', opciones: [['construir', 'Dar permiso'], ['parque', 'Proteger el parque'], ['preguntar', 'Preguntar a los vecinos']] },
  { texto: 'Los trabajadores del transporte van a la huelga y la ciudad está parada.', opciones: [['ceder', 'Aceptar lo que piden'], ['negociar', 'Sentarte a negociar'], ['aguantar', 'Esperar a que se cansen']] },
  { texto: 'Una medida tuya divide a tu propio partido.', opciones: [['seguir', 'Seguir adelante'], ['cambiar', 'Cambiarla para que quepan todos'], ['retirar', 'Retirarla']] },
];
