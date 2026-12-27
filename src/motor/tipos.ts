import type { Azar } from './azar';

/** Cada sistema añade aquí sus propios datos (ver ARQUITECTURA.md). */
export interface DatosSistemas {}

/** Cada sistema añade aquí los eventos que anuncia. */
export interface Eventos {}

/** Lo que el jugador elige al crear una vida. Cada sistema añade sus opciones. */
export interface OpcionesVida {}

export type Sexo = 'hombre' | 'mujer';

export interface Fallecimiento {
  anio: number;
  edad: number;
  causa: string;
}

export interface Persona {
  id: string;
  nombre: string;
  apellidos: string;
  sexo: Sexo;
  nacimiento: { dia: number; mes: number; anio: number };
  paisId: string;
  ciudadId: string;
  /** Dónde nació, si después se ha ido a vivir a otro país. */
  origen?: string;
  /** Ciudad en la que nació, si no es en la que vive. */
  natal?: string;
  /** Cultura de su familia. Sin este dato, la española. */
  cultura?: string;
  /** Padres y madres legales; vacío si no se conocen. */
  progenitores: string[];
  adoptado?: true;
  /** Nació con donante: de quién de los dos es la sangre. */
  donante?: string;
  /** Nació en el mismo parto que esta otra persona. `iguales`: gemelos; si no, mellizos. */
  gemelo?: { con: string; iguales: boolean };
  fallecimiento: Fallecimiento | null;
}

/** Todo lo que se guarda en una partida. Solo contiene datos, nunca funciones. */
export interface Mundo {
  semilla: number;
  azar: number;
  anio: number;
  siguienteId: number;
  protagonistaId: string;
  personas: Record<string, Persona>;
  datos: DatosSistemas;
}

export interface Contexto {
  mundo: Mundo;
  azar: Azar;
  /** Da de alta a una persona en todos los sistemas al momento. */
  nacer(persona: Persona, opciones?: OpcionesVida): void;
  /** Borra del todo a alguien que ya no importa en esta historia. */
  olvidar(personaId: string): void;
  emitir<E extends keyof Eventos>(tipo: E, datos: Eventos[E]): void;
}

export interface Sistema {
  id: string;
  /** Prepara sus datos vacíos al empezar una vida. */
  iniciar?(ctx: Contexto): void;
  /** Crea el mundo inicial, cuando todos los sistemas ya están preparados. */
  poblar?(ctx: Contexto, opciones: OpcionesVida): void;
  /** Alta y baja de una persona. */
  nace?(ctx: Contexto, persona: Persona, opciones: OpcionesVida): void;
  olvida?(ctx: Contexto, personaId: string): void;
  /** Actúa una vez por cada año que pasa. */
  anual?(ctx: Contexto): void;
  /** Reacciona a lo que anuncian los demás sistemas. */
  escucha?: { [E in keyof Eventos]?: (ctx: Contexto, datos: Eventos[E]) => void };
  /** Sus datos son solo del protagonista: al seguir la partida con otra persona, empiezan de nuevo. */
  propio?: true;
  /** La partida sigue con otra persona. `despide` ocurre antes del cambio y `continua`, después. */
  despide?(ctx: Contexto, siguienteId: string): void;
  continua?(ctx: Contexto, anteriorId: string): void;
  /**
   * Copia sus datos antes de cada acción, si puede hacerlo más barato que copiándolo todo. Lo que comparta con el
   * original no se puede modificar: antes hay que sustituirlo por una copia.
   */
  copia?(datos: never): unknown;
  /** Si devuelve un motivo, el año no puede avanzar. */
  bloquea?(mundo: Mundo): string | null;
}
