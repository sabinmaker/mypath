import { expect } from 'vitest';
import { momentosDe } from '../src/interfaz/momentos';
import { temaDecision, tituloDecision } from '../src/interfaz/temas';
import { lugarDeDecision } from '../src/interfaz/escenas/lugares';
import { AFICIONES } from '../src/datos/aficiones';
import { DEPORTES } from '../src/datos/deportes/deportes';
import type { Mundo } from '../src/motor/tipos';
import { claveDeporte } from '../src/sistemas/permisos';
import * as juego from '../src/sistemas';

export type Quiere = Record<string, string | string[]>;
/** Responde todo lo que haya pendiente, prefiriendo lo que se pide por «origen:suceso», y comprueba que cada pregunta se lee bien. */
export function decidirTodo(m: Mundo, quiere: Quiere = {}, vistas?: Set<string>): Mundo {
  for (let k = 0; k < 90 && m.datos.sucesos.pendiente; k++) {
    const p = m.datos.sucesos.pendiente, clave = `${p.origen}:${p.sucesoId.split(':')[0]}`, libres = p.opciones.filter((o) => !o.no), pide = [quiere[clave] ?? []].flat();
    const o = pide.map((x) => libres.find((y) => y.id === x)).find(Boolean) ?? libres[k % libres.length]!;
    vistas?.add(`${p.origen}:${p.sucesoId.replace(/^lance:([^:]+).*/, "lance-$1").split(":")[0]}:${o.id}`);
    expect(`${p.texto} ${p.opciones.map((x) => `${x.texto} ${x.detalle ?? ''}`).join(' ')}`, clave).not.toMatch(/undefined|NaN|\{\w+\}|\[object/);
    if (p.origen) { expect(tituloDecision(p), clave).not.toBe('Toca decidir'); expect(temaDecision(m, p), clave).not.toBe('La vida'); expect(lugarDeDecision(m, p)).toBeTruthy(); }
    const antes = m;
    m = juego.decidir(m, o.id);
    for (const x of momentosDe(antes, m)) expect(x.titulo + x.frase + x.datos.flat().join()).not.toMatch(/undefined|NaN|\{\w+\}/);
  }
  expect(m.datos.sucesos.pendiente).toBeNull();
  return m;
}
export const textoDe = (m: Mundo, desde = 0) => m.datos.diario.slice(desde).map((e) => e.texto).join('\n');

/** Siendo menor hace falta permiso de casa: aquí ya lo tiene para todo. */
export function conPermisos(m: Mundo): Mundo {
  const x = structuredClone(m);
  for (const { id } of DEPORTES) x.datos.permisos.de[claveDeporte(id)] = { anio: x.anio, dado: true };
  for (const { id } of AFICIONES) x.datos.permisos.de[id] = { anio: x.anio, dado: true };
  return x;
}
