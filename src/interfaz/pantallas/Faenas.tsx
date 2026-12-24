import type { Mundo } from '../../motor/tipos';
import { hacerFaena } from '../../sistemas';
import { CLASES_FAENA } from '../../datos/faenas';
import { costeEnergia } from '../../sistemas/energia';
import { faenasDe, motivoNoFaena, oficiosDeFaena, pagaFaena, probabilidadFaena } from '../../sistemas/faenas';
import { enMoneda } from '../../sistemas/textos';
import { probable } from './Empleo';
import { Estampa } from '../Estampa';
import { DE_FAENA } from '../estampas/tablas';

/** Lo que solo se hace en tu oficio. */
export function Faenas({ mundo, propio, alCambiar }: { mundo: Mundo; propio: boolean; alCambiar: (m: Mundo) => void }) {
  const o = oficiosDeFaena(mundo).find((x) => x.propio === propio);
  if (!o) return null;
  return (
    <div className="ajuste">
      <h3>Lo propio de tu oficio: {o.nombre.toLowerCase()}</h3>
      <div className="elecciones dobles">
        {faenasDe(o.oficio).map((f, i) => {
          const c = CLASES_FAENA[f.clase], no = motivoNoFaena(mundo, o.oficio, i), paga = pagaFaena(mundo, o.oficio, i), p = probabilidadFaena(mundo, o.oficio, i);
          return <button key={i} disabled={!!no} onClick={() => alCambiar(hacerFaena(mundo, o.oficio, i))}><Estampa de={DE_FAENA[f.clase]!} /><strong>{f.nombre}</strong><small>{no ?? [paga ? `Te pagan ${enMoneda(mundo, paga)}` : c.detalle, `Energía: ${costeEnergia(mundo, { energia: c.energia })}`, ...(p < 1 ? [probable(p)] : [])].join('. ')}</small></button>;
        })}
      </div>
    </div>
  );
}
