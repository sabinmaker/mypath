import { expect, it } from 'vitest';
import { NOTICIAS } from '../../src/datos/noticias';
import { CONTINENTES, PAISES } from '../../src/datos/paises';
import { CULTURAS, nombresDe, type IdCultura } from '../../src/datos/lugares/culturas';
import { AFICIONES } from '../../src/datos/aficiones';
import { PLANES } from '../../src/datos/planes';
import { APARECE, aparecido, EPOCAS, epocaDe, existe } from '../../src/datos/epocas';
import { OBJETOS } from '../../src/datos/objetos';
import { VEHICULOS } from '../../src/datos/vehiculos';
import { RASGOS } from '../../src/datos/caracter';
import { OFICIOS, SECTORES } from '../../src/datos/oficios';
import { SALARIO_MINIMO } from '../../src/datos/precios';
import { TITULOS, tituloPorId } from '../../src/datos/titulos';
import { sueldoEn } from '../../src/sistemas/lugar';
import { segunGenero } from '../../src/sistemas/textos';
import { categoriaDe, HUELLAS, RITMO, SUCESOS } from '../../src/datos/sucesos';

const unicos = (lista: string[]) => new Set(lista).size === lista.length;

/** Los encargan los conflictos, tu negocio, tu profesión o alguien que vive lejos, no una noticia del catálogo. */
const DEL_MUNDO = new Set(['noticia-refugiados', 'noticia-negocio', 'noticia-normas', 'noticia-lejos']);
it('los sucesos no tienen identificadores repetidos ni datos contradictorios', () => {
  expect(unicos(SUCESOS.map((s) => s.id))).toBe(true);
  for (const s of SUCESOS) {
    expect(s.edad[0], s.id).toBeLessThanOrEqual(s.edad[1]);
    expect(s.edad[0], s.id).toBeGreaterThan(0);
    expect(s.peso, s.id).toBeGreaterThan(0);
    if (s.desde && s.hasta) expect(s.desde, s.id).toBeLessThanOrEqual(s.hasta);
    const efectos = [s, ...(s.opciones ?? []).flatMap((o) => o.resultados)];
    for (const h of [s.necesita, s.impide, ...efectos.flatMap((e) => [e.deja, e.quita])]) {
      if (h) expect(HUELLAS, `${s.id}: ${h}`).toHaveProperty(h);
    }
    for (const o of s.opciones ?? []) {
      if (o.solo) expect(RASGOS, s.id).toHaveProperty(o.solo);
      if (o.prueba) expect(o.resultados, s.id).toHaveLength(2);
    }
    // Siempre quedan al menos tres opciones, aunque no se tenga ningún rasgo especial, y nunca más de cinco.
    if (s.opciones) expect(s.opciones.filter((o) => !o.solo).length, s.id).toBeGreaterThanOrEqual(3);
    if (s.opciones) expect(s.opciones.length, s.id).toBeLessThanOrEqual(5);
    for (const e of efectos) if (e.luego) { expect(SUCESOS.find((x) => x.id === e.luego![0])?.encadenado, s.id).toBe(true); expect(e.luego[1], s.id).toBeLessThanOrEqual(e.luego[2]); }
    if (s.tras) expect(s.tras[1].split('').every((o) => SUCESOS.find((x) => x.id === s.tras![0])?.opciones?.some((y) => y.id === o)), s.id).toBe(true);
    if (s.encadenado) expect(SUCESOS.some((x) => [x, ...(x.opciones ?? []).flatMap((o) => o.resultados)].some((e) => e.luego?.[0] === s.id)) || NOTICIAS.some((n) => n.decide?.[0] === s.id) || DEL_MUNDO.has(s.id), s.id).toBe(true);
    for (const texto of [s.texto, ...(s.opciones ?? []).map((o) => o.texto), ...efectos.map((e) => e.texto)]) {
      if (/\{persona\}|</.test(texto)) expect(!!s.con || !!s.conoce || !!s.encadenado, s.id).toBe(true);
    }
    for (const e of efectos) {
      expect(e.texto.length, s.id).toBeGreaterThan(5);
      // Quien aparece en el texto debe seguir vivo.
      for (const quien of ['madre', 'padre'] as const) {
        if (e.texto.includes(`{${quien}}`)) expect(s.familiar, s.id).toBe(quien);
      }
    }
    if (s.opciones) {
      expect(s.opciones.length, s.id).toBeGreaterThanOrEqual(2);
      for (const o of s.opciones) expect(o.resultados.length, s.id).toBeGreaterThan(0);
    }
  }
});

it('todos los momentos tienen imprevistos y hay de las tres categorías', () => {
  for (const m of Object.keys(RITMO.momentos)) expect(SUCESOS.some((s) => s.momentos?.includes(m as never)), m).toBe(true);
  for (const c of ['cotidiano', 'importante', 'extraordinario'] as const) expect(SUCESOS.filter((s) => categoriaDe(s) === c).length, c).toBeGreaterThanOrEqual(10);
});

it('los oficios y las titulaciones están bien escritos', () => {
  expect(unicos(OFICIOS.map((o) => o.id))).toBe(true);
  expect(unicos(TITULOS.map((t) => t.id))).toBe(true);
  expect(OFICIOS.length).toBeGreaterThanOrEqual(80);
  const usados = new Set(OFICIOS.flatMap((o) => o.titulos ?? []));
  for (const o of OFICIOS) {
    for (const t of o.titulos ?? []) expect(tituloPorId(t).id).toBe(t);
    // Ascender siempre mejora el sueldo, y nadie cobra menos del mínimo.
    o.puestos.forEach((p, i) => {
      expect(p.sueldo, o.id).toBeGreaterThan(i ? o.puestos[i - 1]!.sueldo : SALARIO_MINIMO - 1);
      expect(segunGenero(p.nombre, 'mujer') + segunGenero(p.nombre, 'hombre'), o.id).not.toMatch(/[[\]|]|\d\d|^$/);
    });
    if (!o.oposicion && !o.aparte) expect(SECTORES[o.sector].empresas.length, o.id).toBeGreaterThan(0);
  }
  for (const s of Object.keys(SECTORES)) expect(OFICIOS.some((o) => o.sector === s), s).toBe(true);
  // Toda titulación abre alguna puerta: un oficio propio o un máster.
  for (const t of TITULOS) {
    const abre = usados.has(t.id) || t.nivel === 'doctorado' || TITULOS.some((m) => m.desde?.includes(t.campo) && (usados.has(m.id) || m.nivel === 'master'));
    expect(abre || t.nivel === 'master', t.id).toBe(true);
  }
});

it('un puesto mejor pagado cobra siempre más, en todos los países', () => {
  for (const pais of PAISES) {
    let antes = 0;
    for (let n = 5000; n < 150_000; n += 2500) { const cobra = sueldoEn(pais, n); expect(cobra, pais.id).toBeGreaterThan(antes); antes = cobra; }
  }
});

it('toda huella se puede conseguir', () => {
  const dejadas = SUCESOS.flatMap((s) => [s, ...(s.opciones ?? []).flatMap((o) => o.resultados)]).map((e) => e.deja);
  for (const huella of Object.keys(HUELLAS)) expect(dejadas).toContain(huella);
});

it('hay nombres de cada cultura para cualquier año, y todos los países tienen la suya', () => {
  for (const id of Object.keys(CULTURAS)) for (let anio = 1900; anio <= 2200; anio += 10) for (const sexo of ['mujer', 'hombre'] as const) expect(nombresDe(id, sexo, anio).length, id).toBeGreaterThan(8);
  for (const p of PAISES) for (const c of Object.keys(p.culturas) as IdCultura[]) expect(CULTURAS[c], p.id).toBeDefined();
});

it('las fichas de los países están completas y sus ciudades no se repiten', () => {
  expect(PAISES.length).toBeGreaterThanOrEqual(100);
  expect(unicos(PAISES.flatMap((p) => p.ciudades.map((c) => c.id)))).toBe(true);
  for (const c of CONTINENTES) expect(PAISES.filter((p) => p.continente === c).length, c).toBeGreaterThan(1);
  for (const p of PAISES) {
    expect(p.ciudades.length, p.id).toBeGreaterThanOrEqual(1);
    expect(unicos(p.ciudades.map((c) => c.nombre)), p.id).toBe(true);
    expect(p.simbolo.length > 0 && p.moneda.length > 2 && p.idioma.length > 2, p.id).toBe(true);
    for (const n of [p.precios, p.sueldos, p.alquiler, p.venta, p.abanico, p.paro]) expect(n, p.id).toBeGreaterThan(0);
    expect(p.esperanza, p.id).toBeGreaterThan(50);
    expect(p.leyes.trabajar, p.id).toBeLessThanOrEqual(18);
  }
});

it('cada época tiene sus fechas, y nada existe antes de tiempo', () => {
  expect(EPOCAS.map((e) => [e.desde, e.hasta])).toEqual([[1900, 1930], [1970, 1990], [2020, 2200]]);
  expect(EPOCAS.filter((e) => e.jugable).map((e) => e.id)).toEqual(['contemporanea']);
  expect([epocaDe(1910), epocaDe(1975), epocaDe(2026)].map((e) => e.id)).toEqual(['inicios', 'setentas', 'contemporanea']);
  expect([aparecido('objeto', 'teclado', 1980), aparecido('aficion', 'videojuegos', 1920), aparecido('vehiculo', 'compacto-electrico', 1975)]).toEqual([false, false, false]);
  const ids = { aficion: AFICIONES, plan: PLANES, objeto: OBJETOS, vehiculo: VEHICULOS };
  for (const de of Object.keys(APARECE) as (keyof typeof APARECE)[]) for (const [id, anio] of Object.entries(APARECE[de])) {
    expect(ids[de].some((x) => x.id === id), id).toBe(true);
    expect(anio, id).toBeLessThanOrEqual(2020);
  }
  expect([existe({ desde: 1970, hasta: 1990 }, 2026), existe({ paises: ['fr'] }, 2026, 'es'), existe({ desde: 1970, paises: ['es'] }, 1980, 'es')]).toEqual([false, false, true]);
});
