import { ArrowLeft, BriefcaseBusiness, Compass, Gem, DoorOpen, Minus, Moon, Save, Sun, SunMedium, UserRound, Users } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { cargar, guardar, type Espacio } from '../guardado/almacen';
import { edadDe, protagonista } from '../motor/consultas';
import { Azar } from '../motor/azar';
import type { Mundo, OpcionesVida } from '../motor/tipos';
import { tieneFama } from '../sistemas/popularidad';
import { lugarAlAzar } from '../sistemas/creacion';
import {
  abandonarEstudios, actuar, conocerGente, quedar, decidir, descansar, proyecto, entrevistarse, envejecer, esforzarse, gestionarTrabajo, matricular, motivoBloqueo, nuevaVida, reencontrarse, seguirCon,
} from '../sistemas';
import { Decision } from './Decision';
import { Dialogo } from './Dialogo';
import { Red } from './Red';
import { DialogoGuardar } from './DialogoGuardar';
import { CuadroNacimiento } from './Nacimiento';
import { CuadroMomento } from './Momento';
import { CuadroCasa } from './pantallas/DondeViviras';
import { eligiendoCasa } from '../sistemas/morada';
import { momentosDe, type Momento } from './momentos';
import { cambiosEntre, type Cambios } from './cambios';
import { Escena } from './Escena';
import { useFondo } from './fondo';
import { useAutoguardado } from './autoguardado';
import { suena } from './sonidos';
import { luz } from './luz';
import { almacen, pc } from './plataforma';
import { Actividades, type ParteActividades } from './pantallas/Actividades';
import { CrearVida } from './pantallas/CrearVida';
import { ElegirModo, type Modo } from './pantallas/ElegirModo';
import { EsteAnio } from './pantallas/EsteAnio';
import { Inicio, type Paso } from './pantallas/Inicio';
import { Noticias } from './pantallas/Noticias';
import { Patrimonio, type Parte as PartePatrimonio, type SitioDinero } from './pantallas/Patrimonio';
import { Perfil, type PartePerfil } from './pantallas/Perfil';
import { Redes } from './pantallas/Redes';
import { Relaciones } from './pantallas/Relaciones';
import { Resumen } from './pantallas/Resumen';
import { Final } from './pantallas/Final';
import { TusBienes } from './pantallas/TusBienes';
import { VidaProfesional } from './pantallas/VidaProfesional';

type Apartado = 'anio' | 'perfil' | 'redes' | 'relaciones' | 'actividades' | 'noticias' | 'profesional' | 'patrimonio' | 'cosas';
/** El menú: seis sitios, y dentro de cada uno, sus apartados. Al entrar se abre el primero. */
const MENU: { nombre: string; corto?: string; Icono: typeof Sun; dentro: [Apartado, string][] }[] = [
  { nombre: 'Este año', Icono: Sun, dentro: [['anio', 'Tu año'], ['noticias', 'Noticias']] },
  { nombre: 'Gente', Icono: Users, dentro: [['relaciones', 'Gente']] },
  { nombre: 'Actividades', Icono: Compass, dentro: [['actividades', 'Qué hacer'], ['redes', 'Redes sociales']] },
  { nombre: 'Trabajo y dinero', corto: 'Trabajo', Icono: BriefcaseBusiness, dentro: [['profesional', 'Trabajo y estudios'], ['patrimonio', 'Dinero']] },
  { nombre: 'Patrimonio', Icono: Gem, dentro: [['cosas', 'Patrimonio']] },
  { nombre: 'Tú', Icono: UserRound, dentro: [['perfil', 'Quién eres']] },
];
/** Lo que el jugador quería hacer cuando le avisamos de que hay cambios sin guardar. */
type Salida = 'menu' | 'nueva' | 'cerrar';

const semillaNueva = () => crypto.getRandomValues(new Int32Array(1))[0]!;

/** Cuántos años seguidos se puede volver atrás. */
const ANIOS_ATRAS = 5;

export function App() {
  const [mundo, setMundo] = useState<Mundo | null>(null);
  /** En qué punto de la creación se está. */
  const [creando, setCreando] = useState<false | 'modo' | Exclude<Modo, 'azar'>>(false);
  const [apartado, setApartado] = useState<Apartado>('anio');
  /** Cambia al entrar en un apartado, para que empiece por el principio. */
  const [visita, setVisita] = useState(0);
  const [elegida, setElegida] = useState<string | null>(null);
  const [parte, setParte] = useState<ParteActividades | null>(null);
  const [partePatrimonio, setPartePatrimonio] = useState<PartePatrimonio>('cuentas');
  /** Entrar en «Trabajo y estudios» directamente por una de sus partes. */
  const [parteTrabajo, setParteTrabajo] = useState<'empresas' | 'escena' | null>(null);
  const [partePerfil, setPartePerfil] = useState<PartePerfil>('diario');
  const [sinGuardar, setSinGuardar] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [salida, setSalida] = useState<Salida | null>(null);
  /** La ranura de esta vida: ahí se guarda sin volver a preguntar. */
  const [ranura, setRanura] = useState<Espacio | null>(null);
  /** Por dónde se abre el inicio. */
  const [paso, setPaso] = useState<Paso>('portada');
  /** Cómo ha acabado la última decisión, si se tomó fuera de «Este año». */
  const [desenlace, setDesenlace] = useState<{ texto: string; entradas: number; origen: string | undefined } | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [fondo, cambiarFondo] = useFondo(), otroFondo = fondo === 'oscuro' ? 'Fondo claro' : 'Fondo oscuro';
  const contenido = useRef<HTMLDivElement>(null);
  /** Cómo estaba todo justo antes de cumplir cada uno de los últimos años. */
  const [antes, setAntes] = useState<Mundo[]>([]);
  const [volviendo, setVolviendo] = useState(false);
  const [solo, setSolo] = useAutoguardado();
  /** Con el guardado automático, escribe en la ranura de esta vida sin preguntar nada. Dice si ha podido. */
  const guardarSolo = useCallback(async (m: Mundo): Promise<boolean> => {
    if (!solo || !ranura) return false;
    try { await guardar(almacen, ranura, m); setMundo((ahora) => { if (ahora === m) setSinGuardar(false); return ahora; }); return true; } catch { setAviso('No se ha podido guardar sola. Guárdala tú.'); return false; }
  }, [solo, ranura]);

  useEffect(() => { pc?.hayCambios(sinGuardar); }, [sinGuardar]);
  useEffect(() => pc?.alPedirCierre(() => alCerrarse.current()), []);
  useEffect(() => {
    if (pc || !sinGuardar) return;
    const avisar = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', avisar);
    return () => window.removeEventListener('beforeunload', avisar);
  }, [sinGuardar]);
  useEffect(() => {
    if (!aviso) return;
    const reloj = setTimeout(() => setAviso(null), 3500);
    return () => clearTimeout(reloj);
  }, [aviso]);
  useEffect(() => { contenido.current?.scrollTo(0, 0); window.scrollTo(0, 0); }, [apartado, elegida, mundo?.anio]);

  /** La vida acaba de terminar y todavía se está viendo cómo se va. */
  const [final, setFinal] = useState(false);
  /** Lo importante que acaba de pasar, en cola para enseñarlo de uno en uno. */
  const [momentos, setMomentos] = useState<{ momento: Momento; cambios: Cambios | null }[]>([]);
  /** Lo que ha sumado o restado lo último que has hecho. */
  const [cambios, setCambios] = useState<Cambios | null>(null);
  const mirando = mundo && apartado === 'relaciones' && elegida && mundo.datos.vinculos.con[elegida] ? elegida : mundo?.protagonistaId ?? '';
  const cambiar = useCallback((nuevo: Mundo) => {
    const acaba = !!mundo && mundo.protagonistaId === nuevo.protagonistaId && !protagonista(mundo).fallecimiento && !!protagonista(nuevo).fallecimiento;
    setFinal(acaba);
    const lista = momentosDe(mundo, nuevo), con = mirando !== nuevo.protagonistaId ? mirando : lista[0]?.gente.find((id) => id !== nuevo.protagonistaId && nuevo.datos.vinculos.con[id]) ?? mirando;
    // Los cuadros ponen su sonido. Sin cuadro, solo suena el dinero que se mueve.
    if (acaba) suena('triste');
    else if (mundo && !lista.length && mundo.anio === nuevo.anio && mundo.protagonistaId === nuevo.protagonistaId && Math.round(mundo.datos.dinero.efectivo) !== Math.round(nuevo.datos.dinero.efectivo)) suena('dinero');
    setCambios((c) => cambiosEntre(mundo, nuevo, mirando, (c?.vez ?? 0) + 1));
    // Lo que ha cambiado se enseña una sola vez, en el primer cuadro.
    setMomentos((cola) => [...cola, ...lista.map((momento, i) => ({ momento, cambios: i ? null : cambiosEntre(mundo, nuevo, con) }))]);
    setMundo(nuevo);
    setSinGuardar(true);
    if (nuevo.anio !== mundo?.anio) void guardarSolo(nuevo);
    // Si te mandan a la guerra, se abre donde se juega.
    if (nuevo.datos.ejercito.actual?.guerra && !mundo?.datos.ejercito.actual?.guerra) { setApartado('profesional'); setVisita((v) => v + 1); }
  }, [mundo, mirando, guardarSolo]);

  const empezar = (opciones: OpcionesVida) => {
    setAntes([]);
    cambiar(nuevaVida(semillaNueva(), new Date().getFullYear(), opciones));
    setCreando(false);
    ir('anio');
  };
  const ir = (destino: Apartado, personaId: string | null = null) => { setApartado(destino); setElegida(personaId); setDesenlace(null); setCambios(null); setPartePerfil('diario'); setParte(null); setPartePatrimonio('cuentas'); setParteTrabajo(null); setVisita((n) => n + 1); };
  const irAActividades = (p: ParteActividades | null) => { ir('actividades'); setParte(p); };
  const irADinero = (p: SitioDinero) => {
    if (p === 'casa' || p === 'inversiones') irAActividades(p);
    else if (p === 'empresas') { ir('profesional'); setParteTrabajo('empresas'); }
    else { ir('patrimonio'); setPartePatrimonio(p); }
  };
  const irA = (destino: Salida) => {
    setSalida(null);
    if (destino === 'cerrar') pc?.salir();
    else { setMomentos([]); setAntes([]); setMundo(null); setFinal(false); setSinGuardar(false); setCreando(false); setPaso(destino === 'nueva' ? 'nueva' : 'menu'); }
  };
  const pedir = async (destino: Salida) => { if (sinGuardar && !(mundo && (await guardarSolo(mundo)))) setSalida(destino); else irA(destino); };
  const alCerrarse = useRef(() => {});
  alCerrarse.current = () => { setGuardando(false); void pedir('cerrar'); };
  // En el móvil no hay aviso al salir: se guarda cuando la página deja de verse.
  useEffect(() => {
    const guardarAlIrse = () => { if (document.visibilityState === 'hidden' && mundo && sinGuardar) void guardarSolo(mundo); };
    document.addEventListener('visibilitychange', guardarAlIrse);
    return () => document.removeEventListener('visibilitychange', guardarAlIrse);
  }, [mundo, sinGuardar, guardarSolo]);

  const alGuardar = async (espacio: Espacio) => {
    await guardar(almacen, espacio, mundo!);
    setRanura(espacio);
    setSinGuardar(false);
    setGuardando(false);
    if (salida) irA(salida);
    else setAviso(`Partida guardada en la ranura ${espacio}`);
  };

  const sinNombre = mundo && !protagonista(mundo).fallecimiento ? mundo.datos.apellidos?.porNombrar.find((id) => mundo.personas[id]) : undefined;
  const dialogos = (
    <>
      {mundo && momentos[0] && !salida && !guardando && <CuadroMomento key={`${mundo.anio}-${momentos[0].momento.titulo}-${momentos.length}`} mundo={mundo} momento={momentos[0].momento} cambios={momentos[0].cambios} quedan={momentos.length - 1} alSeguir={() => setMomentos((cola) => cola.slice(1))} />}
      {mundo && eligiendoCasa(mundo) && !mundo.datos.sucesos.pendiente && !sinNombre && !momentos.length && !salida && !guardando && <CuadroCasa mundo={mundo} alCambiar={cambiar} />}
      {mundo && sinNombre && !momentos.length && !salida && !guardando && <CuadroNacimiento key={sinNombre} mundo={mundo} id={sinNombre} alCambiar={cambiar} />}
      {salida && !guardando && (
        <Dialogo titulo="Tienes cambios sin guardar" alCerrar={() => setSalida(null)}>
          <p>Si continúas sin guardar, perderás lo vivido desde el último guardado.</p>
          <div className="acciones">
            <button className="boton principal" onClick={() => setGuardando(true)}>Guardar partida</button>
            <button className="boton" onClick={() => irA(salida)}>Continuar sin guardar</button>
            <button className="boton suave" onClick={() => setSalida(null)}>Cancelar</button>
          </div>
        </Dialogo>
      )}
      {guardando && (
        <DialogoGuardar solo={solo} alSolo={setSolo} mundo={mundo!} ranura={ranura} alAvisar={setAviso} alGuardar={alGuardar} alCerrar={() => { setGuardando(false); setSalida(null); }} />
      )}
      <div className="aviso" role="status">{aviso && <span>{aviso}</span>}</div>
    </>
  );

  if (!mundo && creando) {
    return <>
      {creando === 'modo'
        ? <ElegirModo alVolver={() => { setCreando(false); setPaso('nueva'); }} alElegir={(m) => (m === 'azar' ? empezar(lugarAlAzar(new Azar({ azar: semillaNueva() }))) : setCreando(m))} />
        : <CrearVida anio={new Date().getFullYear()} medida={creando === 'medida'} alEmpezar={empezar} alVolver={() => setCreando('modo')} />}
      {dialogos}
    </>;
  }
  if (!mundo) {
    return (
      <>
        <Inicio
          paso={paso}
          alIr={setPaso}
          alEmpezar={(espacio) => { setRanura(espacio); setCreando('modo'); }}
          alCargar={async (espacio, copia) => {
            setMundo(await cargar(almacen, espacio, copia));
            setAntes([]);
            setSinGuardar(copia);
            setRanura(espacio);
            ir('anio');
          }}
          alImportar={(m) => { setRanura(null); setAntes([]); setMundo(m); setFinal(false); setSinGuardar(true); ir('anio'); setAviso('Copia abierta. Guárdala en una ranura para conservarla.'); }}
        />
        {dialogos}
      </>
    );
  }

  const viva = !protagonista(mundo).fallecimiento;
  const seguir = (id: string) => { setAntes([]); cambiar(seguirCon(mundo, id)); ir('anio'); };
  if (final && !viva) return <><Final mundo={mundo} alVer={() => { setFinal(false); ir('anio'); }} alSeguir={seguir} alEmpezar={() => pedir('nueva')} />{dialogos}</>;
  const bloqueo = motivoBloqueo(mundo);
  const avanzar = () => { cambiar(envejecer(mundo)); setAntes((x) => [...x, mundo].slice(-ANIOS_ATRAS)); ir('anio'); };
  const anterior = antes.at(-1);
  const retroceder = () => {
    // Con otro azar, para que lo que venga después no esté ya escrito.
    const vuelve = { ...anterior!, azar: semillaNueva() };
    setVolviendo(false); setMomentos([]); setAntes((x) => x.slice(0, -1)); setMundo(vuelve); setSinGuardar(true); ir('anio');
    void guardarSolo(vuelve);
  };

  const sitio = MENU.find((m) => m.dentro.some(([id]) => id === apartado))!;

  return (
    <div className={`juego ${apartado === 'anio' || mirando !== mundo.protagonistaId ? '' : 'recogido'}`} style={luz(edadDe(mundo, protagonista(mundo)))} data-famosa={(viva && tieneFama(mundo)) || undefined}>
      <Escena mundo={mundo} id={mirando} cambios={momentos.length ? null : cambios} />
      <div className="barra">
      <nav className="menu" aria-label="Principal">
        {MENU.map((m) => { const nombre = m.dentro[0]![0] === 'anio' && !viva ? 'Tu vida' : m.nombre; return (
          <button key={m.nombre} className="enlace" aria-current={sitio === m ? (apartado === m.dentro[0]![0] ? 'page' : 'true') : undefined} onClick={() => ir(m.dentro[0]![0])} aria-label={nombre}>
            <m.Icono aria-hidden size={20} /><span>{nombre}</span><span className="corto">{m.corto ?? nombre}</span>
          </button>
        ); })}
      </nav>
      <div className="utiles">
        <button className="enlace al-inicio" title="Volver al inicio para cambiar de partida" aria-label="Volver al inicio" onClick={() => pedir('menu')}><ArrowLeft aria-hidden size={20} /><span>Volver</span></button>
        <button className="enlace" title="Guardar" aria-label="Guardar" onClick={() => setGuardando(true)}>
          <Save aria-hidden size={20} /><span>Guardar</span>
          {sinGuardar && <i className="punto" title="Hay cambios sin guardar" />}
        </button>
        <button className="enlace cambia-fondo" title={otroFondo} aria-label={otroFondo} onClick={cambiarFondo}>{fondo === 'oscuro' ? <SunMedium aria-hidden size={20} /> : <Moon aria-hidden size={20} />}</button>
        {pc && (
          <button className="enlace solo-pc" title="Salir" aria-label="Salir" onClick={() => pedir('cerrar')}><DoorOpen aria-hidden size={20} /><span>Salir</span></button>
        )}
      </div>
      </div>

      <main className="contenido" ref={contenido}>
        {sitio.dentro.length > 1 && (
          <nav className="dentro" aria-label={`Dentro de «${sitio.nombre}»`}>
            {sitio.dentro.map(([id, nombre]) => <button key={id} aria-current={apartado === id ? 'page' : undefined} onClick={() => ir(id)}>{id === 'anio' && !viva ? 'Su resumen' : nombre}</button>)}
          </nav>
        )}
        <Decision mundo={mundo} espera={momentos.length > 0 || !!sinNombre || !!salida || guardando} paso={desenlace?.entradas === mundo.datos.diario.length && desenlace.origen === mundo.datos.sucesos.pendiente?.origen ? desenlace.texto : null} alDecidir={(id) => {
          const nuevo = decidir(mundo, id), { diario } = nuevo.datos;
          setDesenlace(diario.length > mundo.datos.diario.length ? { texto: diario.slice(mundo.datos.diario.length).map((e) => e.texto).join(' '), entradas: diario.length, origen: mundo.datos.sucesos.pendiente!.origen } : null);
          cambiar(nuevo);
        }} />
        {desenlace?.entradas === mundo.datos.diario.length && apartado !== 'anio' && apartado !== 'actividades' && apartado !== 'redes' && !(apartado === 'relaciones' && elegida) && <section className="lo-ultimo suelto" aria-live="polite"><p>{desenlace.texto}</p></section>}
        <Red lugar={`${apartado}|${elegida}|${mundo.anio}`} alVolver={apartado === 'anio' ? undefined : () => ir('anio')}>
        {apartado === 'perfil' ? <Perfil mundo={mundo} inicio={partePerfil} alCambiar={cambiar} alSeguir={seguir} />
          : apartado === 'relaciones' ? (
            <Relaciones mundo={mundo} elegida={elegida} alElegir={(id) => { setElegida(id); setCambios(null); }} alCambiar={cambiar}
              alActuar={(id, accion) => cambiar(actuar(mundo, id, accion))} alConocer={() => cambiar(conocerGente(mundo))} alQuedar={(grupo) => cambiar(quedar(mundo, grupo))}
              alReencontrar={(id) => { const nuevo = reencontrarse(mundo, id); cambiar(nuevo); if (nuevo.datos.vinculos.con[id]) setElegida(id); }} alSeguir={seguir} />
          )
          : apartado === 'actividades' ? (
            <Actividades key={visita} mundo={mundo} inicio={parte} alIr={ir} alMudarse={() => { ir('perfil'); setPartePerfil('lugar'); }} alSubastas={() => irADinero('subastas')} alDescansar={(id) => cambiar(descansar(mundo, id))} alEscena={() => { ir('profesional'); setParteTrabajo('escena'); }}
              alAbrirPersona={(id) => ir('relaciones', id)} alCambiar={cambiar} />
          )
          : apartado === 'redes' ? <Redes key={mundo.protagonistaId} mundo={mundo} alCambiar={cambiar} alAbrirPersona={(id) => ir('relaciones', id)} />
          : apartado === 'noticias' ? <Noticias mundo={mundo} />
          : apartado === 'profesional' ? (
            <VidaProfesional key={visita} mundo={mundo} inicio={parteTrabajo} alDeporte={() => irAActividades('deporte')} alMatricular={(id, privado) => cambiar(matricular(mundo, id, privado))} alAbandonar={() => cambiar(abandonarEstudios(mundo))}
              alEsforzarse={(en, esfuerzo) => cambiar(esforzarse(mundo, en, esfuerzo))} alEntrevistarse={(id, respuestas) => cambiar(entrevistarse(mundo, id, respuestas))}
              alProyecto={() => cambiar(proyecto(mundo))} alGestionar={(tipo) => cambiar(gestionarTrabajo(mundo, tipo))} alAbrirPersona={(id) => ir('relaciones', id)} alCambiar={cambiar} />
          )
          : apartado === 'patrimonio' ? (
            <Patrimonio key={visita} mundo={mundo} inicio={partePatrimonio} alCambiar={cambiar} alIr={irADinero} />
          )
          : apartado === 'cosas' ? <TusBienes mundo={mundo} alCambiar={cambiar} alDinero={irADinero} alComprar={() => irAActividades('compras')} />
          : viva ? <EsteAnio mundo={mundo} alAbrirPersona={(id) => ir('relaciones', id)} alIr={ir} alActividades={irAActividades} />
          : <Resumen mundo={mundo} alEmpezar={() => pedir('nueva')} alSeguir={seguir} />}
        </Red>
      </main>

      {viva && (
        <div className="envejecer">
          {bloqueo && <p id="motivo">{bloqueo}</p>}
          <div className="botones">
          {anterior && <button className="atras" onClick={() => setVolviendo(true)} aria-label="Volver al año anterior" title="Volver al año anterior"><Minus aria-hidden size={22} strokeWidth={2.75} /></button>}
          <button data-suena="anio" onClick={avanzar} disabled={!!bloqueo} aria-describedby={bloqueo ? 'motivo' : undefined}>Envejecer un año</button>
          </div>
        </div>
      )}
      {volviendo && anterior && (
        <Dialogo titulo={`¿Volver a ${anterior.anio}?`} alCerrar={() => setVolviendo(false)}>
          <p>Tendrás otra vez {edadDe(anterior, protagonista(anterior))} años, justo antes de cumplir el siguiente. Se borra lo que ha pasado en {mundo.anio}, y al envejecer de nuevo pueden ocurrir cosas distintas.</p>
          <div className="acciones">
            <button className="boton principal" onClick={retroceder}>Volver a {anterior.anio}</button>
            <button className="boton suave" onClick={() => setVolviendo(false)}>Cancelar</button>
          </div>
        </Dialogo>
      )}
      {dialogos}
    </div>
  );
}
