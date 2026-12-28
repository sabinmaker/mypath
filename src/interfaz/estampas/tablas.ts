import { oficioPorId, type Sector } from '../../datos/oficios';
import { TITULOS } from '../../datos/titulos';
import { ESTAMPAS, type Pinta } from './nuevas';

export { ESTAMPAS };
export type NombreEstampa = keyof typeof ESTAMPAS;
export const estampa = (n: NombreEstampa): Pinta => ESTAMPAS[n];
type Tabla = Record<string, NombreEstampa>;

/** El dibujo de cada opción en las decisiones que lo llevan. */
export function dibujoDeOpcion(origen: string | undefined, sucesoId: string, opcion: string): NombreEstampa | null {
  const n = origen === 'colegio' && sucesoId.startsWith('buscan:') ? ({ irte: 'puerta', hablar: 'charla', avisar: 'silbato', pegar: 'golpe-punetazo' } as Tabla)[opcion]
    : origen === 'vinculos' && /^(golpe|zona)/.test(sucesoId) ? (opcion === 'parar' ? 'apreton' : `${sucesoId.startsWith('golpe') ? 'golpe' : 'zona'}-${opcion}`) : null;
  return n && n in ESTAMPAS ? n as NombreEstampa : null;
}

/** Los planes tienen casi todos un dibujo con su mismo nombre. */
export const DE_PLAN = (id: string) => id as NombreEstampa;
export const DE_CATEGORIA_PLAN: Tabla = { fiestas: 'fiesta', cultura: 'teatro', restaurantes: 'cenar', libre: 'parque' };
export const DE_AFICION: Tabla = {
  escalada: 'escalada', surf: 'surf', patinaje: 'patinaje', ceramica: 'torno', costura: 'coser', dj: 'mezclas', hipica: 'silla',
  musica: 'guitarra', deporte: 'atletismo', dibujo: 'paleta', cocina: 'chef', escritura: 'pluma', manualidades: 'martillo', gimnasio: 'gimnasio', correr: 'correr', futbol: 'futbol', baloncesto: 'baloncesto', padel: 'padel', natacion: 'natacion', ciclismo: 'ciclismo', artes: 'artes', tenis: 'tenis', golf: 'golf', rugby: 'rugby', voleibol: 'voleibol', beisbol: 'beisbol', boxeo: 'boxeo', kickboxing: 'kickboxing', muaythai: 'muaythai', karate: 'karate', taekwondo: 'taekwondo', judo: 'judo', jiujitsu: 'jiujitsu', lucha: 'lucha', karts: 'karts', motos: 'motos', esqui: 'esqui', yoga: 'yoga', baile: 'baile', teatro: 'teatro', coro: 'monologos', fotografia: 'camara', lectura: 'libro', ajedrez: 'ajedrez', idiomas: 'bocadillos', videojuegos: 'mando', astronomia: 'telescopio', magia: 'chistera', inventos: 'robot', debate: 'atril', mercadillo: 'puesto', exploradores: 'fogata', senderismo: 'bota', huerto: 'regadera', pesca: 'pesca', aves: 'pajaro',
};
/** El dibujo de una afición o, en la música, el de su instrumento. */
export const dibujoAficion = (id: string, estilo?: string): NombreEstampa => (id === 'musica' && estilo && estilo in ESTAMPAS ? estilo as NombreEstampa : DE_AFICION[id]!);
/** El cinturón o el brazalete de ese color. */
export const dibujoCinturon = (pieza: string, color: string) => `${pieza === 'Brazalete' ? 'brazalete' : 'cinturon'}-${color}` as NombreEstampa;
export const DE_TALENTO: Tabla = { actuacion: 'claqueta', musica: 'guitarra', deporte: 'futbol', crimen: 'llaves', arte: 'paleta', escritura: 'pluma', estudios: 'libro', cocina: 'chef' };
export const DE_GRUPO_AFICION: Tabla = { Cuerpo: 'gimnasio', Arte: 'paleta', Mente: 'ajedrez', Casa: 'martillo', 'Aire libre': 'aire' };
export const DE_DEPORTE: Tabla = { futbol: 'futbol', baloncesto: 'baloncesto', tenis: 'tenis', boxeo: 'boxeo', mma: 'mma', rugby: 'rugby', voleibol: 'voleibol', beisbol: 'beisbol', atletismo: 'atletismo', natacion: 'natacion', ciclismo: 'ciclismo', golf: 'golf', automovilismo: 'carreras', motociclismo: 'motos', invierno: 'esqui' };
export const DE_DESCANSO: Tabla = { dias: 'palmera', dormir: 'cama', siesta: 'luna', meditar: 'yoga', querido: 'sofa', mascota: 'huella', masaje: 'spa', escapada: 'maleta', libres: 'calendario' };
export const DE_SITIO: Tabla = { restaurante: 'cena', bar: 'bar', cafeteria: 'cafe', gimnasio: 'gimnasio', libreria: 'libro', deportivo: 'futbol', cultural: 'teatro', asociacion: 'voluntariado' };
export const DE_CITA: Tabla = { paseo: 'paseo', cafe: 'cafe', cena: 'cenar', museo: 'museo', juegos: 'bolos', escalada: 'escalada' };
export const DE_TRANSPORTE: Tabla = { avion: 'avion', coche: 'coche', barco: 'barco' };
export const DE_ALOJAMIENTO: Tabla = { camping: 'fogata', economico: 'hotelito', apartamento: 'edificios', rural: 'casa', estandar: 'hotel', superior: 'spa', todoincluido: 'palmera', lujo: 'hotelazo' };
export const DE_CONCURSO: Tabla = { preguntas: 'interrogacion', cocina: 'chef', convivencia: 'tele' };

/** Un dibujo por sector: todos los trabajos del mismo sector lo comparten. */
export const DE_SECTOR = {
  comercio: 'puesto', hosteleria: 'chef', turismo: 'maleta', oficina: 'oficina', finanzas: 'maletin', sanidad: 'botiquin', cuidados: 'manos', educacion: 'pizarra', ingenieria: 'engranaje', tecnologia: 'chip', industria: 'fabrica', construccion: 'casco', tecnicos: 'llave',
  transporte: 'camion', comunicacion: 'monologos', arte: 'caballete', derecho: 'balanza', ciencia: 'matraz', deporte: 'silbato', campo: 'tractor', seguridad: 'placa', publico: 'ayuntamiento', ejercito: 'cascomilitar', politica: 'urna', servicios: 'tijeras',
} satisfies Record<Sector, NombreEstampa>;
export const estampaOficio = (id: string) => DE_SECTOR[oficioPorId(id).sector];
export const DE_CAMPO: Tabla = { salud: 'botiquin', educacion: 'pizarra', derecho: 'balanza', empresa: 'monedas', ingenieria: 'engranaje', informatica: 'portatil', ciencias: 'matraz', letras: 'pluma', comunicacion: 'prensa', arte: 'paleta', social: 'manos', oficios: 'llave', hosteleria: 'chef', imagen: 'tijeras', deporte: 'medalla' };
export function estampaEstudio(id: string): NombreEstampa {
  if (id.startsWith('oposicion:')) return estampaOficio(id.slice('oposicion:'.length));
  const t = TITULOS.find((x) => x.id === id);
  return id === 'infantil' || id === 'primaria' ? 'mochila' : id === 'eso' ? 'libro' : t ? DE_CAMPO[t.campo]! : 'birrete';
}
export const DE_CURSO: Tabla = { auxilios: 'botiquin', ofimatica: 'portatil', programacion: 'chip', marketing: 'movil', contabilidad: 'monedas', atencion: 'charla', alimentos: 'chef', carretilla: 'paquete', prevencion: 'casco', dependencia: 'manos', bricolaje: 'martillo', oratoria: 'atril', equipos: 'apreton', dibujoDigital: 'camara', escritura: 'pluma' };
export const DE_ACCION_ESTUDIO: Tabla = { repasar: 'libro', deberes: 'pluma', biblioteca: 'estanteria', grupo: 'charla', clases: 'pizarra', tutoria: 'bocadillos', examenes: 'examen', extraescolar: 'futbol', competicion: 'trofeo' };
export const DE_ACCION_TRABAJO: Tabla = { consejo: 'charla', idea: 'bombilla', condiciones: 'reloj', equipo: 'bar', formar: 'pizarra', vacaciones: 'palmera', permiso: 'calendario' };
export const DE_FAENA: Tabla = { n: 'grafica', p: 'trofeo', r: 'dado', d: 'billetes', t: 'apreton' };
export const DE_APARTE: Tabla = { escondidas: 'candado', internet: 'portatil', oficio: 'martillo' };
export const DE_PROFESION: Tabla = { abogado: 'balanza', medico: 'botiquin', psicologo: 'mente', fisio: 'camilla', arquitecto: 'plano', consultor: 'grafica', asesor: 'maletin', programador: 'portatil', disenador: 'paleta', fotografo: 'camara', traductor: 'bocadillos', profesor: 'pizarra', entrenador: 'gimnasio', creador: 'movil', escritor: 'pluma', musico: 'guitarra', reparaciones: 'llave', peluquero: 'tijeras', artesano: 'martillo', cocinero: 'chef' };
export const DE_CUERPO: Tabla = { tierra: 'cascomilitar', mar: 'ancla', aire: 'caza' };
export const DE_ESCALA: Tabla = { tropa: 'cascomilitar', oficial: 'medalla' };
export const DE_ACCION_MILITAR: Tabla = { entrenar: 'gimnasio', curso: 'libro', permiso: 'casa', companeros: 'apreton', ascenso: 'medalla', destino: 'maleta' };
export const DE_POLITICA: Tabla = { reunion: 'reunion', calle: 'charla', discurso: 'atril', entrevista: 'prensa', debate: 'bocadillos', propuesta: 'documento', contactos: 'apreton' };
export const DE_ARTE: Tabla = { actor: 'claqueta', musico: 'concierto', cineasta: 'claqueta', escritor: 'pluma', artista: 'paleta', comico: 'monologos', bailarin: 'baile' };

export const DE_NEGOCIO: Tabla = {
  'tienda-linea': 'paquete', 'autonomo-reformas': 'rodillo', fotografia: 'camara', academia: 'pizarra', programacion: 'portatil', peluqueria: 'tijeras', bar: 'bar', cafeteria: 'cafe', restaurante: 'cena', panaderia: 'pan', fruteria: 'manzana', libreria: 'libro', ropa: 'camiseta', floristeria: 'ramo', gimnasio: 'gimnasio', taller: 'llave', gestoria: 'carpeta', fisioterapia: 'camilla', 'casa-rural': 'casa', fabrica: 'fabrica', aplicaciones: 'movil', hotel: 'hotel', constructora: 'grua', inmobiliaria: 'llaves', mensajeria: 'furgoneta', camiones: 'camion', consultora: 'grafica', sala: 'concierto', productora: 'claqueta', conservas: 'lata',
  canina: 'huella', optica: 'gafas', autoescuela: 'carneB', camping: 'fogata', videojuegos: 'mando', solar: 'sol', jugueteria: 'robot', instrumentos: 'guitarra', vivero: 'regadera', balneario: 'spa',
};
const DE_INVERSION: Tabla = { deposito: 'hucha', 'renta-fija': 'documento', mixto: 'quesito', mundial: 'globo', espana: 'grafica', tecnologico: 'chip', inmobiliario: 'edificios', cripto: 'cripto', pensiones: 'paraguas', ahorro: 'hucha', fondo: 'quesito', accion: 'grafica' };
export const DE_SECTOR_BOLSA: Tabla = { tecnologia: 'chip', automocion: 'coche', energia: 'rayo', alimentacion: 'trigo', banca: 'banco', farmacia: 'pastillas', telecomunicaciones: 'antena', transporte: 'barco', industria: 'fabrica', entretenimiento: 'claqueta' };
/** Primero lo propio; si no, su sector; y si no, su tipo. */
export const estampaActivo = (a: { id: string; tipo: string; sector?: string }): NombreEstampa => DE_INVERSION[a.id] ?? DE_SECTOR_BOLSA[a.sector ?? ''] ?? DE_INVERSION[a.tipo] ?? 'grafica';
export const DE_CARNET: Tabla = { AM: 'carneAM', B: 'carneB', A: 'carneA', barco: 'carneBarco', helicoptero: 'carneHelicoptero', avion: 'carneAvion' };

export const DE_PRUEBA: Tabla = { analitica: 'gota', corazon: 'latido', cribado: 'lupa', imagen: 'radiografia', sentidos: 'gafas', genetica: 'adn' };
export const DE_CUIDADO: Tabla = { hablar: 'charla', escribir: 'pluma', naturaleza: 'paseo', desconectar: 'sofa', terapia: 'mente' };
export const DE_DOLENCIA: Tabla = { grave: 'latido', cronica: 'pastillas', mental: 'mente', leve: 'termometro', lesion: 'tirita' };
export const DE_CIRUGIA: Tabla = { narizFina: 'nariz', narizCorta: 'nariz', orejas: 'oreja', labios: 'labios', menton: 'menton', pomulos: 'cara', parpados: 'ojo', estirar: 'cara', cuerpo: 'silueta', pelo: 'pelo' };

export const DE_DELITO: Tabla = { economicos: 'maletin', estafas: 'antifaz', robos: 'saco', atracos: 'cajafuerte', empresas: 'documento', sustancias: 'frasco', agresiones: 'puno', propiedad: 'ventana', graves: 'cinta' };
export const DE_PRISION: Tabla = { ayudar: 'apreton', respeto: 'puno', enfrentarse: 'puno', paces: 'apreton', trapicheo: 'paquete', recurso: 'balanza', plan: 'candado', fuga: 'puerta' };
export const DE_RUTINA: Tabla = { estudiar: 'libro', trabajar: 'martillo', discreto: 'barrotes' };
export const DE_SALIDA: Tabla = { pagar: 'billetes', huir: 'avion', colaborar: 'placa' };
export const DE_GRUPO_CLASE: Tabla = { populares: 'gafassol', deportistas: 'futbol', estudiosos: 'libro', artistas: 'teatro', rebeldes: 'monopatin', tranquilos: 'mochila' };
export const DE_RESPUESTA: Tabla = { casa: 'casa', profesor: 'pizarra', cara: 'puno', amigos: 'manos', callar: 'candado' };
export const DE_TRAVESURA: Tabla = { notitas: 'avionpapel', recreo: 'futbol', reloj: 'reloj', imitar: 'teatro', saltarse: 'puerta', copiar: 'examen', rana: 'rana', timbre: 'campana' };
export const DE_NOTICIA: Tabla = { politica: 'urna', economia: 'monedas', sociedad: 'charla', deportes: 'trofeo', ciencia: 'matraz', educacion: 'pizarra', salud: 'botiquin', conflictos: 'globo', ambiente: 'sol' };
