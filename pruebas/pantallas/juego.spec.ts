import fs from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { expect, test, type Page } from '@playwright/test';
import { TEORICO } from '../../src/datos/examenes';
import { MANDOS, SITUACIONES } from '../../src/datos/practico';
import { aTexto, deTexto } from '../../src/guardado/formato';
import type { Mundo } from '../../src/motor/tipos';
import { accionesCon, amistades, sinAmistad } from '../../src/sistemas/vinculos';
import { abrirNegocio, actuar, ajustarNegocio, envejecer as envejecerMundo } from '../../src/sistemas';
import { equipoDe } from '../../src/sistemas/plantilla';
import { responder, decision, envejecer, hastaDecision, hastaElFinal, libre, continuar, nacer, nueva, sinDesbordes, unAnio, reveladas, ir, ayuntamiento, imagen, desplegar, gente, verTodas, cerrarCuadros } from './ayudas';

const errores: string[] = [];
test.beforeEach(async ({ page }) => {
  errores.length = 0;
  page.on('pageerror', (e) => errores.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errores.push(m.text()); });
  // Siempre las mismas vidas: si no, de vez en cuando alguna acaba antes de tiempo y la prueba falla sin motivo.
  await page.addInitScript(() => {
    let n = 20;
    const azar = () => ((n = (n * 16807) % 2147483647) / 2147483647);
    Math.random = azar;
    const real = crypto.getRandomValues.bind(crypto);
    crypto.getRandomValues = ((a: ArrayBufferView) => { if (a instanceof Int32Array) { a[0] = Math.floor(azar() * 2 ** 31); return a; } return real(a as Uint8Array<ArrayBuffer>); }) as typeof crypto.getRandomValues;
  });
  // Los cuadros de lo importante se cierran solos; la prueba que los mira lo quita.
  await page.addLocatorHandler(page.locator('dialog.cuadro:not(.decidir)'), async () => { await cerrarCuadros(page); });
  await page.goto('/');
});
test.afterEach(() => expect(errores).toEqual([]));

const parteDe = (p: Page, nombre: string) => p.getByRole('group', { name: 'Partes de la creación' }).getByRole('button', { name: nombre }).click();

test('una vida completa, del nacimiento al resumen', async ({ page }, info) => {
  const foto = (nombre: string) => page.screenshot({ path: `pruebas/resultados/${info.project.name}-${nombre}.png` });
  await reveladas(page);
  await sinDesbordes(page);
  await foto('1-inicio');

  await nacer(page);
  await expect(page.getByText('Has nacido en')).toBeVisible();
  await reveladas(page);
  await foto('2-nacimiento');

  await hastaDecision(page);
  await expect(envejecer(page)).toBeDisabled();
  await expect(page.getByText('Antes de envejecer tienes que tomar una decisión')).toBeVisible();
  await reveladas(page);
  await foto('3-decision');
  await sinDesbordes(page);
  await decision(page).locator('button:enabled').first().click();
  await expect(envejecer(page)).toBeEnabled();

  // El programa de pruebas espera a cada animación; quien juega, no.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (let i = 0; i < 19; i++) await unAnio(page);
  await reveladas(page);
  await foto('4-adulto');
  await ir(page, 'Perfil');
  await expect(page.getByRole('heading', { name: 'Diario' })).toBeVisible();
  await expect(page.getByText('Has nacido en')).toBeAttached();
  await sinDesbordes(page);
  await foto('5-perfil');

  await ir(page, 'Este año');
  await hastaElFinal(page);
  await expect(envejecer(page)).toHaveCount(0);
  await reveladas(page);
  await sinDesbordes(page);
  await foto('6-final');
});

test('la cara cambia mientras se retoca', async ({ page }) => {
  await page.addInitScript(() => {
    // Cada dibujo de la cara grande empieza por borrar el lienzo.
    const original = CanvasRenderingContext2D.prototype.clearRect;
    CanvasRenderingContext2D.prototype.clearRect = function (...x) { original.apply(this, x); if (this.canvas.closest('.previa')) document.documentElement.dataset.caras = String(Number(document.documentElement.dataset.caras ?? 0) + 1); };
  });
  await page.goto('/');
  await nueva(page);
  await page.getByRole('button', { name: 'Un poco de cada' }).click();
  await parteDe(page, 'Aspecto');
  await page.getByRole('button', { name: 'Elegirlo' }).click();
  await page.getByText('Ajustar la cara rasgo a rasgo').click();
  await expect(page.locator('.previa .foto')).toBeVisible();
  const caras = () => page.evaluate(() => Number(document.documentElement.dataset.caras));
  const antes = await caras();
  const tirador = page.locator('details .tirador input').last();
  await tirador.focus();
  for (let i = 0; i < 12; i++) { await page.keyboard.press(i < 6 ? 'ArrowRight' : 'ArrowLeft'); await page.waitForTimeout(80); }
  expect(await caras() - antes).toBe(12);
  await page.getByRole('group', { name: 'Piel' }).getByRole('button', { name: 'Tono 7 de' }).click();
  // Todo lo que se elige se nota, aunque se estuviera mirando la cara de bebé.
  const dibujo = () => page.locator('.previa canvas').evaluate((c: HTMLCanvasElement) => c.toDataURL());
  const edad = page.locator('.previa input[type=range]');
  const cambia = async (que: () => Promise<unknown>) => { await edad.fill('2'); await edad.fill('28'); const antes = await dibujo(); await edad.fill('2'); await que(); expect(await dibujo()).not.toBe(antes); };
  const opcion = (grupo: RegExp) => page.getByRole('group', { name: grupo }).last().locator('button[aria-pressed=false]').nth(4).click();
  await cambia(() => opcion(/^Peinado/));
  if (await page.getByRole('group', { name: 'Barba de adulto' }).count()) await cambia(() => opcion(/^Barba/));
  for (const que of ['Pecas', 'Altura de adulto']) await cambia(async () => { const t = page.getByLabel(que); await t.fill((await t.getAttribute('max'))!); });
  await expect(page.locator('.previa .foto')).toBeVisible();
});

test('una vida a medida: relaciones, práctica y diario', async ({ page }, info) => {
  const foto = (nombre: string) => page.screenshot({ path: `pruebas/resultados/${info.project.name}-${nombre}.png` });
  await nueva(page);
  await page.getByRole('button', { name: 'Un poco de cada' }).click();
  await page.getByRole('group', { name: 'Sexo' }).getByRole('button', { name: 'Mujer' }).click();
  await page.getByLabel('Nombre', { exact: true }).fill('Vera');
  await page.getByLabel('Primer apellido').fill('De la Cruz');
  await parteDe(page, 'Familia');
  await page.getByRole('button', { name: 'Familia acomodada' }).click();
  await page.getByLabel('Hermanos mayores').selectOption('1');
  await parteDe(page, 'Carácter');
  await page.getByRole('button', { name: 'Tímida' }).click();
  await expect(page.getByRole('button', { name: 'Sociable' })).toBeDisabled();
  await page.getByRole('button', { name: 'Curiosa' }).click();
  await foto('37-crear-caracter');
  await parteDe(page, 'Talento');
  await page.getByRole('button', { name: /^Música/ }).click();
  await parteDe(page, 'Aspecto');
  await page.getByRole('button', { name: 'Elegirlo' }).click();
  await page.getByRole('group', { name: 'Color de pelo' }).getByRole('button', { name: 'Cobrizo' }).click();
  await page.getByRole('group', { name: 'Ojos' }).getByRole('button', { name: 'Verdes', exact: true }).click();
  await page.getByRole('button', { name: 'Dos trenzas', exact: true }).click();
  await foto('7-crear');
  await page.getByRole('button', { name: 'Dos trenzas', exact: true }).scrollIntoViewIfNeeded();
  await reveladas(page);
  await foto('8-crear-aspecto');
  expect(await page.evaluate(() => document.querySelector('.crear')!.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  await page.getByRole('button', { name: 'Nacer' }).click();
  await expect(page.locator('.placa h1')).toContainText(/^Vera De\sla\sCruz /);

  for (let i = 0; i < 9; i++) await unAnio(page);
  if (await decision(page).count()) await decision(page).locator('button:enabled').first().click();
  await ir(page, 'Gente');
  await reveladas(page);
  await foto('9-relaciones');
  await page.getByRole('searchbox', { name: 'Buscar a alguien' }).fill('madre');
  await expect(page.locator('.lista .tarjeta').first()).toContainText(/madre/i);
  await page.getByRole('searchbox', { name: 'Buscar a alguien' }).fill('');
  // La familia va por lados, y cada ficha dice de quién viene el parentesco.
  const materna = page.locator('.lista section').filter({ has: page.getByRole('heading', { name: /^Por parte de tu madre, / }) });
  await expect(materna.locator('.viene').first()).toHaveText(/ de tu madre, /);
  await materna.scrollIntoViewIfNeeded();
  await foto('9b-por-parte-de');
  await materna.getByRole('button').first().click();
  await expect(page.locator('.procede')).toHaveText(/ de tu madre, /);
  await sinDesbordes(page);
  await foto('9c-pariente');
  await page.getByRole('button', { name: 'Volver', exact: true }).click();
  await sinDesbordes(page);
  await page.locator('.lista').getByRole('button', { name: /(Madre|Padre), / }).first().click();
  const iconos = page.locator('.ficha .iconos').first().locator('button:not([aria-label="Hacerle un cumplido"], [aria-label="Pedirle dinero"])');
  await expect(iconos).toHaveCount(6);
  await expect(iconos.locator('svg')).toHaveCount(6);
  await foto('10a-recomendadas');
  await verTodas(page);
  await page.getByRole('button', { name: 'Hablar un rato' }).click();
  await expect(page.getByRole('button', { name: 'Hablar un rato' })).toHaveCount(0);
  await sinDesbordes(page);
  await reveladas(page);
  await foto('10-ficha');
  await page.getByRole('button', { name: 'Volver', exact: true }).click();
  await gente(page, 'Otros');
  // La clase entera se despliega, y se puede salir a conocer gente más de una vez.
  const clase = page.locator('.lista section').filter({ has: page.getByRole('heading', { name: /^Tu clase/ }) });
  await expect(clase.locator('.tarjeta')).toHaveCount(6);
  await clase.getByRole('button', { name: /^Ver a los/ }).click();
  expect(await clase.locator('.tarjeta').count()).toBeGreaterThan(9);
  await sinDesbordes(page);
  await foto('35-clase');
  await clase.getByRole('button', { name: 'Ver menos' }).click();
  // Un compañero no es amigo hasta que os lleváis bien o se lo pides.
  await clase.getByRole('button', { name: /Compañer[oa] de clase/ }).first().click();
  await expect(page.getByText('Todavía no sois amigos.')).toBeVisible();
  await sinDesbordes(page);
  await foto('36-sin-amistad');
  await verTodas(page);
  await page.getByRole('button', { name: 'Pedirle ser amigos' }).click();
  await desplegar(page, 'Vuestra historia');
  await expect(page.locator('.historia')).toContainText('Le has pedido a');
  await page.getByRole('button', { name: 'Volver', exact: true }).click();
  await clase.getByRole('button', { name: 'Plan con toda la clase' }).click();
  await libre(page);
  await gente(page, 'Amigos');
  for (let i = 0; i < 2; i++) await page.getByRole('button', { name: 'Conocer gente' }).click();
  await libre(page);

  await ir(page, 'Actividades');
  await page.getByRole('group', { name: 'Partes de las actividades' }).getByRole('button', { name: 'Aficiones' }).click();
  await page.getByRole('button', { name: 'Arte', exact: true }).click();
  await page.locator('.rejilla-aficiones').getByRole('button', { name: 'Dibujo y pintura' }).click();
  await page.getByRole('button', { name: /^Practicar/ }).click();
  await libre(page);
  // El talento elegido estaba oculto: se nota al practicar.
  await expect(page.getByText(/^(Tienes talento para esto|Se te da)/).first()).toBeVisible();
  await page.getByRole('button', { name: 'Aficiones', exact: true }).last().click();
  await expect(page.getByRole('heading', { name: 'Tus aficiones' })).toBeVisible();
  await expect(page.locator('.tus-aficiones')).toContainText('Dibujo y pintura');
  await ir(page, 'Perfil');
  await desplegar(page, 'Carácter');
  await expect(page.getByRole('heading', { name: 'Tu carácter' })).toBeVisible();
  await foto('11-caracter');
  await sinDesbordes(page);
  await desplegar(page, 'Diario');
  await page.getByRole('button', { name: 'Importante' }).click();
  await expect(page.getByText('Has nacido en')).toBeVisible();
  await expect(page.getByText('practicar música')).toHaveCount(0);
});

test('guardar, confirmar al sobrescribir y cargar', async ({ page }) => {
  await nacer(page);
  await unAnio(page);
  await page.getByRole('button', { name: 'Guardar' }).click();
  await page.getByRole('button', { name: /Ranura 1/ }).click();
  await expect(page.getByText('Partida guardada en la ranura 1')).toBeVisible();

  // Volver a guardar en la suya no pregunta nada.
  await unAnio(page);
  await page.getByRole('button', { name: 'Guardar' }).click();
  await page.getByRole('button', { name: /Ranura 1/ }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);

  // Otra vida, en la ranura 2, sí pregunta antes de ocupar la 1. Cancelar no toca nada.
  await page.reload();
  await nueva(page, 2);
  await page.getByRole('button', { name: 'Vida al azar' }).click();
  await unAnio(page);
  await page.getByRole('button', { name: 'Guardar' }).click();
  await page.getByRole('button', { name: /Ranura 1/ }).click();
  await expect(page.getByRole('heading', { name: '¿Sobrescribir la ranura 1?' })).toBeVisible();
  await page.getByRole('button', { name: 'Cancelar' }).click();
  await expect(page.getByRole('button', { name: /Ranura 1/ })).toContainText('2 años, en');
  await page.getByRole('button', { name: 'Cancelar' }).click();

  // Salir al menú con cambios avisa.
  await page.getByRole('button', { name: 'Volver al inicio' }).click();
  await expect(page.getByRole('heading', { name: 'Tienes cambios sin guardar' })).toBeVisible();
  await page.getByRole('button', { name: 'Guardar partida' }).click();
  await page.getByRole('button', { name: /Ranura 1/ }).click();
  await page.getByRole('button', { name: 'Sobrescribir' }).click();

  await page.reload();
  await continuar(page);
  await expect(page.locator('.placa')).toContainText('1 año');
  await page.getByRole('button', { name: 'Volver al inicio' }).click();
  await expect(page.getByRole('button', { name: 'Continuar partida' })).toBeVisible();
});

test('una partida dañada avisa y se puede recuperar la anterior', async ({ page }) => {
  await nacer(page);
  for (let i = 0; i < 2; i++) {
    await page.getByRole('button', { name: 'Guardar' }).click();
    await page.getByRole('button', { name: /Ranura 2/ }).click();
    await expect(page.locator('dialog')).toHaveCount(0);
  }
  await page.evaluate(() => localStorage.setItem('mi-vida-2', 'roto'));
  await page.reload();
  await page.getByRole('button', { name: 'Iniciar' }).click();
  await page.getByRole('button', { name: 'Continuar partida' }).click();
  await expect(page.getByText('Esta partida está dañada')).toBeVisible();
  await page.getByRole('button', { name: /Recuperar la anterior/ }).click();
  await expect(page.getByText('Has nacido en')).toBeVisible();
});

test('trabajo, estudios y dinero', async ({ page }, info) => {
  const foto = (nombre: string) => page.screenshot({ path: `pruebas/resultados/${info.project.name}-${nombre}.png`, fullPage: info.project.name === 'iphone' });
  await page.evaluate((texto) => localStorage.setItem('mi-vida-1', texto), fs.readFileSync('pruebas/partidas/v4.json', 'utf8'));
  await page.reload();
  await continuar(page);
  if (await decision(page).count()) await decision(page).locator('button:enabled').first().click();
  await foto('12-anio-adulto');
  await sinDesbordes(page);

  await ir(page, 'Trabajo');
  await page.getByRole('group', { name: 'Partes de la vida profesional' }).getByRole('button', { name: 'Trabajo' }).click();
  await page.getByRole('group', { name: 'Esfuerzo en el trabajo' }).getByRole('button', { name: 'A fondo' }).click();
  await expect(page.getByText('Rendirás más a cambio de ánimo.')).toBeVisible();
  await reveladas(page);
  await foto('13-trabajo');
  await sinDesbordes(page);
  await desplegar(page, 'Ofertas de este año');
  // Primero la candidatura; si llaman, la entrevista.
  const entrevista = page.getByRole('button', { name: /^Ir a la entrevista/ }), presentarse = page.getByRole('button', { name: /^Presentarte: / });
  for (let i = 0; i < 7 && !(await entrevista.count()); i++) await presentarse.and(page.locator(':enabled')).first().click();
  await entrevista.first().click();
  await expect(page.getByRole('heading', { name: /^Entrevista/ })).toBeVisible();
  await foto('14-entrevista');
  for (let i = 1; i <= 3; i++) { await expect(page.getByText(`Pregunta ${i} de 3`)).toBeVisible(); await page.getByRole('dialog').locator('.elecciones button').first().click(); }
  await expect(page.locator('.lo-ultimo').or(decision(page)).first()).toBeVisible();
  await libre(page);

  await page.getByRole('button', { name: 'Estudios', exact: true }).click();
  await foto('15-estudios');
  await sinDesbordes(page);
  await desplegar(page, 'Qué puedes estudiar');
  await page.getByRole('group', { name: 'Tipo de estudios' }).getByRole('button', { name: 'FP de grado medio' }).click();
  await page.getByRole('button', { name: /^Empezar .*(?<!privado)$/ }).first().click();
  // Con el trabajo a jornada completa, hay que elegir.
  await decision(page).getByRole('button', { name: /^Seguir con las dos cosas/ }).click();
  await libre(page);
  await expect(page.getByRole('button', { name: 'Dejar estos estudios' })).toBeVisible();
  await page.getByRole('button', { name: 'Dejar estos estudios' }).click();
  await page.getByRole('button', { name: 'Dejarlo' }).click();
  await expect(page.getByRole('heading', { name: 'No estás estudiando' })).toBeVisible();

  await page.getByRole('button', { name: 'Oficios', exact: true }).click();
  await page.getByLabel('Sector').selectOption('sanidad');
  await expect(page.getByText('Enfermero').or(page.getByText('Enfermera')).first()).toBeVisible();
  await foto('16-oficios');
  await sinDesbordes(page);

  await ir(page, 'Dinero');
  await foto('17-patrimonio');
  await sinDesbordes(page);
  await envejecer(page).click();
  await ir(page, 'Dinero');
  await expect(page.getByRole('heading', { name: 'El último año' })).toBeVisible();
});

test('salud y actividades', async ({ page }, info) => {
  const foto = (nombre: string) => page.screenshot({ path: `pruebas/resultados/${info.project.name}-${nombre}.png`, fullPage: info.project.name === 'iphone' });
  await page.evaluate((texto) => localStorage.setItem('mi-vida-1', texto), fs.readFileSync('pruebas/partidas/v5.json', 'utf8'));
  await page.reload();
  await continuar(page);
  await reveladas(page);
  await foto('18-anio');
  await libre(page);
  await ir(page, 'Actividades');
  const partes = page.getByRole('group', { name: 'Partes de las actividades' });
  await foto('19-aficiones');
  await sinDesbordes(page);

  await partes.getByRole('button', { name: 'Planes' }).click();
  await page.getByLabel('Compañía').first().selectOption({ index: 1 });
  await page.getByRole('button', { name: 'Ir al cine: hacerlo' }).click();
  await expect(page.locator('.lo-ultimo').or(decision(page)).first()).toBeVisible();
  await foto('20-planes');
  await libre(page);
  await page.getByRole('group', { name: 'Tipo de plan' }).getByRole('button', { name: 'Restaurantes' }).click();
  await expect(page.getByText('Cenar en un italiano').or(page.getByText(/italiano/i)).first()).toBeVisible();
  await sinDesbordes(page);

  await partes.getByRole('button', { name: 'Viajes' }).click();
  await page.getByLabel('País de destino').selectOption('pt');
  await page.getByRole('group', { name: 'Clase del vuelo' }).getByRole('button', { name: 'Business' }).click();
  await page.getByLabel('Alojamiento').selectOption('economico');
  await foto('20b-viajes');
  await sinDesbordes(page);
  await page.getByRole('button', { name: /^Viajar/ }).click();
  await libre(page);
  await expect(page.getByRole('heading', { name: /^Tus viajes/ })).toBeVisible();

  await partes.getByRole('button', { name: 'Compras' }).click();
  await expect(page.locator('.listado .articulo').first()).toBeVisible();
  await foto('20d-joyeria');
  await page.getByRole('button', { name: /^Comprar / }).first().click();
  await libre(page);
  await expect(page.getByRole('heading', { name: 'Tus cosas' })).toBeVisible();
  await foto('20c-compras');
  await sinDesbordes(page);

  await partes.getByRole('button', { name: 'Mascotas' }).click();
  const tipos = page.getByRole('list', { name: 'Tipo de mascota' });
  await foto('21c-tipos-de-mascota');
  await tipos.getByRole('button', { name: /^De casa/ }).click();
  await page.getByRole('button', { name: 'Ver perro' }).click();
  await page.getByRole('group', { name: 'Raza' }).getByRole('button', { name: /^Corgi/ }).click();
  await expect(page.getByRole('list', { name: 'Los que hay' }).getByRole('listitem')).toHaveCount(5);
  await foto('21d-razas');
  await page.getByRole('button', { name: /^Elegir el 2/ }).click();
  await expect(page.getByRole('dialog')).toContainText('Comprar: corgi');
  await page.getByRole('button', { name: 'Ver los demás' }).click();
  await page.getByRole('button', { name: 'Ver otras razas' }).click();
  await page.getByRole('button', { name: 'Volver', exact: true }).click();
  await page.getByRole('button', { name: 'Todas las mascotas' }).click();
  await tipos.getByRole('button', { name: /^Exóticas/ }).click();
  await page.getByRole('button', { name: 'Ver ajolote' }).click();
  await foto('21b-mascota-nueva');
  await page.getByRole('button', { name: 'Volver', exact: true }).click();
  // Las tuyas están en Gente, con la familia.
  await page.getByRole('button', { name: /^Ir con / }).click();
  await expect(page.getByRole('heading', { name: /^Mascotas ?\d/ })).toBeVisible();
  await page.getByRole('button', { name: /^Jugar y pasar tiempo/ }).first().click();
  await expect(page.getByText('Hecho este año').first()).toBeVisible();
  await libre(page);
  await page.getByRole('button', { name: /^Buscar otra familia/ }).first().click();
  await page.getByRole('button', { name: 'Cancelar' }).click();
  await foto('21-mascotas');
  await sinDesbordes(page);

  await ir(page, 'Salud');
  await foto('22-salud');
  await sinDesbordes(page);
  await expect(page.getByRole('group', { name: 'Ejercicio' })).toHaveCount(0);
  // El gimnasio está en Aficiones.
  await expect(page.getByRole('button', { name: 'Ir al gimnasio' })).toHaveCount(0);
  // La prueba de la vista: cinco letras y, si se suspende, gafas.
  await page.getByRole('button', { name: 'Hacer la prueba de la vista' }).click();
  await expect(page.getByRole('heading', { name: 'Mira el cartel' })).toBeVisible();
  await foto('22b-vista');
  await sinDesbordes(page);
  for (let i = 0; i < 5; i++) { await expect(page.getByText(`Fila ${i + 1} de 5`)).toBeVisible(); if (i === 4) await foto('22c-vista-final'); await page.getByRole('button', { name: 'No la distingo' }).click(); }
  await expect(page.getByRole('heading', { name: 'Toca elegir gafas' })).toBeVisible();
  await foto('22d-gafas');
  await page.getByRole('button', { name: /^Redondas/ }).click();
  await libre(page);
  await ir(page, 'Salud');
  await page.getByRole('button', { name: /Dejar las pastillas con ayuda/ }).click();
  await expect(page.locator('.lo-ultimo')).toBeVisible();
  await page.getByRole('button', { name: 'Revisión gratuita' }).click();
  await expect(page.getByRole('button', { name: 'Revisión gratuita' })).toHaveCount(0);
  await ir(page, 'Este año');
  await unAnio(page);
});

test('patrimonio', async ({ page }, info) => {
  const foto = (nombre: string) => page.screenshot({ path: `pruebas/resultados/${info.project.name}-${nombre}.png`, fullPage: info.project.name === 'iphone' });
  await page.evaluate((texto) => localStorage.setItem('mi-vida-1', texto), fs.readFileSync('pruebas/partidas/v6.json', 'utf8'));
  await page.reload();
  await continuar(page);
  await reveladas(page);
  await ir(page, 'Dinero');
  const partes = page.getByRole('group', { name: 'Partes del dinero' }), ultimo = page.locator('.lo-ultimo');
  const abrir = async (nombre: string, imagen: string) => { await partes.getByRole('button', { name: nombre }).click(); await foto(imagen); await sinDesbordes(page); };
  await expect(page.locator('.balance')).toContainText('Tu patrimonio');
  await page.getByRole('group', { name: 'Ver las cuentas' }).getByRole('button', { name: 'Al mes' }).click();
  await foto('23-cuentas');
  await sinDesbordes(page);

  await abrir('Préstamos', '23b-prestamos');
  await page.getByRole('button', { name: /^Pedir [\d.]/ }).click();
  await expect(ultimo).toContainText('préstamo');
  await page.getByRole('button', { name: 'Pagarlo entero' }).first().click();
  await page.getByLabel('Cuánto', { exact: true }).fill('300');
  await page.getByRole('button', { name: /^Dar 300/ }).click();
  await expect(page.getByLabel('Cuánto', { exact: true })).toHaveValue('');

  const sitio = async (nombre: string, imagen: string) => { await ir(page, 'Actividades'); await page.getByRole('group', { name: 'Partes de las actividades' }).getByRole('button', { name: nombre }).click(); await foto(imagen); await sinDesbordes(page); };
  await sitio('Tu casa', '24-casa');
  await page.getByRole('button', { name: /^Ver (?!toda)/ }).first().click();
  await expect(page.getByRole('dialog')).toContainText('Pagas al firmar');
  await expect(page.getByRole('dialog')).toContainText('Precio final');
  await page.getByRole('dialog').getByRole('button', { name: '40 %' }).click();
  await foto('25-comprar-casa');
  await page.getByRole('button', { name: 'Volver', exact: true }).click();
  await page.getByRole('group', { name: 'Comprar o alquilar' }).getByRole('button', { name: 'Vivir de alquiler' }).click();
  await page.getByRole('button', { name: /^Ver (?!toda)/ }).first().click();
  await expect(page.getByRole('dialog').getByRole('button', { name: 'Alquilar y mudarme' })).toBeVisible();
  await foto('25b-alquilar-casa');
  await page.getByRole('button', { name: 'Volver', exact: true }).click();
  await page.locator('.mis-casas button').first().click();
  await page.getByRole('button', { name: 'Pagar toda la hipoteca' }).click();
  await page.getByRole('button', { name: 'Cerrar', exact: true }).click();
  await expect(ultimo).toContainText('hipoteca');

  await sitio('Compras', '26-bienes');
  await page.getByRole('button', { name: 'Coches y motos' }).click();
  await page.locator('.listado').filter({ has: page.locator('.articulo') }).getByRole('button', { name: /^Ver (?!toda)/ }).first().click();
  await page.getByRole('button', { name: /^Regalar/ }).first().click();
  await page.getByRole('dialog').last().getByRole('button', { name: 'Regalar', exact: true }).click();
  await expect(ultimo).toContainText('regalo');
  await page.getByRole('button', { name: 'Ligeros' }).click();
  await page.getByRole('button', { name: /^Ver (?!toda)/ }).first().click();
  await page.getByRole('dialog').getByRole('button', { name: 'Comprar' }).click();
  await expect(ultimo).toContainText('Has comprado un vehículo');

  await sitio('Inversiones', '27-bolsa');
  await page.getByRole('button', { name: 'Invertir en' }).first().click();
  await foto('27b-una-empresa');
  await page.getByRole('dialog').getByRole('textbox').fill('750');
  await page.getByRole('button', { name: /^Invertir 750/ }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  const antes = await page.getByRole('button', { name: /^Vender todo/ }).count();
  await page.getByRole('button', { name: /^Vender todo/ }).first().click();
  await expect(page.getByRole('button', { name: /^Vender todo/ })).toHaveCount(antes - 1);

  await sitio('Lotería', '27c-loteria');
  await page.getByLabel('Cuántos boletos').fill('50');
  await page.getByRole('button', { name: /^Comprar 50 boletos/ }).click();
  await expect(page.locator('.sorteo')).toContainText('Has jugado 50 boletos');
  await foto('27d-sorteo');
  await sinDesbordes(page);

  await ir(page, 'Trabajo');
  await page.getByRole('group', { name: 'Partes de la vida profesional' }).getByRole('button', { name: 'Tus empresas' }).click();
  await foto('28-empresas');
  await sinDesbordes(page);
  await page.locator('.empresas > li > button').first().click();
  await page.getByRole('button', { name: 'Contratar a alguien' }).first().click();
  await expect(page.getByRole('status', { name: 'Empleados' }).first()).toHaveText('1');
  await page.getByText('Tus precios').first().click();
  await page.getByRole('button', { name: 'Subir todo un 10 %' }).click();
  await page.getByRole('button', { name: 'Guardar los precios' }).click();
  await page.getByRole('button', { name: 'Cerrar', exact: true }).first().click();
  await page.getByRole('button', { name: 'Cerrar el negocio' }).click();
  await expect(page.getByRole('heading', { name: 'Los que tuviste' })).toBeVisible();
  const ver = page.getByRole('button', { name: 'Ver los negocios' }); if (await ver.count()) await ver.click();
  await page.getByRole('button', { name: 'Ver tienda por internet' }).click();
  await page.getByLabel('Nombre').fill('Mi Tiendecita');
  await foto('29-abrir-negocio');
  await page.getByRole('button', { name: 'Abrir el negocio' }).click();
  await page.getByRole('button', { name: /^Mi Tiendecita/ }).click();
  await page.getByRole('button', { name: 'Nombrar un director' }).click();
  await foto('29b-director');
  await page.getByRole('dialog').getByRole('button', { name: /^Contratar a / }).first().click();
  await expect(page.getByRole('group', { name: 'Quién decide' })).toBeVisible();
  await sinDesbordes(page);

  await ir(page, 'Dinero');
  // Cada cosa está en un solo sitio.
  await expect(partes.getByRole('button')).toHaveText(['Cuentas', 'Préstamos', 'Subastas', 'Herencia']);
  await abrir('Herencia', '30-herencia');
  await ayuntamiento(page, 'Testamento');
  await page.getByRole('button', { name: 'Hacer testamento' }).click();
  await page.getByRole('combobox', { name: 'Añadir a alguien' }).selectOption('ong');
  await page.getByRole('button', { name: 'A partes iguales' }).click();
  await page.getByRole('button', { name: 'Quitar a Obras benéficas' }).click();
  await expect(page.getByText(/^Queda un \d+ % por repartir/).first()).toBeVisible();
  await foto('30b-testamento');
  await sinDesbordes(page);
  await page.getByRole('button', { name: 'Añadir a Obras benéficas' }).click();
  await page.getByRole('button', { name: 'A partes iguales' }).click();
  await page.getByRole('button', { name: /^Firmarlo/ }).click();
  await expect(page.getByText(/^Lo firmaste en/)).toBeVisible();
  await foto('30c-firmado');
  await sinDesbordes(page);
  await ir(page, 'Este año');
  await unAnio(page);
  await foto('31-anio-patrimonio');
});

test('energía, descanso e imprevistos en cualquier apartado', async ({ page }, info) => {
  const foto = (nombre: string) => page.screenshot({ path: `pruebas/resultados/${info.project.name}-${nombre}.png` });
  await page.evaluate((texto) => localStorage.setItem('mi-vida-1', texto), fs.readFileSync('pruebas/partidas/v7.json', 'utf8'));
  await page.reload();
  await continuar(page);
  await unAnio(page);
  await libre(page);
  await expect(page.getByRole('heading', { name: /^Así ha ido tu año con/ })).toBeVisible();
  await reveladas(page);
  await foto('30-anio-resumen');
  await sinDesbordes(page);

  await ir(page, 'Actividades');
  await page.getByRole('group', { name: 'Partes de las actividades' }).getByRole('button', { name: 'Planes' }).click();
  const energia = async () => Number(await page.locator('.tiempo .medidor').first().getByRole('meter').getAttribute('aria-valuenow'));
  const antes = await energia();
  await page.getByText('Con cuánta empezaste el año').click();
  await foto('31-energia');
  await sinDesbordes(page);
  await page.getByRole('button', { name: 'Ir al cine: hacerlo' }).click();
  await libre(page);
  await expect(page.getByRole('button', { name: /^Ir al cine: repetir/i })).toBeVisible();
  expect(await energia()).toBeLessThan(antes);
  await page.getByText('Más formas de recuperar energía').click();
  await foto('31b-descansos');
  await sinDesbordes(page);
  const cansada = await energia();
  await page.getByRole('button', { name: 'Dormir mejor unas semanas: hacerlo' }).click();
  await libre(page);
  expect(await energia()).toBeGreaterThan(cansada);
  await page.getByRole('button', { name: /^Descansar unos días/ }).click();
  await libre(page);
  await expect(page.getByRole('button', { name: 'Ya has descansado este año' })).toBeDisabled();

  // Tarde o temprano surge algo en mitad de un plan, y se decide sin salir del apartado.
  for (let i = 0; i < 300 && !(await decision(page).count()); i++) {
    const planes = page.getByRole('button', { name: /: (hacerlo|repetir)$/i, disabled: false }), plan = planes.nth((i * 5) % Math.max(1, await planes.count()));
    if (await plan.count()) await plan.click();
    else { await unAnio(page); await libre(page); await ir(page, 'Actividades'); await page.getByRole('group', { name: 'Partes de las actividades' }).getByRole('button', { name: 'Planes' }).click(); }
    await cerrarCuadros(page);
  }
  await expect(page.locator('#pregunta')).toBeInViewport();
  await expect(envejecer(page)).toBeDisabled();
  expect(await decision(page).getByRole('button').count()).toBeGreaterThanOrEqual(3);
  await foto('32-imprevisto');
  await sinDesbordes(page);
  await decision(page).locator('button:enabled').first().click();
  await libre(page);
  await expect(decision(page)).toHaveCount(0);

  await ir(page, 'Trabajo');
  await page.getByRole('group', { name: 'Partes de la vida profesional' }).getByRole('button', { name: 'Trabajo' }).click();
  await foto('33-proyecto');
  await ir(page, 'Perfil');
  await desplegar(page, 'Carácter');
  await expect(page.getByText('Reputación', { exact: true })).toBeVisible();
});

for (const version of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16]) {
  test(`se abre y se sigue jugando una partida de la versión ${version}`, async ({ page }) => {
    await page.evaluate((texto) => localStorage.setItem('mi-vida-1', texto), fs.readFileSync(`pruebas/partidas/v${version}.json`, 'utf8'));
    await page.reload();
    await continuar(page);
    await ir(page, 'Gente');
    await expect(page.locator('.lista .tarjeta').first()).toBeVisible();
    await ir(page, 'Perfil');
    await desplegar(page, 'Carácter');
    await expect(page.getByRole('heading', { name: 'Tu carácter' })).toBeVisible();
    await ir(page, 'Este año');
    // En una vida larga puede llegar el final por el camino: también vale.
    const fin = page.getByText(/^Falleció a los/).or(page.getByRole('button', { name: 'Saltar', exact: true })).first();
    for (let i = 0; i < 3; i++) {
      await expect(fin.or(envejecer(page)).first()).toBeVisible();
      if (await fin.count()) break;
      await unAnio(page);
    }
  });
}

test('el ejemplo, la bandera y el lugar de nacimiento siguen al país, y la altura elegida se cumple', async ({ page }) => {
  await page.goto('/');
  await nueva(page);
  await page.getByRole('button', { name: 'Un poco de cada' }).click();
  await page.getByLabel('País').selectOption({ label: 'Japón' });
  await expect.poll(() => page.locator('.campo .bandera').evaluate((x: HTMLImageElement) => [x.src.endsWith('/jp.svg'), x.naturalWidth > 0])).toEqual([true, true]);
  await page.getByRole('group', { name: 'Sexo' }).getByRole('button', { name: 'Mujer' }).click();
  await parteDe(page, 'Aspecto');
  await page.getByRole('button', { name: 'Elegirlo' }).click();
  await page.getByLabel('De dónde viene una parte de tu familia').selectOption({ label: 'Japón' });
  await page.getByLabel('De dónde viene la otra').selectOption({ label: 'África occidental' });
  await page.getByLabel('Altura de adulto').fill('183');
  await expect(page.getByText('1,83 m')).toBeVisible();
  await sinDesbordes(page);
  await page.getByRole('button', { name: 'Nacer' }).click();
  await ir(page, 'Perfil');
  await desplegar(page, 'Cómo has cambiado');
  await expect(page.locator('.datos div', { hasText: 'Lugar de nacimiento' })).toContainText('Japón');
  await expect(page.getByText('0,55 m')).toBeVisible();
  // En un país de una sola ciudad, la única alternativa es irse fuera o escribir otra.
  await page.goto('/');
  await nueva(page);
  await page.getByRole('button', { name: 'Un poco de cada' }).click();
  await page.getByLabel('País').selectOption({ label: 'Ciudad del Vaticano' });
  await page.getByRole('button', { name: 'Nacer' }).click();
  await ir(page, 'Perfil');
  await desplegar(page, 'Lugar');
  await expect(page.getByRole('heading', { name: 'Ciudad del Vaticano', exact: true })).toBeVisible();
  expect(errores).toEqual([]);
});

test('se nace en cualquier país, también en una ciudad escrita a mano', async ({ page }, info) => {
  await page.goto('/');
  await nueva(page);
  await page.getByRole('button', { name: 'Un poco de cada' }).click();
  await page.getByLabel('País').selectOption({ label: 'Reino Unido' });
  await expect(page.getByText('Libra esterlina (£)')).toBeVisible();
  await expect(page.getByLabel('Segundo apellido')).toHaveCount(0);
  await expect(page.getByRole('combobox', { name: /^Ciudad/ }).locator('option', { hasText: 'Londres' })).toHaveCount(1);
  await page.getByRole('combobox', { name: /^Ciudad/ }).selectOption({ label: 'Otra: escribirla' });
  await expect(page.getByRole('button', { name: 'Nacer' })).toBeDisabled();
  await page.getByLabel('Nombre de la ciudad').fill('Londres');
  await expect(page.getByText('Esa ciudad ya está en la lista')).toBeVisible();
  await page.getByLabel('Nombre de la ciudad').fill('Villa Niebla');
  await page.getByLabel('Entorno').selectOption({ label: 'Costa' });
  await page.getByLabel('Nombre de la ciudad').scrollIntoViewIfNeeded();
  await sinDesbordes(page);
  await page.getByRole('heading', { name: 'Dónde naces' }).scrollIntoViewIfNeeded();
  await page.screenshot({ path: `pruebas/resultados/nacer-${info.project.name}.png` });
  await page.getByRole('button', { name: 'Nacer' }).click();
  await expect(page.getByText('Has nacido en Villa Niebla')).toBeVisible();
  await ir(page, 'Perfil');
  await desplegar(page, 'Lugar');
  await expect(page.getByRole('heading', { name: 'Villa Niebla, Reino Unido' })).toBeVisible();
  await expect(page.getByText('Podrás mudarte por tu cuenta a los 18 años')).toBeVisible();
  await sinDesbordes(page);
  await page.screenshot({ path: `pruebas/resultados/lugar-${info.project.name}.png`, fullPage: true });
  expect(errores).toEqual([]);
});

test('mudarse a otro país enseña lo que cuesta y conserva el dinero', async ({ page }, info) => {
  await page.goto('/');
  await page.evaluate((texto) => localStorage.setItem('mi-vida-1', texto), fs.readFileSync('pruebas/partidas/v8.json', 'utf8'));
  await page.reload();
  await continuar(page);
  await libre(page);
  await ir(page, 'Perfil');
  await desplegar(page, 'Lugar');
  await expect(page.getByRole('heading', { name: 'Donde has vivido' })).toBeVisible();
  await page.screenshot({ path: `pruebas/resultados/fuera-${info.project.name}.png`, fullPage: true });
  await page.getByRole('button', { name: 'Mudarte a otra ciudad o país' }).click();
  await page.getByLabel('País').selectOption({ label: 'Japón' });
  await expect(page.getByText('Con qué permiso')).toBeVisible();
  await sinDesbordes(page);
  await page.screenshot({ path: `pruebas/resultados/mudarse-${info.project.name}.png`, fullPage: true });
  // Al país de uno siempre se puede volver.
  await page.getByLabel('País').selectOption({ label: 'Colombia' });
  await expect(page.getByText('Tu dinero no se cambia')).toBeVisible();
  const mudarse = page.getByRole('button', { name: /^Mudarte a / });
  if (await mudarse.isEnabled()) {
    await mudarse.click();
    await page.getByRole('dialog').getByRole('button', { name: 'Mudarte' }).click();
    await expect(page.getByRole('heading', { name: /, Colombia$/ })).toBeVisible();
  } else await expect(page.locator('.impide')).toBeVisible();
  expect(errores).toEqual([]);
});

test('alguien cercano te consulta si irse a otro país y luego se ve dónde vive', async ({ page }, info) => {
  await page.evaluate((texto) => localStorage.setItem('mi-vida-1', texto), fs.readFileSync('pruebas/partidas/v9.json', 'utf8'));
  await page.reload();
  await continuar(page);
  await expect(decision(page).getByText(/se plantea irse a vivir a/)).toBeVisible();
  await reveladas(page);
  await sinDesbordes(page);
  await page.screenshot({ path: `pruebas/resultados/consulta-${info.project.name}.png` });
  await decision(page).getByRole('button', { name: 'Animarle a que se vaya' }).click();
  await expect(page.getByText(/se ha ido a vivir a/).first()).toBeVisible();
  await ir(page, 'Perfil');
  await desplegar(page, 'Lugar');
  const titulo = page.getByRole('heading', { name: 'Los tuyos en otros países' });
  await expect(titulo).toBeVisible();
  await titulo.scrollIntoViewIfNeeded();
  await sinDesbordes(page);
  await page.screenshot({ path: `pruebas/resultados/repartidos-${info.project.name}.png` });
  await ir(page, 'Gente');
  await reveladas(page);
  await sinDesbordes(page);
  await page.screenshot({ path: `pruebas/resultados/relaciones-${info.project.name}.png` });
});

test('una persona completa que se puede cambiar entera, y un cambio de imagen de mayor', async ({ page }, info) => {
  const foto = (nombre: string) => page.screenshot({ path: `pruebas/resultados/${info.project.name}-${nombre}.png` });
  await page.goto('/');
  await nueva(page);
  await expect(page.getByRole('button', { name: /^(Vida al azar|Un poco de cada|Vida a medida)$/ })).toHaveCount(3);
  await reveladas(page);
  await foto('38-modos');
  await sinDesbordes(page);
  await page.getByRole('button', { name: 'Vida a medida' }).click();
  // Todo viene decidido.
  await expect(page.getByRole('button', { name: 'Al azar' })).toHaveCount(0);
  await expect(page.getByLabel('Nombre', { exact: true })).not.toHaveValue('');
  await page.getByRole('group', { name: 'Sexo' }).getByRole('button', { name: 'Hombre' }).click();
  await page.getByLabel('Nombre', { exact: true }).fill('Bruno');
  await parteDe(page, 'Familia');
  await page.getByRole('button', { name: 'Familia acomodada' }).click();
  await parteDe(page, 'Carácter');
  await page.getByLabel(/^Carisma/).fill('90');
  await sinDesbordes(page);
  await parteDe(page, 'Talento');
  await foto('39-crear-talentos');
  await parteDe(page, 'Aspecto');
  await page.getByRole('group', { name: 'Estilo de vestir' }).getByRole('button', { name: 'Clásico' }).click();
  await sinDesbordes(page);
  await page.getByRole('button', { name: 'Nacer' }).click();
  await expect(page.locator('.placa h1')).toContainText(/^Bruno /);
  await expect(page.getByText('Has llegado a una casa donde el dinero no es un problema.')).toBeVisible();
  for (let i = 0; i < 6; i++) await unAnio(page);
  await libre(page);
  await imagen(page);
  await expect(page.getByText(/Podrás teñirte el pelo/)).toBeVisible();
  await expect(page.getByRole('button', { name: 'Cambiar de imagen' })).toBeDisabled();
  await page.getByRole('button', { name: 'Ropa', exact: true }).click();
  await page.getByRole('group', { name: 'Estilo de vestir' }).getByRole('button', { name: 'Deportivo' }).click();
  await reveladas(page);
  await foto('40-imagen');
  await sinDesbordes(page);
  await page.getByRole('button', { name: 'Cambiar de imagen' }).click();
  await expect(page.getByRole('button', { name: 'Cambiar de imagen' })).toBeDisabled();
  await ir(page, 'Perfil');
  await desplegar(page, 'Carácter');
  for (const x of ['Apariencia', 'Inteligencia', 'Carisma', 'Disciplina', 'Creatividad', 'Condición física', 'Humor']) await expect(page.locator('.caracter').getByRole('meter', { name: x })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Tu talento' })).toBeVisible();
  await expect(page.getByText('Tus capacidades')).toHaveCount(0);
  await foto('41-caracter');
  await sinDesbordes(page);
  await desplegar(page, 'Diario');
  await expect(page.getByText(/^Has cambiado de imagen: la forma de vestir/)).toBeVisible();
});

test('la gente del pasado, los sitios de siempre y seguir la vida con un hijo', async ({ page }, info) => {
  const foto = (nombre: string) => page.screenshot({ path: `pruebas/resultados/${info.project.name}-${nombre}.png`, fullPage: true });
  await page.evaluate((texto) => localStorage.setItem('mi-vida-1', texto), fs.readFileSync('pruebas/partidas/v12.json', 'utf8'));
  await page.reload();
  await continuar(page);
  await libre(page);
  const menu = page.getByRole('navigation', { name: 'Principal' });
  await ir(page, 'Gente');
  await gente(page, 'Otros');
  const pasado = page.locator('.del-pasado');
  await expect(pasado.getByRole('heading', { name: /Gente de tu pasado/ })).toBeVisible();
  await expect(pasado.locator('.listado > li')).toHaveCount(6);
  // En el móvil, la barra de abajo tapa lo que queda justo en el borde.
  await pasado.getByRole('button', { name: /Ver a los/ }).evaluate((x) => x.scrollIntoView({ block: 'center' }));
  await pasado.getByRole('button', { name: /Ver a los/ }).click();
  await pasado.locator('details summary').first().click();
  await pasado.scrollIntoViewIfNeeded();
  await sinDesbordes(page);
  await foto('40-pasado');
  await pasado.getByLabel('Buscar por nombre, sitio o ciudad').fill('zzzz');
  await expect(pasado.getByText('No recuerdas a nadie así')).toBeVisible();
  await pasado.getByLabel('Buscar por nombre, sitio o ciudad').fill('');
  await page.removeLocatorHandler(page.locator('dialog.cuadro:not(.decidir)'));
  await pasado.getByRole('button', { name: /^Escribir a/ }).first().click();
  await expect(page.locator('dialog.cuadro:not(.decidir)').getByText(/Has (vuelto a hablar con|escrito a) /)).toBeVisible();
  await cerrarCuadros(page);
  await page.addLocatorHandler(page.locator('dialog.cuadro:not(.decidir)'), async () => { await cerrarCuadros(page); });
  // La ficha de alguien enseña su vida y su gente.
  if (await page.getByRole('button', { name: 'Volver', exact: true }).count()) { await foto('41-reencuentro'); await page.getByRole('button', { name: 'Volver', exact: true }).click(); }
  await page.locator('.lista .tarjeta').first().click();
  await desplegar(page, 'Su vida');
  await reveladas(page);
  await sinDesbordes(page);
  await foto('42-ficha');

  await ir(page, 'Actividades');
  await page.getByRole('button', { name: 'Planes', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Tus sitios de siempre' })).toBeVisible();
  await page.locator('.sitios').scrollIntoViewIfNeeded();
  await sinDesbordes(page);
  await foto('43-sitios');

  await ir(page, 'Este año');
  await hastaElFinal(page);
  await expect(page.getByRole('heading', { name: 'La historia puede seguir' })).toBeVisible();
  await reveladas(page);
  await sinDesbordes(page);
  await foto('44-sucesion');
  await page.getByRole('button', { name: /^Seguir con/ }).first().click();
  await expect(envejecer(page)).toBeVisible();
  await expect(page.getByText(/A partir de aquí, la historia es la tuya/)).toBeVisible();
  await reveladas(page);
  await foto('45-heredero');
  await ir(page, 'Perfil');
  await desplegar(page, 'Quienes vinieron antes');
  await expect(page.getByRole('heading', { name: 'Quienes vinieron antes' })).toBeVisible();
  await page.locator('.antepasados summary').first().click();
  await sinDesbordes(page);
  await foto('46-antepasados');
  for (const apartado of ['Gente', 'Trabajo', 'Dinero']) { await ir(page, apartado); await sinDesbordes(page); }
  await ir(page, 'Este año');
  for (let i = 0; i < 3 && await envejecer(page).count(); i++) await unAnio(page);
  // Y se guarda y se recupera.
  await libre(page);
  await page.getByRole('button', { name: 'Guardar', exact: true }).click();
  await page.getByRole('dialog').getByRole('button', { name: /Ranura 1/ }).click();
  await expect(page.getByText('Partida guardada en la ranura 1')).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem('mi-vida-1')!.length)).toBeLessThan(400_000);
  await page.reload();
  await continuar(page);
  await expect(menu).toBeVisible();
});

test('de cada persona se ve su familia y su trabajo, y salen los nietos y los sobrinos', async ({ page }, info) => {
  const foto = (nombre: string) => page.screenshot({ path: `pruebas/resultados/${info.project.name}-${nombre}.png`, fullPage: true });
  await page.evaluate((texto) => localStorage.setItem('mi-vida-1', texto), fs.readFileSync('pruebas/partidas/v13.json', 'utf8'));
  await page.reload();
  await continuar(page);
  await ir(page, 'Gente');
  for (const [grupo, cual] of [['Nietos', /niet[oa]/i], ['Sobrinos', /sobrin[oa]/i]] as const) {
    const seccion = page.locator('section', { has: page.getByRole('heading', { name: new RegExp(`^${grupo}`) }) });
    await expect(seccion.locator('.tarjeta').first()).toContainText(cual);
  }
  await reveladas(page);
  await sinDesbordes(page);
  if (info.project.name === 'pc') expect(await page.evaluate(() => document.documentElement.scrollHeight - innerHeight)).toBeLessThanOrEqual(0);
  await foto('47-familia');
  await gente(page, 'Otros');
  await expect(page.locator('.del-pasado').getByText(/(Casad[oa]|Vive) con|Sin pareja/).first()).toBeVisible();
  // Alguien que no es de la familia y tiene la suya.
  if (!(await page.locator('.tarjeta', { hasText: /(Casad[oa]|Con pareja), \d hij/ }).count())) await gente(page, 'Amigos');
  await page.locator('section', { has: page.getByRole('heading', { name: /^(Conocidos|Del trabajo)/ }) }).locator('.tarjeta', { hasText: /(Casad[oa]|Con pareja), \d hij/ }).first().click();
  await desplegar(page, 'Su gente');
  await expect(page.getByText(/^Su (marido|mujer|pareja), \d+ años/)).toBeVisible();
  await expect(page.getByText(/^Su hij[oa], /).first()).toBeVisible();
  await sinDesbordes(page);
  await foto('48-su-familia');
});

test('relaciones por dentro: pareja, boda, convivencia, exes y adopción', async ({ page }, info) => {
  const foto = (nombre: string) => page.screenshot({ path: `pruebas/resultados/${info.project.name}-${nombre}.png`, fullPage: true });
  // Una partida preparada: treinta y tantos años, pareja, prometidos y una relación anterior.
  await page.evaluate((texto) => localStorage.setItem('mi-vida-1', texto), fs.readFileSync('pruebas/partidas/pareja.json', 'utf8'));
  await page.reload();
  await continuar(page);
  const dialogo = page.getByRole('dialog');
  const grupo = (nombre: string) => page.locator('section', { has: page.getByRole('heading', { name: new RegExp(`^${nombre}`) }) });
  await ir(page, 'Gente');
  await gente(page, 'Otros');
  await expect(grupo('Exes').locator('.tarjeta').first()).toBeVisible();
  await gente(page, 'Familia');
  await page.getByRole('button', { name: 'Adoptar un hijo' }).click();
  await expect(dialogo.getByText(/La espera suele ser/)).toBeVisible();
  await foto('48-adoptar');
  await dialogo.getByRole('button', { name: 'Cancelar' }).click();
  await grupo('Pareja').locator('.tarjeta').first().click();
  await expect(page.getByRole('meter', { name: 'Confianza' })).toBeVisible();
  await verTodas(page);
  await expect(page.getByRole('group', { name: 'Vuestra relación' })).toBeVisible();
  await reveladas(page);
  await sinDesbordes(page);
  await foto('49-pareja');
  await page.getByRole('button', { name: 'Organizar la boda' }).click();
  await dialogo.getByRole('button', { name: 'Tradicional' }).click();
  await dialogo.getByLabel('Lugar').selectOption('finca');
  await dialogo.getByRole('button', { name: 'Régimen mixto' }).click();
  await foto('50-boda');
  await dialogo.getByRole('button', { name: 'Casarse' }).click();
  await expect(page.getByText(/^Os casasteis en \d+\. Régimen mixto/)).toBeVisible();
  // Lo primero, la luna de miel.
  await expect(decision(page)).toContainText('luna de miel');
  await decision(page).scrollIntoViewIfNeeded();
  await foto('50-luna');
  await libre(page);
  await page.getByRole('button', { name: 'Te encargas tú' }).click();
  await expect(page.getByRole('button', { name: 'Te encargas tú' })).toHaveAttribute('aria-pressed', 'true');
  // Las decisiones serias se confirman.
  await page.getByRole('button', { name: 'Pedir el divorcio' }).click();
  await dialogo.getByRole('button', { name: 'Cancelar' }).click();
  await page.getByRole('button', { name: 'Volver', exact: true }).click();
  await gente(page, 'Otros');
  await grupo('Exes').locator('.tarjeta').first().click();
  await verTodas(page);
  await page.getByRole('button', { name: /^Bloquear/ }).click();
  await dialogo.getByRole('button', { name: /^Bloquear/ }).click();
  await expect(page.getByText(/^Has bloqueado a .+ No puede escribirte/)).toBeVisible();
  await expect(page.getByRole('button', { name: /^Desbloquear/ })).toBeEnabled();
  await sinDesbordes(page);
  await foto('51-ex');
});

const abrirPartida = async (page: Page, nombre: string) => {
  await page.evaluate((texto) => localStorage.setItem('mi-vida-1', texto), fs.readFileSync(`pruebas/partidas/${nombre}.json`, 'utf8'));
  await page.reload();
  await continuar(page);
};

test('estudios por dentro: acciones del curso, cambio de centro y cursos', async ({ page }, info) => {
  await abrirPartida(page, 'estudiante');
  await ir(page, 'Trabajo');
  await expect(page.getByRole('heading', { name: 'Qué puedes hacer este curso' })).toBeVisible();
  const accion = page.getByRole('button', { name: /Estudiar por tu cuenta/ });
  await accion.click();
  await accion.click();
  await expect(accion).toBeDisabled();
  await page.getByText('De qué depende tu nota').click();
  await expect(page.getByText('Lo que has preparado este curso')).toBeVisible();
  await page.getByRole('button', { name: 'Cambiar de centro' }).click();
  await expect(page.getByRole('button', { name: /Otro centro público/ })).toBeVisible();
  await desplegar(page, 'Cursos sueltos');
  await page.getByRole('button', { name: /Ver los \d+ cursos/ }).click();
  await reveladas(page);
  await sinDesbordes(page);
  await page.screenshot({ path: `pruebas/resultados/${info.project.name}-60-estudios.png`, fullPage: true });
});

test('salud por dentro: bienestar, pruebas, seguro, lesión y dependencias', async ({ page }, info) => {
  await abrirPartida(page, 'salud');
  await ir(page, 'Salud');
  await expect(page.getByRole('heading', { name: 'Cómo estás por dentro' })).toBeVisible();
  await reveladas(page);
  await sinDesbordes(page);
  await page.screenshot({ path: `pruebas/resultados/${info.project.name}-61-salud.png`, fullPage: true });
  const rehabilitacion = page.getByRole('button', { name: /Ir a rehabilitación/ }).first();
  await rehabilitacion.click();
  await page.getByRole('button', { name: /Escribir cómo te sientes/ }).click();
  await page.getByRole('button', { name: /Estudio genético/ }).click();
  await expect(page.getByRole('heading', { name: 'Lo que has heredado' })).toBeVisible();
  await page.getByRole('button', { name: 'Cada año' }).click();
  await page.getByRole('button', { name: 'Seguro completo' }).click();
  await expect(page.getByText(/te sale a la cuarta parte/)).toBeVisible();
  await page.getByRole('button', { name: /Reducir poco a poco/ }).first().click();
  await reveladas(page);
  await sinDesbordes(page);
});

test('trabajo a fondo, por tu cuenta, ejército, política y catálogo de oficios', async ({ page }, info) => {
  const foto = (nombre: string) => page.screenshot({ path: `pruebas/resultados/${info.project.name}-${nombre}.png`, fullPage: true });
  await page.evaluate((texto) => localStorage.setItem('mi-vida-1', texto), fs.readFileSync('pruebas/partidas/v16.json', 'utf8'));
  await page.reload();
  await continuar(page);
  await libre(page);
  await ir(page, 'Trabajo');
  const partes = page.getByRole('group', { name: 'Partes de la vida profesional' });
  await partes.getByRole('button', { name: 'Trabajo' }).click();
  await desplegar(page, 'Condiciones y ambiente');
  await page.getByText('Tus condiciones').click();
  await expect(page.getByText('Vacaciones', { exact: true })).toBeVisible();
  await page.getByText('Qué te gusta y qué no').click();
  await reveladas(page);
  await sinDesbordes(page);
  await foto('60-condiciones');
  await page.getByRole('button', { name: /^Proponer una mejora/ }).click();
  await expect(page.locator('.lo-ultimo').or(decision(page)).first()).toBeVisible();
  await libre(page);

  await partes.getByRole('button', { name: 'Otros caminos' }).click();
  const caminos = page.getByRole('group', { name: 'Otros caminos' });
  await caminos.getByRole('button', { name: 'Política' }).click();
  await expect(page.getByRole('heading', { name: 'Los partidos' })).toBeVisible();
  await expect(page.getByText('Tu partido', { exact: true })).toBeVisible();
  await sinDesbordes(page);
  await foto('61-politica');
  await page.getByRole('button', { name: /^Ir a las reuniones/ }).click();
  await libre(page);
  await caminos.getByRole('button', { name: 'Ejército' }).click();
  await expect(page.getByRole('heading', { name: 'El ejército' })).toBeVisible();
  await sinDesbordes(page);
  await foto('62-ejercito');
  await caminos.getByRole('button', { name: 'Por tu cuenta' }).click();
  await sinDesbordes(page);
  await foto('63-cuenta');
  const empezar = page.getByRole('button', { name: /^Empezar a ratos/ });
  if (await empezar.count()) {
    await empezar.first().click();
    await expect(page.getByRole('heading', { name: 'Tus precios' })).toBeVisible();
    await page.getByRole('group', { name: 'Tus precios' }).getByRole('button').last().click();
    await sinDesbordes(page);
    await foto('64-agenda');
  }
  await partes.getByRole('button', { name: 'Oficios' }).click();
  await sinDesbordes(page);
  await foto('65-oficios');
  await envejecer(page).click();
});

for (const [partida, titulo, boton] of [['autonomo', 'Tus precios', 'Dejarlo'], ['militar', 'Qué puedes hacer', 'Dejar el ejército']] as const) {
  test(`otros caminos por dentro: ${partida}`, async ({ page }, info) => {
    await page.evaluate((texto) => localStorage.setItem('mi-vida-1', texto), fs.readFileSync(`pruebas/partidas/${partida}.json`, 'utf8'));
    await page.reload();
    await continuar(page);
    await libre(page);
    await ir(page, 'Trabajo');
    await page.getByRole('group', { name: 'Partes de la vida profesional' }).getByRole('button', { name: 'Otros caminos' }).click();
    await expect(page.getByRole('heading', { name: titulo })).toBeVisible();
    await reveladas(page);
    await sinDesbordes(page);
    const hoja = page.locator('.contenido');
    await hoja.evaluate((x) => { x.style.height = 'auto'; x.style.overflow = 'visible'; });
    await page.screenshot({ path: `pruebas/resultados/${info.project.name}-66-${partida}.png`, fullPage: true });
    await page.getByRole('button', { name: boton, exact: true }).first().click();
    await page.getByRole('dialog').getByRole('button', { name: boton, exact: true }).click();
    await expect(page.getByRole('button', { name: boton, exact: true })).toHaveCount(0);
  });
}

/** Una de las cuatro partes de vivir del deporte. */
const parteDeporte = (page: Page, nombre: string | RegExp) => page.getByRole('group', { name: 'Partes de tu deporte' }).getByRole('button', { name: nombre }).click();

test('deporte: tu carrera, entrenar, competiciones y ficha de un club', async ({ page }, info) => {
  const foto = (nombre: string) => page.screenshot({ path: `pruebas/resultados/${info.project.name}-${nombre}.png`, fullPage: true });
  await page.evaluate((texto) => localStorage.setItem('mi-vida-1', texto), fs.readFileSync('pruebas/partidas/v17.json', 'utf8'));
  await page.reload();
  await continuar(page);
  await libre(page);
  // Quien vive del deporte lo tiene todo en Trabajo; en Actividades solo se le lleva allí.
  await ir(page, 'Actividades');
  await page.getByRole('group', { name: 'Partes de las actividades' }).getByRole('button', { name: 'Deporte' }).click();
  await page.getByRole('button', { name: 'Ir a tu trabajo' }).click();
  await expect(page.getByRole('heading', { name: 'Tus números' })).toBeVisible();
  await sinDesbordes(page);
  await foto('70-deporte');
  await parteDeporte(page, 'Tu club');
  await expect(page.getByRole('heading', { name: 'Quién juega en tu puesto' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Tu vestuario' })).toBeVisible();
  await sinDesbordes(page);
  await parteDeporte(page, 'Entrenar');
  await expect(page.getByRole('heading', { name: 'Entrenamiento físico' })).toBeVisible();
  await sinDesbordes(page);
  // Cada habilidad se entrena por separado, gratis y una vez al año.
  const entrenar = page.getByRole('button', { name: /^Entrenar / }), una = entrenar.first();
  if (await una.isEnabled()) { await una.click(); await libre(page); await expect(una).toBeDisabled(); await expect(una).toHaveText('Hecho'); }
  await parteDeporte(page, 'El mundo');
  await expect(page.getByRole('heading', { name: 'Premios a tu alcance' })).toBeVisible();
  await sinDesbordes(page);
  await page.getByRole('button', { name: 'Otros deportes', exact: true }).click();
  for (const que of ['NBA', 'Copas y Europa', 'Tenis', 'Boxeo', 'Premios', 'Premier League']) { await page.getByRole('button', { name: que, exact: true }).click(); await sinDesbordes(page); }
  await page.locator('.tabla button.club').first().click();
  await expect(page.getByRole('dialog').getByRole('heading', { name: 'Plantilla' })).toBeVisible();
  await sinDesbordes(page);
  await foto('71-club');
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Envejecer un año' }).click();
  await expect(decision(page).or(page.getByRole('heading', { name: 'Este año' })).first()).toBeVisible();
  await expect(page.getByText('24 años', { exact: false }).first()).toBeVisible();
  await libre(page);
});

test('la selección y el dopaje: torneo, lo jugado con tu país, control y sanción', async ({ page }, info) => {
  const foto = async (nombre: string) => { await reveladas(page); await page.screenshot({ path: `pruebas/resultados/${info.project.name}-${nombre}.png`, fullPage: true }); };
  const abrir = async (partida: string) => { await page.evaluate((texto) => localStorage.setItem('mi-vida-1', texto), fs.readFileSync(`pruebas/partidas/${partida}.json`, 'utf8')); await page.reload(); await continuar(page); };
  const deporte = async () => { await cerrarCuadros(page); await libre(page); await cerrarCuadros(page); await ir(page, 'Actividades'); await page.getByRole('group', { name: 'Partes de las actividades' }).getByRole('button', { name: 'Deporte' }).click(); const pro = page.getByRole('button', { name: 'Ir a tu trabajo' }); if (await pro.count()) { await pro.click(); for (const x of [/^Selección de/, /^Entrenamiento/, /^Doparte/, /^Tu sanción/, /^Tu historial/]) { const b = page.locator('.plegable > h2 > button').filter({ hasText: x }); if (await b.count() && await b.getAttribute('aria-expanded') === 'false') await b.click(); } } };
  await abrir('seleccion');
  await expect(decision(page).getByText('Vas convocado con tu país')).toBeVisible();
  await sinDesbordes(page);
  await foto('72-convocatoria');
  await decision(page).getByRole('button', { name: /^Darlo todo/ }).click();
  await deporte();
  await expect(page.getByRole('heading', { name: /^Selección de/ })).toBeVisible();
  await page.getByText('Próximos torneos').click();
  await page.getByText('Cómo fue').first().click();
  await sinDesbordes(page);
  await page.locator('.contenido').evaluate((x) => { x.style.height = 'auto'; x.style.overflow = 'visible'; });
  await foto('73-seleccion');
  await page.getByRole('button', { name: 'Dejar la selección' }).click();
  await expect(page.getByRole('button', { name: 'Volver a la selección' })).toBeVisible();
  await page.getByRole('button', { name: /^Doparte,/ }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Doparte', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Ya lo has hecho este año' })).toBeDisabled();
  await page.getByRole('button', { name: 'Competiciones' }).click();
  await page.getByRole('button', { name: 'Selecciones y Juegos', exact: true }).click();
  await sinDesbordes(page);
  await foto('74-torneos');

  await abrir('control');
  await expect(decision(page).getByRole('button')).toHaveCount(4);
  await sinDesbordes(page);
  await foto('75-control');
  await page.removeLocatorHandler(page.locator('dialog.cuadro:not(.decidir)'));
  await decision(page).getByRole('button', { name: /^Confesar/ }).click();
  await expect(page.getByRole('dialog', { name: 'Sanción por dopaje' })).toBeVisible();
  await foto('76-sancion');
  await deporte();
  if (await page.getByRole('group', { name: 'Partes de tu deporte' }).count()) await parteDeporte(page, 'Entrenar');
  await expect(page.getByText('Tu sanción').first()).toBeVisible();
  await sinDesbordes(page);
});

test('redes sociales: abrir cuenta, publicar, cobrar y colaborar', async ({ page }, info) => {
  const foto = async (nombre: string) => { await reveladas(page); await page.screenshot({ path: `pruebas/resultados/${info.project.name}-redes-${nombre}.png`, fullPage: true }); }, fuera: string[] = [];
  page.on('request', (r) => { if (!/^(http:\/\/localhost|data:|blob:)/.test(r.url())) fuera.push(r.url()); });
  await abrirPartida(page, 'v21');
  { await cerrarCuadros(page); while (await decision(page).count()) await responder(page); }
  await ir(page, 'Redes sociales');
  const redes = page.getByRole('group', { name: 'Plataformas' });
  await expect(redes.getByRole('button')).toHaveCount(7);
  await expect.poll(() => redes.locator('img').evaluateAll((x) => x.every((i) => (i as HTMLImageElement).complete && (i as HTMLImageElement).naturalWidth > 0))).toBe(true);

  await redes.getByRole('button', { name: 'TikTok' }).click();
  const usuario = page.getByLabel('Nombre de usuario');
  await usuario.fill('no vale!');
  await expect(page.getByRole('button', { name: 'Crear cuenta' })).toBeDisabled();
  await usuario.fill('cuenta.nueva');
  await page.getByRole('button', { name: 'Un gato' }).click();
  await page.getByRole('button', { name: 'Rosa', exact: true }).click();
  await foto('1-abrir');
  await sinDesbordes(page);
  await page.getByRole('button', { name: 'Crear cuenta' }).click();
  await expect(page.getByText('@cuenta.nueva', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Humor' }).click();
  await page.getByRole('button', { name: /^Publicar vídeo/ }).click();
  await expect(page.locator('.resultado-red')).toContainText('Visualizaciones');
  await expect(page.locator('.resultado-red')).not.toContainText('Has ganado');
  await expect(page.getByText('TikTok no paga nada por publicar')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Promociones' })).toBeVisible();
  await expect(page.getByText('Este año se lleva')).toHaveCount(0);
  await libre(page);

  // La cuenta con ingresos cobra en el momento.
  await redes.getByRole('button', { name: 'Twitch' }).click();
  await page.getByRole('button', { name: /^Hacer un directo/ }).click();
  await expect(page.locator('.resultado-red')).toContainText('Has ganado');
  await expect(page.locator('.resultado-red')).toContainText('Máximo a la vez');
  await foto('2-resultado');
  await sinDesbordes(page);
  await libre(page);
  await page.getByRole('button', { name: /^Proponer una colaboración/ }).first().click();
  await expect(page.locator('.lo-ultimo').first()).toBeVisible();
  await libre(page);
  await page.getByRole('button', { name: 'Editar perfil' }).click();
  await page.getByLabel('Nombre que se ve').fill('Mi canal');
  await page.getByRole('button', { name: 'Guardar cambios' }).click();
  await expect(page.getByRole('heading', { name: 'Mi canal' })).toBeVisible();
  await page.getByText('Año a año').click();
  await page.getByText('Tus últimas publicaciones').click();
  await foto('3-estadisticas');
  await sinDesbordes(page);
  await page.getByRole('button', { name: 'Abandonar esta cuenta' }).click();
  await page.getByRole('button', { name: 'Abandonar', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Volver a publicar' })).toBeVisible();

  // La fama no se enseña hasta que la hay.
  await expect(page.getByRole('meter', { name: 'Fama' })).toHaveCount(0);
  expect(fuera).toEqual([]);
});

test('noticias: apartado, ámbitos y archivo', async ({ page }, info) => {
  const foto = async (nombre: string) => { await reveladas(page); await page.screenshot({ path: `pruebas/resultados/${info.project.name}-noticias-${nombre}.png`, fullPage: true }); }, fuera: string[] = [];
  page.on('request', (r) => { if (!/^(http:\/\/localhost|data:|blob:)/.test(r.url())) fuera.push(r.url()); });
  await abrirPartida(page, 'v22');
  { await cerrarCuadros(page); while (await decision(page).count()) await responder(page); }
  await ir(page, 'Noticias');
  await expect(page.getByRole('heading', { name: /^Noticias de \d+/ })).toBeVisible();
  await expect(page.getByRole('heading', { name: /^Así está / })).toBeVisible();
  await foto('1-todas');
  await sinDesbordes(page);
  const ambitos = page.getByRole('group', { name: 'Ámbito de las noticias' });
  for (const x of ['Local', 'Nacional', 'Internacional', 'Mundial']) {
    await ambitos.getByRole('button', { name: x, exact: true }).click();
    for (const t of await page.locator('.titulares small b').allTextContents()) expect(t).toBe(x);
    await sinDesbordes(page);
  }
  await ambitos.getByRole('button', { name: 'Todas' }).click();
  const antes = await page.locator('.archivo').count();
  await page.getByRole('button', { name: 'Ver más años' }).click();
  expect(await page.locator('.archivo').count()).toBeGreaterThan(antes);
  if (info.project.name === 'pc') for (const ancho of [910, 1180, 1340, 1560]) { await page.setViewportSize({ width: ancho, height: 800 }); await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth), { message: `Ancho ${ancho}` }).toBeLessThanOrEqual(0); }
  await ir(page, 'Este año');
  await foto('2-anio');
  expect(fuera).toEqual([]);
});

test('normas del país: se ven, y se puede aprender por tu cuenta', async ({ page }, info) => {
  await abrirPartida(page, 'afganistan');
  { await cerrarCuadros(page); while (await decision(page).count()) await responder(page); }
  await ir(page, 'Perfil');
  await desplegar(page, 'Lugar');
  await expect(page.getByRole('heading', { name: 'Normas que limitan la vida aquí' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Aprender por tu cuenta' })).toBeVisible();
  await reveladas(page);
  await page.screenshot({ path: `pruebas/resultados/${info.project.name}-normas.png`, fullPage: true });
  await sinDesbordes(page);
  await page.getByRole('button', { name: /^Estudiar por internet/ }).click();
  await expect(page.getByRole('button', { name: /^Estudiar por internet/ })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('button', { name: 'Hablar con tu familia de ir a otro país' })).toBeVisible();
});

test('eliminar una partida pregunta antes y deja la ranura vacía', async ({ page }, info) => {
  await nacer(page);
  await page.getByRole('button', { name: 'Guardar' }).click();
  await page.getByRole('button', { name: /Ranura 1/ }).click();
  await expect(page.getByText('Partida guardada en la ranura 1')).toBeVisible();
  await page.reload();
  await page.getByRole('button', { name: 'Iniciar' }).click();
  await page.getByRole('button', { name: 'Continuar partida' }).click();
  const quitar = page.getByRole('button', { name: 'Eliminar la partida de la ranura 1' });
  await expect(quitar).toBeVisible();
  await page.screenshot({ path: `pruebas/resultados/${info.project.name}-eliminar-1.png`, fullPage: true });
  await sinDesbordes(page);
  await quitar.click();
  await expect(page.getByRole('heading', { name: /^¿Eliminar la partida de/ })).toBeVisible();
  await page.screenshot({ path: `pruebas/resultados/${info.project.name}-eliminar-2.png`, fullPage: true });
  await page.getByRole('dialog').getByRole('button', { name: 'Cancelar' }).click();
  await expect(quitar).toBeVisible();
  await quitar.click();
  await page.getByRole('dialog').getByRole('button', { name: 'Eliminar' }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(quitar).toHaveCount(0);
  await page.reload();
  await page.getByRole('button', { name: 'Iniciar' }).click();
  await expect(page.getByRole('button', { name: 'Nueva partida' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Continuar partida' })).toHaveCount(0);
});

test('justicia: detención, abogado, prisión y apartado de delitos', async ({ page }, info) => {
  const foto = async (nombre: string) => { await reveladas(page); await page.screenshot({ path: `pruebas/resultados/${info.project.name}-justicia-${nombre}.png`, fullPage: true }); };
  await abrirPartida(page, 'detenido');
  await expect(decision(page).getByRole('button')).toHaveCount(4);
  await foto('1-abogados');
  await sinDesbordes(page);
  await decision(page).locator('button:enabled').first().click();
  await decision(page).getByRole('button', { name: /^Reconocer/ }).click();
  { await cerrarCuadros(page); while (await decision(page).count()) await responder(page); }
  await page.getByRole('button', { name: /^Cumples una condena/ }).click();
  await expect(page.getByRole('heading', { name: 'Estás en prisión' })).toBeVisible();
  await page.getByRole('button', { name: /^Trabajar en el taller/ }).click();
  await expect(page.getByRole('button', { name: /^Trabajar en el taller/ })).toHaveAttribute('aria-pressed', 'true');
  await foto('2-prision');
  await sinDesbordes(page);

  await abrirPartida(page, 'v22');
  { await cerrarCuadros(page); while (await decision(page).count()) await responder(page); }
  await ir(page, 'Actividades');
  await page.getByRole('button', { name: 'Justicia', exact: true }).click();
  if (await page.getByRole('button', { name: 'Delitos', exact: true }).count()) await page.getByRole('button', { name: 'Delitos', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Saltarte la ley' })).toBeVisible();
  await page.getByRole('button', { name: 'Agresiones' }).click();
  await foto('3-delitos');
  await sinDesbordes(page);
  await page.getByRole('button', { name: 'Elegir: Amenazar a alguien' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Elegir a alguien' }).click();
  await expect(page.getByRole('dialog').getByRole('combobox', { name: 'Persona' })).toBeVisible();
  await foto('4-elegir');
  await page.getByRole('dialog').getByRole('button', { name: 'Hacerlo' }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.locator('.lo-ultimo, .decision').first()).toBeVisible();
});

test('vida de colegio: el patio, el acoso y las travesuras', async ({ page }, info) => {
  const foto = async (nombre: string) => { await reveladas(page); await page.screenshot({ path: `pruebas/resultados/${info.project.name}-novedades-${nombre}.png`, fullPage: true }); };
  await abrirPartida(page, 'colegial');
  await ir(page, 'Trabajo');
  await page.getByRole('button', { name: 'Estudios', exact: true }).click();
  await expect(page.getByRole('heading', { name: /se mete contigo$/ })).toBeVisible();
  await foto('1-patio');
  await sinDesbordes(page);
  await page.getByRole('button', { name: 'Hacerlo: Contarlo en casa' }).click();
  await libre(page);
  await page.getByRole('button', { name: 'Hacerlo: Pasar notitas en clase' }).click();
  await expect(page.getByRole('button', { name: 'Hacerlo: Pasar notitas en clase' })).toBeDisabled();
  await ir(page, 'Gente');
  await expect(page.getByText(/gemel[oa]/).first()).toBeVisible();
});

test('citas, casino, botín y examen de conducir', async ({ page }, info) => {
  const foto = async (nombre: string) => { await reveladas(page); await page.screenshot({ path: `pruebas/resultados/${info.project.name}-novedades-${nombre}.png`, fullPage: true }); };
  await abrirPartida(page, 'solteria');
  await ir(page, 'Gente');
  await gente(page, 'Amigos');
  await page.getByRole('button', { name: 'Apuntarte a la aplicación' }).click();
  await foto('2-preferencias');
  await page.getByRole('dialog').getByRole('button', { name: 'Guardar' }).click();
  await page.getByRole('button', { name: 'Ver quién hay' }).click();
  await expect(page.locator('.candidatos li')).toHaveCount(4);
  await foto('3-citas');
  await page.getByRole('button', { name: /^Ver el perfil de / }).first().click();
  await expect(page.getByRole('dialog').getByRole('meter', { name: 'Apariencia' })).toBeVisible();
  await expect(page.getByRole('dialog').getByRole('meter', { name: 'Humor' })).toBeVisible();
  await sinDesbordes(page);
  await foto('3-perfil');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: 'Gente famosa' })).toHaveCount(0);
  await sinDesbordes(page);
  for (let i = 0; i < 4; i++) await page.getByRole('button', { name: /^Me gusta / }).first().click();
  const quedar = page.getByRole('button', { name: /^Quedar con / });
  if (await quedar.count()) { await quedar.first().click(); await expect(decision(page)).toBeVisible(); await foto('4-cita'); await sinDesbordes(page); for (let i = 0; i < 12 && (await decision(page).count()); i++) await responder(page); }

  await ir(page, 'Actividades');
  await page.getByRole('button', { name: 'Casino', exact: true }).click();
  await page.getByRole('button', { name: /^(Repartir|Otra mano)/ }).click();
  await foto('5-blackjack');
  await sinDesbordes(page);
  if (await page.getByRole('button', { name: 'Plantarte' }).count()) await page.getByRole('button', { name: 'Plantarte' }).click();
  // La banca descubre sus cartas antes de que se sepa quién gana.
  await expect(page.getByRole('button', { name: /^Otra mano/ })).toBeVisible({ timeout: 15_000 });
  await expect(page.locator('.tapete .fin')).toContainText(/Ganas|Empate|banca|pasado|Blackjack/);
  await page.getByRole('button', { name: 'Ruleta', exact: true }).click();
  await page.getByRole('button', { name: 'Negro', exact: true }).click();
  await page.getByRole('button', { name: /^Girar la ruleta.*negro/ }).click();
  await expect(page.getByRole('button', { name: 'Girando…' })).toBeDisabled();
  await expect(page.locator('.ruleta .fin')).toContainText('Ha salido el', { timeout: 15_000 });
  await foto('6-ruleta');
  await sinDesbordes(page);

  await page.getByRole('button', { name: 'Justicia', exact: true }).click();
  if (await page.getByRole('button', { name: 'Delitos', exact: true }).count()) await page.getByRole('button', { name: 'Delitos', exact: true }).click();
  await page.getByRole('button', { name: 'Atracos', exact: true }).click();
  await foto('7-robos');
  await sinDesbordes(page);
  await page.getByRole('button', { name: 'Elegir: Atracar una joyería' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Ir a por todo' }).click();
  await foto('8-golpe');
  await sinDesbordes(page);
  await page.getByRole('dialog').getByRole('button', { name: 'Mejor no' }).click();
  await page.getByRole('button', { name: 'Vender', exact: true }).click();
  await libre(page);

  await ayuntamiento(page, 'Carnets');
  const examen = page.getByRole('button', { name: /^Examinarte:/ }).and(page.locator(':enabled'));
  if (await examen.count()) {
    await examen.first().click();
    await foto('9-examen');
    for (let i = 1; i <= 3; i++) { await expect(page.getByText(`Pregunta ${i} de 3`)).toBeVisible(); await page.getByRole('dialog').locator('.elecciones button').first().click(); }
    await expect(page.getByRole('dialog')).toHaveCount(0);
  }
});

test('volver a las partidas, banda, demandas, vecinos y vida en prisión', async ({ page }, info) => {
  const movil = info.project.name === 'iphone', foto = (nombre: string) => page.screenshot({ path: `pruebas/resultados/${info.project.name}-calle-${nombre}.png`, fullPage: movil });
  const libre = async () => { await cerrarCuadros(page); while (await decision(page).count()) await responder(page); };

  await abrirPartida(page, 'calle');
  await libre();
  await page.screenshot({ path: `pruebas/resultados/${info.project.name}-calle-0-volver.png` });
  const volver = page.getByRole('button', { name: 'Volver al inicio' });
  await expect(volver).toBeInViewport();
  await expect(volver.getByText('Volver')).toBeVisible();
  await volver.click();
  if (await page.getByRole('button', { name: 'Continuar sin guardar' }).count()) await page.getByRole('button', { name: 'Continuar sin guardar' }).click();
  await page.getByRole('button', { name: 'Continuar partida' }).click();
  await page.locator('button.espacio').first().click();
  await libre();

  await ir(page, 'Actividades');
  await page.getByRole('button', { name: 'Justicia', exact: true }).click();
  const partes = page.getByRole('group', { name: 'Partes de Justicia' });
  await partes.getByRole('button', { name: /Banda/ }).click();
  await expect(page.getByRole('heading', { name: 'La Hermandad del Faro' })).toBeVisible();
  await foto('1-banda');
  await sinDesbordes(page);
  await partes.getByRole('button', { name: /Demandas/ }).click();
  await foto('2-demandas');
  await sinDesbordes(page);
  await ir(page, 'Gente');
  await gente(page, 'Otros');
  await expect(page.locator('.vecindad li')).toHaveCount(2);
  await page.locator('.vecindad').scrollIntoViewIfNeeded();
  await foto('3-vecinos');
  await sinDesbordes(page);

  await abrirPartida(page, 'detenido');
  await libre();
  await page.getByRole('button', { name: /^Cumples una condena/ }).click();
  await foto('4-prision');
  await sinDesbordes(page);
  await page.getByRole('button', { name: /^Hacerte respetar en el patio/ }).click();
  await libre();
  await expect(page.getByRole('heading', { name: 'Estás en prisión' })).toBeVisible();
});

test('familia real, subastas y concursos', async ({ page }, info) => {
  const movil = info.project.name === 'iphone', foto = (nombre: string) => page.screenshot({ path: `pruebas/resultados/${info.project.name}-corte-${nombre}.png`, fullPage: movil });
  const libre = async () => { await cerrarCuadros(page); while (await decision(page).count()) await responder(page); };

  await abrirPartida(page, 'corte');
  await libre();
  await ir(page, 'Trabajo');
  const palacio = page.locator('.vida-real'), aparte = (nombre: string) => palacio.getByRole('button', { name: nombre, exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Tus momentos de este año' })).toBeVisible();
  await foto('1-realeza');
  await sinDesbordes(page);
  const primero = palacio.locator('.listado button:enabled:not(.enlace-texto)').first(), acto = (await primero.getAttribute('aria-label'))!;
  await primero.click();
  await libre();
  await expect(palacio.locator('.momentos-anio li[data-hecho]')).toHaveText([acto]);
  await expect(palacio.getByRole('button', { name: acto, exact: true })).toHaveCount(0);
  for (const nombre of ['Reinar', 'La Casa', 'Tu familia']) { await aparte(nombre); await sinDesbordes(page); }
  await expect(page.getByRole('heading', { name: 'Quién hereda la corona' })).toBeVisible();
  await page.getByRole('button', { name: 'Dejar la familia real' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Cancelar' }).click();

  await ir(page, 'Dinero');
  await page.getByRole('button', { name: 'Subastas', exact: true }).click();
  await foto('2-subastas');
  await sinDesbordes(page);
  await page.getByRole('button', { name: /^Pujar por/ }).and(page.locator(':enabled')).first().click();
  await expect(page.getByRole('heading', { name: 'La puja está abierta' })).toBeVisible();
  await foto('3-puja');
  await sinDesbordes(page);
  const pujar = page.getByRole('button', { name: /^Pujar \d/ });
  for (let i = 0; i < 40 && await pujar.count(); i++) await ((await pujar.isEnabled()) ? pujar : page.getByRole('button', { name: 'Retirarte' })).click();
  await expect(page.getByRole('heading', { name: 'Tu colección' })).toBeVisible();
  await foto('4-coleccion');
  await sinDesbordes(page);

  await ir(page, 'Actividades');
  await page.getByRole('button', { name: 'Concursos', exact: true }).click();
  await foto('5-concursos');
  await sinDesbordes(page);
  let programas = 0;
  for (const nombre of ['La última respuesta', 'Fuego lento', 'La casa de al lado']) {
    const casting = page.getByRole('button', { name: `Ir al casting de ${nombre}` });
    if (!(await casting.isEnabled())) continue;
    await casting.click();
    if (await casting.count()) continue;
    programas += 1;
    await foto(`6-${nombre.slice(0, 5).trim()}`);
    await sinDesbordes(page);
    const opciones = page.locator('.respuestas-tele button:enabled, .elegir button'), sigue = page.locator('.tele-dicho .boton.principal');
    if (nombre === 'La última respuesta') { await page.getByRole('button', { name: 'Quitar dos' }).click(); await expect(page.locator('.respuestas-tele button:enabled')).toHaveCount(2); }
    for (let i = 0; i < 40 && (await sigue.count() || await opciones.count()); i++) await ((await sigue.count()) ? sigue : opciones.first()).click();
    await expect(page.getByRole('heading', { name: 'Concursos de televisión' })).toBeVisible();
  }
  expect(programas).toBeGreaterThan(1);
});

test('nacer en la familia real', async ({ page }, info) => {
  await page.goto('/');
  await nueva(page);
  await page.getByRole('button', { name: 'Vida a medida' }).click();
  await page.getByRole('button', { name: 'Familia', exact: true }).click();
  await page.getByRole('checkbox', { name: /Nacer en la familia real/ }).check();
  await expect(page.getByRole('group', { name: 'Situación de la familia' })).toHaveCount(0);
  await page.screenshot({ path: `pruebas/resultados/${info.project.name}-corte-0-crear.png` });
  await sinDesbordes(page);
});

test('el juego dibujado: ciudad, casa, escenas, álbum, trato y permiso para las redes', async ({ page }, info) => {
  const foto = (nombre: string) => page.screenshot({ path: `pruebas/resultados/${info.project.name}-dibujo-${nombre}.png`, fullPage: true });
  await abrirPartida(page, 'colegial');
  await ir(page, 'Actividades');
  const ciudad = page.getByRole('group', { name: 'Partes de las actividades' });
  await expect(ciudad.getByRole('button')).toHaveCount(18);
  await ciudad.getByRole('button', { name: 'Tu casa' }).click();
  await expect(page.getByText('Casa de tu familia')).toBeVisible();
  // Se toca una habitación, se ve qué se puede hacer y quién está en ella.
  const cocina = page.locator('.edificio').getByRole('button', { name: 'Cocina' });
  await cocina.click();
  await expect(cocina).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('button', { name: 'Probar una receta nueva' })).toBeVisible();
  await foto('0-casa');
  await sinDesbordes(page);
  await page.locator('.aqui button').first().click();
  await verTodas(page);
  await expect(page.getByRole('heading', { name: 'Conversar' })).toBeVisible();
  await reveladas(page);
  await sinDesbordes(page);
  await foto('1-trato');

  // Con 12 años las redes necesitan el sí de casa.
  await ir(page, 'Redes sociales');
  await foto('2-permiso');
  const pedir = page.getByRole('button', { name: 'Pedir permiso en casa' });
  await pedir.click();
  await expect(pedir).toHaveCount(0);
  await sinDesbordes(page);
  await foto('3-respuesta');

  // El álbum se pasa hacia atrás y cabe entero en la pantalla.
  await ir(page, 'Perfil');
  const album = page.getByRole('region', { name: 'Tu álbum' });
  await expect(album.locator('.hoja.actual .instantanea').first()).toBeVisible();
  for (const x of await album.locator('.hoja:visible > li').all()) {
    const [b, h] = [await x.boundingBox(), await album.locator('.paginas').boundingBox()];
    expect(b!.x + b!.width).toBeLessThanOrEqual(h!.x + h!.width + 4);
  }
  await foto('4-album');

  // Cada decisión ocurre en un sitio.
  await abrirPartida(page, 'detenido');
  await expect(page.locator('.decidir .lugar')).toBeVisible();
  await foto('5-escena');
  await sinDesbordes(page);
});

test('lo propio del oficio, el arte, la identidad y el origen de cada persona', async ({ page }, info) => {
  const foto = (nombre: string) => page.screenshot({ path: `pruebas/resultados/${info.project.name}-arte-${nombre}.png`, fullPage: true });
  await abrirCon(page, 'artista', (m) => { m.datos.caracter[m.protagonistaId]!.habilidades.teatro = 50; });
  await ir(page, 'Trabajo');
  await page.getByRole('group', { name: 'Partes de la vida profesional' }).getByRole('button', { name: 'Trabajo', exact: true }).click();
  const propio = page.locator('.ajuste', { has: page.getByRole('heading', { name: /^Lo propio de tu oficio/ }) });
  await expect(propio.getByRole('button')).toHaveCount(3);
  await propio.getByRole('button').first().scrollIntoViewIfNeeded();
  await propio.locator('button:enabled').first().click();
  await libre(page);
  await expect(propio.locator('button:disabled').first()).toBeVisible();
  await sinDesbordes(page);
  await foto('1-oficio');

  await page.getByRole('button', { name: 'Otros caminos', exact: true }).click();
  await page.getByRole('group', { name: 'Otros caminos' }).getByRole('button', { name: 'Deporte y espectáculo', exact: true }).click();
  await expect(page.getByText('La casa de sal').first()).toBeVisible();
  await page.getByRole('button', { name: /^Empezar en solitario/ }).click();
  await libre(page);
  await page.getByRole('button', { name: /^Canción/ }).click();
  await page.getByLabel('Título').fill('Canción de prueba');
  await page.getByRole('button', { name: 'Ponerte a ello' }).click();
  await libre(page);
  await expect(page.locator('.listado strong', { hasText: 'Canción de prueba' })).toBeVisible();
  await sinDesbordes(page);
  await foto('2-musica');
  await page.locator('.oficio-escena > .volver').click();
  await page.getByRole('button', { name: /^Dedicarme a esto: Act/ }).click();
  await libre(page);
  await expect(page.getByRole('heading', { name: 'Audiciones de este año' })).toBeVisible();
  await page.getByRole('button', { name: /^Ir a probar/ }).first().click();
  await libre(page);
  await sinDesbordes(page);
  await foto('3-audiciones');

  await ir(page, 'Perfil');
  await desplegar(page, 'Quién te gusta');
  await page.getByRole('group', { name: 'Quién te gusta' }).getByRole('button', { name: 'Las mujeres', exact: true }).click();
  await ayuntamiento(page, 'Nombre');
  await page.getByRole('button', { name: 'Cambiar de nombre' }).first().click();
  const dialogo = page.getByRole('dialog');
  await dialogo.getByLabel('Nombre').fill('Noa');
  await foto('4-nombre');
  await dialogo.getByRole('button', { name: 'Cambiar de nombre' }).click();
  await expect(page.locator('.placa h1')).toContainText('Noa');
  await imagen(page);
  await page.getByRole('button', { name: 'Tatuajes', exact: true }).click();
  await page.getByRole('button', { name: /^Tatuarte por/ }).click();
  await libre(page);
  await expect(page.getByRole('button', { name: /^Borrar el tatuaje/ })).toBeVisible();
  await page.getByRole('button', { name: 'Cirugía', exact: true }).click();
  await page.getByRole('button', { name: /^Nariz más fina/ }).click();
  await foto('5-cirugia');
  await dialogo.getByRole('button', { name: 'Pensarlo mejor' }).click();
  await sinDesbordes(page);
  await foto('6-identidad');

  await ir(page, 'Gente');
  await page.locator('.lista .tarjeta').first().click();
  await desplegar(page, 'Lugar de nacimiento');
  await desplegar(page, 'Sus estudios');
  await page.getByRole('heading', { name: 'Lugar de nacimiento' }).scrollIntoViewIfNeeded();
  await sinDesbordes(page);
  await page.screenshot({ path: `pruebas/resultados/${info.project.name}-arte-7-origen.png` });
});

test('el final de una vida, su título y la copia de seguridad', async ({ page }, info) => {
  const foto = (nombre: string) => page.screenshot({ path: `pruebas/resultados/${info.project.name}-final-${nombre}.png` });
  await abrirPartida(page, 'ultimo');
  await envejecer(page).click();
  await expect(page.getByText(/^Nace /)).toBeVisible();
  await foto('1-nace');
  await expect(page.locator('.pasa')).not.toHaveText(/^Nace /, { timeout: 6000 });
  await page.waitForTimeout(600);
  await foto('2-pasa');
  await page.getByRole('button', { name: 'Saltar' }).click();
  await expect(page.getByText(/^Aquí termina la vida de/)).toBeVisible();
  await expect(page.getByText(/Título nuevo\. Llevas 1 de \d+ títulos/)).toBeVisible();
  await expect(page.getByRole('button', { name: /^Seguir con/ }).first()).toBeVisible();
  await page.waitForTimeout(2200);
  await sinDesbordes(page);
  await foto('3-titulo');
  await page.getByRole('button', { name: 'Ver el resumen de su vida' }).click();
  await expect(page.getByRole('heading', { name: 'Su vida, paso a paso' })).toBeVisible();
  await sinDesbordes(page);
  await page.screenshot({ path: `pruebas/resultados/${info.project.name}-final-4-resumen.png`, fullPage: true });

  // Sacar la copia, volver al inicio y abrirla desde el archivo.
  await page.evaluate(() => { Object.defineProperty(navigator, 'canShare', { value: undefined, configurable: true }); });
  await page.getByRole('button', { name: 'Guardar', exact: true }).click();
  await foto('5-guardar');
  const [descarga] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Guardar en un archivo' }).click()]);
  expect(descarga.suggestedFilename()).toMatch(/^MyPath - .+\.json$/);
  const archivo = await descarga.path();
  await page.getByRole('button', { name: 'Cancelar' }).click();
  await page.getByRole('button', { name: 'Volver al inicio' }).click();
  await page.getByRole('button', { name: 'Continuar sin guardar' }).click();
  await page.locator('.titulos summary').click();
  await sinDesbordes(page);
  await page.screenshot({ path: `pruebas/resultados/${info.project.name}-final-6-titulos.png`, fullPage: true });
  const [selector] = await Promise.all([page.waitForEvent('filechooser'), page.getByRole('button', { name: 'Abrir una copia desde un archivo' }).click()]);
  await selector.setFiles({ name: 'otra.json', mimeType: 'application/json', buffer: Buffer.from('{"hola":1}') });
  await expect(page.getByRole('alert')).toContainText('no es una copia de MyPath');
  await page.locator('input[type=file]').setInputFiles(archivo);
  await expect(page.getByRole('heading', { name: 'Su vida, paso a paso' })).toBeVisible();
  await page.getByRole('button', { name: /^Seguir con/ }).first().click();
  await expect(envejecer(page)).toBeVisible();
});

test('lo importante sale en un cuadro, y cada decisión lleva su tema, su dibujo y sus datos', async ({ page }, info) => {
  await page.removeLocatorHandler(page.locator('dialog.cuadro:not(.decidir)'));
  const foto = (nombre: string) => page.screenshot({ path: `pruebas/resultados/${info.project.name}-cuadro-${nombre}.png` }), cuadro = page.locator('dialog.cuadro:not(.decidir)');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await nacer(page);
  for (let i = 0; i < 9 && !(await cuadro.count()); i++) await unAnio(page);
  await expect(cuadro.getByRole('heading')).toBeVisible();
  await expect(cuadro.locator('.categoria')).toHaveText('Educación');
  await expect(cuadro.getByText('Tipo de enseñanza')).toBeVisible();
  await sinDesbordes(page);
  await foto('1-colegio');
  // Se cierra también con el teclado.
  await page.keyboard.press('Enter');
  await expect(cuadro).toHaveCount(0);

  await abrirPartida(page, 'fichaje');
  await ir(page, 'Actividades');
  await page.getByRole('group', { name: 'Partes de las actividades' }).getByRole('button', { name: 'Deporte' }).click();
  await page.getByRole('button', { name: 'Aceptar' }).first().click();
  await expect(cuadro.locator('.equipacion')).toBeVisible();
  await expect(cuadro.getByText('Sueldo al año')).toBeVisible();
  await expect(cuadro.getByText(/^\d+ años?, hasta \d{4}$/)).toBeVisible();
  await foto('2-fichaje');
  await cerrarCuadros(page);

  await abrirPartida(page, 'embarazo');
  await expect(page.locator('#pregunta')).toHaveText('Un embarazo');
  await expect(decision(page).locator('.categoria')).toHaveText('Familia');
  await expect(decision(page).getByRole('meter').first()).toBeVisible();
  await sinDesbordes(page);
  await page.locator('#pregunta').scrollIntoViewIfNeeded();
  await foto('3-embarazo');
  await decision(page).getByRole('button', { name: /^No tener el bebé/ }).click();
  await expect(page.getByText(/Has decidido no tener el bebé/).first()).toBeVisible();
});

test('algunos centros tienen equipos deportivos, y te puedes presentar', async ({ page }, info) => {
  await page.removeLocatorHandler(page.locator('dialog.cuadro:not(.decidir)'));
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await abrirPartida(page, 'escolar');
  await ir(page, 'Trabajo');
  await page.getByRole('button', { name: 'Estudios', exact: true }).click();
  await desplegar(page, 'Equipos de tu centro');
  const boton = page.getByRole('button', { name: /^Presentarte al equipo de / });
  expect(await boton.count()).toBeGreaterThan(2);
  await sinDesbordes(page);
  await boton.first().scrollIntoViewIfNeeded();
  await page.screenshot({ path: `pruebas/resultados/${info.project.name}-equipos-1-centro.png` });
  await page.locator('button[aria-label^="Presentarte al equipo de "]:enabled').first().click();
  // Donde hay posiciones, antes se dice cuál se quiere.
  const prueba = page.getByRole('button', { name: 'Hacer la prueba', exact: true });
  if (await prueba.count()) { await page.getByRole('group', { name: 'La posición que quieres' }).getByRole('button').last().click(); await sinDesbordes(page); await page.screenshot({ path: `pruebas/resultados/${info.project.name}-equipos-1b-posicion.png` }); await prueba.click(); }
  // Te cogen, y sale el cuadro, o te quedas fuera, y lo cuenta el diario.
  const cuadro = page.locator('dialog.cuadro:not(.decidir)');
  if (await cuadro.count()) { await expect(cuadro.locator('.equipacion')).toBeVisible(); await page.screenshot({ path: `pruebas/resultados/${info.project.name}-equipos-2-dentro.png` }); await cerrarCuadros(page); }
  else { await ir(page, 'Este año'); await expect(page.getByText(/Te has presentado al equipo de/).first()).toBeVisible(); }
  await sinDesbordes(page);
});

test('al acabar el instituto se elige carrera, universidad y quién la paga', async ({ page }, info) => {
  await page.removeLocatorHandler(page.locator('dialog.cuadro:not(.decidir)'));
  const foto = (nombre: string) => page.screenshot({ path: `pruebas/resultados/${info.project.name}-uni-${nombre}.png` }), cuadro = page.locator('dialog.cuadro:not(.decidir)'), pregunta = page.locator('#pregunta');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await abrirPartida(page, 'bachiller');
  await envejecer(page).click();
  await expect(cuadro.getByRole('heading', { name: 'Has terminado Bachillerato' })).toBeVisible();
  await foto('1-terminado');
  await cerrarCuadros(page);
  for (let i = 0; i < 8 && (await pregunta.textContent()) !== '¿Y ahora qué?'; i++) { await decision(page).locator('button:enabled').first().click(); await cerrarCuadros(page); }
  await expect(decision(page).getByRole('button', { name: /^Decidir más tarde/ })).toBeVisible();
  await foto('2-que');
  await decision(page).getByRole('button', { name: /^Matricularte en la universidad/ }).click();
  await expect(pregunta).toHaveText('A la universidad');
  await sinDesbordes(page);
  await foto('3-rama');
  await decision(page).getByRole('button', { name: /^Letras/ }).click();
  await expect(pregunta).toHaveText('Elige tu carrera');
  await foto('4-carrera');
  await decision(page).getByRole('button', { name: /^Historia/ }).first().click();
  await expect(pregunta).toHaveText('Pública o privada');
  await expect(decision(page).getByRole('button', { name: /pedírselo a/ })).toBeVisible();
  await sinDesbordes(page);
  await foto('5-universidad');
  await decision(page).getByRole('button', { name: /^Universidad pública/ }).click();
  await expect(cuadro.getByText('Tipo de enseñanza')).toBeVisible();
  await foto('6-dentro');
});

test('salir de fiesta se decide paso a paso', async ({ page }, info) => {
  const foto = (nombre: string) => page.screenshot({ path: `pruebas/resultados/${info.project.name}-noche-${nombre}.png` }), pregunta = page.locator('#pregunta');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.evaluate((texto) => localStorage.setItem('mi-vida-1', texto), fs.readFileSync('pruebas/partidas/v30.json', 'utf8'));
  await page.reload();
  await continuar(page);
  await envejecer(page).click();
  await libre(page);
  await ir(page, 'Actividades');
  await page.getByRole('group', { name: 'Partes de las actividades' }).getByRole('button', { name: 'Planes' }).click();
  await page.getByRole('group', { name: 'Tipo de plan' }).getByRole('button', { name: /iesta/ }).click();
  await foto('0-planes');
  await page.getByRole('button', { name: /^Salir de fiesta/ }).click();
  await expect(pregunta).toHaveText('Esta noche se sale');
  await foto('1-con');
  await decision(page).getByRole('button', { name: /^Por tu cuenta/ }).click();
  await expect(pregunta).toHaveText('El plan de la noche');
  await sinDesbordes(page);
  await foto('2-sitio');
  await decision(page).getByRole('button', { name: /^Discoteca/ }).click();
  await expect(pregunta).toHaveText('En la puerta');
  await foto('3-puerta');
  await decision(page).getByRole('button', { name: /^Entrada VIP/ }).click();
  await expect(pregunta).toHaveText('La primera ronda');
  await sinDesbordes(page);
  await foto('4-beber');
  await decision(page).getByRole('button', { name: /^Beber bastante/ }).click();
  await expect(decision(page).locator('.categoria')).toHaveText('De fiesta');
  await foto('5-dentro');
  await libre(page);
  await expect(page.getByText(/Has pasado la noche en una discoteca/).first()).toBeVisible();
});

test('lo que haces con alguien sale en un cuadro, se pide dinero, se queda con todos y se cambia de vida', async ({ page }, info) => {
  await page.removeLocatorHandler(page.locator('dialog.cuadro:not(.decidir)'));
  const foto = (nombre: string) => page.screenshot({ path: `pruebas/resultados/${info.project.name}-trato-${nombre}.png` }), cuadro = page.locator('dialog.cuadro:not(.decidir)');
  await page.evaluate((texto) => localStorage.setItem('mi-vida-1', texto), fs.readFileSync('pruebas/partidas/con-hijos.json', 'utf8'));
  await page.reload();
  await continuar(page);
  await ir(page, 'Gente');
  await gente(page, 'Familia');
  await foto('1-familia');
  await page.getByRole('button', { name: 'Pasar tiempo con todos' }).click();
  await expect(cuadro.getByRole('heading', { name: 'Un día en familia' })).toBeVisible();
  await expect(cuadro.getByText('Os lleváis mejor')).toBeVisible();
  await foto('2-todos');
  const pildoras = page.getByRole('list', { name: 'Lo que ha cambiado' });
  await expect(pildoras).toHaveCount(0);
  await cuadro.getByRole('button', { name: 'Seguir' }).click();
  await expect(cuadro).toHaveCount(0);
  await expect(pildoras).toContainText('Felicidad');
  await page.locator('.lista').getByRole('button', { name: /(Madre|Padre), / }).first().click();
  await expect(pildoras).toHaveCount(0);
  await verTodas(page);
  await page.getByRole('button', { name: 'Darle un abrazo' }).click();
  await expect(cuadro.getByRole('heading', { name: 'Darle un abrazo' })).toBeVisible();
  await expect(cuadro).toContainText('Vuestra relación');
  await foto('3-abrazo');
  await page.keyboard.press('Escape');
  await expect(cuadro).toHaveCount(0);
  // Nada se va llenando en la ficha: queda en vuestra historia.
  await expect(page.locator('.ficha .lo-ultimo')).toHaveCount(0);
  await page.getByRole('button', { name: 'Ver menos' }).click();
  await foto('4-ficha');
  await page.getByRole('button', { name: 'Hacerle un cumplido' }).click();
  await foto('5-cumplidos');
  await page.getByRole('dialog').getByRole('button', { name: 'Decirle que te gusta cómo es' }).click();
  await expect(cuadro.getByRole('heading', { name: 'Decirle que te gusta cómo es' })).toBeVisible();
  await cuadro.getByRole('button', { name: 'Seguir' }).click();
  await page.getByRole('button', { name: 'Pedirle dinero' }).click();
  await foto('6-pedir');
  await sinDesbordes(page);
  await page.getByRole('dialog').getByRole('button', { name: /^Pedir / }).click();
  await expect(cuadro.getByRole('heading', { name: /^Te (lo da|lo presta|dice que no)$/ })).toBeVisible();
  await foto('7-dinero');
  await cuadro.getByRole('button', { name: 'Seguir' }).click();
  await ir(page, 'Perfil');
  await desplegar(page, 'Cambiar de vida');
  await foto('8-cambiar');
  await sinDesbordes(page);
  await page.getByRole('button', { name: /^Seguir con / }).first().click();
  await expect(page.getByRole('dialog')).toContainText('No podrás volver a ser');
  await foto('9-confirmar');
  await page.getByRole('dialog').getByRole('button', { name: 'Cambiar de vida' }).click();
  await expect(cuadro.getByRole('heading', { name: /^Ahora eres / })).toBeVisible();
  await foto('10-relevo');
  await cuadro.getByRole('button', { name: 'Seguir' }).click();
  await sinDesbordes(page);
  await foto('11-despues');
});

test('la portada: iniciar, nueva partida en una de las tres ranuras y continuar la que quieras', async ({ page }, info) => {
  const foto = (nombre: string) => page.screenshot({ path: `pruebas/resultados/${info.project.name}-portada-${nombre}.png` });
  await reveladas(page);
  await expect(page.getByRole('button', { name: 'Iniciar' })).toBeInViewport();
  await foto('1');
  // Sin partidas no hay nada que continuar.
  await page.getByRole('button', { name: 'Iniciar' }).click();
  await expect(page.getByRole('button', { name: 'Continuar partida' })).toHaveCount(0);
  await foto('2-sin-partidas');
  await page.evaluate((x) => { localStorage.setItem('mi-vida-1', x[0]!); localStorage.setItem('mi-vida-3', x[1]!); }, ['con-hijos', 'v13'].map((n) => fs.readFileSync(`pruebas/partidas/${n}.json`, 'utf8')));
  await page.reload();
  await page.getByRole('button', { name: 'Iniciar' }).click();
  await foto('3-menu');
  await sinDesbordes(page);
  await page.getByRole('button', { name: 'Nueva partida' }).click();
  await expect(page.locator('.espacio')).toHaveCount(3);
  await reveladas(page);
  await foto('4-nueva');
  await sinDesbordes(page);
  await page.getByRole('button', { name: /^Ranura 1/ }).click();
  await expect(page.getByRole('heading', { name: 'La ranura 1 está ocupada' })).toBeVisible();
  await foto('5-ocupada');
  await page.getByRole('button', { name: 'Cancelar' }).click();
  await page.getByRole('button', { name: 'Volver' }).click();
  await page.getByRole('button', { name: 'Continuar partida' }).click();
  await reveladas(page);
  await foto('6-continuar');
  await sinDesbordes(page);
  await page.getByRole('button', { name: /^Ranura 3/ }).click();
  await expect(page.getByRole('navigation', { name: 'Principal' })).toBeVisible();
  // Se guarda en la suya sin preguntar.
  await page.getByRole('button', { name: 'Guardar', exact: true }).click();
  await page.getByRole('button', { name: /Ranura 3, la de esta vida/ }).click();
  await expect(page.getByText('Partida guardada en la ranura 3')).toBeVisible();
});

test('cada cosa lleva su imagen: planes, aficiones, trabajos, carnés, vehículos y delitos', async ({ page }) => {
  await page.evaluate((x) => localStorage.setItem('mi-vida-1', x), fs.readFileSync('pruebas/partidas/con-hijos.json', 'utf8'));
  await page.reload();
  await continuar(page);
  const nav = page.getByRole('navigation', { name: 'Principal' }).getByRole('button'), sinImagen = page.locator('main .listado > li:not(:has(> :is(svg, img))):visible');
  const boton = (name: string) => page.locator('main').getByRole('button', { name, exact: true }).first();
  const conImagenes = async () => { await expect(page.locator('main .listado > li > :is(svg, img)').first()).toBeVisible(); await expect(sinImagen).toHaveCount(0); await sinDesbordes(page); };
  await nav.nth(2).click();
  await boton('Aficiones').click();
  await expect(page.locator('.tus-aficiones button .estampa').first()).toBeVisible();
  await expect(page.locator(':is(.tus-aficiones, .rejilla-aficiones) button:not(:has(.estampa))')).toHaveCount(0);
  for (const x of ['Planes', 'Concursos', 'Justicia', 'Inversiones']) { await boton(x).click(); await conImagenes(); }
  await nav.nth(3).click();
  await boton('Oficios').click();
  await conImagenes();
  await nav.nth(2).click();
  await boton('Compras').click();
  for (const x of ['Coches y motos', 'Barcos']) { await boton(x).click(); await conImagenes(); }
});

test('Patrimonio reúne tus cosas y los coches también se compran en Compras', async ({ page }) => {
  await page.goto('/');
  await page.evaluate((texto) => localStorage.setItem('mi-vida-1', texto), fs.readFileSync('pruebas/partidas/con-cosas.json', 'utf8'));
  await page.reload();
  await page.getByRole('button', { name: 'Iniciar' }).click();
  await page.getByRole('button', { name: 'Continuar partida' }).click();
  await page.getByRole('button', { name: /^Ranura 1/ }).click();
  await ir(page, 'Patrimonio');
  const vitrina = page.locator('.tesoros button'), cuadro = page.getByRole('dialog');
  for (const titulo of ['Casas', 'Vehículos', 'Joyas y accesorios', 'Artículos de lujo', 'Coleccionables', 'Instrumentos', 'Piezas de subasta']) await expect(page.getByRole('heading', { name: titulo })).toBeVisible();
  const habia = await vitrina.count();
  expect(await vitrina.locator('svg').count()).toBe(habia);
  // Vender algo desde aquí lo quita de la vitrina.
  await vitrina.filter({ hasText: 'Guitarra' }).click();
  await cuadro.getByRole('button', { name: /^Vender/ }).click();
  await expect(vitrina).toHaveCount(habia - 1);
  await expect(cuadro).toHaveCount(0);
  await vitrina.first().click();
  await cuadro.getByRole('button', { name: 'Alquilar, reformar o vender' }).click();
  await expect(page.getByRole('heading', { name: 'Tus casas' })).toBeVisible();
  // Y los coches, en Compras.
  await ir(page, 'Patrimonio');
  await page.getByRole('button', { name: 'Ir de compras' }).click();
  await page.getByRole('button', { name: 'Coches y motos' }).click();
  await expect(page.getByRole('group', { name: 'Dónde comprar' }).getByRole('button')).toHaveCount(3);
  await page.getByRole('group', { name: 'Qué buscas' }).getByRole('button', { name: 'Compactos' }).click();
  await page.locator('.listado').getByRole('button', { name: /^Ver / }).first().click();
  await expect(cuadro.getByRole('button', { name: 'Comprar' })).toBeVisible();
});

test('barcos, paseos, cuidados y nombre de la mascota', async ({ page }) => {
  await abrirPartida(page, 'v31');
  await ir(page, 'Patrimonio');
  const cuadro = page.locator('dialog[open]').last();
  await page.locator('section').filter({ has: page.getByRole('heading', { name: /^Barcos/ }) }).locator('.tesoros button').first().click();
  await cuadro.getByRole('button', { name: /^Baldear la cubierta/ }).click();
  await expect(cuadro.getByRole('button', { name: /^Baldear la cubierta/ })).toBeDisabled();
  await cuadro.getByRole('button', { name: /^Salir a navegar/ }).click();
  await cuadro.getByLabel('Con quién').selectOption({ index: 1 });
  await sinDesbordes(page);
  await cuadro.getByRole('button', { name: 'Salir', exact: true }).click();
  await expect(cuadro.getByRole('button', { name: /^Salir a navegar/ })).toBeVisible();
  await page.keyboard.press('Escape');
  await page.locator('.tesoros button').filter({ hasText: 'Alianza' }).first().click();
  await cuadro.getByRole('button', { name: /^Limpiar y pulir/ }).click();
  await expect(cuadro.getByRole('meter', { name: 'Estado' })).toHaveAttribute('aria-valuenow', '62');
  await page.keyboard.press('Escape');

  await ir(page, 'Actividades');
  await page.getByRole('button', { name: /^Compras/ }).first().click();
  for (const tienda of ['Barcos', 'Helicópteros y aviones']) {
    await page.getByRole('button', { name: tienda, exact: true }).click();
    await page.getByRole('group', { name: 'Dónde comprar' }).getByRole('button', { name: /^Segunda mano/ }).click();
    await page.locator('.listado').getByRole('button', { name: /^Ver / }).first().click();
    await sinDesbordes(page);
    await cuadro.getByRole('button', { name: 'Volver' }).click();
  }
  await page.getByRole('button', { name: 'Mascotas', exact: true }).click();
  await page.locator('.categorias button').first().click();
  await page.locator('.listado').getByRole('button', { name: /^Ver / }).and(page.locator(':enabled')).first().click();
  if (await cuadro.locator('.razas').count()) await cuadro.locator('.razas button').first().click();
  await cuadro.getByRole('button', { name: /^Elegir el 1/ }).click();
  await cuadro.getByLabel('Nombre').fill('Capitán Nube');
  await sinDesbordes(page);
  await cuadro.getByRole('button', { name: /^(Adoptar|Comprar)/ }).and(page.locator(':enabled')).last().click();
  await expect(page.getByText('Capitán Nube').first()).toBeVisible();
});

test('los dibujos acaban con su volumen, y en Viajes no hay mapa', async ({ page }) => {
  await abrirPartida(page, 'con-cosas');
  await ir(page, 'Actividades');
  const edificios = page.locator('.manzana .solar > svg');
  await expect.poll(() => edificios.evaluateAll((l) => l.every((x) => x.querySelector('image')?.getAttribute('href')?.startsWith('blob:'))), { timeout: 20_000 }).toBe(true);
  await page.locator('main').getByRole('button', { name: 'Viajes' }).click();
  await expect(page.getByRole('heading', { name: 'Organizar un viaje' })).toBeVisible();
  await expect(page.getByText('Has vivido en')).toHaveCount(0);
  await expect(page.getByText('Tu mundo')).toHaveCount(0);
});

test('el fondo oscuro se puede cambiar por el claro, y se recuerda', async ({ page }) => {
  const raiz = page.locator('html'), claridad = () => page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--hoja'));
  await expect(raiz).toHaveAttribute('data-fondo', 'oscuro');
  await abrirPartida(page, 'con-cosas');
  const noche = await claridad();
  await page.getByRole('button', { name: 'Fondo claro' }).click();
  await expect(raiz).toHaveAttribute('data-fondo', 'claro');
  expect(await claridad()).not.toBe(noche);
  await page.reload();
  await expect(raiz).toHaveAttribute('data-fondo', 'claro');
  await page.getByRole('button', { name: 'Iniciar' }).click();
  await page.getByRole('button', { name: 'Jugar con fondo oscuro' }).click();
  await expect(raiz).toHaveAttribute('data-fondo', 'oscuro');
  await sinDesbordes(page);
});

/** Una partida de ejemplo con lo que haga falta cambiado. */
const abrirCon = async (page: Page, nombre: string, cambia: (m: Mundo) => void) => {
  const m = deTexto(fs.readFileSync(`pruebas/partidas/${nombre}.json`, 'utf8')).mundo;
  m.datos.sucesos.pendiente = null;
  m.datos.energia.valor = 100; m.datos.energia.veces = {}; m.datos.dinero.efectivo = 90_000;
  cambia(m);
  await page.evaluate((texto) => localStorage.setItem('mi-vida-1', texto), aTexto(m));
  await page.reload();
  await continuar(page);
};
const deOficio = (oficio: string, puesto = 0) => (m: Mundo) => {
  m.datos.trabajo.empleo = { oficio, puesto, empresa: 'La Prueba', jornada: 'completa', sueldo: 36_000, desde: m.anio - 4, fijo: true, rendimiento: 78, solidez: 80, ventajas: [], turno: 'dia', horas: 38, avisos: 0 } as never;
  m.personas[m.protagonistaId]!.nacimiento.anio = m.anio - 34;
};

test('casos de cada oficio, juicios, teletrabajo y misiones', async ({ page }, info) => {
  const foto = (n: string) => page.screenshot({ path: `pruebas/resultados/${info.project.name}-oficio-${n}.png` }), dialogo = page.getByRole('dialog');
  await abrirCon(page, 'con-cosas', deOficio('programador'));
  await ir(page, 'Trabajo');
  await foto('1-trabajo');
  await page.locator('.ajuste', { hasText: 'Un caso para ti' }).locator('.elecciones button').first().click();
  await expect(dialogo.getByRole('heading', { name: 'Lo que sabes' })).toBeVisible();
  await foto('2-caso');
  await dialogo.locator('.elecciones button').first().click();
  await expect(dialogo.locator('.veredicto')).toBeVisible();
  await foto('3-resuelto');
  await dialogo.getByRole('button', { name: 'Seguir' }).click();
  await libre(page);
  await expect(page.getByText('Has resuelto el de este año')).toBeVisible();
  await desplegar(page, 'Condiciones y ambiente');
  await page.getByRole('button', { name: 'Pedir días desde casa' }).scrollIntoViewIfNeeded();
  await foto('4-donde');
  await sinDesbordes(page);
  await page.getByRole('button', { name: 'Pedir un traslado' }).click();

  await abrirCon(page, 'con-cosas', deOficio('juez'));
  await ir(page, 'Trabajo');
  await page.locator('.ajuste', { hasText: 'Tus juicios' }).locator('.elecciones button').first().click();
  await expect(dialogo.getByRole('heading', { name: 'A quién condenas' })).toBeVisible();
  await expect(dialogo.getByRole('button', { name: 'Dictar sentencia' })).toBeDisabled();
  await dialogo.locator('.elecciones button').first().click();
  await foto('5-juicio');
  await dialogo.getByRole('button', { name: 'Dictar sentencia' }).click();
  await expect(dialogo.locator('.veredicto')).toBeVisible();
  await foto('6-sentencia');
  await dialogo.getByRole('button', { name: 'Seguir' }).click();

  for (const de of ['astronauta', 'espia'] as const) {
    await abrirCon(page, 'con-cosas', (m) => { deOficio(de, 1)(m); m.datos.salud[m.protagonistaId]!.valor = 95; m.datos.misiones = { carrera: { de, desde: m.anio - 4, hechas: [], actual: null }, intento: null, antes: [] }; });
    await ir(page, 'Trabajo');
    await page.getByRole('group', { name: 'Partes de la vida profesional' }).getByRole('button', { name: 'Otros caminos' }).click();
    await foto(`7-${de}`);
    await page.getByRole('button', { name: /^Aceptar la misión/ }).and(page.locator(':enabled')).first().click();
    await expect(decision(page)).toBeVisible();
    await foto(`8-${de}-paso`);
    await sinDesbordes(page);
    for (let i = 0; i < 3; i++) await decision(page).locator('button:enabled').first().click();
  }
});

test('póker, dardos, ajedrez y el práctico del carné', async ({ page }, info) => {
  const foto = (n: string) => page.screenshot({ path: `pruebas/resultados/${info.project.name}-juegos-${n}.png` }), dialogo = page.getByRole('dialog');
  await abrirCon(page, 'pareja', (m) => { deOficio('programador')(m); m.datos.bienes.carnets = []; m.datos.bienes.examen = {}; });
  await ir(page, 'Actividades');
  await page.getByRole('button', { name: 'Casino', exact: true }).click();
  await page.getByRole('button', { name: 'Póker' }).click();
  await page.getByRole('button', { name: /^Repartir/ }).click();
  await page.locator('.cartas-poker button').nth(1).click();
  await page.locator('.tapete').scrollIntoViewIfNeeded();
  await page.waitForTimeout(1200);
  await foto('1-poker');
  await sinDesbordes(page);
  await page.getByRole('button', { name: 'Cambiar 1 carta' }).click();
  await page.getByRole('button', { name: 'Enseñar las cartas' }).click();
  await expect(page.locator('.tapete .fin')).toContainText(/Te llevas|Recuperas|Pierdes/);
  await page.waitForTimeout(1200);
  await foto('2-poker-fin');
  // Las fichas grandes están, pero solo se cogen con ese dinero.
  await expect(page.locator('.monton button')).toHaveCount(9);
  await expect(page.locator('.monton button').last()).toBeDisabled();
  await page.locator('.monton button').nth(5).click();
  await page.getByRole('button', { name: 'Ruleta', exact: true }).click();
  await expect(page.getByRole('button', { name: /^Girar la ruleta: 10.000/ })).toBeEnabled();
  await page.locator('.monton').scrollIntoViewIfNeeded();
  await foto('2-fichas');
  await sinDesbordes(page);

  await page.getByRole('button', { name: 'Planes', exact: true }).first().click();
  await page.getByRole('button', { name: 'Jugar: dardos' }).click();
  for (let i = 0; i < 4; i++) { await dialogo.getByRole('button', { name: 'Fijar el ancho' }).click(); await page.waitForTimeout(150); await dialogo.getByRole('button', { name: 'Lanzar' }).click(); }
  await foto('3-dardos');
  for (let i = 0; i < 5; i++) { await dialogo.getByRole('button', { name: 'Fijar el ancho' }).click(); await dialogo.getByRole('button', { name: 'Lanzar' }).click(); }
  await dialogo.getByRole('button', { name: 'Recoger los dardos' }).click();
  await expect(dialogo).toHaveCount(0);
  await libre(page);

  await page.getByRole('button', { name: 'Jugar: ajedrez' }).click();
  await dialogo.getByRole('button', { name: /^e2/ }).click();
  await dialogo.getByRole('button', { name: /^e4/ }).click();
  await expect(dialogo.getByText('Te toca')).toBeVisible({ timeout: 5000 });
  await dialogo.getByRole('button', { name: /^g1/ }).click();
  await foto('4-ajedrez');
  await dialogo.getByRole('button', { name: 'Rendirte' }).click();
  await libre(page);

  await ayuntamiento(page, 'Carnets');
  await page.getByRole('button', { name: 'Examinarte: carné de moto' }).click();
  for (let i = 1; i <= 3; i++) {
    const texto = await dialogo.locator('p strong').first().innerText(), senal = dialogo.locator('.senal-examen'), dibujo = (await senal.count()) ? await senal.getAttribute('data-senal') : null;
    if (dibujo) { await expect(senal.locator('img')).toBeVisible(); await foto('4-senal'); }
    const buena = TEORICO.find((q) => q.texto === texto && (q.dibujo ?? null) === dibujo)!;
    await dialogo.locator('.elecciones button').filter({ has: page.getByText(buena.opciones[0]!, { exact: true }) }).click();
  }
  await expect(dialogo.getByText('Teórico aprobado')).toBeVisible();
  await dialogo.getByRole('button', { name: 'Arrancar' }).click();
  for (let i = 1; i <= 3; i++) {
    const orden = await dialogo.locator('.examina strong').innerText(), nombre = await dialogo.locator('.calle-vista img').getAttribute('alt'), m = SITUACIONES.find((x) => x.nombre === nombre && x.orden === orden)!;
    await dialogo.getByRole('button', { name: MANDOS.find(([id]) => id === m.bien)![1] }).click();
    await expect(dialogo.getByText('Perfecto')).toBeVisible();
    if (i === 1) { await expect(dialogo.locator('.calle-vista img')).toBeVisible(); await foto('5-practico'); }
    await dialogo.getByRole('button', { name: i < 3 ? 'Continuar' : 'Ver el resultado' }).click();
  }
  await expect(dialogo.getByText('Permiso de conducir')).toBeVisible();
  await foto('6-nota');
  await dialogo.getByRole('button', { name: 'Terminar' }).click();
  await expect(dialogo).toHaveCount(0);
});

test('la carta del restaurante, su personal y volver a empezar', async ({ page }, info) => {
  const foto = (n: string) => page.screenshot({ path: `pruebas/resultados/${info.project.name}-negocio-${n}.png`, fullPage: true });
  await abrirCon(page, 'pareja', (m) => { m.datos.dinero.efectivo = 900_000; m.datos.empresas.pasadas = [{ tipo: 'cafeteria', nombre: 'La Vuelta', desde: m.anio - 6, hasta: m.anio - 1, fin: 'quiebra' } as never]; const x = abrirNegocio(m, 'restaurante', 'Casa Prueba', [], { director: 0, extra: 100_000, cocina: 'mediterranea' }), id = x.datos.empresas.tuyas.at(-1)!.id; Object.assign(m, envejecerMundo(ajustarNegocio(x, id, { empleados: 5 }))); m.datos.sucesos.pendiente = null; });
  await ir(page, 'Patrimonio');
  await page.getByRole('button', { name: /Negocios|Empresas/ }).first().click();
  await foto('1');
  await sinDesbordes(page);
  await desplegar(page, "La carta"); await desplegar(page, "Tu personal");
  await expect(page.locator('.carta')).toBeVisible();
  await page.locator('.carta').screenshot({ path: `pruebas/resultados/${info.project.name}-negocio-2-carta.png` });
  // Motivar: a una persona y a todo el equipo.
  await page.locator('.personal button').first().click();
  await page.getByRole('button', { name: /^Motivar: / }).click();
  await page.getByRole('button', { name: /^Darle un reto: / }).scrollIntoViewIfNeeded();
  await page.screenshot({ path: `pruebas/resultados/${info.project.name}-negocio-5-motivar.png` });
  await page.getByRole('button', { name: /^Darle un reto: / }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Volver' }).click();
  await page.getByRole('button', { name: 'Motivar a todo el equipo' }).click();
  await page.screenshot({ path: `pruebas/resultados/${info.project.name}-negocio-6-equipo.png` });
  await sinDesbordes(page);
  await page.getByRole('button', { name: 'Hacer una charla de ánimo' }).click();
  await expect(page.getByRole('button', { name: 'Motivar a todo el equipo' })).toBeDisabled();
  await page.locator('.personal').screenshot({ path: `pruebas/resultados/${info.project.name}-negocio-3-personal.png` });
  await page.getByRole('button', { name: 'Empezar de cero: La Vuelta' }).scrollIntoViewIfNeeded();
  await foto('4-volver');
  await page.getByRole('button', { name: 'Empezar de cero: La Vuelta' }).click();
  await expect(page.getByText('La Vuelta').first()).toBeVisible();
});

test('lo que te cuenta un hijo, la universidad, la orientación y hablar con tu personal', async ({ page }, info) => {
  await page.removeLocatorHandler(page.locator('dialog.cuadro:not(.decidir)'));
  const foto = (n: string) => page.screenshot({ path: `pruebas/resultados/${info.project.name}-gente-${n}.png` });
  const hijo = (m: Mundo) => Object.values(m.personas).find((p) => p.progenitores.includes(m.protagonistaId))!;
  const decision = (m: Mundo, origen: string, sucesoId: string, texto: string, opciones: { id: string; texto: string; detalle?: string }[]) => { m.datos.sucesos.pendiente = { origen, sucesoId, personaId: hijo(m).id, texto, opciones, espera: true } as never; };
  await abrirCon(page, 'con-cosas', (m) => {
    const h = hijo(m); m.datos.caracter[h.id]!.atraccion = h.sexo === 'hombre' ? 'hombres' : 'mujeres';
    decision(m, 'armario', `hijo:${h.id}`, `${h.nombre} ha apagado la tele y se ha sentado enfrente de ti. Te ha dicho algo importante.`, [{ id: 'apoyar', texto: 'Abrazarle y decirle que le quieres igual' }, { id: 'tiempo', texto: 'Pedirle tiempo para asimilarlo' }, { id: 'echar', texto: 'Echarle de casa', detalle: 'Es menor de edad' }]);
  });
  await expect(page.getByRole('heading', { name: 'Algo que contarte' })).toBeVisible();
  await foto('1-contar');
  await page.getByRole('button', { name: /^Abrazarle/ }).click();
  let cual = '';
  await abrirCon(page, 'con-cosas', (m) => {
    const h = hijo(m); cual = h.nombre; m.datos.ocupaciones.de[h.id] = { plan: { nivel: 'grado', titulos: ['derecho'], fin: 40 }, empleo: null } as never;
    decision(m, 'campus', `quiere:${h.id}:0`, `${h.nombre} quiere ir a la universidad y estudiar Derecho.`, [{ id: 'publica', texto: 'Pagársela entera' }, { id: 'no', texto: 'Decirle que se ponga a trabajar' }]);
  });
  await expect(page.getByText('Quiere estudiar')).toBeVisible();
  await foto('2-universidad');
  await sinDesbordes(page);
  await page.getByRole('button', { name: 'Pagársela entera' }).click();
  await expect(page.getByRole('dialog').getByRole('heading', { name: `${cual} va a la universidad` })).toBeVisible();
  await foto('3-la-pagas');
  await page.getByRole('dialog').getByRole('button', { name: /Seguir|Siguiente/ }).click();
  await ir(page, 'Gente');
  await page.getByRole('button', { name: new RegExp(cual) }).first().click();
  await expect(page.locator('.huellas').getByText(/^(Heterosexual|Gay|Lesbiana|Bisexual|No habla de quién le gusta)$/)).toBeVisible();
  await foto('4-ficha');
  // El personal: conversar hasta ser amigos.
  await abrirCon(page, 'solteria', (m) => { m.datos.empresas.tuyas = []; m.datos.dinero.efectivo = 900_000; const x = abrirNegocio(m, 'restaurante', 'Casa Prueba', [], { director: 0, extra: 100_000 }), e = x.datos.empresas.tuyas[0]!; e.empleados = 3; e.equipo = equipoDe(x, e).map((t) => ({ ...t, trato: 54 })); Object.assign(m, x); x.datos.sucesos.pendiente = null; m.datos.caracter[m.protagonistaId]!.atributos.carisma = 99; });
  await ir(page, 'Patrimonio');
  await page.getByRole('button', { name: /Negocios|Empresas/ }).first().click();
  await desplegar(page, 'Tu personal');
  await page.locator('.personal button').first().click();
  await expect(page.getByText('Vuestra relación', { exact: true })).toBeVisible();
  await foto('5-personal');
  await page.getByRole('button', { name: /^Conversar: / }).click();
  await foto('6-amigos');
  await sinDesbordes(page);
});

test('trío, relación abierta, celos y el trabajo en la sala', async ({ page }, info) => {
  await page.removeLocatorHandler(page.locator('dialog.cuadro:not(.decidir)'));
  const foto = (n: string) => page.screenshot({ path: `pruebas/resultados/${info.project.name}-043-${n}.png`, fullPage: true });
  let pareja = '';
  const suya = (m: Mundo) => { const p = m.datos.parejas.find((x) => !x.hasta && [x.a, x.b].includes(m.protagonistaId))!; return m.personas[p.a === m.protagonistaId ? p.b : p.a]!; };
  await abrirCon(page, 'con-cosas', (m) => { pareja = suya(m).nombre; m.datos.vinculos.con[suya(m).id]!.cercania = 85; });
  await ir(page, 'Gente');
  await page.getByRole('button', { name: new RegExp(pareja) }).first().click();
  await page.getByRole('button', { name: /^Ver todas/ }).click();
  await page.getByRole('button', { name: /Relación abierta|abrir la relación/ }).first().click();
  await expect(page.getByRole('heading', { name: `¿Proponerle a ${pareja} abrir la relación?` })).toBeVisible();
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: /Un trío|hacer un trío/ }).first().click();
  await foto('1-trio');
  await sinDesbordes(page);
  await page.getByRole('dialog').getByRole('button', { name: /^(Sí|Proponer|Confirmar|Seguir|Un trío|Proponerle)/ }).first().click();
  await cerrarCuadros(page);
  await expect(page.getByRole('heading', { name: /Falta una persona|Una discusión de las gordas/ })).toBeVisible();
  await foto('2-responde');
  // La sala.
  await abrirCon(page, 'con-cosas', (m) => { m.personas[m.protagonistaId]!.nacimiento.anio = m.anio - 28; Object.assign(m.datos.trabajo.empleo!, { oficio: 'exotico', puesto: 0, empresa: 'Sala Aurora', jornada: 'completa' }); });
  await ir(page, 'Trabajo');
  await expect(page.getByRole('heading', { name: 'Tu espectáculo' })).toBeVisible();
  await page.getByLabel('Nombre artístico').fill('Cometa Azul');
  await page.getByRole('button', { name: 'Cambiar el nombre' }).click();
  await expect(page.getByText('En los carteles eres')).toContainText('Cometa Azul');
  await page.getByRole('button', { name: /^Teatral/ }).click();
  await expect(page.getByText(/Tu número es teatral/)).toBeVisible();
  await cerrarCuadros(page);
  await page.getByRole('button', { name: /^Bailar en una noche grande/ }).click();
  await foto('3-sala');
  await sinDesbordes(page);
});

test('dejar de ser amigos y romper están a la vista aunque ya no quepan más planes', async ({ page }, info) => {
  await page.removeLocatorHandler(page.locator('dialog.cuadro:not(.decidir)'));
  let amigo = '', pareja = '';
  await abrirCon(page, 'con-cosas', (m) => {
    const p = m.datos.parejas.find((x) => !x.hasta && [x.a, x.b].includes(m.protagonistaId))!, id = p.a === m.protagonistaId ? p.b : p.a, a = amistades(m).find((x) => x !== id && m.datos.vinculos.con[x]!.cercania >= 50 && accionesCon(m, x).some((y) => y.id === 'finamistad'))!;
    amigo = m.personas[a]!.nombre; pareja = m.personas[id]!.nombre; Object.assign(m.datos.vinculos.con[a]!, { cercania: 85, maxima: 85 });
    for (const x of ['hablar', 'consejo', 'abrazo', 'foto', 'plan', 'cena', 'cine', 'paseo']) m.datos.energia.veces[`con:${id}:${x}`] = 1;
  });
  await ir(page, 'Gente');
  await page.getByRole('button', { name: new RegExp(pareja) }).first().click();
  await expect(page.getByRole('button', { name: /^(Pedir el divorcio|Romper con tu pareja)$/ })).toBeVisible();
  await page.getByRole('button', { name: 'Volver', exact: true }).click();
  await page.getByRole('button', { name: /^Amigos/ }).first().click();
  await page.getByRole('button', { name: new RegExp(amigo) }).first().click();
  const fin = page.getByRole('button', { name: /^Dejar de ser amig[oa]s$/ });
  await fin.scrollIntoViewIfNeeded();
  await page.screenshot({ path: `pruebas/resultados/${info.project.name}-043-4-amistad.png` });
  await sinDesbordes(page);
  await fin.click();
  await page.getByRole('dialog').getByRole('button', { name: /^Dejar de ser/ }).click();
  await expect(page.getByRole('dialog').getByText(/Empeora/)).toBeVisible();
  await page.screenshot({ path: `pruebas/resultados/${info.project.name}-043-5-fin.png` });
});

test('las barras cambian de color según su nivel', async ({ page }, info) => {
  await page.removeLocatorHandler(page.locator('dialog.cuadro:not(.decidir)'));
  const foto = (n: string) => page.screenshot({ path: `pruebas/resultados/${info.project.name}-043-${n}.png` }), niveles = [92, 60, 35, 10], nombres: string[] = [];
  await abrirCon(page, 'con-cosas', (m) => {
    ['Juan', 'David', 'Hugo', 'Teo'].forEach((nombre, i) => { nombres.push(nombre); m.datos.vinculos.con[amistades(m).find((x) => m.personas[x]!.nombre === nombre)!]!.cercania = niveles[i]!; });
    m.datos.salud[m.protagonistaId]!.valor = 30;
    m.datos.bienes.vehiculos.forEach((v, i) => { v.estado = niveles[i % 4]!; }); m.datos.viviendas.tuyas.forEach((v) => { v.estado = 40; });
  });
  await expect(page.getByRole('meter', { name: 'Salud' }).locator('i').first()).toHaveAttribute('data-nivel', 'naranja');
  await ir(page, 'Gente');
  await page.getByRole('button', { name: /^Amigos/ }).first().click();
  await page.getByRole('button', { name: /^Ver a l[oa]s/ }).first().click();
  for (const [i, color] of ['verde', 'amarillo', 'naranja', 'rojo'].entries()) await expect(page.getByRole('button', { name: new RegExp(`^${nombres[i]} `) }).first().locator('[data-nivel]')).toHaveAttribute('data-nivel', color);
  await foto('6-colores');
  await ir(page, 'Patrimonio');
  await page.getByRole('button', { name: /^Piso de 45/ }).first().click();
  await page.getByRole('dialog').getByRole('button', { name: 'Alquilar, reformar o vender' }).click();
  await page.locator('.mis-casas button').first().click();
  await expect(page.getByRole('meter', { name: 'Estado' }).first().locator('i')).toHaveAttribute('data-nivel', 'naranja');
  await page.getByRole('meter', { name: 'Estado' }).first().scrollIntoViewIfNeeded();
  await foto('7-casa');
  await sinDesbordes(page);
});

test('en una pelea se elige cómo y dónde, con su dibujo', async ({ page }, info) => {
  await page.removeLocatorHandler(page.locator('dialog.cuadro:not(.decidir)'));
  let id = '';
  await abrirCon(page, 'estudiante', (m) => {
    id = Object.keys(m.datos.vinculos.con).find((x) => m.datos.vinculos.con[x]!.papel === 'clase')!;
    m.personas[id]!.nacimiento.anio = m.personas[m.protagonistaId]!.nacimiento.anio;
    m.datos.sucesos.pendiente = { origen: 'colegio', sucesoId: `buscan:${id}`, personaId: id, texto: `${m.personas[id]!.nombre} te ha empujado en la fila del comedor y se ha quedado mirándote. ¿Qué haces?`, opciones: [{ id: 'irte', texto: 'Darte la vuelta e irte' }, { id: 'hablar', texto: 'Intentar arreglarlo hablando' }, { id: 'avisar', texto: 'Avisar a un profesor' }, { id: 'pegar', texto: 'Pegarle', detalle: 'Elegirás cómo. Habrá consecuencias' }] };
  });
  const caja = page.locator('.decision'), foto = async (n: string) => { await page.waitForTimeout(700); await caja.screenshot({ path: `pruebas/resultados/${info.project.name}-044-${n}.png` }); await sinDesbordes(page); };
  await expect(caja.locator('.con-dibujo img')).toHaveCount(4);
  await foto('1-buscan');
  await caja.getByRole('button', { name: /^Pegarle/ }).click();
  await expect(caja.getByRole('button', { name: 'Un rodillazo' })).toBeVisible();
  await foto('2-golpe');
  await caja.getByRole('button', { name: 'Un puñetazo' }).click();
  await foto('3-zona');
  await caja.getByRole('button', { name: /^En la barriga/ }).click();
  await expect(caja.getByText(/Ha pasado un rato desde la pelea/)).toBeVisible();
});

test('tus padres os llevan de viaje, y sale en un cuadro', async ({ page }, info) => {
  await page.removeLocatorHandler(page.locator('dialog.cuadro:not(.decidir)'));
  await abrirCon(page, 'estudiante', (m) => {
    const madre = m.personas[m.protagonistaId]!.progenitores.find((x) => !m.personas[x]!.fallecimiento)!;
    m.datos.cuna.holgura = 'holgada';
    m.datos.sucesos.pendiente = { origen: 'veraneo', sucesoId: 'destino', personaId: madre, texto: 'Tus padres quieren que este verano os vayáis de viaje en familia, y te dejan opinar. ¿Adónde te apetece?', opciones: [{ id: 'roma', texto: 'Ir a Roma', detalle: 'Italia' }, { id: 'tokio', texto: 'Ir a Tokio', detalle: 'Japón' }, { id: 'aqui', texto: 'Un sitio sin salir del país' }] };
  });
  await page.waitForTimeout(600);
  await page.screenshot({ path: `pruebas/resultados/${info.project.name}-044-4-viaje.png` });
  await page.locator('.decision').getByRole('button', { name: /^Ir a Roma/ }).click();
  await expect(page.getByRole('dialog').getByText('Viaje a Roma')).toBeVisible();
  await page.waitForTimeout(700);
  await page.screenshot({ path: `pruebas/resultados/${info.project.name}-044-5-cuadro.png` });
});

test('promociones: con muchos seguidores en TikTok pagan las marcas, no la red', async ({ page }, info) => {
  await page.removeLocatorHandler(page.locator('dialog.cuadro:not(.decidir)'));
  await abrirCon(page, 'con-cosas', (m) => { m.datos.redes.cuentas = []; m.datos.popularidad.de[m.protagonistaId] = 100; m.datos.reputacion.valor = 70; m.datos.sucesos.pendiente = null; });
  await ir(page, 'Redes sociales');
  await page.getByRole('group', { name: 'Plataformas' }).getByRole('button', { name: 'TikTok' }).click();
  await page.getByRole('button', { name: 'Crear cuenta' }).click();
  await cerrarCuadros(page);
  const aceptar = page.getByRole('button', { name: /^Aceptar la promoción de/ });
  await expect(aceptar.first()).toBeEnabled();
  await aceptar.first().click();
  const cuadro = page.locator('dialog.cuadro:not(.decidir)');
  await expect(cuadro).toContainText('Promoción publicada');
  await expect(cuadro).toContainText('Has ganado');
  await page.waitForTimeout(500);
  await page.screenshot({ path: `pruebas/resultados/${info.project.name}-052-cuadro.png` });
  await cuadro.getByRole('button').click();
  await expect(page.locator('.resultado-red')).toContainText('Promoción publicada');
  await expect(page.locator('.resultado-red')).toContainText('Has ganado');
  await page.waitForTimeout(400);
  await page.screenshot({ path: `pruebas/resultados/${info.project.name}-052-promo.png`, fullPage: true });
  await sinDesbordes(page);
});

test('comprar seguidores falsos: precio, riesgo y cuenta cerrada', async ({ page }, info) => {
  const foto = async (n: string) => { await page.waitForTimeout(500); await page.screenshot({ path: `pruebas/resultados/${info.project.name}-045-${n}.png` }); };
  await page.removeLocatorHandler(page.locator('dialog.cuadro:not(.decidir)'));
  await abrirCon(page, 'con-cosas', (m) => { m.datos.redes.cuentas = []; m.datos.dinero.efectivo = 90_000; m.datos.sucesos.pendiente = null; });
  await ir(page, 'Redes sociales');
  await page.getByRole('group', { name: 'Plataformas' }).getByRole('button', { name: 'Instagram' }).click();
  await page.getByRole('button', { name: 'Crear cuenta' }).click();
  await cerrarCuadros(page);
  await page.getByRole('button', { name: 'Comprar 50.000 seguidores' }).click();
  await cerrarCuadros(page);
  await expect(page.getByText(/Este año has comprado 50\.000/)).toBeVisible();
  await page.getByRole('heading', { name: 'Comprar seguidores' }).scrollIntoViewIfNeeded();
  await foto('1-bots');
  await sinDesbordes(page);
});

test('la ficha de alguien enseña cómo es, con apariencia, inteligencia y humor', async ({ page }, info) => {
  await page.removeLocatorHandler(page.locator('dialog.cuadro:not(.decidir)'));
  let amigo = '';
  await abrirCon(page, 'con-cosas', (m) => { const id = amistades(m).find((x) => accionesCon(m, x).some((y) => y.id === 'finamistad') && (m.datos.vinculos.con[x]!.cercania ?? 0) >= 0)!; amigo = m.personas[id]!.nombre; Object.assign(m.datos.vinculos.con[id]!, { cercania: 80, amigos: m.anio - 7 }); delete m.datos.vinculos.con[id]!.mejor; m.datos.sucesos.pendiente = null; });
  await ir(page, 'Gente');
  await page.getByRole('button', { name: /^Amigos/ }).first().click();
  await page.getByRole('button', { name: new RegExp(amigo) }).first().click();
  await expect(page.getByText(/^Sois amig[oa]s desde \d{4}, hace 7 años\.$/)).toBeVisible();
  await page.screenshot({ path: `pruebas/resultados/${info.project.name}-047-1-desde.png` });
  const como = page.locator('.cualidades');
  for (const x of ['Apariencia', 'Inteligencia', 'Humor', 'Carisma', 'Disciplina', 'Físico']) await expect(como.getByText(x, { exact: true })).toBeVisible();
  await como.scrollIntoViewIfNeeded(); await page.waitForTimeout(500);
  await page.screenshot({ path: `pruebas/resultados/${info.project.name}-046-3-como-es.png` });
  await sinDesbordes(page);
});

test('los idiomas se estudian en su apartado', async ({ page }, info) => {
  await abrirCon(page, 'con-cosas', (m) => { m.datos.sucesos.pendiente = null; m.datos.energia.valor = 100; m.datos.energia.veces = {}; m.datos.dinero.efectivo = 9000; delete m.datos.residencia.idiomas['japonés']; });
  await ir(page, 'Actividades');
  await page.screenshot({ path: `pruebas/resultados/${info.project.name}-046-1-ciudad.png`, fullPage: true });
  await page.getByRole('group', { name: 'Partes de las actividades' }).getByRole('button', { name: 'Idiomas' }).click();
  await page.getByLabel('Qué idioma').selectOption('japonés');
  await expect(page.getByText('Se habla en Japón.')).toBeVisible();
  await page.getByRole('button', { name: 'Estudiar japonés por tu cuenta' }).click(); await cerrarCuadros(page);
  await page.getByRole('button', { name: 'Hacer un curso de japonés' }).click(); await cerrarCuadros(page);
  await expect(page.getByText(/Has hecho un curso de japonés/).first()).toBeVisible();
  await page.screenshot({ path: `pruebas/resultados/${info.project.name}-046-2-idiomas.png`, fullPage: true });
  await sinDesbordes(page);
});

test('la competición académica saca su cuadro', async ({ page }, info) => {
  await page.removeLocatorHandler(page.locator('dialog.cuadro:not(.decidir)'));
  await abrirCon(page, 'estudiante', (m) => { m.datos.sucesos.pendiente = null; m.datos.energia.valor = 100; m.datos.energia.veces = {}; m.datos.estudios.curso!.notas = [9]; });
  await ir(page, 'Trabajo');
  await page.getByRole('button', { name: /Competición académica/ }).first().click();
  await expect(page.locator('dialog.cuadro:not(.decidir)')).toContainText('Competición');
  await page.waitForTimeout(700);
  await page.screenshot({ path: `pruebas/resultados/${info.project.name}-045-3-competicion.png` });
  await sinDesbordes(page);
});

test('desde una cantera se puede probar en otra', async ({ page }, info) => {
  await abrirCon(page, 'estudiante', (m) => { m.datos.sucesos.pendiente = null; m.datos.energia.valor = 100; const l = Object.values(m.datos.deportes.ligas).find((x) => x.deporte === 'futbol' && x.paisId === m.personas[m.protagonistaId]!.paisId)!; Object.assign(m.datos.atleta, { deporte: 'futbol', individual: null, equipo: { clubId: l.equipos[0]!, tipo: 'cantera', desde: m.anio - 1, hasta: null, sueldo: 0, confianza: 50 } }); });
  await ir(page, 'Actividades');
  await page.locator('main').getByRole('button', { name: 'Deporte', exact: true }).click();
  await page.getByRole('heading', { name: 'Cambiar de cantera' }).scrollIntoViewIfNeeded();
  await expect(page.getByRole('button', { name: /^Hacer una prueba con / }).first()).toBeEnabled();
  await page.waitForTimeout(500);
  await page.screenshot({ path: `pruebas/resultados/${info.project.name}-045-2-cantera.png` });
  await sinDesbordes(page);
});

test('la mascota se pide eligiendo raza, y se adopta a un animal concreto', async ({ page }, info) => {
  await abrirCon(page, 'estudiante', (m) => { m.datos.mascotas.tuyas = []; m.datos.mascotas.permiso = null; m.datos.sucesos.pendiente = null; });
  await ir(page, 'Actividades');
  await page.locator('main').getByRole('button', { name: 'Mascotas', exact: true }).click();
  const cuadro = page.getByRole('dialog');
  await page.locator('.categorias button').first().click();
  await page.getByRole('button', { name: 'Ver perro' }).click();
  await cuadro.getByRole('group', { name: 'Raza' }).getByRole('button', { name: /^Dálmata/ }).click();
  await cuadro.getByRole('button', { name: /^Elegir el 1/ }).click();
  await expect(cuadro.getByRole('button', { name: 'Pedir un perro' })).toBeEnabled();
  await page.waitForTimeout(500);
  await page.screenshot({ path: `pruebas/resultados/${info.project.name}-044-6-pedir.png` });
  await cuadro.getByRole('button', { name: 'Ver los demás' }).click();
  await cuadro.getByRole('button', { name: 'Ver otras razas' }).click();
  await cuadro.getByRole('button', { name: 'Volver' }).click();
  await page.getByRole('group', { name: 'Cómo conseguirla' }).getByRole('button', { name: /^Adoptar/ }).click();
  await page.getByRole('group', { name: 'Qué animal buscas' }).getByRole('button', { name: 'Perro' }).click();
  await sinDesbordes(page);
  await page.locator('.vias').scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  await page.screenshot({ path: `pruebas/resultados/${info.project.name}-044-7-protectora.png` });
  await page.locator('.protectora button').first().click();
  await expect(cuadro.getByText('Edad')).toBeVisible();
  await sinDesbordes(page);
  await page.waitForTimeout(500);
  await page.screenshot({ path: `pruebas/resultados/${info.project.name}-044-8-animal.png` });
  await expect(cuadro.getByRole('button', { name: /^Pedir a / })).toBeEnabled();
});

test('a quien quieres mucho le puedes pedir que seáis mejores amigos', async ({ page }, info) => {
  await page.removeLocatorHandler(page.locator('dialog.cuadro:not(.decidir)'));
  let amigo = '';
  await abrirCon(page, 'con-cosas', (m) => {
    const p = m.datos.parejas.find((x) => !x.hasta && [x.a, x.b].includes(m.protagonistaId)), id = amistades(m).find((x) => ![p?.a, p?.b].includes(x) && accionesCon(m, x).some((y) => y.id === 'finamistad'))!;
    amigo = m.personas[id]!.nombre; Object.assign(m.datos.vinculos.con[id]!, { cercania: 96, maxima: 96 }); m.datos.vinculos.con[id]!.trato.confianza = 100;
  });
  await ir(page, 'Gente');
  await page.getByRole('button', { name: /^Amigos/ }).first().click();
  await page.getByRole('button', { name: new RegExp(amigo) }).first().click();
  await page.getByRole('button', { name: /^Pedirle ser mejores/ }).click();
  await expect(page.getByRole('dialog')).toContainText(/mejores amig/i);
  await page.waitForTimeout(700);
  await page.screenshot({ path: `pruebas/resultados/${info.project.name}-044-9-mejores.png` });
});

test('el diario se queda plegado o abierto, como lo dejes', async ({ page }) => {
  await abrirPartida(page, 'con-cosas');
  const diario = page.getByRole('button', { name: 'Diario', exact: true });
  await ir(page, 'Perfil');
  await expect(diario).toHaveAttribute('aria-expanded', 'true');
  await diario.click();
  await ir(page, 'Gente'); await ir(page, 'Perfil');
  await expect(diario).toHaveAttribute('aria-expanded', 'false');
  await diario.click();
  await ir(page, 'Gente'); await ir(page, 'Perfil');
  await expect(diario).toHaveAttribute('aria-expanded', 'true');
});

test('el dinero sale junto al nombre, sin «Cómo vives», y un deportista tiene sus propias opciones', async ({ page }, info) => {
  await page.evaluate((texto) => localStorage.setItem('mi-vida-1', texto), fs.readFileSync('pruebas/partidas/v17.json', 'utf8'));
  await page.reload();
  await continuar(page);
  await libre(page);
  await expect(page.locator('.titular .efectivo')).toBeVisible();
  await sinDesbordes(page);
  await page.screenshot({ path: `pruebas/resultados/${info.project.name}-048-1-dinero.png` });
  await ir(page, 'Trabajo');
  await desplegar(page, 'Qué hacer este año');
  await expect(page.getByText('Hablar de tu horario')).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Un caso para ti' })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Asumir un proyecto' })).toHaveCount(0);
  await sinDesbordes(page);
  await page.screenshot({ path: `pruebas/resultados/${info.project.name}-048-2-trabajo.png`, fullPage: true });
  await ir(page, 'Patrimonio');
  await expect(page.getByRole('heading', { name: 'Cómo vives' })).toHaveCount(0);
});

test('con fama salen la barra dorada y las citas con gente famosa', async ({ page }, info) => {
  await abrirCon(page, 'solteria', (m) => { m.datos.popularidad.de[m.protagonistaId] = 66; m.datos.popularidad.hito = 2; });
  await libre(page);
  await expect(page.locator('.escena').getByRole('meter', { name: 'Fama' })).toHaveAttribute('aria-valuenow', '43');
  await sinDesbordes(page);
  await ir(page, 'Gente');
  await gente(page, 'Amigos');
  await page.getByRole('button', { name: 'Apuntarte a la aplicación' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Guardar' }).click();
  await page.getByRole('button', { name: 'Gente famosa' }).click();
  await expect(page.locator('.candidatos .con-fama')).toHaveCount(4);
  await page.getByRole('button', { name: /^Ver el perfil de / }).first().click();
  await expect(page.getByRole('dialog').getByRole('meter', { name: 'Fama' })).toBeVisible();
  await sinDesbordes(page);
  await reveladas(page);
  await page.screenshot({ path: `pruebas/resultados/${info.project.name}-049-famoso.png` });
});

test('las redes tienen su pestaña, y el pódcast está entre las plataformas', async ({ page }, info) => {
  const foto = (n: string) => page.screenshot({ path: `pruebas/resultados/${info.project.name}-0491-${n}.png`, fullPage: true });
  await abrirCon(page, 'solteria', () => {});
  await libre(page);
  await ir(page, 'Actividades');
  await sinDesbordes(page);
  await foto('1-ciudad');
  // Las redes tienen su pestaña; en la ciudad ya no hay edificio.
  await expect(page.getByRole('group', { name: 'Partes de las actividades' }).getByRole('button', { name: 'Redes', exact: true })).toHaveCount(0);
  await ir(page, 'Redes sociales');
  await page.getByRole('group', { name: 'Plataformas' }).getByRole('button', { name: /^Pódcast/ }).click();
  await page.getByRole('button', { name: 'Crear el pódcast' }).click();
  await cerrarCuadros(page);
  await page.getByRole('button', { name: 'Grabar episodio' }).click();
  await cerrarCuadros(page);
  await expect(page.getByRole('group', { name: 'Plataformas' }).getByRole('button', { name: /^Pódcast.*oyentes/ })).toHaveAttribute('aria-pressed', 'true');
  // El número de oyentes se lee sobre el blanco.
  expect(await page.locator('.de-podcast small').evaluate((e) => getComputedStyle(e).color)).toBe(await page.locator('.plataformas button[aria-pressed=false] small').first().evaluate((e) => getComputedStyle(e).color));
  await sinDesbordes(page);
  await foto('2-podcast');
});

test('si alguien no puede pagar un plan caro, se le puede invitar', async ({ page }, info) => {
  await abrirCon(page, 'solteria', (m) => {
    m.datos.dinero.efectivo = 9_000_000; m.datos.energia.valor = 100; m.datos.energia.veces = {};
    for (const id of Object.keys(m.personas)) { const r = m.datos.riqueza[id], e = m.datos.ocupaciones.de[id]?.empleo; if (r) r.ahorros = 0; if (e) e.sueldo = 0; }
  });
  await libre(page);
  await ir(page, 'Actividades');
  const calle = page.getByRole('group', { name: 'Partes de las actividades' });
  await calle.getByRole('button', { name: 'Viajes', exact: true }).click();
  await expect(page.getByLabel('Compañía').locator('option', { hasText: 'Con toda tu familia' })).toHaveCount(1);
  await page.getByLabel('Compañía').selectOption('parientes');
  await expect(page.getByLabel('Invito yo')).toBeVisible();
  await sinDesbordes(page);
  await page.screenshot({ path: `pruebas/resultados/${info.project.name}-050-viaje.png`, fullPage: true });
  await calle.getByRole('button', { name: 'Planes', exact: true }).click();
  await page.getByLabel('Compañía').first().selectOption('grupo:familia');
  await page.getByRole('group', { name: 'Tipo de plan' }).getByRole('button', { name: 'Restaurantes' }).click();
  await page.getByRole('button', { name: /^Restaurante de lujo/ }).click();
  await expect(page.getByText('Se sale de presupuesto')).toBeVisible();
  await sinDesbordes(page);
  await reveladas(page);
  await page.screenshot({ path: `pruebas/resultados/${info.project.name}-050-decision.png`, fullPage: true });
  await page.getByRole('button', { name: /invitas tú|^Pagar lo de/ }).click();
  await cerrarCuadros(page);
  await expect(page.getByText('Se sale de presupuesto')).toHaveCount(0);
});

test('se puede ir de crucero, y cada camarote tiene su precio', async ({ page }, info) => {
  await abrirCon(page, 'solteria', (m) => { m.datos.dinero.efectivo = 9_000_000; m.datos.energia.valor = 100; m.datos.energia.veces = {}; });
  await libre(page);
  await ir(page, 'Actividades');
  await page.getByRole('group', { name: 'Partes de las actividades' }).getByRole('button', { name: 'Viajes', exact: true }).click();
  await page.getByRole('button', { name: 'De crucero' }).click();
  await expect(page.getByRole('group', { name: 'Crucero', exact: true }).getByRole('button')).toHaveCount(10);
  await page.getByRole('button', { name: 'Caribe', exact: true }).click();
  await expect(page.getByRole('group', { name: 'Camarote' }).getByRole('button')).toHaveCount(5);
  await page.getByRole('button', { name: /^Con balcón/ }).click();
  await sinDesbordes(page);
  await page.screenshot({ path: `pruebas/resultados/${info.project.name}-050-crucero.png`, fullPage: true });
  await page.getByRole('button', { name: /^Embarcar/ }).click();
  await cerrarCuadros(page);
  await libre(page);
  await expect(page.getByText('Crucero por el Caribe').first()).toBeVisible();
  await reveladas(page);
  await page.screenshot({ path: `pruebas/resultados/${info.project.name}-050-postal.png`, fullPage: true });
});

test('el año en el que estás se ve en la pantalla principal', async ({ page }, info) => {
  await abrirCon(page, 'solteria', () => {});
  await libre(page);
  await ir(page, 'Este año');
  await expect(page.getByRole('heading', { name: /^Este año, 20\d\d$/ })).toBeVisible();
  await sinDesbordes(page);
  await reveladas(page);
  await page.screenshot({ path: `pruebas/resultados/${info.project.name}-050-anio.png` });
});

test('se puede volver al año anterior, varias veces, y pregunta antes', async ({ page }) => {
  await page.evaluate(() => localStorage.setItem('mypath-autoguardado', 'si'));
  await abrirCon(page, 'solteria', () => {});
  await libre(page);
  await ir(page, 'Este año');
  const titulo = page.getByRole('heading', { name: /^Este año, 20\d\d$/ }), anio = async () => Number((await titulo.innerText()).slice(-4)), atras = page.getByRole('button', { name: 'Volver al año anterior' });
  const guardado = async () => { const x = (await page.evaluate(() => localStorage.getItem('mi-vida-1')))!; return deTexto(x.startsWith('gz:') ? gunzipSync(Buffer.from(x.slice(3), 'base64')).toString('utf8') : x).mundo.anio; };
  const n = await anio();
  await expect(atras).toHaveCount(0);
  for (const k of [1, 2]) { await unAnio(page); await expect(titulo).toHaveText(`Este año, ${n + k}`); await libre(page); }
  await atras.click();
  await page.getByRole('button', { name: 'Cancelar' }).click();
  expect(await anio()).toBe(n + 2);
  for (const k of [1, 0]) {
    await atras.click();
    await page.getByRole('button', { name: `Volver a ${n + k}` }).click();
    await expect(titulo).toHaveText(`Este año, ${n + k}`);
    await expect.poll(guardado).toBe(n + k);
    await expect(envejecer(page)).toBeEnabled();
  }
  await expect(atras).toHaveCount(0);
  await unAnio(page);
  await expect(titulo).toHaveText(`Este año, ${n + 1}`);
  await expect(atras).toBeVisible();
  await sinDesbordes(page);
});

test('el menú cabe en cualquier ancho de ordenador', async ({ page }, info) => {
  test.skip(info.project.name !== 'pc');
  await abrirCon(page, 'solteria', () => {});
  await libre(page);
  for (let width = 905; width <= 1940; width += 15) {
    await page.setViewportSize({ width, height: 800 });
    await sinDesbordes(page);
    const chocan = await page.evaluate(() => { const a = document.querySelector('.menu')!, b = document.querySelector('.utiles')!; return a.scrollWidth > a.clientWidth + 1 || a.lastElementChild!.getBoundingClientRect().right > b.getBoundingClientRect().left + 1; });
    expect(chocan, `a ${width}`).toBe(false);
  }
});

test('casas y vehículos en venta enseñan su estado con una barra', async ({ page }, info) => {
  await abrirCon(page, 'con-cosas', (m) => { m.datos.sucesos.pendiente = null; m.datos.dinero.efectivo = 900000; for (const v of m.datos.bienes.vehiculos) v.estado = 45; });
  const cuadro = page.getByRole('dialog'), foto = async (n: string) => { await sinDesbordes(page); await reveladas(page); await page.screenshot({ path: `pruebas/resultados/${info.project.name}-051-${n}.png` }); };
  await ir(page, 'Actividades');
  const partes = page.getByRole('group', { name: 'Partes de las actividades' });
  await partes.getByRole('button', { name: 'Tu casa' }).click();
  const casa = page.locator('.mis-casas li').filter({ has: page.getByRole('button', { name: /^Ver (?!toda)/ }) }).first();
  await expect(casa).toContainText(/Estado \d+/); await casa.scrollIntoViewIfNeeded(); await foto('casas');
  await casa.getByRole('button').click(); await expect(cuadro.getByRole('meter', { name: 'Estado' })).toBeVisible(); await page.keyboard.press('Escape');
  await partes.getByRole('button', { name: 'Compras' }).click();
  await page.getByRole('button', { name: 'Coches y motos', exact: true }).click();
  await page.getByRole('group', { name: 'Dónde comprar' }).getByRole('button', { name: /^Segunda mano/ }).click();
  const coche = page.locator('.listado li').filter({ has: page.getByRole('button', { name: /^Ver / }) }).first();
  await expect(coche.getByRole('meter', { name: 'Estado' })).toBeVisible(); await coche.scrollIntoViewIfNeeded(); await foto('usados');
  await partes.getByRole('button', { name: 'Idiomas' }).click();
  await page.getByLabel('Qué idioma').selectOption('chino'); await expect(page.getByText('muy difícil')).toBeVisible(); await foto('idiomas');
});

test('tú y cada persona tenéis una barra de dinero', async ({ page }, info) => {
  await abrirCon(page, 'solteria', (m) => { m.datos.sucesos.pendiente = null; m.datos.dinero.efectivo = 45000; for (const r of Object.values(m.datos.riqueza)) r.ahorros = 312500; });
  const foto = async (n: string) => { await sinDesbordes(page); await reveladas(page); await page.screenshot({ path: `pruebas/resultados/${info.project.name}-051-dinero-${n}.png` }); };
  await expect(page.locator('.escena').getByRole('meter', { name: 'Dinero' })).toBeVisible(); await foto('tuyo');
  await ir(page, 'Gente');
  await page.locator('.contenido').getByRole('button', { name: /madre/i }).first().click();
  await expect(page.locator('.escena').getByRole('meter', { name: 'Dinero' })).toHaveAttribute('aria-valuetext', 'Bastante');
  await expect(page.locator('.escena')).not.toContainText('312.500'); await foto('suyo');
});

test('los botones suenan, y el sonido se apaga en los ajustes y sigue apagado al volver', async ({ page }) => {
  await page.addInitScript(() => {
    const w = window as unknown as { tonos: number[] };
    w.tonos = [];
    const era = AudioParam.prototype.setValueAtTime;
    AudioParam.prototype.setValueAtTime = function (v: number, t: number) { if (v > 100) w.tonos.push(v); return era.call(this, v, t); };
  });
  await page.reload();
  const tonos = () => page.evaluate(() => { const w = window as unknown as { tonos: number[] }, t = w.tonos; w.tonos = []; return t; });
  await nacer(page);
  expect(await tonos()).toContain(520);
  await cerrarCuadros(page);
  await tonos();
  await page.getByRole('button', { name: 'Envejecer un año' }).click();
  expect(await tonos()).toEqual(expect.arrayContaining([392, 523, 659]));
  await cerrarCuadros(page);
  const sonido = page.getByRole('group', { name: 'Sonido' });
  await page.getByRole('button', { name: 'Guardar', exact: true }).click();
  const volumen = page.getByRole('slider', { name: /^Volumen/ });
  await expect(volumen).toHaveValue('60');
  await tonos();
  await volumen.press('ArrowLeft');
  await expect(volumen).toHaveValue('55');
  expect(await tonos()).toContain(520);
  await sonido.getByRole('button', { name: 'Desactivado' }).click();
  await expect(volumen).toBeHidden();
  await tonos();
  await sonido.getByRole('button', { name: 'Desactivado' }).click();
  expect(await tonos()).toEqual([]);
  await page.reload();
  await nacer(page);
  expect(await tonos()).toEqual([]);
  await page.getByRole('button', { name: 'Guardar', exact: true }).click();
  await expect(sonido.getByRole('button', { name: 'Desactivado' })).toHaveAttribute('aria-pressed', 'true');
  await sonido.getByRole('button', { name: 'Activado', exact: true }).click();
  expect(await tonos()).toContain(784);
  await expect(volumen).toHaveValue('55');
});

test('un rollo con una amistad casada: avisa, y después decides', async ({ page }, info) => {
  let nombre = '';
  await abrirCon(page, 'con-cosas', (m) => {
    const id = amistades(m).find((x) => !sinAmistad(m, x) && m.personas[x]!.ciudadId === m.personas[m.protagonistaId]!.ciudadId && m.anio - m.personas[x]!.nacimiento.anio >= 22 && !m.datos.vinculos.con[x]!.papel)!, v = m.datos.vinculos.con[id]!;
    nombre = m.personas[id]!.nombre;
    Object.assign(v, { cercania: 90, quimica: 95, amigos: m.anio - 4, vida: { pareja: true, hijos: 0, con: { nombre: 'Marcos', apellidos: 'Prueba', sexo: 'hombre', anio: m.anio - 40, oficio: 'camarero', desde: m.anio - 5, casados: true } } });
    m.datos.caracter[id]!.atraccion = 'ambos'; m.datos.caracter[id]!.rasgos = ['impulsivo'];
    for (let i = 0; i < 400; i++) { m.azar = i * 7919; if (actuar(m, id, 'intimidad').datos.sucesos.pendiente?.origen === 'aventuras') break; }
  });
  await ir(page, 'Gente');
  await gente(page, 'Amigos');
  await page.locator('main').getByRole('button', { name: new RegExp(nombre) }).first().click();
  await page.getByRole('button', { name: /^Ver todas/ }).click();
  await page.getByRole('button', { name: 'Tener un rollo' }).click();
  const dialogo = page.getByRole('dialog');
  await expect(dialogo.getByText('tu pareja o la suya pueden enterarse')).toBeVisible();
  await page.screenshot({ path: `pruebas/resultados/${info.project.name}-rollo-1.png` });
  await dialogo.getByRole('button', { name: 'Tener un rollo' }).click();
  await expect(page.getByRole('button', { name: /Dejarlo en una noche/ })).toBeVisible();
  await expect(page.getByRole('button', { name: /Seguir viéndoos/ })).toBeVisible();
  await sinDesbordes(page);
  await page.screenshot({ path: `pruebas/resultados/${info.project.name}-rollo-2.png` });
  await page.getByRole('button', { name: /Dejarlo en una noche/ }).click();
  await libre(page);
});
