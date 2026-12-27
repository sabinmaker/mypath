import { nombresDe } from '../datos/lugares/culturas';
import { persona } from '../motor/consultas';
import { ciudadPorId, paisPorId } from '../datos/paises';
import { culturaDe, sortearApellidos, sortearCultura, sortearNombre } from './nombres';
import type { Contexto, OpcionesVida, Persona, Sexo, Sistema } from '../motor/tipos';

declare module '../motor/tipos' {
  interface OpcionesVida {
    nombre?: string;
    /** El primero viene del padre y el segundo, de la madre. Donde solo se lleva uno, el segundo no se usa. */
    apellido1?: string;
    apellido2?: string;
    sexo?: Sexo;
    paisId?: string;
    ciudadId?: string;
    /** Origen de la familia: decide nombres, apellidos y, con el lugar, los rasgos. */
    cultura?: string;
  }
  interface Eventos {
    'persona.fallece': { personaId: string; causa: string };
  }
}

const DIAS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

type Nueva = Pick<Persona, 'sexo' | 'paisId' | 'ciudadId'> &
  Partial<Pick<Persona, 'apellidos' | 'progenitores' | 'adoptado' | 'donante' | 'nombre' | 'fallecimiento' | 'cultura' | 'gemelo'>> & { anio: number; /** Día y mes, si ya se saben. */ dia?: Pick<Persona['nacimiento'], 'dia' | 'mes'> };

export const sortearSexo = ({ azar }: Contexto): Sexo => (azar.ocurre(0.512) ? 'hombre' : 'mujer');

const DE_FUERA = 0.18;
/** Ciudad en la que nació, o `null` si solo se sabe el país. */
export const ciudadNatal = (p: Persona): string | null => p.natal ?? (p.origen && ciudadPorId(p.ciudadId).paisId !== p.origen ? null : p.ciudadId);

/** Única forma de crear personas. */
export function crearPersona(ctx: Contexto, datos: Nueva, opciones?: OpcionesVida): Persona {
  const { mundo, azar } = ctx;
  const { anio, sexo, paisId, ciudadId } = datos;
  const padre = datos.progenitores?.[0] ? persona(mundo, datos.progenitores[0]) : null;
  const cultura = datos.cultura ?? (padre ? culturaDe(padre) : sortearCultura(azar, paisId, ciudadId));
  const mes = azar.entero(1, 12);
  // Entre hermanos no se repite nombre, y con el resto de la gente que conoces se evita mientras queden otros.
  const todas = Object.values(mundo.personas), todos = nombresDe(cultura, sexo, anio);
  const deHermanos = new Set(todas.filter((p) => p.progenitores.some((id) => datos.progenitores?.includes(id))).map((p) => p.nombre));
  const oidos = new Set(todas.filter((p) => !p.fallecimiento).map((p) => p.nombre));
  const posibles = todos.filter((n) => !deHermanos.has(n)), nuevos = posibles.filter((n) => !oidos.has(n));
  // Quien llega sin familia conocida no siempre es de la ciudad: una parte vino de otra del mismo país.
  const otras = datos.progenitores ? [] : paisPorId(paisId).ciudades.filter((c) => c.id !== ciudadId);
  const natal = otras.length && azar.ocurre(DE_FUERA) ? azar.elegirPorPeso(otras.map((c) => ({ id: c.id, peso: c.poblacion }))).id : null;
  const nueva: Persona = {
    id: `p${mundo.siguienteId++}`,
    nombre: datos.nombre ?? sortearNombre(azar, nuevos.length ? nuevos : posibles, todos),
    apellidos: datos.apellidos ?? sortearApellidos(azar, cultura, sexo),
    sexo, paisId, ciudadId, ...(cultura !== 'espanola' && { cultura }), ...(natal && { natal }),
    nacimiento: { dia: azar.entero(1, DIAS[mes - 1]!), mes, ...datos.dia, anio },
    progenitores: datos.progenitores ?? [],
    ...(datos.adoptado && { adoptado: true as const }),
    ...(datos.donante && { donante: datos.donante }),
    ...(datos.gemelo && { gemelo: datos.gemelo }),
    fallecimiento: datos.fallecimiento ?? null,
  };
  ctx.nacer(nueva, opciones);
  return nueva;
}

export const personas: Sistema = {
  id: 'personas',

  escucha: {
    'persona.fallece'({ mundo }, { personaId, causa }) {
      const p = persona(mundo, personaId);
      p.fallecimiento ??= { anio: mundo.anio, edad: mundo.anio - p.nacimiento.anio, causa };
    },
  },

  bloquea: (mundo) =>
    persona(mundo, mundo.protagonistaId).fallecimiento ? 'Esta vida ya ha terminado' : null,
};
