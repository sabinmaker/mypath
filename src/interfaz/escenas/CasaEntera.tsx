import { ciudadPorId } from '../../datos/paises';
import { ORDEN_MEJORAS, type TipoCasa, type Mejora } from '../../datos/viviendas';
import { casa, VISTA } from '../../dibujos/casas.mjs';
import { Dibujo } from './Escenario';

export interface PorFuera { id: number; tipo: TipoCasa; estado: number; ciudadId: string; mejoras?: Partial<Record<Mejora, number>> }
const LUZ = { luces: '', foto: 680 }, hechas = new Map<string, string>();
/** La casa entera, en su sitio, con lo que se le ha añadido y con el estado en que está. */
export function dibujoCasa({ id, tipo, estado, ciudadId, mejoras }: PorFuera): string {
  const { entorno } = ciudadPorId(ciudadId), puestas = ORDEN_MEJORAS.filter((m) => mejoras?.[m] !== undefined), como = estado < 32 ? 20 : estado < 35 ? 33 : estado < 40 ? 38 : estado < 55 ? 50 : estado < 60 ? 58 : 90;
  const clave = [id, tipo, como, entorno, puestas].join('|');
  if (!hechas.has(clave)) { if (hechas.size > 60) hechas.clear(); hechas.set(clave, casa({ id, tipo, estado: como, entorno, mejoras: puestas })); }
  return hechas.get(clave)!;
}
export const CasaEntera = ({ de }: { de: PorFuera }) => <Dibujo clase="casa-dibujo" vista={VISTA} corte="xMidYMid slice" s={dibujoCasa(de)} bulto={LUZ} />;
