import { useState } from 'react';
import { AMBITOS, CATEGORIAS_NOTICIA, FASES, type Ambito, type Fase } from '../../datos/noticias';
import { paisPorId } from '../../datos/paises';
import { protagonista } from '../../motor/consultas';
import type { Mundo } from '../../motor/tipos';
import { leyesVigentes } from '../../sistemas/legislacion';
import { paisDe } from '../../sistemas/lugar';
import { COYUNTURAS } from '../../sistemas/mercado';
import { activasAqui, noticiaPorId, noticiasDe, type Noticia } from '../../sistemas/noticias';
import { partidoPorId, seVota } from '../../sistemas/partidos';
import { Opciones } from '../Opciones';
import { Estampa } from '../Estampa';
import { DE_NOTICIA } from '../estampas/tablas';

const COMO_VA: Record<Fase, string> = { tension: 'Hay tensión', sanciones: 'Con sanciones', ruptura: 'Sin relaciones', guerra: 'En conflicto armado', negociacion: 'Negociando', paz: 'En paz', calma: 'En calma' };
const POR_TANDA = 5;

export function Titular({ n, grande = false }: { n: Noticia; grande?: boolean }) {
  return (
    <li className={grande ? 'portada' : undefined}>
      <Estampa de={DE_NOTICIA[n.categoria]!} />
      <small><b>{AMBITOS[n.ambito]}</b> {CATEGORIAS_NOTICIA[n.categoria]}{n.donde && `, ${n.donde}`}</small>
      <h3>{n.titulo}</h3>
      <p>{n.texto}</p>
      {n.tuya && <span className="te-toca">Te toca de cerca</span>}
    </li>
  );
}

/** Lo que pasa en el mundo, lo que sigue en marcha y el archivo de otros años. */
export function Noticias({ mundo }: { mundo: Mundo }) {
  const [filtro, setFiltro] = useState<'todas' | Ambito>('todas'), [tandas, setTandas] = useState(1);
  const pasa = (n: Noticia) => filtro === 'todas' || n.ambito === filtro;
  const hoy = noticiasDe(mundo).filter(pasa), { conflictos, historial } = mundo.datos.noticias, pais = paisDe(mundo), { mercado: { estado }, ocupaciones: { paroPais }, partidos } = mundo.datos;
  const anios = [...new Set(historial.filter((n) => n.anio < mundo.anio && pasa(n)).map((n) => n.anio))].reverse(), ley = leyesVigentes(mundo, pais.id), gobierna = partidoPorId(mundo, partidos.gobierno);
  // Lo que empezó otro año y todavía se nota aquí.
  const siguen = activasAqui(mundo).filter((x) => x.desde < mundo.anio).map((x) => { const f = noticiaPorId(x.id), n = historial.find((h) => h.anio === x.desde && h.categoria === f.categoria && h.ambito === f.ambito && h.texto.slice(0, 12) === f.texto.slice(0, 12)); return { ...x, titulo: n?.titulo ?? f.titulo.replace(/\{\w+\}/g, paisPorId(protagonista(mundo).paisId).nombre) }; });
  const faltan = partidos.proximas.general - mundo.anio;
  return (
    <div className="lista prensa">
      <section>
        <h2>Noticias de {mundo.anio}</h2>
        <Opciones nombre="Ámbito de las noticias" valor={filtro} opciones={[['todas', 'Todas'], ...(Object.entries(AMBITOS) as [Ambito, string][])]} alElegir={(x) => { setFiltro(x); setTandas(1); }} />
        {hoy.length ? <ul className="titulares">{hoy.map((n, i) => <Titular key={n.titulo} n={n} grande={i === 0 && n.nivel > 1} />)}</ul>
          : <p className="tranquilo">{filtro === 'todas' ? 'Todavía no ha pasado nada digno de contar. Al envejecer un año llegarán más noticias.' : 'Este año no ha habido noticias de este tipo.'}</p>}
      </section>
      {(conflictos.length > 0 || siguen.length > 0) && (
        <section>
          <h2>Sigue en marcha</h2>
          <ul className="en-marcha">
            {conflictos.filter((c) => Object.keys(FASES[c.fase].sigue).length).map((c) => <li key={c.a + c.b}><strong>{c.a} y {c.b}</strong><span>{COMO_VA[c.fase]} desde {c.cambia}</span></li>)}
            {siguen.map((x) => <li key={x.id}><strong>{x.titulo}</strong><span>Desde {x.desde}</span></li>)}
          </ul>
        </section>
      )}
      <section>
        <h2>Así está {pais.nombre}</h2>
        <dl className="datos">
          {seVota(mundo) && gobierna && <div><dt>Gobierna</dt><dd>{gobierna.nombre}<small>{gobierna.lider.nombre}</small></dd></div>}
          {seVota(mundo) && <div><dt>Próximas elecciones</dt><dd>{faltan <= 1 ? 'El año que viene' : `Dentro de ${faltan} años`}</dd></div>}
          <div><dt>Economía</dt><dd>{COYUNTURAS[estado].nombre}<small>{COYUNTURAS[estado].detalle}</small></dd></div>
          <div><dt>Paro</dt><dd>{paroPais.toLocaleString('es-ES')} %</dd></div>
        </dl>
        {ley.length > 0 && <><h3 className="leyes">Lo que han cambiado las leyes</h3><ul className="en-marcha">{ley.map((l) => <li key={l.id}><strong>{l.ficha.nombre}</strong><span>Desde {l.desde}</span></li>)}</ul></>}
      </section>
      {anios.length > 0 && (
        <section>
          <h2>Años anteriores</h2>
          {anios.slice(0, tandas * POR_TANDA).map((a) => <div key={a} className="archivo"><h3>{a}</h3><ul className="titulares">{noticiasDe(mundo, a).filter(pasa).map((n) => <Titular key={n.titulo} n={n} />)}</ul></div>)}
          {anios.length > tandas * POR_TANDA && <button className="boton" onClick={() => setTandas(tandas + 1)}>Ver más años</button>}
        </section>
      )}
    </div>
  );
}
