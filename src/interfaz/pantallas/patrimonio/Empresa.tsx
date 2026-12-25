import { useState } from 'react';
import { COCINAS, type Cocina } from '../../../datos/cocina';
import { articulosDe, CON_EL_PERSONAL, MOTIVOS, MOTIVOS_EQUIPO, PROPIO, type ConPersonal, type Motivo, type MotivoEquipo } from '../../../datos/propio';
import { aceptarEncargoEmpresa, cambiarOferta, conPersonal, ficharTrabajador, hacerJugada, motivarEquipo } from '../../../sistemas';
import type { Empresa } from '../../../sistemas/empresas';
import {
  candidatosDe, cobra, CON_NOMBRE, costeCocina, costeCurso, costeDespedir, costeJugada, costeMotivarEquipo, costeMotivo, dineroEncargo, encargosDe, equipoDe, leMueve, motivoNoEncargo, motivoNoEquipo, motivoNoMotivo, motivoNoJugada, motivoNoPersonal, ofertaDe, palabraRinde, precioDe, probabilidadEncargo, probabilidadJugada, topeOferta, ventasDe, type Trabajador,
} from '../../../sistemas/plantilla';
import { conSimbolo, enMoneda, segunGenero } from '../../../sistemas/textos';
import { paisDe } from '../../../sistemas/lugar';
import { Dialogo } from '../../Dialogo';
import { Estampa } from '../../Estampa';
import { estampaPlato } from '../../estampas/platos';
import { queSois, tratoDe } from '../../../sistemas/trato-equipo';
import { Medidor, palabra } from '../../Medidor';
import { Plegable } from '../../Plegable';
import { probable } from '../Empleo';
import { Fila, propio, type PropsPatrimonio } from './piezas';

type Props = PropsPatrimonio & { e: Empresa };
const mil = (n: number) => Math.round(n).toLocaleString('es-ES', { useGrouping: 'always' } as Intl.NumberFormatOptions);

/** La carta de un restaurante o el catálogo de cualquier otro negocio, con lo que se vende de cada cosa. */
export function Oferta({ mundo, alCambiar, e }: Props) {
  const quieto = !!mundo.datos.sucesos.pendiente, f = PROPIO[e.tipo], [lista, setLista] = useState<string[] | null>(null), [otra, setOtra] = useState<Cocina | null>(null);
  if (!f) return null;
  const todos = articulosDe(e.tipo, e.cocina), tuya = ofertaDe(e), eleccion = lista ?? tuya, tope = topeOferta(e), ventas = ventasDe(e, mundo), cambia = lista !== null && (lista.length !== tuya.length || lista.some((x) => !tuya.includes(x)));
  const precio = (n: number) => { const v = precioDe(mundo, e, n); return v < 20 ? `${v.toLocaleString('es-ES', { maximumFractionDigits: 2 })} ${paisDe(mundo).simbolo}` : conSimbolo(v, paisDe(mundo).simbolo); };
  const poner = (id: string) => setLista(eleccion.includes(id) ? eleccion.filter((x) => x !== id) : [...eleccion, id]);
  const mejor = [...ventas].sort((a, b) => b.deja - a.deja)[0], peor = [...ventas].sort((a, b) => a.deja - b.deja)[0], nombre = (id?: string) => todos.find((a) => a.id === id)?.nombre.toLowerCase();
  return (
    <Plegable nivel="h3" titulo={f.oferta} nota={`${tuya.length} de ${todos.length}`}>
      <p className="tranquilo">{e.tipo === 'restaurante' ? `Cocina ${COCINAS[e.cocina ?? 'mediterranea'].nombre.toLowerCase()}. ` : ''}Elige qué ofreces, hasta {tope}. Demasiadas cosas cansan y se desperdicia más.{ventas.length > 1 ? ` El año pasado lo que más dejó fue: ${nombre(mejor?.id)}. Lo que menos: ${nombre(peor?.id)}.` : ' Al acabar el año sabrás cuánto se vende de cada una.'}</p>
      <ul className="carta">
        {todos.map((a) => {
          const v = ventas.find((x) => x.id === a.id), dentro = eleccion.includes(a.id);
          return (
            <li key={a.id} className={dentro ? 'dentro' : undefined}>
              <label>
                <input type="checkbox" checked={dentro} disabled={quieto || (!dentro && eleccion.length >= tope)} onChange={() => poner(a.id)} />
                {a.dibujo && <Estampa de={estampaPlato(a)} />}
                <span><strong>{a.nombre}</strong><small>Se cobra a {precio(a.precio)} y cuesta {precio(a.coste)}</small>
                  {v ? <small className={v.tira >= 1.15 ? 'bien' : v.tira < 0.7 ? 'mal' : undefined}><b>{mil(v.unidades)}</b> {f.unidad} al año, deja {enMoneda(mundo, v.deja)}. {v.tira >= 1.15 ? 'Se vende mucho' : v.tira < 0.7 ? 'Se vende poco' : 'Se vende bien'}</small> : dentro && <small>Aún sin datos de ventas</small>}
                </span>
              </label>
            </li>
          );
        })}
      </ul>
      <div className="acciones">
        <button className="boton principal" disabled={quieto || !cambia || !eleccion.length} onClick={() => { setLista(null); alCambiar(cambiarOferta(mundo, e.id, { oferta: eleccion })); }}>Guardar los cambios</button>
        {cambia && <button className="boton suave" onClick={() => setLista(null)}>Dejarlo como estaba</button>}
        {e.tipo === 'restaurante' && <button className="boton suave" disabled={quieto} onClick={() => setOtra(e.cocina ?? 'mediterranea')}>Cambiar de cocina</button>}
      </div>
      {otra && (
        <Dialogo titulo="Cambiar de cocina" alCerrar={() => setOtra(null)}>
          <p>Cambian la cocina, la carta y parte de la clientela.{e.historial.length ? ` Cuesta ${enMoneda(mundo, costeCocina(mundo, e))} de la caja y se pierde algo de fama.` : ' Como acabas de abrir, no cuesta nada.'}</p>
          <label className="campo"><span>Tipo de cocina</span><select value={otra} onChange={(x) => setOtra(x.target.value as Cocina)}>{(Object.keys(COCINAS) as Cocina[]).map((c) => <option key={c} value={c}>{COCINAS[c].nombre}</option>)}</select><small>{COCINAS[otra].detalle}.</small></label>
          <div className="acciones">
            <button className="boton principal" disabled={otra === (e.cocina ?? 'mediterranea') || (e.historial.length > 0 && e.caja < costeCocina(mundo, e))} onClick={() => { setOtra(null); setLista(null); alCambiar(cambiarOferta(mundo, e.id, { cocina: otra })); }}>Cambiar</button>
            <button className="boton suave" onClick={() => setOtra(null)}>Volver</button>
          </div>
        </Dialogo>
      )}
    </Plegable>
  );
}

const tono = (n: number) => (n >= 60 ? 'verde' : n >= 40 ? 'ambar' : 'rojo');
/** La línea de rendimiento: verde si va bien, amarilla si va justo y roja si va mal. */
export const Rinde = ({ t }: { t: Pick<Trabajador, 'nombre' | 'rinde'> }) => (
  <div className={`rinde ${tono(t.rinde)}`}><span>Rendimiento</span><b>{palabraRinde(t.rinde)}, {t.rinde}</b><div role="meter" aria-label={`Rendimiento de ${t.nombre}`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={t.rinde} aria-valuetext={`${t.rinde} de 100, ${palabraRinde(t.rinde)}`}><i style={{ transform: `scaleX(${t.rinde / 100})` }} /></div></div>
);
const ORDEN: ConPersonal[] = ['conversar', 'cumplido', 'subir', 'motivar', 'felicitar', 'formar', 'hablar', 'ascender', 'exigir', 'bajar', 'despedir'];

/** La gente de la empresa. Hablando y con algún cumplido se puede llegar a una amistad, o a algo más. */
export function Equipo({ mundo, alCambiar, e }: Props) {
  const [quien, setQuien] = useState<number | null>(null), [seguro, setSeguro] = useState(false), [busca, setBusca] = useState(false), [motiva, setMotiva] = useState(false), [todos, setTodos] = useState(false), quieto = !!mundo.datos.sucesos.pendiente;
  const equipo = equipoDe(mundo, e), t = quien === null ? undefined : equipo[quien], media = equipo.length ? Math.round(equipo.reduce((n, x) => n + x.rinde, 0) / equipo.length) : 0;
  const cerrar = () => { setQuien(null); setSeguro(false); setMotiva(false); };
  return (
    <Plegable nivel="h3" titulo="Tu personal" nota={equipo.length ? `${e.empleados}, rinde ${palabraRinde(media).toLowerCase()}` : 'Nadie todavía'}>
      <p className="tranquilo">{equipo.length ? `${e.empleados > CON_NOMBRE ? `Conoces por su nombre a ${equipo.length} de las ${e.empleados} personas. ` : ''}Cuanto más rinden, más clientes se atienden y mejor fama tiene la empresa.` : 'No tienes a nadie contratado.'}</p>
      <ul className="personal">
        {equipo.map((x, i) => (
          <li key={`${x.nombre}${i}`}>
            <button onClick={() => setQuien(i)} aria-label={`Ver a ${x.nombre}`}><span><strong>{x.nombre}</strong><small>{x.puesto}{x.jefe ? ', al frente del equipo' : ''}. {enMoneda(mundo, cobra(mundo, e, x))} al año</small></span><Rinde t={x} /></button>
          </li>
        ))}
      </ul>
      <div className="acciones"><button className="boton" disabled={quieto} onClick={() => setBusca(true)}>Buscar a alguien nuevo</button>{equipo.length > 0 && <button className="boton" disabled={quieto || !!motivoNoEquipo(mundo, e)} onClick={() => setTodos(true)}>Motivar a todo el equipo</button>}</div>
      {equipo.length > 0 && propio(motivoNoEquipo(mundo, e)) && <p className="tranquilo">Motivar a todo el equipo: {propio(motivoNoEquipo(mundo, e))!.toLowerCase()}.</p>}
      {t && (
        <Dialogo titulo={t.nombre} alCerrar={cerrar}>
          <p>{t.puesto}{t.jefe ? ', al frente del equipo' : ''}. {mundo.anio - t.nacido} años, en la empresa desde {t.desde}. Cobra {enMoneda(mundo, cobra(mundo, e, t))} al año{t.sueldo > 1.02 ? ', por encima de lo normal' : t.sueldo < 0.98 ? ', por debajo de lo normal' : ''}. Está {segunGenero(palabra(t.animo, ['muy a gusto', 'a gusto', 'algo quemad[o|a]', 'a punto de irse']), t.sexo)}.</p>
          <Rinde t={t} />
          <div className="relacion"><Medidor nombre="Vuestra relación" valor={tratoDe(mundo, t)} texto={queSois(mundo, t)} /></div>
          {t.id && mundo.personas[t.id] && <p className="nota">La encontrarás también en Gente, con todo lo que podéis hacer juntos.</p>}
          <ul className="listado tratar">
            {ORDEN.map((que) => {
              const m = motivoNoPersonal(mundo, e, t, que), detalle = que === 'formar' ? `Cuesta ${enMoneda(mundo, costeCurso(mundo, e))}. ${CON_EL_PERSONAL.formar.detalle}` : que === 'despedir' ? `Cuesta ${enMoneda(mundo, costeDespedir(mundo, e, t))} de la caja` : CON_EL_PERSONAL[que].detalle;
              if (que === 'motivar' && motiva && !m) return (Object.keys(MOTIVOS) as Motivo[]).map((x) => {
                const f = MOTIVOS[x], n = costeMotivo(mundo, e, x);
                return <Fila key={x} titulo={f.nombre} detalle={`${n ? `Cuesta ${enMoneda(mundo, n)}. ` : ''}${t.sabes && leMueve(t) === x ? 'Es lo que más le mueve' : f.detalle}`} motivo={motivoNoMotivo(mundo, e, x)} boton="Hacerlo" etiqueta={`${f.nombre}: ${t.nombre}`} alPulsar={() => { setMotiva(false); alCambiar(conPersonal(mundo, e.id, quien!, 'motivar', x)); }} />;
              });
              return <Fila key={que} titulo={CON_EL_PERSONAL[que].nombre} detalle={detalle} motivo={m} boton={que === 'despedir' ? (seguro ? 'Sí, despedir' : 'Despedir') : que === 'motivar' ? 'Elegir cómo' : 'Hacerlo'} etiqueta={`${CON_EL_PERSONAL[que].nombre}: ${t.nombre}`} alPulsar={() => { if (que === 'motivar') return setMotiva(true); if (que === 'despedir' && !seguro) return setSeguro(true); const nuevo = conPersonal(mundo, e.id, quien!, que); if (que === 'despedir') cerrar(); alCambiar(nuevo); }} />;
            })}
          </ul>
          {propio(motivoNoPersonal(mundo, e, t, 'despedir')) === null && quieto && <p className="impide">Antes tienes que tomar la decisión pendiente.</p>}
          <div className="acciones"><button className="boton suave" onClick={cerrar}>Volver</button></div>
        </Dialogo>
      )}
      {todos && (
        <Dialogo titulo="Motivar a todo el equipo" alCerrar={() => setTodos(false)}>
          <p>Una vez al año. Quien está a gusto rinde más y se queda.</p>
          <ul className="listado tratar">
            {(Object.keys(MOTIVOS_EQUIPO) as MotivoEquipo[]).map((x) => { const f = MOTIVOS_EQUIPO[x], n = costeMotivarEquipo(mundo, e, x); return <Fila key={x} titulo={f.nombre} detalle={`${n ? `Cuesta ${enMoneda(mundo, n)}` : 'Gratis'}. ${f.detalle}`} motivo={motivoNoEquipo(mundo, e, x)} boton="Hacerlo" etiqueta={f.nombre} alPulsar={() => { setTodos(false); alCambiar(motivarEquipo(mundo, e.id, x)); }} />; })}
          </ul>
          <div className="acciones"><button className="boton suave" onClick={() => setTodos(false)}>Volver</button></div>
        </Dialogo>
      )}
      {busca && (
        <Dialogo titulo="Buscar a alguien nuevo" alCerrar={() => setBusca(false)}>
          <p>Se presentan tres personas. En la entrevista se ve por dónde van, no cómo serán en marzo.</p>
          <ul className="listado">{candidatosDe(mundo, e).map((x, i) => <Fila key={i} titulo={x.nombre} detalle={`${x.puesto}, ${mundo.anio - x.nacido} años. ${x.rinde >= 65 ? 'Muy buenas referencias' : x.rinde >= 48 ? 'Buena impresión' : 'Deja dudas'}.`} precio={enMoneda(mundo, cobra(mundo, e, x))} bajo="al año" boton="Contratar" etiqueta={`Contratar a ${x.nombre}`} motivo={quieto ? 'Antes tienes que tomar la decisión pendiente' : null} alPulsar={() => { setBusca(false); alCambiar(ficharTrabajador(mundo, e.id, i)); }} />)}</ul>
          <div className="acciones"><button className="boton suave" onClick={() => setBusca(false)}>Volver</button></div>
        </Dialogo>
      )}
    </Plegable>
  );
}

/** Lo que solo puede hacer este tipo de empresa. */
export function Jugadas({ mundo, alCambiar, e }: Props) {
  const f = PROPIO[e.tipo];
  if (!f) return null;
  return (
    <Plegable nivel="h3" titulo="Hacer crecer el negocio" nota={`${f.jugadas.filter((j) => !motivoNoJugada(mundo, e, j)).length} ideas`}>
      <ul className="listado">{f.jugadas.map((j) => <Fila key={j.id} titulo={j.nombre} detalle={`${j.detalle}. Que salga bien: ${probable(probabilidadJugada(mundo, e, j)).toLowerCase()}`} precio={enMoneda(mundo, costeJugada(mundo, e, j))} bajo="de su caja" boton="Hacerlo" etiqueta={j.nombre} motivo={motivoNoJugada(mundo, e, j)} alPulsar={() => alCambiar(hacerJugada(mundo, e.id, j.id))} />)}</ul>
    </Plegable>
  );
}
export function Encargos({ mundo, alCambiar, e }: Props) {
  const f = PROPIO[e.tipo]?.encargos, motivo = motivoNoEncargo(mundo, e);
  if (!f) return null;
  return (
    <Plegable nivel="h3" titulo={f.titulo} nota={motivo ? 'Aceptado' : 'Uno al año'}>
      <p className="tranquilo">Solo puedes aceptar uno al año. Con un equipo que rinde y buena fama, salen mejor.{propio(motivo) ? ` ${propio(motivo)}.` : ''}</p>
      <ul className="listado">{encargosDe(mundo, e).map((x, i) => <Fila key={x.nombre} titulo={x.nombre} detalle={`Que salga bien: ${probable(probabilidadEncargo(mundo, e, x)).toLowerCase()}. Si sale mal, pierde ${enMoneda(mundo, dineroEncargo(mundo, e, x.pierde))}`} precio={enMoneda(mundo, dineroEncargo(mundo, e, x.gana))} bajo="si sale bien" boton="Aceptar" etiqueta={`Aceptar: ${x.nombre}`} motivo={motivo && propio(motivo) ? 'Este año ya no' : motivo} alPulsar={() => alCambiar(aceptarEncargoEmpresa(mundo, e.id, i))} />)}</ul>
    </Plegable>
  );
}
