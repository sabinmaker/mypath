import { describe, expect, it } from 'vitest';
import { ORIGENES, type IdOrigen } from '../../src/datos/cuna';
import { ciudadPorId, idCiudadPropia, motivoNoCiudad, PAISES, paisPorId } from '../../src/datos/paises';
import { aTexto, deTexto } from '../../src/guardado/formato';
import { edadDe, persona, protagonista } from '../../src/motor/consultas';
import type { Mundo, OpcionesVida } from '../../src/motor/tipos';
import { buscarFuera, decidir, emigrar, envejecer, nuevaVida, pedirNacionalidad } from '../../src/sistemas';
import { objetoEn, vehiculoEn } from '../../src/sistemas/bienes';
import { holguraDe } from '../../src/sistemas/cuna';
import { enPrision } from '../../src/sistemas/ausencia';
import { conviviente, costeVivienda } from '../../src/sistemas/dinero';
import { aqui, costeVida, sueldoHabitual } from '../../src/sistemas/lugar';
import { motivoNoAficion } from '../../src/sistemas/ocio';
import { rentaFamiliar } from '../../src/sistemas/ocupaciones';
import { dominio, motivoNoBuscarFuera, planMudanza, viasPara } from '../../src/sistemas/residencia';
import { examenPais, viasNacionalidad } from '../../src/sistemas/nacionalidad';
import { enMoneda } from '../../src/sistemas/textos';
import { accionesCon } from '../../src/sistemas/vinculos';

const paso = (m: Mundo): Mundo => { while (m.datos.sucesos.pendiente) m = decidir(m, m.datos.sucesos.pendiente.opciones.find((o) => !o.no)!.id); return envejecer(m); };
/** Una vida que llega a esa edad. Si la semilla muere antes, prueba con la siguiente. */
function de(edad: number, opciones: OpcionesVida = {}, semilla = 1): Mundo {
  for (let s = semilla; ; s++) {
    let m = nuevaVida(s, 2026, opciones);
    while (edadDe(m, protagonista(m)) < edad && !protagonista(m).fallecimiento) m = paso(m);
    if (protagonista(m).fallecimiento) continue;
    while (m.datos.sucesos.pendiente) m = decidir(m, m.datos.sucesos.pendiente.opciones.find((o) => !o.no)!.id);
    return m;
  }
}
const con = (m: Mundo, cambio: (m: Mundo) => void): Mundo => { const copia = structuredClone(m); cambio(copia); return copia; };
const listo = (m: Mundo, dinero = 80_000) => con(m, (x) => { x.datos.dinero.efectivo = dinero; x.datos.energia.valor = 100; x.datos.enfermedades.baja = 0; });
const porAnios = (m: Mundo) => viasNacionalidad(m, 'jp').find((v) => v.via === 'anios')!;
const oferta = (m: Mundo, ciudadId: string) => con(m, (x) => { x.datos.residencia.oferta = { ciudadId, oficio: 'camarero', puesto: 0, empresa: 'Hotel Prueba', sueldo: 26_000, hasta: m.anio + 1 }; });

describe('nacer en cualquier lugar', () => {
  it('se puede nacer en todos los países, con su moneda, su familia y su idioma', () => {
    for (const p of PAISES) {
      const m = nuevaVida(5, 2026, { paisId: p.id }), yo = protagonista(m);
      expect(p.ciudades.some((c) => c.id === yo.ciudadId), p.id).toBe(true);
      expect(yo.progenitores.every((id) => persona(m, id).paisId === p.id), p.id).toBe(true);
      expect(enMoneda(m, 1500), p.id).toContain(p.simbolo);
      expect(m.datos.residencia, p.id).toMatchObject({ nacionalidades: [p.id], idiomas: { [p.idioma]: 100 }, historial: [{ ciudadId: yo.ciudadId }] });
      expect(yo.apellidos.length, p.id).toBeGreaterThan(1);
    }
  });

  it('una ciudad escrita a mano funciona como las demás y se guarda con la partida', () => {
    const c = { paisId: 'fr', nombre: '  villa   inventada<b> ', tamano: 'pueblo', entorno: 'montana', nivel: 'barata' } as const, id = idCiudadPropia(c);
    expect(motivoNoCiudad(c)).toBeNull();
    expect(motivoNoCiudad({ ...c, nombre: 'parís' })).toMatch('ya está');
    expect(motivoNoCiudad({ ...c, nombre: ' 9 ' })).toBeTruthy();
    expect(ciudadPorId(id)).toMatchObject({ nombre: 'Villa inventadab', paisId: 'fr', poblacion: 4, entorno: 'montana', propia: true });
    const m = nuevaVida(3, 2026, { ciudadId: id });
    expect(protagonista(m)).toMatchObject({ paisId: 'fr', ciudadId: id });
    expect(m.datos.residencia.propias).toEqual([id]);
    expect(deTexto(aTexto(m)).mundo).toEqual(m);
    expect(protagonista(paso(m)).ciudadId).toBe(id);
    expect(costeVida(id, 2026)).toBeLessThan(costeVida('fr-paris', 2026) * 0.75);
  });

  it('la situación de la familia es coherente y se nota de pequeño', () => {
    const vistos: Record<string, string[]> = {};
    for (const paisId of ['es', 'us', 'in', 'ng', 'no']) for (const origen of Object.keys(ORIGENES) as IdOrigen[]) for (let s = 1; s <= 4; s++) {
      const m = nuevaVida(s * 7, 2026, { paisId, origen }), padres = protagonista(m).progenitores, k = paisPorId(paisId).sueldos * 1000, entra = rentaFamiliar(m) / k;
      const nota = `${paisId} ${origen} ${s}: ${entra}`, empleos = padres.map((id) => m.datos.ocupaciones.de[id]!.empleo!.estado), riqueza = padres.map((id) => m.datos.riqueza[id]!);
      expect(m.datos.cuna.origen, nota).toBe(origen);
      if (origen === 'desempleo') expect(empleos.every((x) => x === 'paro'), nota).toBe(true);
      else { expect(entra, nota).toBeGreaterThanOrEqual(ORIGENES[origen].ingresos[0] * 0.9); expect(entra, nota).toBeLessThanOrEqual(ORIGENES[origen].ingresos[1] * 1.15 + 6); }
      if (origen === 'endeudada') expect(riqueza.some((r) => r.deudas! > 0), nota).toBe(true);
      if (origen === 'dificultades') expect(riqueza.every((r) => !r.casa && r.ahorros < 5000), nota).toBe(true);
      if (origen === 'acomodada') expect(riqueza.some((r) => r.casa), nota).toBe(true);
      (vistos[origen] ??= []).push(holguraDe(m));
      expect(m.datos.diario.some((e) => e.texto === ORIGENES[origen].texto), nota).toBe(true);
    }
    expect(vistos.acomodada!.every((h) => h === 'holgada' || h === 'normal')).toBe(true);
    expect(vistos.desempleo!.every((h) => h === 'apurada' || h === 'justa')).toBe(true);
    expect(new Set(Object.values(vistos).flat()).size).toBe(4);
    // Sin dinero en casa hay actividades que no se pueden hacer; con holgura, sí.
    const nino = (origen: IdOrigen, holgura: 'holgada' | 'apurada') => con(de(9, { origen }), (x) => { x.datos.cuna.holgura = holgura; x.datos.ocio.niveles = {}; x.datos.energia = { valor: 100, motivos: [], veces: {} }; });
    expect(motivoNoAficion(nino('dificultades', 'apurada'), 'musica')).toMatch('En casa');
    expect(motivoNoAficion(nino('acomodada', 'holgada'), 'musica')).toBeNull();
  });

  it('donde hay más paro y pobreza nace más gente en apuros', () => {
    const apuros = (paisId: string) => Array.from({ length: 150 }, (_, s) => nuevaVida(s + 1, 2026, { paisId }).datos.cuna.origen!).filter((o) => o === 'dificultades' || o === 'desempleo').length;
    expect(apuros('za')).toBeGreaterThan(apuros('ch') * 1.6);
  });
});

describe('cada lugar tiene sus precios', () => {
  it('los precios y los sueldos cambian con el país y con la ciudad', () => {
    const caro = nuevaVida(2, 2026, { ciudadId: 'ch-zurich' }), medio = nuevaVida(2, 2026, { ciudadId: 'madrid' }), barato = nuevaVida(2, 2026, { ciudadId: 'in-bombay' });
    for (const precio of [(m: Mundo) => aqui(m, 100), (m: Mundo) => costeVivienda(m, 'alquiler'), (m: Mundo) => vehiculoEn(m, 'urbano-electrico').precio, (m: Mundo) => objetoEn(m, 'reloj-acero').precio]) {
      expect(precio(caro)).toBeGreaterThan(precio(medio));
      expect(precio(medio)).toBeGreaterThan(precio(barato));
    }
    expect(sueldoHabitual('ch-zurich', 2026)).toBeGreaterThan(sueldoHabitual('madrid', 2026) * 1.5);
    expect(costeVida('madrid', 2026)).toBeGreaterThan(costeVida('valladolid', 2026) * 1.2);
    // La gente de cada sitio cobra lo de su sitio.
    const cobran = (paisId: string) => { const s = Array.from({ length: 25 }, (_, i) => nuevaVida(i + 1, 2026, { paisId, origen: 'media' })).map(rentaFamiliar); return s.reduce((a, b) => a + b, 0) / s.length; };
    expect(cobran('ch')).toBeGreaterThan(cobran('es') * 1.4);
    expect(cobran('es')).toBeGreaterThan(cobran('in') * 1.8);
  });
});

describe('cambiar de residencia', () => {
  // Alguien que no se haya mudado antes con su familia.
  const ana = [4, 5, 6, 7, 8, 9, 10, 11].map((s) => de(30, { ciudadId: 'madrid' }, s)).find((m) => m.datos.residencia.historial.length === 1 && !protagonista(m).fallecimiento)!;

  it('al cambiar de país el dinero es el mismo y solo cambia el símbolo', () => {
    const antes = oferta(listo(ana, 50_000), 'us-nueva-york'), plan = planMudanza(antes, 'us-nueva-york', 'trabajo', false);
    expect(plan.motivo).toBeNull();
    const m = emigrar(antes, 'us-nueva-york', 'trabajo', false), yo = protagonista(m);
    expect(m.datos.dinero.efectivo).toBe(50_000 - plan.coste);
    expect(m.datos.inversiones).toEqual(antes.datos.inversiones);
    expect([enMoneda(antes, 50_000), enMoneda(m, 50_000)].map((x) => x.replace(/\s/g, ' '))).toEqual(['50.000 €', '50.000 $']);
    expect(yo).toMatchObject({ paisId: 'us', ciudadId: 'us-nueva-york', origen: 'es' });
    expect(m.datos.trabajo.empleo).toMatchObject({ oficio: 'camarero', empresa: 'Hotel Prueba', sueldo: 26_000 });
    expect(m.datos.residencia).toMatchObject({ permiso: { via: 'trabajo' }, nacionalidades: ['es'], oferta: null, historial: [{ ciudadId: 'madrid' }, { ciudadId: 'us-nueva-york' }] });
    expect(m.datos.viviendas.ofertas.every((o) => o.ciudadId === 'us-nueva-york')).toBe(true);
    // Quien se queda está lejos: hay cosas que ya no se pueden hacer con ellos.
    const madre = yo.progenitores.find((id) => !persona(m, id).fallecimiento);
    if (madre) expect(accionesCon(m, madre).map((a) => a.id)).not.toContain('ayudar');
    expect(deTexto(aTexto(m)).mundo).toEqual(m);
    // Volver siempre es posible.
    const vuelta = emigrar(listo(con(m, (x) => { x.datos.energia.veces = {}; })), 'madrid', 'libre', false);
    expect(protagonista(vuelta)).not.toHaveProperty('origen');
    expect(vuelta.datos.residencia.permiso).toBeNull();
  });

  it('en la Unión Europea no hace falta permiso, y fuera se puede ir sin trabajo ni idioma', () => {
    const m = listo(ana, 9000);
    expect(viasPara(m, 'de-berlin')).toEqual([{ via: 'libre', motivo: null }]);
    expect(viasPara(m, 'barcelona')).toEqual([{ via: 'libre', motivo: null }]);
    const vias = viasPara(m, 'us-nueva-york');
    expect(vias.map((v) => v.via)).toEqual(['trabajo', 'estudios', 'familia', 'buscar']);
    expect(vias.filter((v) => !v.motivo).map((v) => v.via)).toEqual(['buscar']);
    const alli = emigrar(m, 'us-nueva-york', 'buscar', false);
    expect(protagonista(alli).paisId).toBe('us'); expect(alli.datos.trabajo.empleo).toBeNull(); expect(dominio(alli, 'inglés')).toBeLessThan(100);
    expect(planMudanza(con(m, (x) => { x.datos.residencia.idiomas = { español: 100 }; }), 'jp-tokio', 'buscar', false).motivo).toBeNull();
    expect(() => emigrar(m, 'us-nueva-york', 'trabajo', false)).toThrow('oferta');
    expect(() => emigrar(m, 'us-nueva-york', 'libre', false)).toThrow();
    expect(planMudanza(listo(de(12)), 'barcelona', 'libre', false).motivo).toMatch('18');
    expect(planMudanza(listo(ana, 10), 'barcelona', 'libre', false).motivo).toBeTruthy();
    expect(motivoNoBuscarFuera(listo(ana), 'jp-tokio') ?? '').not.toMatch('japonés');
  });

  it('buscar trabajo fuera da ofertas en la moneda de allí', () => {
    let m = listo(ana), encontradas = 0;
    for (let i = 0; i < 12; i++) {
      m = con(listo(paso(m)), (x) => { x.datos.residencia.idiomas['alemán'] = 70; });
      while (m.datos.sucesos.pendiente) m = decidir(m, m.datos.sucesos.pendiente.opciones.find((o) => !o.no)!.id);
      if (protagonista(m).fallecimiento || motivoNoBuscarFuera(m, 'de-berlin')) continue;
      m = buscarFuera(m, 'de-berlin');
      if (!m.datos.residencia.oferta) continue;
      encontradas++;
      expect(m.datos.residencia.oferta.sueldo).toBeGreaterThan(12_000);
      m = con(m, (x) => { x.datos.residencia.oferta = null; });
    }
    expect(encontradas).toBeGreaterThan(1);
  });

  it('la pareja decide si se va; si no, la relación termina', () => {
    let juntos: Mundo | null = null;
    for (let s = 2; !juntos && s < 60; s++) {
      let m = de(26, { ciudadId: 'madrid' }, s * 3);
      const yo = m.protagonistaId, otro = Object.values(m.personas).find((p) => p.id !== yo && !p.fallecimiento && p.ciudadId === 'madrid' && edadDe(m, p) >= 20 && edadDe(m, p) < 40 && !p.progenitores.length && !m.datos.parejas.some((x) => x.hasta === null && (x.a === p.id || x.b === p.id)) && m.datos.vinculos.con[p.id]);
      if (!otro || m.datos.parejas.some((x) => x.hasta === null && (x.a === yo || x.b === yo))) continue;
      m = con(m, (x) => { x.datos.parejas.push({ a: yo, b: otro.id, tipo: 'convivencia', desde: x.anio - 2, hasta: null } as never); x.datos.vinculos.con[otro.id]!.cercania = 95; });
      if (conviviente(m) && !enPrision(m)) juntos = listo(m);
    }
    const id = conviviente(juntos!)!;
    expect(planMudanza(juntos!, 'fr-paris', 'libre', true)).toMatchObject({ pareja: { id, acepta: true }, acompanan: [id] });
    const dos = emigrar(juntos!, 'fr-paris', 'libre', true);
    expect(persona(dos, id)).toMatchObject({ ciudadId: 'fr-paris', paisId: 'fr', origen: 'es' });
    expect(conviviente(dos)).toBe(id);
    const sola = emigrar(juntos!, 'fr-paris', 'libre', false);
    expect(conviviente(sola)).toBeNull();
    expect(persona(sola, id).ciudadId).toBe('madrid');
    const fria = con(juntos!, (x) => { x.datos.vinculos.con[id]!.cercania = 25; });
    expect(planMudanza(fria, 'fr-paris', 'libre', true)).toMatchObject({ pareja: { acepta: false }, motivo: expect.stringContaining('no quiere irse') });
  });

  it('con los años se aprende el idioma, se consigue la nacionalidad y sin trabajo no te echan', () => {
    const m = emigrar(oferta(listo(ana), 'jp-tokio'), 'jp-tokio', 'trabajo', false);
    expect(dominio(m, 'japonés')).toBeLessThan(5);
    let largo = m;
    for (let i = 0; i < 6; i++) largo = paso(con(listo(largo), (x) => { x.datos.residencia.irregular = 0; }));
    expect(dominio(largo, 'japonés')).toBeGreaterThan(35);
    expect(porAnios(m).motivo).toBeTruthy();
    const apta = con(listo(largo), (x) => { x.datos.residencia.desde = x.anio - 12; x.datos.residencia.idiomas['japonés'] = 80; x.datos.sucesos.pendiente = null; });
    const bien = examenPais(apta, 'jp').map((p) => p.buena), pedida = pedirNacionalidad(apta, 'jp', 'anios', bien);
    expect(pedida.datos.residencia.tramite?.paisId).toBe('jp');
    let espera = con(pedida, (x) => { x.datos.residencia.tramite!.responden = x.anio + 1; });
    espera = paso(espera);
    // El mismo año puede llegar otra decisión antes.
    while (espera.datos.sucesos.pendiente && espera.datos.sucesos.pendiente.sucesoId !== 'renuncia') espera = decidir(espera, espera.datos.sucesos.pendiente.opciones.find((o) => !o.no)!.id);
    expect(espera.datos.sucesos.pendiente?.sucesoId).toBe('renuncia');
    expect(decidir(espera, 'renunciar').datos.residencia).toMatchObject({ nacionalidades: ['jp'], permiso: null });
    // Con dos fallos se suspende, y hasta el año siguiente no se repite.
    const mal = pedirNacionalidad(apta, 'jp', 'anios', bien.map((b) => (b + 1) % 3));
    expect(mal.datos.residencia.tramite).toBeUndefined();
    expect(porAnios(mal).motivo).toContain('suspendido');
    // Sin trabajo ni paro se sigue allí, y el dinero va bajando.
    let sin = con(m, (x) => { x.datos.trabajo.empleo = null; x.datos.trabajo.paro = null; });
    const habia = sin.datos.dinero.efectivo;
    for (let i = 0; i < 4 && protagonista(sin).paisId === 'jp'; i++) sin = paso(con(sin, (x) => { x.datos.trabajo.empleo = null; x.datos.trabajo.paro = null; }));
    expect(protagonista(sin)).toMatchObject({ paisId: 'jp' });
    expect(sin.datos.residencia.permiso?.via).toBe('buscar');
    expect(sin.datos.dinero.efectivo).toBeLessThan(habia);
  });
});

it('la época se guarda con la partida', () => {
  const m = nuevaVida(1, 2026);
  expect(m.datos.epoca).toBe('contemporanea');
  expect(deTexto(aTexto(m)).mundo.datos.epoca).toBe('contemporanea');
});
