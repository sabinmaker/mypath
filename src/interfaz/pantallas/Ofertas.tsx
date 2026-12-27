import { useMemo, useState } from 'react';
import { oficioPorId, SECTORES, type Sector } from '../../datos/oficios';
import { edadDe, protagonista } from '../../motor/consultas';
import type { Mundo } from '../../motor/tipos';
import { buscarOficio, dejarCurriculum } from '../../sistemas';
import { costeEnergia } from '../../sistemas/energia';
import { ciudadDe } from '../../sistemas/lugar';
import { nombrePuesto } from '../../sistemas/ocupaciones';
import { enMoneda } from '../../sistemas/textos';
import { BUSCAR_OFICIO, FRACCION, motivoNoBuscarOficio, noEsParaTi, oficiosBuscables, razonesOferta, type Jornada, type Oferta } from '../../sistemas/trabajo';
import { BuscarEnSector, FilaOferta } from './Empleo';

interface Props { mundo: Mundo; alCambiar: (mundo: Mundo) => void }
type Orden = 'encaje' | 'sueldo';
const JORNADAS: [Jornada | 'todas', string][] = [['todas', 'Cualquier jornada'], ['completa', 'Completa'], ['parcial', 'Media jornada'], ['verano', 'Verano']];

/** Las ofertas de este año: primero lo que encaja contigo y después lo que no, con lo que te falta. */
export function Ofertas({ mundo, motivo, alCambiar, alEntrevista, alEstudiar }: Props & { motivo: string | null; alEntrevista: (o: Oferta) => void; alEstudiar: () => void }) {
  const { ofertas, jubilacion } = mundo.datos.trabajo, adulto = edadDe(mundo, protagonista(mundo)) >= 18;
  const [sector, setSector] = useState<Sector | 'todos'>('todos'), [jornada, setJornada] = useState<Jornada | 'todas'>('todas'), [orden, setOrden] = useState<Orden>('encaje');
  const sectores = [...new Set(ofertas.map((o) => oficioPorId(o.oficio).sector))], alMes = (o: Oferta) => (o.sueldo * FRACCION[o.jornada]) / (o.jornada === 'verano' ? 1 : 12);
  // Si ya no queda nada de ese sector, el filtro no puede dejar la lista vacía sin que se vea por qué.
  const elegido = sector !== 'todos' && sectores.includes(sector) ? sector : 'todos';
  const vistas = ofertas.filter((o) => (elegido === 'todos' || oficioPorId(o.oficio).sector === elegido) && (jornada === 'todas' || o.jornada === jornada)).sort((a, b) => Number(!!b.llaman) - Number(!!a.llaman) || (orden === 'sueldo' ? alMes(b) - alMes(a) : Number(!!b.nueva) - Number(!!a.nueva)));
  const pega = (o: Oferta) => !!noEsParaTi(mundo, o) || razonesOferta(mundo, o).some((r) => r.clave), encajas = vistas.filter((o) => o.llaman || !pega(o)), falta = vistas.filter((o) => !o.llaman && pega(o));
  const lista = (titulo: string, de: Oferta[]) => de.length > 0 && (
    <div className="ajuste grupo-ofertas">
      <h3>{titulo}</h3>
      <ul className="listado">{de.map((o) => <FilaOferta key={o.id} mundo={mundo} o={o} motivo={motivo} alCambiar={alCambiar} alEntrevista={() => alEntrevista(o)} alEstudiar={alEstudiar} alMes={enMoneda(mundo, alMes(o))} />)}</ul>
    </div>
  );
  return (
    <>
      {ofertas.length > 3 && (
        <div className="campos filtros-ofertas">
          <label className="campo"><span>Sector</span><select value={elegido} onChange={(e) => setSector(e.target.value as Sector | 'todos')}><option value="todos">Todos</option>{sectores.map((s) => <option key={s} value={s}>{SECTORES[s].nombre}</option>)}</select></label>
          <label className="campo"><span>Jornada</span><select value={jornada} onChange={(e) => setJornada(e.target.value as Jornada | 'todas')}>{JORNADAS.map(([id, n]) => <option key={id} value={id}>{n}</option>)}</select></label>
          <label className="campo"><span>Ordenar</span><select value={orden} onChange={(e) => setOrden(e.target.value as Orden)}><option value="encaje">Lo nuevo primero</option><option value="sueldo">Mejor pagado primero</option></select></label>
        </div>
      )}
      {lista('Encajas', encajas)}
      {lista('Te falta algo', falta)}
      {!vistas.length && <p className="tranquilo">{ofertas.length ? 'Ninguna oferta cumple lo que has elegido.' : 'No quedan ofertas. Puedes buscar tú, o esperar al año que viene.'}</p>}
      {!jubilacion && <BuscarTrabajo mundo={mundo} alCambiar={alCambiar} />}
      {!jubilacion && adulto && <BuscarEnSector mundo={mundo} alCambiar={alCambiar} />}
    </>
  );
}

/** Buscar el trabajo que quieres tú. Puede que este año no haya nada. */
function BuscarTrabajo({ mundo, alCambiar }: Props) {
  const yo = protagonista(mundo), oficios = useMemo(() => oficiosBuscables().map((o) => ({ id: o.id, nombre: nombrePuesto(o.id, 0, yo) })).sort((a, b) => a.nombre.localeCompare(b.nombre, 'es')), [yo]);
  const { busco, ofertas } = mundo.datos.trabajo, [texto, setTexto] = useState(() => oficios.find((o) => o.id === busco?.oficio)?.nombre ?? '');
  const llano = (t: string) => t.trim().toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, ''), escrito = llano(texto);
  const parecidos = escrito ? oficios.filter((o) => llano(o.nombre).includes(escrito)) : [], exacto = oficios.find((o) => llano(o.nombre) === escrito) ?? (parecidos.length === 1 ? parecidos[0] : undefined);
  const no = exacto ? motivoNoBuscarOficio(mundo, exacto.id) : null, sinSuerte = busco && exacto?.id === busco.oficio && no;
  const encontradas = exacto ? ofertas.filter((o) => o.oficio === exacto.id).length : 0;
  return (
    <div className="ajuste">
      <h3>Buscar un trabajo concreto</h3>
      <label className="campo"><span>¿De qué quieres trabajar?</span>
        <input type="text" list="oficios-que-hay" value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Escribe o elige" autoComplete="off" />
        <datalist id="oficios-que-hay">{oficios.map((o) => <option key={o.id} value={o.nombre} />)}</datalist>
      </label>
      {!exacto && parecidos.length > 1 && <div className="fichas menores" role="group" aria-label="Se parecen a lo que has escrito">{parecidos.slice(0, 6).map((o) => <button key={o.id} onClick={() => setTexto(o.nombre)}>{o.nombre}</button>)}</div>}
      <button className="boton" disabled={!exacto || !!no} onClick={() => exacto && alCambiar(buscarOficio(mundo, exacto.id))}>Buscar este trabajo</button>
      {sinSuerte ? (
        <>
          <p className="tranquilo">Este año no hay nada de eso en {ciudadDe(mundo).nombre}.{busco.curriculum ? ' Has dejado tu currículum: si sale algo, te avisarán.' : ' Si el año que viene sale algo, lo verás aquí.'}</p>
          {!busco.curriculum && <button className="boton suave" onClick={() => alCambiar(dejarCurriculum(mundo, busco.oficio))}>Dejar tu currículum</button>}
        </>
      ) : <p className="tranquilo">{encontradas > 0 && no ? `Hay ${encontradas === 1 ? 'una oferta' : `${encontradas} ofertas`} de eso en la lista de arriba.` : no ?? (escrito && !parecidos.length ? 'No hay ningún trabajo con ese nombre.' : `Depende del trabajo, de tu ciudad y del paro que haya.${exacto ? ` Gasta ${costeEnergia(mundo, BUSCAR_OFICIO(exacto.id))} de energía.` : ''}`)}</p>}
    </div>
  );
}
