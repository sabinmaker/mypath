import { expect, type Page } from '@playwright/test';

export const envejecer = (p: Page) => p.getByRole('button', { name: 'Envejecer un año' });
export const decision = (p: Page) => p.locator('.decision');

/** Empieza una vida con todo al azar. */
export async function nacer(p: Page) {
  await p.getByRole('button', { name: 'Nueva vida' }).click();
  await p.getByRole('button', { name: 'Vida al azar' }).click();
}

/** Avanza un año, resolviendo antes la decisión pendiente si la hay. */
export async function unAnio(p: Page) {
  while (await envejecer(p).isDisabled()) await decision(p).getByRole('button').first().click();
  await envejecer(p).click();
}

/** Resuelve lo que haya podido surgir haciendo algo. */
export async function libre(p: Page) {
  for (let i = 0; i < 12 && (await decision(p).count()); i++) await decision(p).locator('button:enabled').first().click();
}

export async function hastaDecision(p: Page) {
  while (!(await decision(p).count())) await envejecer(p).click();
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
