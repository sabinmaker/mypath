import type { Sector } from '../oficios';

/**
 * Las normas de cada país que limitan lo que se puede hacer. Son las reales a finales de 2026, simplificadas: una por
 * asunto. Fuentes y criterio, en docs/DECISIONES.md (D-68). Con los años pueden levantarse y volver.
 */
export type Norma = 'estudios' | 'empleo' | 'salir' | 'musica' | 'alcohol' | 'aulas' | 'viajar' | 'permisoViajar' | 'permisoTrabajar' | 'permisoBoda' | 'partidos' | 'cerrado' | 'internet';
interface FichaNorma {
  nombre: string;
  explica: string;
  para: 'mujeres' | 'todos';
  /** Titular y texto cuando se levanta y cuando vuelve. */
  levanta: [titulo: string, texto: string];
  vuelve: [titulo: string, texto: string];
}
export const NORMAS: Record<Norma, FichaNorma> = {
  estudios: { nombre: 'Las niñas solo pueden estudiar hasta primaria', explica: 'Los institutos y las universidades están cerrados para ellas.', para: 'mujeres',
    levanta: ['Las niñas podrán volver al instituto', 'También se abren las universidades. El primer día había cola desde antes de amanecer.'], vuelve: ['Las niñas se quedan otra vez sin instituto', 'La norma vuelve a cerrarles la secundaria y la universidad.'] },
  empleo: { nombre: 'Las mujeres solo pueden trabajar en unos pocos oficios', explica: 'Sanidad, enseñanza a niñas, cuidados, campo o por su cuenta desde casa.', para: 'mujeres',
    levanta: ['Las mujeres podrán trabajar en cualquier oficio', 'Muchas han desempolvado títulos que llevaban años en un cajón.'], vuelve: ['Se vuelve a limitar el trabajo de las mujeres', 'Solo quedan abiertos unos pocos oficios.'] },
  salir: { nombre: 'Las mujeres no pueden entrar en parques, gimnasios ni recintos deportivos', explica: 'El deporte y muchos planes al aire libre quedan fuera.', para: 'mujeres',
    levanta: ['Los parques y los gimnasios se abren a las mujeres', 'El primer fin de semana los columpios no han parado.'], vuelve: ['Parques y gimnasios se cierran otra vez a las mujeres', 'La norma entra en vigor desde hoy.'] },
  musica: { nombre: 'No se permite la música en público', explica: 'No hay conciertos, espectáculos ni locales para bailar.', para: 'todos',
    levanta: ['Vuelve la música a la calle', 'Han salido instrumentos de todos los armarios.'], vuelve: ['Se prohíbe de nuevo la música en público', 'Se han suspendido los conciertos que había anunciados.'] },
  alcohol: { nombre: 'El alcohol y el juego están prohibidos', explica: 'No hay bares de copas, discotecas ni casinos.', para: 'todos',
    levanta: ['Se permiten los locales con licencia para vender alcohol', 'Serán pocos y con horario corto.'], vuelve: ['Se prohíbe otra vez vender alcohol', 'Los locales con licencia tienen que cerrar.'] },
  aulas: { nombre: 'Niños y niñas estudian separados', explica: 'Hasta la universidad, las clases no son mixtas.', para: 'todos',
    levanta: ['Las clases podrán ser mixtas', 'Cada centro decidirá cuándo empieza.'], vuelve: ['Las clases vuelven a separar a niños y niñas', 'El cambio llega con el próximo curso.'] },
  viajar: { nombre: 'Las mujeres necesitan un familiar que las acompañe para viajar lejos', explica: 'Tiene que ser su marido, su padre o un hermano adulto.', para: 'mujeres',
    levanta: ['Las mujeres podrán viajar solas', 'Ya no hará falta que las acompañe nadie.'], vuelve: ['Las mujeres vuelven a necesitar acompañante para viajar', 'La norma afecta a los viajes largos y al extranjero.'] },
  permisoViajar: { nombre: 'Un familiar puede impedir que una mujer salga del país', explica: 'Decide su marido o, si no está casada, su padre.', para: 'mujeres',
    levanta: ['Las mujeres podrán salir del país sin permiso', 'Bastará con su pasaporte, como a cualquiera.'], vuelve: ['Vuelve el permiso familiar para que una mujer salga del país', 'Se pedirá en la frontera.'] },
  permisoTrabajar: { nombre: 'El marido puede oponerse a que su mujer trabaje', explica: 'Solo afecta a las mujeres casadas.', para: 'mujeres',
    levanta: ['Las mujeres casadas podrán trabajar sin que nadie se oponga', 'La norma llevaba décadas escrita.'], vuelve: ['El marido podrá oponerse otra vez a que su mujer trabaje', 'La norma recupera un artículo antiguo.'] },
  permisoBoda: { nombre: 'Una mujer necesita el visto bueno de su padre para casarse', explica: 'Si no vive, decide un hermano adulto.', para: 'mujeres',
    levanta: ['Las mujeres podrán casarse sin el visto bueno de su familia', 'Firmarán ellas, y basta.'], vuelve: ['Vuelve a hacer falta el visto bueno familiar para casarse', 'Solo se pide a las mujeres.'] },
  partidos: { nombre: 'No hay partidos políticos legales', explica: 'No se puede hacer carrera en la política.', para: 'todos',
    levanta: ['Se legalizan los partidos políticos', 'En una semana se han registrado once con nombres muy parecidos.'], vuelve: ['Los partidos políticos dejan de ser legales', 'Sus sedes tendrán que cerrar.'] },
  cerrado: { nombre: 'Nadie puede salir del país sin permiso del Gobierno', explica: 'Casi nunca se da. A quien intenta irse sin él, si lo descubren, lo encarcelan.', para: 'todos',
    levanta: ['Se podrá salir del país sin pedir permiso', 'En la estación, la cola daba la vuelta a la plaza.'], vuelve: ['Vuelve a hacer falta permiso para salir del país', 'Las fronteras se cierran esta misma noche.'] },
  internet: { nombre: 'No hay acceso a internet', explica: 'Solo existe una red interna, sin redes sociales ni páginas de fuera.', para: 'todos',
    levanta: ['Internet se abre a todo el mundo', 'La primera tarde no ha cargado nada, de tanta gente que entraba.'], vuelve: ['Se corta otra vez el acceso a internet', 'Vuelve a quedar solo la red interna.'] },
};

const lista = (x: string) => x.split(' ') as Norma[];
export const NORMAS_DE: Record<string, Norma[]> = {
  af: lista('estudios empleo salir musica alcohol aulas viajar partidos'),
  ye: lista('alcohol aulas viajar permisoTrabajar permisoBoda'),
  ir: lista('alcohol aulas permisoViajar permisoTrabajar permisoBoda'),
  sa: lista('alcohol aulas permisoBoda partidos'), kw: lista('alcohol aulas permisoBoda'), qa: lista('aulas permisoViajar permisoBoda partidos'),
  ae: lista('aulas permisoBoda partidos'), om: lista('aulas permisoBoda partidos'), bh: lista('aulas permisoTrabajar permisoBoda'),
  iq: lista('permisoViajar'), jo: lista('permisoTrabajar'), sy: lista('permisoTrabajar'), bn: lista('alcohol'),
  ly: lista('alcohol permisoViajar'), eg: lista('permisoTrabajar'), so: lista('alcohol'), mr: lista('alcohol permisoTrabajar'),
  cm: lista('permisoTrabajar'), td: lista('permisoTrabajar'), km: lista('permisoTrabajar'), gq: lista('permisoTrabajar'), sz: lista('permisoTrabajar'), gw: lista('permisoTrabajar'),
  kp: lista('partidos cerrado internet'), er: lista('partidos cerrado'),
};
/** Desde cuándo existe la más reciente de todas: quien ya había pasado del instituto sí pudo estudiar. */
export const ESTUDIOS_DESDE = 2021;
/** A quién afecta el permiso para salir del país, donde no es a todas. */
export const PERMISO_VIAJAR: Record<string, 'casadas' | 'solteras'> = { ir: 'casadas', qa: 'solteras' };
export const EDAD_SOLTERAS = 25;

export const SECTORES_ABIERTOS = new Set<Sector>(['sanidad', 'cuidados', 'educacion', 'campo']);
/** Lo que se puede hacer por cuenta propia sin salir de casa. */
export const DESDE_CASA = new Set(['artesano', 'cocinero', 'traductor', 'programador', 'disenador', 'escritor', 'profesor', 'asesor', 'consultor', 'medico']);

const conjunto = (x: string) => new Set(x.split(' '));
export const PLANES_VETADOS: Partial<Record<Norma, Set<string>>> = {
  alcohol: conjunto('fiesta bar casino'),
  musica: conjunto('fiesta festival concierto opera teatro monologos circo cine'),
  salir: conjunto('parque atracciones spa partido carreras'),
};
export const AFICIONES_VETADAS: Partial<Record<Norma, Set<string>>> = {
  musica: conjunto('musica coro baile teatro dj'),
  salir: conjunto('deporte escalada surf patinaje hipica correr futbol baloncesto padel natacion ciclismo artes tenis golf rugby voleibol beisbol boxeo kickboxing muaythai karate taekwondo judo jiujitsu lucha karts motos esqui exploradores senderismo pesca'),
};
/** Lo que cuentan los sucesos y las invitaciones que allí no podría pasar. */
export const TEXTOS_VETADOS: Partial<Record<Norma, RegExp>> = {
  alcohol: /\bbar(es)?\b|cerveza|\bvino\b|\bcopas\b|borrach|discotec|casino/i,
  musica: /fiesta|conciert|discotec|festival|verbena|orquesta|karaoke|\bbail/i,
  internet: /internet|redes sociales|en l[ií]nea|v[ií]deo|videojuego|seguidores|\bapp\b|aplicaci[oó]n|\bgrupo de mensajes|correo electr/i,
  cerrado: /aeropuerto|vuelo|en el extranjero|al extranjero|otro pa[ií]s/i,
  salir: /gimnasio|piscina|partido de|entrenador|playa|f[uú]tbol|parque de atracciones|carrera popular/i,
};

/** Lo que se puede hacer cuando no te dejan estudiar. */
export type Aparte = 'escondidas' | 'internet' | 'oficio';
export const APARTE: Record<Aparte, { nombre: string; explica: string; cunde: number; riesgo: number }> = {
  escondidas: { nombre: 'Estudiar a escondidas', explica: 'Una maestra da clase en una casa. Se aprende mucho, pero si se descubre, se acaba.', cunde: 1, riesgo: 0.13 },
  internet: { nombre: 'Estudiar por internet', explica: 'Más discreto y más lento. A veces la conexión falla durante meses.', cunde: 0.75, riesgo: 0.12 },
  oficio: { nombre: 'Aprender un oficio en casa', explica: 'Costura y artesanía. Sin apenas riesgo, y te servirá para ganar dinero desde casa.', cunde: 1, riesgo: 0 },
};
/** Probabilidad de cada año de que una norma se levante, y de que vuelva una que se levantó. */
export const CAMBIAN = { levanta: 0.006, vuelve: 0.02, tregua: 3 };
export const ASILO = { base: 0.6, visado: 0.07, adelanto: 0.4, /** Donde no se puede salir, llegar ya es lo difícil. */ cerrado: 0.45, descubren: 0.5 };
