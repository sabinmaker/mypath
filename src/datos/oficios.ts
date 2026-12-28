import type { Atributo, Habilidad } from './caracter';
import type { Nivel } from './titulos';

export type Sector = keyof typeof SECTORES;
/** Nombre del sector y cómo se llaman sus empresas, todas inventadas. */
export const SECTORES = {
  comercio: { nombre: 'Comercio', empresas: ['Supermercados', 'Almacenes', 'Tiendas'] },
  hosteleria: { nombre: 'Hostelería y restauración', empresas: ['Restaurante', 'Casa', 'Cafetería'] },
  turismo: { nombre: 'Turismo', empresas: ['Hotel', 'Viajes', 'Apartamentos'] },
  oficina: { nombre: 'Administración y oficina', empresas: ['Gestoría', 'Grupo', 'Asesores'] },
  finanzas: { nombre: 'Economía y finanzas', empresas: ['Banco', 'Seguros', 'Caja'] },
  sanidad: { nombre: 'Sanidad', empresas: ['Clínica', 'Hospital', 'Centro Médico'] },
  cuidados: { nombre: 'Cuidados y servicios sociales', empresas: ['Residencia', 'Fundación', 'Centro'] },
  educacion: { nombre: 'Educación', empresas: ['Colegio', 'Academia', 'Escuela'] },
  ingenieria: { nombre: 'Ingeniería', empresas: ['Ingeniería', 'Proyectos', 'Técnicas'] },
  tecnologia: { nombre: 'Informática y tecnología', empresas: ['Laboratorios', 'Sistemas', 'Estudio Digital'] },
  industria: { nombre: 'Industria', empresas: ['Fábricas', 'Talleres', 'Industrias'] },
  construccion: { nombre: 'Construcción', empresas: ['Construcciones', 'Obras', 'Reformas'] },
  tecnicos: { nombre: 'Oficios técnicos', empresas: ['Talleres', 'Instalaciones', 'Servicio Técnico'] },
  transporte: { nombre: 'Transporte y logística', empresas: ['Transportes', 'Envíos', 'Logística'] },
  comunicacion: { nombre: 'Comunicación y periodismo', empresas: ['Editorial', 'Radio', 'Agencia'] },
  arte: { nombre: 'Arte y entretenimiento', empresas: ['Producciones', 'Compañía', 'Teatro'] },
  derecho: { nombre: 'Derecho', empresas: ['Bufete', 'Abogados', 'Notaría'] },
  ciencia: { nombre: 'Ciencia e investigación', empresas: ['Instituto', 'Laboratorio', 'Centro de Investigación'] },
  deporte: { nombre: 'Deporte', empresas: ['Club', 'Gimnasio', 'Centro Deportivo'] },
  campo: { nombre: 'Agricultura, ganadería y pesca', empresas: ['Finca', 'Granja', 'Cooperativa'] },
  seguridad: { nombre: 'Seguridad', empresas: ['Seguridad', 'Vigilancia', 'Protección'] },
  publico: { nombre: 'Servicios públicos', empresas: [] },
  ejercito: { nombre: 'Fuerzas armadas', empresas: [] },
  politica: { nombre: 'Política', empresas: [] },
  servicios: { nombre: 'Servicios personales', empresas: ['Salón', 'Servicios', 'Estudio'] },
} satisfies Record<string, { nombre: string; empresas: string[] }>;
export const NOMBRES_EMPRESA = ['Aurora', 'del Norte', 'Alameda', 'Santa Clara', 'Miramar', 'Luzón', 'Roble', 'La Estrella', 'Villalba', 'Del Puerto', 'San Telmo', 'Arrecife', 'Zafiro', 'Los Olivos', 'Montaner', 'Castellar', 'Ribera', 'Encina', 'Horizonte', 'Delta', 'Marea', 'Almendro', 'Valdés', 'Tres Cantos'];

/** A qué horas se trabaja. */
export type Turno = 'dia' | 'partida' | 'turnos' | 'noches' | 'fines' | 'flexible';

export interface Oficio {
  id: string;
  sector: Sector;
  /** Nivel mínimo y, si importa, titulaciones que sirven. */
  nivel: Nivel;
  titulos?: string[];
  /** Escalones del oficio con su sueldo anual de referencia a jornada completa, en euros de 2026. */
  puestos: { nombre: string; sueldo: number }[];
  /** Lo que más ayuda a hacerlo bien. */
  atributo: Atributo;
  habilidad?: Habilidad;
  /** Desgaste, de 0 a 3. */
  estres: number;
  peso: number;
  /** Plaza por oposición: años habituales de preparación y dificultad de 0 a 100. */
  oposicion?: number;
  /** Se puede hacer a media jornada o en verano mientras se estudia. */
  parcial?: true;
  /** Sin este dato, el horario y las horas de su sector: ver `condiciones.ts`. */
  turno?: Turno;
  horas?: number;
  /** Obliga a pasar temporadas fuera de casa. */
  viaja?: true;
  /** Cuánto llena por sí mismo, de -2 a 3. */
  gusto?: number;
  /** Nivel mínimo en su habilidad para que te tengan en cuenta. */
  exige?: number;
  /** Años trabajados en el sector que piden para empezar. */
  experiencia?: number;
  /** Edad a la que el cuerpo dice basta. */
  hasta?: number;
  /** Edad mínima, si es más que la de trabajar. */
  desde?: number;
  /** Dónde se trabaja de esto, si no es en las empresas de su sector. */
  empresas?: string[];
  /** No se busca en las ofertas: se entra desde su propio apartado. */
  aparte?: 'ejercito' | 'politica' | 'deporte' | 'mision';
  /** Se empieza en «Deporte y espectáculo», no contestando a un anuncio. */
  escena?: true;
}

type Extra = Partial<Pick<Oficio, 'habilidad' | 'peso' | 'oposicion' | 'parcial' | 'turno' | 'horas' | 'viaja' | 'gusto' | 'exige' | 'experiencia' | 'hasta' | 'desde' | 'empresas' | 'aparte' | 'escena'>>;
type Letra = 'i' | 'c' | 'd' | 'r' | 'f' | 's' | 'h';
const A: Record<Letra, Atributo> = { i: 'inteligencia', c: 'carisma', d: 'disciplina', r: 'creatividad', f: 'fisico', s: 'carisma', h: 'humor' };

/** `requisito`: «nivel» o «nivel:titulo,titulo». `escala`: «Puesto 18000 > Puesto 24000». El género va con [o|a]. */
function oficio(id: string, sector: Sector, requisito: string, escala: string, atributo: Letra, estres: number, extra: Extra = {}): Oficio {
  const [nivel, titulos] = requisito.split(':');
  return {
    id, sector, nivel: nivel as Nivel, ...(titulos && { titulos: titulos.split(',') }), atributo: A[atributo], estres, peso: 1, ...extra,
    puestos: escala.split(' > ').map((x) => { const corte = x.lastIndexOf(' '); return { nombre: x.slice(0, corte), sueldo: Number(x.slice(corte + 1)) }; }),
  };
}

export const OFICIOS: Oficio[] = [
  // Comercio
  oficio('dependiente', 'comercio', 'sin', 'Dependient[e|a] 17300 > Encargad[o|a] de tienda 21500 > Gerente de tienda 28500', 'c', 1, { habilidad: 'social', peso: 5, parcial: true, turno: 'fines' }),
  oficio('cajero', 'comercio', 'sin', 'Cajer[o|a] 17200 > Responsable de cajas 19800', 'd', 1, { peso: 4, parcial: true }),
  oficio('reponedor', 'comercio', 'sin', 'Reponedor[|a] 17100 > Jef[e|a] de sección 22500 > Responsable de supermercado 31000', 'd', 1, { peso: 3, parcial: true }),
  oficio('comercial', 'comercio', 'eso', 'Comercial 21000 > Comercial sénior 29500 > Director[|a] comercial 48000', 'c', 2, { habilidad: 'negocios', peso: 3, viaja: true }),
  oficio('escaparatista', 'comercio', 'superior:publicidad,animacion3d', 'Escaparatista 19500 > Responsable de imagen de tienda 27000', 'r', 1, { habilidad: 'dibujo', peso: 0.5 }),
  oficio('carnicero', 'comercio', 'sin', 'Ayudante de mercado 17200 > Carnicer[o|a] 21000 > Encargad[o|a] de mercado 27000', 'd', 1, { peso: 1.5 }),
  oficio('compras', 'comercio', 'grado:ade,marketing,economia', 'Técnic[o|a] de compras 24000 > Jef[e|a] de compras 36000 > Director[|a] de compras 58000', 'i', 2, { habilidad: 'negocios', viaja: true }),
  // Hostelería
  oficio('barista', 'hosteleria', 'sin', 'Barista 17300 > Encargad[o|a] de cafetería 21500', 'c', 1, { peso: 2, parcial: true, turno: 'fines' }),
  oficio('repostero', 'hosteleria', 'medio:cocina,direccionCocina', 'Reposter[o|a] 19000 > Maestr[o|a] pasteler[o|a] 26000 > Jef[e|a] de obrador 33000', 'd', 1, { habilidad: 'cocina', turno: 'noches', gusto: 2, peso: 1.5 }),
  oficio('sumiller', 'hosteleria', 'medio:restauracion,direccionCocina', 'Ayudante de sala 19000 > Sumiller 27000 > Director[|a] de sala 38000', 's', 1, { habilidad: 'social', turno: 'fines', gusto: 2 }),
  // Turismo
  oficio('guia', 'turismo', 'grado:turismo,historia,traduccion,filologia', 'Guía turístic[o|a] 19500 > Guía oficial 25500 > Responsable de rutas 33000', 'c', 1, { habilidad: 'social', turno: 'fines', gusto: 2, peso: 2 }),
  oficio('animador', 'turismo', 'eso', 'Animador[|a] turístic[o|a] 17200 > Jef[e|a] de animación 22500', 's', 1, { habilidad: 'teatro', turno: 'fines', parcial: true, gusto: 1 }),
  oficio('tripulante', 'turismo', 'bach', 'Tripulante de cabina 21500 > Sobrecargo 31000', 's', 2, { habilidad: 'social', turno: 'turnos', viaja: true, gusto: 1, peso: 0.8 }),
  oficio('hotelero', 'turismo', 'grado:turismo,ade', 'Técnic[o|a] de reservas 21000 > Subdirector[|a] de hotel 32000 > Director[|a] de hotel 48000 > Director[|a] de cadena hotelera 78000', 'd', 2, { habilidad: 'negocios', turno: 'fines' }),
  oficio('camarero', 'hosteleria', 'sin', 'Camarer[o|a] 17500 > Jef[e|a] de sala 23500 > Director[|a] de restaurante 33000', 'c', 2, { peso: 5, parcial: true, turno: 'fines' }),
  oficio('cocinero', 'hosteleria', 'medio:cocina,direccionCocina', 'Cociner[o|a] 20500 > Jef[e|a] de partida 25500 > Jef[e|a] de cocina 35000 > Chef ejecutiv[o|a] 52000', 'd', 3, { habilidad: 'cocina', peso: 3, turno: 'fines', horas: 42 }),
  oficio('ayudanteCocina', 'hosteleria', 'sin', 'Ayudante de cocina 17200 > Cociner[o|a] 20000', 'd', 2, { habilidad: 'cocina', peso: 3, parcial: true }),
  oficio('limpiezaHotel', 'turismo', 'sin', 'Camarer[o|a] de pisos 17300 > Gobernant[e|a] 23000', 'd', 2, { peso: 2 }),
  oficio('recepcionista', 'turismo', 'bach', 'Recepcionista de hotel 19000 > Jef[e|a] de recepción 26000 > Director[|a] de hotel 46000', 'c', 1, { habilidad: 'social', peso: 2, turno: 'turnos' }),
  oficio('agenteViajes', 'turismo', 'superior:eventos,turismo', 'Agente de viajes 19500 > Organizador[|a] de eventos 27500 > Director[|a] de agencia 38000', 'c', 1, { habilidad: 'negocios' }),
  // Oficina
  oficio('secretario', 'oficina', 'superior:finanzas,eventos', 'Secretari[o|a] 20500 > Asistente de dirección 28500 > Jef[e|a] de gabinete 41000', 'd', 1, { habilidad: 'social', peso: 2 }),
  oficio('inmobiliario', 'oficina', 'eso', 'Agente inmobiliari[o|a] 19500 > Responsable de ventas 31000 > Director[|a] de agencia inmobiliaria 47000', 'c', 2, { habilidad: 'negocios', turno: 'partida', peso: 2 }),
  oficio('jefeProyectos', 'oficina', 'grado', 'Coordinador[|a] de proyectos 31000 > Jef[e|a] de proyectos 43000 > Director[|a] de operaciones 72000', 'd', 2, { habilidad: 'liderazgo', experiencia: 3 }),
  oficio('administrativo', 'oficina', 'medio:gestion,finanzas,comercio', 'Auxiliar administrativ[o|a] 18500 > Administrativ[o|a] 22500 > Jef[e|a] de administración 32500', 'd', 1, { peso: 5 }),
  oficio('teleoperador', 'oficina', 'eso', 'Teleoperador[|a] 17400 > Coordinador[|a] de llamadas 22000', 'c', 2, { peso: 3, parcial: true, turno: 'turnos', gusto: -1 }),
  oficio('recursosHumanos', 'oficina', 'grado:psicologia,ade,derecho,trabajoSocial', 'Técnic[o|a] de recursos humanos 25500 > Responsable de selección 35000 > Director[|a] de personas 58000', 's', 1, { habilidad: 'social' }),
  oficio('contable', 'oficina', 'superior:finanzas,ade,economia', 'Contable 23500 > Contable sénior 32000 > Director[|a] financier[o|a] 62000', 'd', 2, { peso: 2 }),
  oficio('consultor', 'oficina', 'grado:ade,economia,industrial,matematicas,informatica,telecomunicaciones,mba', 'Consultor[|a] júnior 26500 > Consultor[|a] 38000 > Gerente de consultoría 60000 > Soci[o|a] de consultoría 98000', 'i', 3, { habilidad: 'negocios', peso: 1.5, horas: 45, viaja: true }),
  // Finanzas
  oficio('banca', 'finanzas', 'grado:ade,economia,derecho,matematicas', 'Gestor[|a] de banca 26000 > Subdirector[|a] de oficina 37000 > Director[|a] de oficina 50000', 'c', 2, { habilidad: 'negocios', peso: 1.5 }),
  oficio('seguros', 'finanzas', 'bach', 'Agente de seguros 20500 > Responsable de zona 31000 > Director[|a] territorial 50000', 'c', 1, { habilidad: 'negocios' }),
  oficio('analistaFinanciero', 'finanzas', 'grado:economia,ade,matematicas,fisica,mba', 'Analista financier[o|a] 30000 > Gestor[|a] de inversiones 50000 > Director[|a] de inversiones 95000', 'i', 3, { habilidad: 'negocios', peso: 0.7, horas: 45 }),
  oficio('auditor', 'finanzas', 'grado:ade,economia', 'Auditor[|a] júnior 25500 > Auditor[|a] sénior 39000 > Soci[o|a] de auditoría 88000', 'd', 3, { habilidad: 'intelecto', horas: 46, viaja: true }),
  oficio('asesorFiscal', 'finanzas', 'grado:economia,ade,derecho', 'Asesor[|a] fiscal 24000 > Responsable fiscal 37000 > Soci[o|a] de asesoría 60000', 'i', 1, { habilidad: 'negocios' }),
  oficio('actuario', 'finanzas', 'grado:matematicas,fisica', 'Actuari[o|a] 32000 > Actuari[o|a] sénior 50000 > Director[|a] de riesgos 85000', 'i', 1, { habilidad: 'intelecto', peso: 1.5 }),
  // Sanidad
  oficio('gestorSanitario', 'sanidad', 'master:gestionSanitaria', 'Coordinador[|a] sanitari[o|a] 35000 > Gerente de centro médico 52000 > Director[|a] de hospital 82000', 'd', 2, { habilidad: 'liderazgo', experiencia: 2, peso: 3 }),
  oficio('medico', 'sanidad', 'grado:medicina', 'Médic[o|a] residente 28500 > Médic[o|a] especialista 58000 > Jef[e|a] de servicio 76000', 'i', 3, { habilidad: 'intelecto', peso: 5, turno: 'turnos', horas: 44, gusto: 2 }),
  oficio('enfermero', 'sanidad', 'grado:enfermeria', 'Enfermer[o|a] 30000 > Enfermer[o|a] especialista 36000 > Supervisor[|a] de enfermería 42000', 'd', 3, { peso: 6, turno: 'turnos', gusto: 1 }),
  oficio('auxiliarEnfermeria', 'sanidad', 'medio:auxiliar', 'Auxiliar de enfermería 18800 > Auxiliar de enfermería veteran[o|a] 21500', 'd', 2, { peso: 4, turno: 'turnos' }),
  oficio('fisioterapeuta', 'sanidad', 'grado:fisioterapia', 'Fisioterapeuta 23500 > Fisioterapeuta especialista 30500 > Director[|a] de clínica 42000', 'c', 1, { habilidad: 'social', peso: 4 }),
  oficio('farmaceutico', 'sanidad', 'grado:farmacia', 'Farmacéutic[o|a] 27000 > Farmacéutic[o|a] adjunt[o|a] 33000 > Farmacéutic[o|a] de hospital 48000', 'd', 1, { habilidad: 'intelecto', peso: 4 }),
  oficio('auxiliarFarmacia', 'sanidad', 'medio:parafarmacia', 'Auxiliar de farmacia 18600 > Técnic[o|a] de farmacia 21500', 'd', 1, { peso: 2 }),
  oficio('dentista', 'sanidad', 'grado:odontologia', 'Dentista 30000 > Odontólog[o|a] especialista 48000 > Director[|a] de clínica dental 65000', 'd', 2, { peso: 4 }),
  oficio('higienista', 'sanidad', 'superior:dental', 'Higienista dental 19000 > Higienista dental sénior 23500', 'd', 1, { peso: 2 }),
  oficio('tecnicoSanitario', 'sanidad', 'superior:laboratorio,radiologia', 'Técnic[o|a] sanitari[o|a] 21500 > Técnic[o|a] especialista 26500', 'd', 1, { peso: 3 }),
  oficio('ambulancia', 'sanidad', 'medio:emergencias', 'Técnic[o|a] de ambulancia 20000 > Coordinador[|a] de emergencias 27000', 'd', 3, { peso: 2, turno: 'turnos', gusto: 1 }),
  oficio('veterinario', 'sanidad', 'grado:veterinaria', 'Veterinari[o|a] 23000 > Veterinari[o|a] especialista 31000 > Director[|a] de clínica veterinaria 42000', 'i', 2, { habilidad: 'intelecto', peso: 4, gusto: 2 }),
  oficio('psicologo', 'sanidad', 'master:clinica', 'Psicólog[o|a] sanitari[o|a] 23500 > Psicólog[o|a] especialista 34000 > Director[|a] de gabinete 45000', 's', 2, { habilidad: 'social', peso: 4 }),
  // Cuidados
  oficio('cuidador', 'cuidados', 'sin', 'Cuidador[|a] 17200 > Coordinador[|a] de cuidados 21500', 's', 2, { habilidad: 'social', peso: 4, parcial: true, turno: 'turnos' }),
  oficio('trabajadorSocial', 'cuidados', 'grado:trabajoSocial', 'Trabajador[|a] social 23500 > Coordinador[|a] de programas 30500 > Director[|a] de centro social 40000', 's', 2, { habilidad: 'social', peso: 4 }),
  oficio('integrador', 'cuidados', 'superior:integracion', 'Integrador[|a] social 19500 > Educador[|a] social 24000', 's', 2, { habilidad: 'social', peso: 2 }),
  // Educación
  oficio('monitor', 'educacion', 'eso', 'Monitor[|a] de tiempo libre 17100 > Coordinador[|a] de actividades 20500', 's', 1, { habilidad: 'social', peso: 2, parcial: true }),
  oficio('educadorInfantil', 'educacion', 'superior:infantil', 'Educador[|a] infantil 18200 > Director[|a] de escuela infantil 25500', 's', 2, { habilidad: 'social', peso: 3, gusto: 1 }),
  oficio('maestroPrivado', 'educacion', 'grado:magisterio', 'Maestr[o|a] 26500 > Jef[e|a] de estudios 32500 > Director[|a] de colegio 40000', 's', 2, { habilidad: 'social', peso: 3, gusto: 2 }),
  oficio('profesorAcademia', 'educacion', 'grado:matematicas,fisica,quimica,filologia,historia,biologia,filosofia,traduccion', 'Profesor[|a] de academia 19500 > Director[|a] de academia 28500', 'c', 1, { habilidad: 'social', peso: 1.5 }),
  oficio('profesorUniversidad', 'educacion', 'doctorado', 'Profesor[|a] ayudante 31000 > Profesor[|a] titular 45000 > Catedrátic[o|a] 62000', 'i', 1, { habilidad: 'intelecto', peso: 4, horas: 37, gusto: 2 }),
  oficio('autoescuela', 'educacion', 'eso', 'Profesor[|a] de autoescuela 20500 > Director[|a] de autoescuela 27500', 's', 2, { turno: 'partida', peso: 0.8 }),
  oficio('comedor', 'educacion', 'sin', 'Monitor[|a] de comedor 17100 > Responsable de comedor escolar 19800', 's', 1, { parcial: true, peso: 1 }),
  // Tecnología
  oficio('inteligenciaArtificial', 'tecnologia', 'grado:informatica,matematicas,fisica,datos', 'Ingenier[o|a] de inteligencia artificial 36000 > Especialista en inteligencia artificial 56000 > Director[|a] de innovación 92000', 'i', 2, { habilidad: 'ingenio', turno: 'flexible', gusto: 2 }),
  oficio('experiencia', 'tecnologia', 'grado:diseno,psicologia,audiovisual', 'Diseñador[|a] de aplicaciones 25500 > Responsable de diseño digital 41000', 'r', 1, { habilidad: 'ingenio', turno: 'flexible', gusto: 1 }),
  // Ingeniería
  oficio('ingenieroAeroespacial', 'ingenieria', 'grado:aeroespacial', 'Ingenier[o|a] aeroespacial 35000 > Jef[e|a] de programa 54000 > Director[|a] de ingeniería 88000', 'i', 2, { habilidad: 'intelecto', gusto: 2, peso: 4 }),
  oficio('ingenieroTelecomunicaciones', 'ingenieria', 'grado:telecomunicaciones', 'Ingenier[o|a] de redes 31000 > Arquitect[o|a] de redes 47000 > Director[|a] técnic[o|a] 72000', 'i', 2, { habilidad: 'ingenio', peso: 3 }),
  oficio('ingenieroEnergia', 'ingenieria', 'grado:industrial,civil,ambientales,ingenieriaSup', 'Ingenier[o|a] de energía 30500 > Jef[e|a] de parque renovable 45000 > Director[|a] de energía 70000', 'i', 1, { habilidad: 'intelecto', viaja: true, gusto: 1, peso: 1.5 }),
  oficio('ingenieroRobotica', 'ingenieria', 'superior:mecatronica,industrial,informatica', 'Técnic[o|a] de robótica 26500 > Ingenier[o|a] de robótica 42000 > Director[|a] de automatización 66000', 'i', 1, { habilidad: 'ingenio', gusto: 2 }),
  oficio('topografo', 'ingenieria', 'superior:edificacion,civil', 'Topógraf[o|a] 23000 > Jef[e|a] de topografía 32000', 'd', 1, { viaja: true }),
  oficio('programador', 'tecnologia', 'superior:web,informatica,telecomunicaciones,matematicas,fisica', 'Programador[|a] 25000 > Programador[|a] sénior 40000 > Responsable técnic[o|a] 56000 > Director[|a] de tecnología 82000', 'i', 2, { habilidad: 'ingenio', peso: 4, turno: 'flexible' }),
  oficio('sistemas', 'tecnologia', 'superior:sistemas,informatica,telecomunicaciones', 'Técnic[o|a] de sistemas 23500 > Administrador[|a] de sistemas 34000 > Responsable de infraestructura 50000', 'i', 2, { peso: 3 }),
  oficio('soporte', 'tecnologia', 'medio:microinformatica,sistemas,web', 'Técnic[o|a] de soporte 18800 > Responsable de soporte 25500', 'd', 1, { peso: 3 }),
  oficio('datos', 'tecnologia', 'master:datos', 'Analista de datos 31000 > Científic[o|a] de datos 45000 > Director[|a] de datos 75000', 'i', 2, { habilidad: 'intelecto', peso: 3, turno: 'flexible' }),
  oficio('ciberseguridad', 'tecnologia', 'grado:informatica,telecomunicaciones', 'Analista de ciberseguridad 31000 > Especialista en ciberseguridad 48000 > Director[|a] de seguridad 74000', 'i', 2, { habilidad: 'intelecto', peso: 1.5 }),
  oficio('videojuegos', 'tecnologia', 'superior:animacion3d,bellasArtes,diseno', 'Artista 3D 21500 > Artista 3D sénior 31000 > Director[|a] de arte 46000', 'r', 2, { habilidad: 'dibujo', peso: 1.5, gusto: 2 }),
  // Industria
  oficio('operario', 'industria', 'sin', 'Operari[o|a] de fábrica 18500 > Oficial de primera 23500 > Encargad[o|a] de línea 29500', 'f', 2, { peso: 4, turno: 'turnos' }),
  oficio('soldador', 'tecnicos', 'medio:soldadura', 'Soldador[|a] 21500 > Soldador[|a] homologad[o|a] 28500 > Jef[e|a] de taller 36000', 'd', 2, { habilidad: 'manualidades', peso: 2.5 }),
  oficio('mecanico', 'tecnicos', 'medio:vehiculos,automocion', 'Mecánic[o|a] 19500 > Oficial de taller 25000 > Jef[e|a] de taller 33500', 'd', 1, { habilidad: 'manualidades', peso: 3 }),
  oficio('mantenimiento', 'industria', 'superior:mecatronica,renovables,automocion', 'Técnic[o|a] de mantenimiento 24500 > Técnic[o|a] especialista 31500 > Jef[e|a] de mantenimiento 42500', 'd', 1, { peso: 3 }),
  oficio('ingeniero', 'ingenieria', 'grado:industrial,telecomunicaciones,aeroespacial', 'Ingenier[o|a] 30500 > Ingenier[o|a] de proyectos 43000 > Director[|a] de planta 72000', 'i', 2, { habilidad: 'intelecto', peso: 4 }),
  oficio('quimico', 'industria', 'grado:quimica,biotecnologia', 'Químic[o|a] de calidad 25500 > Responsable de laboratorio 36000 > Director[|a] técnic[o|a] 54000', 'i', 1, { habilidad: 'intelecto', peso: 3 }),
  oficio('calidad', 'industria', 'superior:laboratorio,mecatronica,quimica', 'Inspector[|a] de calidad 22500 > Responsable de calidad 33500', 'd', 1, { peso: 1.5 }),
  oficio('textil', 'industria', 'sin', 'Operari[o|a] de confección 17200 > Patronista 22500 > Encargad[o|a] de taller textil 27500', 'd', 2, { habilidad: 'manualidades', peso: 1.5 }),
  oficio('conservera', 'industria', 'sin', 'Envasador[|a] 17300 > Encargad[o|a] de planta alimentaria 25500', 'f', 2, { turno: 'turnos', gusto: -1, peso: 2 }),
  // Construcción
  oficio('pintor', 'construccion', 'sin', 'Ayudante de pintura 17600 > Pintor[|a] de obra 22500 > Encargad[o|a] de acabados 28500', 'd', 1, { habilidad: 'manualidades', peso: 1.8 }),
  oficio('gruista', 'construccion', 'eso', 'Operador[|a] de maquinaria 22500 > Gruista 28500', 'd', 2, { peso: 1.2, experiencia: 1 }),
  // Oficios técnicos
  oficio('cerrajero', 'tecnicos', 'sin', 'Ayudante de cerrajería 17600 > Cerrajer[o|a] 23500', 'd', 1, { habilidad: 'manualidades', turno: 'turnos' }),
  oficio('frigorista', 'tecnicos', 'medio:climatizacion,electricidad', 'Técnic[o|a] de frío 21500 > Frigorista oficial 28000 > Jef[e|a] de servicio técnico 36000', 'd', 1, { habilidad: 'manualidades', peso: 2 }),
  oficio('ascensores', 'tecnicos', 'medio:electricidad,mecatronica', 'Técnic[o|a] de ascensores 23500 > Técnic[o|a] oficial 30000', 'd', 2, { habilidad: 'manualidades', peso: 1.5 }),
  oficio('instaladorSolar', 'tecnicos', 'medio:electricidad,renovables', 'Instalador[|a] solar 21000 > Jef[e|a] de instalación solar 31000', 'f', 1, { habilidad: 'manualidades', peso: 2, gusto: 1 }),
  oficio('relojero', 'tecnicos', 'sin', 'Aprendiz de relojería 17400 > Relojer[o|a] 24000 > Maestr[o|a] relojer[o|a] 34000', 'd', 0, { habilidad: 'manualidades', exige: 22, gusto: 2, peso: 0.4 }),
  oficio('peon', 'construccion', 'sin', 'Peón de obra 18200 > Oficial de albañilería 23000 > Encargad[o|a] de obra 31000', 'f', 2, { peso: 3.5 }),
  oficio('albanil', 'construccion', 'medio:obras,edificacion', 'Albañil 21000 > Oficial de primera 25500 > Jef[e|a] de obra 36000', 'f', 2, { habilidad: 'manualidades', peso: 2.5 }),
  oficio('electricista', 'tecnicos', 'medio:electricidad,renovables', 'Electricista 20500 > Electricista oficial 26500 > Jef[e|a] de instalaciones 36000', 'd', 1, { habilidad: 'manualidades', peso: 3 }),
  oficio('fontanero', 'tecnicos', 'medio:climatizacion', 'Fontaner[o|a] 20500 > Fontaner[o|a] oficial 26500 > Jef[e|a] de instalaciones 35000', 'd', 1, { habilidad: 'manualidades', peso: 3 }),
  oficio('carpintero', 'tecnicos', 'medio:carpinteria', 'Carpinter[o|a] 19200 > Carpinter[o|a] oficial 24500 > Maestr[o|a] carpinter[o|a] 32000', 'd', 1, { habilidad: 'manualidades', peso: 2.5, gusto: 1 }),
  oficio('delineante', 'construccion', 'superior:edificacion', 'Delineante 20500 > Técnic[o|a] de proyectos 28000', 'i', 1, { habilidad: 'dibujo', peso: 2 }),
  oficio('arquitecto', 'construccion', 'grado:arquitectura', 'Arquitect[o|a] 24500 > Arquitect[o|a] de proyectos 36000 > Soci[o|a] de estudio 58000', 'i', 2, { habilidad: 'dibujo', peso: 4, horas: 42, gusto: 2 }),
  oficio('ingenieroCivil', 'ingenieria', 'grado:civil', 'Ingenier[o|a] civil 29000 > Jef[e|a] de obra 41000 > Director[|a] de proyectos 60000', 'i', 2, { peso: 4, viaja: true }),
  // Transporte
  oficio('repartidor', 'transporte', 'sin', 'Repartidor[|a] 17400 > Coordinador[|a] de reparto 21500', 'f', 2, { peso: 3, parcial: true, turno: 'fines' }),
  oficio('camionero', 'transporte', 'sin', 'Conductor[|a] de camión 23500 > Conductor[|a] internacional 31000', 'd', 2, { peso: 2.5, horas: 45, viaja: true }),
  oficio('autobus', 'transporte', 'eso', 'Conductor[|a] de autobús 24000 > Inspector[|a] de línea 29500', 'd', 1, { peso: 1.5, turno: 'turnos' }),
  oficio('mozo', 'transporte', 'sin', 'Moz[o|a] de almacén 17600 > Carretiller[o|a] 20500 > Jef[e|a] de almacén 28500', 'f', 2, { peso: 4, parcial: true, turno: 'turnos' }),
  oficio('logistica', 'transporte', 'superior:logistica,ade', 'Técnic[o|a] de logística 22500 > Jef[e|a] de tráfico 31500 > Director[|a] de logística 52000', 'd', 2, { peso: 2 }),
  oficio('taxista', 'transporte', 'sin', 'Taxista 19500 > Taxista con licencia 25500', 'c', 2, { turno: 'turnos', horas: 45, peso: 1.5 }),
  oficio('maquinista', 'transporte', 'bach', 'Ayudante de tren 24500 > Maquinista 38000 > Jef[e|a] de línea ferroviaria 46000', 'd', 1, { turno: 'turnos', viaja: true, peso: 0.5 }),
  oficio('piloto', 'transporte', 'bach', 'Copiloto 42000 > Piloto comercial 74000 > Comandante de vuelo 115000', 'd', 2, { habilidad: 'intelecto', exige: 38, turno: 'turnos', viaja: true, gusto: 3, peso: 0.25, hasta: 65 }),
  oficio('marinero', 'transporte', 'eso', 'Mariner[o|a] mercante 21500 > Contramaestre 29000 > Capit[án|ana] de barco 47000', 'f', 2, { turno: 'turnos', viaja: true, peso: 0.6 }),
  oficio('controladorAereo', 'transporte', 'grado', 'Controlador[|a] aére[o|a] 62000 > Supervisor[|a] de torre 88000', 'i', 3, { habilidad: 'intelecto', oposicion: 82, turno: 'turnos', peso: 0.2 }),
  // Comunicación y cultura
  oficio('locutor', 'comunicacion', 'grado:periodismo,audiovisual', 'Locutor[|a] 19500 > Presentador[|a] de radio 29500 > Director[|a] de programas 46000', 'c', 1, { habilidad: 'social', gusto: 2 }),
  oficio('camara', 'comunicacion', 'superior:animacion3d,audiovisual', 'Operador[|a] de cámara 20500 > Realizador[|a] 30500 > Director[|a] de realización 44000', 'r', 2, { habilidad: 'ingenio', turno: 'fines', viaja: true }),
  oficio('redes', 'comunicacion', 'superior:publicidad,marketing,digital', 'Gestor[|a] de redes 19500 > Responsable de comunicación digital 30000 > Director[|a] de comunicación 52000', 'r', 2, { habilidad: 'escritura', turno: 'flexible' }),
  oficio('periodista', 'comunicacion', 'grado:periodismo,audiovisual', 'Redactor[|a] 20000 > Periodista 27000 > Redactor[|a] jefe 40000', 'i', 2, { habilidad: 'escritura', peso: 3, turno: 'fines', gusto: 2 }),
  oficio('publicista', 'comunicacion', 'superior:publicidad,marketing,audiovisual,digital', 'Técnic[o|a] de marketing 22500 > Responsable de campañas 33000 > Director[|a] de marketing 56000', 'r', 2, { habilidad: 'ingenio', peso: 3 }),
  oficio('disenador', 'comunicacion', 'grado:diseno,bellasArtes', 'Diseñador[|a] gráfic[o|a] 20000 > Diseñador[|a] sénior 29000 > Director[|a] creativ[o|a] 45000', 'r', 1, { habilidad: 'dibujo', peso: 3, turno: 'flexible', gusto: 2 }),
  oficio('traductor', 'comunicacion', 'grado:traduccion,filologia', 'Traductor[|a] 21000 > Intérprete 31000', 'i', 1, { habilidad: 'escritura', peso: 3, turno: 'flexible', gusto: 1 }),
  oficio('bibliotecario', 'comunicacion', 'grado:historia,filologia,filosofia,humanidades', 'Auxiliar de museo 18500 > Conservador[|a] 27500 > Director[|a] de museo 43000', 'i', 0, { peso: 2.5 }),
  oficio('editor', 'comunicacion', 'grado:filologia,historia,filosofia,periodismo,humanidades', 'Corrector[|a] de textos 20000 > Editor[|a] 28000 > Director[|a] editorial 43000', 'i', 1, { habilidad: 'escritura' }),
  // Arte y entretenimiento
  oficio('musico', 'arte', 'sin', 'Músic[o|a] de sesión 17500 > Músic[o|a] profesional 26000 > Solista 45000 > Estrella de la música 140000', 'r', 2, { escena: true, habilidad: 'musica', exige: 36, turno: 'fines', viaja: true, gusto: 3, peso: 0.35 }),
  oficio('actor', 'arte', 'sin', 'Figurante 17100 > Act[or|riz] de reparto 25500 > Act[or|riz] protagonista 58000 > Estrella de cine 180000', 'c', 2, { escena: true, habilidad: 'teatro', exige: 36, turno: 'fines', viaja: true, gusto: 3, peso: 0.35 }),
  oficio('bailarin', 'arte', 'sin', 'Bailar[ín|ina] de cuerpo 18000 > Solista de danza 27500 > Primer[|a] bailar[ín|ina] 44000', 'f', 2, { escena: true, habilidad: 'deporte', exige: 36, hasta: 42, viaja: true, gusto: 3, peso: 0.15 }),
  oficio('exotico', 'arte', 'sin', 'Bailar[ín|ina] exótic[o|a] 19500 > Bailar[ín|ina] exótic[o|a] principal 30000 > Estrella de la sala 47000', 'f', 2, { habilidad: 'deporte', desde: 18, hasta: 46, turno: 'noches', gusto: 1, peso: 0.12, empresas: ['Sala', 'Club', 'Cabaret'] }),
  oficio('artista', 'arte', 'sin', 'Artista emergente 17100 > Artista con galería 27000 > Artista reconocid[o|a] 62000', 'r', 1, { escena: true, habilidad: 'dibujo', exige: 38, turno: 'flexible', gusto: 3, peso: 0.25 }),
  oficio('escritor', 'arte', 'sin', 'Escritor[|a] novel 17100 > Novelista 28000 > Autor[|a] de éxito 85000', 'r', 1, { escena: true, habilidad: 'escritura', exige: 38, turno: 'flexible', gusto: 3, peso: 0.25 }),
  oficio('comico', 'arte', 'sin', 'Cómic[o|a] de sala pequeña 17100 > Humorista 29000 > Presentador[|a] de televisión 78000', 'h', 2, { escena: true, habilidad: 'teatro', exige: 34, turno: 'fines', viaja: true, gusto: 3, peso: 0.2 }),
  oficio('cineasta', 'arte', 'grado:audiovisual,bellasArtes', 'Ayudante de dirección 20500 > Director[|a] de cortos 27500 > Director[|a] de cine 66000', 'r', 3, { habilidad: 'ingenio', exige: 28, horas: 46, gusto: 3 }),
  oficio('tecnicoSonido', 'arte', 'medio:electricidad,microinformatica,animacion3d', 'Técnic[o|a] de sonido 19500 > Jef[e|a] técnic[o|a] de espectáculos 30000', 'd', 2, { habilidad: 'musica', turno: 'fines', viaja: true, gusto: 1, peso: 1 }),
  oficio('modelo', 'arte', 'sin', 'Modelo de catálogo 17800 > Modelo de pasarela 38000 > Imagen de una marca 90000', 'c', 2, { escena: true, habilidad: 'social', exige: 30, hasta: 40, viaja: true, peso: 0.15 }),
  // Derecho
  oficio('mediador', 'derecho', 'grado:derecho,psicologia,trabajoSocial', 'Mediador[|a] 22500 > Mediador[|a] sénior 32000', 's', 2, { habilidad: 'social', gusto: 1 }),
  oficio('abogado', 'derecho', 'master:abogacia', 'Abogad[o|a] júnior 22500 > Abogad[o|a] 36000 > Soci[o|a] de bufete 72000', 'i', 3, { habilidad: 'intelecto', peso: 5, horas: 44 }),
  oficio('asesorJuridico', 'derecho', 'grado:derecho', 'Asistente jurídic[o|a] 20500 > Asesor[|a] jurídic[o|a] 31000 > Responsable jurídic[o|a] 50000', 'd', 1, { peso: 3 }),
  // Ciencia
  oficio('investigador', 'ciencia', 'doctorado', 'Investigador[|a] 29000 > Investigador[|a] principal 42000 > Director[|a] de instituto 60000', 'i', 1, { habilidad: 'intelecto', peso: 4, turno: 'flexible', gusto: 2 }),
  oficio('tecnicoAmbiental', 'ciencia', 'grado:ambientales,biologia', 'Técnic[o|a] ambiental 22500 > Consultor[|a] ambiental 30500 > Director[|a] de medio ambiente 44000', 'i', 1, { peso: 3 }),
  oficio('biologo', 'ciencia', 'grado:biologia,biotecnologia,fisica,quimica', 'Técnic[o|a] de laboratorio 23500 > Responsable de ensayos 34000', 'i', 1, { habilidad: 'intelecto', peso: 2 }),
  oficio('arqueologo', 'ciencia', 'grado:historia,humanidades', 'Arqueólog[o|a] de campo 20000 > Arqueólog[o|a] 28000 > Director[|a] de excavación 41000', 'd', 1, { habilidad: 'intelecto', viaja: true, gusto: 3, peso: 1.5 }),
  oficio('farmacologo', 'ciencia', 'master:investigacion,farmacia,biotecnologia', 'Técnic[o|a] de ensayos clínicos 28000 > Responsable de investigación clínica 45000 > Director[|a] científic[o|a] 78000', 'i', 1, { habilidad: 'intelecto', gusto: 1, peso: 1.5 }),
  oficio('astronomo', 'ciencia', 'doctorado:doctorado', 'Astrónom[o|a] 30000 > Jef[e|a] de observatorio 46000', 'i', 1, { habilidad: 'intelecto', exige: 45, turno: 'noches', gusto: 3, peso: 0.15 }),
  // Deporte
  oficio('futbolista', 'deporte', 'sin', 'Futbolista de categoría regional 17500 > Futbolista profesional 48000 > Futbolista de primera 260000 > Estrella del fútbol 1200000', 'f', 2, { habilidad: 'deporte', exige: 44, hasta: 36, viaja: true, turno: 'fines', gusto: 3, peso: 0.12, aparte: 'deporte' }),
  oficio('deportista', 'deporte', 'sin', 'Promesa del deporte 17500 > Deportista profesional 36000 > Campe[ón|ona] nacional 72000 > Campe[ón|ona] internacional 190000', 'f', 2, { habilidad: 'deporte', exige: 42, hasta: 38, viaja: true, gusto: 3, peso: 0.12, aparte: 'deporte' }),
  oficio('entrenadorDeportivo', 'deporte', 'sin', 'Segund[o|a] entrenador[|a] 26000 > Entrenador[|a] profesional 62000 > Entrenador[|a] de élite 420000', 's', 3, { habilidad: 'liderazgo', exige: 34, viaja: true, turno: 'fines', gusto: 3, peso: 0.06, aparte: 'deporte' }),
  oficio('comentarista', 'deporte', 'sin', 'Comentarista deportiv[o|a] 31000 > Analista principal 68000', 'c', 1, { habilidad: 'deporte', viaja: true, turno: 'fines', gusto: 3, peso: 0.05, aparte: 'deporte' }),
  oficio('representante', 'deporte', 'bach', 'Ayudante de representación 22000 > Representante deportiv[o|a] 46000 > Director[|a] de agencia deportiva 98000', 'c', 2, { habilidad: 'negocios', viaja: true, gusto: 1, peso: 0.4 }),
  oficio('arbitro', 'deporte', 'eso', 'Árbitr[o|a] regional 17600 > Árbitr[o|a] nacional 32000 > Árbitr[o|a] de primera 95000', 'd', 3, { habilidad: 'deporte', exige: 28, hasta: 47, turno: 'fines', viaja: true, gusto: 1, peso: 0.25 }),
  oficio('entrenadorEquipo', 'deporte', 'grado:cafyd,fisico', 'Entrenador[|a] de cantera 19500 > Entrenador[|a] 36000 > Entrenador[|a] de primera 160000', 's', 3, { habilidad: 'liderazgo', exige: 22, turno: 'fines', viaja: true, gusto: 3 }),
  oficio('socorrista', 'deporte', 'eso', 'Socorrista 17300 > Coordinador[|a] de piscinas 21500', 'f', 1, { habilidad: 'deporte', turno: 'fines', parcial: true, peso: 1.2 }),
  // Campo
  oficio('ganadero', 'campo', 'sin', 'Ayudante de granja 17100 > Ganader[o|a] 22000 > Encargad[o|a] de explotación 29000', 'f', 2, { habilidad: 'manualidades', turno: 'fines', horas: 44, gusto: 1, peso: 1.8 }),
  oficio('pescador', 'campo', 'sin', 'Mariner[o|a] de pesca 19500 > Patr[ón|ona] de pesca 31000', 'f', 3, { turno: 'noches', horas: 48, viaja: true, peso: 0.9 }),
  oficio('agricultor', 'campo', 'sin', 'Tractorista 18500 > Agricultor[|a] 23000 > Encargad[o|a] de finca 29500', 'd', 2, { habilidad: 'manualidades', gusto: 1, peso: 1.8 }),
  oficio('viticultor', 'campo', 'grado:quimica,biologia,ambientales', 'Técnic[o|a] de viñedo 21500 > Enólog[o|a] 32000 > Director[|a] de bodega 50000', 'i', 1, { habilidad: 'cocina', gusto: 2 }),
  oficio('pastor', 'campo', 'sin', 'Pastor[|a] 17100 > Queser[o|a] artesan[o|a] 22000', 'd', 0, { turno: 'fines', horas: 46, gusto: 1, peso: 0.5 }),
  oficio('jornalero', 'campo', 'sin', 'Trabajador[|a] del campo 17100 > Capataz 21500', 'f', 2, { peso: 2, parcial: true }),
  oficio('jardinero', 'campo', 'medio:jardineria', 'Jardiner[o|a] 18000 > Jardiner[o|a] oficial 22500 > Encargad[o|a] de jardines 27500', 'd', 0, { peso: 2.5, gusto: 1 }),
  // Servicios personales
  oficio('peluquero', 'servicios', 'medio:peluqueria', 'Peluquer[o|a] 17500 > Estilista 21500 > Responsable de salón 27500', 'r', 1, { peso: 3, turno: 'partida' }),
  oficio('esteticista', 'servicios', 'superior:estetica', 'Esteticista 18200 > Responsable de centro de estética 25500', 'c', 1, { peso: 2.5 }),
  oficio('limpiador', 'servicios', 'sin', 'Limpiador[|a] 17100 > Encargad[o|a] de limpieza 20500', 'd', 1, { peso: 4, parcial: true, gusto: -1 }),
  oficio('vigilante', 'seguridad', 'eso', 'Vigilante de seguridad 19800 > Jef[e|a] de equipo de seguridad 24000', 'd', 1, { peso: 2, turno: 'noches' }),
  oficio('entrenador', 'deporte', 'superior:fisico,cafyd', 'Monitor[|a] de gimnasio 18000 > Entrenador[|a] personal 24000 > Director[|a] de gimnasio 34000', 'f', 1, { habilidad: 'deporte', peso: 3 }),
  oficio('tatuador', 'servicios', 'sin', 'Aprendiz de tatuaje 17100 > Tatuador[|a] 25000 > Tatuador[|a] de prestigio 42000', 'r', 1, { habilidad: 'dibujo', exige: 28, turno: 'partida', gusto: 2, peso: 0.6 }),
  oficio('adiestrador', 'servicios', 'sin', 'Cuidador[|a] de animales 17200 > Adiestrador[|a] 23000', 'd', 0, { habilidad: 'social', parcial: true, gusto: 2, peso: 1 }),
  oficio('conserje', 'servicios', 'sin', 'Conserje 17600 > Encargad[o|a] de finca urbana 21500', 's', 0, { peso: 1.5 }),
  oficio('funerario', 'servicios', 'eso', 'Emplead[o|a] de funeraria 19500 > Responsable de tanatorio 27000', 's', 2, { habilidad: 'social', turno: 'turnos', peso: 0.5 }),
  // Seguridad
  oficio('alarmas', 'seguridad', 'medio:electricidad,microinformatica', 'Instalador[|a] de alarmas 19800 > Técnic[o|a] de seguridad electrónica 26500', 'd', 1, { peso: 1.5 }),
  oficio('escolta', 'seguridad', 'eso', 'Escolta 26000 > Jef[e|a] de escoltas 36000', 'f', 3, { habilidad: 'deporte', experiencia: 2, viaja: true, turno: 'turnos', peso: 0.4 }),
  oficio('detective', 'seguridad', 'grado:derecho,psicologia', 'Investigador[|a] privad[o|a] 21500 > Detective 30000 > Director[|a] de agencia de detectives 43000', 'i', 2, { habilidad: 'ingenio', turno: 'flexible', gusto: 2, peso: 0.6 }),
  // Servicio público, por oposición
  oficio('prisiones', 'publico', 'bach', 'Funcionari[o|a] de prisiones 29500 > Jef[e|a] de servicios penitenciarios 36500', 'd', 3, { oposicion: 50, turno: 'turnos', peso: 0.4 }),
  oficio('agenteForestal', 'publico', 'medio:jardineria,ambientales', 'Agente forestal 24500 > Coordinador[|a] forestal 31000', 'f', 1, { oposicion: 52, gusto: 3, peso: 1.2 }),
  oficio('inspectorTrabajo', 'publico', 'grado:derecho,economia', 'Subinspector[|a] de trabajo 34000 > Inspector[|a] de trabajo 54000', 'd', 2, { oposicion: 74, habilidad: 'intelecto', peso: 0.4 }),
  oficio('diplomatico', 'publico', 'grado:derecho,politicas,economia,historia,traduccion', 'Secretari[o|a] de embajada 48000 > Cónsul 66000 > Embajador[|a] 88000', 's', 2, { oposicion: 84, habilidad: 'social', viaja: true, gusto: 2, peso: 0.3 }),
  oficio('notario', 'publico', 'grado:derecho', 'Notari[o|a] 78000 > Notari[o|a] de primera 125000', 'i', 1, { oposicion: 90, habilidad: 'intelecto', peso: 0.3 }),
  oficio('auxiliarPublico', 'publico', 'eso', 'Auxiliar administrativ[o|a] del Estado 21500 > Administrativ[o|a] del Estado 26500', 'd', 0, { oposicion: 52, peso: 0.7 }),
  oficio('correos', 'publico', 'eso', 'Carter[o|a] 19800 > Responsable de reparto 24500', 'd', 1, { oposicion: 42, peso: 0.7 }),
  oficio('policia', 'publico', 'bach', 'Policía 30500 > Oficial de policía 35500 > Inspector[|a] de policía 45000', 'f', 3, { oposicion: 60, habilidad: 'deporte', peso: 0.9, turno: 'turnos', gusto: 1 }),
  oficio('bombero', 'publico', 'bach', 'Bomber[o|a] 31500 > Cabo de bomberos 36500 > Jef[e|a] de parque 45000', 'f', 3, { oposicion: 66, habilidad: 'deporte', peso: 0.3, turno: 'turnos', gusto: 2 }),
  oficio('maestro', 'publico', 'grado:magisterio', 'Maestr[o|a] de primaria 32500 > Jef[e|a] de estudios 37000 > Director[|a] de colegio público 42500', 's', 2, { habilidad: 'social', oposicion: 60, peso: 5, horas: 36, gusto: 2 }),
  oficio('profesor', 'publico', 'master:profesorado', 'Profesor[|a] de instituto 37000 > Jef[e|a] de departamento 40500 > Director[|a] de instituto 47000', 's', 2, { habilidad: 'social', oposicion: 64, peso: 5 }),
  oficio('hacienda', 'publico', 'grado', 'Técnic[o|a] de cuentas públicas 38000 > Interventor[|a] del Estado 62000', 'i', 1, { habilidad: 'intelecto', oposicion: 76, peso: 0.4 }),
  oficio('juez', 'publico', 'grado:derecho', 'Juez[|a] 56000 > Magistrad[o|a] 76000', 'i', 3, { habilidad: 'intelecto', oposicion: 86, peso: 0.6 }),
  // Con su propio camino de entrada y de ascenso
  oficio('astronauta', 'ciencia', 'grado', 'Astronauta en formación 42000 > Astronauta 62000 > Comandante de misión 84000', 'i', 3, { habilidad: 'intelecto', viaja: true, gusto: 3, aparte: 'mision', peso: 0 }),
  oficio('espia', 'seguridad', 'bach', 'Agente en prácticas 33000 > Agente de inteligencia 46000 > Jef[e|a] de operaciones 68000', 'i', 3, { habilidad: 'social', viaja: true, gusto: 2, aparte: 'mision', peso: 0 }),
  oficio('militar', 'ejercito', 'eso', 'Soldado 20500 > Cabo 23000 > Cabo primero 25500 > Sargento 31000 > Brigada 35500 > Suboficial mayor 41000', 'f', 2, { habilidad: 'deporte', hasta: 58, viaja: true, aparte: 'ejercito', peso: 0.4 }),
  oficio('oficialMilitar', 'ejercito', 'grado', 'Teniente 36000 > Capit[án|ana] 43000 > Comandante 50000 > Teniente coronel 57000 > Coronel 66000 > General 84000', 'd', 2, { habilidad: 'liderazgo', hasta: 62, viaja: true, aparte: 'ejercito', peso: 0.12 }),
  oficio('politico', 'politica', 'bach', 'Concejal[|a] 19000 > Alcalde[|sa] 47000 > Parlamentari[o|a] 60000 > Ministr[o|a] 79000 > President[e|a] del Gobierno 95000 > Jef[e|a] de Estado 110000', 'c', 3, { habilidad: 'liderazgo', horas: 48, turno: 'fines', viaja: true, aparte: 'politica', peso: 0.05 }),
];
const porId = new Map(OFICIOS.map((o) => [o.id, o]));
export function oficioPorId(id: string): Oficio {
  const o = porId.get(id);
  if (!o) throw new Error(`Oficio desconocido: ${id}`);
  return o;
}
