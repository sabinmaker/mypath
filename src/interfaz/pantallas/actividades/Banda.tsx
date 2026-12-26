import { useState } from 'react';
import { RANGOS } from '../../../datos/banda';
import { ciudadPorId } from '../../../datos/paises';
import { persona } from '../../../motor/consultas';
import type { Mundo } from '../../../motor/tipos';
import { buscarBanda, salirDeBanda, tomarElMando } from '../../../sistemas';
import { contactoBanda, costeHuida, costeSalir, destinosHuida, motivoNoBuscarBanda, motivoNoMandar, motivoNoSalir, paisDeCiudad, probabilidadMandar, type Salida } from '../../../sistemas/banda';
import { enMoneda } from '../../../sistemas/textos';
import { conPapel, vinculoCon } from '../../../sistemas/vinculos';
import { Dialogo } from '../../Dialogo';
import { Medidor } from '../../Medidor';
import { Tarjeta } from '../../Tarjeta';
import { Fila } from './piezas';
import { Estampa } from '../../Estampa';
import { DE_SALIDA } from '../../estampas/tablas';

interface Props { mundo: Mundo; alCambiar: (mundo: Mundo) => void; alAbrirPersona: (id: string) => void }
const SALIDAS: Record<Salida, { titulo: string; detalle: string; boton: string; aviso: string }> = {
  pagar: { titulo: 'Pagar para que te dejen ir', detalle: 'La salida más tranquila', boton: 'Pagar', aviso: 'Pagas y se olvidan de ti.' },
  huir: { titulo: 'Huir a otro país', detalle: 'Empiezas de cero lejos de aquí. Podrían buscarte unos años', boton: 'Huir', aviso: 'Dejas tu trabajo, tu casa y a quien no quiera ir contigo. Si tu pareja no quiere irse, os quedaréis a distancia.' },
  colaborar: { titulo: 'Contárselo todo a la policía', detalle: 'No te acusan de lo que hiciste con ellos, pero no te lo perdonarán', boton: 'Hablar', aviso: 'Quien manda irá a prisión y el resto sabrá que has sido tú. Mudarte a otra ciudad ayuda a que no te encuentren.' },
};
const COMO: Record<string, string> = { pagar: 'Pagaste para salir', huir: 'Te fuiste del país', colaborar: 'Hablaste con la policía', expulsion: 'Te echaron' };

export function Banda({ mundo, alCambiar, alAbrirPersona }: Props) {
  const d = mundo.datos.banda, a = d.actual, [saliendo, setSaliendo] = useState<Salida | null>(null), destinos = a ? destinosHuida(mundo) : [], [destino, setDestino] = useState('');
  const va = destinos.includes(destino) ? destino : destinos[0], con = contactoBanda(mundo), motivo = motivoNoBuscarBanda(mundo);
  const gente = conPapel(mundo, 'banda').sort((x, y) => Number(y === a?.jefe) - Number(x === a?.jefe) || vinculoCon(mundo, y)!.cercania - vinculoCon(mundo, x)!.cercania);
  const rango = a && RANGOS[a.rango]!, noSalir = saliendo && motivoNoSalir(mundo, saliendo, va);
  return (
    <>
      {a && rango ? (
        <>
          <section>
            <h2>{a.nombre}</h2>
            <p className="situacion">{rango.nombre}, desde {a.desde}. Has sacado {enMoneda(mundo, a.ganado)} en total.{a.rango < 3 ? ` Cumplir encargos te acerca a subir: ${Math.min(100, Math.round((a.puntos / rango.sube) * 100))} %.` : ''}</p>
            <Medidor nombre="Confianza" valor={a.lealtad} texto={a.lealtad >= 65 ? 'Se fían de ti' : a.lealtad >= 30 ? 'Te vigilan un poco' : 'Dudan de ti'} />
            <Medidor nombre="Enemigos" valor={a.amenaza} texto={a.amenaza >= 60 ? 'Mucha gente te busca' : a.amenaza >= 25 ? 'Alguien te la tiene jurada' : 'De momento, tranquilo'} alReves />
            <p className="tranquilo antes">{mundo.datos.justicia.condena ? 'Mientras estés en prisión no te pedirán nada.' : 'Los encargos llegan al pasar el año. Puedes aceptar, negarte o hacerlos a medias.'}</p>
          </section>
          {a.rango === 3 && <section><h2>Subir al último escalón</h2><ul className="listado"><Fila dibujo={<Estampa de={'corona'} />} titulo="Quedarte con el mando" detalle={`${probabilidadMandar(mundo) >= 0.5 ? 'Tienes bastante apoyo' : probabilidadMandar(mundo) >= 0.3 ? 'Está en el aire' : 'Tienes poco apoyo'}. Si sale mal, te quedas fuera y con enemigos`} motivo={motivoNoMandar(mundo)} boton="Intentarlo" etiqueta="Quedarte con el mando de la banda" alPulsar={() => alCambiar(tomarElMando(mundo))} /></ul></section>}
          {gente.length > 0 && <section><h2>Quién la forma</h2><div className="filas">{gente.map((id) => <Tarjeta key={id} mundo={mundo} id={id} alAbrir={alAbrirPersona} fila />)}</div></section>}
          <section>
            <h2>Salir de esto</h2>
            <ul className="listado">
              {(Object.keys(SALIDAS) as Salida[]).map((s) => <Fila key={s} dibujo={<Estampa de={DE_SALIDA[s]!} />} titulo={SALIDAS[s].titulo} detalle={SALIDAS[s].detalle} {...(s === 'pagar' && { precio: enMoneda(mundo, costeSalir(mundo)) })} motivo={motivoNoSalir(mundo, s, s === 'huir' ? destinos.toSorted((x, y) => costeHuida(mundo, x) - costeHuida(mundo, y))[0] : undefined)} boton={SALIDAS[s].boton} etiqueta={SALIDAS[s].titulo} alPulsar={() => setSaliendo(s)} />)}
            </ul>
          </section>
        </>
      ) : (
        <section>
          <h2>Entrar en una banda</h2>
          <p className="tranquilo">Da dinero y cada año te pedirán algo. Cuanto más subes, más enemigos y más riesgo de prisión. Salir cuesta más que entrar.</p>
          <ul className="listado"><Fila dibujo={<Estampa de={'charla'} />} titulo="Preguntar por ahí" detalle={con ? `${persona(mundo, con).nombre} conoce a gente` : 'Hace falta haberse saltado la ley, o conocer a alguien que lo haya hecho'} motivo={motivo} boton="Preguntar" etiqueta="Buscar una banda" alPulsar={() => alCambiar(buscarBanda(mundo))} /></ul>
        </section>
      )}
      {d.antes.length > 0 && <section><h2>Lo que dejaste atrás</h2><ul className="listado">{d.antes.toReversed().map((x) => <li key={`${x.nombre}${x.hasta}`}><span><strong>{x.nombre}</strong><small>{COMO[x.salida]}. {x.peligro >= 25 ? 'Todavía se acuerdan de ti' : x.peligro > 4 ? 'Cada vez se acuerdan menos de ti' : 'Nadie te busca'}</small></span><span className="cifra"><b>{x.desde} a {x.hasta}</b></span></li>)}</ul></section>}
      {saliendo && a && (
        <Dialogo titulo={SALIDAS[saliendo].titulo} alCerrar={() => setSaliendo(null)}>
          <p>{SALIDAS[saliendo].aviso}</p>
          {saliendo === 'pagar' && <p>Cuesta {enMoneda(mundo, costeSalir(mundo))}.</p>}
          {saliendo === 'huir' && va && (
            <>
              <label className="campo"><span>Adónde</span><select value={va} onChange={(e) => setDestino(e.target.value)}>{destinos.map((id) => <option key={id} value={id}>{ciudadPorId(id).nombre}, {paisDeCiudad(id)}</option>)}</select></label>
              <p>El viaje cuesta {enMoneda(mundo, costeHuida(mundo, va))}.</p>
            </>
          )}
          {noSalir && <p className="falta">{noSalir}</p>}
          <div className="acciones">
            <button className="boton principal" disabled={!!noSalir} onClick={() => { const s = saliendo; setSaliendo(null); alCambiar(salirDeBanda(mundo, s, s === 'huir' ? va : undefined)); }}>{SALIDAS[saliendo].boton}</button>
            <button className="boton suave" onClick={() => setSaliendo(null)}>Cancelar</button>
          </div>
        </Dialogo>
      )}
    </>
  );
}
