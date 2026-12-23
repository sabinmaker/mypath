import { useEffect, useMemo, useRef, useState } from 'react';
import { edadDe, nombreCompleto, protagonista } from '../../motor/consultas';
import type { Mundo } from '../../motor/tipos';
import { sucesores } from '../../sistemas/linaje';
import { porCausa } from '../../sistemas/textos';
import { tituloDeVida, TITULOS_VIDA } from '../../sistemas/titulosVida';
import { luz } from '../luz';
import { Foto } from '../Retrato';
import { apuntarTitulo, titulosConseguidos } from '../titulosGuardados';

interface Parada { edad: number; texto: string }
const PARADAS = 6, RITMO = 1500;

/** Unos pocos momentos repartidos por toda la vida, de los que caben en una frase. */
function paradasDe(mundo: Mundo): Parada[] {
  const yo = protagonista(mundo), fin = yo.fallecimiento!.edad;
  const hitos = mundo.datos.diario.filter((e) => e.importante && e.edad > 0 && e.edad < fin && e.texto.length <= 130 && !/^Empiezas /.test(e.texto)), lista: Parada[] = [{ edad: 0, texto: `Nace ${yo.nombre}.` }];
  for (let i = 0; i < PARADAS; i++) {
    const de = (fin * i) / PARADAS, a = (fin * (i + 1)) / PARADAS, suyos = hitos.filter((e) => e.edad >= de && e.edad < a), e = suyos[Math.floor(suyos.length / 2)];
    if (e && e.edad > lista.at(-1)!.edad) lista.push({ edad: e.edad, texto: e.texto });
  }
  return lista;
}

/** La última pantalla de una vida: pasa entera por delante y se hace de noche. */
export function Final({ mundo, alVer, alSeguir, alEmpezar }: { mundo: Mundo; alVer: () => void; alSeguir: (id: string) => void; alEmpezar: () => void }) {
  const yo = protagonista(mundo), fin = yo.fallecimiento!, paradas = useMemo(() => paradasDe(mundo), [mundo]), titulo = useMemo(() => tituloDeVida(mundo), [mundo]), hijos = sucesores(mundo);
  const [paso, setPaso] = useState(() => (matchMedia('(prefers-reduced-motion: reduce)').matches ? paradas.length : 0)), [nuevo, setNuevo] = useState(false);
  const acabado = paso >= paradas.length, edad = acabado ? fin.edad : paradas[paso]!.edad, cabecera = useRef<HTMLHeadingElement>(null);
  useEffect(() => { setNuevo((antes) => apuntarTitulo(mundo) || antes); }, [mundo]);
  useEffect(() => {
    if (acabado) return;
    const reloj = setTimeout(() => setPaso((n) => n + 1), RITMO + paradas[paso]!.texto.length * 12);
    return () => clearTimeout(reloj);
  }, [paso, acabado, paradas]);
  useEffect(() => { if (acabado) cabecera.current?.focus({ preventScroll: true }); }, [acabado]);
  const edades = [...new Set([...paradas.map((x) => x.edad), fin.edad])], aspecto = mundo.datos.aspecto[yo.id]!;
  return (
    <main className={`final ${acabado ? 'de-noche' : ''}`} style={luz(acabado ? 95 : edad)}>
      <div className="plato" aria-hidden>
        <span className="numero" key={edad} data-cifras={String(edad).length}>{edad}</span>
        {edades.map((e) => <div key={e} className="momento" data-va={e === edad || undefined}><Foto aspecto={aspecto} sexo={yo.sexo} edad={e} tamano="grande" elegido /></div>)}
      </div>
      {!acabado ? (
        <div className="pie">
          <p className="pasa" key={paso}>{paradas[paso]!.texto}</p>
          <button className="boton" onClick={() => setPaso(paradas.length)}>Saltar</button>
        </div>
      ) : (
        <div className="pie">
          <p>Aquí termina la vida de {nombreCompleto(yo)}. {yo.nacimiento.anio}{'\u00a0–\u00a0'}{fin.anio}, {porCausa(fin.causa)}.</p>
          <h1 ref={cabecera} tabIndex={-1}>{titulo.nombre}</h1>
          <p className="frase">{titulo.frase}</p>
          <p className="cuenta">{nuevo ? 'Título nuevo. ' : ''}Llevas {Object.keys(titulosConseguidos()).length || 1} de {TITULOS_VIDA.length} títulos.</p>
          <div className="opciones">
            <button className="boton principal" onClick={alVer}>Ver el resumen de su vida</button>
            {hijos.slice(0, 3).map((h) => <button key={h.id} className="boton" onClick={() => alSeguir(h.id)}>Seguir con {h.nombre}, {edadDe(mundo, h)}</button>)}
            <button className="boton" onClick={alEmpezar}>Empezar otra vida</button>
          </div>
          {hijos.length > 3 && <p className="cuenta">En el resumen puedes elegir a cualquiera de sus {hijos.length} hijos.</p>}
        </div>
      )}
    </main>
  );
}
