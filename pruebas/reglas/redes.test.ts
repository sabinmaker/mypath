import fs from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { FICHAS_RED, REDES, TEMAS, type Red } from '../../src/datos/redes';
import { aTexto, deTexto } from '../../src/guardado/formato';
import { protagonista } from '../../src/motor/consultas';
import type { Mundo } from '../../src/motor/tipos';
import { abandonarCuenta, abrirCuenta, colaborar, decidir, editarCuenta, empezarPorTuCuenta, envejecer, motor, nuevaVida, pedirVerificacion, promocionar, publicar, volverCuenta } from '../../src/sistemas';
import { motivoNoEmpezar, tuProfesion } from '../../src/sistemas/autonomo';
import { profesionPorId } from '../../src/datos/autonomo';
import { famaPorAudiencia, FAMOSO, popularidadDe } from '../../src/sistemas/popularidad';
import { cobra, cuentaDe, faltaVerificar, motivoNoAbrir, motivoNoPublicar, motivoNoVerificar, ofertasDe, porFama, tiron } from '../../src/sistemas/redes';
import { momentosDe } from '../../src/interfaz/momentos';
import { crearPodcast, grabarEpisodio } from '../../src/sistemas';
import { resolver } from '../ayudas';

const CARA = { que: 'retrato', color: 0 } as const;
const hasta = (m: Mundo, edad: number) => { while (m.anio - protagonista(m).nacimiento.anio < edad) m = envejecer(resolver(m)); return resolver(m); };
/** Un cambio preparado a mano, sin tocar la partida original. */
const con = (m: Mundo, f: (m: Mundo) => void) => { const n = structuredClone(m); f(n); return n; };
const abrir = (m: Mundo, red: Red) => abrirCuenta(m, red, 'ana.prueba', 'Ana', CARA);
const formato = (red: Red) => FICHAS_RED[red].formatos.at(-1)!.id;
const llena = (m: Mundo, red: Red, seguidores: number) => con(m, (n) => { const c = cuentaDe(n, red)!; c.monetiza = true; c.seguidores = seguidores; c.anio.empezo = seguidores; c.total = { publicaciones: 40, vistas: 5_000_000, ingresos: 0 }; c.desde = n.anio - 5; n.datos.energia.valor = 100; });

describe('redes sociales', () => {
  let adulta: Mundo;
  beforeAll(() => { let s = 5; do adulta = hasta(nuevaVida(s++, 2026), 20); while (protagonista(adulta).fallecimiento); }, 60_000);

  it('se abre una cuenta en cada red, con sus datos propios, y se pueden cambiar', () => {
    let m = adulta;
    for (const red of REDES) {
      expect(fs.readFileSync(`public/redes/${red}.svg`, 'utf8')).toContain('<svg');
      m = abrir(m, red);
      expect(motivoNoAbrir(m, red)).toBe('Ya tienes cuenta');
    }
    m = editarCuenta(m, 'x', { usuario: 'otra_ana', nombre: 'Ana <b>{hola}', foto: { que: 'gato', color: 2 } });
    expect(cuentaDe(m, 'x')).toMatchObject({ usuario: 'otra_ana', nombre: 'Ana bhola', foto: { que: 'gato', color: 2 } });
    expect(cuentaDe(m, 'tiktok')!.usuario).toBe('ana.prueba');
    expect(() => editarCuenta(m, 'x', { usuario: 'Con espacios' })).toThrow();
    for (const red of REDES) for (const f of FICHAS_RED[red].formatos) m = resolver(publicar(m, red, f.id, FICHAS_RED[red].temas[0]!, 'Título {persona}'));
    for (const red of REDES) {
      const c = cuentaDe(m, red)!, p = c.publicaciones;
      expect(c.anio.publicaciones).toBe(FICHAS_RED[red].formatos.length);
      expect(c.total.vistas).toBe(p.reduce((n, x) => n + x.vistas, 0));
      expect(c.total.ingresos).toBe(0);
      expect(p[0]!.titulo).toBe('Título persona');
    }
    expect(deTexto(aTexto(m)).mundo).toEqual(m);
    m = abandonarCuenta(m, 'x');
    expect(motivoNoPublicar(m, 'x', 'mensaje')).toContain('abandonado');
    expect(motivoNoPublicar(volverCuenta(m, 'x'), 'x', 'mensaje')).toBeNull();
  });

  it('cada publicación sale distinta, los seguidores cuadran y sin requisitos no se cobra', () => {
    let m = abrir(adulta, 'youtube');
    const vistas = new Set<number>();
    for (let i = 0; i < 8; i++) {
      const antes = cuentaDe(m, 'youtube')!.seguidores, dinero = m.datos.dinero.efectivo;
      m = motor.enviar(con(m, (n) => { n.datos.energia.valor = 100; n.datos.sucesos.enActividades = 99; }), 'redes.publicar', { red: 'youtube', formato: 'video', tema: 'humor' });
      const c = cuentaDe(m, 'youtube')!, p = c.publicaciones[0]!;
      vistas.add(p.vistas);
      expect(c.seguidores).toBe(antes + p.llegan - p.sevan);
      if (!p.ingresos) expect(m.datos.dinero.efectivo).toBe(dinero);
    }
    expect(vistas.size).toBeGreaterThan(6);
    expect(motivoNoPublicar(m, 'youtube', 'video')).toContain('8 veces');
  });

  it('con requisitos se cobra en el acto, y a fin de año no vuelve a pagarse', () => {
    for (const red of REDES.filter((r) => FICHAS_RED[r].cobra)) {
      const m = llena(abrir(adulta, red), red, red === 'x' ? 6_000_000 : 60_000), dinero = m.datos.dinero.efectivo;
      expect(cobra(m, cuentaDe(m, red)!)).toBe(true);
      const n = motor.enviar(con(m, (x) => { x.datos.sucesos.enActividades = 99; }), 'redes.publicar', { red, formato: formato(red), tema: FICHAS_RED[red].temas[0]! }), p = cuentaDe(n, red)!.publicaciones[0]!;
      expect(p.ingresos).toBeGreaterThan(0);
      expect(n.datos.dinero.efectivo).toBe(dinero + p.ingresos);
      expect(n.datos.dinero.movimientos.find((x) => x.concepto === 'Redes sociales')!.importe).toBe(p.ingresos);
      if (red !== 'youtube') continue;
      const s = envejecer(resolver(n)), c = cuentaDe(s, red)!;
      expect(c.historial.at(-1)).toMatchObject({ anio: n.anio, publicaciones: 1, ingresos: p.ingresos, vistas: p.vistas });
      expect(c.anio.ingresos).toBe(0);
      expect(s.datos.dinero.cuentas!.lineas.filter((l) => l.concepto === 'Redes sociales').reduce((x, l) => x + l.importe, 0)).toBe(p.ingresos);
    }
  });

  it('TikTok e Instagram no pagan por publicar: ahí solo se gana con promociones', () => {
    for (const red of ['tiktok', 'instagram'] as const) {
      const m = con(llena(abrir(adulta, red), red, 900_000), (x) => { x.datos.sucesos.enActividades = 99; x.datos.reputacion.valor = 60; }), dinero = m.datos.dinero.efectivo;
      expect(cobra(m, cuentaDe(m, red)!)).toBe(false);
      for (const f of FICHAS_RED[red].formatos) expect(cuentaDe(motor.enviar(m, 'redes.publicar', { red, formato: f.id, tema: 'humor' }), red)!.publicaciones[0]!.ingresos).toBe(0);
      const [o, ...resto] = ofertasDe(m, cuentaDe(m, red)!), n = promocionar(m, red, o!.id), c = cuentaDe(n, red)!;
      expect(resto.length).toBe(2);
      expect(n.datos.dinero.efectivo).toBe(dinero + o!.pago);
      expect(c.publicaciones[0]).toMatchObject({ marca: o!.marca, promo: o!.pago, ingresos: o!.pago });
      expect(() => promocionar(resolver(n), red, o!.id)).toThrow('Ya la has hecho');
      expect(cuentaDe(envejecer(resolver(n)), red)!.anio.promos).toBeUndefined();
      expect(motivoNoEmpezar(con(m, (x) => { x.datos.trabajo.empleo = null; x.datos.dinero.efectivo = 20_000; }), profesionPorId('creador'))).toBeNull();
      // Los seguidores comprados no engañan a las marcas.
      expect(ofertasDe(con(m, (x) => { cuentaDe(x, red)!.falsos = 899_500; }), cuentaDe(con(m, (x) => { cuentaDe(x, red)!.falsos = 899_500; }), red)!)).toHaveLength(0);
    }
  });

  it('cada publicación, promoción, colaboración o episodio sale en su cuadro', () => {
    for (const red of REDES) for (const f of FICHAS_RED[red].formatos) {
      let m = con(llena(abrir(adulta, red), red, 60_000), (x) => { x.datos.sucesos.enActividades = 99; });
      for (let i = 0; i < 3; i++) {
        const n = motor.enviar(m, 'redes.publicar', { red, formato: f.id, tema: FICHAS_RED[red].temas[i]! }), x = momentosDe(m, n)[0]!;
        expect(x.tema).toBe('Redes y fama'); expect(x.frase).toContain(FICHAS_RED[red].nombre); expect(x.datos.length).toBeGreaterThan(1);
        expect(JSON.stringify(x)).not.toMatch(/undefined|NaN|\{persona/);
        m = resolver(n);
      }
      if (f !== FICHAS_RED[red].formatos.at(-1)) continue;
      const o = ofertasDe(m, cuentaDe(m, red)!)[0]!;
      expect(momentosDe(m, promocionar(m, red, o.id))[0]!.titulo).toBe('Promoción publicada');
      expect(momentosDe(m, abandonarCuenta(m, red))[0]).toMatchObject({ corriente: true });
    }
    const p = con(crearPodcast(con(adulta, (x) => { x.datos.dinero.efectivo = 20_000; }), 'Charlas de prueba', 'humor'), (x) => { x.datos.sucesos.pendiente = null; });
    expect(momentosDe(p, grabarEpisodio(p, 'solo', 'amable'))[0]!.titulo).toBe('Nuevo episodio');
  });

  it('la fama trae seguidores aunque no publiques, y sin ella la cuenta parada va a menos', () => {
    const base = con(llena(abrir(adulta, 'instagram'), 'instagram', 5_000), (n) => { cuentaDe(n, 'instagram')!.ultima = n.anio - 5; });
    const pasa = (fama: number) => { const m = con(base, (n) => { if (fama) n.datos.popularidad.de[n.protagonistaId] = fama; }); return cuentaDe(envejecer(resolver(m)), 'instagram')!.seguidores; };
    expect(pasa(0)).toBeLessThan(5_000);
    expect(pasa(100)).toBeGreaterThan(500_000);
    expect(pasa(100)).toBeGreaterThan(pasa(60) * 5);
    expect(pasa(60)).toBeGreaterThan(20_000);
  });

  it('la forma de ser cambia lo deprisa que se crece', () => {
    const tipo = (rasgos: string[], carisma: number) => con(abrir(adulta, 'tiktok'), (n) => { const c = n.datos.caracter[n.protagonistaId]!; c.rasgos = rasgos; c.atributos.carisma = carisma; c.atributos.humor = carisma; n.datos.sucesos.enActividades = 99; n.datos.popularidad.de[n.protagonistaId] = 80; });
    const abierta = tipo(['extrovertido', 'alegre', 'creativo'], 80), cerrada = tipo(['timido', 'perezoso', 'pesimista'], 25);
    expect(tiron(abierta, 'tiktok')).toBeGreaterThan(tiron(cerrada, 'tiktok') * 3);
    expect(porFama(abierta, cuentaDe(abierta, 'tiktok')!)).toBeGreaterThan(porFama(cerrada, cuentaDe(cerrada, 'tiktok')!) * 1.5);
    const llegan = (m: Mundo) => { let s = 0; for (let i = 0; i < 30; i++) s += cuentaDe(motor.enviar(con(m, (n) => { n.azar += i * 577; }), 'redes.publicar', { red: 'tiktok', formato: 'corto', tema: 'humor' }), 'tiktok')!.publicaciones[0]!.llegan; return s; };
    expect(llegan(abierta)).toBeGreaterThan(llegan(cerrada) * 2);
  });

  it('tener seguidores no es tener fama, y la fama se pierde', () => {
    expect(famaPorAudiencia(5_000)).toBe(0);
    expect(famaPorAudiencia(100_000)).toBe(0);
    expect(famaPorAudiencia(1_000_000)).toBeLessThan(40);
    expect(famaPorAudiencia(30_000_000)).toBeGreaterThan(FAMOSO);
    let m = con(adulta, (n) => { n.datos.popularidad.de[n.protagonistaId] = 50; });
    m = envejecer(resolver(m));
    expect(popularidadDe(m)).toBeLessThan(50);
    expect(popularidadDe(m)).toBeGreaterThan(38);
    // También la gana quien no es el protagonista.
    const id = Object.keys(m.datos.vinculos.con).find((x) => !m.personas[x]!.fallecimiento && m.anio - m.personas[x]!.nacimiento.anio < 60)!;
    m = con(resolver(m), (n) => { n.datos.redes.creadores[id] = { red: 'tiktok', usuario: 'x', tema: 'humor', seguidores: 20_000_000, antes: 1, desde: n.anio - 4, gancho: 0 }; });
    m = envejecer(resolver(m));
    expect(popularidadDe(m, id)).toBeGreaterThan(15);
  });

  it('la verificación no llega solo con seguidores, y cambiar de nombre la quita', () => {
    const m = llena(abrir(adulta, 'instagram'), 'instagram', 3_000_000);
    expect(faltaVerificar(m, cuentaDe(m, 'instagram')!)).toEqual(['Que te conozca más gente']);
    const lista = con(m, (n) => { n.datos.popularidad.de[n.protagonistaId] = 65; n.datos.reputacion.valor = 60; });
    expect(motivoNoVerificar(lista, 'instagram')).toBeNull();
    let si = 0;
    for (let i = 0; i < 40; i++) if (cuentaDe(pedirVerificacion(con(lista, (n) => { n.azar += i * 977; }), 'instagram'), 'instagram')!.verificada) si++;
    expect(si).toBeGreaterThan(10);
    expect(si).toBeLessThan(39);
    const v = con(lista, (n) => { cuentaDe(n, 'instagram')!.verificada = n.anio; });
    expect(cuentaDe(editarCuenta(v, 'instagram', { usuario: 'otra.ana' }), 'instagram')!.verificada).toBeNull();
  });

  it('colaborar tiene consecuencias y presenta a gente', () => {
    const base = llena(abrir(adulta, 'tiktok'), 'tiktok', 50_000);
    let si = 0, no = 0;
    for (let i = 0; i < 30; i++) {
      const m = con(base, (n) => { n.azar += i * 131; n.datos.redes.disponibles = [{ red: 'tiktok', tema: 'humor', usuario: 'risafloja', seguidores: 200_000 }]; }), n = colaborar(m, 'tiktok', 0, 'humor'), c = cuentaDe(n, 'tiktok')!;
      if (c.publicaciones[0]?.con) {
        si++;
        const [id, x] = Object.entries(n.datos.redes.creadores).find(([, y]) => y.usuario === 'risafloja')!;
        expect(n.datos.vinculos.con[id]!.cercania).toBeGreaterThan(20);
        expect(x.seguidores).toBeGreaterThan(200_000);
        expect(n.datos.redes.disponibles).toHaveLength(0);
      } else no++;
    }
    expect(si).toBeGreaterThan(5);
    expect(no).toBeGreaterThan(2);
  });

  it('los acontecimientos mueven la audiencia y las campañas se cobran', () => {
    const m = con(llena(abrir(adulta, 'youtube'), 'youtube', 300_000), (n) => { n.datos.sucesos.pendiente = { sucesoId: 'redes-campana', texto: 'x', opciones: [{ id: 'a', texto: 'Firmar' }] }; }), dinero = m.datos.dinero.efectivo;
    const n = decidir(m, 'a');
    expect(n.datos.dinero.efectivo).toBeGreaterThan(dinero + 1000);
    expect(popularidadDe(n)).toBeGreaterThan(0);
    expect(cuentaDe(n, 'youtube')!.total.ingresos).toBe(n.datos.dinero.efectivo - dinero);
  });

  it('vivir de las redes exige una cuenta que gane dinero y no se cobra dos veces', () => {
    const p = profesionPorId('creador');
    expect(motivoNoEmpezar(adulta, p)).toContain('cuenta en redes');
    let m = con(llena(abrir(adulta, 'youtube'), 'youtube', 80_000), (n) => { n.datos.dinero.efectivo = 20_000; n.datos.trabajo.empleo = null; });
    expect(motivoNoEmpezar(m, p)).toBeNull();
    m = empezarPorTuCuenta(m, 'creador', 'completa');
    m = resolver(publicar(con(m, (n) => { n.datos.energia.valor = 100; }), 'youtube', 'video', 'humor'));
    const gana = cuentaDe(m, 'youtube')!.anio.ingresos;
    m = envejecer(resolver(m));
    expect(tuProfesion(m)!.historial.at(-1)!.neto).toBe(gana);
    expect(m.datos.dinero.cuentas!.lineas.some((l) => l.concepto === 'Trabajo por tu cuenta')).toBe(false);
  });

  it('una partida anterior con la profesión de creador conserva a su público', () => {
    const caja = JSON.parse(fs.readFileSync('pruebas/partidas/v20.json', 'utf8')), dentro = JSON.parse(caja.contenido);
    const viejo = dentro.mundo;
    delete viejo.datos.redes; delete viejo.datos.popularidad;
    viejo.datos.autonomo.actual = { id: 'creador', desde: viejo.anio - 4, dedicacion: 'ratos', tarifa: 'normal', clientes: 60, encargos: 0, historial: [] };
    return import('../../src/guardado/de20a21').then(({ de20a21 }) => {
      const m = de20a21(viejo) as Mundo, c = m.datos.redes.cuentas[0]!;
      if (protagonista(m).fallecimiento) return expect(c).toBeUndefined();
      expect(c.seguidores).toBeGreaterThan(20_000);
      expect(tuProfesion(m)!.id).toBe('creador');
    });
  });

  it('al pasar el año los seguidores suben o bajan según cómo vaya la cuenta, en proporción', () => {
    const pasa = (seguidores: number, f: (c: NonNullable<ReturnType<typeof cuentaDe>>, m: Mundo) => void = () => {}) => {
      const m = con(llena(abrir(adulta, 'youtube'), 'youtube', seguidores), (n) => { const c = cuentaDe(n, 'youtube')!; c.ultima = n.anio; c.gancho = 1; f(c, n); });
      return cuentaDe(envejecer(resolver(m)), 'youtube')!.seguidores - seguidores;
    };
    const nueva = pasa(21); expect(nueva).toBeGreaterThanOrEqual(1); expect(nueva).toBeLessThanOrEqual(8);
    const auge = pasa(400_000, (c, n) => { c.anio.publicaciones = 8; c.anio.empezo = 250_000; Object.assign(n.datos.caracter[n.protagonistaId]!.atributos, { creatividad: 85, carisma: 85, inteligencia: 75 }); });
    expect(auge).toBeGreaterThan(10_000); expect(auge).toBeLessThanOrEqual(140_000);
    expect(pasa(400_000, (c) => { c.ultima -= 3; })).toBeLessThan(-20_000);
    expect(pasa(400_000, (c) => { c.cerrada = true; })).toBeLessThan(-30_000);
  });

  it('cada tema tiene títulos limpios y está en alguna red', () => {
    for (const [id, t] of Object.entries(TEMAS)) { expect(t.titulos).toHaveLength(4); expect(REDES.some((r) => FICHAS_RED[r].temas.includes(id as never))).toBe(true); }
  });
});
