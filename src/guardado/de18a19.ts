import { loteriaInicial } from '../sistemas/loteria';

/** Llega la lotería: nadie ha jugado todavía. */
export function de18a19(mundo: any): any {
  mundo.datos.loteria = loteriaInicial();
  return mundo;
}
