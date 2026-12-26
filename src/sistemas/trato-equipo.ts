/** Con tu personal también se puede hablar de otra cosa. De ahí sale, a veces, una amistad o una pareja. */
import { nombresDe } from '../datos/lugares/culturas';
import { ciudadPorId } from '../datos/paises';
import { CHARLAS, PIROPOS } from '../datos/propio';
import { edadDe, protagonista } from '../motor/consultas';
import type { Contexto, Mundo } from '../motor/tipos';
import { caracterDe } from './caracter';
import type { Empresa } from './empresas';
import { atrae, emparejar } from './familias';
import { sortearApellidos, sortearCultura } from './nombres';
import { colocar } from './ocupaciones';
import { crearPersona } from './personas';
import type { Trabajador } from './plantilla';
import { limitar } from './salud';
import { conSuerte } from './suerte';
import { segunGenero } from './textos';
import { tocar } from './trato';
import { AMIGO, conPareja, edadesParaSalir, esMiPareja, tratar, unir, vinculoCon } from './vinculos';

/** Con alguien que trabaja para ti se empieza guardando las distancias. */
const AL_EMPEZAR = 20;
const suVinculo = (mundo: Mundo, t: Trabajador) => (t.id && mundo.personas[t.id] ? vinculoCon(mundo, t.id) : null);
/** Lo bien que te llevas con alguien de tu plantilla, de 0 a 100. */
export const tratoDe = (mundo: Mundo, t: Trabajador): number => Math.round(suVinculo(mundo, t)?.cercania ?? t.trato ?? AL_EMPEZAR);
export function queSois(mundo: Mundo, t: Trabajador): string {
  const n = tratoDe(mundo, t);
  return t.id && esMiPareja(mundo, t.id) ? 'Sois pareja' : n >= AMIGO ? (t.sexo === 'mujer' && protagonista(mundo).sexo === 'mujer' ? 'Sois amigas' : 'Sois amigos') : n >= 38 ? 'Os lleváis bien' : n >= 15 ? 'Trato de trabajo' : 'Apenas os habláis';
}

/** Deja de ser solo un nombre en la plantilla: pasa a formar parte de tu vida. */
function hacerseAmigos(ctx: Contexto, e: Empresa, t: Trabajador) {
  const { mundo, azar } = ctx;
  let id = t.id && mundo.personas[t.id] ? t.id : null;
  if (!id) {
    const partes = t.nombre.split(' '), primero = partes.pop()!, nombre = partes.join(' '), { paisId } = ciudadPorId(e.ciudadId);
    let cultura = sortearCultura(azar, paisId, e.ciudadId);
    for (let i = 0; i < 40 && !nombresDe(cultura, t.sexo, t.nacido).includes(nombre); i++) cultura = sortearCultura(azar, paisId, e.ciudadId);
    const otros = sortearApellidos(azar, cultura, t.sexo).split(' '), segundo = otros.length > 1 ? otros.at(-1)! : '';
    id = crearPersona(ctx, { nombre, apellidos: segundo && segundo !== primero ? `${primero} ${segundo}` : primero, cultura, sexo: t.sexo, anio: t.nacido, paisId, ciudadId: e.ciudadId }).id;
    const { de } = mundo.datos.ocupaciones;
    if (!de[id]?.empleo?.oficio) colocar(ctx, id, { empresa: e.nombre });
    const suyo = de[id];
    if (suyo) suyo.empleo = { estado: 'trabaja', puesto: 0, sueldo: suyo.empleo?.sueldo ?? 0, ...(suyo.empleo?.oficio && { oficio: suyo.empleo.oficio }), desde: t.desde, empresa: e.nombre, como: t.puesto };
  }
  const v = unir(ctx, id, t.trato);
  v.cercania = Math.max(AMIGO + 1, Math.round(t.trato ?? 0));
  v.maxima = Math.max(v.maxima, v.cercania);
  v.conoces ??= { donde: e.nombre };
  v.amigos = ctx.mundo.anio;
  t.id = id;
  ctx.emitir('diario.anotar', { texto: `{persona} trabaja para ti en ${e.nombre}, y desde hace tiempo es también alguien a quien llamarías un domingo.`, tipo: 'amistad', personas: [id], importante: true });
}

export function tratarTrabajador(ctx: Contexto, e: Empresa, t: Trabajador, que: 'conversar' | 'cumplido', di: (texto: string) => void) {
  const { mundo, azar } = ctx, { carisma } = caracterDe(mundo, mundo.protagonistaId).atributos, charla = que === 'conversar';
  const bien = azar.ocurre(conSuerte(mundo, limitar((charla ? 0.82 : 0.74) + (carisma - 50) / 200, 0.35, 0.96)));
  const puntos = bien ? (charla ? azar.entero(9, 16) : azar.entero(6, 12)) : charla ? 1 : -3, textos = charla ? CHARLAS : PIROPOS;
  if (bien) t.animo = Math.round(limitar(t.animo + 4));
  di(azar.elegir(bien ? textos.bien : textos.mal));
  const v = suVinculo(mundo, t);
  if (!v) {
    t.trato = Math.round(limitar((t.trato ?? AL_EMPEZAR) + puntos));
    if (t.trato >= AMIGO) hacerseAmigos(ctx, e, t);
    return;
  }
  tratar(ctx, t.id!, puntos);
  if (bien) v.quimica = limitar(v.quimica + (charla ? 3 : 6));
  if (!bien || mundo.datos.sucesos.pendiente || !puedeGustar(mundo, t.id!) || v.cercania < AMIGO + 4 || v.quimica < 45 || !azar.ocurre(0.38)) return;
  const p = mundo.personas[t.id!]!;
  ctx.emitir('decision.plantear', {
    origen: 'plantilla', sucesoId: `salir:${p.id}`, personaId: p.id, espera: true, texto: segunGenero(`${p.nombre} se ha quedado [el último|la última] recogiendo. «Sé que eres mi jef{j}, y que esto es un lío. Pero me gustas, y prefiero decirlo». ¿Qué le contestas?`, p.sexo).replace('{j}', protagonista(mundo).sexo === 'hombre' ? 'e' : 'a'),
    opciones: [{ id: 'si', texto: 'Que a ti te pasa lo mismo', detalle: 'Empezaréis a salir' }, { id: 'no', texto: 'Que prefieres su amistad' }, { id: 'jefe', texto: 'Que en el trabajo, solo trabajo' }],
  });
}
const puedeGustar = (mundo: Mundo, id: string) => { const yo = protagonista(mundo), p = mundo.personas[id]!; return !p.fallecimiento && !conPareja(mundo, id) && !conPareja(mundo, yo.id) && atrae(mundo, id, yo) && atrae(mundo, yo.id, p) && edadesParaSalir(edadDe(mundo, yo), edadDe(mundo, p)); };

export function contestar(ctx: Contexto, id: string, opcionId: string) {
  const { mundo } = ctx, p = mundo.personas[id], v = p && vinculoCon(mundo, id), yo = mundo.protagonistaId;
  if (!p || !v || p.fallecimiento) return;
  const nota = (texto: string, felicidad: number, tipo: 'amor' | 'amistad') => { ctx.emitir('diario.anotar', { texto, tipo, personas: [id], importante: true }); ctx.emitir('persona.efecto', { personaId: yo, felicidad }); };
  if (opcionId === 'si' && puedeGustar(mundo, id)) {
    emparejar(ctx, yo, id);
    delete v.vida;
    tocar(v.trato, { confianza: 8, intimidad: 12 });
    return nota('{persona} y tú habéis empezado a salir. En la empresa lo sabía todo el mundo menos vosotros.', 14, 'amor');
  }
  ctx.emitir('vinculo.cambia', { personaId: id, cercania: opcionId === 'jefe' ? -12 : -3 });
  nota(opcionId === 'jefe' ? 'Le has dicho a {persona} que en el trabajo, solo trabajo. Al día siguiente te ha tratado de usted.' : 'Le has dicho a {persona} que prefieres seguir como estáis. Ha dicho que claro, que faltaría más, y ha tardado una semana en volver a mirarte.', -1, 'amistad');
}
/** Al irse de la empresa sigue en tu vida, con lo que haya pasado entre vosotros. */
export function dejaDeTrabajar(ctx: Contexto, t: Trabajador, despedido: boolean) {
  const { mundo } = ctx, v = suVinculo(mundo, t), empleo = t.id && mundo.datos.ocupaciones.de[t.id]?.empleo;
  if (!v) return;
  if (empleo && empleo.como) { empleo.estado = 'paro'; delete empleo.empresa; }
  if (!despedido) return;
  ctx.emitir('vinculo.cambia', { personaId: t.id!, cercania: esMiPareja(mundo, t.id!) ? -30 : -22 });
  tocar(v.trato, { roce: 25, confianza: -20 });
}
