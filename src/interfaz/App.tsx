import { ArrowLeft, AtSign, BookOpen, BriefcaseBusiness, Compass, DoorOpen, Newspaper, Save, Sun, Users, Wallet } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { cargar, guardar, type Espacio } from '../guardado/almacen';
import { edadDe, protagonista } from '../motor/consultas';
import { Azar } from '../motor/azar';
import type { Mundo, OpcionesVida } from '../motor/tipos';
import { lugarAlAzar } from '../sistemas/creacion';
import {
  abandonarEstudios, actuar, conocerGente, quedar, cuidarse, decidir, dejarAdiccion, descansar, proyecto, entrevistarse, envejecer, esforzarse, gestionarTrabajo, irAlMedico, matricular, motivoBloqueo, nuevaVida, practicar, reencontrarse, seguirCon, tratarse,
} from '../sistemas';
import { Decision } from './Decision';
import { Dialogo } from './Dialogo';
import { Red } from './Red';
import { DialogoGuardar } from './DialogoGuardar';
import { Escena } from './Escena';
import { luz } from './luz';
import { almacen, pc } from './plataforma';
import { Actividades, type ParteActividades } from './pantallas/Actividades';
import { CrearVida } from './pantallas/CrearVida';
import { ElegirModo, type Modo } from './pantallas/ElegirModo';
import { EsteAnio } from './pantallas/EsteAnio';
import { Inicio } from './pantallas/Inicio';
import { Noticias } from './pantallas/Noticias';
import { Patrimonio, type Parte as PartePatrimonio } from './pantallas/Patrimonio';
import { Perfil, type PartePerfil } from './pantallas/Perfil';
import { Redes } from './pantallas/Redes';
import { Relaciones } from './pantallas/Relaciones';
import { Resumen } from './pantallas/Resumen';
import { Final } from './pantallas/Final';
import { VidaProfesional } from './pantallas/VidaProfesional';

type Apartado = 'anio' | 'perfil' | 'relaciones' | 'actividades' | 'redes' | 'noticias' | 'profesional' | 'patrimonio';
/** Lo que el jugador quería hacer cuando le avisamos de que hay cambios sin guardar. */
type Salida = 'menu' | 'nueva' | 'cerrar';

const semillaNueva = () => crypto.getRandomValues(new Int32Array(1))[0]!;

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
  const [partePerfil, setPartePerfil] = useState<PartePerfil>('diario');
  const [sinGuardar, setSinGuardar] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [salida, setSalida] = useState<Salida | null>(null);
  /** Cómo ha acabado la última decisión, si se tomó fuera de «Este año». */
  const [desenlace, setDesenlace] = useState<{ texto: string; entradas: number } | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const contenido = useRef<HTMLDivElement>(null);

  useEffect(() => { pc?.hayCambios(sinGuardar); }, [sinGuardar]);
  useEffect(() => pc?.alPedirCierre(() => { setGuardando(false); setSalida('cerrar'); }), []);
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
  const cambiar = useCallback((nuevo: Mundo) => {
    setFinal(!!mundo && mundo.protagonistaId === nuevo.protagonistaId && !protagonista(mundo).fallecimiento && !!protagonista(nuevo).fallecimiento);
    setMundo(nuevo);
    setSinGuardar(true);
  }, [mundo]);

  const empezar = (opciones: OpcionesVida) => {
    cambiar(nuevaVida(semillaNueva(), new Date().getFullYear(), opciones));
    setCreando(false);
    ir('anio');
  };
  const ir = (destino: Apartado, personaId: string | null = null) => { setApartado(destino); setElegida(personaId); setDesenlace(null); setPartePerfil('diario'); setParte(null); setPartePatrimonio('cuentas'); setVisita((n) => n + 1); };
  const irAActividades = (p: ParteActividades | null) => { ir('actividades'); setParte(p); };
  const irACasa = () => { ir('patrimonio'); setPartePatrimonio('casa'); };
  const irA = (destino: Salida) => {
    setSalida(null);
    if (destino === 'cerrar') pc?.salir();
    else { setMundo(null); setFinal(false); setSinGuardar(false); setCreando(destino === 'nueva' && 'modo'); }
  };
  const pedir = (destino: Salida) => (sinGuardar ? setSalida(destino) : irA(destino));

  const alGuardar = async (espacio: Espacio) => {
    await guardar(almacen, espacio, mundo!);
    setSinGuardar(false);
    setGuardando(false);
    if (salida) irA(salida);
    else setAviso(`Partida guardada en el espacio ${espacio}`);
  };

  const dialogos = (
    <>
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
        <DialogoGuardar mundo={mundo!} alAvisar={setAviso} alGuardar={alGuardar} alCerrar={() => { setGuardando(false); setSalida(null); }} />
      )}
      <div className="aviso" role="status">{aviso && <span>{aviso}</span>}</div>
    </>
  );

  if (!mundo && creando) {
    return <>
      {creando === 'modo'
        ? <ElegirModo alVolver={() => setCreando(false)} alElegir={(m) => (m === 'azar' ? empezar(lugarAlAzar(new Azar({ azar: semillaNueva() }))) : setCreando(m))} />
        : <CrearVida anio={new Date().getFullYear()} medida={creando === 'medida'} alEmpezar={empezar} alVolver={() => setCreando('modo')} />}
      {dialogos}
    </>;
  }
  if (!mundo) {
    return (
      <>
        <Inicio
          alEmpezar={() => setCreando('modo')}
          alCargar={async (espacio, copia) => {
            setMundo(await cargar(almacen, espacio, copia));
            setSinGuardar(copia);
            ir('anio');
          }}
          alImportar={(m) => { setMundo(m); setFinal(false); setSinGuardar(true); ir('anio'); setAviso('Copia abierta. Guárdala en un espacio para conservarla.'); }}
        />
        {dialogos}
      </>
    );
  }

  const viva = !protagonista(mundo).fallecimiento;
  const seguir = (id: string) => { cambiar(seguirCon(mundo, id)); ir('anio'); };
  if (final && !viva) return <><Final mundo={mundo} alVer={() => { setFinal(false); ir('anio'); }} alSeguir={seguir} alEmpezar={() => pedir('nueva')} />{dialogos}</>;
  const bloqueo = motivoBloqueo(mundo);
  const avanzar = () => { cambiar(envejecer(mundo)); ir('anio'); };

  const seccion = (id: Apartado, nombre: string, Icono: typeof Sun, corto = nombre) => (
    <button className="enlace" aria-current={apartado === id ? 'page' : undefined} onClick={() => ir(id)} aria-label={nombre}>
      <Icono aria-hidden size={20} /><span>{nombre}</span><span className="corto">{corto}</span>
    </button>
  );

  const mirando = apartado === 'relaciones' && elegida && mundo.datos.vinculos.con[elegida] ? elegida : mundo.protagonistaId;

  return (
    <div className={`juego ${apartado === 'anio' || mirando !== mundo.protagonistaId ? '' : 'recogido'}`} style={luz(edadDe(mundo, protagonista(mundo)))}>
      <Escena mundo={mundo} id={mirando} />
      <div className="barra">
      <nav className="menu" aria-label="Principal">
        {seccion('anio', viva ? 'Este año' : 'Tu vida', Sun)}
        {seccion('perfil', 'Perfil', BookOpen)}
        {seccion('relaciones', 'Relaciones', Users, 'Gente')}
        {seccion('actividades', 'Actividades', Compass, 'Ocio')}
        {seccion('redes', 'Redes sociales', AtSign, 'Redes')}
        {seccion('noticias', 'Noticias', Newspaper)}
        {seccion('profesional', 'Vida profesional', BriefcaseBusiness, 'Trabajo')}
        {seccion('patrimonio', 'Patrimonio', Wallet, 'Dinero')}
      </nav>
      <div className="utiles">
        <button className="enlace al-inicio" title="Volver al inicio para cambiar de partida" aria-label="Volver al inicio" onClick={() => pedir('menu')}><ArrowLeft aria-hidden size={20} /><span>Volver</span></button>
        <button className="enlace" title="Guardar" aria-label="Guardar" onClick={() => setGuardando(true)}>
          <Save aria-hidden size={20} /><span>Guardar</span>
          {sinGuardar && <i className="punto" title="Hay cambios sin guardar" />}
        </button>
                {pc && (
          <button className="enlace solo-pc" title="Salir" aria-label="Salir" onClick={() => pedir('cerrar')}><DoorOpen aria-hidden size={20} /><span>Salir</span></button>
        )}
      </div>
      </div>

      <main className="contenido" ref={contenido}>
        <Decision mundo={mundo} alDecidir={(id) => {
          const nuevo = decidir(mundo, id), { diario } = nuevo.datos;
          setDesenlace(diario.length > mundo.datos.diario.length ? { texto: diario.at(-1)!.texto, entradas: diario.length } : null);
          cambiar(nuevo);
        }} />
        {desenlace?.entradas === mundo.datos.diario.length && apartado !== 'anio' && apartado !== 'actividades' && apartado !== 'redes' && !(apartado === 'relaciones' && elegida) && <section className="lo-ultimo suelto" aria-live="polite"><p>{desenlace.texto}</p></section>}
        <Red lugar={`${apartado}|${elegida}|${mundo.anio}`} alVolver={apartado === 'anio' ? undefined : () => ir('anio')}>
        {apartado === 'perfil' ? <Perfil mundo={mundo} inicio={partePerfil} alCambiar={cambiar} />
          : apartado === 'relaciones' ? (
            <Relaciones mundo={mundo} elegida={elegida} alElegir={setElegida} alCambiar={cambiar}
              alActuar={(id, accion) => cambiar(actuar(mundo, id, accion))} alConocer={() => cambiar(conocerGente(mundo))} alQuedar={(grupo) => cambiar(quedar(mundo, grupo))}
              alReencontrar={(id) => { const nuevo = reencontrarse(mundo, id); cambiar(nuevo); if (nuevo.datos.vinculos.con[id]) setElegida(id); }} />
          )
          : apartado === 'actividades' ? (
            <Actividades key={visita} mundo={mundo} inicio={parte} alIr={(d) => (d === 'casa' ? irACasa() : ir('profesional'))} alDescansar={(id) => cambiar(descansar(mundo, id))} alPracticar={(id) => cambiar(practicar(mundo, id))}
              alCuidarse={(h, g) => cambiar(cuidarse(mundo, h, g))} alDejar={(a, m) => cambiar(dejarAdiccion(mundo, a, m))} alRevisar={(p) => cambiar(irAlMedico(mundo, p))}
              alTratar={(id, via) => cambiar(tratarse(mundo, id, via))} alAbrirPersona={(id) => ir('relaciones', id)} alCambiar={cambiar} />
          )
          : apartado === 'redes' ? <Redes key={mundo.protagonistaId} mundo={mundo} alCambiar={cambiar} alAbrirPersona={(id) => ir('relaciones', id)} />
          : apartado === 'noticias' ? <Noticias mundo={mundo} />
          : apartado === 'profesional' ? (
            <VidaProfesional mundo={mundo} alMatricular={(id, privado) => cambiar(matricular(mundo, id, privado))} alAbandonar={() => cambiar(abandonarEstudios(mundo))}
              alEsforzarse={(en, esfuerzo) => cambiar(esforzarse(mundo, en, esfuerzo))} alEntrevistarse={(id, estilo, respuestas) => cambiar(entrevistarse(mundo, id, estilo, respuestas))}
              alProyecto={() => cambiar(proyecto(mundo))} alGestionar={(tipo) => cambiar(gestionarTrabajo(mundo, tipo))} alAbrirPersona={(id) => ir('relaciones', id)} alCambiar={cambiar} />
          )
          : apartado === 'patrimonio' ? (
            <Patrimonio key={visita} mundo={mundo} inicio={partePatrimonio} alAbrirPersona={(id) => ir('relaciones', id)} alMascotas={() => irAActividades('mascotas')} alCambiar={cambiar} alMudarse={() => { ir('perfil'); setPartePerfil('lugar'); }} />
          )
          : viva ? <EsteAnio mundo={mundo} alAbrirPersona={(id) => ir('relaciones', id)} alIr={ir} alActividades={irAActividades} />
          : <Resumen mundo={mundo} alEmpezar={() => pedir('nueva')} alSeguir={seguir} />}
        </Red>
      </main>

      {viva && (
        <div className="envejecer">
          {bloqueo && <p id="motivo">{bloqueo}</p>}
          <button onClick={avanzar} disabled={!!bloqueo} aria-describedby={bloqueo ? 'motivo' : undefined}>Envejecer un año</button>
        </div>
      )}
      {dialogos}
    </div>
  );
}
