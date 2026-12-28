import { memo, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { borrar, ESPACIOS, type Espacio, type EstadoEspacio } from '../../guardado/almacen';
import { deTexto, ErrorPartida, type ResumenPartida } from '../../guardado/formato';
import { Azar } from '../../motor/azar';
import type { Mundo } from '../../motor/tipos';
import { sortearAspecto } from '../../sistemas/aspecto';
import { lugarAlAzar } from '../../sistemas/creacion';
import { sortearCultura } from '../../sistemas/nombres';
import { TITULOS_VIDA } from '../../sistemas/titulosVida';
import { Dialogo } from '../Dialogo';
import { useFondo } from '../fondo';
import { DatosPartida, useEspacios } from '../espacios';
import { almacen, pc } from '../plataforma';
import { Foto, Retrato } from '../Retrato';
import { titulosConseguidos } from '../titulosGuardados';

/** Los pasos del inicio: la portada, el menú y las ranuras para seguir o para empezar. */
export type Paso = 'portada' | 'menu' | 'continuar' | 'nueva';

/** Las ventanas de la portada: la edad de quien vive en cada una; un cero es una luz apagada. */
const VENTANAS = {
  ancho: [7, 34, 0, 19, 45, 6, 28, 62, 12, 0, 24, 39, 0, 9, 31, 76, 17, 48, 5, 0, 66, 22, 36, 0, 58, 41, 0, 26, 11, 52, 73, 20, 0, 8, 37, 61, 16, 0, 27, 69],
  estrecho: [12, 0, 62, 34, 28, 7, 0, 70, 9, 78, 24, 0, 41, 18, 31, 66],
};
const LUCES = ['#ffd98a', '#ffc46b', '#ffe6ae', '#f7b267', '#bfe3f2'];
const estrecha = matchMedia('(max-width: 720px)');

function alguien(azar: Azar, edad: number) {
  const sexo = azar.ocurre(0.5) ? 'mujer' as const : 'hombre' as const, lugar = lugarAlAzar(azar);
  return { edad, sexo, aspecto: sortearAspecto(azar, sexo, [], {}, { ...lugar, cultura: sortearCultura(azar, lugar.paisId, lugar.ciudadId) }) };
}

/** Un edificio de noche con una persona distinta en cada ventana. Cada vez que se abre el juego viven otras. */
const Fachada = memo(function Fachada() {
  const [cual, setCual] = useState<keyof typeof VENTANAS>(estrecha.matches ? 'estrecho' : 'ancho');
  useEffect(() => {
    const mirar = () => setCual(estrecha.matches ? 'estrecho' : 'ancho');
    estrecha.addEventListener('change', mirar);
    return () => estrecha.removeEventListener('change', mirar);
  }, []);
  const vecinos = useMemo(() => { const azar = new Azar({ azar: (Math.random() * 2 ** 31) | 0 }); return VENTANAS[cual].map((edad) => (edad ? alguien(azar, edad) : null)); }, [cual]);
  return (
    <div className="fachada" aria-hidden>
      {/* 7 no divide a ninguna de las dos cantidades: las luces se encienden salteadas. */}
      {vecinos.map((v, i) => <i key={`${cual}${i}`}>{v && <b style={{ background: LUCES[(i * 3 + (i >> 2)) % 5], animationDelay: `${((i * 7) % vecinos.length) * 22}ms` }}><Foto {...v} /></b>}</i>)}
    </div>
  );
});

/** Borrar no se puede deshacer: se pregunta siempre, enseñando qué partida es. */
function Eliminar({ espacio, resumen, alBorrar, alCerrar }: { espacio: Espacio; resumen: ResumenPartida | null; alBorrar: () => void; alCerrar: () => void }) {
  const [estado, setEstado] = useState<'quieto' | 'borrando' | 'fallo'>('quieto');
  const hacerlo = () => { setEstado('borrando'); borrar(almacen, espacio).then(alBorrar, () => setEstado('fallo')); };
  return (
    <Dialogo titulo={resumen ? `¿Eliminar la partida de ${resumen.nombre}?` : `¿Vaciar la ranura ${espacio}?`} alCerrar={alCerrar}>
      <p>La ranura {espacio} quedará vacía. Esta vida no se podrá recuperar.</p>
      {estado === 'fallo' && <p className="error" role="alert">No se ha podido eliminar. Vuelve a intentarlo.</p>}
      <div className="acciones">
        <button className="boton principal" disabled={estado === 'borrando'} onClick={hacerlo}>Eliminar</button>
        <button className="boton suave" disabled={estado === 'borrando'} onClick={alCerrar}>Cancelar</button>
      </div>
    </Dialogo>
  );
}

/** La colección de títulos de vida. Los que faltan dan una pista. */
function Titulos() {
  const [ya] = useState(titulosConseguidos), cuantos = Object.keys(ya).length;
  if (!cuantos) return null;
  return (
    <details className="titulos">
      <summary>Títulos de tus vidas: {cuantos} de {TITULOS_VIDA.length}</summary>
      <ul>{TITULOS_VIDA.toSorted((a, b) => Number(!!ya[b.id]) - Number(!!ya[a.id])).map((t) => { const x = ya[t.id]; return <li key={t.id} className={x ? '' : 'falta-titulo'}><strong>{x ? x.nombre : 'Por descubrir'}</strong><small>{x ? `${x.quien}, ${x.anio}` : t.pista}</small></li>; })}</ul>
    </details>
  );
}

/** Una de las tres ranuras. Lo que hace al pulsarla depende de si se viene a seguir o a empezar. */
function Ranura({ espacio, estado, vacia, alPulsar, alRecuperar, alQuitar }: { espacio: Espacio; estado: EstadoEspacio; vacia: ReactNode; alPulsar: () => void; alRecuperar: () => void; alQuitar: () => void }) {
  if (estado.tipo === 'vacio') return vacia;
  return (
    <div className="ranura">
      {estado.tipo === 'partida' ? (
        <button className="espacio con-cara" onClick={alPulsar}>
          <Retrato mundo={estado.mundo} id={estado.mundo.protagonistaId} />
          <span><em>Ranura {espacio}</em><DatosPartida resumen={estado.resumen} /></span>
        </button>
      ) : (
        <div className="espacio danado">
          <em>Ranura {espacio}</em><span>{estado.mensaje}</span>
          {estado.copia && <button className="boton" onClick={alRecuperar}>Recuperar la anterior ({estado.copia.nombre}, {estado.copia.anio})</button>}
        </div>
      )}
      <button className="boton suave" aria-label={estado.tipo === 'partida' ? `Eliminar la partida de la ranura ${espacio}` : `Vaciar la ranura ${espacio}`} onClick={alQuitar}>Eliminar</button>
    </div>
  );
}

export function Inicio({ paso, alIr, alEmpezar, alCargar, alImportar }: { paso: Paso; alIr: (p: Paso) => void; alImportar: (m: Mundo) => void; alEmpezar: (e: Espacio) => void; alCargar: (e: Espacio, copia: boolean) => Promise<void> }) {
  const [vuelta, setVuelta] = useState(0), espacios = useEspacios(vuelta), [quitar, setQuitar] = useState<Espacio | null>(null), [ocupada, setOcupada] = useState<Espacio | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [fondo, cambiarFondo] = useFondo();
  const ir = (p: Paso) => { setError(null); alIr(p); };
  const abrir = (e: Espacio, copia = false) =>
    alCargar(e, copia).catch((x: unknown) => setError(x instanceof Error ? x.message : 'No se ha podido cargar la partida.'));

  const elegir = useRef<HTMLInputElement>(null);
  const importar = async (archivo: File | undefined) => {
    if (!archivo) return;
    setError(null);
    try { alImportar(deTexto(await archivo.text()).mundo); } catch (x) {
      setError(x instanceof ErrorPartida && x.motivo === 'futura' ? 'Esta copia se hizo con una versión más nueva del juego. Actualízalo y vuelve a probar.' : 'Este archivo no es una copia de MyPath o está dañado.');
    }
  };
  const hayPartidas = !!espacios && ESPACIOS.some((e) => espacios[e].tipo !== 'vacio');
  const salir = pc && <button className="boton suave" onClick={() => pc!.salir()}>Salir</button>;
  const sobre = ocupada && espacios?.[ocupada].tipo === 'partida' ? espacios[ocupada] : null;

  return (
    <main className={`inicio en-${paso}`}>
      <Fachada />
      {/* La clave hace que cada paso entre de nuevo y se quede con el foco. */}
      <section key={paso}>
        <header>
          <h1>MyPath</h1>
          {paso === 'portada' && <p>Naces, decides, envejeces. Cada vida es distinta.</p>}
        </header>
        {paso === 'portada' && <div className="pasos"><button autoFocus className="boton grande" onClick={() => ir('menu')}>Iniciar</button>{salir}</div>}
        {paso === 'menu' && (
          <div className="pasos">
            {hayPartidas && <button autoFocus className="boton grande" onClick={() => ir('continuar')}>Continuar partida</button>}
            <button autoFocus={!hayPartidas} className={`boton grande ${hayPartidas ? 'segundo' : ''}`} onClick={() => ir('nueva')}>Nueva partida</button>
            <button className="boton suave" onClick={() => elegir.current!.click()}>Abrir una copia desde un archivo</button>
            <input ref={elegir} type="file" accept=".json,application/json,text/plain" hidden aria-label="Archivo de la copia" onChange={(e) => { void importar(e.target.files?.[0]); e.target.value = ''; }} />
            <button className="boton suave" onClick={cambiarFondo}>{fondo === 'oscuro' ? 'Jugar con fondo claro' : 'Jugar con fondo oscuro'}</button>
            {salir}
          </div>
        )}
        {(paso === 'continuar' || paso === 'nueva') && (
          <div className="guardadas">
            <div className="cabecera">
              <h2>{paso === 'continuar' ? '¿Qué partida continúas?' : '¿En qué ranura empiezas?'}</h2>
              <button className="boton suave" onClick={() => ir('menu')}>Volver</button>
            </div>
            <div className="espacios">
              {espacios && ESPACIOS.map((e) => (
                <Ranura key={e} espacio={e} estado={espacios[e]} alRecuperar={() => abrir(e, true)} alQuitar={() => setQuitar(e)}
                  alPulsar={() => (paso === 'continuar' ? abrir(e) : setOcupada(e))}
                  vacia={paso === 'nueva'
                    ? <button className="espacio vacio" onClick={() => alEmpezar(e)}><em>Ranura {e}</em><strong>Empezar aquí</strong></button>
                    : <div className="espacio vacio"><em>Ranura {e}</em><span>Vacía</span></div>} />
              ))}
            </div>
          </div>
        )}
        {error && <p className="error" role="alert">{error}</p>}
        {paso === 'menu' && <Titulos />}
      </section>
      {ocupada && sobre && (
        <Dialogo titulo={`La ranura ${ocupada} está ocupada`} alCerrar={() => setOcupada(null)}>
          <p>Tiene la partida de {sobre.resumen.nombre}. Seguirá ahí hasta que se guarde la vida nueva, que ocupará su sitio.</p>
          <div className="acciones">
            <button className="boton principal" onClick={() => alEmpezar(ocupada)}>Empezar en esta ranura</button>
            <button className="boton suave" onClick={() => setOcupada(null)}>Cancelar</button>
          </div>
        </Dialogo>
      )}
      {quitar && <Eliminar espacio={quitar} resumen={espacios?.[quitar].tipo === 'partida' ? espacios[quitar].resumen : null} alCerrar={() => setQuitar(null)} alBorrar={() => { setQuitar(null); setError(null); setVuelta((n) => n + 1); }} />}
    </main>
  );
}
