/** Dejar de golpe todo lo que te ocupa: lo usan el servicio militar y la prisión. */
import type { Contexto } from '../motor/tipos';
import { servicioDe } from './ejercito';
import { tuCargo } from './politica';

/** Hay que llamarla antes de apuntar que estás fuera. Devuelve el oficio que tenías. */
export function soltarOcupaciones(ctx: Contexto, estudios: string | null): string | null {
  const { mundo } = ctx, d = mundo.datos, oficio = d.trabajo.empleo && !['politico', 'deportista'].includes(d.trabajo.empleo.oficio) ? d.trabajo.empleo.oficio : null;
  if (tuCargo(mundo)) ctx.emitir('politica.dimitir', { aLaFuerza: true });
  if ((d.atleta.equipo || d.atleta.individual)) ctx.emitir('atleta.dejar', { que: 'equipo', aLaFuerza: true });
  const militar = !!servicioDe(mundo);
  if (militar) ctx.emitir('ejercito.dejar', { aLaFuerza: true });
  if (d.autonomo.actual) ctx.emitir('autonomo.cerrar', {});
  if (d.trabajo.empleo) ctx.emitir('trabajo.deja', {});
  ctx.emitir('trabajo.sinParo', {});
  if (estudios && d.estudios.curso) ctx.emitir('estudios.deja', { texto: estudios });
  return militar ? null : oficio;
}
