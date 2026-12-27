import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { _electron, expect, test, type ElectronApplication, type Locator } from '@playwright/test';
import { cerrarCuadros, hastaElFinal, nacer, reveladas, unAnio } from './ayudas';

test('el programa de Windows guarda en archivos y avisa al cerrar', async () => {
  test.setTimeout(120_000); // Abre el programa dos veces y vive una vida entera.
  const datos = fs.mkdtempSync(path.join(os.tmpdir(), 'mi-vida-pc-'));
  const procesos: ReturnType<Awaited<ReturnType<typeof _electron.launch>>['process']>[] = [];
  const abrir = async () => {
    const app = await _electron.launch({
      executablePath: path.resolve(process.env.MYPATH_PROGRAMA ?? 'programa/MyPath-win32-x64', 'MyPath.exe'),
      env: { ...process.env, MI_VIDA_DATOS: datos } as Record<string, string>,
    });
    // Sin conexión: cualquier petición a Internet haría fallar la prueba.
    const externas: string[] = [];
    app.context().on('request', (r) => { if (!/^(blob:)?mivida:/.test(r.url())) externas.push(r.url()); });
    procesos.push(app.process());
    const p = await app.firstWindow();
    await p.addLocatorHandler(p.locator('dialog.cuadro:not(.decidir)'), async () => { await cerrarCuadros(p); });
    return { app, externas, p };
  };
  const cerrarVentana = (app: Awaited<ReturnType<typeof abrir>>['app']) =>
    app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0]!.close());

  /** El botón cierra el programa, así que el propio clic puede quedarse sin respuesta. */
  const seCierra = (app: ElectronApplication, boton: Locator) =>
    Promise.all([app.waitForEvent('close', { timeout: 5_000 }), boton.click().catch(() => {})]);

  const uno = await abrir();
  try {
    await nacer(uno.p);
    const nombre = (await uno.p.locator('.placa h1').textContent())!;
    for (let i = 0; i < 5; i++) await unAnio(uno.p);

    await cerrarVentana(uno.app);
    await expect(uno.p.getByRole('heading', { name: 'Tienes cambios sin guardar' })).toBeVisible();
    await uno.p.getByRole('button', { name: 'Cancelar' }).click();
    await reveladas(uno.p);
    expect(await uno.p.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await uno.p.screenshot({ path: 'pruebas/resultados/windows.png' });

    await cerrarVentana(uno.app);
    await uno.p.getByRole('button', { name: 'Guardar partida' }).click();
    await seCierra(uno.app, uno.p.getByRole('button', { name: /Ranura 3/ }));
    expect(fs.readdirSync(path.join(datos, 'partidas'))).toEqual(['partida-3.json']);
    expect(uno.externas).toEqual([]);

    const dos = await abrir();
    await dos.p.getByRole('button', { name: 'Iniciar' }).click();
    await dos.p.getByRole('button', { name: 'Continuar partida' }).click();
    await dos.p.getByRole('button', { name: new RegExp(nombre) }).click();
    await expect(dos.p.locator('.placa')).toContainText('5 años');
    await hastaElFinal(dos.p);
    await dos.p.getByRole('button', { name: 'Salir' }).click();
    await seCierra(dos.app, dos.p.getByRole('button', { name: 'Continuar sin guardar' }));
  } finally {
    for (const proceso of procesos) proceso.kill(); // Por si la prueba falla a medias.
    await fs.promises.rm(datos, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
  }
});
