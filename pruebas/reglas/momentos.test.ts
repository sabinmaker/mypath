import { expect, it } from 'vitest';
import { SUCESOS } from '../../src/datos/sucesos';
import { TITULO_SUCESO } from '../../src/datos/sucesos/titulos';
import { momentosDe } from '../../src/interfaz/momentos';
import { medidasDecision, temaDecision, tituloDecision, TEMAS } from '../../src/interfaz/temas';
import { decidir, envejecer, nuevaVida } from '../../src/sistemas';

it('todo acontecimiento con decisión tiene su título, y no hay títulos sueltos', () => {
  const con = SUCESOS.filter((s) => s.opciones).map((s) => s.id);
  expect(con.filter((id) => !TITULO_SUCESO[id])).toEqual([]);
  expect(Object.keys(TITULO_SUCESO).filter((id) => !con.includes(id))).toEqual([]);
  expect(new Set(SUCESOS.map((s) => s.id)).size).toBe(SUCESOS.length);
});

it('lo importante de una vida sale en un cuadro completo, y cada decisión lleva tema, título y algo que mirar', () => {
  const temas = new Set<string>(), titulos = new Set<string>(), sinTitulo = new Set<string>();
  for (const semilla of [11, 222, 3333, 44444, 5, 66]) {
    let m = nuevaVida(semilla, 2026, { paisId: 'es' });
    const paso = (n: typeof m) => {
      const cuadros = momentosDe(m, n);
      expect(cuadros.length).toBeLessThanOrEqual(4);
      for (const c of cuadros) {
        temas.add(c.tema); titulos.add(c.titulo);
        for (const t of [c.titulo, c.frase, ...c.datos.flat()]) { expect(t, c.titulo).toBeTruthy(); expect(t).not.toMatch(/undefined|NaN|null|[{}[\]|]/); }
      }
      m = n;
    };
    for (let i = 0; i < 700 && !m.personas[m.protagonistaId]!.fallecimiento; i++) {
      const p = m.datos.sucesos.pendiente;
      if (!p) { paso(envejecer(m)); continue; }
      if (tituloDecision(p) === 'Toca decidir') sinTitulo.add(`${p.origen} ${p.sucesoId}`);
      expect(TEMAS[temaDecision(m, p)]).toBeDefined();
      const medidas = medidasDecision(m, p);
      expect(medidas.length).toBeGreaterThan(0);
      for (const x of medidas) if (x.tipo === 'medidor') { expect(x.valor).toBeGreaterThanOrEqual(0); expect(x.valor).toBeLessThanOrEqual(100); }
      paso(decidir(m, p.opciones.find((o) => !o.no)!.id));
    }
  }
  expect([...sinTitulo]).toEqual([]);
  expect(titulos.has('Primaria')).toBe(true);
  for (const t of ['Educación', 'Trabajo']) expect(temas.has(t), [...titulos].join(', ')).toBe(true);
  expect(momentosDe(null, nuevaVida(1, 2026, {}))).toEqual([]);
}, 120_000);
