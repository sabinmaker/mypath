/** Enseñanzas, comunes a todos los países; cómo se llaman está en `lugares/escuelas.ts`. Los cursos se cuentan en años; las notas de corte van de 5 a 14. */
export type Nivel = 'sin' | 'eso' | 'bach' | 'medio' | 'superior' | 'grado' | 'master' | 'doctorado';
export const RANGO: Record<Nivel, number> = { sin: 0, eso: 1, bach: 2, medio: 2, superior: 3, grado: 4, master: 5, doctorado: 6 };

export type Campo = 'salud' | 'educacion' | 'derecho' | 'empresa' | 'ingenieria' | 'informatica' | 'ciencias' | 'letras' | 'comunicacion' | 'arte' | 'social' | 'oficios' | 'hosteleria' | 'imagen' | 'deporte';
export const NOMBRE_CAMPO: Record<Campo, string> = {
  salud: 'Salud', educacion: 'Educación', derecho: 'Derecho', empresa: 'Empresa', ingenieria: 'Ingeniería', informatica: 'Informática', ciencias: 'Ciencias',
  letras: 'Letras', comunicacion: 'Comunicación', arte: 'Arte y diseño', social: 'Social', oficios: 'Oficios técnicos', hosteleria: 'Hostelería y turismo', imagen: 'Imagen personal', deporte: 'Deporte',
};

export interface Titulo {
  id: string;
  nivel: Nivel;
  nombre: string;
  campo: Campo;
  anios: number;
  /** Nota de acceso aproximada en la pública. */
  corte?: number;
  /** Cuánto baja la nota de un curso respecto a la ESO. */
  dificultad: number;
  /** Los másteres solo admiten a quien viene de estos campos. */
  desde?: Campo[];
}

const medio = (id: string, nombre: string, campo: Campo): Titulo => ({ id, nivel: 'medio', nombre, campo, anios: 2, dificultad: -0.3 });
const superior = (id: string, nombre: string, campo: Campo): Titulo => ({ id, nivel: 'superior', nombre, campo, anios: 2, dificultad: 0 });
const grado = (id: string, nombre: string, campo: Campo, corte: number, dificultad = 0.3, anios = 4): Titulo => ({ id, nivel: 'grado', nombre, campo, anios, corte, dificultad });
const master = (id: string, nombre: string, campo: Campo, desde: Campo[], anios = 1): Titulo => ({ id, nivel: 'master', nombre, campo, anios, dificultad: 0, desde });

export const TITULOS: Titulo[] = [
  medio('gestion', 'Gestión administrativa', 'empresa'), medio('auxiliar', 'Cuidados auxiliares de enfermería', 'salud'), medio('emergencias', 'Emergencias sanitarias', 'salud'),
  medio('parafarmacia', 'Farmacia y parafarmacia', 'salud'), medio('cocina', 'Cocina y gastronomía', 'hosteleria'), medio('restauracion', 'Servicios en restauración', 'hosteleria'),
  medio('vehiculos', 'Electromecánica de vehículos', 'oficios'), medio('electricidad', 'Instalaciones eléctricas', 'oficios'), medio('climatizacion', 'Fontanería y climatización', 'oficios'),
  medio('soldadura', 'Soldadura y calderería', 'oficios'), medio('carpinteria', 'Carpintería y mueble', 'oficios'), medio('obras', 'Construcción', 'oficios'), medio('jardineria', 'Jardinería y floristería', 'oficios'),
  medio('peluqueria', 'Peluquería y cosmética capilar', 'imagen'), medio('comercio', 'Actividades comerciales', 'empresa'), medio('microinformatica', 'Sistemas microinformáticos y redes', 'informatica'),

  superior('finanzas', 'Administración y finanzas', 'empresa'), superior('web', 'Desarrollo de aplicaciones web', 'informatica'), superior('sistemas', 'Administración de sistemas en red', 'informatica'),
  superior('laboratorio', 'Laboratorio clínico', 'salud'), superior('radiologia', 'Imagen para el diagnóstico', 'salud'), superior('dental', 'Higiene bucodental', 'salud'),
  superior('infantil', 'Educación infantil', 'educacion'), superior('integracion', 'Integración social', 'social'), superior('publicidad', 'Marketing y publicidad', 'comunicacion'),
  superior('eventos', 'Agencias de viajes y eventos', 'hosteleria'), superior('direccionCocina', 'Dirección de cocina', 'hosteleria'), superior('automocion', 'Automoción', 'oficios'),
  superior('mecatronica', 'Mecatrónica industrial', 'oficios'), superior('renovables', 'Energías renovables', 'oficios'), superior('edificacion', 'Proyectos de edificación', 'ingenieria'),
  superior('logistica', 'Transporte y logística', 'empresa'), superior('animacion3d', 'Animación 3D y videojuegos', 'arte'), superior('estetica', 'Estética integral y bienestar', 'imagen'), superior('fisico', 'Acondicionamiento físico', 'deporte'),

  grado('medicina', 'Medicina', 'salud', 13, 0.9, 6), grado('enfermeria', 'Enfermería', 'salud', 11.6), grado('fisioterapia', 'Fisioterapia', 'salud', 11.4), grado('farmacia', 'Farmacia', 'salud', 10.2, 0.7, 5),
  grado('odontologia', 'Odontología', 'salud', 12.4, 0.7, 5), grado('veterinaria', 'Veterinaria', 'salud', 12.2, 0.7, 5), grado('psicologia', 'Psicología', 'social', 10.6),
  grado('derecho', 'Derecho', 'derecho', 8.4, 0.5), grado('ade', 'Administración de empresas', 'empresa', 8.6), grado('economia', 'Economía', 'empresa', 8, 0.5), grado('marketing', 'Marketing', 'comunicacion', 9),
  grado('periodismo', 'Periodismo', 'comunicacion', 8.2, 0.1), grado('audiovisual', 'Comunicación audiovisual', 'comunicacion', 10, 0.1), grado('magisterio', 'Magisterio', 'educacion', 8.6, 0),
  grado('trabajoSocial', 'Trabajo social', 'social', 7, 0), grado('politicas', 'Ciencias políticas', 'social', 7.4, 0.2), grado('turismo', 'Turismo', 'hosteleria', 5.6, 0),
  grado('informatica', 'Ingeniería informática', 'informatica', 10.8, 0.8), grado('industrial', 'Ingeniería industrial', 'ingenieria', 11, 0.9), grado('telecomunicaciones', 'Ingeniería de telecomunicaciones', 'ingenieria', 9.8, 0.9),
  grado('civil', 'Ingeniería civil', 'ingenieria', 6.6, 0.8), grado('aeroespacial', 'Ingeniería aeroespacial', 'ingenieria', 12.8, 1.1), grado('arquitectura', 'Arquitectura', 'ingenieria', 10, 0.9, 5),
  grado('matematicas', 'Matemáticas', 'ciencias', 12.2, 1), grado('fisica', 'Física', 'ciencias', 12.2, 1), grado('quimica', 'Química', 'ciencias', 8.6, 0.8), grado('biologia', 'Biología', 'ciencias', 9.8, 0.5),
  grado('biotecnologia', 'Biotecnología', 'ciencias', 12.3, 0.7), grado('ambientales', 'Ciencias ambientales', 'ciencias', 6.4, 0.3),
  grado('historia', 'Historia', 'letras', 6, 0.1), grado('filologia', 'Filología', 'letras', 5.8, 0.2), grado('traduccion', 'Traducción e interpretación', 'letras', 9.8, 0.3), grado('filosofia', 'Filosofía', 'letras', 5.4, 0.3),
  grado('bellasArtes', 'Bellas artes', 'arte', 8, 0), grado('diseno', 'Diseño', 'arte', 9.6, 0.1), grado('cafyd', 'Ciencias del deporte', 'deporte', 9.6, 0.1),

  master('profesorado', 'Máster de Profesorado', 'educacion', ['ciencias', 'letras', 'ingenieria', 'informatica', 'empresa', 'derecho', 'comunicacion', 'arte', 'deporte', 'social', 'educacion', 'salud']),
  master('abogacia', 'Máster de Abogacía', 'derecho', ['derecho']), master('datos', 'Máster en Ciencia de Datos', 'informatica', ['informatica', 'ingenieria', 'ciencias', 'empresa']),
  master('mba', 'Máster en Dirección de Empresas', 'empresa', ['empresa', 'derecho', 'ingenieria', 'informatica', 'comunicacion', 'ciencias', 'hosteleria']),
  master('clinica', 'Máster en Psicología Sanitaria', 'social', ['social'], 2), master('ingenieriaSup', 'Máster en Ingeniería', 'ingenieria', ['ingenieria'], 2),
  master('investigacion', 'Máster en Investigación Científica', 'ciencias', ['ciencias', 'salud', 'ingenieria']), master('humanidades', 'Máster en Humanidades', 'letras', ['letras', 'arte', 'comunicacion']),
  master('gestionSanitaria', 'Máster en Gestión Sanitaria', 'salud', ['salud']), master('digital', 'Máster en Comunicación Digital', 'comunicacion', ['comunicacion', 'letras', 'arte', 'social']),

  { id: 'doctorado', nivel: 'doctorado', nombre: 'Doctorado', campo: 'ciencias', anios: 4, dificultad: 0.2 },
];
const porId = new Map(TITULOS.map((t) => [t.id, t]));
export function tituloPorId(id: string): Titulo {
  const t = porId.get(id);
  if (!t) throw new Error(`Titulación desconocida: ${id}`);
  return t;
}
