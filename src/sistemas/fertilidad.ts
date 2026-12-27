/** La fertilidad de cada persona. Nadie la sabe hasta que se hace una prueba, que es voluntaria. El embarazo sigue en `descendencia`. */
import { ASISTIDA, DURA_LARGA, EDAD_ASISTIDA, EDAD_PADRE, INTENTOS, MEJORAS, PRECIOS, RIESGO, TOPE_MEJORA, type Asistida, type Mejora } from '../datos/fertilidad';
import { Azar } from '../motor/azar';
import { edadDe, persona, protagonista } from '../motor/consultas';
import type { Contexto, Mundo, Persona, Sistema } from '../motor/tipos';
import { conviviente } from './dinero';
import { hacer, motivoNoHacer, type Requisitos } from './energia';
import { graveDe } from './enfermedades';
import { fertilidad as porEdad, madreBiologica } from './familias';
import { aqui } from './lugar';
import { lejosDeTi } from './residencia';
import { limitar } from './salud';
import { conSuerte } from './suerte';
import { esMiPareja, vinculoCon } from './vinculos';

declare module '../motor/tipos' {
  interface DatosSistemas {
    /** Solo existe si has usado algo de esto. */
    fertilidad?: {
      /** El año en que se hizo la prueba cada uno: tú o tu pareja. */
      sabes: Record<string, number>;
      /** Lo ganado con tratamiento, por persona. */
      mejora: Record<string, number>;
      /** Anticonceptivo de larga duración: hasta qué año hace efecto. */
      larga: number | null;
      /** La edad que tenías al congelar. */
      congelado: { anio: number; edad: number } | null;
      operado: number | null;
    };
  }
  interface Eventos {
    'fertilidad.prueba': { personaId: string };
    'fertilidad.mejorar': { como: Mejora };
    'fertilidad.larga': { poner: boolean };
    'fertilidad.congelar': Record<string, never>;
    'fertilidad.operar': Record<string, never>;
    'fertilidad.revertir': Record<string, never>;
    'fertilidad.asistida': { tipo: Asistida; donante: boolean; congelado: boolean };
  }
}

const VACIO: NonNullable<Mundo['datos']['fertilidad']> = { sabes: {}, mejora: {}, larga: null, congelado: null, operado: null };
export const fertilDe = (mundo: Mundo) => mundo.datos.fertilidad ?? VACIO;
const datos = (mundo: Mundo) => (mundo.datos.fertilidad ??= { sabes: {}, mejora: {}, larga: null, congelado: null, operado: null });

// ---------- Cuánta tiene cada uno ----------

/** Con la que nació, de 0 a 1: casi todo el mundo anda cerca de lo normal y a unos pocos les cuesta. Sale de quién es, así que no cambia. */
export function deNacimiento(mundo: Mundo, id: string): number {
  const azar = new Azar({ azar: [...`fertil:${id}`].reduce((n, c) => (Math.imul(n, 31) + c.charCodeAt(0)) | 0, mundo.semilla ^ 0x3c6ef372) });
  const x = azar.decimal(), y = azar.decimal();
  return x < 0.05 ? 0.08 + y * 0.22 : x < 0.17 ? 0.4 + y * 0.3 : 0.85 + y * 0.15;
}
const porEdadDe = (mundo: Mundo, p: Persona, edad = edadDe(mundo, p)): number => (p.sexo === 'mujer' ? porEdad(edad) / 0.75 : edad < 18 ? 0 : EDAD_PADRE.find(([hasta]) => edad < hasta)![1]);

/** De 0 a 1, con la edad, la salud y lo que haya hecho por mejorarla. `edad` sirve para lo que se guardó hace años. */
export function fertilidadDe(mundo: Mundo, id: string, edad?: number): number {
  const p = persona(mundo, id), salud = mundo.datos.salud[id]?.valor ?? 70, d = fertilDe(mundo), yo = id === mundo.protagonistaId;
  if (yo && d.operado !== null && edad === undefined) return 0;
  const habitos = yo ? Object.keys(mundo.datos.habitos.adicciones).length * 0.08 : 0;
  const cuerpo = limitar(1 - Math.max(0, 55 - salud) / 110 - (graveDe(mundo, id) ? 0.15 : 0) - habitos, 0.4, 1);
  return limitar((deNacimiento(mundo, id) + (d.mejora[id] ?? 0) / 100) * porEdadDe(mundo, p, edad) * cuerpo, 0, 1);
}
export const nivelFertilidad = (x: number): 0 | 1 | 2 | 3 => (x >= 0.75 ? 0 : x >= 0.45 ? 1 : x >= 0.2 ? 2 : 3);

/** La probabilidad de que dos personas esperen un hijo a lo largo de un año de buscarlo. Cuentan los dos. */
export function probabilidadAnual(mundo: Mundo, a: Persona, b: Persona): number {
  const madre = madreBiologica(a, b);
  if (!madre || edadDe(mundo, madre) > 46) return 0;
  return Math.min(0.88, 1.06 * fertilidadDe(mundo, a.id) * fertilidadDe(mundo, b.id));
}
/** Lo mismo repartido entre los intentos del año: intentarlo las tres veces da lo que da un año entero. */
export const porIntento = (anual: number): number => 1 - (1 - Math.min(0.99, anual)) ** (1 / INTENTOS);
export function probabilidadIntento(mundo: Mundo, con: string, como: keyof typeof RIESGO): number {
  const yo = protagonista(mundo);
  if (mundo.datos.descendencia.embarazo) return 0;
  const larga = (fertilDe(mundo).larga ?? 0) > mundo.anio ? 0.01 : 1;
  return porIntento(probabilidadAnual(mundo, yo, persona(mundo, con)) * RIESGO[como] * larga);
}

// ---------- En el hospital ----------

export const costeFertil = (mundo: Mundo, que: keyof typeof PRECIOS) => aqui(mundo, PRECIOS[que]);
const pareja = (mundo: Mundo) => { const id = conviviente(mundo); return id && esMiPareja(mundo, id) ? id : null; };
const listo = (mundo: Mundo, clave: string, coste = 0, porAnio = 1): string | null => {
  const r: Requisitos = { clave: `fertil:${clave}`, porAnio, coste, edad: [18, 120] };
  return motivoNoHacer(mundo, r);
};
export const seSabe = (mundo: Mundo, id: string) => fertilDe(mundo).sabes[id] !== undefined;
export function motivoNoPruebaFertil(mundo: Mundo, id: string): string | null {
  if (id !== mundo.protagonistaId) {
    if (pareja(mundo) !== id) return 'Solo tú o tu pareja, si vivís juntos';
    if (edadDe(mundo, persona(mundo, id)) < 18) return 'Tiene que ser mayor de edad';
  }
  return listo(mundo, `prueba-${id}`, costeFertil(mundo, 'prueba'));
}
export function motivoNoMejorar(mundo: Mundo, como: Mejora): string | null {
  const d = fertilDe(mundo), yo = mundo.protagonistaId;
  if (!seSabe(mundo, yo)) return 'Primero, la prueba';
  if (d.operado !== null) return 'Te operaste para no tener hijos';
  if ((d.mejora[yo] ?? 0) >= TOPE_MEJORA) return 'Ya no puede mejorar más';
  return listo(mundo, como, aqui(mundo, MEJORAS[como].coste));
}
export const llevaLarga = (mundo: Mundo) => (fertilDe(mundo).larga ?? 0) > mundo.anio;
export function motivoNoLarga(mundo: Mundo): string | null | false {
  const yo = protagonista(mundo);
  if (yo.sexo !== 'mujer' || edadDe(mundo, yo) > 50) return false;
  if (llevaLarga(mundo)) return null;
  if (fertilDe(mundo).operado !== null) return 'No te hace falta';
  if (mundo.datos.descendencia.embarazo?.madre === yo.id) return 'Cuando nazca el bebé';
  return listo(mundo, 'larga', costeFertil(mundo, 'larga'));
}
export function motivoNoCongelar(mundo: Mundo): string | null {
  const yo = protagonista(mundo), mujer = yo.sexo === 'mujer', d = fertilDe(mundo), edad = edadDe(mundo, yo);
  if (d.congelado) return 'Ya lo tienes guardado';
  if (d.operado !== null) return 'Te operaste para no tener hijos';
  if (edad > (mujer ? 42 : 60)) return 'Ya no lo aconsejan a tu edad';
  return listo(mundo, 'congelar', costeFertil(mundo, mujer ? 'ovulos' : 'esperma'));
}
export function motivoNoOperarFertil(mundo: Mundo): string | null {
  if (fertilDe(mundo).operado !== null) return 'Ya te operaste';
  if (mundo.datos.descendencia.embarazo?.madre === mundo.protagonistaId) return 'Cuando nazca el bebé';
  return listo(mundo, 'operar', costeFertil(mundo, 'operarse'));
}
export function motivoNoRevertir(mundo: Mundo): string | null {
  if (fertilDe(mundo).operado === null) return 'No te has operado';
  return listo(mundo, 'revertir', costeFertil(mundo, 'revertir'));
}

/** Quién llevaría el embarazo, y si falta alguien para tener un hijo entre los dos. */
export function planAsistida(mundo: Mundo): { madre: Persona; con: Persona | null; faltaDonante: boolean } | null {
  const yo = protagonista(mundo), id = pareja(mundo), con = id ? persona(mundo, id) : null;
  const madre = yo.sexo === 'mujer' && (!con || con.sexo === 'hombre' || porEdadDe(mundo, yo) >= porEdadDe(mundo, con)) ? yo : con?.sexo === 'mujer' ? con : yo.sexo === 'mujer' ? yo : null;
  return madre && { madre, con, faltaDonante: !con || con.sexo === yo.sexo };
}
export function costeAsistida(mundo: Mundo, tipo: Asistida, donante: boolean) { return aqui(mundo, ASISTIDA[tipo].coste + (donante ? PRECIOS.donante : 0)); }
export function motivoNoAsistida(mundo: Mundo, tipo: Asistida, donante = false): string | null {
  const plan = planAsistida(mundo);
  if (!plan) return 'Hace falta que uno de los dos pueda llevar el embarazo. También podéis adoptar';
  if (mundo.datos.descendencia.embarazo) return 'Ya esperáis un hijo';
  if (mundo.datos.descendencia.adopcion) return 'Hay una adopción en marcha';
  if (edadDe(mundo, plan.madre) > EDAD_ASISTIDA) return `Se hace hasta los ${EDAD_ASISTIDA} años`;
  if (edadDe(mundo, plan.madre) < 18) return 'A partir de los 18 años';
  if (plan.con && lejosDeTi(mundo, plan.con.id)) return 'Tenéis que estar en la misma ciudad';
  if (plan.madre.id === mundo.protagonistaId && fertilDe(mundo).operado !== null && tipo === 'inseminacion') return 'Con la operación solo sirve la in vitro';
  return listo(mundo, 'asistida', costeAsistida(mundo, tipo, donante || plan.faltaDonante), 2);
}
/** Con lo guardado hace años cuenta la edad de entonces; con donante, casi no cuenta la vuestra. */
export function exitoAsistida(mundo: Mundo, tipo: Asistida, donante: boolean, congelado: boolean): number {
  const plan = planAsistida(mundo);
  if (!plan) return 0;
  const { madre, con } = plan, yo = mundo.protagonistaId, d = fertilDe(mundo), guardado = congelado && d.congelado ? d.congelado.edad : undefined, ayuda = donante || plan.faltaDonante;
  const deElla = madre.id === yo && guardado !== undefined ? fertilidadDe(mundo, yo, guardado) : madre.id === yo && d.operado !== null ? fertilidadDe(mundo, yo, edadDe(mundo, madre)) : fertilidadDe(mundo, madre.id);
  // El donante sustituye a quien más le cueste de los dos.
  const el = con && con.sexo !== protagonista(mundo).sexo ? [protagonista(mundo), con].find((p) => p.id !== madre.id)! : null;
  const deEl = !el ? 1 : el.id === yo ? (guardado !== undefined ? fertilidadDe(mundo, yo, guardado) : fertilidadDe(mundo, yo)) : fertilidadDe(mundo, el.id);
  const [a, b] = !ayuda || !el ? [deElla, deEl] : deElla <= deEl ? [0.85, deEl] : [deElla, 1], suave = tipo === 'invitro' ? 0.35 : 0.1;
  if (tipo === 'inseminacion' && b <= 0) return 0;
  return limitar(ASISTIDA[tipo].exito * 1.35 * (suave + (1 - suave) * a) * (suave + (1 - suave) * b), 0.01, 0.6);
}

const cobrar = (ctx: Contexto, clave: string, concepto: string, coste: number, porAnio = 1) => {
  hacer(ctx, { clave: `fertil:${clave}`, porAnio, coste, edad: [18, 120] });
  if (coste) ctx.emitir('dinero.mueve', { concepto, importe: -coste });
};

export const fertilidad: Sistema = {
  id: 'fertilidad',
  propio: true,
  iniciar: ({ mundo }) => { delete mundo.datos.fertilidad; },
  olvida({ mundo }, id) { const d = mundo.datos.fertilidad; if (d) { delete d.sabes[id]; delete d.mejora[id]; } },

  anual(ctx) {
    const { mundo } = ctx, d = mundo.datos.fertilidad;
    if (!d || protagonista(mundo).fallecimiento) return;
    if (d.larga !== null && d.larga <= mundo.anio) { d.larga = null; ctx.emitir('diario.anotar', { texto: 'Tu anticonceptivo de larga duración ha dejado de hacer efecto. Puedes ponerte otro en el hospital.', tipo: 'salud' }); }
  },

  escucha: {
    'fertilidad.prueba'(ctx, { personaId: id }) {
      const { mundo } = ctx, motivo = motivoNoPruebaFertil(mundo, id), mia = id === mundo.protagonistaId;
      if (motivo) throw new Error(motivo);
      cobrar(ctx, `prueba-${id}`, 'Prueba de fertilidad', costeFertil(mundo, 'prueba'));
      datos(mundo).sabes[id] = mundo.anio;
      const n = nivelFertilidad(fertilidadDe(mundo, id)), como = ['alta', 'normal', 'baja', 'muy baja'][n]!;
      ctx.emitir('persona.efecto', { personaId: id, felicidad: [3, 1, -3, -6][n]! });
      ctx.emitir('diario.anotar', { texto: `${mia ? 'Te has hecho una prueba de fertilidad' : '{persona} se ha hecho una prueba de fertilidad'}. Es ${como}. ${n >= 2 ? 'El médico ha dicho que hay formas de ayudar.' : 'El médico ha dicho que todo está en orden.'}`, tipo: 'salud', ...(!mia && { personas: [id] }) });
    },
    'fertilidad.mejorar'(ctx, { como }) {
      const { mundo } = ctx, motivo = motivoNoMejorar(mundo, como), x = MEJORAS[como], yo = mundo.protagonistaId, d = datos(mundo);
      if (motivo) throw new Error(motivo);
      cobrar(ctx, como, 'Tratamiento de fertilidad', aqui(mundo, x.coste));
      d.mejora[yo] = Math.min(TOPE_MEJORA, (d.mejora[yo] ?? 0) + x.sube);
      ctx.emitir('diario.anotar', { texto: como === 'vida' ? 'Has pasado unos meses cuidándote en serio. Tu fertilidad ha mejorado un poco.' : 'Has seguido un tratamiento para mejorar tu fertilidad. Ha funcionado.', tipo: 'salud' });
      if (como === 'vida') ctx.emitir('persona.efecto', { personaId: yo, salud: 1 });
    },
    'fertilidad.larga'(ctx, { poner }) {
      const { mundo } = ctx, d = datos(mundo);
      if (!poner) {
        if (!llevaLarga(mundo)) throw new Error('No llevas ninguno');
        d.larga = null;
        return ctx.emitir('diario.anotar', { texto: 'Te han quitado el anticonceptivo de larga duración. Ha sido un momento.', tipo: 'salud' });
      }
      const motivo = llevaLarga(mundo) ? 'Ya llevas uno' : motivoNoLarga(mundo);
      if (motivo !== null) throw new Error(motivo || 'No es para ti');
      cobrar(ctx, 'larga', 'Anticonceptivo', costeFertil(mundo, 'larga'));
      d.larga = mundo.anio + DURA_LARGA;
      ctx.emitir('diario.anotar', { texto: `Te has puesto un anticonceptivo de larga duración. Hace efecto hasta ${d.larga}.`, tipo: 'salud' });
    },
    'fertilidad.congelar'(ctx) {
      const { mundo } = ctx, motivo = motivoNoCongelar(mundo), yo = protagonista(mundo), mujer = yo.sexo === 'mujer';
      if (motivo) throw new Error(motivo);
      cobrar(ctx, 'congelar', mujer ? 'Congelar óvulos' : 'Congelar esperma', costeFertil(mundo, mujer ? 'ovulos' : 'esperma'));
      datos(mundo).congelado = { anio: mundo.anio, edad: edadDe(mundo, yo) };
      ctx.emitir('persona.efecto', { personaId: yo.id, felicidad: 2 });
      ctx.emitir('diario.anotar', { texto: `Has congelado ${mujer ? 'tus óvulos' : 'tu esperma'}. Si algún día hacen falta, tendrán la edad de hoy.`, tipo: 'salud' });
    },
    'fertilidad.operar'(ctx) {
      const { mundo } = ctx, motivo = motivoNoOperarFertil(mundo), d = datos(mundo);
      if (motivo) throw new Error(motivo);
      cobrar(ctx, 'operar', 'Operación', costeFertil(mundo, 'operarse'));
      d.operado = mundo.anio; d.larga = null;
      ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, salud: -1 });
      ctx.emitir('diario.anotar', { texto: 'Te has operado para no tener hijos. Has vuelto a casa el mismo día.', tipo: 'salud', importante: true });
    },
    'fertilidad.revertir'(ctx) {
      const { mundo, azar } = ctx, motivo = motivoNoRevertir(mundo), d = datos(mundo);
      if (motivo) throw new Error(motivo);
      cobrar(ctx, 'revertir', 'Operación', costeFertil(mundo, 'revertir'));
      const bien = azar.ocurre(conSuerte(mundo, limitar(0.7 - (mundo.anio - d.operado!) * 0.03, 0.15, 0.7)));
      if (bien) d.operado = null;
      ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, salud: -1, felicidad: bien ? 5 : -5 });
      ctx.emitir('diario.anotar', { texto: bien ? 'Te has operado para volver a poder tener hijos, y ha salido bien.' : 'Te has operado para volver a poder tener hijos. No ha funcionado, y se puede intentar otro año.', tipo: 'salud' });
    },
    'fertilidad.asistida'(ctx, { tipo, donante, congelado }) {
      const { mundo, azar } = ctx, motivo = motivoNoAsistida(mundo, tipo, donante), plan = planAsistida(mundo)!;
      if (motivo) throw new Error(motivo);
      const p = exitoAsistida(mundo, tipo, donante, congelado), ajeno = donante || plan.faltaDonante, { madre, con } = plan;
      // Para esto hace falta que los dos quieran.
      if (con && (vinculoCon(mundo, con.id)?.cercania ?? 50) < 40) {
        ctx.emitir('vinculo.cambia', { personaId: con.id, cercania: -2 });
        return ctx.emitir('diario.anotar', { texto: 'Le has propuesto a {persona} ir a una clínica de fertilidad. Dice que ahora no estáis para eso.', tipo: 'familia', personas: [con.id] });
      }
      cobrar(ctx, 'asistida', ASISTIDA[tipo].nombre, costeAsistida(mundo, tipo, ajeno), 2);
      if (azar.ocurre(conSuerte(mundo, p))) return ctx.emitir('descendencia.llega', { madre: madre.id, otro: con?.id ?? null, ...(ajeno && { donante: deQuienEs(mundo, plan) }) });
      ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: -6 });
      ctx.emitir('diario.anotar', { texto: `${con ? '{persona} y tú habéis' : 'Has'} probado con ${tipo === 'invitro' ? 'una fecundación in vitro' : 'una inseminación'}. Esta vez no ha salido.`, tipo: 'familia', importante: true, ...(con && { personas: [con.id] }) });
    },
  },
};
/** De quién es la sangre cuando hay donante: de quien pone lo suyo. */
function deQuienEs(mundo: Mundo, { madre, con, faltaDonante }: { madre: Persona; con: Persona | null; faltaDonante: boolean }): string {
  if (faltaDonante) return madre.id;
  const otro = con!.id === madre.id ? mundo.protagonistaId : con!.id;
  return fertilidadDe(mundo, madre.id) <= fertilidadDe(mundo, otro) ? otro : madre.id;
}
