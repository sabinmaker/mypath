/** De dónde viene alguien y qué ha estudiado, para contarlo en su ficha. No guarda nada: sale de lo que ya se sabe de cada persona. */
import { ciudadPorId, paisPorId } from '../datos/paises';
import { aniosDe, edadesDe, escuelaDelPais, nombreNivel } from '../datos/lugares/escuelas';
import { raizPorId } from '../datos/lugares/raices';
import { RANGO, tituloPorId } from '../datos/titulos';
import { edadDe, persona } from '../motor/consultas';
import type { Mundo, Persona } from '../motor/tipos';
import { raicesDe } from './aspecto';
import { nombreLugar } from './emigracion';
import { tieneUniversidad } from './lugar';
import { sinEstudios } from './normas';
import { inicioPlan } from './ocupaciones';
import { ciudadNatal } from './personas';
import { segunGenero } from './textos';

export interface Origen { nacio: string; paisId: string; raices: { nombre: string; parte: number }[]; /** Sus antepasados vienen de otra parte del mundo. */ lejos: string | null }
export function origenDePersona(mundo: Mundo, id: string): Origen {
  const p = persona(mundo, id), natal = ciudadNatal(p), paisId = natal ? ciudadPorId(natal).paisId : p.origen ?? p.paisId, a = mundo.datos.aspecto[id]!, raices = raicesDe(a), aqui = paisPorId(paisId).continente;
  const zonas = new Map<string, number>();
  for (const [r, n] of Object.entries(a.raices)) { const { zona } = raizPorId(r); zonas.set(zona, (zonas.get(zona) ?? 0) + (n ?? 0)); }
  const [zona, parte] = [...zonas].sort((x, y) => y[1] - x[1])[0]!;
  return { nacio: natal ? nombreLugar(natal) : paisPorId(paisId).nombre, paisId, raices, lejos: zona !== aqui && parte >= 60 ? `Nació en ${paisPorId(paisId).nombre} y sus antepasados llegaron de ${zona === 'América Central y Caribe' ? 'América Central y el Caribe' : zona}` : null };
}

export interface Estudio { que: string; donde: string | null; desde: number; hasta: number | null; /** No lo terminó. */ dejado?: true }

/** Dónde vivía en un año. Si se mudó y no se sabe cuándo, tampoco esto. */
function viviaEn(mundo: Mundo, p: Persona, anio: number, mayor: boolean): string | null {
  const fuera = mundo.datos.emigracion.fuera[p.id];
  if (fuera) return anio >= fuera.desde ? p.ciudadId : fuera.casa;
  if (!p.origen) return mayor ? p.ciudadId : ciudadNatal(p) ?? p.ciudadId;
  const { historial } = mundo.datos.residencia, tuya = historial.findLast((x) => x.desde <= anio)?.ciudadId;
  // Quien se mudó contigo fue pasando por las mismas ciudades.
  return historial.some((x) => ciudadPorId(x.ciudadId).paisId === p.origen) && p.ciudadId === historial.at(-1)!.ciudadId && tuya ? tuya : null;
}
const universidadDe = (ciudadId: string) => { const c = ciudadPorId(ciudadId); return tieneUniversidad(c) ? c.id : paisPorId(c.paisId).ciudades.toSorted((a, b) => b.poblacion - a.poblacion)[0]!.id; };

/** Por dónde ha ido pasando, desde primaria. Lo que está estudiando ahora no tiene final, y lo que hará después no se cuenta. */
export function estudiosDe(mundo: Mundo, id: string): Estudio[] {
  const p = persona(mundo, id), edad = p.fallecimiento?.edad ?? edadDe(mundo, p), nacio = p.nacimiento.anio, plan = mundo.datos.ocupaciones.de[id]?.plan, dejo = mundo.datos.apuros.otros[id];
  // Las etapas se llaman como en el país donde creció, si se sabe.
  const suyo = paisPorId(viviaEn(mundo, p, nacio + 10, false) ? ciudadPorId(viviaEn(mundo, p, nacio + 10, false)!).paisId : p.origen ?? p.paisId), escuela = escuelaDelPais(suyo.id, suyo.escuela), e = edadesDe(escuela);
  const lista: Estudio[] = [], tope = Math.min(edad, dejo !== undefined ? Math.max(0, dejo - nacio) : 999);
  const poner = (que: string, de: number, a: number, mayor = false, uni = false) => {
    if (tope < de || (dejo !== undefined && tope === de)) return;
    const sitio = viviaEn(mundo, p, nacio + de, mayor), acaba = tope >= a;
    lista.push({ que, donde: sitio && nombreLugar(uni ? universidadDe(sitio) : sitio), desde: nacio + de, hasta: acaba ? nacio + a : dejo !== undefined || p.fallecimiento ? nacio + tope : null, ...(!acaba && dejo !== undefined && { dejado: true as const }) });
  };
  poner('Primaria', e.primaria, e.eso);
  if (sinEstudios(mundo, p, e.eso)) return lista;
  poner(escuela.basica[0], e.eso, e.bach);
  const basica = lista.at(-1);
  if (!plan) return lista;
  if (plan.nivel === 'sin') { if (basica && lista.length === 2 && basica.hasta) basica.dejado = true; return lista; }
  if (plan.nivel === 'bach' || RANGO[plan.nivel] >= 3) poner(escuela.superior, e.bach, e.fin);
  let desde = inicioPlan(escuela, plan.nivel);
  for (const t of plan.titulos) {
    const f = tituloPorId(t), dura = aniosDe(escuela, f), nivel = nombreNivel(escuela, f.nivel);
    poner(t === 'doctorado' ? 'Doctorado' : `${segunGenero(f.nombre, p.sexo)} (${nivel[0]!.toLowerCase()}${nivel.slice(1)})`, desde, desde + dura, true, RANGO[f.nivel] >= 4);
    desde += dura;
  }
  return lista;
}
