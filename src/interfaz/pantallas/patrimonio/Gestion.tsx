import { useState } from 'react';
import { CALIDADES, CON_RIVAL, CORRIENTE, encaja, MEDIOS, NORMAL, TAMANOS, type ConRival, type Medio } from '../../../datos/gestion';
import { negocioPorId } from '../../../datos/negocios';
import { articulosDe } from '../../../datos/propio';
import type { Mundo } from '../../../motor/tipos';
import { conCompetidor, gestionarNegocio, reformarNegocio } from '../../../sistemas';
import type { Empresa } from '../../../sistemas/empresas';
import { comoEsRival, competidoresDe, costeMedio, costeReforma, costeRival, mediosDe, motivoNoMedio, motivoNoReforma, motivoNoRival, previsionDe, probabilidadRival, TARIFA_MAX, TARIFA_MIN } from '../../../sistemas/gestion';
import { paisDe } from '../../../sistemas/lugar';
import { ofertaDe, precioDe, tarifaDe } from '../../../sistemas/plantilla';
import { conSimbolo, enMoneda } from '../../../sistemas/textos';
import { Dialogo } from '../../Dialogo';
import { Medidor } from '../../Medidor';
import { Plegable } from '../../Plegable';
import { probable } from '../Empleo';
import { Datos, Fila, propio, type PropsPatrimonio } from './piezas';

type Props = PropsPatrimonio & { e: Empresa };
const entre = (mundo: Mundo, [a, b]: [number, number]) => (a < 0 && b <= 0 ? `Pérdidas de ${enMoneda(mundo, -b)} a ${enMoneda(mundo, -a)}` : a < 0 ? `Entre perder ${enMoneda(mundo, -a)} y ganar ${enMoneda(mundo, b)}` : `De ${enMoneda(mundo, a)} a ${enMoneda(mundo, b)}`);

/** Cómo fue el último año y por qué. */
export function Por({ mundo, e }: { mundo: Mundo; e: Empresa }) {
  const i = e.informe;
  if (!i) return null;
  const [a, b] = i.esperaba, como = i.beneficio > b ? 'Mejor de lo que esperabas' : i.beneficio < a ? 'Peor de lo que esperabas' : 'Más o menos lo que esperabas';
  return (
    <section className="informe" aria-label={`Cómo fue ${i.anio}`}>
      <h3>Así fue {i.anio}</h3>
      <p className="dinero">{i.beneficio >= 0 ? 'Ganó' : 'Perdió'} {enMoneda(mundo, Math.abs(i.beneficio))}</p>
      <p className="tranquilo">Vendió {enMoneda(mundo, i.ventas)}. {como}.</p>
      {(i.bien.length > 0 || i.mal.length > 0) && <ul>{i.bien.map((x) => <li key={x} data-va="bien">{x}</li>)}{i.mal.map((x) => <li key={x} data-va="mal">{x}</li>)}</ul>}
    </section>
  );
}

export function Prevision({ mundo, e }: { mundo: Mundo; e: Empresa }) {
  const p = previsionDe(mundo, e);
  return (
    <Plegable nivel="h3" titulo="Previsión del año que viene" nota={p.beneficio[0] >= 0 ? 'Pinta bien' : p.beneficio[1] <= 0 ? 'Pinta mal' : 'En el aire'}>
      <p className="tranquilo">Es un cálculo aproximado con todo como está ahora. Cambia algo y mira cómo se mueve. Cuanto más sabes de negocios, más afina.</p>
      <Datos datos={[['Ventas', entre(mundo, p.ventas)], ['Resultado', entre(mundo, p.beneficio)]]} />
    </Plegable>
  );
}

/** Un precio para cada cosa que vendes. */
export function Precios({ mundo, alCambiar, e }: Props) {
  const quieto = !!mundo.datos.sucesos.pendiente, [cambios, setCambios] = useState<Record<string, number>>({});
  const lista = articulosDe(e.tipo, e.cocina).filter((a) => ofertaDe(e).includes(a.id)), de = (id: string) => cambios[id] ?? tarifaDe(e, id);
  if (!lista.length) return null;
  const { simbolo } = paisDe(mundo), precio = (n: number) => { const v = precioDe(mundo, e, n); return v < 20 ? `${v.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${simbolo}` : conSimbolo(v, simbolo); };
  const cambia = Object.entries(cambios).some(([id, n]) => n !== tarifaDe(e, id)), media = lista.reduce((n, a) => n + tarifaDe(e, a.id), 0) / lista.length, mover = (id: string, n: number) => setCambios({ ...cambios, [id]: Math.round(Math.min(TARIFA_MAX, Math.max(TARIFA_MIN, de(id) + n)) * 20) / 20 });
  const como = (n: number) => (n >= 1.35 ? 'Carísimo' : n > 1.02 ? 'Más caro que los demás' : n < 0.75 ? 'Casi regalado' : n < 0.98 ? 'Más barato que los demás' : 'Lo que cobra todo el mundo');
  const poner = (n: number) => setCambios(Object.fromEntries(lista.map((a) => [a.id, n])));
  return (
    <Plegable nivel="h3" titulo="Tus precios" nota={media > 1.02 ? 'Más caros que la media' : media < 0.98 ? 'Más baratos que la media' : 'Como los demás'}>
      <p className="tranquilo">Si subes, cada venta deja más y entra menos gente. Hay cosas que aguantan una subida y otras no: se ve al acabar el año.</p>
      <div className="fichas"><button disabled={quieto} onClick={() => poner(0.9)}>Bajar todo un 10 %</button><button disabled={quieto} onClick={() => poner(1)}>Como los demás</button><button disabled={quieto} onClick={() => poner(1.1)}>Subir todo un 10 %</button></div>
      <ul className="tarifas">
        {lista.map((a) => { const n = de(a.id), gana = a.precio * n - a.coste; return (
          <li key={a.id}>
            <span><strong>{a.nombre}</strong><small>{como(n)}. {gana > 0 ? `Deja ${precio(gana)} cada vez` : 'Pierdes con cada venta'}</small></span>
            <button className="boton" aria-label={`Bajar el precio: ${a.nombre}`} disabled={quieto || n <= TARIFA_MIN} onClick={() => mover(a.id, -0.05)}>−</button>
            <output aria-label={`Precio: ${a.nombre}`}>{precio(a.precio * n)}</output>
            <button className="boton" aria-label={`Subir el precio: ${a.nombre}`} disabled={quieto || n >= TARIFA_MAX} onClick={() => mover(a.id, 0.05)}>+</button>
          </li>
        ); })}
      </ul>
      <div className="acciones">
        <button className="boton principal" disabled={quieto || !cambia} onClick={() => { setCambios({}); alCambiar(gestionarNegocio(mundo, e.id, { tarifas: cambios })); }}>Guardar los precios</button>
        {cambia && <button className="boton suave" onClick={() => setCambios({})}>Dejarlos como estaban</button>}
      </div>
    </Plegable>
  );
}

export function Calidad({ mundo, alCambiar, e }: Props) {
  const hay = e.calidad ?? CORRIENTE, quieto = !!mundo.datos.sucesos.pendiente;
  return (
    <Plegable nivel="h3" titulo="Calidad" nota={CALIDADES[hay]!.nombre}>
      <p className="tranquilo">Con qué trabajáis. Se nota en lo que cuesta cada venta y en lo que se dice de vosotros.</p>
      <ul className="listado">{CALIDADES.map((c, i) => <Fila key={c.nombre} titulo={c.nombre} detalle={c.detalle} {...(i === hay ? { precio: 'La vuestra' } : { boton: 'Usar esta' })} etiqueta={`Calidad: ${c.nombre}`} motivo={quieto ? 'Antes tienes que tomar la decisión pendiente' : null} alPulsar={() => alCambiar(gestionarNegocio(mundo, e.id, { calidad: i }))} />)}</ul>
    </Plegable>
  );
}

export function Anuncios({ mundo, alCambiar, e }: Props) {
  const van = mediosDe(e), quieto = !!mundo.datos.sucesos.pendiente, { sector } = negocioPorId(e.tipo), total = van.reduce((n, m) => n + costeMedio(mundo, e, m), 0);
  return (
    <Plegable nivel="h3" titulo="Anunciarse" nota={van.length ? `${enMoneda(mundo, total)} al año` : 'Boca a boca'}>
      <p className="tranquilo">Elige dónde. Lo paga la empresa cada año. En todas partes a la vez llegas dos veces a la misma gente.</p>
      <ul className="medios">
        {(Object.keys(MEDIOS) as Medio[]).map((m) => { const no = motivoNoMedio(e, m), x = encaja(m, sector), dentro = van.includes(m); return (
          <li key={m} className={dentro ? 'dentro' : undefined}><label>
            <input type="checkbox" checked={dentro} disabled={quieto || (!!no && !dentro)} onChange={() => alCambiar(gestionarNegocio(mundo, e.id, { medios: dentro ? van.filter((y) => y !== m) : [...van, m] }))} />
            <span><strong>{MEDIOS[m].nombre}</strong><small>{MEDIOS[m].detalle}. {no ? `${no}.` : x > 1 ? 'Para lo vuestro funciona muy bien.' : x < 1 ? 'Para lo vuestro casi no sirve.' : ''}</small></span>
            <b>{enMoneda(mundo, costeMedio(mundo, e, m))}</b>
          </label></li>
        ); })}
      </ul>
    </Plegable>
  );
}

export function Local({ mundo, alCambiar, e }: Props) {
  const hay = e.tamano ?? NORMAL, varios = e.locales > 1 ? ` en los ${e.locales} locales` : '';
  return (
    <Plegable nivel="h3" titulo={e.locales > 1 ? 'Los locales' : 'El local'} nota={TAMANOS[hay]!.nombre}>
      <p className="tranquilo">Más grande atiende a más gente, y cuesta más mantenerlo aunque esté vacío. La obra{varios} la paga la empresa.</p>
      <ul className="listado">
        <Fila titulo="Lavado de cara" detalle={`Pintura, luz y muebles${varios}. Mejora la reputación. Una vez cada cinco años`} precio={enMoneda(mundo, costeReforma(mundo, e, hay))} bajo="de su caja" boton="Reformar" etiqueta="Lavado de cara" motivo={motivoNoReforma(mundo, e, hay)} alPulsar={() => alCambiar(reformarNegocio(mundo, e.id, hay))} />
        {TAMANOS.map((t, i) => i > hay && <Fila key={t.id} titulo={`Pasar a ${t.nombre.toLowerCase()}`} detalle={t.detalle} precio={enMoneda(mundo, costeReforma(mundo, e, i))} bajo="de su caja" boton="Hacer la obra" etiqueta={`Pasar a un local ${t.nombre.toLowerCase()}`} motivo={motivoNoReforma(mundo, e, i)} alPulsar={() => alCambiar(reformarNegocio(mundo, e.id, i))} />)}
      </ul>
    </Plegable>
  );
}

export function Competencia({ mundo, alCambiar, e }: Props) {
  const lista = competidoresDe(mundo, e), [cual, setCual] = useState<string | null>(null), c = lista.find((x) => x.nombre === cual), i = c ? lista.indexOf(c) : -1;
  return (
    <Plegable nivel="h3" titulo="La competencia" nota={lista.length ? `${lista.length} cerca` : 'Nadie cerca'}>
      <p className="tranquilo">{lista.length ? 'Se reparten con vosotros la misma clientela. Si les va mal, cierran; donde se gana dinero, abren otros.' : 'Ahora mismo estáis solos. No suele durar.'}</p>
      <ul className="listado">{lista.map((x, n) => <Fila key={x.nombre + n} titulo={x.nombre} detalle={`Lo lleva ${x.quien}, desde ${x.desde}. ${x.mirado !== undefined && mundo.anio - x.mirado < 3 ? `${comoEsRival(x)}.` : 'No sabes cómo le va por dentro.'}`} boton="Ver" etiqueta={`Ver ${x.nombre}`} alPulsar={() => setCual(x.nombre)} />)}</ul>
      {c && (
        <Dialogo titulo={c.nombre} alCerrar={() => setCual(null)}>
          <p>Lo lleva {c.quien} desde {c.desde}.{c.mirado !== undefined && mundo.anio - c.mirado < 3 ? ` ${comoEsRival(c)}.` : ''}</p>
          <Medidor nombre="Clientela que se lleva" valor={c.fuerza} texto={c.fuerza >= 66 ? 'Mucha' : c.fuerza >= 40 ? 'Bastante' : 'Poca'} />
          <ul className="listado tratar">{(Object.keys(CON_RIVAL) as ConRival[]).map((que) => { const coste = costeRival(mundo, e, c, que), p = probabilidadRival(mundo, e, c, que), no = motivoNoRival(mundo, e, c, que); return <Fila key={que} titulo={CON_RIVAL[que].nombre} detalle={`${CON_RIVAL[que].detalle}${p < 1 ? `. Que salga bien: ${probable(p).toLowerCase()}` : ''}`} precio={coste ? enMoneda(mundo, coste) : undefined} bajo={coste ? 'de su caja' : undefined} boton="Hacerlo" etiqueta={`${CON_RIVAL[que].nombre}: ${c.nombre}`} motivo={no} alPulsar={() => { if (que === 'comprar') setCual(null); alCambiar(conCompetidor(mundo, e.id, i, que)); }} />; })}</ul>
          {propio(motivoNoRival(mundo, e, c, 'mirar')) === null && !!mundo.datos.sucesos.pendiente && <p className="impide">Antes tienes que tomar la decisión pendiente.</p>}
          <div className="acciones"><button className="boton suave" onClick={() => setCual(null)}>Volver</button></div>
        </Dialogo>
      )}
    </Plegable>
  );
}
