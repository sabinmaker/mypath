import { PIEZAS, SUBASTAS } from '../../../datos/coleccion';
import { edadDe, protagonista } from '../../../motor/consultas';
import { empezarPuja, exponerColeccion, pujar, retirarsePuja, tasarPieza, venderPieza } from '../../../sistemas';
import { costeExperto, costeExponer, loteDe, motivoNoEmpezarPuja, motivoNoExponer, motivoNoPujar, motivoNoTasar, motivoNoVenderPieza, siguientePuja, valorLote, valorPieza } from '../../../sistemas/coleccion';
import { enMoneda } from '../../../sistemas/textos';
import { DibujoPieza, SalaSubasta } from '../../escenas/Sala';
import { propio, type PropsPatrimonio } from './piezas';

/** La sala de subastas y lo que ya tienes en casa. */
export function Subastas({ mundo, alCambiar }: PropsPatrimonio) {
  const { lotes, piezas, puja, ultima } = mundo.datos.coleccion, yo = protagonista(mundo), lote = puja && loteDe(mundo, puja.lote), noExponer = motivoNoExponer(mundo);
  const motivos = [...new Set(lotes.map((l) => motivoNoEmpezarPuja(mundo, l.id)))], comun = motivos.length === 1 ? motivos[0]! : null;
  if (edadDe(mundo, yo) < 18) return <section><h2>Subastas</h2><p className="tranquilo">Podrás pujar a los 18 años.</p></section>;
  return (
    <>
      <section>
        <h2>{puja ? 'La puja está abierta' : 'Lotes de este año'}</h2>
        {ultima && !puja && <p className="situacion" role="status">{ultima}</p>}
        {puja && lote ? (
          <div className="tapete martillo" aria-live="polite">
            <SalaSubasta mundo={mundo} lote={lote.id} tipo={lote.tipo} rondas={puja.rondas} />
            <div><h3>{lote.nombre}</h3><p>{puja.rondas ? 'Alguien de la sala ofrece' : 'Precio de salida'}</p><p className="puja">{enMoneda(mundo, puja.precio)}</p><p>La casa calcula que vale entre {enMoneda(mundo, lote.entre[0])} y {enMoneda(mundo, lote.entre[1])}.</p></div>
            <div className="opciones">
              <button className="boton principal" disabled={!!motivoNoPujar(mundo)} onClick={() => alCambiar(pujar(mundo))}>Pujar {enMoneda(mundo, siguientePuja(mundo))}</button>
              <button className="boton" disabled={!!motivoNoPujar(mundo, true)} onClick={() => alCambiar(pujar(mundo, true))}>Subir fuerte a {enMoneda(mundo, siguientePuja(mundo, true))}</button>
              <button className="boton" onClick={() => alCambiar(retirarsePuja(mundo))}>Retirarte</button>
            </div>
            {motivoNoPujar(mundo) && <p>{motivoNoPujar(mundo)} para seguir.</p>}
          </div>
        ) : (
          <>
            <p className="tranquilo">Pujas contra la sala. Algunas piezas son copias: una persona experta casi siempre lo nota. Puedes ir a {SUBASTAS.porAnio} subastas al año, y cada una gasta energía.</p>
            {comun && propio(comun) && <p className="tranquilo">{comun}.</p>}
            {lotes.length ? (
              <ul className="listado lotes">
                {lotes.map((l) => {
                  const no = motivoNoEmpezarPuja(mundo, l.id), noTasar = motivoNoTasar(mundo, { lote: l.id });
                  return (
                    <li key={l.id}>
                      <DibujoPieza tipo={l.tipo} />
                      <span><strong>{l.nombre}</strong><small>{PIEZAS[l.tipo].nombre}, {l.epoca}</small><small>Entre {enMoneda(mundo, l.entre[0])} y {enMoneda(mundo, l.entre[1])}</small>
                        {l.informe && <small className={l.informe === 'buena' ? 'cumple' : 'falta'}>{l.informe === 'buena' ? 'La experta cree que es auténtica' : 'La experta cree que es una copia'}</small>}
                        {no !== comun && propio(no) && <small className="falta">{propio(no)}</small>}</span>
                      <span className="cifra"><b>{enMoneda(mundo, l.salida)}</b><small>de salida</small></span>
                      <span className="opciones">
                        <button className="boton pequeno" disabled={!!no} aria-label={`Pujar por ${l.nombre}`} onClick={() => alCambiar(empezarPuja(mundo, l.id))}>Ir a pujar</button>
                        {!l.informe && <button className="boton pequeno" disabled={!!noTasar} title={noTasar ?? undefined} aria-label={`Consultar a una experta sobre ${l.nombre}`} onClick={() => alCambiar(tasarPieza(mundo, { lote: l.id }))}>Consultar, {enMoneda(mundo, costeExperto(mundo, valorLote(l)))}</button>}
                      </span>
                    </li>
                  );
                })}
              </ul>
            ) : <p className="tranquilo">No quedan lotes. El año que viene habrá otros.</p>}
          </>
        )}
      </section>

      {!puja && (
        <section>
          <h2>Tu colección</h2>
          {piezas.length === 0 ? <p className="tranquilo">Todavía no tienes ninguna pieza. Lo que compres aparecerá aquí, y su precio cambiará cada año.</p> : (
            <>
              <ul className="listado lotes">
                {piezas.map((p) => {
                  const no = motivoNoVenderPieza(mundo, p.id), noTasar = motivoNoTasar(mundo, { pieza: p.id });
                  return (
                    <li key={p.id}>
                      <DibujoPieza tipo={p.tipo} />
                      <span><strong>{p.nombre}</strong><small>{PIEZAS[p.tipo].nombre}, {p.epoca}. Pagaste {enMoneda(mundo, p.compra)}</small>{p.sabido && <small className={p.falsa ? 'falta' : 'cumple'}>{p.falsa ? 'Es una copia' : 'Es auténtica'}</small>}{propio(no) && <small>{propio(no)}</small>}</span>
                      <span className="cifra"><b>{enMoneda(mundo, valorPieza(p))}</b><small>vale ahora</small></span>
                      <span className="opciones">
                        <button className="boton pequeno" disabled={!!no} aria-label={`Vender en subasta ${p.nombre}`} onClick={() => alCambiar(venderPieza(mundo, p.id, 'subasta'))}>Subastar</button>
                        <button className="boton pequeno" disabled={!!no} aria-label={`Vender a un marchante ${p.nombre}`} onClick={() => alCambiar(venderPieza(mundo, p.id, 'marchante'))}>Vender ya, {enMoneda(mundo, Math.round(valorPieza(p) * SUBASTAS.marchante))}</button>
                        {!p.sabido && <button className="boton pequeno" disabled={!!noTasar} aria-label={`Comprobar si es auténtica ${p.nombre}`} onClick={() => alCambiar(tasarPieza(mundo, { pieza: p.id }))}>Comprobar, {enMoneda(mundo, costeExperto(mundo, p.valor))}</button>}
                      </span>
                    </li>
                  );
                })}
              </ul>
              <div className="acciones"><button className="boton" disabled={!!noExponer} onClick={() => alCambiar(exponerColeccion(mundo))}>Exponer tu colección, {enMoneda(mundo, costeExponer(mundo))}</button></div>
              <p className="tranquilo antes">{propio(noExponer) ? `${propio(noExponer)}.` : 'Al exponerla la verá mucha gente, también quien sabe distinguir una copia.'} En subasta puedes sacar más o menos de lo que vale, y la casa se queda un {Math.round(SUBASTAS.comision * 100)} %.</p>
            </>
          )}
        </section>
      )}
    </>
  );
}
