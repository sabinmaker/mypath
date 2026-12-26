import { expect, it } from 'vitest';
import { Azar } from '../../src/motor/azar';
import { edadDe, protagonista } from '../../src/motor/consultas';
import type { Contexto, Mundo } from '../../src/motor/tipos';
import { hijosDe } from '../../src/sistemas/parentesco';
import { propuestas } from '../../src/sistemas/propuestas';
import { vivir } from '../ayudas';

// En una vida cualquiera es raro: se parte de una con hijos mayores y se les deja sin trabajo.
it('un hijo que lo pasa mal te llama a ti', { timeout: 200_000 }, () => {
  const padres: Mundo[] = [];
  const hijos = (m: Mundo) => hijosDe(m, m.protagonistaId).filter((h) => !h.fallecimiento && edadDe(m, h) >= 20);
  for (let s = 300; s < 330 && padres.length < 2; s++) { let ya = false; vivir(s, (m) => { if (!ya && !protagonista(m).fallecimiento && edadDe(m, protagonista(m)) < 66 && hijos(m).length > 1) { ya = true; padres.push(structuredClone(m)); } }); }
  const piden = Array.from({ length: 240 }, (_, i) => {
    const m = structuredClone(padres[i % padres.length]!);
    m.azar += i * 7919; m.datos.propuestas.actual = null; m.datos.propuestas.registro = []; m.datos.sucesos.pendiente = null;
    for (const h of hijos(m)) { const e = m.datos.ocupaciones.de[h.id]?.empleo; if (e) e.estado = 'paro'; const r = m.datos.riqueza[h.id]; if (r) r.deudas = 9000; }
    const ctx: Contexto = { mundo: m, azar: new Azar({ azar: 1 + i * 7919 }), nacer() {}, olvidar() {}, emitir() {} };
    propuestas.anual!(ctx); // Solo este sistema: en un año entero casi siempre pasa antes otra cosa.
    return (m.datos.propuestas.actual as { tipo: string } | null)?.tipo;
  });
  expect(piden).toContain('hijo');
});
