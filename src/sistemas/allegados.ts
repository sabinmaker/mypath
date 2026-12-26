import { nombresDe } from '../datos/lugares/culturas';
import { OFICIOS } from '../datos/oficios';
import { paisEnAnio } from '../datos/paises';
import { Azar } from '../motor/azar';
import { edadDe, nombreCompleto, persona } from '../motor/consultas';
import type { Mundo, Persona, Sexo } from '../motor/tipos';
import type { Caracter } from './caracter';
import { apellidosDe, culturaDe, sortearApellidos, sortearCultura, sortearNombre } from './nombres';
import { nombrePuesto, ocupacionDe } from './ocupaciones';
import { elOtro, parejaActual, type TipoPareja } from './parentesco';
import { ocupacionRecordada } from './pasado';

/** Pareja o hijo de alguien que no es de tu círculo: se sabe quién es, sin simular su vida entera. */
export interface Allegado { nombre: string; apellidos: string; sexo: Sexo; anio: number; oficio: string; cultura?: string }
export interface VidaResumida {
  pareja: boolean;
  hijos: number;
  /** Quién es su pareja. Está siempre que `pareja` sea cierto. */
  con?: Allegado & { desde: number; casados?: true };
  /** Quiénes son sus hijos, del mayor al menor. Son siempre tantos como `hijos`. */
  suyos?: Allegado[];
}

/** El azar de cada familia sale de la propia persona, para no alterar el de la partida. */
function azarDe(p: Persona, anio: number) {
  let h = 0x811c9dc5;
  for (const c of `${p.id}${p.nombre}${p.apellidos}${anio}`) h = Math.imul(h ^ c.charCodeAt(0), 0x01000193);
  return new Azar({ azar: h | 0 });
}
const oficioCorriente = (azar: Azar) => azar.elegirPorPeso(OFICIOS.filter((o) => o.id !== 'exotico').map((o) => ({ id: o.id, peso: o.peso * (o.oposicion ? 0.35 : o.titulos ? 0.7 : 1) }))).id;
const comoPersona = (x: Pick<Allegado, 'apellidos' | 'cultura' | 'sexo'>) => x as Persona;

/**
 * Pone nombre a la pareja y a los hijos de los que solo se sabía que existían, y quita a la pareja que ya no lo es.
 * `casados` y `nacidos` sirven cuando ya se sabe si hubo boda y en qué años nacieron los hijos.
 */
export function completarVida(p: Persona, vida: VidaResumida, anio: number, atraccion: Caracter['atraccion'], { casados, nacidos }: { casados?: boolean; nacidos?: number[] } = {}): void {
  if (!vida.pareja) delete vida.con;
  const alDia = (vida.suyos?.length ?? 0) === vida.hijos;
  if (alDia && (!vida.pareja || vida.con)) return;
  const azar = azarDe(p, anio), edad = anio - p.nacimiento.anio, primeraVez = !vida.suyos && vida.hijos > 0 && !nacidos;
  if (vida.pareja && !vida.con) {
    const sexo: Sexo = atraccion === 'ambos' ? (azar.ocurre(0.5) ? 'hombre' : 'mujer') : atraccion === 'hombres' ? 'hombre' : 'mujer';
    const cultura = azar.ocurre(0.5) ? culturaDe(p) : sortearCultura(azar, p.paisId, p.ciudadId);
    const suya = Math.min(98, Math.max(20, Math.round(edad + (p.sexo === 'hombre' ? -1 : 1) + azar.normal(3)))), nacida = anio - suya;
    // Si se está contando ahora por primera vez, puede que ya llevaran años juntos.
    const juntos = casados === undefined ? azar.entero(0, Math.max(0, Math.min(edad, suya) - 21)) : 0;
    const puedeCasarse = sexo !== p.sexo || paisEnAnio(p.paisId, anio).leyes.bodaIgualitaria;
    vida.con = {
      nombre: sortearNombre(azar, nombresDe(cultura, sexo, nacida)), apellidos: sortearApellidos(azar, cultura, sexo), sexo, anio: nacida, oficio: oficioCorriente(azar),
      ...(cultura !== 'espanola' && { cultura }), desde: anio - Math.round(juntos * 0.6), ...((casados ?? azar.ocurre(0.6)) && puedeCasarse && { casados: true as const }),
    };
  }
  const suyos = (vida.suyos ??= []);
  // Si la familia encoge es que la cuenta venía de otro sitio: manda la cuenta.
  suyos.length = Math.min(suyos.length, vida.hijos);
  const faltan = vida.hijos - suyos.length, { con } = vida;
  if (!faltan) return;
  const desde = Math.max(p.nacimiento.anio, con?.anio ?? 0) + 20;
  const primero = nacidos || !primeraVez ? 0 : Math.min(anio, azar.entero(Math.max(desde, p.nacimiento.anio + 23), Math.max(desde, p.nacimiento.anio + 34)));
  for (let i = 0; i < faltan; i++) {
    const nace = primeraVez ? Math.min(anio, primero + i * azar.entero(2, 3)) : nacidos?.[i] ?? anio, sexo: Sexo = azar.ocurre(0.512) ? 'hombre' : 'mujer';
    const cultura = con && con.sexo === 'hombre' && p.sexo === 'mujer' ? con.cultura ?? 'espanola' : culturaDe(p), usados = new Set(suyos.map((x) => x.nombre)), todos = nombresDe(cultura, sexo, nace);
    const { apellidos } = apellidosDe(p, con ? comoPersona(con) : comoPersona({ apellidos: sortearApellidos(azar, culturaDe(p), 'hombre'), cultura: p.cultura, sexo: p.sexo }), sexo);
    suyos.push({ nombre: sortearNombre(azar, todos.filter((n) => !usados.has(n)), todos), apellidos, sexo, anio: nace, oficio: oficioCorriente(azar), ...(cultura !== 'espanola' && { cultura }) });
  }
  suyos.sort((a, b) => a.anio - b.anio);
  if ((primeraVez || nacidos) && con) con.desde = Math.min(con.desde, Math.max(suyos[0]!.anio - 1, desde - 2));
}

/** Lo que cambia en un año en la familia de alguien, con lo que se cuenta de ello. */
export function seguirVida(p: Persona, vida: VidaResumida, anio: number, atraccion: Caracter['atraccion'], { termina, nace, boda }: { termina: boolean; nace: boolean; boda: boolean }, hito: (texto: string) => void): void {
  const antes = vida.con;
  completarVida(p, vida, anio, atraccion, { casados: boda });
  // A partir de cierta edad, las parejas se acaban más por la muerte que por una ruptura.
  if (termina && antes) hito(anio - antes.anio >= 72 ? `${antes.casados ? 'Enviudó de' : 'Perdió a'} ${antes.nombre}` : `Se separó de ${antes.nombre}`);
  if (!antes && vida.con) hito(`${vida.con.casados ? 'Se casó con' : 'Se fue a vivir con'} ${vida.con.nombre}`);
  if (!nace) return;
  const eran = new Set(vida.suyos);
  vida.hijos += 1;
  completarVida(p, vida, anio, atraccion);
  const h = vida.suyos!.find((x) => !eran.has(x))!;
  hito(`Tuvo ${h.sexo === 'hombre' ? 'un hijo' : 'una hija'}: ${h.nombre}`);
}

/** A qué se dedica alguien de quien solo sabes el oficio. */
function trabajoDe(x: Allegado, edad: number, jubilacion: number): string | null {
  if (edad < 3) return null;
  if (edad < 22) return edad < 16 ? 'Va al colegio' : 'Estudia';
  const o = OFICIOS.find((y) => y.id === x.oficio)!, puesto = nombrePuesto(o.id, edad < 38 ? 0 : Math.min(1, o.puestos.length - 1), comoPersona(x));
  return edad > jubilacion ? `Jubilad${x.sexo === 'hombre' ? 'o' : 'a'}, fue ${puesto.toLowerCase()}` : puesto;
}

export interface Familiar { id?: string; nombre: string; completo: string; sexo: Sexo; edad: number; trabajo: string | null }
/** La pareja y los hijos de cualquiera, tanto si forman parte de tu vida como si solo sabes de ellos. */
export function familiaDe(mundo: Mundo, id: string): { pareja: (Familiar & { tipo: TipoPareja; desde: number }) | null; hijos: Familiar[] } {
  const { gente } = mundo.datos.pasado, guardada = gente[id], p = guardada?.p ?? persona(mundo, id), v = guardada ? guardada.v : mundo.datos.vinculos.con[id];
  const real = (x: Persona): Familiar => ({
    id: x.id, nombre: x.nombre, completo: nombreCompleto(x), sexo: x.sexo, edad: edadDe(mundo, x),
    trabajo: x.id === mundo.protagonistaId ? null : gente[x.id] ? ocupacionRecordada(mundo, gente[x.id]!) : ocupacionDe(mundo, x.id),
  });
  const { jubilacion } = paisEnAnio(p.paisId, mundo.anio).leyes;
  const contada = (x: Allegado): Familiar => { const edad = mundo.anio - x.anio; return { nombre: x.nombre, completo: `${x.nombre} ${x.apellidos}`, sexo: x.sexo, edad, trabajo: trabajoDe(x, edad, jubilacion) }; };
  const juntos = guardada ? guardada.pareja : parejaActual(mundo, id), otro = juntos && ('con' in juntos ? gente[juntos.con]?.p : persona(mundo, elOtro(juntos, id))), con = v?.vida?.con;
  const hijos = [...Object.values(mundo.personas), ...(guardada ? Object.values(gente).map((r) => r.p) : [])].filter((x) => x.progenitores.includes(id) && !x.fallecimiento);
  return {
    pareja: p.fallecimiento ? null : juntos && otro ? { ...real(otro), tipo: juntos.tipo, desde: juntos.desde } : con ? { ...contada(con), tipo: con.casados ? 'matrimonio' : 'convivencia', desde: con.desde } : null,
    hijos: [...hijos.map(real), ...(v?.vida?.suyos ?? []).map(contada)].sort((a, b) => b.edad - a.edad),
  };
}
