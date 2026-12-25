import { ESPECIALES, misionEspecial, type Especial } from '../../datos/misiones';
import type { Mundo } from '../../motor/tipos';
import { empezarMision, presentarseEspecial } from '../../sistemas';
import { costeEnergia } from '../../sistemas/energia';
import { energiaMision, misionesDe, motivoNoMision, motivoNoPresentarse, plusMision, probabilidadEspecial, tuCarrera } from '../../sistemas/misiones';
import { nombrePuesto } from '../../sistemas/ocupaciones';
import { enMoneda } from '../../sistemas/textos';
import { protagonista } from '../../motor/consultas';
import { Estampa } from '../Estampa';
import { probable } from './Empleo';

type Props = { mundo: Mundo; alCambiar: (mundo: Mundo) => void };
export const DE_ESPECIAL = { astronauta: 'telescopio', espia: 'gafassol' } as const;
const SALIO = ['salió mal', 'salió regular', 'salió muy bien'] as const;

/** Astronauta y servicios de inteligencia. `dejar` es el botón que cierra la puerta. */
export function Especiales({ mundo, alCambiar, dejar }: Props & { dejar: (texto: string) => React.ReactNode }) {
  const c = tuCarrera(mundo), antes = mundo.datos.misiones?.antes ?? [], viva = !protagonista(mundo).fallecimiento;
  const historia = antes.length > 0 && <section><h2>Lo que fuiste</h2><ul className="huellas">{antes.map((a) => <li key={`${a.de}${a.desde}`}>{ESPECIALES[a.de].nombre}, {a.desde}–{a.hasta}, {a.misiones} {a.misiones === 1 ? 'misión' : 'misiones'}</li>)}</ul></section>;
  if (!c) return (
    <>
      {viva && <section>
        <h2>Trabajos con misiones</h2>
        <p className="tranquilo">Hay miles de aspirantes. Las pruebas son una vez al año y piden estar en forma y con la cabeza despierta.</p>
        <ul className="listado">
          {(Object.keys(ESPECIALES) as Especial[]).map((de) => { const f = ESPECIALES[de], no = motivoNoPresentarse(mundo, de); return (
            <li key={de} className="con-dibujo">
              <Estampa de={DE_ESPECIAL[de]} />
              <span><strong>{f.nombre}</strong><small>{f.detalle}. {f.pide}.</small><small className={no ? 'falta' : 'cumple'}>{no ?? `Entrar: ${probable(probabilidadEspecial(mundo, de)).toLowerCase()}`}</small></span>
              <button className="boton" disabled={!!no} onClick={() => alCambiar(presentarseEspecial(mundo, de))} aria-label={`Presentarte: ${f.nombre.toLowerCase()}`}>Presentarte</button>
            </li>
          ); })}
        </ul>
      </section>}
      {historia}
    </>
  );
  const e = mundo.datos.trabajo.empleo!;
  return (
    <>
      <section>
        <h2 className="con-mini"><Estampa de={DE_ESPECIAL[c.de]} />{nombrePuesto(e.oficio, e.puesto, protagonista(mundo))}</h2>
        <p className="situacion">En {e.empresa} desde {c.desde}. {c.de === 'espia' ? 'Para todo el mundo, vendes lámparas.' : 'Entrenas a diario para lo que venga.'}</p>
        <h3>Misiones</h3>
        <ul className="listado">
          {misionesDe(c.de).map((m) => { const no = motivoNoMision(mundo, m.id); return (
            <li key={m.id}>
              <span><strong>{m.nombre}</strong><small>{m.detalle}. Energía: {costeEnergia(mundo, energiaMision(c.de))}.</small>{no && <small className="falta">{no}</small>}</span>
              <span className="cifra"><b>{enMoneda(mundo, plusMision(mundo, m))}</b><small>de plus</small></span>
              <button className="boton" disabled={!!no} onClick={() => alCambiar(empezarMision(mundo, m.id))} aria-label={`Aceptar la misión: ${m.nombre}`}>Aceptar</button>
            </li>
          ); })}
        </ul>
        {!mundo.datos.sucesos.pendiente && <div className="ajuste">{dejar(c.de === 'espia' ? 'Dejar el servicio' : 'Dejar la agencia')}</div>}
      </section>
      {c.hechas.length > 0 && <section><h2>Tus misiones</h2><ol className="historia">{c.hechas.toReversed().map((h, i) => <li key={i}><small>{h.anio}</small><p>{misionEspecial(h.id)!.nombre}: {SALIO[h.salio]}</p></li>)}</ol></section>}
      {historia}
    </>
  );
}
