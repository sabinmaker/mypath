import { ArrowLeft, Lock } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { ORDEN_VOCACIONES, VOCACIONES, type Vocacion } from '../../../datos/escena';
import { deportePorId, DEPORTES } from '../../../datos/deportes/deportes';
import type { NombreLugar } from '../../../dibujos/lugares.mjs';
import { edadDe, protagonista } from '../../../motor/consultas';
import type { Mundo } from '../../../motor/tipos';
import { dedicarse, dejarDeDedicarse } from '../../../sistemas';
import { esProfesional } from '../../../sistemas/atleta';
import { ingresosSueltos } from '../../../sistemas/escena';
import { mejorInstrumento } from '../../../sistemas/instrumentos';
import { agenciaPorId } from '../../../datos/escena';
import { nivelAficion } from '../../../sistemas/ocio';
import { nombreEscalon } from '../../../sistemas/pintor';
import { tuMusica } from '../../../sistemas/musico';
import { tusArtes } from '../../../sistemas/obras';
import { enMoneda } from '../../../sistemas/textos';
import { motivoNoDedicar, nivelArte, nombreVocacion, seDedica } from '../../../sistemas/vocacion';
import type { Arte } from '../../../datos/obras';
import { Estampa } from '../../Estampa';
import { DE_AFICION, DE_ARTE, type NombreEstampa } from '../../estampas/tablas';
import { Lugar } from '../../escenas/Lugar';
import { figura as figuraDe } from '../../escenas/Escenario';
import { Medidor, palabra } from '../../Medidor';
import { Dejar } from '../Dejar';
import { Audiciones, Crear, TuObra } from '../Obra';
import { Artista } from './Artista';
import { Modelo } from './Modelo';
import { Musico } from './Musico';

export type PropsEscena = { mundo: Mundo; alCambiar: (m: Mundo) => void };
export const enPalabras = (n: number) => palabra(n, ['Maestría', 'Gran nivel', 'Con soltura', 'Principiante']);

/** La foto de arriba de cada carrera, con el título escrito encima. */
export function Portada({ mundo, lugar, con = [], titulo, detalle }: { mundo: Mundo; lugar: NombreLugar; con?: string[]; titulo: string; detalle: string }) {
  return <section className="portada-oficio"><Lugar lugar={lugar} gente={[...con.slice(0, 2), mundo.protagonistaId].map((id) => figuraDe(mundo, id))} /><div className="rotulo"><h2>{titulo}</h2><p>{detalle}</p></div></section>;
}

const DIBUJO = (a: Vocacion): NombreEstampa => (a === 'modelo' ? 'camara' : a === 'musico' ? 'guitarra' : DE_ARTE[a]!);
/** Cómo te va en lo tuyo, en una línea. */
function situacion(mundo: Mundo, a: Vocacion): string {
  const { escena } = mundo.datos, p = tuMusica(mundo);
  if (a === 'artista') return nombreEscalon(mundo, escena.pintor.escalon);
  if (a === 'musico') return p ? `${p.forma === 'banda' ? 'En ' : 'En solitario, como '}${p.nombre}` : 'Sin banda ni proyecto';
  if (a === 'modelo') return escena.modelo.agencia ? `Con ${agenciaPorId(escena.modelo.agencia).nombre}` : 'Sin agencia';
  return `Desde ${escena.dedicado[a] ?? mundo.anio}`;
}

/** Una carrera: con qué nivel cuentas, el mínimo que hace falta y el paso siguiente. */
function Carrera({ dibujo, nombre, de, nivel, pide, estado, cerrada, children }: { dibujo: NombreEstampa; nombre: string; de: string; nivel?: number; pide?: number; estado: string; cerrada?: boolean; children: ReactNode }) {
  return (
    <li className={cerrada ? 'cerrado' : undefined}>
      <Estampa de={dibujo} />
      <div>
        <strong>{nombre}</strong>
        {nivel === undefined ? <small>{de}</small> : <Medidor nombre={de} valor={nivel} texto="" {...(pide && { tope: pide })} />}
        <small className="estado">{estado}</small>
        {children}
      </div>
    </li>
  );
}
const Falta = ({ children }: { children: ReactNode }) => <p className="falta-nivel"><Lock aria-hidden size={17} />{children}</p>;

/** Los deportes que mejor se te dan de los que juegas por gusto, o el tuyo si ya compites. */
function deportesTuyos(mundo: Mundo) {
  const { deporte } = mundo.datos.atleta;
  return DEPORTES.filter((d) => d.id !== 'mma').map((d) => ({ d, a: d.aficiones[0]!, nivel: Math.round(d.id === deporte ? mundo.datos.atleta.nivel : nivelAficion(mundo, d.aficiones[0]!)) }))
    .filter((x) => x.nivel >= 1 || x.d.id === deporte).sort((x, y) => Number(y.d.id === deporte) - Number(x.d.id === deporte) || y.nivel - x.nivel).slice(0, 2);
}
const PRUEBA = 25;

export function DeporteYEspectaculo({ mundo, alCambiar, alDeporte }: PropsEscena & { alDeporte: () => void }) {
  const [abierta, setAbierta] = useState<Vocacion | null>(() => { const tuyas = ORDEN_VOCACIONES.filter((a) => seDedica(mundo, a)); return tuyas.length === 1 ? tuyas[0]! : null; });
  const yo = protagonista(mundo), edad = edadDe(mundo, yo), suyas = tusArtes(mundo), esTuya = (a: Vocacion) => seDedica(mundo, a) || suyas.includes(a as Arte);
  if (yo.fallecimiento) return <p className="tranquilo">Esta vida ha terminado.</p>;
  // Lo que se deja o se pierde se cierra solo. A la música y a la moda se entra antes de vivir de ellas.
  if (abierta && (esTuya(abierta) || abierta === 'musico' || abierta === 'modelo')) return (
    <div className="oficio-escena">
      <button className="boton suave volver" onClick={() => setAbierta(null)}><ArrowLeft aria-hidden size={19} />Deporte y espectáculo</button>
      {abierta === 'artista' ? <Artista mundo={mundo} alCambiar={alCambiar} /> : abierta === 'musico' ? <Musico mundo={mundo} alCambiar={alCambiar} /> : abierta === 'modelo' ? <Modelo mundo={mundo} alCambiar={alCambiar} /> : <Escenica mundo={mundo} alCambiar={alCambiar} arte={abierta} />}
      {seDedica(mundo, abierta) && <Dejar texto="Dejar de dedicarme a esto" titulo="¿Dejarlo?" detalle={abierta === 'musico' && tuMusica(mundo) ? 'Tu proyecto se acaba. Lo que sabes no se olvida y podrás volver cuando quieras.' : 'Lo que sabes no se olvida y podrás volver cuando quieras.'} alDejar={() => { alCambiar(dejarDeDedicarse(mundo, abierta)); setAbierta(null); }} />}
    </div>
  );
  const deportes = deportesTuyos(mundo), compite = mundo.datos.atleta;
  return (
    <section>
      <h2>Deporte y espectáculo</h2>
      <p className="nota">Tu nivel es el de Aficiones. La raya marca lo mínimo para empezar.</p>
      <ul className="listado carreras-escena">
        {ORDEN_VOCACIONES.filter((a) => a !== 'cineasta' || esTuya(a) || (mundo.datos.trabajo.experiencia.cineasta ?? 0) >= 1).map((a) => {
          const f = VOCACIONES[a], no = motivoNoDedicar(mundo, a), tuya = esTuya(a), nivel = a === 'modelo' ? undefined : Math.round(nivelArte(mundo, a)), mejor = a === 'musico' ? mejorInstrumento(mundo) : null, nombre = nombreVocacion(mundo, a);
          return (
            <Carrera key={a} dibujo={DIBUJO(a)} nombre={nombre} de={a === 'modelo' ? 'Cuentan tu apariencia y tu forma física' : a === 'musico' ? (!mejor ? 'Un instrumento o la voz' : Math.round(mejor.nivel) >= nivel! ? mejor.nombre : 'Música') : f.de} {...(nivel !== undefined && { nivel, pide: f.pide })} cerrada={!tuya && edad < f.edad}
              estado={tuya ? situacion(mundo, a) : edad < f.edad ? `Podrás a los ${f.edad} años` : a === 'modelo' ? 'Se empieza por una agencia' : !no ? 'Ya puedes empezar' : no !== 'Te falta nivel' ? no : a === 'musico' ? `Practica más ${mejor ? mejor.nombre.toLowerCase() : 'en Aficiones'}. Mientras, puedes probar en una banda pequeña` : `Practica más en Aficiones: ${f.de.toLowerCase()}`}>
              {tuya ? <button className="boton principal" onClick={() => setAbierta(a)} aria-label={`Abrir tu carrera: ${nombre}`}>Abrir</button>
                : edad < f.edad ? null
                : a === 'modelo' ? <button className="boton principal" onClick={() => setAbierta(a)}>Ir a una agencia</button>
                : a === 'musico' && mejor ? <button className="boton principal" onClick={() => setAbierta(a)}>Buscar banda o empezar</button>
                : no === 'Te falta nivel' ? <Falta>Te falta nivel</Falta>
                : <button className="boton principal" disabled={!!no} onClick={() => { alCambiar(dedicarse(mundo, a)); setAbierta(a); }} aria-label={`Dedicarme a esto: ${nombre}`}>Dedicarme a esto</button>}
            </Carrera>
          );
        })}
        {deportes.map(({ d, a, nivel }) => {
          const mio = compite.deporte === d.id && (!!compite.equipo || !!compite.individual);
          return (
            <Carrera key={d.id} dibujo={DE_AFICION[a]!} nombre={`Deportista: ${deportePorId(d.id).nombre.toLowerCase()}`} de={d.nombre} nivel={nivel} pide={PRUEBA} estado={mio ? (esProfesional(mundo) ? 'Vives de ello' : 'Ya compites') : nivel >= PRUEBA ? 'Con este nivel te cogería un club aficionado' : 'Practica más o entrena en serio'}>
              {mio ? <button className="boton principal" onClick={alDeporte} aria-label={`Abrir tu carrera: ${d.nombre}`}>Abrir</button> : nivel >= PRUEBA ? <button className="boton principal" onClick={alDeporte} aria-label={`Hacer la prueba: ${d.nombre}`}>Hacer la prueba</button> : <Falta>Te falta nivel</Falta>}
            </Carrera>
          );
        })}
      </ul>
      {!deportes.length && <p className="tranquilo antes">Cuando practiques un deporte, aquí verás si te cogería un club.</p>}
    </section>
  );
}

const DONDE: Partial<Record<Arte, NombreLugar>> = { actor: 'plato', escritor: 'despacho', comico: 'escenario', bailarin: 'escenario', cineasta: 'plato' };
/** Actuar, escribir, hacer reír, bailar o dirigir: lo que se crea cada año y lo que dice la crítica. */
function Escenica({ mundo, alCambiar, arte }: PropsEscena & { arte: Arte }) {
  const nivel = Math.round(nivelArte(mundo, arte)), desde = mundo.datos.escena.dedicado[arte], entra = ingresosSueltos(mundo, arte);
  return (
    <>
      <Portada mundo={mundo} lugar={DONDE[arte] ?? 'escenario'} titulo={nombreVocacion(mundo, arte)} detalle={`${desde ? `Desde ${desde}. ` : ''}${enPalabras(nivel)}`} />
      <section className="habilidades sola"><Medidor nombre={VOCACIONES[arte].de} valor={nivel} texto={enPalabras(nivel)} /></section>
      {entra > 0 && <p className="tranquilo">Además de lo que estrenes, cada año entran unos {enMoneda(mundo, entra)} en encargos pequeños.</p>}
      {arte === 'actor' ? <Audiciones mundo={mundo} alCambiar={alCambiar} /> : <Crear mundo={mundo} arte={arte} alCambiar={alCambiar} />}
      <TuObra mundo={mundo} arte={arte} />
    </>
  );
}
