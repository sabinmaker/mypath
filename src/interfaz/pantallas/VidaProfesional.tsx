import { preguntasEntrevista } from '../../sistemas/trabajo';
import { Patio } from './Patio';
import { enElColegio } from '../../sistemas/colegio';
import { Preguntas } from './Preguntas';
import { irALaUniversidad, volverAClase } from '../../sistemas';
import { motivoNoVolver } from '../../sistemas/apuros';
import { useState } from 'react';
import { NOMBRE_ATRIBUTO, habilidadEnFrase } from '../../datos/caracter';
import { OFICIOS, oficioPorId, SECTORES, type Oficio, type Sector } from '../../datos/oficios';
import { nombreNivel } from '../../datos/lugares/escuelas';
import { tituloPorId } from '../../datos/titulos';
import { edadDe, protagonista } from '../../motor/consultas';
import type { Mundo } from '../../motor/tipos';
import {
  describirCurso, motivoNoUniversidad, idCurso, mediaCurso, motivoNoAbandonar, nombreEstudio, notaAcceso, opcionesEstudio, opcionesOposicion, tusTitulos, type Esfuerzo, type OpcionEstudio,
} from '../../sistemas/estudios';
import { notaPrevista } from '../../sistemas/rendimiento';
import { cumpleRequisitos, nombrePuesto } from '../../sistemas/ocupaciones';
import { edadTrabajar, escuelaDe, paisDe, redondo, sueldoAqui } from '../../sistemas/lugar';
import { decimal, enMoneda } from '../../sistemas/textos';
import {
  edadJubilacion, ENTREVISTAS_POR_ANIO, motivoNoActiva, motivoNoJornada, pensionCobrada, SOLICITUDES_POR_ANIO, TOPE_ACTIVO, FRACCION, motivoNoPedir, motivoNoProyecto, energiaProyecto, motivoNoTrabajar, pensionEstimada, pensionMinima, probabilidadEntrevista, probabilidadPeticion,
  type EstiloEntrevista, type Gestion, type Oferta,
} from '../../sistemas/trabajo';
import { conPapel } from '../../sistemas/vinculos';
import { especialidadDe } from '../../datos/formacion';
import { Dialogo } from '../Dialogo';
import { laboralDe } from '../../datos/lugares/laboral';
import { esProfesional } from '../../sistemas/atleta';
import { Caminos } from './Caminos';
import { Realeza } from './Realeza';
import { Faenas } from './Faenas';
import { Casos } from './Casos';
import { Espectaculo, PruebaSala } from './Espectaculo';
import { DondeTrabajas } from './DondeTrabajas';
import { TuArte } from './Obra';
import { tusArtes } from '../../sistemas/obras';
import { hayRealeza } from '../../sistemas/realeza';
import { DespuesDeCompetir, OfertasClub, TrabajoDeportivo } from './Deportes';
import { AvisoPendiente, LoUltimo } from './LoUltimo';
import { Negocios } from './patrimonio/Negocios';
import { BuscarEnSector, Condiciones, DetalleOficio, EnElTrabajo, FilaOferta, JORNADA, probable } from './Empleo';
import { CursosLibres, EsteCurso, nombreCentro, PorQueEsaNota } from './Formacion';
import { Opciones } from '../Opciones';
import { Plegable } from '../Plegable';
import { EquiposCentro } from './EquiposCentro';
import { tuCentro } from '../../sistemas/escolares';
import { Tarjeta } from '../Tarjeta';
import { Estampa } from '../Estampa';
import { DE_SECTOR, estampaEstudio, estampaOficio } from '../estampas/tablas';

export interface AccionesProfesionales {
  alMatricular: (id: string, privado: boolean) => void;
  alAbandonar: () => void;
  alEsforzarse: (en: 'estudios' | 'trabajo', esfuerzo: Esfuerzo) => void;
  alEntrevistarse: (ofertaId: number, estilo: EstiloEntrevista, respuestas: number[]) => void;
  alProyecto: () => void;
  alGestionar: (tipo: Gestion) => void;
  alAbrirPersona: (id: string) => void;
  alCambiar: (mundo: Mundo) => void;
}
type Props = AccionesProfesionales & { mundo: Mundo };

const ESFUERZOS: [Esfuerzo, string][] = [['poco', 'Lo justo'], ['normal', 'Normal'], ['mucho', 'A fondo']];
const alMes = (mundo: Mundo, alAnio: number) => enMoneda(mundo, alAnio / 12);

/** Lo que ha pasado este año con lo que haces en esta pantalla. */
const NOTICIAS = {
  trabajo: /entrevista|trabaj|empiezas|aumento|ascen|dimitido|jubilad|plaza|contrato|candidatura|oferta|horario|vacaciones|puesto|sueldo|empresa/i,
  estudios: /Has empezado|Has dejado|estudi|curso|Bachillerato|plaza/,
};
function Novedades({ mundo, de }: { mundo: Mundo; de: keyof typeof NOTICIAS }) {
  const ultimas = mundo.datos.diario.filter((e) => e.anio === mundo.anio && NOTICIAS[de].test(e.texto)).slice(-2);
  return ultimas.length ? <section className="lo-ultimo" aria-live="polite">{ultimas.map((e, i) => <p key={i}>{e.texto}</p>)}</section> : null;
}

function Entrevista({ mundo, oferta, alElegir, alCerrar }: { mundo: Mundo; oferta: Oferta; alElegir: (e: EstiloEntrevista, respuestas: number[]) => void; alCerrar: () => void }) {
  const estilos: [EstiloEntrevista, string, string][] = [
    ['preparada', 'Prepararla a fondo', 'Estudias la empresa y ensayas respuestas. Cuenta tu disciplina.'],
    ['natural', 'Ir con naturalidad', 'Te muestras como eres. Cuenta tu carisma.'],
    ['exagerada', 'Adornar el currículum', 'Impresionas más, pero si entras tendrás que demostrarlo.'],
  ];
  const [estilo, setEstilo] = useState<EstiloEntrevista | null>(null);
  if (estilo) return <Preguntas titulo={`Entrevista en ${oferta.empresa}`} preguntas={preguntasEntrevista(mundo, oferta.id).map((p) => ({ texto: p.texto, opciones: p.opciones.map((o) => o.texto) }))} alTerminar={(r) => alElegir(estilo, r)} alCerrar={alCerrar} />;
  return (
    <Dialogo titulo={`Entrevista: ${nombrePuesto(oferta.oficio, oferta.puesto, protagonista(mundo))}`} alCerrar={alCerrar}>
      <p>{oferta.empresa}. ¿Cómo quieres afrontarla?</p>
      <div className="elecciones">
        {estilos.map(([id, nombre, detalle]) => (
          <button key={id} onClick={() => setEstilo(id)}>
            <strong>{nombre}</strong><small>{detalle}</small><b>{probable(probabilidadEntrevista(mundo, oferta, id))}</b>
          </button>
        ))}
      </div>
      <div className="acciones"><button className="boton suave" onClick={alCerrar}>Cancelar</button></div>
    </Dialogo>
  );
}

function Trabajo({ mundo, ...a }: Props) {
  const [mirando, setMirando] = useState<Oferta | null>(null);
  const [confirmar, setConfirmar] = useState<'dimitir' | 'jubilarse' | 'jubilarseActiva' | null>(null);
  const yo = protagonista(mundo), edad = edadDe(mundo, yo);
  const { empleo: e, ofertas, entrevistas, solicitudes, paro, jubilacion, historial, cotizados, esfuerzo } = mundo.datos.trabajo;
  const equipo = conPapel(mundo, 'directivo', 'jefe', 'trabajo', 'cliente');
  const motivo = motivoNoTrabajar(mundo);
  const oficio = e && oficioPorId(e.oficio), desde = edadTrabajar(mundo);
  const pension = pensionEstimada(mundo);
  const puedeJubilarse = !jubilacion && !yo.fallecimiento && (edad >= edadJubilacion(mundo) || (edad >= edadJubilacion(mundo) - 4 && cotizados >= 35)), aparte = oficio?.aparte, activa = e && motivoNoActiva(mundo) === null, media = e && !motivoNoJornada(mundo), minimo = laboralDe(paisDe(mundo)).minimo;
  const deportista = esProfesional(mundo);
  const hacer = e && (
    <>
          <div className="ajuste">
            <h3>Cuánto te esfuerzas</h3>
            <Opciones nombre="Esfuerzo en el trabajo" valor={esfuerzo} opciones={ESFUERZOS} alElegir={(v) => a.alEsforzarse('trabajo', v)} />
            <p className="tranquilo">{{ poco: 'Vives más tranquilo, pero tu rendimiento bajará.', normal: 'Cumples sin llevarte el trabajo a casa.', mucho: 'Rendirás más a cambio de ánimo.' }[esfuerzo]}</p>
          </div>
          <Casos mundo={mundo} propio={false} alCambiar={a.alCambiar} />
          <Faenas mundo={mundo} propio={false} alCambiar={a.alCambiar} />
          <Espectaculo mundo={mundo} alCambiar={a.alCambiar} />
          <EnElTrabajo mundo={mundo} alCambiar={a.alCambiar} />
          {!deportista && <div className="peticiones">
            <div>
              <button className="boton" disabled={!!motivoNoProyecto(mundo)} onClick={a.alProyecto}>Asumir un proyecto</button>
              <p>{motivoNoProyecto(mundo) ?? `Gasta ${energiaProyecto(mundo)} de energía. Mejora tu rendimiento y puede traer sorpresas.`}</p>
            </div>
            {!aparte && (['aumento', 'ascenso'] as const).map((tipo) => {
              const no = motivoNoPedir(mundo, tipo);
              return (
                <div key={tipo}>
                  <button className="boton" disabled={!!no} onClick={() => a.alGestionar(tipo)}>Pedir un {tipo}</button>
                  <p>{no ?? probable(probabilidadPeticion(mundo, tipo))}</p>
                </div>
              );
            })}
          </div>}
    </>
  );
  const carrera = e && oficio && oficio.puestos.length > 1 && (
            <Plegable titulo="Tu carrera" nota={`${e.puesto + 1} de ${oficio.puestos.length}`}>
              <ol className="escalera">
                {oficio.puestos.map((p, i) => (
                  <li key={i} aria-current={i === e.puesto ? 'step' : undefined}><span>{nombrePuesto(e.oficio, i, yo)}</span><small>unos {enMoneda(mundo, redondo(sueldoAqui(mundo, p.sueldo)))}</small></li>
                ))}
              </ol>
            </Plegable>
          );
  const otros = (
    <>
      {edad >= desde && !jubilacion?.incapacidad && (!jubilacion || edad < TOPE_ACTIVO) && !yo.fallecimiento && (
        <Plegable titulo={deportista ? 'Otros trabajos' : 'Ofertas de este año'} nota={ofertas.length} abierto={!e}>
          <p className="tranquilo">
            {jubilacion && 'Solo media jornada. '}{motivo ? `${motivo}.` : `Te ${ENTREVISTAS_POR_ANIO - entrevistas === 1 ? 'queda una entrevista' : `quedan ${ENTREVISTAS_POR_ANIO - entrevistas} entrevistas`} y ${SOLICITUDES_POR_ANIO - solicitudes} candidaturas este año.`} Paro en el país: {decimal(mundo.datos.ocupaciones.paroPais)} %.
          </p>
          {ofertas.length > 0 ? (
            <ul className="listado">
              {ofertas.map((o) => (
                <FilaOferta key={o.id} mundo={mundo} o={o} motivo={motivo} alCambiar={a.alCambiar} alEntrevista={() => setMirando(o)} alMes={o.jornada === 'verano' ? enMoneda(mundo, o.sueldo * FRACCION.verano) : alMes(mundo, o.sueldo * FRACCION[o.jornada])} />
              ))}
            </ul>
          ) : <p className="tranquilo">No quedan ofertas. El año que viene habrá otras.</p>}
          {!jubilacion && edad >= 18 && <BuscarEnSector mundo={mundo} alCambiar={a.alCambiar} />}
          {!jubilacion && <PruebaSala mundo={mundo} alCambiar={a.alCambiar} />}
        </Plegable>
      )}
      {!jubilacion && cotizados >= 1 && edad >= 40 && (
        <Plegable titulo="Tu jubilación">
          <p className="tranquilo">{pension
            ? `Con ${decimal(cotizados)} años cotizados te quedarían unos ${enMoneda(mundo, pension)} al año. Tu edad de jubilación son los ${edadJubilacion(mundo)}.`
            : `Llevas ${decimal(cotizados)} años cotizados. Necesitas al menos ${minimo} para cobrar una pensión contributiva.`}</p>
        </Plegable>
      )}
      {historial.length > 0 && (
        <Plegable titulo="Donde has trabajado" nota={historial.length}>
          <ol className="historia">
            {historial.toReversed().map((h, i) => <li key={i}><small>{h.desde}</small><p className="con-mini"><Estampa de={estampaOficio(h.oficio)} mini /><span>{nombrePuesto(h.oficio, h.puesto, yo)} en {h.empresa}, hasta {h.hasta}</span></p></li>)}
          </ol>
        </Plegable>
      )}
    </>
  );

  return (
    <>
      <Novedades mundo={mundo} de="trabajo" />
      {!deportista && <OfertasClub mundo={mundo} alCambiar={a.alCambiar} alAbrirPersona={a.alAbrirPersona} />}
      {deportista && e ? (
        <TrabajoDeportivo mundo={mundo} alCambiar={a.alCambiar} alAbrirPersona={a.alAbrirPersona} puesto={nombrePuesto(e.oficio, e.puesto, yo)} jornada={JORNADA[e.jornada]} sueldo={e.sueldo * FRACCION[e.jornada]} cotizados={decimal(cotizados)} hacer={hacer} carrera={carrera} otros={otros} />
      ) : <>
      {e && oficio ? (
        <section>
          <h2 className="con-mini"><Estampa de={DE_SECTOR[oficio.sector]} />{nombrePuesto(e.oficio, e.puesto, yo)}</h2>
          <p className="situacion">{e.empresa}, desde {e.desde}. {oficio.oposicion ? 'Plaza fija' : e.fijo ? 'Contrato indefinido' : 'Contrato temporal'}, {JORNADA[e.jornada].toLowerCase()}.</p>
          <dl className="datos">
            <div><dt>Sueldo al año</dt><dd>{enMoneda(mundo, e.sueldo * FRACCION[e.jornada])}</dd></div>
            <div><dt>Te llega al mes</dt><dd>{alMes(mundo, e.sueldo * FRACCION[e.jornada])}</dd></div>
            <div><dt>Años cotizados</dt><dd>{decimal(cotizados)}</dd></div>
          </dl>
        <div className="plegables">
          <Plegable titulo="Qué hacer este año" abierto>
          {hacer}
          </Plegable>
          <Plegable titulo="Condiciones y ambiente"><Condiciones mundo={mundo} e={e} />{!aparte && !oficio.oposicion && e.jornada !== 'verano' && <DondeTrabajas mundo={mundo} alCambiar={a.alCambiar} />}</Plegable>
          {carrera}
        </div>
          {aparte && <p className="tranquilo">{aparte === 'mision' ? 'Tus misiones están en «Otros caminos», en «Astronauta y espía».' : aparte === 'ejercito' ? 'Ascensos, destinos y misiones están en «Otros caminos», en el apartado del ejército.' : aparte === 'deporte' ? 'En el deporte se asciende con resultados, no pidiéndolo.' : 'Elecciones, campañas y dimisión están en «Otros caminos», en el apartado de política.'}</p>}
          <div className="opciones">
            {media && <button className="boton" onClick={() => a.alGestionar(e.jornada === 'parcial' ? 'jornadaCompleta' : 'mediaJornada')}>{e.jornada === 'parcial' ? 'Volver a jornada completa' : 'Pasar a media jornada'}</button>}
            {activa && <button className="boton" onClick={() => setConfirmar('jubilarseActiva')}>Jubilarte y seguir unas horas</button>}
            {puedeJubilarse && <button className="boton" disabled={!!mundo.datos.sucesos.pendiente} onClick={() => setConfirmar('jubilarse')}>Jubilarte</button>}
            {(!aparte || aparte === 'deporte') && <button className="boton delicado" disabled={!!mundo.datos.sucesos.pendiente} onClick={() => setConfirmar('dimitir')}>Dimitir</button>}
          </div>
        </section>
      ) : (
        <section>
          <h2>{jubilacion ? `${jubilacion.incapacidad ? 'Tienes la incapacidad desde' : 'Te jubilaste en'} ${jubilacion.desde}` : edad < desde ? 'Todavía no puedes trabajar' : 'Sin trabajo'}</h2>
          <p className="situacion">{jubilacion ? `Cobras una pensión de ${enMoneda(mundo, pensionCobrada(mundo))} al año.${jubilacion.incapacidad || edad >= TOPE_ACTIVO ? '' : ' Si te apetece, aún puedes trabajar unas horas.'}`
            : edad < desde ? `La edad mínima son los ${desde} años. Mientras tanto, puedes explorar oficios.`
            : paro ? `Te quedan ${paro.meses} meses de paro.` : cotizados > 0 ? 'No tienes derecho a paro ahora mismo.' : 'Aún no has trabajado nunca.'}</p>
        </section>
      )}
      <DespuesDeCompetir mundo={mundo} alCambiar={a.alCambiar} />
      <div className="plegables">
      {equipo.length > 0 && (
        <Plegable titulo="Tu equipo" nota={equipo.length}>
          <div className="filas">{equipo.map((id) => <Tarjeta key={id} mundo={mundo} id={id} alAbrir={a.alAbrirPersona} fila />)}</div>
        </Plegable>
      )}
      {otros}
      </div>
      </>}
      {mirando && <Entrevista mundo={mundo} oferta={mirando} alCerrar={() => setMirando(null)} alElegir={(estilo, respuestas) => { setMirando(null); a.alEntrevistarse(mirando.id, estilo, respuestas); }} />}
      {confirmar && (
        <Dialogo titulo={confirmar === 'dimitir' ? '¿Dejar tu trabajo?' : confirmar === 'jubilarseActiva' ? '¿Jubilarte y seguir unas horas?' : '¿Jubilarte ahora?'} alCerrar={() => setConfirmar(null)}>
          <p>{confirmar === 'dimitir' ? 'Te quedarás sin sueldo y, al irte por tu cuenta, no cobrarás paro.' : confirmar === 'jubilarseActiva' ? `Seguirás a media jornada y cobrarás ${Math.round(laboralDe(paisDe(mundo)).compatible * 100)} % de tu pensión: ${enMoneda(mundo, pension * laboralDe(paisDe(mundo)).compatible)} al año, además del sueldo.` : `Dejarás tu puesto y cobrarás ${enMoneda(mundo, pension || pensionMinima(mundo))} al año.`}</p>
          <div className="acciones">
            <button className="boton principal" onClick={() => { setConfirmar(null); a.alGestionar(confirmar); }}>{confirmar === 'dimitir' ? 'Dimitir' : 'Jubilarte'}</button>
            <button className="boton suave" onClick={() => setConfirmar(null)}>Cancelar</button>
          </div>
        </Dialogo>
      )}
    </>
  );
}

const duracion = (n: number) => (n === 0 ? 'Hasta aprobar' : n === 1 ? '1 año' : `${n} años`);

function Estudios({ mundo, ...a }: Props) {
  const opciones = opcionesEstudio(mundo);
  const grupos = [...new Set(opciones.map((o) => o.grupo))];
  const abierto = (g: string) => opciones.some((o) => o.grupo === g && !o.motivo);
  const [grupo, setGrupo] = useState(() => grupos.findLast((g) => g !== 'Oposiciones' && abierto(g)) ?? grupos[0] ?? '');
  const [dejando, setDejando] = useState(false);
  const { curso: c, esfuerzo, logros, dejados } = mundo.datos.estudios;
  const yo = protagonista(mundo), edad = edadDe(mundo, yo);
  const clase = conPapel(mundo, 'profesor', 'director', 'personal', 'clase');
  const media = c && mediaCurso(c.notas);
  const acceso = notaAcceso(mundo);
  const visibles = opciones.filter((o) => o.grupo === grupo).sort((x, y) => Number(!!x.motivo) - Number(!!y.motivo));
  // Si el motivo es el mismo para todas, se dice una sola vez.
  const comun = visibles.length > 0 && visibles.every((o) => o.motivo === visibles[0]!.motivo) ? visibles[0]!.motivo : null;
  const precio = (o: OpcionEstudio) => (o.id.startsWith('oposicion:') ? `Academia: ${enMoneda(mundo, o.coste)} al año` : `${duracion(o.anios)}, ${enMoneda(mundo, o.coste)} al año${o.corte ? `. Nota de corte: ${decimal(o.corte)}` : ''}`);

  return (
    <>
      <Novedades mundo={mundo} de="estudios" />
      {c ? (
        <section>
          <h2 className="con-mini"><Estampa de={estampaEstudio(idCurso(c))} />{describirCurso(mundo, c)[0]!.toUpperCase() + describirCurso(mundo, c).slice(1)}</h2>
          <p className="situacion">{c.centro.nombre}{c.etapa !== 'oposicion' && `, centro ${nombreCentro(mundo, c.centro.tipo)}`}.{c.beca && (c.beca === 'deporte' ? ' Tu matrícula la paga el equipo.' : c.beca === 'merito' ? ' Tienes una beca por tus notas.' : ' Tienes una beca por la renta de tu casa.')}{c.especialidad && ` Especialidad: ${especialidadDe(tituloPorId(c.id!).campo, c.especialidad)?.nombre ?? ''}.`}{c.adapta ? ' Todavía te estás adaptando.' : ''}</p>
          {c.etapa !== 'infantil' && (
            <dl className="datos">
              {c.etapa === 'oposicion' ? <div><dt>Sacar plaza este año</dt><dd>{probable(opcionesOposicion(mundo))}</dd></div> : <>
                <div><dt>Media hasta ahora</dt><dd>{media === null ? 'Aún sin notas' : decimal(media)}</dd></div>
                <div><dt>Este curso apunta a</dt><dd>{decimal(Math.min(10, Math.max(1, notaPrevista(mundo))))}</dd></div>
                <div><dt>Cursos repetidos</dt><dd>{c.repetidos}</dd></div>
              </>}
            </dl>
          )}
          {c.etapa !== 'infantil' && c.etapa !== 'oposicion' && <PorQueEsaNota mundo={mundo} />}
          {c.etapa !== 'infantil' && (
            <div className="ajuste">
              <h3>Cuánto estudias</h3>
              <Opciones nombre="Esfuerzo en los estudios" valor={esfuerzo} opciones={ESFUERZOS} alElegir={(v) => a.alEsforzarse('estudios', v)} />
              <p className="tranquilo">{{ poco: 'Más energía y peores notas.', normal: 'Llevas el curso al día.', mucho: 'Mejores notas a cambio de ánimo.' }[esfuerzo]}</p>
            </div>
          )}
          {!motivoNoAbandonar(mundo) && <button className="boton delicado" onClick={() => setDejando(true)}>Dejar estos estudios</button>}
        </section>
      ) : (
        <section>
          <h2>No estás estudiando</h2>
          <p className="situacion">{edad < escuelaDe(mundo).inicio ? `Empezarás el colegio a los ${escuelaDe(mundo).inicio} años.` : `Tu nivel de estudios: ${nombreNivel(escuelaDe(mundo), tusTitulos(mundo).nivel)}.`}</p>
          {mundo.datos.apuros.fuera && edad < 18 && <><p className="situacion">Dejaste la escuela para ayudar en casa. Puedes volver cuando quieras.</p><button className="boton principal" disabled={!!motivoNoVolver(mundo)} onClick={() => a.alCambiar(volverAClase(mundo))}>Volver a clase</button>{motivoNoVolver(mundo) && <p className="impide">{motivoNoVolver(mundo)}.</p>}</>}
        </section>
      )}
      {!yo.fallecimiento && <EsteCurso mundo={mundo} alCambiar={a.alCambiar} />}
      <div className="plegables">
      {enElColegio(mundo) && <Plegable titulo="Con tus compañeros" abierto={!!mundo.datos.colegio.acoso}><Patio mundo={mundo} alCambiar={a.alCambiar} alAbrirPersona={a.alAbrirPersona} /></Plegable>}
      {tuCentro(mundo) && <Plegable titulo="Equipos de tu centro" nota={tuCentro(mundo)!.equipos.length}><EquiposCentro mundo={mundo} alCambiar={a.alCambiar} /></Plegable>}
      {clase.length > 0 && (
        <Plegable titulo="Tu clase" nota={clase.length}>
          <div className="filas">{clase.map((id) => <Tarjeta key={id} mundo={mundo} id={id} alAbrir={a.alAbrirPersona} fila />)}</div>
        </Plegable>
      )}
      {edad >= 14 && !yo.fallecimiento && (
        <Plegable titulo="Qué puedes estudiar" abierto={!c}>
          <div className="fichas" role="group" aria-label="Tipo de estudios">
            {grupos.map((g) => <button key={g} aria-pressed={grupo === g} onClick={() => setGrupo(g)}>{g}</button>)}
          </div>
          {comun && <p className="tranquilo antes">{comun}.</p>}
          {opciones.some((o) => o.grupo === grupo && o.costePrivado !== null) && !mundo.datos.estudios.curso && !motivoNoUniversidad(mundo) && <button className="boton suave" onClick={() => a.alCambiar(irALaUniversidad(mundo))}>Elegir carrera y universidad paso a paso</button>}
          {grupo === 'Grados universitarios' && acceso !== null && <p className="tranquilo antes">Tu nota de acceso es {decimal(acceso)} sobre 14.</p>}
          <ul className="listado">
            {visibles.map((o) => (
              <li key={o.id} className={`con-dibujo ${o.motivo ? 'cerrado' : ''}`}>
                <Estampa de={estampaEstudio(o.id)} />
                <div><strong>{o.nombre}</strong><small>{precio(o)}{o.convalida ? `. Te reconocen ${o.convalida === 1 ? 'un curso' : `${o.convalida} cursos`}` : ''}</small>{(o.motivoPublico || (o.motivo && !comun)) && <small className="falta">{o.motivo ?? o.motivoPublico}</small>}</div>
                {!o.motivo && (
                  <div className="opciones">
                    {!o.motivoPublico && <button className="boton" onClick={() => a.alMatricular(o.id, false)} aria-label={`Empezar ${o.nombre}`}>Empezar</button>}
                    {o.costePrivado !== null && <button className="boton suave" onClick={() => a.alMatricular(o.id, true)} aria-label={`Empezar ${o.nombre} en un centro privado`}>Privada: {enMoneda(mundo, o.costePrivado)} al año</button>}
                  </div>
                )}
              </li>
            ))}
          </ul>
        </Plegable>
      )}
      {edad >= 14 && !yo.fallecimiento && <Plegable titulo="Cursos sueltos"><CursosLibres mundo={mundo} alCambiar={a.alCambiar} /></Plegable>}
      {logros.length + dejados.length > 0 && (
        <Plegable titulo="Tu expediente" nota={logros.length + dejados.length}>
          <ol className="historia">
            {logros.toReversed().map((l) => <li key={l.id}><small>{l.anio}</small><p>{nombreEstudio(mundo, l.id)}, con un {decimal(l.nota)}{l.especialidad ? `. ${especialidadDe(tituloPorId(l.id).campo, l.especialidad)?.nombre ?? ''}` : ''}{l.honores ? `. ${l.honores === 1 ? 'Un reconocimiento' : `${l.honores} reconocimientos`}` : ''}</p></li>)}
            {dejados.map((l, i) => <li key={`d${i}`}><small>{l.anio}</small><p>{nombreEstudio(mundo, l.id)}, {l.notas?.length ? `${l.notas.length} de ${l.de} cursos` : 'sin terminar'}</p></li>)}
          </ol>
        </Plegable>
      )}
      </div>
      {dejando && c && (
        <Dialogo titulo={`¿Dejar ${nombreEstudio(mundo, idCurso(c))}?`} alCerrar={() => setDejando(false)}>
          <p>Los cursos aprobados se guardan: podrás retomarlo más adelante donde lo dejaste.</p>
          <div className="acciones">
            <button className="boton principal" onClick={() => { setDejando(false); a.alAbandonar(); }}>Dejarlo</button>
            <button className="boton suave" onClick={() => setDejando(false)}>Cancelar</button>
          </div>
        </Dialogo>
      )}
    </>
  );
}

function requisito(mundo: Mundo, o: Oficio): string {
  const base = o.titulos ? o.titulos.map((t) => tituloPorId(t).nombre).join(', ').replace(/, ([^,]*)$/, ' o $1') : o.nivel === 'sin' ? 'Sin estudios' : nombreNivel(escuelaDe(mundo), o.nivel);
  return o.oposicion ? `${base} y aprobar la oposición` : base;
}

function Explorar({ mundo }: { mundo: Mundo }) {
  const [sector, setSector] = useState<Sector>('comercio');
  const yo = protagonista(mundo), { nivel, titulos } = tusTitulos(mundo);
  return (
    <section>
      <h2>Oficios que existen</h2>
      <p className="tranquilo">Qué piden, cuánto se cobra y qué ayuda a hacerlo bien.</p>
      <label className="campo sector"><span>Sector</span>
        <select value={sector} onChange={(e) => setSector(e.target.value as Sector)}>
          {Object.entries(SECTORES).map(([id, s]) => <option key={id} value={id}>{s.nombre}</option>)}
        </select>
      </label>
      <ul className="listado oficios">
        {OFICIOS.filter((o) => o.sector === sector).map((o) => (
          <li key={o.id} className="con-dibujo">
            <Estampa de={DE_SECTOR[o.sector]} />
            <div>
              <strong>{o.puestos.map((_, i) => nombrePuesto(o.id, i, yo)).join(', luego ')}</strong>
              <DetalleOficio mundo={mundo} o={o} />
              <small>{requisito(mundo, o)}. Ayuda: {[NOMBRE_ATRIBUTO[o.atributo], ...(o.habilidad ? [habilidadEnFrase(o.habilidad)] : [])].join(' y ').toLowerCase()}</small>
              <small className={cumpleRequisitos(o, nivel, titulos, paisDe(mundo)) ? 'cumple' : 'falta'}>{cumpleRequisitos(o, nivel, titulos, paisDe(mundo)) ? 'Tienes los estudios que piden' : 'Te faltan estudios'}</small>
            </div>
            <div className="cifra"><b>{enMoneda(mundo, redondo(sueldoAqui(mundo, o.puestos[0]!.sueldo)))}</b><small>{o.puestos.length > 1 ? `hasta ${enMoneda(mundo, redondo(sueldoAqui(mundo, o.puestos.at(-1)!.sueldo)))}` : 'al año'}</small></div>
          </li>
        ))}
      </ul>
      <p className="tranquilo antes">Sueldos al año, a jornada completa.</p>
    </section>
  );
}

export function VidaProfesional({ empresas = false, ...props }: Props & { /** Abrir por las empresas. */ empresas?: boolean }) {
  const { mundo } = props;
  const [elegida, setParte] = useState<'trabajo' | 'arte' | 'estudios' | 'empresas' | 'caminos' | 'oficios' | 'realeza'>(() => (empresas ? 'empresas' : mundo.datos.estudios.curso || edadDe(mundo, protagonista(mundo)) < edadTrabajar(mundo) ? 'estudios' : 'trabajo'));
  const hayCorona = hayRealeza(mundo), hayArte = tusArtes(mundo).length > 0, parte = (elegida === 'arte' && !hayArte) || (elegida === 'realeza' && !hayCorona) ? 'trabajo' : elegida;
  return (
    <div className="perfil">
      <Opciones nombre="Partes de la vida profesional" valor={parte} opciones={[['trabajo', 'Trabajo'], ...(hayArte ? [['arte', 'Tu arte'] as ['arte', string]] : []), ['estudios', 'Estudios'], ...(edadDe(mundo, protagonista(mundo)) >= 14 ? [['empresas', mundo.datos.empresas.tuyas.length ? 'Tus empresas' : 'Montar empresa'] as ['empresas', string]] : []), ['caminos', 'Otros caminos'], ['oficios', 'Oficios'], ...(hayCorona ? [['realeza', 'Realeza'] as ['realeza', string]] : [])]} alElegir={setParte} />
      {parte === 'trabajo' ? <Trabajo {...props} /> : parte === 'arte' ? <TuArte mundo={mundo} alCambiar={props.alCambiar} /> : parte === 'estudios' ? <Estudios {...props} /> : parte === 'empresas' ? <div className="lista patrimonio"><LoUltimo mundo={mundo} /><AvisoPendiente mundo={mundo} /><Negocios mundo={mundo} alCambiar={props.alCambiar} /></div> : parte === 'caminos' ? <Caminos mundo={mundo} alCambiar={props.alCambiar} /> : parte === 'realeza' ? <Realeza mundo={mundo} alCambiar={props.alCambiar} alAbrirPersona={props.alAbrirPersona} /> : <Explorar mundo={mundo} />}
    </div>
  );
}
