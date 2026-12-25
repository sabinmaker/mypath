import { describe, expect, it } from 'vitest';
import { ciudadPorId } from '../../src/datos/paises';
import { aTexto, deTexto } from '../../src/guardado/formato';
import { edadDe, persona, protagonista } from '../../src/motor/consultas';
import type { Mundo } from '../../src/motor/tipos';
import { decidir, envejecer, nuevaVida } from '../../src/sistemas';
import { conocidosEn, repartidos } from '../../src/sistemas/emigracion';
import { accionesCon, vinculoCon } from '../../src/sistemas/vinculos';

const paso = (m: Mundo) => { while (m.datos.sucesos.pendiente) m = decidir(m, m.datos.sucesos.pendiente.opciones.find((o) => !o.no)!.id); return envejecer(m); };
/** El primer momento, en varias vidas, en que se cumple algo. */
function busca(cumple: (m: Mundo) => boolean, desde = 1): Mundo {
  for (let s = desde; s < desde + 40; s++) for (let m = nuevaVida(s, 2026, { paisId: 'es', hermanos: 2 }); !protagonista(m).fallecimiento; m = paso(m)) if (cumple(m)) return m;
  throw new Error('No ha ocurrido en 40 vidas');
}
const consulta = busca((m) => m.datos.sucesos.pendiente?.origen === 'emigracion' && !!m.datos.emigracion.idea && vinculoCon(m, m.datos.emigracion.idea.id)!.cercania >= 45 && edadDe(m, protagonista(m)) >= 20);

describe('los demás también emigran', () => {
  it('se van solos, se les ve lejos y conservan su origen', () => {
    // De una familia que se va entera, el diario nombra a quien más cerca tienes.
    const contado = (x: Mundo, id: string) => !!vinculoCon(x, id) && !persona(x, id).fallecimiento && x.datos.diario.some((e) => e.personas?.includes(id) && /ido a vivir/.test(e.texto));
    const m = busca((x) => Object.keys(x.datos.emigracion.fuera).some((id) => contado(x, id)));
    const id = Object.keys(m.datos.emigracion.fuera).find((x) => contado(m, x))!, p = persona(m, id);
    expect(p.paisId).toBe(ciudadPorId(p.ciudadId).paisId);
    expect(ciudadPorId(m.datos.emigracion.fuera[id]!.casa).paisId).not.toBe(p.paisId);
    expect(p.origen).toBe('es');
    expect(protagonista(m).paisId).toBe('es');
    expect(repartidos(m)).toContain(id);
    expect(accionesCon(m, id).map((a) => a.id)).not.toContain('jugar');
    expect(m.datos.diario.some((e) => e.personas?.includes(id) && /ido a vivir|mudado|venido/.test(e.texto))).toBe(true);
    expect(deTexto(aTexto(m)).mundo).toEqual(m);
  });

  it('hay quien vuelve', () => {
    const m = busca((x) => x.datos.diario.some((e) => e.anio === x.anio && / ha vuelto a .* fuera\.$/.test(e.texto)));
    const id = m.datos.diario.findLast((e) => / ha vuelto a /.test(e.texto))!.personas![0]!;
    // Está en su tierra, que no es España si nació fuera.
    expect(persona(m, id).origen).toBeUndefined();
    expect(m.datos.emigracion.fuera[id]).toBeUndefined();
  });

  it('quien más te quiere te pregunta antes, y tu respuesta cuenta', () => {
    const { idea } = consulta.datos.emigracion, id = idea!.id, antes = vinculoCon(consulta, id)!.cercania;
    expect(consulta.datos.sucesos.pendiente!.opciones).toHaveLength(3);
    const va = decidir(consulta, 'animar');
    expect(persona(va, id).ciudadId).toBe(idea!.ciudadId);
    expect(vinculoCon(va, id)!.cercania).toBeGreaterThan(antes);
    expect(conocidosEn(va, idea!.ciudadId)).toContain(id);
    expect(va.datos.emigracion.idea).toBeNull();
    // Pedírselo no siempre funciona, pero a veces sí.
    const salidas = new Set(Array.from({ length: 30 }, (_, i) => { const c = structuredClone(consulta); c.azar += i * 7919; return persona(decidir(c, 'quedarse'), id).ciudadId === idea!.ciudadId; }));
    expect(salidas.size).toBe(2);
  });

  it('ayudar cuesta dinero y solo se ofrece si lo tienes', () => {
    const { sucesos: { pendiente }, dinero } = consulta.datos, id = consulta.datos.emigracion.idea!.id;
    if (pendiente!.opciones.some((o) => o.id === 'ayudar')) {
      const m = decidir(consulta, 'ayudar');
      expect(m.datos.dinero.efectivo).toBeLessThan(dinero.efectivo);
      expect(persona(m, id).ciudadId).not.toBe(persona(consulta, id).ciudadId);
    } else expect(pendiente!.opciones.map((o) => o.id)).toContain('fiesta');
  });
});
