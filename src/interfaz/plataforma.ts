import { almacenWeb } from '../../plataformas/web/almacen';
import type { Almacen } from '../guardado/almacen';

/** Lo que ofrece el programa de Windows (plataformas/pc/puente.cjs). */
interface PuentePc extends Almacen {
  hayCambios(si: boolean): void;
  alPedirCierre(aviso: () => void): () => void;
  salir(): void;
}

declare global {
  interface Window { miVida?: PuentePc }
}

export const pc = window.miVida ?? null;
export const almacen: Almacen = pc ?? almacenWeb;
