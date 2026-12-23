import type { Habilidad } from './caracter';

/** Lo que se puede hacer por cuenta propia sin montar una empresa: basta con saber y con que te llamen. */
export interface Profesion {
  id: string; nombre: string;
  /** Cualquiera de estos títulos abre la puerta; `seAprende`, también dos años en uno de esos oficios. */
  titulos?: string[]; oficios: string[]; seAprende?: true;
  habilidad: Habilidad; nivel: number;
  /** Lo que se factura al año con la agenda llena y dedicación completa, en euros de España. */
  factura: number;
  /** Lo que se va en material, y lo que cuesta al año aunque no llame nadie. */
  material: number; fijos: number;
  estres: number;
  encargo: string[];
}
export const PROFESIONES: Profesion[] = [
  { id: 'abogado', nombre: 'Abogad[o|a] con despacho propio', titulos: ['abogacia'], oficios: ['abogado'], habilidad: 'escritura', nivel: 0, factura: 62_000, material: 0.08, fijos: 7000, estres: 2, encargo: ['Has llevado un pleito entre vecinos por una higuera. Habéis ganado la higuera.', 'Has cerrado una herencia sin que nadie dejara de hablarse. Deberían darte una medalla.'] },
  { id: 'medico', nombre: 'Médic[o|a] con consulta', titulos: ['medicina', 'odontologia'], oficios: ['medico', 'dentista'], habilidad: 'intelecto', nivel: 0, factura: 105_000, material: 0.14, fijos: 16_000, estres: 2, encargo: ['Una familia entera se ha pasado a tu consulta. Tres generaciones y un solo expediente ilegible.'] },
  { id: 'psicologo', nombre: 'Psicólog[o|a] con consulta', titulos: ['psicologia', 'clinica'], oficios: ['psicologo'], habilidad: 'social', nivel: 0, factura: 43_000, material: 0.04, fijos: 5200, estres: 2, encargo: ['Has empezado a llevar talleres en una empresa. Todos dicen que van «por acompañar».'] },
  { id: 'fisio', nombre: 'Fisioterapeuta por tu cuenta', titulos: ['fisioterapia'], oficios: ['fisioterapeuta'], habilidad: 'deporte', nivel: 0, factura: 41_000, material: 0.08, fijos: 5000, estres: 1, encargo: ['Has tratado a un equipo entero después de un torneo. Has oído crujidos que no conocías.'] },
  { id: 'arquitecto', nombre: 'Arquitect[o|a] por tu cuenta', titulos: ['arquitectura'], oficios: ['arquitecto'], habilidad: 'dibujo', nivel: 0, factura: 56_000, material: 0.12, fijos: 5200, estres: 2, encargo: ['Has diseñado una casa para una pareja que no se ponía de acuerdo ni en la puerta. Tiene dos.'] },
  { id: 'consultor', nombre: 'Consultor[|a] independiente', titulos: ['ade', 'economia', 'mba', 'industrial'], oficios: ['consultor', 'jefeProyectos', 'analistaFinanciero'], habilidad: 'negocios', nivel: 24, factura: 64_000, material: 0.06, fijos: 3600, estres: 2, encargo: ['Has pasado un mes en una empresa para decirles lo que ya sabían. Te lo han agradecido mucho.'] },
  { id: 'asesor', nombre: 'Asesor[|a] de empresas', titulos: ['ade', 'economia', 'finanzas'], oficios: ['contable', 'asesorFiscal', 'administrativo'], habilidad: 'negocios', nivel: 0, factura: 42_000, material: 0.05, fijos: 3400, estres: 1, encargo: ['Un cliente te ha traído las cuentas de todo el año en una caja de zapatos.'] },
  { id: 'programador', nombre: 'Programador[|a] por tu cuenta', titulos: ['informatica', 'web', 'sistemas', 'telecomunicaciones'], oficios: ['programador', 'sistemas', 'videojuegos'], seAprende: true, habilidad: 'ingenio', nivel: 18, factura: 52_000, material: 0.05, fijos: 1500, estres: 1, encargo: ['Has entregado una aplicación entera. El cliente quería que el botón fuera un poco más azul.'] },
  { id: 'disenador', nombre: 'Diseñador[|a] por tu cuenta', titulos: ['diseno', 'bellasArtes', 'publicidad', 'animacion3d'], oficios: ['disenador', 'publicista'], seAprende: true, habilidad: 'dibujo', nivel: 20, factura: 38_000, material: 0.07, fijos: 1700, estres: 1, encargo: ['Has diseñado un logotipo. Han elegido la primera versión después de ver las otras catorce.'] },
  { id: 'fotografo', nombre: 'Fotógraf[o|a]', oficios: ['camara', 'periodista'], habilidad: 'dibujo', nivel: 24, factura: 33_000, material: 0.16, fijos: 2400, estres: 1, encargo: ['Has fotografiado una boda. Has comido de pie y has llorado un poco en los votos.'] },
  { id: 'traductor', nombre: 'Traductor[|a] por tu cuenta', titulos: ['traduccion', 'filologia'], oficios: ['traductor', 'editor'], habilidad: 'escritura', nivel: 0, factura: 33_000, material: 0.02, fijos: 900, estres: 1, encargo: ['Has traducido el manual de una lavadora. Sabes cosas de esa lavadora que nadie más sabe.'] },
  { id: 'profesor', nombre: 'Profesor[|a] particular', titulos: ['magisterio', 'profesorado', 'matematicas', 'fisica', 'filologia', 'historia', 'quimica'], oficios: ['profesorAcademia', 'maestro', 'profesor'], habilidad: 'intelecto', nivel: 0, factura: 26_000, material: 0.02, fijos: 400, estres: 0, encargo: ['Un alumno que suspendía todo ha aprobado con nota. Su madre te ha traído croquetas.'] },
  { id: 'entrenador', nombre: 'Entrenador[|a] personal', titulos: ['cafyd', 'fisico'], oficios: ['entrenador', 'entrenadorEquipo'], habilidad: 'deporte', nivel: 30, factura: 32_000, material: 0.05, fijos: 1200, estres: 0, encargo: ['Has preparado a un grupo para su primera carrera. Han llegado todos, aunque no el mismo día.'] },
  { id: 'creador', nombre: 'Creador[|a] de contenidos', oficios: ['redes', 'locutor', 'comico'], habilidad: 'teatro', nivel: 24, factura: 46_000, material: 0.1, fijos: 900, estres: 2, encargo: ['Un vídeo tuyo se ha hecho popular. Era el del gato, claro.'] },
  { id: 'escritor', nombre: 'Escritor[|a] por encargo', oficios: ['escritor', 'editor', 'periodista'], habilidad: 'escritura', nivel: 30, factura: 29_000, material: 0.02, fijos: 400, estres: 1, encargo: ['Has escrito las memorias de alguien que no recordaba casi nada. Han quedado preciosas.'] },
  { id: 'musico', nombre: 'Músic[o|a] para eventos', oficios: ['musico', 'tecnicoSonido'], habilidad: 'musica', nivel: 30, factura: 30_000, material: 0.08, fijos: 1300, estres: 1, encargo: ['Has tocado en unas bodas de oro. Han pedido la misma canción seis veces.'] },
  { id: 'reparaciones', nombre: 'Reparaciones a domicilio', titulos: ['electricidad', 'climatizacion', 'carpinteria', 'obras'], oficios: ['electricista', 'fontanero', 'carpintero', 'mantenimiento', 'cerrajero', 'pintor', 'albanil'], seAprende: true, habilidad: 'manualidades', nivel: 24, factura: 40_000, material: 0.18, fijos: 2600, estres: 1, encargo: ['Has arreglado un grifo que llevaba goteando desde otro siglo. La clienta lo echa un poco de menos.'] },
  { id: 'peluquero', nombre: 'Peluquer[o|a] a domicilio', titulos: ['peluqueria', 'estetica'], oficios: ['peluquero', 'esteticista'], seAprende: true, habilidad: 'social', nivel: 0, factura: 26_000, material: 0.12, fijos: 900, estres: 0, encargo: ['Has peinado a una novia y a once invitadas. Ninguna llevaba el mismo moño, y todas lo han comprobado.'] },
  { id: 'artesano', nombre: 'Artesan[o|a]', oficios: ['relojero', 'textil', 'artista', 'carpintero'], habilidad: 'manualidades', nivel: 34, factura: 28_000, material: 0.2, fijos: 1500, estres: 0, encargo: ['Has vendido en una feria todo lo que llevabas. Has vuelto a casa con la mesa y una sonrisa.'] },
  { id: 'cocinero', nombre: 'Cociner[o|a] a domicilio', titulos: ['cocina', 'direccionCocina'], oficios: ['cocinero', 'repostero'], seAprende: true, habilidad: 'cocina', nivel: 30, factura: 34_000, material: 0.26, fijos: 1400, estres: 1, encargo: ['Has cocinado para una cena de empresa. El silencio del primer plato ha sido el mejor aplauso.'] },
];
export const profesionPorId = (id: string) => PROFESIONES.find((p) => p.id === id)!;

export type Tarifa = 'baja' | 'normal' | 'alta';
export const TARIFAS: Record<Tarifa, { nombre: string; ingreso: number; clientes: number; detalle: string }> = {
  baja: { nombre: 'Baratas', ingreso: 0.8, clientes: 13, detalle: 'Llamas más la atención y ganas menos por encargo.' },
  normal: { nombre: 'Normales', ingreso: 1, clientes: 0, detalle: 'Cobras lo que se suele cobrar.' },
  alta: { nombre: 'Altas', ingreso: 1.3, clientes: -15, detalle: 'Menos clientes, más por cada uno. Ayuda que te conozcan.' },
};
export const DEDICACION = { ratos: { nombre: 'A ratos', parte: 0.3, energia: -9 }, completa: { nombre: 'Dedicación completa', parte: 1, energia: -23 } };
export type Dedicacion = keyof typeof DEDICACION;
