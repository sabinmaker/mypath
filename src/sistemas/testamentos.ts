import { ciudadPorId } from '../datos/paises';
import { CONTAR, LECTURA, TESTAMENTO } from '../datos/testamentos';
import { edadDe, persona, protagonista } from '../motor/consultas';
import type { Contexto, Mundo, Persona } from '../motor/tipos';
import { alVenderVehiculo, vehiculoEn } from './bienes';
import { tieneRasgo } from './caracter';
import { valorPieza } from './coleccion';
import { valorTuParte } from './empresas';
import { legado, type Dejado } from './herencias';
import { renta } from './lugar';
import { hijosDe, type Pareja } from './parentesco';
import { limitar } from './salud';
import { lazoEntre } from './sociedad';
import { tocar } from './trato';
import { vinculoCon } from './vinculos';
import { describirCasa, tuParte, valorCasa } from './viviendas';

export interface Testamento {
  /** Cómo se reparte la parte de la que puedes disponer, en tanto por ciento. Suma 100. `para` es una persona u «ong». */
  partes: { para: string; parte: number }[];
  /** Lo que va a alguien en concreto: «casa:3», «negocio:1», «vehiculo:2», «mascota:4» o «coleccion». */
  cosas: Record<string, string>;
  anio: number;
  /** Los tuyos ya saben lo que pone. */
  contado: boolean;
}
export interface Cosa { clave: string; nombre: string; valor: number }

/** Lo que tienes y puedes dejar a alguien con nombre y apellidos. Una casa a medias no entra: se queda con quien la compartes. */
export function cosasTuyas(mundo: Mundo): Cosa[] {
  const d = mundo.datos;
  return [
    ...d.viviendas.tuyas.filter((v) => !v.con).map((v) => ({ clave: `casa:${v.id}`, nombre: `${describirCasa(v)}, en ${ciudadPorId(v.ciudadId).nombre}`, valor: Math.round(valorCasa(mundo, v) * tuParte(v) - (v.hipoteca?.pendiente ?? 0)) })),
    ...d.empresas.tuyas.map((e) => ({ clave: `negocio:${e.id}`, nombre: e.nombre, valor: valorTuParte(mundo, e) })),
    ...d.bienes.vehiculos.map((v) => ({ clave: `vehiculo:${v.id}`, nombre: vehiculoEn(mundo, v.modelo).nombre, valor: alVenderVehiculo(mundo, v) })),
    ...(d.coleccion.piezas.length ? [{ clave: 'coleccion', nombre: 'Tu colección', valor: d.coleccion.piezas.reduce((n, p) => n + valorPieza(p), 0) }] : []),
    ...d.mascotas.tuyas.map((m) => ({ clave: `mascota:${m.id}`, nombre: m.nombre, valor: 0 })),
  ];
}

const vive = (mundo: Mundo, id: string) => !!mundo.personas[id] && !persona(mundo, id).fallecimiento;
export function motivoNoRepartir(mundo: Mundo, t: Pick<Testamento, 'partes' | 'cosas'>): string | null {
  const ids = t.partes.map((p) => p.para);
  if (!t.partes.length || t.partes.some((p) => !Number.isInteger(p.parte) || p.parte < 1)) return 'Pon a alguien en el testamento';
  if (new Set(ids).size !== ids.length || ids.length > TESTAMENTO.personas + 1) return 'Hay demasiada gente en el testamento';
  if ([...ids.filter((x) => x !== 'ong'), ...Object.values(t.cosas)].some((x) => x === mundo.protagonistaId || !vive(mundo, x))) return 'No puedes dejárselo';
  const suma = t.partes.reduce((n, p) => n + p.parte, 0);
  return suma === 100 ? null : suma < 100 ? `Queda un ${100 - suma} % por repartir` : `Te pasas un ${suma - 100} %`;
}

/** Quien ya no está sale del testamento, y lo suyo se reparte entre los demás en la misma proporción. */
export function quitarDelTestamento(t: Testamento, id: string): Testamento | null {
  const quedan = t.partes.filter((p) => p.para !== id), cosas = Object.fromEntries(Object.entries(t.cosas).filter(([, x]) => x !== id));
  if (!quedan.length) return null;
  if (quedan.length === t.partes.length) return { ...t, cosas };
  const suma = quedan.reduce((n, p) => n + p.parte, 0), partes = quedan.map((p) => ({ ...p, parte: Math.max(1, Math.floor((p.parte / suma) * 100)) }));
  partes[0]!.parte += 100 - partes.reduce((n, p) => n + p.parte, 0);
  return { ...t, partes, cosas };
}
/** A quién le toca cada cosa: solo a quien recibe algo del reparto. */
export const aQuien = (t: Testamento | null, reparto: Dejado[], clave: string): string | null => { const id = t?.cosas[clave]; return id && reparto.some((x) => x.id === id && x.importe > 0) ? id : null; };

/** Quien sale perdiendo respecto a lo que diría la ley, y a quién mira por ello. `parte` es lo que pierde de lo que esperaba, de 0 a 1. */
export function agravios(mundo: Mundo, reparto: Dejado[], segunLey: Dejado[]): { id: string; contra: string | null; parte: number }[] {
  const total = reparto.reduce((n, x) => n + x.importe, 0);
  if (total < renta(mundo, TESTAMENTO.minimo)) return [];
  const recibe = (l: Dejado[], de: Dejado) => l.find((x) => x.id === de.id && x.nombre === de.nombre)?.importe ?? 0;
  const [gana] = reparto.map((x) => ({ x, mas: x.importe - recibe(segunLey, x) })).sort((p, q) => q.mas - p.mas);
  if (!gana || gana.mas <= 0) return [];
  return segunLey.flatMap((x) => { const parte = x.importe ? 1 - recibe(reparto, x) / x.importe : 0; return x.id && parte > TESTAMENTO.duele && vive(mundo, x.id) && edadDe(mundo, persona(mundo, x.id)) >= 16 ? [{ id: x.id, contra: gana.x.id, parte }] : []; }).sort((p, q) => q.parte - p.parte);
}

export interface Lectura { texto: string; personas: string[] }
/** Se abre el testamento: quién se queda con qué, y cómo se lo toman. Con las peleas que quedan abiertas. */
export function leerTestamento(ctx: Contexto, t: Testamento, reparto: Dejado[], pareja: Pareja | null): { lectura: Lectura[]; pleitos: { a: string; b: string }[] } {
  const { mundo, azar } = ctx, lectura: Lectura[] = [], pleitos: { a: string; b: string }[] = [], nombre = (id: string) => persona(mundo, id).nombre;
  for (const c of cosasTuyas(mundo)) { const id = aQuien(t, reparto, c.clave); if (id) lectura.push({ texto: azar.elegir(LECTURA.cosa).replace('{quien}', nombre(id)).replace('{cosa}', c.clave === 'coleccion' ? 'la colección' : c.clave.startsWith('casa') ? `la casa (${c.nombre.toLowerCase().replace(/, en .*/, '')} en ${c.nombre.split(', en ')[1]})` : c.nombre), personas: [id] }); }
  const quejas = agravios(mundo, reparto, legado(mundo, pareja, null));
  for (const { id, contra, parte } of quejas) {
    const amigos = contra && lazoEntre(mundo, id, contra)?.tipo === 'amistad' ? -0.15 : 0;
    const p = limitar(TESTAMENTO.pelea + parte * TESTAMENTO.porParte + (tieneRasgo(mundo, id, 'rencoroso') ? TESTAMENTO.rencor : 0) + (t.contado ? TESTAMENTO.sabido : 0) + amigos, 0.05, 0.95), pelea = azar.ocurre(p);
    const texto = azar.elegir(!pelea ? LECTURA.queja : contra ? LECTURA.pelea : LECTURA.peleaOng);
    lectura.push({ texto: texto.replace('{quien}', nombre(id)).replace('{otro}', contra ? nombre(contra) : ''), personas: [id, ...(contra ? [contra] : [])] });
    if (pelea && contra) { pleitos.push({ a: id, b: contra }); ctx.emitir('lazo.romper', { a: id, b: contra }); }
  }
  if (!quejas.length && reparto.filter((x) => x.id).length > 1) lectura.push({ texto: azar.elegir(LECTURA.paz), personas: [] });
  return { lectura, pleitos };
}

/** Decirles en vida lo que pone. A quien sale perdiendo le duele ahora, y luego se pelea menos. */
export function contarTestamento(ctx: Contexto) {
  const { mundo, azar } = ctx, t = mundo.datos.herencias.testamento!, reparto = legado(mundo), quejas = agravios(mundo, reparto, legado(mundo, undefined, null)), segunLey = legado(mundo, undefined, null);
  t.contado = true;
  const nota = (texto: string, id: string | null, importante = false) => ctx.emitir('diario.anotar', { texto, tipo: 'familia', importante, ...(id && { personas: [id] }) });
  for (const { id, parte } of quejas) {
    const v = vinculoCon(mundo, id);
    if (!v) continue;
    ctx.emitir('vinculo.cambia', { personaId: id, cercania: -Math.round(4 + parte * 20), suceso: true });
    tocar(v.trato, { roce: Math.round(10 + parte * 40) });
    nota(azar.elegir(CONTAR.duele), id, true);
  }
  for (const x of reparto) {
    const v = x.id && vinculoCon(mundo, x.id);
    if (!v || !x.id || x.importe <= (segunLey.find((y) => y.id === x.id)?.importe ?? 0) * 1.05) continue;
    ctx.emitir('vinculo.cambia', { personaId: x.id, cercania: 5, suceso: true });
    nota(azar.elegir(CONTAR.gusta), x.id);
  }
  if (!quejas.length) nota(azar.elegir(CONTAR.bien), null);
}

/** El testamento de alguien que se te muere: puede mejorar a quien más cerca tenía, y ese puedes ser tú. */
export function favorito({ mundo, azar }: Contexto, difunto: Persona, ids: string[]): string | null {
  const yo = protagonista(mundo).id;
  if (ids.length < 2 || !ids.includes(yo) || edadDe(mundo, difunto) < TESTAMENTO.ajeno.edad || !ids.every((id) => hijosDe(mundo, difunto.id).some((h) => h.id === id)) || !azar.ocurre(TESTAMENTO.ajeno.prob)) return null;
  const v = vinculoCon(mundo, difunto.id), cerca = ids.map((id) => ({ id, n: (id === yo ? v?.cercania ?? 30 : 50) + azar.normal(14) })).sort((a, b) => b.n - a.n);
  return cerca[0]!.id;
}
