import { Lock } from 'lucide-react';
import { useState } from 'react';
import { ACTOS_FAMA, ORDEN_ACTOS, PRODUCTOS, REPRESENTANTE, RESPUESTAS, RUMORES, type IdActo, type Marca, type Respuesta, type TipoProducto } from '../../../datos/fama';
import { protagonista } from '../../../motor/consultas';
import type { Mundo } from '../../../motor/tipos';
import { actoDeFama, ajustarRepresentante, hacerCampana, lanzarProducto, responderRumor } from '../../../sistemas';
import { cobroActo, cobroCampana, costeDemanda, costeProducto, marcasDelAnio, motivoNoActo, motivoNoCampana, motivoNoFama, motivoNoProducto, motivoNoRepresentante, motivoNoResponder, REQ_CAMPANA, reqActo, reqProducto } from '../../../sistemas/fama';
import { describirFama, famaDe, motivosFama } from '../../../sistemas/popularidad';
import { enMoneda, entreMoneda } from '../../../sistemas/textos';
import { Dialogo } from '../../Dialogo';
import { Estampa } from '../../Estampa';
import type { NombreEstampa } from '../../estampas/tablas';
import { MedidorFama } from '../../Medidor';
import { enLista } from '../../textos';
import { Fila, Gasto } from './piezas';

const DIBUJO: Record<IdActo | TipoProducto, NombreEstampa> = { autografos: 'pluma', solidario: 'manos', alfombra: 'gafassol', tele: 'tele', revista: 'prensa', libro: 'libro', documental: 'claqueta', perfume: 'frasco', ropa: 'tijeras' };

/** El edificio de la fama. Está cerrado hasta que la gente te conoce por la calle. */
export function Fama({ mundo, alCambiar }: { mundo: Mundo; alCambiar: (m: Mundo) => void }) {
  const [marca, setMarca] = useState<Marca | null>(null), cerrado = motivoNoFama(mundo), yo = protagonista(mundo);
  if (yo.fallecimiento) return null;
  if (cerrado) return (
    <section className="fama-cerrada">
      <Lock aria-hidden size={34} />
      <h2>Aún no puedes entrar</h2>
      <p>{cerrado}. Se llega con el deporte, la música, el cine, la política, las redes o cualquier vida que la gente quiera seguir de cerca.</p>
      <p className="tranquilo">Dentro te esperan campañas, televisión, revistas, alfombras rojas y hasta un perfume con tu nombre.</p>
    </section>
  );
  const n = famaDe(mundo), d = mundo.datos.fama, rumor = d.rumor && RUMORES.find((r) => r.id === d.rumor!.id), campana = motivoNoCampana(mundo), motivos = motivosFama(mundo, yo.id).map(([t]) => t.toLowerCase());
  return (
    <>
      <section className="tu-fama">
        <h2>Tu fama</h2>
        <MedidorFama valor={n} texto={describirFama(n)} />
        <p>{motivos.length ? `Te la ${motivos.length > 1 ? 'dan' : 'da'} ${enLista(motivos)}.` : 'Ahora mismo no la alimenta nada: se irá apagando.'} Lo que salga bien la sube y lo que salga mal la baja.</p>
      </section>
      {rumor && (
        <section className="rumor">
          <h2>Hay un rumor</h2>
          <p>{rumor.texto}</p>
          <div className="elecciones dobles">
            {(Object.keys(RESPUESTAS) as Respuesta[]).map((r) => { const no = motivoNoResponder(mundo, r); return <button key={r} disabled={!!no} onClick={() => alCambiar(responderRumor(mundo, r))}><strong>{RESPUESTAS[r].nombre}</strong><small>{no ?? `${RESPUESTAS[r].detalle}${r === 'demandar' ? `. Cuesta ${enMoneda(mundo, costeDemanda(mundo))}` : ''}`}</small></button>; })}
          </div>
        </section>
      )}
      <section>
        <h2>Marcas que te buscan</h2>
        <ul className="listado">
          {marcasDelAnio(mundo).map((m) => <Fila key={m.id} dibujo={<Estampa de="apreton" />} titulo={m.nombre} detalle={`${m.que}${m.aviso ? `. ${m.aviso}` : ''}`} precio={entreMoneda(mundo, cobroCampana(mundo, m))} gasto={<Gasto mundo={mundo} energia={REQ_CAMPANA.energia!} />} motivo={campana} boton="Aceptar" etiqueta={`Hacer la campaña de ${m.nombre}`} alPulsar={() => (m.riesgo > 0.5 ? setMarca(m) : alCambiar(hacerCampana(mundo, m.id)))} />)}
        </ul>
        <p className="tranquilo">Cada año llaman otras. Cuanta más fama, mejores marcas.</p>
      </section>
      <section>
        <h2>Dejarte ver</h2>
        <ul className="listado">
          {ORDEN_ACTOS.map((id) => { const f = ACTOS_FAMA[id], paga = cobroActo(mundo, id); return <Fila key={id} dibujo={<Estampa de={DIBUJO[id]} />} titulo={f.nombre} detalle={f.detalle} {...(paga[1] && { precio: entreMoneda(mundo, paga) })} gasto={<Gasto mundo={mundo} energia={reqActo(id).energia!} />} motivo={motivoNoActo(mundo, id)} boton="Hacerlo" etiqueta={`${f.nombre}: hacerlo`} alPulsar={() => alCambiar(actoDeFama(mundo, id))} />; })}
        </ul>
      </section>
      <section>
        <h2>Con tu nombre</h2>
        <ul className="listado">
          {(Object.keys(PRODUCTOS) as TipoProducto[]).map((id) => { const f = PRODUCTOS[id], p = d.productos.find((x) => x.que === id); return <Fila key={id} dibujo={<Estampa de={DIBUJO[id]} />} titulo={f.nombre} detalle={p ? `A la venta desde ${p.desde}. ${p.ganado ? `Te ha dado ${enMoneda(mundo, p.ganado)}` : 'Verás lo que vende al acabar el año'}` : f.detalle} {...(!p && { precio: enMoneda(mundo, costeProducto(mundo, id)) })} gasto={!p && <Gasto mundo={mundo} energia={reqProducto(id).energia!} />} motivo={motivoNoProducto(mundo, id)} boton={p ? 'A la venta' : 'Lanzarlo'} etiqueta={`${f.nombre}: lanzarlo`} alPulsar={() => alCambiar(lanzarProducto(mundo, id))} />; })}
        </ul>
      </section>
      <section>
        <h2>Representante</h2>
        <ul className="listado">
          <Fila dibujo={<Estampa de="maletin" />} titulo={d.representante ?? 'Contratar a un representante'} detalle={d.representante ? 'Te lleva los contratos' : `Consigue contratos mejores y todo sale un poco mejor. Se queda ${Math.round(REPRESENTANTE.parte * 100)} de cada 100`} motivo={motivoNoRepresentante(mundo)} boton={d.representante ? 'Despedir' : 'Contratar'} etiqueta={d.representante ? `Despedir a ${d.representante}` : 'Contratar a un representante'} alPulsar={() => alCambiar(ajustarRepresentante(mundo, !d.representante))} />
        </ul>
      </section>
      {marca && (
        <Dialogo titulo={`¿Anunciar ${marca.nombre}?`} alCerrar={() => setMarca(null)}>
          <p>{marca.aviso}. Puede costarte fama y que hablen mal de ti. Te pagan {entreMoneda(mundo, cobroCampana(mundo, marca))}.</p>
          <div className="acciones"><button className="boton principal" onClick={() => { const { id } = marca; setMarca(null); alCambiar(hacerCampana(mundo, id)); }}>Aceptar</button><button className="boton suave" onClick={() => setMarca(null)}>Mejor no</button></div>
        </Dialogo>
      )}
    </>
  );
}
