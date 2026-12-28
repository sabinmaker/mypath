import { ESTILOS, RASGOS_CARA } from '../../src/datos/aspecto';
import { ATRIBUTOS, HABILIDADES } from '../../src/datos/caracter';
import { oficioPorId } from '../../src/datos/oficios';
import { tituloPorId } from '../../src/datos/titulos';
import { tusTitulos } from '../../src/sistemas/estudios';
import { cumpleRequisitos } from '../../src/sistemas/ocupaciones';
import { PEINADOS } from '../../src/datos/peinados';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { borrar, cargar, guardar, mirarEspacio, type Almacen } from '../../src/guardado/almacen';
import { raicesDe } from '../../src/sistemas/aspecto';
import { aTexto, CONVERSIONES, deTexto, VERSION_ACTUAL } from '../../src/guardado/formato';
import { decidir, envejecer, nuevaVida } from '../../src/sistemas';
import { resolver, vivir } from '../ayudas';

const { crearArchivos } = createRequire(import.meta.url)('../../plataformas/pc/archivos.cjs') as {
  crearArchivos(carpeta: string): Almacen;
};

let carpeta: string;
let almacen: Almacen;
beforeEach(() => {
  carpeta = fs.mkdtempSync(path.join(os.tmpdir(), 'mi-vida-'));
  almacen = crearArchivos(path.join(carpeta, 'partidas'));
});
afterEach(() => fs.rmSync(carpeta, { recursive: true, force: true }));
const archivo = (nombre: string) => path.join(carpeta, 'partidas', nombre);

describe('guardado en archivos', () => {
  it('recupera exactamente la partida, y la vida sigue igual que si no se hubiera guardado', async () => {
    const vida = vivir(12);
    await guardar(almacen, 1, vida);
    expect(await cargar(almacen, 1)).toEqual(vida);

    const joven = envejecer(nuevaVida(9, 2026));
    await guardar(almacen, 1, joven);
    const cargada = await cargar(almacen, 1);
    const seguir = (m: typeof joven) => {
      const p = m.datos.sucesos.pendiente;
      return envejecer(p ? decidir(m, p.opciones.find((o) => !o.no)!.id) : m);
    };
    expect(seguir(cargada)).toEqual(seguir(joven));
  });

  it('borrar deja vacío ese espacio, copia incluida, y no toca el otro', async () => {
    await guardar(almacen, 1, nuevaVida(1, 2026));
    await guardar(almacen, 1, nuevaVida(3, 2026));
    await guardar(almacen, 2, nuevaVida(2, 2026));
    await borrar(almacen, 1);
    expect(await mirarEspacio(almacen, 1)).toEqual({ tipo: 'vacio' });
    expect(await almacen.leerCopia(1)).toBeNull();
    expect((await cargar(almacen, 2)).semilla).toBe(2);
    await borrar(almacen, 1);
  });

  it('los dos espacios son independientes', async () => {
    await guardar(almacen, 1, nuevaVida(1, 2026));
    expect(await mirarEspacio(almacen, 2)).toEqual({ tipo: 'vacio' });
    await guardar(almacen, 2, nuevaVida(2, 2026));
    expect((await cargar(almacen, 1)).semilla).toBe(1);
    expect((await cargar(almacen, 2)).semilla).toBe(2);
  });

  it('una partida dañada avisa, ofrece la anterior y no afecta al otro espacio', async () => {
    await guardar(almacen, 1, nuevaVida(1, 2026));
    await guardar(almacen, 1, envejecer(nuevaVida(1, 2026)));
    await guardar(almacen, 2, nuevaVida(2, 2026));
    const texto = fs.readFileSync(archivo('partida-1.json'), 'utf8');
    for (const roto of [texto.slice(0, 300), '', texto.replace('2027', '2028')]) {
      fs.writeFileSync(archivo('partida-1.json'), roto);
      const estado = await mirarEspacio(almacen, 1);
      expect(estado).toMatchObject({ tipo: 'error', copia: { edad: 0 } });
      await expect(cargar(almacen, 1)).rejects.toThrow('dañada');
    }
    expect((await cargar(almacen, 1, true)).anio).toBe(2026);
    expect((await cargar(almacen, 2)).semilla).toBe(2);
  });

  it('un corte a mitad del guardado conserva la partida anterior', async () => {
    await guardar(almacen, 1, nuevaVida(1, 2026));
    fs.writeFileSync(archivo('partida-1.json.nuevo'), '{"a medio escribir');
    expect((await cargar(almacen, 1)).semilla).toBe(1);
    await guardar(almacen, 1, nuevaVida(3, 2026));
    expect((await cargar(almacen, 1)).semilla).toBe(3);
  });

  it('solo acepta los espacios 1 y 2', async () => {
    await expect(almacen.leer('../otro' as never)).rejects.toThrow();
  });
});

describe('versiones', () => {
  it('existe una partida de referencia por versión', () => {
    for (let v = 1; v <= VERSION_ACTUAL; v++) expect(fs.existsSync(`pruebas/partidas/v${v}.json`)).toBe(true);
  });

  it('no abre partidas de una versión futura', () => {
    const datos = JSON.parse(aTexto(nuevaVida(1, 2026)));
    expect(() => deTexto(JSON.stringify({ ...datos, version: VERSION_ACTUAL + 1 }))).toThrow('más nueva');
  });

  it('hay conversión desde todas las versiones anteriores', () => {
    for (let v = 1; v < VERSION_ACTUAL; v++) expect(CONVERSIONES[v]).toBeTypeOf('function');
  });

  it('al traer una partida antigua se conserva cómo era cada persona', () => {
    const texto = fs.readFileSync('pruebas/partidas/v2.json', 'utf8');
    const antes = JSON.parse(JSON.parse(texto).contenido).mundo.datos.aspecto;
    const ahora = deTexto(texto).mundo.datos.aspecto;
    expect(Object.keys(ahora).sort()).toEqual(Object.keys(antes).sort());
    const ojos = ['marron', 'avellana', 'azul', 'verde'];
    for (const [id, a] of Object.entries(ahora)) {
      expect(a.ojos).toBe(ojos[antes[id].ojos]);
      expect(a.rasgos).toHaveLength(RASGOS_CARA.length);
      expect(PEINADOS[a.peinado]).toBeDefined();
    }
  });

  it('al traer una partida de la fase 3 todos reciben un oficio que existe', () => {
    for (const v of [1, 2, 3]) {
      const m = deTexto(fs.readFileSync(`pruebas/partidas/v${v}.json`, 'utf8')).mundo;
      for (const { plan, empleo } of Object.values(m.datos.ocupaciones.de)) {
        plan.titulos.forEach(tituloPorId);
        if (empleo) expect(oficioPorId(empleo.oficio!).puestos[empleo.puesto]).toBeDefined();
      }
      const { empleo } = m.datos.trabajo;
      if (empleo) expect(cumpleRequisitos(oficioPorId(empleo.oficio), tusTitulos(m).nivel, tusTitulos(m).titulos)).toBe(true);
    }
  });

  it('una partida anterior a los talentos ocultos conserva lo aprendido y gana lo nuevo', () => {
    const texto = fs.readFileSync('pruebas/partidas/v10.json', 'utf8'), antes = JSON.parse(JSON.parse(texto).contenido).mundo, m = deTexto(texto).mundo;
    expect(deTexto(texto).mundo).toEqual(m);
    for (const [id, c] of Object.entries(m.datos.caracter)) {
      const era = antes.datos.caracter[id];
      expect(c.rasgos).toEqual(era.rasgos);
      expect(c.atributos.inteligencia).toBe(era.atributos.inteligencia);
      expect(c).not.toHaveProperty('talentos'); expect(c.talento).not.toBeUndefined();
      for (const a of ATRIBUTOS) { expect(c.atributos[a]).toBeGreaterThan(0); expect(c.potencial[a]).toBeGreaterThan(0); }
      for (const h of HABILIDADES) { expect(c.habilidades[h] ?? 0).toBeGreaterThanOrEqual(era.habilidades[h] ?? 0); }
      const p = m.personas[id]!, x = m.datos.aspecto[id]!;
      if (!p.fallecimiento) expect(m.datos.estres[id]).toBeGreaterThan(0);
      expect(ESTILOS[x.estilo]).toBeDefined();
      expect(x.gracia).toBeGreaterThan(0);
    }
    expect(m.datos.ocio.niveles).not.toHaveProperty('teatro');
    // Y se puede seguir viviendo.
    expect(envejecer(resolver(m)).anio).toBe(m.anio + 1);
  });

  it('una partida anterior a la diversidad conserva las caras y gana altura, raíces y genes', () => {
    const texto = fs.readFileSync('pruebas/partidas/v9.json', 'utf8'), antes = JSON.parse(JSON.parse(texto).contenido).mundo.datos.aspecto, m = deTexto(texto).mundo;
    for (const [id, a] of Object.entries(m.datos.aspecto)) {
      expect(a).toMatchObject(antes[id]);
      expect(a.altura).toBeGreaterThan(135);
      expect(a.altura).toBeLessThan(215);
      expect(Object.values(a.raices).reduce((n, x) => n + x, 0)).toBe(100);
      expect(raicesDe(a).length).toBeGreaterThan(0);
      expect(a.genes.ojos).toEqual([a.ojos, a.ojos]);
    }
  });

  // Estas partidas de referencia no se regeneran nunca: se añade una por versión.
  it.each(fs.readdirSync('pruebas/partidas'))('la partida de referencia %s carga y se puede terminar', (nombre) => {
    let vida = deTexto(fs.readFileSync(`pruebas/partidas/${nombre}`, 'utf8')).mundo;
    while (!vida.personas[vida.protagonistaId]!.fallecimiento) {
      const p = vida.datos.sucesos.pendiente;
      vida = p ? decidir(vida, p.opciones.find((o) => !o.no)!.id) : envejecer(vida);
    }
    expect(vida.datos.diario.at(-1)!.texto).toContain('Has fallecido');
  });
});
