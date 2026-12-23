import { expect, it } from 'vitest';
import type { Mundo } from '../../src/motor/tipos';
import { actuar } from '../../src/sistemas';
import { accionesCon } from '../../src/sistemas/vinculos';
import { comoLlamas, parentesco } from '../../src/sistemas/parentesco';
import { rellenar } from '../../src/sistemas/textos';
import { vivir } from '../ayudas';

it('a tus mayores se los nombra por el parentesco, y a los demás por su nombre', () => {
  const vistos = new Map<string, string>();
  for (let s = 0; s < 3; s++) vivir(700 + s, (m: Mundo) => {
    if (m.anio > 2046 || m.datos.sucesos.pendiente || m.personas[m.protagonistaId]!.fallecimiento) return;
    for (const id of Object.keys(m.datos.vinculos.con)) {
      const que = parentesco(m, m.protagonistaId, id) ?? 'nadie', { nombre, fallecimiento } = m.personas[id]!;
      if (fallecimiento || vistos.has(que)) continue;
      const accion = accionesCon(m, id).find((a) => a.id === 'abrazo') ?? accionesCon(m, id)[0];
      if (!accion) continue;
      vistos.set(que, comoLlamas(m, id));
      const mayor = /^(padre|madre|abuel|bisabuel|tí[oa]$)/.test(que);
      expect(comoLlamas(m, id)).toBe(mayor ? `tu ${que}` : nombre);
      const nuevas = actuar(m, id, accion.id).datos.diario.slice(m.datos.diario.length).filter((e) => e.menor).map((e) => e.texto);

      if (mayor) for (const t of nuevas) expect(t).not.toMatch(/tu tu |[.?!] tu /);
      if (que === 'madre') expect(rellenar('¿{persona}? {persona} ha venido.', m, id)).toBe('¿Tu madre? Tu madre ha venido.');
    }
  });
  for (const x of ['madre', 'padre', 'nadie']) expect(vistos.has(x)).toBe(true);
  expect([...vistos.keys()].some((x) => /^abuel/.test(x))).toBe(true);
});
