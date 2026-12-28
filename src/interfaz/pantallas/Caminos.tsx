import { useState } from 'react';
import { DEDICACION, TARIFAS, type Dedicacion, type Tarifa } from '../../datos/autonomo';
import { ACCIONES_MILITARES, CUERPOS, ESCALAS, especialidadMilitar, misionPorId, type Cuerpo, type Escala } from '../../datos/ejercito';
import { gobiernoDe, tieneEjercito } from '../../datos/lugares/laboral';
import { CARGOS, IDEOLOGIAS } from '../../datos/politica';
import { protagonista } from '../../motor/consultas';
import type { Mundo } from '../../motor/tipos';
import { aceptarEncargo, afiliarse, ajustarTuCuenta, alistarse, buscarClientes, cerrarTuCuenta, dejarEjercito, dejarMisiones, dejarPartido, dimitirCargo, empezarPorTuCuenta, enElEjercito, hacerPolitica, pedirDestino, pedirRango, presentarse, retirarCandidatura } from '../../sistemas';
import { clientelaPrevista, costeEmpezar, cuentasAutonomo, faltaPara, motivoNoClientes, motivoNoEmpezar, motivoNoEncargo, nombreProfesion, PROFESIONES, soloRatos, tuProfesion } from '../../sistemas/autonomo';
import { cuerposDe, motivoNoAccionMilitar, motivoNoAlistarse, motivoNoAscenso, motivoNoDestino, probabilidadAlistarse, probabilidadRango, servicioDe } from '../../sistemas/ejercito';
import { costeEnergia } from '../../sistemas/energia';
import { paisDe } from '../../sistemas/lugar';
import { nombrePuesto } from '../../sistemas/ocupaciones';
import { colorPartido, seVota } from '../../sistemas/partidos';
import { ACCIONES_POLITICAS, cargosDe, describirApoyo, motivoNoAfiliarse, motivoNoPolitica, motivoNoPresentarse, probabilidadGanar, probabilidadPolitica, tuCargo, tuPartido } from '../../sistemas/politica';
import { enMoneda } from '../../sistemas/textos';
import { Dialogo } from '../Dialogo';
import { Medidor, palabra } from '../Medidor';
import { Opciones } from '../Opciones';
import { probable } from './Empleo';
import { Faenas } from './Faenas';
import { Cuartel, Guerra } from './Guerra';
import { Campana, EnElPartido, Etapas, Fundar, Gobernar, UltimasElecciones } from './Politica';
import { Casos } from './Casos';
import { Especiales } from './Especiales';
import { tuCarrera } from '../../sistemas/misiones';
import { Estampa } from '../Estampa';
import { DE_ACCION_MILITAR, DE_CUERPO, DE_ESCALA, DE_POLITICA, DE_PROFESION } from '../estampas/tablas';

type Props = { mundo: Mundo; alCambiar: (mundo: Mundo) => void };

/** Un botón que pide confirmación antes de cerrar una puerta. */
function Dejar({ texto, titulo, detalle, alDejar }: { texto: string; titulo: string; detalle: string; alDejar: () => void }) {
  const [abierto, setAbierto] = useState(false);
  return (
    <>
      <button className="boton delicado" onClick={() => setAbierto(true)}>{texto}</button>
      {abierto && (
        <Dialogo titulo={titulo} alCerrar={() => setAbierto(false)}>
          <p>{detalle}</p>
          <div className="acciones"><button className="boton principal" onClick={() => { setAbierto(false); alDejar(); }}>{texto}</button><button className="boton suave" onClick={() => setAbierto(false)}>Cancelar</button></div>
        </Dialogo>
      )}
    </>
  );
}

function PorTuCuenta({ mundo, alCambiar }: Props) {
  const [todas, setTodas] = useState(false), tuya = tuProfesion(mundo);
  if (tuya?.id === 'creador') {
    const h = tuya.historial.at(-1), este = cuentasAutonomo(mundo, tuya).neto, ratos = soloRatos(mundo);
    return (
      <section>
        <h2 className="con-mini"><Estampa de={DE_PROFESION[tuya.ficha.id]!} />{nombreProfesion(mundo, tuya.ficha)}</h2>
        <p className="situacion">Desde {tuya.desde}. Vives de lo que publicas: hazlo en Actividades, en «Redes sociales». Lo que ganas se te ingresa con cada publicación.</p>
        <dl className="datos">
          <div><dt>Este año</dt><dd>{enMoneda(mundo, este)}</dd></div>
          <div><dt>El año pasado</dt><dd>{h ? enMoneda(mundo, h.neto) : 'Acabas de empezar'}</dd></div>
        </dl>
        {!ratos && <div className="ajuste"><h3>Tu dedicación</h3><Opciones<Dedicacion> nombre="Tu dedicación" valor={tuya.dedicacion} opciones={[['ratos', DEDICACION.ratos.nombre], ['completa', DEDICACION.completa.nombre]]} alElegir={(dedicacion) => alCambiar(ajustarTuCuenta(mundo, { dedicacion }))} /></div>}
        <div className="ajuste"><Dejar texto="Dejarlo" titulo="¿Dejar de dedicarte a esto?" detalle="Tus cuentas siguen siendo tuyas, pero volverán a ser una afición." alDejar={() => alCambiar(cerrarTuCuenta(mundo))} /></div>
      </section>
    );
  }
  if (tuya) {
    const c = cuentasAutonomo(mundo, tuya), ratos = soloRatos(mundo), dedica: Dedicacion = ratos ? 'ratos' : tuya.dedicacion, tiende = clientelaPrevista(mundo, tuya);
    const acciones: [string, string, string | null, () => void][] = [
      ['Buscar clientes', 'Mueves tu nombre y llenas la agenda', motivoNoClientes(mundo), () => alCambiar(buscarClientes(mundo))],
      ['Aceptar un encargo grande', 'Más dinero este año. Si sale bien, te conocen más', motivoNoEncargo(mundo), () => alCambiar(aceptarEncargo(mundo))],
    ];
    return (
      <section>
        <h2 className="con-mini"><Estampa de={DE_PROFESION[tuya.ficha.id]!} />{nombreProfesion(mundo, tuya.ficha)}</h2>
        <p className="situacion">Desde {tuya.desde}. {ratos ? 'Con tu situación actual, solo le dedicas ratos.' : ''}</p>
        <div className="atributos"><Medidor nombre="Agenda" valor={Math.round(tuya.clientes)} texto={palabra(tuya.clientes, ['Llena', 'Con trabajo', 'Con huecos', 'Casi vacía'])} /></div>
        <p className="tranquilo antes">{tiende > tuya.clientes + 6 ? 'Cada vez te llama más gente.' : tiende < tuya.clientes - 6 ? 'Si no haces nada, irás perdiendo clientes.' : 'Tu clientela está estable.'}</p>
        <dl className="datos">
          <div><dt>Ingresos previstos al año</dt><dd>{enMoneda(mundo, c.ingresos)}</dd></div>
          <div><dt>Gastos</dt><dd>{enMoneda(mundo, c.gastos)}</dd></div>
          <div><dt>Te queda</dt><dd>{enMoneda(mundo, c.neto)}</dd></div>
        </dl>
        <div className="ajuste"><h3>Tus precios</h3>
          <Opciones<Tarifa> nombre="Tus precios" valor={tuya.tarifa} opciones={Object.entries(TARIFAS).map(([id, t]) => [id as Tarifa, t.nombre])} alElegir={(tarifa) => alCambiar(ajustarTuCuenta(mundo, { tarifa }))} />
          <p className="tranquilo">{TARIFAS[tuya.tarifa].detalle}</p>
        </div>
        {!ratos && <div className="ajuste"><h3>Tu dedicación</h3><Opciones<Dedicacion> nombre="Tu dedicación" valor={dedica} opciones={[['ratos', DEDICACION.ratos.nombre], ['completa', DEDICACION.completa.nombre]]} alElegir={(dedicacion) => alCambiar(ajustarTuCuenta(mundo, { dedicacion }))} /></div>}
        <Casos mundo={mundo} propio alCambiar={alCambiar} />
        <Faenas mundo={mundo} propio alCambiar={alCambiar} />
        <div className="ajuste"><div className="elecciones">{acciones.map(([n, d, no, hacer]) => <button key={n} disabled={!!no} onClick={hacer}><Estampa de={n === 'Buscar clientes' ? 'charla' : 'documento'} /><strong>{n}</strong><small>{no ?? d}</small></button>)}</div></div>
        <div className="ajuste"><Dejar texto="Dejarlo" titulo="¿Dejar de trabajar por tu cuenta?" detalle="Perderás tus clientes. Lo que has aprendido se queda contigo." alDejar={() => alCambiar(cerrarTuCuenta(mundo))} /></div>
      </section>
    );
  }
  const lista = PROFESIONES.map((p) => ({ p, falta: faltaPara(mundo, p), no: motivoNoEmpezar(mundo, p) })).sort((a, b) => Number(!!a.falta) - Number(!!b.falta)), puede = lista.filter((x) => !x.falta).length;
  const visibles = todas ? lista : lista.slice(0, Math.max(5, Math.min(8, puede)));
  return (
    <section>
      <h2>Trabajar por tu cuenta</h2>
      <p className="tranquilo">Sin jefe y sin sueldo fijo: vives de quien te llama. Puedes hacerlo a ratos, además de tu trabajo, o dedicarle todo tu tiempo.</p>
      <ul className="listado">
        {visibles.map(({ p, falta, no }) => (
          <li key={p.id} className={`con-dibujo ${falta ? 'cerrado' : ''}`}>
            <Estampa de={DE_PROFESION[p.id]!} />
            <div><strong>{nombreProfesion(mundo, p)}</strong><small className={no ? 'falta' : undefined}>{no ?? `Empezar cuesta ${enMoneda(mundo, costeEmpezar(mundo, p))}`}</small></div>
            {!no && <div className="opciones">
              <button className="boton" onClick={() => alCambiar(empezarPorTuCuenta(mundo, p.id, 'ratos'))} aria-label={`Empezar a ratos: ${nombreProfesion(mundo, p)}`}>A ratos</button>
              {!soloRatos(mundo) && <button className="boton" onClick={() => alCambiar(empezarPorTuCuenta(mundo, p.id, 'completa'))} aria-label={`Dedicarte a esto: ${nombreProfesion(mundo, p)}`}>De lleno</button>}
            </div>}
          </li>
        ))}
      </ul>
      {lista.length > visibles.length || todas ? <button className="boton suave" onClick={() => setTodas(!todas)}>{todas ? 'Ver menos' : `Ver las ${lista.length} profesiones`}</button> : null}
    </section>
  );
}

function Ejercito({ mundo, alCambiar }: Props) {
  const cuerpos = cuerposDe(mundo), [cuerpo, setCuerpo] = useState<Cuerpo>('tierra');
  const s = servicioDe(mundo), e = mundo.datos.trabajo.empleo, yo = protagonista(mundo), { antes } = mundo.datos.ejercito, pais = paisDe(mundo);
  if (s && e) {
    const rango = motivoNoAscenso(mundo), destino = motivoNoDestino(mundo), medallas = [...antes.flatMap((a) => a.medallas), ...s.medallas];
    return (
      <section>
        <h2 className="con-mini"><Estampa de={DE_CUERPO[s.cuerpo]!} />{nombrePuesto(e.oficio, e.puesto, yo)}</h2>
        <p className="situacion">{CUERPOS[s.cuerpo].nombre}. {s.fase === 'instruccion' ? 'Estás en la instrucción: este año eliges especialidad.' : `${s.especialidad ? `${especialidadMilitar(s.especialidad).nombre}. ` : ''}Destino: ${s.destino}${s.lejos ? ', lejos de casa' : ''}.`}{s.mision && ` Ahora estás fuera: ${misionPorId(s.mision).nombre.toLowerCase()}.`}</p>
        {s.guerra ? <Guerra mundo={mundo} alCambiar={alCambiar} /> : <>
        <div className="atributos">
          <Medidor nombre="Formación" valor={Math.round(s.formacion)} texto={palabra(s.formacion, ['Muy alta', 'Alta', 'Media', 'Básica'])} />
          <Medidor nombre="Rendimiento" valor={Math.round(e.rendimiento)} texto={palabra(e.rendimiento, ['Excelente', 'Bueno', 'Flojo', 'Muy malo'])} />
        </div>
        <dl className="datos">
          <div><dt>De uniforme</dt><dd>Desde {s.desde}</dd></div>
          <div><dt>Contrato</dt><dd>{s.contratoHasta ? `Hasta ${s.contratoHasta}` : 'De carrera'}</dd></div>
          <div><dt>Misiones</dt><dd>{s.misiones.length || 'Ninguna'}</dd></div>
          {!!s.guerras?.length && <div><dt>Guerras</dt><dd>{s.guerras.length}</dd></div>}
        </dl>
        <div className="ajuste"><h3>Qué puedes hacer</h3>
          <div className="elecciones dobles">
            {ACCIONES_MILITARES.map((a) => { const no = motivoNoAccionMilitar(mundo, a.id), n = costeEnergia(mundo, a); return <button key={a.id} disabled={!!no} onClick={() => alCambiar(enElEjercito(mundo, a.id))}><Estampa de={DE_ACCION_MILITAR[a.id]!} /><strong>{a.nombre}</strong><small>{no ?? `${a.detalle}${n ? `. Energía: ${n}` : ''}`}</small></button>; })}
            <button disabled={!!rango} onClick={() => alCambiar(pedirRango(mundo))}><Estampa de={'medalla'} /><strong>Presentarte al ascenso</strong><small>{rango ?? probable(probabilidadRango(mundo))}</small></button>
            <button disabled={!!destino} onClick={() => alCambiar(pedirDestino(mundo))}><Estampa de={'maleta'} /><strong>Pedir un destino cerca de casa</strong><small>{destino ?? 'Depende de tu rango y tu rendimiento'}</small></button>
          </div>
        </div>
        <Cuartel mundo={mundo} alCambiar={alCambiar} />
        </>}
        {medallas.length > 0 && <div className="ajuste"><h3>Tus medallas</h3><ul className="huellas">{medallas.map((m, i) => <li key={i}>{m.nombre}, {m.anio}</li>)}</ul></div>}
        {!mundo.datos.sucesos.pendiente && !s.guerra && <div className="ajuste"><Dejar texto="Dejar el ejército" titulo="¿Dejar el ejército?" detalle="Vuelves a la vida civil sin paro. Lo que has aprendido te servirá fuera." alDejar={() => alCambiar(dejarEjercito(mundo))} /></div>}
      </section>
    );
  }
  return (
    <section>
      <h2>El ejército</h2>
      {!tieneEjercito(pais.id) ? <p className="tranquilo">{pais.nombre} no tiene ejército.</p> : <>
        <p className="tranquilo">Empiezas con una instrucción, eliges especialidad y vas subiendo de rango. Hay cambios de destino y misiones de ayuda.</p>
        <div className="ajuste"><Opciones<Cuerpo> nombre="Dónde servir" valor={cuerpo} opciones={cuerpos.map((c) => [c, CUERPOS[c].nombre.replace('Ejército de ', '')])} alElegir={setCuerpo} /><p className="tranquilo">{CUERPOS[cuerpo].detalle}.</p></div>
        <ul className="listado">
          {(Object.keys(ESCALAS) as Escala[]).map((id) => { const x = ESCALAS[id], no = motivoNoAlistarse(mundo, id); return (
            <li key={id} className="con-dibujo"><Estampa de={id === 'tropa' ? DE_CUERPO[cuerpo]! : DE_ESCALA[id]!} /><div><strong>{x.nombre}</strong><small>{x.pide}, de {x.edad[0]} a {x.edad[1]} años y buena forma física</small><small className={no ? 'falta' : 'cumple'}>{no ?? probable(probabilidadAlistarse(mundo, id))}</small></div>
              <button className="boton" disabled={!!no} onClick={() => alCambiar(alistarse(mundo, cuerpo, id))} aria-label={`Presentarte a las pruebas: ${x.nombre}`}>Presentarte</button></li>
          ); })}
        </ul>
      </>}
      {antes.length > 0 && <div className="ajuste"><h3>Tu paso por el ejército</h3><ul className="huellas">{antes.map((a, i) => <li key={i}>{nombrePuesto(ESCALAS[a.escala].oficio, a.puesto, yo)}, {a.desde} a {a.hasta}{a.medallas.length > 0 && `. ${a.medallas.length === 1 ? 'Una medalla' : `${a.medallas.length} medallas`}`}</li>)}</ul></div>}
    </section>
  );
}

function Partidos({ mundo, alCambiar }: Props) {
  const { lista, escanos, gobierno } = mundo.datos.partidos, mio = tuPartido(mundo)?.id, no = motivoNoAfiliarse(mundo), votan = seVota(mundo);
  if (!lista.length) return <p className="tranquilo antes">Los partidos se presentarán el año que viene.</p>;
  return (
    <ul className="listado partidos">
      {[...lista].sort((a, b) => b.popularidad - a.popularidad).map((p) => (
        <li key={p.id} style={{ '--partido': colorPartido(p) } as React.CSSProperties}>
          <div>
            <strong>{p.nombre}</strong>
            <small>{IDEOLOGIAS[p.ideologia].nombre}. {p.programa.join('. ')}.</small>
            <small>Al frente, {p.lider.nombre}. {p.miembros.toLocaleString('es-ES')} miembros. {p.escanos} de {escanos} escaños{p.id === gobierno ? ', gobierna' : ''}.</small>
          </div>
          <div className="cifra"><b>{Math.round(p.popularidad)} %</b><small>{votan ? 'de apoyo' : 'de peso'}</small></div>
          {p.id === mio ? <b className="tuyo">Tu partido</b> : <button className="boton" disabled={!!no} title={no ?? undefined} onClick={() => alCambiar(afiliarse(mundo, p.id))} aria-label={`Afiliarte: ${p.nombre}`}>{mio ? 'Cambiarte' : 'Afiliarte'}</button>}
        </li>
      ))}
    </ul>
  );
}

function Politica({ mundo, alCambiar }: Props) {
  const d = mundo.datos.politica, partido = tuPartido(mundo), cargo = tuCargo(mundo), yo = protagonista(mundo), { proximas } = mundo.datos.partidos, votan = seVota(mundo), pendiente = !!mundo.datos.sucesos.pendiente;
  const nombre = (i: number) => nombrePuesto('politico', i, yo), sinPartido = motivoNoAfiliarse(mundo);
  return (
    <>
      <section>
        <h2>{cargo ? nombre(cargo.puesto) : partido ? partido.nombre : 'La política'}</h2>
        <p className="situacion">{!partido ? `Entra en un partido, hazte un sitio y pide el voto. ${sinPartido ?? ''}` : `${cargo ? `Desde ${cargo.desde}, con ${partido.nombre}.` : `Desde ${d.desde}.`}${d.candidatura ? ` Te presentas a ${nombre(d.candidatura.puesto).toLowerCase()} en ${proximas[CARGOS[d.candidatura.puesto]!.urnas!]}: ${probable(probabilidadGanar(mundo, d.candidatura.puesto)).toLowerCase()}.` : ''}${d.escandalo?.investigado ? ' Te están investigando.' : ''}`}</p>
        {partido && (
          <div className="atributos">
            <Medidor nombre="Apoyo de la gente" valor={Math.round(d.apoyo)} texto={describirApoyo(d.apoyo)} />
            <Medidor nombre="Peso en tu partido" valor={Math.round(d.peso)} texto={palabra(d.peso, ['Mandas mucho', 'Te escuchan', 'Te conocen', 'Uno más'])} />
          </div>
        )}
        {proximas.local > 0 && <p className="tranquilo antes">{votan ? 'Próximas elecciones' : 'Próxima renovación de cargos'}: locales en {proximas.local}, generales en {proximas.general}.{gobiernoDe(paisDe(mundo).id) === 'monarquia' && ' La jefatura del Estado no se elige: es una monarquía.'}</p>}
        {partido && (
          <>
            <Etapas mundo={mundo} />
            <EnElPartido mundo={mundo} alCambiar={alCambiar} />
            <Campana mundo={mundo} alCambiar={alCambiar} />
            <Gobernar mundo={mundo} alCambiar={alCambiar} />
            <div className="ajuste"><h3>Hacerte un sitio</h3>
              <div className="elecciones dobles">
                {ACCIONES_POLITICAS.map((a) => { const no = motivoNoPolitica(mundo, a.id); return <button key={a.id} disabled={!!no} onClick={() => alCambiar(hacerPolitica(mundo, a.id))}><Estampa de={DE_POLITICA[a.id]!} /><strong>{a.nombre}</strong><small>{no ?? `${a.detalle}. Energía: ${costeEnergia(mundo, a)}. ${probable(probabilidadPolitica(mundo, a.id))}`}</small></button>; })}
              </div>
            </div>
            <div className="ajuste"><h3>Los cargos</h3>
              <ul className="listado">
                {cargosDe(mundo).map((i) => { const no = cargo?.puesto === i && !d.candidatura ? null : motivoNoPresentarse(mundo, i); return (
                  <li key={i}>
                    <div><strong>{nombre(i)}</strong><small className={no ? 'falta' : 'cumple'}>{no ?? `${probable(probabilidadGanar(mundo, i, 0))} si fuera hoy`}</small></div>
                    {CARGOS[i]!.urnas && <button className="boton" disabled={!!no || !!motivoNoPresentarse(mundo, i)} onClick={() => alCambiar(presentarse(mundo, i))} aria-label={`Presentarte a ${nombre(i).toLowerCase()}`}>Presentarte</button>}
                  </li>
                ); })}
              </ul>
            </div>
            {!pendiente && <div className="opciones">
              {(d.candidatura || d.primaria) && <Dejar texto="Retirar tu candidatura" titulo="¿Retirarte de las elecciones?" detalle="En tu partido no les gustará." alDejar={() => alCambiar(retirarCandidatura(mundo))} />}
              {cargo && <Dejar texto="Dimitir del cargo" titulo="¿Dimitir?" detalle={cargo.puesto ? 'Dejas el cargo y el sueldo que llevaba.' : 'Dejas tu puesto de concejal.'} alDejar={() => alCambiar(dimitirCargo(mundo))} />}
              <Dejar texto="Dejar el partido" titulo={`¿Dejar ${partido.nombre}?`} detalle="Pierdes tu peso en el partido y tu cargo, si tienes alguno." alDejar={() => alCambiar(dejarPartido(mundo))} />
            </div>}
          </>
        )}
      </section>
      <section>
        <h2>Los partidos</h2>
        <p className="tranquilo">Son inventados: ninguno existe de verdad.</p>
        <Partidos mundo={mundo} alCambiar={alCambiar} />
        <Fundar mundo={mundo} alCambiar={alCambiar} />
      </section>
      <UltimasElecciones mundo={mundo} />
      {d.cargos.length > 0 && <section><h2>Tus cargos</h2><ol className="historia">{d.cargos.toReversed().map((c, i) => <li key={i}><small>{c.desde}</small><p>{nombre(c.puesto)}, {c.hasta ? `hasta ${c.hasta}` : 'hasta hoy'}</p></li>)}</ol></section>}
    </>
  );
}

type Camino = 'cuenta' | 'ejercito' | 'politica' | 'mision';
export function Caminos(props: Props) {
  const { mundo } = props, [camino, setCamino] = useState<Camino>(() => (tuCarrera(mundo) ? 'mision' : servicioDe(mundo) ? 'ejercito' : mundo.datos.politica.partidoId ? 'politica' : 'cuenta'));
  return (
    <>
      <div className="fichas" role="group" aria-label="Otros caminos">
        {([['cuenta', 'Por tu cuenta'], ['ejercito', 'Ejército'], ['politica', 'Política'], ['mision', 'Astronauta y espía']] as [Camino, string][]).map(([id, t]) => <button key={id} aria-pressed={camino === id} onClick={() => setCamino(id)}><Estampa de={id === 'cuenta' ? 'maletin' : id === 'ejercito' ? 'boina' : id === 'mision' ? 'telescopio' : 'urna'} mini />{t}</button>)}
      </div>
      {camino === 'cuenta' ? <PorTuCuenta {...props} /> : camino === 'ejercito' ? <Ejercito {...props} /> : camino === 'mision' ? <Especiales {...props} dejar={(texto) => <Dejar texto={texto} titulo="¿Dejar este trabajo?" detalle="Volver a entrar es casi imposible. Tus misiones se quedan en tu historia." alDejar={() => props.alCambiar(dejarMisiones(mundo))} />} /> : <Politica {...props} />}
    </>
  );
}
