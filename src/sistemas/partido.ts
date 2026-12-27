/** Un partido tuyo, jugada a jugada. Lo usan los encuentros de la temporada y los de la selección. Todo se elige sin prisas: cuenta lo que sabes hacer, cómo llegas y lo que ya has enseñado al rival. */
import { DEBIL, DE_ORDEN, JUGADAS, PASOS, PLANES, type Debil, type Jugada, type OpcionJugada, type Plan } from '../datos/deportes/jugadas';
import { deportePorId, FISICO, type DeporteId } from '../datos/deportes/deportes';
import type { Contexto, Mundo } from '../motor/tipos';
import { caracterDe } from './caracter';
import { marcador } from './deportes';
import { limitar } from './salud';
import { conSuerte } from './suerte';

/** Cómo se cuenta: goles o puntos, sets, asaltos o el puesto en una carrera. */
export type Cuenta = 'marcador' | 'sets' | 'asaltos' | 'puesto';
export interface JugadaHecha { paso: string; texto: string; hecho: string; bien: boolean; dicho: string; va: string }
export interface Partido {
  deporte: DeporteId; cuenta: Cuenta; nombre: string; rival: string; tuyo: number; suyo: number;
  plan?: Plan; debil: Debil;
  /** Las jugadas elegidas y por cuál vas. */
  jugadas: string[]; pasos: string[]; paso: number;
  yo: number; otro: number;
  /** Lo que pasa sin ti antes de cada jugada. */
  fondo: [number, number][];
  /** En las carreras, lo que hace cada rival. */
  campo?: number[]; ventaja: number;
  /** Sets para ganar y jugadas por set. */
  sets: number; porSet: number; aire: number;
  fuerzas: number; ruedas: number; usadas: string[]; hechas: JugadaHecha[]; goles: number; pases: number; nota: number; acaba?: true;
}
export interface Resultado { gana: boolean | null; gf: number; gc: number; via: 'puntos' | 'antes'; puesto?: number }

const logistica = (x: number) => 1 / (1 + Math.exp(-x));
const MOTOR = new Set<DeporteId>(['automovilismo', 'motociclismo']);
export const conRuedas = (d: DeporteId) => MOTOR.has(d);
const cuentaDe = (d: DeporteId): Cuenta => (d === 'tenis' || d === 'voleibol' ? 'sets' : d === 'boxeo' || d === 'mma' ? 'asaltos' : deportePorId(d).formato === 'equipo' ? 'marcador' : 'puesto');
export const jugadaDe = (p: Partido): Jugada => JUGADAS[p.deporte].find((x) => x.id === p.jugadas[p.paso])!;
const esGol = (o: OpcionJugada) => /has marcado|por la escuadra|la has colocado|gol de cabeza|pegado al palo|has rematado|la has clavado|picado por encima|sacarla y tirar/i.test(o.bien);

/** Prepara el partido: qué jugadas te van a tocar y qué hacen los demás mientras tanto. */
export function prepararPartido({ mundo, azar }: Contexto, x: { deporte: DeporteId; nombre: string; rival: string; tuyo: number; suyo: number; sets?: number; campo?: number[]; plan?: Plan; suplente?: boolean }): Partido {
  const f = deportePorId(x.deporte), at = mundo.datos.atleta, cuenta = cuentaDe(x.deporte), todas = JUGADAS[x.deporte].filter((j) => !j.pos || j.pos.includes(at.posicion));
  const pasos = PASOS[x.deporte], sets = x.sets ?? 3, desde = x.suplente && cuenta === 'marcador' ? 2 : 0, porSet = cuenta === 'sets' && sets === 2 ? 2 : 1;
  const mezcla = (l: Jugada[]) => l.map((j) => ({ j, n: azar.decimal() })).sort((a, b) => a.n - b.n).map(({ j }) => j), hacen = porSet === 2 ? 6 : 5;
  // Las carreras tienen salida y meta; en lo demás puede tocarte cualquier cosa.
  let lista = DE_ORDEN.has(x.deporte) ? [todas[0]!, ...mezcla(todas.slice(1, -1)).slice(0, 3).sort((a, b) => todas.indexOf(a) - todas.indexOf(b)), todas.at(-1)!] : x.deporte === 'boxeo' || x.deporte === 'mma' ? [todas[0]!, ...mezcla(todas.slice(1))] : mezcla(todas);
  while (lista.length < hacen) lista = [...lista, ...mezcla(todas).filter((j) => j !== lista.at(-1))];
  lista = lista.slice(desde, hacen);
  const nombres = porSet === 2 ? ['Primer set', 'Final del primer set', 'Segundo set', 'Final del segundo set', 'Tercer set', 'Final del tercer set'] : pasos.slice(desde), fondo: [number, number][] = lista.map(() => [0, 0]);
  if (cuenta === 'marcador') {
    let [a, b] = marcador(azar, f, x.tuyo, x.suyo, 0);
    // De lo que haría el equipo sin ti se quita lo que vas a decidir tú: así el marcador sale como en cualquier otro partido.
    const pesa = (que: 'gana' | 'cae') => 1 - limitar(lista.reduce((n, j) => n + j.opciones.reduce((s, o) => s + o[que], 0) / 3, 0) * 0.48 / f.base!, 0, 0.9), quita = (n: number, p: number) => Array.from({ length: n }, () => azar.ocurre(p)).filter(Boolean).length;
    if (x.deporte === 'baloncesto' || x.deporte === 'rugby') { const m = (a + b) / 2, d = (a - b) * 0.6; a = Math.max(0, Math.round((m + d / 2) * pesa('gana'))); b = Math.max(0, Math.round((m - d / 2) * pesa('cae'))); }
    else { a = quita(a, pesa('gana')); b = quita(b, pesa('cae')); }
    const reparte = (n: number, i: 0 | 1) => { if (n > 12) { let q = n; fondo.forEach((z, k) => { const v = k === fondo.length - 1 ? q : Math.max(0, Math.min(q, Math.round(n / fondo.length + azar.normal(n / 22)))); z[i] += v; q -= v; }); } else for (let k = 0; k < n; k++) azar.elegir(fondo)[i] += 1; };
    if (x.deporte === 'rugby') { const trozos = (n: number, i: 0 | 1) => { while (n >= 3) { const v = n >= 7 && azar.ocurre(0.6) ? 7 : 3; azar.elegir(fondo)[i] += v; n -= v; } }; trozos(a, 0); trozos(b, 1); } else { reparte(a, 0); reparte(b, 1); }
  }
  const p: Partido = {
    deporte: x.deporte, cuenta, nombre: x.nombre, rival: x.rival, tuyo: x.tuyo, suyo: x.suyo, debil: azar.elegir(PLANES).contra, jugadas: lista.map((j) => j.id), pasos: nombres, paso: 0, yo: 0, otro: 0, fondo,
    ventaja: 0, sets, porSet, aire: 0, fuerzas: Math.round(limitar(100 - at.fatiga * 0.5, 40, 100)), ruedas: 100, usadas: [], hechas: [], goles: 0, pases: 0, nota: 6,
    ...(x.campo && { campo: x.campo.map((n) => Math.round((n + azar.normal(5.5)) * 10) / 10).sort((a, b) => b - a) }), ...(x.plan && { plan: x.plan }),
  };
  if (cuenta === 'puesto') p.aire = Math.round(azar.normal(4) * 10) / 10;
  avanza(p);
  return p;
}
const avanza = (p: Partido) => { const f = p.fondo[p.paso]; if (f) { p.yo += f[0]; p.otro += f[1]; } if (p.cuenta === 'puesto') p.yo = puestoAhora(p); };
const puestoAhora = (p: Partido) => (p.campo ?? []).filter((n) => n > p.tuyo + p.aire + p.ventaja).length + 1;
/** Cómo va: «1-0», «2-1 en sets» o «4.º». */
export const comoVa = (p: Partido) => (p.cuenta === 'puesto' ? `${p.yo}.º` : p.cuenta === 'sets' ? `${p.yo}-${p.otro} en sets` : p.cuenta === 'asaltos' ? `${p.yo}-${p.otro} en asaltos` : `${p.yo}-${p.otro}`);
export const aplicarPlan = (p: Partido, plan: Plan) => void (p.plan = plan);
export const puntoDebil = (p: Partido) => DEBIL[p.debil];

/** Lo que sabes hacer con cada habilidad. */
export function nivelEn(mundo: Mundo, deporte: DeporteId, clave: string): number {
  const at = mundo.datos.atleta, { atributos } = caracterDe(mundo, mundo.protagonistaId);
  return Math.round(at.tecnica[deporte]?.[clave] ?? at.fisico[clave] ?? (clave === 'cabeza' ? atributos.disciplina : clave === 'labia' ? atributos.carisma : 45));
}
export const nombreHabilidad = (deporte: DeporteId, clave: string): string => (clave === 'cabeza' ? 'Cabeza fría' : clave === 'labia' ? 'Don de gentes' : [...deportePorId(deporte).tecnica, ...FISICO].find(([id]) => id === clave)?.[1] ?? clave);

export interface OpcionLista { id: string; texto: string; detalle: string; clave: string; habilidad: string; nivel: number; probable: number; facil: 'Difícil' | 'Probable' | 'Muy probable'; repetida: boolean }
export const etiqueta = (x: number): OpcionLista['facil'] => (x < 0.42 ? 'Difícil' : x < 0.66 ? 'Probable' : 'Muy probable');
/** Tu habilidad frente al nivel del rival: contra alguien de tu altura, ni fácil ni imposible. */
export function probabilidad(mundo: Mundo, p: Partido, o: OpcionJugada): number {
  const at = mundo.datos.atleta, tramo = p.paso / Math.max(1, p.jugadas.length - 1), veces = p.usadas.filter((c) => c === o.clave).length;
  const plan = (p.plan === 'atacar' ? 0.06 - tramo * 0.12 : p.plan === 'reservar' ? tramo * 0.13 - 0.05 : 0.02) + (PLANES.find((x) => x.id === p.plan)?.contra === p.debil ? 0.05 : 0);
  return limitar(conSuerte(mundo, 0.55 + limitar((nivelEn(mundo, p.deporte, o.clave) - p.suyo) / 75, -0.35, 0.3) - o.dif / 80 - at.merma / 70 - veces * 0.11 - Math.max(0, 40 - p.fuerzas) / 220 - (MOTOR.has(p.deporte) ? Math.max(0, 45 - p.ruedas) / 200 : 0) + plan), 0.07, 0.93);
}
export const opcionesPartido = (mundo: Mundo, p: Partido): OpcionLista[] => jugadaDe(p).opciones.map((o) => { const n = probabilidad(mundo, p, o); return { id: o.id, texto: o.texto, detalle: o.detalle, clave: o.clave, habilidad: nombreHabilidad(p.deporte, o.clave), nivel: nivelEn(mundo, p.deporte, o.clave), probable: n, facil: etiqueta(n), repetida: p.usadas.includes(o.clave) }; });

/** Haces una de las opciones. Con «solo», eliges lo más seguro sin pensarlo. Devuelve si ha salido bien. */
export function jugar(ctx: Contexto, p: Partido, opcionId: string): boolean {
  const { mundo, azar } = ctx, j = jugadaDe(p), o = j.opciones.find((x) => x.id === opcionId) ?? j.opciones.map((x) => ({ x, n: probabilidad(mundo, p, x) })).sort((a, b) => b.n - a.n)[0]!.x;
  const bien = azar.ocurre(probabilidad(mundo, p, o)), equipo = p.tuyo - p.suyo, paso = p.pasos[p.paso]!, antes = comoVa(p);
  p.usadas.push(o.clave);
  p.fuerzas = Math.round(limitar(p.fuerzas - (o.clave === 'cabeza' || o.clave === 'labia' ? 5 : 9 + Math.max(0, o.dif) * 0.5)));
  if (MOTOR.has(p.deporte)) p.ruedas = Math.round(limitar(p.ruedas - (o.clave === 'ruedas' && bien ? 2 : o.clave === 'cabeza' ? 9 : 17)));
  p.nota += bien ? 0.45 + Math.max(0, o.dif) * 0.025 : -0.5 + Math.max(0, o.dif) * 0.012;
  if (p.cuenta === 'marcador') {
    if (bien) { p.yo += o.gana; if (o.gana && p.deporte === 'futbol') { if (esGol(o)) { p.goles += 1; p.nota += 0.45; } else if (o.clave === 'pase') { p.pases += 1; p.nota += 0.35; } } else if (o.gana && !/pase|cabeza|labia/.test(o.clave)) p.goles += o.gana; } else p.otro += o.cae;
    // En los deportes de muchos puntos, una buena acción arrastra a los demás.
    if (p.deporte === 'baloncesto') { if (bien) p.yo += 2; else p.otro += azar.entero(0, 2); }
  } else if (p.cuenta === 'puesto') p.ventaja += bien ? o.gana * 2.4 : -o.cae * 2.6;
  else {
    p.aire += bien ? o.gana * 1.1 : -o.cae * 1.1;
    if ((p.paso + 1) % p.porSet === 0) { if (azar.ocurre(logistica(equipo / 8 + p.aire * 0.95))) p.yo += 1; else p.otro += 1; p.aire = 0; }
  }
  if (p.cuenta === 'puesto') p.yo = puestoAhora(p);
  p.hechas.push({ paso, texto: j.texto, hecho: o.texto, bien, dicho: bien ? o.bien : o.mal, va: comoVa(p) === antes && p.cuenta !== 'puesto' ? '' : comoVa(p) });
  p.paso += 1;
  if (p.paso >= p.jugadas.length || (p.cuenta === 'sets' && Math.max(p.yo, p.otro) >= p.sets)) p.acaba = true; else avanza(p);
  return bien;
}
export function resultadoDe({ azar }: Contexto, p: Partido): Resultado {
  if (p.cuenta === 'puesto') return { gana: p.yo <= 3, gf: 0, gc: 0, via: 'puntos', puesto: p.yo };
  const { yo, otro } = p, dif = Math.abs(yo - otro);
  return { gana: yo === otro ? null : yo > otro, gf: yo, gc: otro, via: p.cuenta === 'asaltos' && azar.ocurre(dif >= 5 ? 0.85 : dif >= 3 ? 0.5 : 0.12) ? 'antes' : 'puntos' };
}
export const notaDe = (p: Partido, gana: boolean | null) => Math.round(limitar(p.nota + (gana ? 0.5 : gana === false ? -0.3 : 0), 3, 10) * 10) / 10;
/** Cómo va, sin repetir «en sets» detrás de «Segundo set». */
const vaCorto = (p: Partido) => comoVa(p).replace(/ en .*/, '');
/** Cómo se cuenta cada jugada al preguntarla. */
export const textoJugada = (p: Partido) => { const h = p.hechas.at(-1); return `${h ? `${h.dicho} ` : ''}${p.pasos[p.paso]}, ${p.cuenta === 'puesto' ? `vas ${p.yo}.º` : vaCorto(p)}. ${jugadaDe(p).texto}.`; };
export const SOLO = { id: 'solo', texto: 'Que se juegue solo', detalle: 'Haces lo de siempre, sin pensarlo' };
export const preguntas = (mundo: Mundo, p: Partido) => [...opcionesPartido(mundo, p).map((o) => ({ id: o.id, texto: o.texto, detalle: `${o.detalle} ${o.habilidad}: ${o.nivel}. ${o.facil}` })), SOLO];
