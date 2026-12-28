import fs from 'node:fs';
import { paraPracticar } from '../../src/datos/material';
import { expect, it } from 'vitest';
import { tiendas } from '../../src/datos/concesionarios';
import { CUIDADOS_OBJETO, tratoDe } from '../../src/datos/cuidados';
import { objetoPorId, OBJETOS } from '../../src/datos/objetos';
import { CARNETS, medioDe, VEHICULOS, vehiculoPorId, type Carnet, type Medio } from '../../src/datos/vehiculos';
import { aTexto } from '../../src/guardado/formato';
import { momentosDe } from '../../src/interfaz/momentos';
import { edadDe, protagonista } from '../../src/motor/consultas';
import type { Mundo } from '../../src/motor/tipos';
import { comprarObjeto, comprarVehiculo, cuidarObjeto, cuidarVehiculo, decidir, envejecer, guardarObjeto, nuevaVida, pasearVehiculo, adoptarMascota, nombrarMascota } from '../../src/sistemas';
import { alVenderObjeto, alVenderVehiculo, conQuienPasear, examenTeorico, motivoNoExamen, motivoNoPaseo, motivoNoVehiculo, sabeLlevarlo, tiendasDe, valorObjeto } from '../../src/sistemas/bienes';

const libre = (m: Mundo): Mundo => { while (m.datos.sucesos.pendiente) m = decidir(m, m.datos.sucesos.pendiente.opciones.find((o) => !o.no)!.id); return m; };
function adulto(semilla: number, edad: number, efectivo = 200_000_000): Mundo {
  let m = nuevaVida(semilla, 2026);
  while (edadDe(m, protagonista(m)) < edad) { m = envejecer(libre(m)); if (protagonista(m).fallecimiento) return adulto(semilla + 1, edad, efectivo); }
  m = structuredClone(libre(m));
  m.datos.dinero.efectivo = efectivo; m.datos.dinero.prestamos = [];
  // Aquí se prueban las compras: que esa vida haya acabado en prisión no viene al caso.
  m.datos.justicia.condena = null;
  Object.assign(m.datos.bienes, { carnets: Object.keys(CARNETS) as Carnet[], vehiculos: [], objetos: [] });
  return m;
}
const base = adulto(21, 30);
const nuevo = (m: Mundo, medio: Medio) => tiendasDe(m).find((t) => t.medio === medio)!.modelos[0]!;

it('cada año hay otros concesionarios, con otros nombres y solo una parte de los modelos', () => {
  const pasan = new Set<string>();
  for (let anio = 2026; anio < 2046; anio++) {
    const hoy = tiendas(77, 'madrid', anio), manana = tiendas(77, 'madrid', anio + 1);
    expect(hoy.map((t) => t.id)).toEqual(['normal', 'premium', 'agua', 'aire']);
    hoy.forEach((t, i) => {
      expect(t.nombre).not.toBe(manana[i]!.nombre);
      expect(t.modelos).not.toEqual(manana[i]!.modelos);
      for (const id of t.modelos) pasan.add(id);
      const suyos = VEHICULOS.filter((v) => v.medio === t.medio).length;
      expect(t.modelos.length).toBeGreaterThan(2); expect(t.modelos.length).toBeLessThan(suyos * 0.65);
    });
    const super_ = hoy[1]!.modelos.filter((id) => vehiculoPorId(id).clase === 'Superdeportivos').length;
    expect(super_).toBeGreaterThan(1); expect(super_).toBeLessThan(VEHICULOS.filter((v) => v.clase === 'Superdeportivos').length * 0.6);
  }
  // Nada se queda sin salir nunca, y el caro no se mezcla con el normal.
  expect(VEHICULOS.filter((v) => !pasan.has(v.id)).map((v) => v.id)).toEqual([]);
  expect(tiendas(77, 'madrid', 2030)[0]!.modelos.some((id) => vehiculoPorId(id).precio > 80_000 && vehiculoPorId(id).tipo === 'coche')).toBe(false);
  expect(tiendas(78, 'madrid', 2026)[0]!.nombre + tiendas(79, 'madrid', 2026)[0]!.nombre).not.toBe(tiendas(77, 'madrid', 2026)[0]!.nombre.repeat(2));
});

it('la segunda mano se renueva entera, y lo que no está expuesto no se puede comprar nuevo', () => {
  let m = base;
  for (let i = 0; i < 6; i++) {
    const antes = new Set(m.datos.bienes.usados.map((u) => u.modelo)), x = envejecer(libre(m)), ahora = x.datos.bienes.usados.map((u) => u.modelo);
    expect(ahora.filter((id) => antes.has(id))).toEqual([]);
    expect(new Set(ahora).size).toBe(ahora.length);
    expect((['tierra', 'agua', 'aire'] as Medio[]).map((k) => ahora.filter((id) => medioDe(id) === k).length)).toEqual([14, 5, 4]);
    m = x;
  }
  const hay = new Set(tiendasDe(base).flatMap((t) => t.modelos)), otro = VEHICULOS.find((v) => !hay.has(v.id))!;
  expect(() => comprarVehiculo(base, otro.id, null, 'terceros')).toThrow('Este año');
});

it('sin carné se puede comprar pero no usar, y cada cosa tiene su sitio', () => {
  const m = structuredClone(base); m.datos.bienes.carnets = ['B'];
  const conCarnet = (medio: Medio) => tiendasDe(m).find((t) => t.medio === medio)!.modelos.find((id) => vehiculoPorId(id).carnet)!;
  for (const medio of ['agua', 'aire'] as Medio[]) { expect(motivoNoVehiculo(m, conCarnet(medio), 1)).toBeNull(); expect(sabeLlevarlo(m, vehiculoPorId(conCarnet(medio)))).toBe(false); }
  const n = comprarVehiculo(m, conCarnet('agua'), null, 'terceros'), v = n.datos.bienes.vehiculos.at(-1)!;
  expect(motivoNoPaseo(n, v, null)).toMatch(/carn|licencia/i);
  for (const c of ['barco', 'avion', 'helicoptero'] as Carnet[]) { expect(examenTeorico(m, c)).toHaveLength(3); expect(motivoNoExamen(m, c)).toBeNull(); }
  expect(examenTeorico(m, 'barco')[0]!.texto).not.toBe(examenTeorico(m, 'avion')[0]!.texto);
  // Los sitios se cuentan por separado: el puerto lleno no quita plaza en el garaje.
  let x = base;
  for (let i = 0; i < 4; i++) x = comprarVehiculo(x, tiendasDe(x)[2]!.modelos[i]!, null, 'terceros');
  expect(motivoNoVehiculo(x, nuevo(x, 'agua'), 1)).toBe('No te quedan amarres');
  expect(motivoNoVehiculo(x, nuevo(x, 'tierra'), 1)).toBeNull();
});

it('un vehículo se gasta, se cuida y se saca a pasear, solo o con alguien', () => {
  for (const medio of ['tierra', 'agua', 'aire'] as Medio[]) {
    let m = comprarVehiculo(base, nuevo(base, medio), null, 'todo');
    const v = () => m.datos.bienes.vehiculos[0]!, { id } = v(), con = conQuienPasear(m, v())[0];
    const antes = m; m = pasearVehiculo(m, id, null);
    expect(m.datos.energia.valor).toBeLessThan(antes.datos.energia.valor);
    const [cuadro] = momentosDe(antes, m);
    expect(cuadro).toMatchObject({ vehiculo: v().modelo, gente: [m.protagonistaId] });
    if (con) {
      const a = m, cerca = m.datos.vinculos.con[con]!.cercania; m = pasearVehiculo(m, id, con);
      expect(m.datos.energia.valor).toBe(a.datos.energia.valor);
      expect(m.datos.vinculos.con[con]!.cercania).toBeGreaterThanOrEqual(cerca);
      expect(momentosDe(a, m)[0]!.gente).toEqual([m.protagonistaId, con]);
      expect(m.datos.diario.at(-1)!.texto).not.toContain('{persona}');
    }
    while (!motivoNoPaseo(m, v())) m = pasearVehiculo(m, id, null);
    expect(motivoNoPaseo(m, v())).toMatch(/3 veces/);
    const y = structuredClone(m); y.datos.bienes.vehiculos[0]!.estado = 60;
    const limpio = cuidarVehiculo(cuidarVehiculo(y, id, 'lavar'), id, 'mantener'), w = limpio.datos.bienes.vehiculos[0]!;
    expect(w).toMatchObject({ estado: 73, revisado: true });
    const tras = envejecer(libre(limpio)).datos.bienes.vehiculos[0];
    if (tras) { expect(tras.estado).toBeLessThan(73); expect(tras.revisado).toBeUndefined(); }
  }
});

it('comprar de segunda mano, dejarlo como nuevo y revender pierde dinero', () => {
  for (const u of base.datos.bienes.usados) {
    let m = comprarVehiculo(base, u.modelo, u.id, 'terceros'); const { id } = m.datos.bienes.vehiculos[0]!;
    for (const que of ['lavar', 'mantener'] as const) m = cuidarVehiculo(m, id, que);
    expect(m.datos.dinero.efectivo + alVenderVehiculo(m, m.datos.bienes.vehiculos[0]!), u.modelo).toBeLessThan(base.datos.dinero.efectivo);
  }
});

it('joyas, relojes, instrumentos y colecciones se desgastan, y cuidarlos les devuelve el valor', () => {
  for (const f of OBJETOS) expect(Object.keys(CUIDADOS_OBJETO[tratoDe(f)])).toEqual(['limpiar', 'restaurar', 'disfrutar', 'guardar']);
  const dos = structuredClone(base); dos.datos.bienes.objetos = [1, 2].map((id) => ({ id: 800 + id, ficha: 'reloj-acero', valor: 900, compra: 900, desde: 2026, estado: 100, ...(id === 1 && { guardado: true as const }) }));
  let m = dos;
  for (let i = 0; i < 12; i++) m = envejecer(libre(m));
  const [guardado, usado] = m.datos.bienes.objetos;
  expect(usado!.estado).toBeLessThan(80); expect(guardado!.estado).toBeGreaterThan(usado!.estado);
  expect(valorObjeto(usado!)).toBeLessThan(usado!.valor); expect(alVenderObjeto(usado!)).toBeLessThan(valorObjeto(usado!));
  m = structuredClone(libre(m)); m.datos.dinero.efectivo = 1e6; m.datos.justicia.condena = null;
  expect(() => cuidarObjeto(m, guardado!.id, 'disfrutar')).toThrow();
  const lucido = cuidarObjeto(m, usado!.id, 'disfrutar'), limpio = cuidarObjeto(lucido, usado!.id, 'limpiar');
  expect(limpio.datos.bienes.objetos[1]!.estado).toBe(usado!.estado + 6);
  expect(() => cuidarObjeto(limpio, usado!.id, 'limpiar')).toThrow('Ya lo has hecho');
  // Restaurar para revender no compensa, en nada de lo que se vende.
  for (const f of OBJETOS.filter((o) => !o.dura)) {
    const x = structuredClone(base); x.datos.bienes.objetos = [{ id: 900, ficha: f.id, valor: Math.round(f.precio * 3), compra: 1, desde: 2020, estado: 30 }];
    const y = cuidarObjeto(x, 900, 'restaurar');
    expect(y.datos.bienes.objetos[0]!.estado, f.id).toBe(paraPracticar(f) ? 96 : 70);
    expect(y.datos.dinero.efectivo + alVenderObjeto(y.datos.bienes.objetos[0]!), f.id).toBeLessThan(x.datos.dinero.efectivo + alVenderObjeto(x.datos.bienes.objetos[0]!));
    expect(objetoPorId(f.id).nombre).toBeTruthy();
  }
});

it('la mascota se llama como tú quieras', () => {
  const m = structuredClone(base); m.datos.mascotas.tuyas = [];
  const x = adoptarMascota(m, 'perro', 'adopcion', undefined, '  Trufa '), [p] = x.datos.mascotas.tuyas;
  expect([p!.nombre, nombrarMascota(x, p!.id, 'Capitán Nube').datos.mascotas.tuyas[0]!.nombre]).toEqual(['Trufa', 'Capitán Nube']);
});

it.runIf(process.env.PARTIDA_31)('escribe las partidas de referencia', () => {
  let m = base;
  for (const id of ['reloj-acero', 'guitarra', ...OBJETOS.filter((o) => o.clase === 'anillo').slice(3, 5).map((o) => o.id), ...OBJETOS.filter((o) => o.grupo === 'Coleccionables').slice(0, 2).map((o) => o.id)]) m = comprarObjeto(m, id);
  for (const t of tiendasDe(m)) m = comprarVehiculo(m, t.modelos.at(-2)!, null, 'todo');
  m = structuredClone(m);
  m.datos.bienes.objetos.forEach((o, i) => { o.estado = [92, 74, 55, 38, 18, 66][i]!; });
  m.datos.bienes.vehiculos.forEach((v, i) => { v.estado = [88, 64, 45, 97][i]!; });
  m.datos.dinero.efectivo = 4_000_000; m.datos.bienes.carnets = ['B', 'barco'];
  fs.writeFileSync('pruebas/partidas/v31.json', aTexto(guardarObjeto(m, m.datos.bienes.objetos[0]!.id), new Date('2026-12-24')));
});
