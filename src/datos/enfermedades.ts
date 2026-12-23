/** Lo que aumenta el riesgo. Su valor es por cuánto lo multiplica en el peor caso. */
export type Factor = 'tabaco' | 'alcohol' | 'sedentario' | 'comida' | 'sueno' | 'estres' | 'animo' | 'higiene';
export type TipoEnfermedad = 'grave' | 'cronica' | 'mental' | 'leve' | 'lesion';

export interface FichaEnfermedad {
  id: string;
  nombre: string;
  tipo: TipoEnfermedad;
  /** Casos nuevos por cada mil personas y año: [edad, casos]. Fuera de esas edades, el valor más cercano. */
  tasa: [edad: number, casos: number][];
  desde: number;
  hasta: number;
  /** Lo que notas antes de saber qué es. En lo leve y las lesiones, lo que ocurre. */
  texto: string;
  /** Puntos de salud y ánimo que quita mientras dura. */
  salud: number;
  animo: number;
  /** Parte del año sin poder trabajar. */
  baja: number;
  sexo?: 'hombre' | 'mujer';
  /** Cómo se nombra si acaba con alguien. */
  causa?: string;
  /** Riesgo anual de morir cuando ya está bastante desarrollada (38 de 100). */
  mortal: number;
  /** Riesgo de morir el día en que aparece. Estas se descubren siempre en el acto. */
  agudo?: number;
  /** Cuánto empeora al año sin tratar, de 0 a 100. */
  ritmo: number;
  /** Probabilidad anual de curarse con tratamiento y sin él. */
  cura: number;
  sola: number;
  /** Cuánto ayuda el tratamiento, de 0 a 1. */
  trata: number;
  /** Lo que cuesta al año tratarla en la sanidad privada. */
  privada: number;
  tratamiento: string;
  /** Multiplica el riesgo si la tuvo tu padre, tu madre o un hermano. */
  herencia: number;
  factores: Partial<Record<Factor, number>>;
  /** Si no se controla, favorece estas otras. */
  agrava: string[];
  /** Puntos de salud que se pierden para siempre. */
  secuela?: [nombre: string, puntos: number];
  /** Si se puede operar: lo que cuesta, la probabilidad de que salga bien y si la cura del todo. */
  opera?: { nombre: string; coste: number; exito: number; cura: boolean };
  /** Probabilidad de acabar en el hospital cuando aparece. */
  ingreso?: number;
}

type Extra = Partial<Omit<FichaEnfermedad, 'id' | 'nombre' | 'tipo' | 'tasa' | 'texto'>>;
const ficha = (tipo: TipoEnfermedad, base: Extra) => (id: string, nombre: string, tasa: FichaEnfermedad['tasa'], texto: string, extra: Extra = {}): FichaEnfermedad => ({
  id, nombre, tipo, tasa, texto, desde: tasa[0]![0], hasta: 120, salud: 5, animo: 3, baja: 0, mortal: 0, ritmo: 0, cura: 0, sola: 0, trata: 1, privada: 0,
  tratamiento: 'Tratamiento', herencia: 1, factores: {}, agrava: [], ...base, ...extra,
});

const cancer = ficha('grave', { salud: 26, animo: 14, baja: 0.8, ritmo: 30, privada: 14_000, tratamiento: 'Cirugía y quimioterapia', herencia: 1.8 });
const grave = ficha('grave', { salud: 20, animo: 10, baja: 0.6, ritmo: 12, privada: 6500 });
const cronica = ficha('cronica', { salud: 6, animo: 2, ritmo: 8, privada: 600, tratamiento: 'Medicación diaria' });
const mental = ficha('mental', { salud: 5, animo: 16, ritmo: 8, cura: 0.6, sola: 0.22, baja: 0.25, privada: 2600, tratamiento: 'Terapia' });
const leve = ficha('leve', { salud: 5, animo: 2, baja: 0.03 });
const lesion = ficha('lesion', { salud: 8, animo: 4, baja: 0.2 });

export const ENFERMEDADES: FichaEnfermedad[] = [
  cancer('mama', 'cáncer de mama', [[28, 0.1], [45, 1.7], [60, 2.5], [80, 2.8]], 'Te has notado un bulto en el pecho.', { sexo: 'mujer', causa: 'un cáncer de mama', mortal: 0.07, cura: 0.24, ritmo: 24 }),
  cancer('prostata', 'cáncer de próstata', [[48, 0.3], [65, 5.5], [80, 8]], 'Te levantas varias veces cada noche para ir al baño.', { sexo: 'hombre', causa: 'un cáncer de próstata', mortal: 0.045, cura: 0.22, ritmo: 14, salud: 16 }),
  cancer('pulmon', 'cáncer de pulmón', [[38, 0.1], [60, 1.8], [75, 4.2]], 'Llevas meses con una tos que no se va.', { causa: 'un cáncer de pulmón', mortal: 0.38, cura: 0.08, ritmo: 38, factores: { tabaco: 14 } }),
  cancer('colon', 'cáncer de colon', [[35, 0.1], [60, 1.7], [75, 4], [85, 5]], 'Has perdido peso sin proponértelo y no digieres bien.', { causa: 'un cáncer de colon', mortal: 0.16, cura: 0.18, factores: { comida: 1.9, alcohol: 1.7, sedentario: 1.4 } }),
  cancer('estomago-c', 'cáncer de estómago', [[40, 0.05], [65, 0.5], [80, 1.4]], 'Llevas semanas con ardor y sin poder terminar el plato.', { causa: 'un cáncer de estómago', mortal: 0.22, cura: 0.13, factores: { comida: 1.8, tabaco: 1.6 } }),
  cancer('higado', 'cáncer de hígado', [[42, 0.03], [65, 0.5], [80, 1]], 'Te notas el vientre hinchado y la piel de un color raro.', { causa: 'un cáncer de hígado', mortal: 0.4, cura: 0.08, ritmo: 36, factores: { alcohol: 7 } }),
  cancer('vejiga', 'cáncer de vejiga', [[45, 0.1], [65, 1.2], [82, 3]], 'Has visto sangre al ir al baño.', { causa: 'un cáncer de vejiga', mortal: 0.09, cura: 0.24, salud: 18, factores: { tabaco: 5 } }),
  cancer('ovario', 'cáncer de ovario', [[30, 0.05], [60, 0.7], [80, 0.8]], 'Tienes la barriga hinchada y molestias que no se van.', { sexo: 'mujer', causa: 'un cáncer de ovario', mortal: 0.2, cura: 0.14 }),
  cancer('garganta', 'cáncer de garganta', [[40, 0.08], [65, 0.9], [80, 1]], 'Llevas dos meses ronc[o|a] y te cuesta tragar.', { causa: 'un cáncer de garganta', mortal: 0.15, cura: 0.18, factores: { tabaco: 6, alcohol: 4 } }),
  cancer('rinon-c', 'cáncer de riñón', [[40, 0.08], [65, 0.8], [80, 1.2]], 'Te duele un costado y estás más cansad[o|a] de lo normal.', { causa: 'un cáncer de riñón', mortal: 0.13, cura: 0.2, factores: { tabaco: 1.8 } }),
  cancer('piel', 'melanoma', [[18, 0.04], [50, 0.15], [75, 0.3]], 'Un lunar de la espalda ha cambiado de forma.', { causa: 'un cáncer de piel', mortal: 0.06, cura: 0.4, salud: 12, tratamiento: 'Cirugía' }),
  cancer('pancreas', 'cáncer de páncreas', [[42, 0.04], [65, 0.6], [80, 1.3]], 'Tienes un dolor sordo en la espalda y se te ha ido el hambre.', { causa: 'un cáncer de páncreas', mortal: 0.75, cura: 0.03, ritmo: 45, factores: { tabaco: 2, alcohol: 1.6 } }),
  cancer('leucemia', 'leucemia', [[0, 0.05], [10, 0.04], [40, 0.05], [70, 0.7]], 'Te salen moratones sin haberte dado ningún golpe.', { causa: 'una leucemia', mortal: 0.13, cura: 0.24, herencia: 1.2, tratamiento: 'Quimioterapia' }),
  cancer('linfoma', 'linfoma', [[14, 0.05], [40, 0.12], [70, 0.8]], 'Tienes un bulto en el cuello y sudas por las noches.', { causa: 'un linfoma', mortal: 0.09, cura: 0.26, herencia: 1.2, tratamiento: 'Quimioterapia' }),
  cancer('cerebro', 'tumor cerebral', [[4, 0.03], [40, 0.05], [65, 0.12]], 'Los dolores de cabeza son cada vez más fuertes.', { causa: 'un tumor cerebral', mortal: 0.35, cura: 0.08, ritmo: 35, herencia: 1.1 }),
  grave('infarto', 'infarto de corazón', [[32, 0.1], [50, 1.1], [65, 3], [80, 6]], 'Has sufrido un infarto.', { causa: 'un infarto', agudo: 0.16, mortal: 0.05, cura: 0.5, ritmo: 8, herencia: 1.6, factores: { tabaco: 3.2, sedentario: 1.7, comida: 1.8, estres: 1.5, alcohol: 1.4 }, secuela: ['Corazón delicado', 3], tratamiento: 'Operación y rehabilitación' }),
  grave('ictus', 'ictus', [[38, 0.1], [60, 1.2], [75, 4.5], [85, 9]], 'Has sufrido un ictus.', { causa: 'un ictus', agudo: 0.17, mortal: 0.05, cura: 0.4, ritmo: 6, herencia: 1.4, factores: { tabaco: 2.2, sedentario: 1.5, comida: 1.4, alcohol: 1.8 }, secuela: ['Secuelas de un ictus', 6], baja: 0.95, tratamiento: 'Rehabilitación' }),
  grave('corazon', 'insuficiencia cardíaca', [[50, 0.3], [70, 3], [85, 14]], 'Te falta el aire al subir un tramo de escaleras.', { causa: 'un fallo del corazón', mortal: 0.13, trata: 0.7, privada: 2400, factores: { tabaco: 1.8, sedentario: 1.5, alcohol: 1.6 }, tratamiento: 'Medicación y controles', opera: { nombre: 'Operarte del corazón', coste: 19_000, exito: 0.6, cura: false } }),
  grave('cirrosis', 'cirrosis', [[32, 0.01], [60, 0.1]], 'Tienes la piel amarillenta y el vientre hinchado.', { causa: 'una cirrosis', mortal: 0.2, cura: 0.03, trata: 0.75, factores: { alcohol: 70 }, tratamiento: 'Medicación y nada de alcohol' }),
  grave('epoc', 'EPOC', [[42, 0.1], [65, 1], [80, 2]], 'Te ahogas al caminar deprisa.', { causa: 'una enfermedad pulmonar', mortal: 0.09, trata: 0.65, ritmo: 9, salud: 14, animo: 6, baja: 0.3, privada: 1800, factores: { tabaco: 16 }, tratamiento: 'Inhaladores' }),
  grave('rinon', 'enfermedad renal', [[45, 0.1], [70, 0.8], [85, 1.8]], 'Se te hinchan las piernas y el cansancio no se te quita.', { causa: 'un fallo de los riñones', mortal: 0.13, trata: 0.75, cura: 0.05, tratamiento: 'Diálisis', opera: { nombre: 'Recibir un trasplante', coste: 38_000, exito: 0.7, cura: true } }),
  grave('demencia', 'alzhéimer', [[58, 0.2], [70, 2.5], [80, 14], [90, 36]], 'Olvidas nombres que has sabido toda la vida.', { causa: 'un alzhéimer', mortal: 0.1, trata: 0.35, ritmo: 13, baja: 1, privada: 3000, herencia: 1.8, factores: { sedentario: 1.3 }, tratamiento: 'Medicación y estimulación' }),
  grave('parkinson', 'párkinson', [[45, 0.05], [70, 1.2], [85, 2.4]], 'Te tiembla una mano cuando la tienes quieta.', { causa: 'complicaciones del párkinson', mortal: 0.06, trata: 0.6, ritmo: 8, baja: 0.5, privada: 2400, herencia: 1.4, tratamiento: 'Medicación y fisioterapia' }),
  grave('ela', 'ELA', [[38, 0.012], [65, 0.06]], 'Se te caen las cosas de las manos.', { causa: 'una ELA', mortal: 0.45, trata: 0.2, ritmo: 28, baja: 1, tratamiento: 'Cuidados especializados' }),
  grave('esclerosis', 'esclerosis múltiple', [[18, 0.04], [35, 0.09], [55, 0.02], [70, 0]], 'Se te duerme media pierna y ves borroso algunos días.', { causa: 'complicaciones de la esclerosis múltiple', mortal: 0.01, trata: 0.75, ritmo: 7, salud: 12, baja: 0.35, privada: 5000, tratamiento: 'Medicación' }),
  grave('meningitis', 'meningitis', [[0, 0.05], [5, 0.02], [18, 0.015], [45, 0.004]], 'Una meningitis te ha llevado a la UCI.', { causa: 'una meningitis', agudo: 0.1, mortal: 0, cura: 0.95, sola: 0.9, secuela: ['Pérdida de oído', 3], tratamiento: 'Antibióticos' }),

  cronica('tension', 'hipertensión', [[28, 2], [50, 18], [70, 32]], 'Te zumban los oídos y te cansas más que antes.', { herencia: 1.6, factores: { comida: 1.9, sedentario: 1.7, alcohol: 1.5, estres: 1.4 }, agrava: ['infarto', 'ictus', 'corazon', 'rinon'] }),
  cronica('colesterol', 'colesterol alto', [[32, 5], [55, 17], [75, 12]], 'No notas nada raro, pero hace mucho que no te haces una analítica.', { salud: 3, animo: 0, herencia: 1.8, factores: { comida: 2.4, sedentario: 1.7 }, agrava: ['infarto', 'ictus'] }),
  cronica('diabetes1', 'diabetes tipo 1', [[2, 0.18], [12, 0.3], [30, 0.06], [60, 0.01]], 'Tienes sed a todas horas y has adelgazado mucho.', { salud: 9, animo: 5, herencia: 3, causa: 'complicaciones de la diabetes', mortal: 0.02, ritmo: 20, tratamiento: 'Insulina', agrava: ['infarto', 'rinon'] }),
  cronica('diabetes2', 'diabetes tipo 2', [[32, 0.6], [55, 7], [75, 11]], 'Tienes mucha sed y las heridas te tardan en cerrar.', { salud: 9, causa: 'complicaciones de la diabetes', mortal: 0.01, herencia: 2, factores: { comida: 2.8, sedentario: 2.2 }, agrava: ['infarto', 'ictus', 'rinon'] }),
  cronica('asma', 'asma', [[2, 8], [10, 4], [30, 1.5], [60, 1]], 'Silbas al respirar, sobre todo por las noches.', { sola: 0.04, herencia: 2, causa: 'un ataque de asma', mortal: 0.0008, factores: { tabaco: 1.6 }, tratamiento: 'Inhaladores' }),
  cronica('alergia', 'alergia al polen', [[4, 12], [25, 6], [50, 1]], 'Cada primavera es una cadena de estornudos.', { salud: 2, animo: 2, sola: 0.05, cura: 0.06, herencia: 1.8, privada: 350, ritmo: 3, tratamiento: 'Antihistamínicos' }),
  cronica('artrosis', 'artrosis', [[42, 3], [60, 20], [75, 34]], 'Las rodillas te avisan de la lluvia antes que el telediario.', { salud: 6, animo: 4, baja: 0.05, trata: 0.7, factores: { sedentario: 1.5, comida: 1.3 }, tratamiento: 'Fisioterapia', opera: { nombre: 'Ponerte una prótesis', coste: 11_000, exito: 0.85, cura: true } }),
  cronica('tiroides', 'hipotiroidismo', [[22, 1.6], [50, 4]], 'Tienes frío siempre y te pesa el cuerpo.', { animo: 5, herencia: 2 }),
  cronica('celiaquia', 'celiaquía', [[2, 0.9], [30, 0.3], [70, 0.1]], 'Después de comer pan te encuentras fatal.', { herencia: 4, tratamiento: 'Dieta sin gluten' }),
  cronica('migrana', 'migraña', [[11, 4], [30, 5], [50, 1.2]], 'Hay días en que la luz te parte la cabeza en dos.', { salud: 3, animo: 7, baja: 0.06, sola: 0.05, herencia: 2, factores: { sueno: 1.8, estres: 1.6 } }),
  cronica('epilepsia', 'epilepsia', [[1, 0.7], [30, 0.3], [75, 1.2]], 'Te has quedado en blanco varias veces y no recuerdas nada.', { salud: 7, animo: 6, sola: 0.05, cura: 0.08, causa: 'una crisis epiléptica', mortal: 0.002, baja: 0.05 }),
  cronica('crohn', 'enfermedad de Crohn', [[14, 0.14], [30, 0.2], [60, 0.08]], 'Tu barriga lleva meses sin dar tregua.', { salud: 11, animo: 7, baja: 0.1, trata: 0.8, privada: 2200, herencia: 3, factores: { tabaco: 1.8 } }),
  cronica('artritis', 'artritis reumatoide', [[28, 0.25], [60, 0.8]], 'Te levantas con las manos rígidas.', { salud: 9, animo: 7, baja: 0.1, trata: 0.75, privada: 2000, herencia: 1.8, factores: { tabaco: 1.8 } }),
  cronica('osteoporosis', 'osteoporosis', [[50, 3], [70, 18]], 'Has menguado casi dos centímetros.', { sexo: 'mujer', salud: 4, animo: 1, factores: { sedentario: 1.8, tabaco: 1.5 }, agrava: ['cadera'] }),
  cronica('apnea', 'apnea del sueño', [[34, 1.6], [60, 4]], 'Roncas como un tractor y te despiertas sin haber descansado.', { salud: 6, animo: 5, tratamiento: 'Máquina para dormir', factores: { comida: 2.2, alcohol: 1.5 }, agrava: ['infarto', 'tension'] }),
  cronica('lumbar', 'hernia discal', [[27, 2], [50, 5], [75, 3]], 'Un calambre te baja desde la espalda hasta el pie.', { salud: 7, animo: 6, baja: 0.2, sola: 0.15, cura: 0.35, privada: 1800, tratamiento: 'Fisioterapia', opera: { nombre: 'Operarte de la espalda', coste: 9500, exito: 0.75, cura: true }, factores: { sedentario: 1.7 } }),

  grave('miocardiopatia', 'miocardiopatía hereditaria', [[10, 0.03], [30, 0.05], [60, 0.04]], 'El corazón se te acelera sin haber corrido.', { causa: 'una miocardiopatía', mortal: 0.03, trata: 0.8, ritmo: 7, salud: 12, animo: 7, baja: 0.25, privada: 1900, herencia: 40, agrava: ['corazon'], tratamiento: 'Medicación y controles', opera: { nombre: 'Implantar un desfibrilador', coste: 21_000, exito: 0.8, cura: false } }),
  grave('fibrosis', 'fibrosis quística', [[0, 0.12], [1, 0.05], [2, 0]], 'Desde pequeñ[o|a] te cuesta respirar y no coges peso.', { hasta: 2, causa: 'una fibrosis quística', mortal: 0.02, trata: 0.8, ritmo: 7, salud: 15, animo: 5, baja: 0.25, privada: 5200, herencia: 60, tratamiento: 'Medicación y fisioterapia respiratoria' }),
  grave('lupus', 'lupus', [[14, 0.03], [30, 0.07], [60, 0.03]], 'Te duelen las articulaciones y el sol te deja manchas en la cara.', { causa: 'complicaciones del lupus', mortal: 0.008, trata: 0.8, ritmo: 7, salud: 12, animo: 8, baja: 0.25, privada: 2600, herencia: 5, factores: { estres: 1.4 }, tratamiento: 'Medicación' }),
  cronica('hemofilia', 'hemofilia', [[0, 0.07], [1, 0.03], [2, 0]], 'Cualquier golpe te deja un moratón enorme.', { hasta: 2, sexo: 'hombre', salud: 7, animo: 4, herencia: 80, privada: 3800, tratamiento: 'Medicación preventiva', baja: 0.05 }),
  cronica('drepanocitosis', 'anemia falciforme', [[0, 0.06], [1, 0.03], [2, 0]], 'Te cansas mucho y tienes días de dolor sin motivo.', { hasta: 2, salud: 9, animo: 6, herencia: 60, privada: 2400, baja: 0.1, tratamiento: 'Medicación y controles', causa: 'complicaciones de una anemia falciforme', mortal: 0.004 }),
  cronica('arritmia', 'arritmia', [[45, 0.5], [65, 5], [85, 14]], 'A veces el corazón te da un vuelco y tarda en volver a su sitio.', { salud: 6, animo: 4, herencia: 1.6, factores: { alcohol: 1.7, sedentario: 1.3 }, agrava: ['ictus', 'corazon'], opera: { nombre: 'Corregir la arritmia', coste: 9000, exito: 0.7, cura: true } }),
  cronica('gota', 'gota', [[32, 0.6], [60, 4]], 'Te has despertado con el dedo gordo del pie ardiendo.', { salud: 4, animo: 4, baja: 0.03, herencia: 2, factores: { alcohol: 2.2, comida: 1.9 } }),
  cronica('reflujo', 'reflujo', [[22, 4], [50, 9]], 'Cada cena te sube por la garganta en cuanto te acuestas.', { salud: 3, animo: 4, sola: 0.1, cura: 0.15, ritmo: 4, factores: { comida: 2.2, estres: 1.5, tabaco: 1.4 }, tratamiento: 'Medicación y cambios en la dieta' }),
  cronica('psoriasis', 'psoriasis', [[12, 0.7], [30, 1], [60, 0.7]], 'Te salen placas rojas en los codos que no se van con ninguna crema.', { salud: 2, animo: 6, herencia: 5, privada: 900, trata: 0.8, factores: { estres: 1.7, alcohol: 1.4 }, tratamiento: 'Cremas y medicación' }),
  cronica('alimentos', 'alergia alimentaria', [[1, 4], [8, 1], [40, 0.4]], 'Se te han hinchado los labios a mitad de la merienda.', { salud: 3, animo: 2, sola: 0.04, ritmo: 2, herencia: 2, privada: 300, tratamiento: 'Evitar el alimento y llevar medicación' }),
  cronica('cataratas', 'cataratas', [[55, 2], [70, 26], [85, 50]], 'Ves el mundo como a través de un cristal empañado.', { salud: 3, animo: 5, ritmo: 11, trata: 0.2, herencia: 1.3, privada: 150, tratamiento: 'Controles hasta operar', factores: { tabaco: 1.6 }, opera: { nombre: 'Operarte de cataratas', coste: 1800, exito: 0.95, cura: true } }),
  cronica('oido', 'pérdida de oído', [[50, 3], [70, 20], [85, 45]], 'Todo el mundo ha empezado a hablar demasiado bajo.', { salud: 2, animo: 5, trata: 0.7, herencia: 1.4, privada: 700, tratamiento: 'Audífonos' }),
  cronica('macular', 'degeneración macular', [[58, 0.6], [75, 6], [90, 18]], 'Tienes una mancha en el centro de lo que miras.', { salud: 4, animo: 9, trata: 0.6, ritmo: 9, herencia: 2.5, privada: 2800, factores: { tabaco: 2.4 }, tratamiento: 'Inyecciones y controles' }),

  mental('ansiedad', 'ansiedad', [[11, 5], [25, 11], [50, 8], [80, 4]], 'Te cuesta respirar hondo y duermes con la mandíbula apretada.', { herencia: 1.5, factores: { animo: 4.5, estres: 1.8, sueno: 1.6, alcohol: 1.6 } }),
  mental('depresion', 'depresión', [[12, 3], [30, 6], [55, 7], [80, 7]], 'Llevas meses sin ganas de nada, ni de lo que antes te gustaba.', { animo: 24, baja: 0.45, sola: 0.18, cura: 0.52, herencia: 1.8, factores: { animo: 7, alcohol: 1.8, sedentario: 1.3 }, tratamiento: 'Terapia y medicación' }),
  mental('agotamiento', 'agotamiento laboral', [[20, 5], [45, 8], [64, 5]], 'Los domingos por la tarde ya te duele el lunes.', { hasta: 66, baja: 0.35, sola: 0.3, factores: { estres: 5, animo: 3, sueno: 1.6 } }),
  mental('insomnio', 'insomnio', [[25, 4], [60, 9]], 'Te conoces de memoria el techo de tu habitación.', { salud: 6, animo: 9, baja: 0.04, factores: { animo: 2.5, estres: 2, sueno: 2 } }),

  leve('gripe', 'gripe', [[1, 70], [40, 50], [80, 60]], 'Una gripe te ha tumbado una semana entera.', { factores: { higiene: 1.4 } }),
  leve('estomago', 'gastroenteritis', [[0, 60], [30, 30]], 'Algo que has comido te ha tenido tres días sin alejarte del baño.', { factores: { comida: 1.5, higiene: 2 } }),
  leve('otitis', 'otitis', [[0, 90], [6, 40], [12, 5]], 'Una otitis te ha tenido varias noches sin dormir. A ti y a toda la casa.', { hasta: 12 }),
  leve('varicela', 'varicela', [[1, 25], [9, 12]], 'Has pasado la varicela. Te han prohibido rascarte y no has hecho ni caso.', { hasta: 10 }),
  leve('anginas', 'anginas', [[3, 50], [20, 25], [45, 6]], 'Unas anginas te han dejado sin voz y sin apetito.', { hasta: 60 }),
  leve('bronquitis', 'bronquitis', [[4, 12], [50, 14], [80, 25]], 'Una bronquitis se te ha agarrado al pecho durante semanas.', { salud: 8, baja: 0.06, factores: { tabaco: 3.5 } }),
  leve('covid', 'covid', [[3, 25], [80, 30]], 'Has pasado el covid encerrad[o|a] en tu cuarto, con todas las series al día.'),
  leve('resfriado', 'resfriado', [[0, 90], [30, 50], [80, 45]], 'Un resfriado te ha acompañado medio invierno.', { salud: 2, animo: 1, baja: 0.01, factores: { higiene: 1.6 } }),
  leve('orina', 'infección de orina', [[4, 4], [25, 14], [80, 26]], 'Una infección de orina te ha tenido una semana contando los pasos hasta el baño.', { salud: 3, animo: 3, factores: { higiene: 1.7 } }),
  leve('dermatitis', 'dermatitis', [[1, 10], [30, 6], [70, 4]], 'Se te ha irritado la piel y has cambiado de jabón cuatro veces.', { salud: 1, animo: 3, baja: 0, factores: { higiene: 1.5, estres: 1.5 } }),
  leve('neumonia', 'neumonía', [[0, 1.5], [10, 0.7], [50, 1.6], [75, 8], [90, 24]], 'Un catarro mal curado ha terminado en neumonía.', { salud: 13, animo: 6, baja: 0.12, agudo: 0.05, causa: 'una neumonía', ingreso: 0.6, factores: { tabaco: 2.4, alcohol: 1.5 } }),
  leve('apendicitis', 'apendicitis', [[6, 1.4], [20, 1.6], [50, 0.7]], 'Un dolor en el costado ha acabado en quirófano: te han quitado el apéndice.', { salud: 9, animo: 3, baja: 0.08, ingreso: 1 }),
  leve('piedra', 'cólico de riñón', [[25, 4], [50, 7], [80, 4]], 'Una piedra en el riñón te ha hecho ver las estrellas a plena luz del día.', { salud: 7, animo: 5, baja: 0.05 }),
  leve('muela', 'infección de muelas', [[14, 12], [60, 14]], 'Una muela infectada te ha arruinado dos semanas. El dentista, también el bolsillo.', { salud: 3, animo: 4, factores: { higiene: 2.6, comida: 1.4 } }),

  lesion('fractura', 'fractura', [[4, 9], [13, 12], [30, 4], [60, 5]], 'Te has roto un brazo. Has aprendido a hacerlo casi todo con el otro.', { hasta: 75 }),
  lesion('esguince', 'esguince', [[8, 14], [25, 18], [60, 7]], 'Te has torcido un tobillo de la forma más tonta posible.', { salud: 4, animo: 2, baja: 0.05, hasta: 80 }),
  lesion('espalda', 'lumbago', [[28, 10], [50, 22], [80, 15]], 'Te has agachado a por un calcetín y la espalda ha dicho basta. Una semana en cama.', { salud: 4, baja: 0.05, factores: { sedentario: 1.9 } }),
  lesion('quemadura', 'quemadura', [[1, 1], [30, 1.2]], 'Te has quemado una mano en la cocina.', { salud: 5, baja: 0.06 }),
  lesion('golpe', 'conmoción', [[4, 2], [18, 2], [50, 0.8]], 'Un golpe en la cabeza te ha tenido una noche en observación.', { salud: 6, animo: 3, baja: 0.05, ingreso: 0.8 }),
  lesion('muscular', 'rotura muscular', [[15, 4], [35, 5], [65, 2]], 'Has notado un pinchazo en la pierna y has sabido que no era una agujeta.', { salud: 4, animo: 3, baja: 0.06, hasta: 80 }),
  lesion('rodilla', 'lesión de rodilla', [[14, 0.8], [35, 1.2], [60, 0.8]], 'La rodilla te ha hecho un ruido que se ha oído en toda la calle.', { salud: 9, animo: 6, baja: 0.3, hasta: 75, secuela: ['Una rodilla que avisa', 1], ingreso: 0.5 }),
  lesion('trafico', 'accidente de tráfico', [[6, 0.4], [18, 1.6], [30, 1], [70, 0.7]], 'Has tenido un accidente de tráfico grave. Semanas de hospital y meses de rehabilitación.', { salud: 28, animo: 14, baja: 0.7, agudo: 0.06, causa: 'un accidente de tráfico', secuela: ['Dolores tras un accidente', 4], factores: { alcohol: 2.5 } }),
  lesion('cadera', 'fractura de cadera', [[62, 0.6], [75, 6], [88, 22]], 'Te has caído en casa y te has roto la cadera. La recuperación es lenta.', { salud: 20, animo: 10, baja: 0.7, agudo: 0.05, causa: 'complicaciones de una fractura de cadera', secuela: ['Te cuesta caminar', 5] }),
];

const porId = new Map(ENFERMEDADES.map((e) => [e.id, e]));
export function enfermedadPorId(id: string): FichaEnfermedad {
  const e = porId.get(id);
  if (!e) throw new Error(`No existe la enfermedad ${id}`);
  return e;
}

const FEMENINAS = /^(leucemia|miocardiopatía|fibrosis|hemofilia|anemia|arritmia|gota|psoriasis|pérdida|degeneración|neumonía|cataratas|infección|dermatitis|lesión|rotura|meningitis|hernia|hipertensión|diabetes|artr|celiaquía|migraña|epilepsia|enfermedad|osteoporosis|apnea|ansiedad|depresión|insuficiencia|cirrosis|EPOC|esclerosis|ELA|alergia)/;
export const conArticulo = (e: FichaEnfermedad): string => `${e.id === 'cataratas' ? 'las' : FEMENINAS.test(e.nombre) ? 'la' : 'el'} ${e.nombre}`;

/** Casos por persona y año a una edad. */
export function tasaDe(e: FichaEnfermedad, edad: number): number {
  if (edad < e.desde || edad > e.hasta) return 0;
  const i = e.tasa.findIndex(([a]) => a >= edad);
  if (i === 0) return e.tasa[0]![1] / 1000;
  if (i < 0) return e.tasa.at(-1)![1] / 1000;
  const [a, x] = e.tasa[i - 1]!, [b, y] = e.tasa[i]!;
  return (x + ((y - x) * (edad - a)) / (b - a)) / 1000;
}
