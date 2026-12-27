import { useState } from 'react';
import { accionTrabajoPorId, describirPrestigio } from '../../datos/carrera';
import { firmezaDe, responsabilidadDe, TURNOS, turnoDe, VENTAJAS } from '../../datos/condiciones';
import { laboralDe } from '../../datos/lugares/laboral';
import { oficioPorId, SECTORES, type Oficio, type Sector } from '../../datos/oficios';
import type { Mundo } from '../../motor/tipos';
import { buscarSector, enElTrabajo, solicitar } from '../../sistemas';
import { ACCIONES_TRABAJO, motivoNoAccion, prestigioDe, probabilidadAccion } from '../../sistemas/carrera';
import { ambienteDe, causasSatisfaccion, describirAmbiente, describirCarga, describirFirmeza, describirSolidez, fichaOficio, satisfaccionDe, vacacionesDe } from '../../sistemas/condiciones';
import { esProfesional } from '../../sistemas/atleta';
import { costeEnergia } from '../../sistemas/energia';
import { paisDe } from '../../sistemas/lugar';
import { nombrePuesto } from '../../sistemas/ocupaciones';
import { decimal } from '../../sistemas/textos';
import { leFalta, motivoNoBuscarSector, motivoNoSolicitar, notaIdioma, probabilidadLlamada, razonesOferta, type MiEmpleo, type Oferta } from '../../sistemas/trabajo';
import { protagonista } from '../../motor/consultas';
import { Medidor, palabra } from '../Medidor';
import { mayuscula } from '../textos';
import { Estampa } from '../Estampa';
import { DE_ACCION_TRABAJO, DE_SECTOR } from '../estampas/tablas';

type Props = { mundo: Mundo; alCambiar: (mundo: Mundo) => void };
export const JORNADA = { completa: 'Jornada completa', parcial: 'Media jornada', verano: 'Solo en verano' };
export const probable = (p: number) => (p >= 0.7 ? 'Muy probable' : p >= 0.5 ? 'Probable' : p >= 0.3 ? 'Difícil' : 'Muy difícil');
const ventajas = (v: MiEmpleo['ventajas']) => v.map((x) => VENTAJAS[x].nombre.toLowerCase());
const horasDe = (e: Pick<MiEmpleo, 'horas' | 'jornada'>) => `${decimal(e.jornada === 'parcial' ? e.horas / 2 : e.horas)} h a la semana`;
const anios = (n: number) => (n === 1 ? '1 año' : `${decimal(n)} años`);

/** Lo que has firmado y cómo se está en tu trabajo. */
export function Condiciones({ mundo, e }: { mundo: Mundo; e: MiEmpleo }) {
  const o = oficioPorId(e.oficio), pais = paisDe(mundo), satisfaccion = satisfaccionDe(mundo), prestigio = prestigioDe(mundo);
  const causas = causasSatisfaccion(mundo, e).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])).slice(0, 8);
  const filas: [string, string, string?][] = [
    ['Horario', TURNOS[e.turno].nombre, TURNOS[e.turno].detalle], ['Jornada', horasDe(e), o.viaja ? 'Con viajes frecuentes' : undefined],
    ['Vacaciones', `${vacacionesDe(mundo, e)} días`, `Y ${laboralDe(pais).permisos} de permiso pagado`],
    ['Antigüedad', mundo.anio === e.desde ? 'Menos de un año' : anios(mundo.anio - e.desde)],
    ['Estabilidad', describirFirmeza(o.oposicion ? 100 : Math.max(5, firmezaDe(o) + (e.fijo ? 8 : -20) - (e.solidez < 30 ? 25 : 0)))], ...(o.oposicion || o.aparte ? [] : [['La empresa', describirSolidez(e.solidez)] as [string, string]]),
    ['Responsabilidad', describirCarga(responsabilidadDe(o, e.puesto))], ['Estrés del oficio', palabra(o.estres * 25, ['Muy alto', 'Alto', 'Medio', 'Bajo'])], ['Ambiente', describirAmbiente(ambienteDe(mundo))],
  ];
  return (
    <>
      <div className="atributos">
        <Medidor nombre="Rendimiento" valor={Math.round(e.rendimiento)} texto={palabra(e.rendimiento, ['Excelente', 'Bueno', 'Flojo', 'Muy malo'])} />
        <Medidor nombre="Satisfacción" valor={satisfaccion} texto={palabra(satisfaccion, ['Te encanta', 'A gusto', 'Regular', 'Te amarga'])} />
        <Medidor nombre="Prestigio" valor={prestigio} texto={describirPrestigio(prestigio)} />
      </div>
      {e.avisos > 0 && <p className="situacion">Te han llamado la atención {e.avisos === 1 ? 'una vez' : `${e.avisos} veces`} por tu rendimiento. Si no mejora, puedes perder el puesto.</p>}
      {causas.length > 0 && <details className="motivos"><summary>Qué te gusta y qué no</summary><ul>{causas.map(([t, n]) => <li key={t}><span>{t}</span><b>{n > 0 ? '+' : '−'}{Math.abs(n)}</b></li>)}</ul></details>}
      <details className="motivos">
        <summary>Tus condiciones</summary>
        <dl className="datos">{filas.map(([n, v, d]) => <div key={n}><dt>{n}</dt><dd>{v}{d && <small>{d}</small>}</dd></div>)}</dl>
        {e.ventajas.length > 0 && <p className="tranquilo antes">Además: {ventajas(e.ventajas).join(', ')}.</p>}
      </details>
    </>
  );
}

export function EnElTrabajo({ mundo, alCambiar }: Props) {
  return (
    <div className="ajuste">
      <h3>{esProfesional(mundo) ? 'Descansar' : 'Qué puedes hacer en el trabajo'}</h3>
      <div className="elecciones dobles">
        {ACCIONES_TRABAJO.filter(({ id }) => !esProfesional(mundo) || id === 'vacaciones' || id === 'permiso').map(({ id }) => {
          const a = accionTrabajoPorId(id), no = motivoNoAccion(mundo, id), energia = costeEnergia(mundo, a);
          return <button key={id} disabled={!!no} onClick={() => alCambiar(enElTrabajo(mundo, id))}><Estampa de={DE_ACCION_TRABAJO[id]!} /><strong>{a.nombre}</strong><small>{no ?? [a.detalle, ...(energia ? [`Energía: ${energia}`] : []), ...(a.prueba || a.mal ? [probable(probabilidadAccion(mundo, id))] : [])].join('. ')}</small></button>;
        })}
      </div>
    </div>
  );
}

/** Una oferta con todo lo que hay que mirar antes de presentarse. */
export function FilaOferta({ mundo, o, alMes, alEntrevista, alEstudiar, alCambiar, motivo }: Props & { o: Oferta; alMes: string; alEntrevista: () => void; alEstudiar: () => void; motivo: string | null }) {
  const yo = protagonista(mundo), oficio = oficioPorId(o.oficio), nombre = nombrePuesto(o.oficio, o.puesto, yo) , razones = razonesOferta(mundo, o), sinTitulo = leFalta(mundo, o)?.startsWith('Te falta estudiar'), clave = razones.find((r) => r.clave), habla = notaIdioma(mundo, o), no = o.llaman ? motivo : motivoNoSolicitar(mundo, o);
  return (
    <li className="con-dibujo">
      <Estampa de={DE_SECTOR[oficio.sector]} />
      <div>
        <strong>{nombre}{o.nueva && <span className="etiqueta">Nueva</span>}</strong>
        <small>{o.empresa}. {JORNADA[o.jornada]}.</small>
        {!o.llaman && !no && <small>Que te llamen: {probable(probabilidadLlamada(mundo, o)).toLowerCase()}.</small>}
        {no && no !== motivo ? <small className="falta">{no}</small> : clave && !o.llaman && <small className="falta">{clave.texto}</small>}
        {o.llaman && <small className="cumple">Quieren conocerte</small>}
        <details className="motivos"><summary>Ver la oferta</summary>
        <small>{JORNADA[o.jornada]}{o.jornada === 'verano' ? '' : `, ${horasDe(o)}, ${TURNOS[o.turno].nombre.toLowerCase()}`}. {o.jornada === 'verano' ? '' : o.indefinido ? 'Contrato indefinido.' : 'Empiezas con contrato temporal.'}{o.ventajas.length > 0 && ` ${mayuscula(ventajas(o.ventajas).join(', '))}.`}</small>
        {razones.map((r) => <small key={r.texto} className={r.bien ? 'cumple' : 'falta'}>{r.texto}</small>)}
        {habla && <small className={habla.bien ? 'cumple' : 'falta'}>{habla.texto}</small>}
        {sinTitulo && <button className="boton pequeno" onClick={alEstudiar}>Ver cómo estudiarlo</button>}
        </details>
      </div>
      <div className="cifra"><b>{alMes}</b><small>{o.jornada === 'verano' ? 'todo el verano' : 'al mes'}</small></div>
      {o.llaman ? <button className="boton principal" disabled={!!no} onClick={alEntrevista} aria-label={`Ir a la entrevista: ${nombre}`}>Entrevista</button>
        : <button className="boton" disabled={!!no} onClick={() => alCambiar(solicitar(mundo, o.id))} aria-label={`Presentarte: ${nombre}`}>Presentarte</button>}
    </li>
  );
}

export function BuscarEnSector({ mundo, alCambiar }: Props) {
  const [sector, setSector] = useState<Sector>('comercio'), no = motivoNoBuscarSector(mundo, sector);
  return (
    <div className="ajuste">
      <h3>Buscar en otro sector</h3>
      <div className="campo-dibujo"><Estampa de={DE_SECTOR[sector]} /><label className="campo sector"><span>Sector</span>
        <select value={sector} onChange={(x) => setSector(x.target.value as Sector)}>{Object.entries(SECTORES).filter(([id]) => id !== 'ejercito' && id !== 'politica').map(([id, s]) => <option key={id} value={id}>{s.nombre}</option>)}</select>
      </label></div>
      <button className="boton" disabled={!!no} onClick={() => alCambiar(buscarSector(mundo, sector))}>Buscar ofertas</button>
      <p className="tranquilo">{no ?? 'Preguntas, miras anuncios y mueves tu currículum. Se añaden a las que ya tienes.'}</p>
    </div>
  );
}

/** Cómo es un oficio en el país donde vives. */
export function DetalleOficio({ mundo, o }: { mundo: Mundo; o: Oficio }) {
  const pais = paisDe(mundo), f = fichaOficio(pais, o);
  const partes = [`${decimal(f.horas)} h, ${TURNOS[turnoDe(o)].nombre.toLowerCase()}${o.viaja ? ', con viajes' : ''}`, `Responsabilidad ${describirCarga(f.responsabilidad).toLowerCase()}`, `estrés ${palabra(f.estres * 25, ['muy alto', 'alto', 'medio', 'bajo'])}`, `satisfacción ${f.gusto >= 2 ? 'muy alta' : f.gusto > 0 ? 'alta' : f.gusto < 0 ? 'baja' : 'media'}`, `estabilidad ${describirFirmeza(f.firme).toLowerCase()}`];
  return <small>{partes[0]}. {partes.slice(1).join(', ')}.{f.experiencia > 0 && ` Piden ${anios(f.experiencia)} de experiencia.`}</small>;
}
