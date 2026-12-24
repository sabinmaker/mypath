import { useEffect, useRef, useState } from 'react';
import { deTexto, ErrorPartida, type ResumenPartida } from '../../guardado/formato';
import type { Mundo } from '../../motor/tipos';
import { TITULOS_VIDA } from '../../sistemas/titulosVida';
import { titulosConseguidos } from '../titulosGuardados';
import { borrar, ESPACIOS, type Espacio } from '../../guardado/almacen';
import { Dialogo } from '../Dialogo';
import { DatosPartida, useEspacios } from '../espacios';
import { ARBOLES, enSuelo, pintarArbol, pintarFondo } from '../paisaje';
import { almacen, pc } from '../plataforma';

/** En pantallas estrechas caben cuatro árboles. */
const TODOS = ARBOLES.map((_, i) => i), POCOS = [0, 2, 4, 5];
const salir = (t: number) => 1 - (1 - t) ** 4;

/** Pinta el paisaje a la medida de la pantalla. Al abrir el juego, los árboles brotan uno tras otro. */
function Paisaje() {
  const lienzo = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const caja = lienzo.current!, quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let cuadro = 0, nacidos = quieto;
    const pintar = () => {
      cancelAnimationFrame(cuadro);
      const px = Math.min(2, devicePixelRatio), w = caja.clientWidth, h = caja.clientHeight;
      if (!w || !h) return;
      const lamina = (f: (c: CanvasRenderingContext2D) => void) => { const l = document.createElement('canvas'); l.width = Math.round(w * px); l.height = Math.round(h * px); const c = l.getContext('2d')!; c.scale(px, px); f(c); return l; };
      const cuales = w < 720 ? POCOS : TODOS, sitio = (i: number) => (i + 0.52) / cuales.length, alto = Math.min(h, (w / cuales.length) * 2.35);
      const fondo = lamina((c) => pintarFondo(c, w, h)), arboles = cuales.map((n, i) => lamina((c) => pintarArbol(c, n, sitio(i) * w, enSuelo(sitio(i)) * h, alto, sitio(i))));
      caja.width = fondo.width; caja.height = fondo.height;
      const c = caja.getContext('2d')!, empieza = performance.now();
      const paso = (ahora: number) => {
        const t = nacidos ? 9 : (ahora - empieza) / 1000;
        c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(fondo, 0, 0);
        arboles.forEach((a, i) => { const k = salir(Math.max(0, Math.min(1, (t - i * 0.13) / 1))), y = (enSuelo(sitio(i)) * h + 4) * px, x = sitio(i) * w * px; if (k > 0) { c.setTransform(k, 0, 0, k, x * (1 - k), y * (1 - k)); c.drawImage(a, 0, 0); } });
        c.setTransform(px, 0, 0, px, 0, 0);
        c.font = "750 15px 'Mona Sans Variable', sans-serif"; c.textAlign = 'center'; c.fillStyle = 'rgba(255,255,255,.92)';
        cuales.forEach((n, i) => c.fillText(String(ARBOLES[n]!.edad), sitio(i) * w, enSuelo(sitio(i)) * h + 34));
        if (t < 2) cuadro = requestAnimationFrame(paso); else nacidos = true;
      };
      paso(empieza);
    };
    const mira = new ResizeObserver(pintar);
    mira.observe(caja);
    return () => { mira.disconnect(); cancelAnimationFrame(cuadro); };
  }, []);
  return <canvas ref={lienzo} aria-hidden />;
}

/** Borrar no se puede deshacer: se pregunta siempre, enseñando qué partida es. */
function Eliminar({ espacio, resumen, alBorrar, alCerrar }: { espacio: Espacio; resumen: ResumenPartida | null; alBorrar: () => void; alCerrar: () => void }) {
  const [estado, setEstado] = useState<'quieto' | 'borrando' | 'fallo'>('quieto');
  const hacerlo = () => { setEstado('borrando'); borrar(almacen, espacio).then(alBorrar, () => setEstado('fallo')); };
  return (
    <Dialogo titulo={resumen ? `¿Eliminar la partida de ${resumen.nombre}?` : `¿Vaciar el espacio ${espacio}?`} alCerrar={alCerrar}>
      <p>El espacio {espacio} quedará vacío. Esta vida no se podrá recuperar.</p>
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

export function Inicio({ alEmpezar, alCargar, alImportar }: { alImportar: (m: Mundo) => void; alEmpezar: () => void; alCargar: (e: Espacio, copia: boolean) => Promise<void> }) {
  const [vuelta, setVuelta] = useState(0), espacios = useEspacios(vuelta), [quitar, setQuitar] = useState<Espacio | null>(null);
  const [error, setError] = useState<string | null>(null);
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

  return (
    <main className="inicio">
      <header className="paisaje">
        <Paisaje />
        <h1>MyPath</h1>
        <p>Naces, decides, envejeces. Cada vida es distinta.</p>
      </header>
      <section>
        <div className="empezar">
          <button className="boton principal grande" onClick={alEmpezar}>Nueva vida</button>
          {pc && <button className="boton suave" onClick={() => pc!.salir()}>Salir</button>}
        </div>
        <div className="guardadas">
          <h2>Cargar partida</h2>
          <div className="espacios">
            {espacios && ESPACIOS.map((e) => {
              const estado = espacios[e];
              if (estado.tipo === 'partida') {
                return (
                  <div key={e} className="ranura">
                    <button className="espacio" onClick={() => abrir(e)}>
                      <em>Espacio {e}</em><DatosPartida resumen={estado.resumen} />
                    </button>
                    <button className="boton suave" aria-label={`Eliminar la partida del espacio ${e}`} onClick={() => setQuitar(e)}>Eliminar</button>
                  </div>
                );
              }
              if (estado.tipo === 'error') {
                return (
                  <div key={e} className="espacio danado">
                    <em>Espacio {e}</em><span>{estado.mensaje}</span>
                    {estado.copia && (
                      <button className="boton" onClick={() => abrir(e, true)}>
                        Recuperar la anterior ({estado.copia.nombre}, {estado.copia.anio})
                      </button>
                    )}
                    <button className="boton suave" aria-label={`Vaciar el espacio ${e}`} onClick={() => setQuitar(e)}>Eliminar</button>
                  </div>
                );
              }
              return <div key={e} className="espacio vacio"><em>Espacio {e}</em><span>Vacío</span></div>;
            })}
          </div>
          <div className="opciones">
            <button className="boton suave" onClick={() => elegir.current!.click()}>Abrir una copia desde un archivo</button>
            <input ref={elegir} type="file" accept=".json,application/json,text/plain" hidden aria-label="Archivo de la copia" onChange={(e) => { void importar(e.target.files?.[0]); e.target.value = ''; }} />
          </div>
          {error && <p className="error" role="alert">{error}</p>}
        </div>
        <Titulos />
        {quitar && <Eliminar espacio={quitar} resumen={espacios?.[quitar].tipo === 'partida' ? espacios[quitar].resumen : null} alCerrar={() => setQuitar(null)} alBorrar={() => { setQuitar(null); setError(null); setVuelta((n) => n + 1); }} />}
      </section>
    </main>
  );
}
