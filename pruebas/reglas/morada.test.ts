import { describe, expect, it } from 'vitest';
import { edadDe, protagonista } from '../../src/motor/consultas';
import { crearMotor } from '../../src/motor/motor';
import type { Mundo } from '../../src/motor/tipos';
import { decidir, elegirCasa, emigrar, envejecer, nuevaVida, SISTEMAS, verLlegada } from '../../src/sistemas';
import { eligiendoCasa, entradaMorada, moradaDeEntrada, motivoMorada, type Morada } from '../../src/sistemas/morada';
import { planMudanza } from '../../src/sistemas/residencia';
import { costeVivienda } from '../../src/sistemas/dinero';
import { ESTADO_ALQUILABLE, hogar, pisoAlquilado } from '../../src/sistemas/viviendas';

const libre = (m: Mundo): Mundo => { while (m.datos.sucesos.pendiente) m = decidir(m, m.datos.sucesos.pendiente.opciones.find((o) => !o.no)!.id); return m; };
function vidaDe(semilla: number): Mundo { let m = nuevaVida(semilla, 2026, { ciudadId: 'madrid' }); while (edadDe(m, protagonista(m)) < 30 && !protagonista(m).fallecimiento) m = envejecer(libre(m)); return protagonista(m).fallecimiento ? m : libre(m); }
const con = (m: Mundo, cambio: (m: Mundo) => void): Mundo => { const x = structuredClone(m); cambio(x); return x; };
const listo = (dinero: number) => con(base, (x) => { x.datos.dinero.efectivo = dinero; x.datos.energia.valor = 100; x.datos.enfermedades.baja = 0; x.datos.sucesos.pendiente = null; for (const p of x.datos.parejas) p.hasta ??= x.anio; });
const base = [4, 5, 6, 7, 8, 9, 10, 11].map((s) => vidaDe(s)).find((m) => m.datos.residencia.historial.length === 1 && !protagonista(m).fallecimiento && !m.datos.viviendas.tuyas.length)!;
const ver = (m: Mundo) => verLlegada(m, 'barcelona', 'libre', false)!;
const viaje = (m: Mundo) => planMudanza(m, 'barcelona', 'libre', false, true).coste;

describe('elegir casa al mudarse', () => {
  it('se paga el viaje y solo la casa elegida', () => {
    const m = listo(400_000), alli = ver(m), oferta = alli.datos.viviendas.ofertas.find((o) => o.estado >= ESTADO_ALQUILABLE)!;
    for (const casa of [{ como: 'compartido' }, { como: 'alquiler' }, { como: 'casa', ofertaId: oferta.id }, { como: 'comprar', ofertaId: oferta.id, entrada: 1, plazo: 25 }] as Morada[]) {
      expect(motivoMorada(alli, casa), casa.como).toBeNull();
      const x = emigrar(m, 'barcelona', 'libre', false, casa);
      expect(protagonista(x).ciudadId).toBe('barcelona');
      expect(x.datos.dinero.efectivo, casa.como).toBe(400_000 - viaje(m) - entradaMorada(alli, casa));
      expect(x.datos.dinero.vivienda).toBe({ compartido: 'compartido', alquiler: 'alquiler', casa: 'alquiler', comprar: 'propia', familia: '', propia: '' }[casa.como]);
      if (casa.como === 'casa') { expect(pisoAlquilado(x)?.id).toBe(oferta.id); expect(costeVivienda(x, 'alquiler')).toBeGreaterThan(0); }
      if (casa.como === 'comprar') expect(hogar(x)).toMatchObject({ metros: oferta.metros, ciudadId: 'barcelona' });
    }
    // Lo que se ve antes de irse es lo que hay al llegar.
    expect(emigrar(m, 'barcelona', 'libre', false, { como: 'alquiler' }).datos.viviendas.ofertas).toEqual(alli.datos.viviendas.ofertas);
  });

  it('sin trabajo no hay hipoteca, y con poco dinero queda la habitación', () => {
    const alli = ver(listo(120_000)), cara = alli.datos.viviendas.ofertas.at(-1)!;
    expect(motivoMorada(alli, { como: 'comprar', ofertaId: cara.id, entrada: 0.2, plazo: 25 })).toBeTruthy();
    const pobre = listo(3500), justo = ver(pobre);
    expect(motivoMorada(justo, { como: 'alquiler' })).toBeTruthy();
    expect(moradaDeEntrada(justo)).not.toEqual({ como: 'alquiler' });
    expect(motivoMorada(justo, { como: 'compartido' })).toBeNull();
    expect(() => emigrar(pobre, 'barcelona', 'libre', false, { como: 'alquiler' })).toThrow();
    expect(verLlegada(listo(5), 'barcelona', 'libre', false)).toBeNull();
  });

  it('a tu casa vacía se vuelve sin pagar entrada', () => {
    const m = listo(400_000), alli = ver(m), una = emigrar(m, 'barcelona', 'libre', false, { como: 'comprar', ofertaId: alli.datos.viviendas.ofertas[0]!.id, entrada: 1, plazo: 25 });
    const fuera = emigrar(con(una, (x) => { x.datos.energia.veces = {}; x.datos.sucesos.pendiente = null; x.datos.dinero.efectivo = 100_000; }), 'madrid', 'libre', false, { como: 'compartido' });
    const id = fuera.datos.viviendas.tuyas[0]!.id;
    expect(fuera.datos.viviendas.tuyas[0]!.uso).toBe('vacia');
    const otra = con(fuera, (x) => { x.datos.energia.veces = {}; x.datos.sucesos.pendiente = null; x.datos.dinero.efectivo = 100_000; });
    expect(moradaDeEntrada(ver(otra))).toEqual({ como: 'propia', id });
    const vuelta = emigrar(otra, 'barcelona', 'libre', false, { como: 'propia', id });
    expect(hogar(vuelta)?.id).toBe(id); expect(vuelta.datos.dinero.efectivo).toBe(100_000 - viaje(otra));
  });

  it('si te trasladan eliges al llegar, sin pagar la entrada, y una sola vez', () => {
    const m = crearMotor(SISTEMAS).enviar(listo(20_000), 'residencia.fichar', { ciudadId: 'barcelona', pareja: 'siPuede', oferta: { oficio: 'camarero', puesto: 0, empresa: 'Hotel Prueba', sueldo: 90_000 } });
    expect(eligiendoCasa(m)).toBe(true);
    const oferta = m.datos.viviendas.ofertas.find((o) => !motivoMorada(m, { como: 'casa', ofertaId: o.id }))!, x = elegirCasa(m, { como: 'casa', ofertaId: oferta.id });
    expect(x.datos.dinero.efectivo).toBe(20_000); expect(pisoAlquilado(x)?.id).toBe(oferta.id); expect(eligiendoCasa(x)).toBe(false);
    const igual = elegirCasa(m, null);
    expect(eligiendoCasa(igual)).toBe(false); expect(igual.datos.dinero).toEqual(m.datos.dinero);
  });
});
