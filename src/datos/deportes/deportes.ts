import type { LigaReal } from './clubes';

/** Los deportes que se pueden practicar en serio. Para añadir uno basta con una ficha: el formato decide cómo se compite. */
export type DeporteId = 'futbol' | 'baloncesto' | 'tenis' | 'boxeo' | 'mma' | 'rugby' | 'voleibol' | 'beisbol' | 'atletismo' | 'natacion' | 'ciclismo' | 'golf' | 'automovilismo' | 'motociclismo' | 'invierno';
/** `equipo`: ligas con jornadas. `cuadro`: torneos eliminatorios con ranking. `pruebas`: calendario por puntos. `combate`: categorías de peso. */
export type Formato = 'equipo' | 'cuadro' | 'pruebas' | 'combate';
export interface Cifra { nombre: string; /** Peso de cada posición. */ peso: number[]; /** Lo que se reparte por partido; sin dato, lo que marca el equipo. */ total?: number }
export interface FichaDeporte {
  id: DeporteId; nombre: string; formato: Formato;
  /** Carrera completa o simulación más sencilla. */
  completo: boolean;
  /** Aficiones con las que se empieza y se aprende. */
  aficiones: string[];
  tecnica: [id: string, nombre: string][];
  posiciones?: { nombre: string; titulares: number; suplentes: number; /** Lo que más cuenta en ese puesto. */ clave: string[] }[];
  cifras?: Cifra[];
  /** Las cifras se cuentan por partido, no en total. */
  media?: true;
  /** Marcador medio de un equipo. */
  base?: number;
  /** Edades: competir, ser profesional y lo que aguanta el cuerpo. */
  compite: number; pro: number; tope: number;
  /** Lo que pesa el físico, de 0 a 1. */
  fisico: number;
  /** Riesgo de lesión respecto a lo normal. */
  riesgo: number;
  ligaReal?: LigaReal[];
  pruebas?: string[];
}

export const DEPORTES: FichaDeporte[] = [
  { id: 'futbol', nombre: 'Fútbol', formato: 'equipo', completo: true, aficiones: ['futbol'], base: 1.35, compite: 8, pro: 16, tope: 41, fisico: 0.32, riesgo: 1.1, ligaReal: ['premier', 'laliga', 'bundesliga', 'seriea', 'ligue1', 'brasileirao', 'argentina', 'saudi'],
    tecnica: [['regate', 'Regate'], ['tiro', 'Tiro'], ['pase', 'Pase'], ['control', 'Control'], ['defensa', 'Defensa'], ['velocidad', 'Velocidad con balón'], ['aguante', 'Aguante'], ['aereo', 'Juego aéreo']],
    posiciones: [{ nombre: 'Porter[o|a]', titulares: 1, suplentes: 1, clave: ['defensa', 'aereo', 'control'] }, { nombre: 'Defensa', titulares: 4, suplentes: 2, clave: ['defensa', 'aereo', 'velocidad'] }, { nombre: 'Centrocampista', titulares: 3, suplentes: 2, clave: ['pase', 'control', 'aguante'] }, { nombre: 'Delanter[o|a]', titulares: 3, suplentes: 2, clave: ['tiro', 'regate', 'velocidad'] }],
    cifras: [{ nombre: 'Goles', peso: [0, 0.35, 1.1, 3.3] }, { nombre: 'Asistencias', peso: [0.03, 0.6, 1.9, 1.7], total: 1 }] },
  { id: 'baloncesto', nombre: 'Baloncesto', formato: 'equipo', completo: true, aficiones: ['baloncesto'], base: 82, compite: 8, pro: 16, tope: 41, fisico: 0.35, riesgo: 1, media: true, ligaReal: ['nba'],
    tecnica: [['dos', 'Tiros de dos'], ['triples', 'Triples'], ['libres', 'Tiros libres'], ['mates', 'Mates'], ['manejo', 'Manejo del balón'], ['pase', 'Pases'], ['defensa', 'Defensa'], ['rebotes', 'Rebotes'], ['bloqueos', 'Bloqueos']],
    posiciones: [{ nombre: 'Base', titulares: 1, suplentes: 1, clave: ['manejo', 'pase', 'triples'] }, { nombre: 'Escolta', titulares: 1, suplentes: 1, clave: ['triples', 'dos', 'libres'] }, { nombre: 'Alero', titulares: 1, suplentes: 1, clave: ['dos', 'triples', 'defensa'] }, { nombre: 'Ala-pívot', titulares: 1, suplentes: 1, clave: ['rebotes', 'dos', 'mates'] }, { nombre: 'Pívot', titulares: 1, suplentes: 1, clave: ['bloqueos', 'rebotes', 'mates'] }],
    cifras: [{ nombre: 'Puntos', peso: [1.1, 1.2, 1.05, 0.9, 0.9] }, { nombre: 'Rebotes', peso: [0.6, 0.6, 0.9, 1.4, 1.8], total: 43 }, { nombre: 'Asistencias', peso: [2.2, 1.1, 0.9, 0.6, 0.5], total: 25 }] },
  { id: 'tenis', nombre: 'Tenis', formato: 'cuadro', completo: true, aficiones: ['tenis'], compite: 9, pro: 16, tope: 41, fisico: 0.34, riesgo: 0.9,
    tecnica: [['saque', 'Saque'], ['derecha', 'Derecha'], ['reves', 'Revés'], ['volea', 'Volea'], ['devolucion', 'Devolución'], ['precision', 'Precisión'], ['potencia', 'Potencia'], ['movilidad', 'Movilidad']] },
  { id: 'boxeo', nombre: 'Boxeo', formato: 'combate', completo: true, aficiones: ['boxeo'], compite: 14, pro: 18, tope: 41, fisico: 0.42, riesgo: 1.2,
    tecnica: [['tecnica', 'Técnica'], ['guardia', 'Defensa'], ['desplazamiento', 'Desplazamiento'], ['ritmo', 'Ritmo'], ['estrategia', 'Lectura del rival']] },
  { id: 'mma', nombre: 'Artes marciales mixtas', formato: 'combate', completo: true, aficiones: ['boxeo', 'kickboxing', 'muaythai', 'karate', 'taekwondo', 'judo', 'jiujitsu', 'lucha', 'artes'], compite: 16, pro: 18, tope: 42, fisico: 0.42, riesgo: 1.3,
    tecnica: [['pie', 'Combate en pie'], ['cuerpo', 'Cuerpo a cuerpo'], ['suelo', 'Trabajo en el suelo'], ['guardia', 'Defensa'], ['ritmo', 'Ritmo'], ['estrategia', 'Lectura del rival']] },
  { id: 'rugby', nombre: 'Rugby', formato: 'equipo', completo: false, aficiones: ['rugby'], base: 23, compite: 8, pro: 18, tope: 38, fisico: 0.45, riesgo: 1.4,
    tecnica: [['pase', 'Pase'], ['placaje', 'Placaje'], ['carrera', 'Carrera'], ['patada', 'Patada'], ['mele', 'Melé']],
    posiciones: [{ nombre: 'Delanter[o|a]', titulares: 8, suplentes: 3, clave: ['mele', 'placaje'] }, { nombre: 'Tres cuartos', titulares: 7, suplentes: 3, clave: ['carrera', 'pase'] }], cifras: [{ nombre: 'Ensayos', peso: [0.6, 1.5], total: 2.7 }] },
  { id: 'voleibol', nombre: 'Voleibol', formato: 'equipo', completo: false, aficiones: ['voleibol'], base: 2, compite: 8, pro: 17, tope: 39, fisico: 0.4, riesgo: 0.8,
    tecnica: [['saque', 'Saque'], ['recepcion', 'Recepción'], ['colocacion', 'Colocación'], ['remate', 'Remate'], ['bloqueo', 'Bloqueo']],
    posiciones: [{ nombre: 'Colocador[|a]', titulares: 1, suplentes: 1, clave: ['colocacion', 'saque'] }, { nombre: 'Rematador[|a]', titulares: 3, suplentes: 2, clave: ['remate', 'recepcion'] }, { nombre: 'Central', titulares: 2, suplentes: 1, clave: ['bloqueo', 'remate'] }], media: true, cifras: [{ nombre: 'Puntos', peso: [0.4, 1.7, 1.1], total: 62 }] },
  { id: 'beisbol', nombre: 'Béisbol', formato: 'equipo', completo: false, aficiones: ['beisbol'], base: 4.5, compite: 8, pro: 18, tope: 42, fisico: 0.3, riesgo: 0.7,
    tecnica: [['bateo', 'Bateo'], ['lanzamiento', 'Lanzamiento'], ['recogida', 'Recogida'], ['bases', 'Carrera de bases']],
    posiciones: [{ nombre: 'Lanzador[|a]', titulares: 2, suplentes: 2, clave: ['lanzamiento', 'recogida'] }, { nombre: 'Jugador[|a] de campo', titulares: 7, suplentes: 3, clave: ['bateo', 'recogida'] }], cifras: [{ nombre: 'Carreras', peso: [0.1, 1.3] }] },
  { id: 'atletismo', nombre: 'Atletismo', formato: 'pruebas', completo: false, aficiones: ['deporte'], compite: 10, pro: 18, tope: 39, fisico: 0.6, riesgo: 1, tecnica: [['salida', 'Salida'], ['zancada', 'Zancada'], ['ritmo', 'Ritmo'], ['tactica', 'Táctica']], pruebas: ['Mundial de atletismo', 'Reunión de Zúrich', 'Reunión de Bruselas', 'Reunión de Roma', 'Reunión de París', 'Campeonato nacional'] },
  { id: 'natacion', nombre: 'Natación', formato: 'pruebas', completo: false, aficiones: ['natacion'], compite: 9, pro: 17, tope: 35, fisico: 0.55, riesgo: 0.6, tecnica: [['salida', 'Salida'], ['viraje', 'Viraje'], ['brazada', 'Brazada'], ['ritmo', 'Ritmo']], pruebas: ['Mundial de natación', 'Copa del Mundo de Berlín', 'Copa del Mundo de Singapur', 'Trofeo de Barcelona', 'Campeonato nacional'] },
  { id: 'ciclismo', nombre: 'Ciclismo', formato: 'pruebas', completo: false, aficiones: ['ciclismo'], compite: 11, pro: 19, tope: 40, fisico: 0.62, riesgo: 1.3, tecnica: [['montana', 'Montaña'], ['contrarreloj', 'Contrarreloj'], ['esprint', 'Esprint'], ['descenso', 'Descenso']], pruebas: ['Tour de Francia', 'Giro de Italia', 'Vuelta a España', 'Milán-San Remo', 'Tour de Flandes', 'París-Roubaix', 'Lieja-Bastoña-Lieja'] },
  { id: 'golf', nombre: 'Golf', formato: 'pruebas', completo: false, aficiones: ['golf'], compite: 11, pro: 18, tope: 55, fisico: 0.12, riesgo: 0.3, tecnica: [['salida', 'Golpe de salida'], ['hierros', 'Hierros'], ['juegocorto', 'Juego corto'], ['putt', 'Putt']], pruebas: ['Masters de Augusta', 'PGA Championship', 'US Open de golf', 'Abierto Británico', 'The Players', 'Abierto de España'] },
  { id: 'automovilismo', nombre: 'Automovilismo', formato: 'pruebas', completo: false, aficiones: ['karts'], compite: 8, pro: 18, tope: 45, fisico: 0.25, riesgo: 0.7, tecnica: [['frenada', 'Frenada'], ['trazada', 'Trazada'], ['ruedas', 'Gestión de ruedas'], ['lluvia', 'Conducción en lluvia']], pruebas: ['Gran Premio de Mónaco', 'Gran Premio de España', 'Gran Premio de Gran Bretaña', 'Gran Premio de Italia', 'Gran Premio de Japón', 'Gran Premio de Brasil'] },
  { id: 'motociclismo', nombre: 'Motociclismo', formato: 'pruebas', completo: false, aficiones: ['motos'], compite: 8, pro: 18, tope: 42, fisico: 0.3, riesgo: 1.4, tecnica: [['frenada', 'Frenada'], ['curva', 'Paso por curva'], ['ruedas', 'Gestión de ruedas'], ['lluvia', 'Conducción en lluvia']], pruebas: ['Gran Premio de España', 'Gran Premio de Italia', 'Gran Premio de los Países Bajos', 'Gran Premio de Cataluña', 'Gran Premio de Japón', 'Gran Premio de la Comunidad Valenciana'] },
  { id: 'invierno', nombre: 'Deportes de invierno', formato: 'pruebas', completo: false, aficiones: ['esqui'], compite: 8, pro: 17, tope: 38, fisico: 0.45, riesgo: 1.4, tecnica: [['giro', 'Giro'], ['velocidad', 'Velocidad'], ['equilibrio', 'Equilibrio'], ['salto', 'Salto']], pruebas: ['Mundial de esquí', 'Copa del Mundo de Kitzbühel', 'Copa del Mundo de Wengen', 'Copa del Mundo de Val d’Isère', 'Copa del Mundo de Cortina d’Ampezzo'] },
];
const porId = new Map(DEPORTES.map((d) => [d.id, d]));
export const deportePorId = (id: DeporteId): FichaDeporte => porId.get(id)!;

export const FISICO: [id: string, nombre: string][] = [['resistencia', 'Resistencia'], ['velocidad', 'Velocidad'], ['fuerza', 'Fuerza'], ['agilidad', 'Agilidad'], ['condicion', 'Condición física']];

/** Lo que aporta cada arte marcial al perfil de MMA. */
export const DE_ARTES: Record<string, Record<string, number>> = {
  boxeo: { pie: 0.9, guardia: 0.8, ritmo: 0.6 }, kickboxing: { pie: 1, guardia: 0.6, ritmo: 0.6 }, muaythai: { pie: 1, cuerpo: 0.7, ritmo: 0.6 }, karate: { pie: 0.8, estrategia: 0.8 }, taekwondo: { pie: 0.8, ritmo: 0.6 },
  judo: { cuerpo: 1, suelo: 0.6 }, jiujitsu: { suelo: 1, estrategia: 0.7 }, lucha: { cuerpo: 1, suelo: 0.7, ritmo: 0.7 }, artes: { pie: 0.6, guardia: 0.6, estrategia: 0.6 },
};

/** Países donde un deporte tiene una liga fuerte. El resto se calcula con su nivel de vida. */
export const NIVEL_PAIS: Partial<Record<DeporteId, Record<string, number>>> = {
  futbol: { pt: 75, br: 75, ar: 73, nl: 73, be: 70, tr: 71, mx: 70, us: 68, sa: 71, gr: 67, at: 66, ch: 66, dk: 66, hr: 65, uy: 66, co: 65, jp: 66 },
  baloncesto: { es: 73, tr: 72, gr: 71, it: 69, fr: 70, de: 70, rs: 69, lt: 69, au: 68, ar: 62, br: 62, cn: 64 },
  rugby: { fr: 80, gb: 78, nz: 79, za: 78, ie: 76, au: 75, jp: 72, ar: 68, it: 67 }, voleibol: { it: 80, pl: 79, tr: 77, br: 77, jp: 74, fr: 72, us: 68 },
  beisbol: { us: 82, jp: 77, kr: 74, mx: 69, do: 70, cu: 69, ve: 68, ca: 70 },
};
/** Una palabra inventada delante del nombre de la ciudad: ningún club de estos existe. */
export const NOMBRES_CLUB = ['Estrella', 'Faro', 'Cometa', 'Marea', 'Roble', 'Halcones', 'Aurora', 'Puente', 'Trueno', 'Molino', 'Brújula', 'Dragones', 'Torre', 'Ribera', 'Lince', 'Volcán'];

/** Organizaciones y las ocho categorías tradicionales del boxeo, con su límite en kilos. */
export const BOXEO_ORGANIZACIONES = ['AMB', 'CMB', 'FIB', 'OMB'] as const;
export const PESOS_BOXEO: [string, number][] = [['Mosca', 50.8], ['Gallo', 53.5], ['Pluma', 57.2], ['Ligero', 61.2], ['Wélter', 66.7], ['Medio', 72.6], ['Semipesado', 79.4], ['Pesado', 200]];
