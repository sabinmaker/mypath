/** Lo que tienes para practicar: cuál usas, cómo está y cuánto se gasta. */
import { cundeCon, GASTADO, GASTO_USO, haceFalta, PRESTADO, ROTO, sirvePara, unMaterial } from '../datos/material';
import { objetoPorId } from '../datos/objetos';
import type { Contexto, Mundo } from '../motor/tipos';
import { estaPreso } from './ausencia';
import type { Objeto } from './bienes';

/** Los tuyos que valen para eso, del que mejor se aprende al que peor. */
export const tuMaterial = (mundo: Mundo, aficion: string, estilo?: string): Objeto[] =>
  mundo.datos.bienes.objetos.filter((o) => sirvePara(objetoPorId(o.ficha), aficion, estilo)).sort((a, b) => cundeCon(b.estado, objetoPorId(b.ficha).calidad) - cundeCon(a.estado, objetoPorId(a.ficha).calidad));
const listo = (o: Objeto) => !o.guardado && o.estado >= ROTO;

export type Material = { falta: string | null; /** El que usas, o ninguno si te lo prestan en clase. */ usa: Objeto | null; prestado: boolean };
/** Qué usarías, o por qué no puedes practicar. `cual`: uno en concreto. */
export function materialPara(mundo: Mundo, aficion: string, { estilo, como, objeto }: { estilo?: string | undefined; como?: string | undefined; objeto?: number | undefined }): Material {
  if (!haceFalta(aficion)) return { falta: null, usa: null, prestado: false };
  const tuyos = tuMaterial(mundo, aficion, estilo).filter((o) => objeto === undefined || o.id === objeto), usa = tuyos.find(listo) ?? null;
  if (usa) return { falta: null, usa, prestado: false };
  if ((aficion === 'musica' && como === 'clases') || estaPreso(mundo, mundo.protagonistaId)) return { falta: null, usa: null, prestado: true };
  const que = unMaterial(aficion, estilo);
  return { usa: null, prestado: false, falta: !tuyos.length ? `Te hace falta ${que}` : tuyos.some((o) => o.estado >= ROTO) ? 'Lo tienes guardado. Sácalo en «Patrimonio»' : 'Está demasiado estropeado. Repáralo en «Patrimonio»' };
}
/** Lo que se aprende con lo que usas. */
export const cundeMaterial = (m: Material) => (m.prestado ? PRESTADO : m.usa ? cundeCon(m.usa.estado, objetoPorId(m.usa.ficha).calidad) : 1);
/** Cada vez que se usa se gasta un poco. Lo bueno aguanta más. */
export function gastarMaterial(ctx: Contexto, o: Objeto) {
  const f = objetoPorId(o.ficha), antes = o.estado;
  o.estado = Math.max(5, Math.round((o.estado - ctx.azar.entero(...GASTO_USO) * (1.35 - f.calidad * 0.2)) * 10) / 10);
  const cruza = (n: number) => antes >= n && o.estado < n;
  if (cruza(ROTO)) ctx.emitir('diario.anotar', { texto: `${f.nombre}: se ha estropeado del todo. Hasta que lo repares no podrás usarlo.` });
  else if (cruza(GASTADO)) ctx.emitir('diario.anotar', { texto: `${f.nombre}: ya se nota el uso, y así se aprende más despacio. Una reparación le vendría bien.`, menor: true });
}
