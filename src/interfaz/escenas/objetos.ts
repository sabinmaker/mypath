/** El dibujo de cada cosa que se compra, sobre su paño. Lienzo de 300 × 190. */
import type { FichaObjeto, FormaJoya } from '../../datos/objetos';
import { cosa } from '../../dibujos/cosas.mjs';
import { joya, VISTA } from '../../dibujos/joyas.mjs';

export const VISTA_OBJETO = VISTA;
export const LUCES_OBJETO = { luces: '', foto: 640 };
/** Los que tienen ficha propia desde siempre. */
const FIJAS: Record<string, FormaJoya> = {
  'anillo-acero': { estilo: 'liso', metal: 'acero' }, 'anillo-plata': { estilo: 'solitario', metal: 'plata', gema: 'circonita' }, 'anillo-trenzado': { estilo: 'trenzado', metal: 'plata' }, 'anillo-oro': { estilo: 'liso', metal: 'oro' }, 'anillo-zafiro': { estilo: 'solitario', metal: 'blanco', gema: 'zafiro' }, 'anillo-diamante': { estilo: 'solitario', metal: 'blanco', gema: 'diamante' }, 'anillo-esmeralda': { estilo: 'tresillo', metal: 'rosa', gema: 'esmeralda' }, 'anillo-halo': { estilo: 'halo', metal: 'platino', gema: 'diamante' }, 'anillo-rosa': { estilo: 'solitario', metal: 'platino', gema: 'diamanteRosa' },
  'cadena-acero': { estilo: 'fina', metal: 'acero' }, 'cadena-plata': { estilo: 'cubana', metal: 'plata' }, 'cadena-oro': { estilo: 'fina', metal: 'oro' }, 'cadena-gruesa': { estilo: 'cubana', metal: 'oro' }, 'cadena-diamantes': { estilo: 'engastada', metal: 'blanco', gema: 'diamante' },
  'collar-cuentas': { estilo: 'cuentas', metal: 'vidrio' }, 'collar-luna': { estilo: 'luna', metal: 'plata', gema: 'opalo' }, 'collar-inicial': { estilo: 'medalla', metal: 'oro' }, 'collar-perlas': { estilo: 'hilera', metal: 'oro', gema: 'perla' }, 'collar-rubies': { estilo: 'gargantilla', metal: 'blanco', gema: 'rubi' },
  'pulsera-cuero': { estilo: 'aro', metal: 'cuero' }, 'pulsera-plata': { estilo: 'aro', metal: 'plata' }, 'pulsera-oro': { estilo: 'malla', metal: 'oro' }, 'pulsera-riviere': { estilo: 'hilera', metal: 'blanco', gema: 'diamante' },
  'pendientes-aro': { estilo: 'aros', metal: 'oro' }, 'pendientes-plata': { estilo: 'hojas', metal: 'plata' }, 'pendientes-perla': { estilo: 'boton', metal: 'oro', gema: 'perla' }, 'pendientes-diamante': { estilo: 'boton', metal: 'blanco', gema: 'diamante' }, 'pendientes-zafiro': { estilo: 'largos', metal: 'platino', gema: 'zafiro' },
  'reloj-acero': { estilo: 'cuarzo-blanca', metal: 'acero' }, 'reloj-automatico': { estilo: 'automatico-negra', metal: 'acero' }, 'reloj-suizo': { estilo: 'automatico-azul', metal: 'acero' }, 'reloj-buceo': { estilo: 'buzo-verde', metal: 'acero' }, 'reloj-complicado': { estilo: 'luna-blanca', metal: 'rosa' },
  'broche-esmalte': { estilo: 'pajaro', metal: 'esmalte' }, 'broche-antiguo': { estilo: 'flor', metal: 'oro', gema: 'esmeralda' },
};

const hechos = new Map<string, string>();
export function dibujoObjeto(f: FichaObjeto): string {
  const forma = f.forma ?? FIJAS[f.id];
  if (!hechos.has(f.id)) hechos.set(f.id, f.clase && forma ? joya(f.clase, forma.estilo, forma.metal, forma.gema) : cosa(...(f.pinta ?? ['cesta', '#b98050'])));
  return hechos.get(f.id)!;
}
