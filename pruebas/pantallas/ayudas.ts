import { expect, type Page } from '@playwright/test';

export const envejecer = (p: Page) => p.getByRole('button', { name: 'Envejecer un año' });
export const decision = (p: Page) => p.locator('.decision');

/** Desde el principio, hasta elegir cómo nacer. */
export async function nueva(p: Page, ranura = 1) {
  await p.getByRole('button', { name: 'Iniciar' }).click();
  await p.getByRole('button', { name: 'Nueva partida' }).click();
  await p.getByRole('button', { name: new RegExp(`^Ranura ${ranura}`) }).click();
}

/** Desde el principio, abre la primera partida guardada. */
export async function continuar(p: Page) {
  await p.getByRole('button', { name: 'Iniciar' }).click();
  await p.getByRole('button', { name: 'Continuar partida' }).click();
  await p.locator('button.espacio').first().click();
}

/** Empieza una vida con todo al azar. */
export async function nacer(p: Page) {
  await nueva(p);
  await p.getByRole('button', { name: 'Vida al azar' }).click();
}

/** Contesta lo primero que se pueda a lo que hay que decidir, y cierra el cuadro de lo que ha pasado. */
export async function responder(p: Page) {
  const luego = p.getByRole('button', { name: 'Decidir ahora' });
  if (await luego.count()) await luego.click();
  if (await decision(p).count()) await decision(p).locator('.caminos button:enabled').first().click();
  await cerrarCuadros(p);
}

/** Avanza un año, resolviendo antes la decisión pendiente si la hay. */
export async function unAnio(p: Page) {
  await cerrarCuadros(p);
  while (await envejecer(p).isDisabled()) await responder(p);
  await envejecer(p).click();
}

/** Cierra los cuadros de lo importante que estén abiertos. */
export async function cerrarCuadros(p: Page) {
  await p.evaluate(async () => {
    for (let i = 0; i < 12; i++) {
      const b = document.querySelector<HTMLButtonElement>('dialog.cuadro:not(.decidir) .boton.principal');
      if (!b) return;
      b.click();
      await new Promise((si) => requestAnimationFrame(si));
    }
  });
}

/** Resuelve lo que haya podido surgir haciendo algo. */
export async function libre(p: Page) {
  await cerrarCuadros(p);
  for (let i = 0; i < 12 && (await decision(p).count()); i++) await responder(p);
}

export async function hastaDecision(p: Page) {
  await cerrarCuadros(p);
  while (!(await decision(p).count())) { await envejecer(p).click(); await cerrarCuadros(p); }
}

export async function hastaElFinal(p: Page) {
  // Sin animaciones, para no esperar a que termine la de cada decisión.
  await p.emulateMedia({ reducedMotion: 'reduce' });
  const final = p.getByRole('button', { name: 'Empezar otra vida' });
  for (let i = 0; i < 130 && !(await final.count()); i++) await unAnio(p);
  await expect(final).toBeVisible();
  await p.getByRole('button', { name: 'Ver el resumen de su vida' }).click();
  await expect(p.getByRole('heading', { name: 'En cifras' })).toBeVisible();
}

export async function sinDesbordes(p: Page) {
  expect(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  expect(await p.evaluate(() => {
    const c = document.querySelector('.contenido');
    return c ? c.scrollWidth - c.clientWidth : 0;
  })).toBeLessThanOrEqual(0);
}

/** Espera a que esté pintado todo lo que se ve. */
export const reveladas = (p: Page) => p.evaluate(() => new Promise<void>((si) => requestAnimationFrame(() => requestAnimationFrame(() => si()))));


const SITIOS: Record<string, [RegExp, string?]> = {
  'Este año': [/^(Este año|Tu vida)$/], Noticias: [/^(Este año|Tu vida)$/, 'Noticias'], Gente: [/^Gente$/], Actividades: [/^Actividades$/], 'Redes sociales': [/^Actividades$/],
  Trabajo: [/^Trabajo y dinero$/], Dinero: [/^Trabajo y dinero$/, 'Dinero'], Patrimonio: [/^Patrimonio$/], Perfil: [/^Tú$/], Salud: [/^Actividades$/],
};
/** Va a un apartado: primero al sitio del menú y después, si hace falta, a lo de dentro. */
export async function ir(p: Page, nombre: keyof typeof SITIOS) {
  const [sitio, dentro] = SITIOS[nombre]!, luego = p.getByRole('button', { name: 'Decidir luego' });
  await cerrarCuadros(p);
  if (await luego.count()) await luego.click();
  await p.getByRole('navigation', { name: 'Principal' }).getByRole('button', { name: sitio }).click();
  if (nombre === 'Redes sociales') await p.locator('nav.dentro').getByRole('button', { name: 'Redes sociales', exact: true }).click();
  if (nombre === 'Salud') await p.locator('main').getByRole('button', { name: /^Hospital/ }).first().click();
  if (dentro) await p.locator('nav.dentro').getByRole('button', { name: dentro, exact: true }).click();
}

/** Va a una ventanilla del ayuntamiento. */
export async function ayuntamiento(p: Page, ventanilla: string) {
  await ir(p, 'Actividades');
  await p.locator('main').getByRole('button', { name: /^Ayuntamiento/ }).first().click();
  await p.locator('main').getByRole('button', { name: ventanilla, exact: true }).click();
}

/** Abre una sección plegada si no lo está ya. */
export async function desplegar(p: Page, titulo: string) {
  const boton = p.locator('.plegable > :is(h2, h3) > button').filter({ has: p.locator('span').getByText(titulo, { exact: true }) });
  if ((await boton.getAttribute('aria-expanded')) === 'false') await boton.click();
}

/** Cambia de pestaña en Gente. */
export const gente = (p: Page, cual: 'Familia' | 'Amigos' | 'Otros') => p.getByRole('group', { name: 'Qué gente' }).getByRole('button', { name: cual }).click();
/** Enseña todo lo que se puede hacer con alguien, no solo lo recomendado. */
export async function verTodas(p: Page) {
  const boton = p.getByRole('button', { name: /^Ver todas \(/ });
  if (await boton.count()) await boton.click();
}

/** Va al edificio Imagen: aspecto, cirugía, estilo y tatuajes. */
export async function imagen(p: Page) {
  await ir(p, 'Actividades');
  await p.locator('main').getByRole('button', { name: /^Imagen/ }).first().click();
}
