import { useState } from 'react';
import { accionEstudioPorId } from '../../datos/formacion';
import type { Mundo } from '../../motor/tipos';
import { cambiarCentro, cursoDeIdioma, estudiarMas, hacerCurso, repetirAcceso } from '../../sistemas';
import { motivoNoAcceso, opcionesCentro } from '../../sistemas/estudios';
import { accionesEstudio, costeIdioma, cursosCortos, motivoNoIdioma } from '../../sistemas/formacion';
import { escuelaDe, paisDe } from '../../sistemas/lugar';
import { causasNota } from '../../sistemas/rendimiento';
import { dominio } from '../../sistemas/residencia';
import { enMoneda } from '../../sistemas/textos';
import { edadDe, protagonista } from '../../motor/consultas';
import { mayuscula } from '../textos';
import { Estampa } from '../Estampa';
import { DE_ACCION_ESTUDIO, DE_CURSO } from '../estampas/tablas';

type Props = { mundo: Mundo; alCambiar: (mundo: Mundo) => void };
/** A un menor los cursos se los paga su familia. */
const precio = (mundo: Mundo, n: number, base = n) => (n ? enMoneda(mundo, n) : base ? 'Lo paga tu familia' : 'Gratis');
export const nombreCentro = (mundo: Mundo, tipo: 'publico' | 'concertado' | 'privado') => ({ publico: 'público', concertado: paisDe(mundo).id === 'es' ? 'concertado' : 'subvencionado', privado: 'privado' })[tipo];

/** De qué depende tu nota, para saber qué cambiar. */
export function PorQueEsaNota({ mundo }: { mundo: Mundo }) {
  const causas = causasNota(mundo).causas.filter(([, n]) => Math.abs(n) >= 0.08).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])).slice(0, 8);
  if (!causas.length) return null;
  return (
    <details className="motivos">
      <summary>De qué depende tu nota</summary>
      <ul>{causas.map(([texto, n]) => <li key={texto}><span>{texto}</span><b>{n > 0 ? '+' : '−'}{Math.abs(n).toFixed(1).replace('.', ',')}</b></li>)}</ul>
    </details>
  );
}

export function EsteCurso({ mundo, alCambiar }: Props) {
  const c = mundo.datos.estudios.curso, [cambiando, setCambiando] = useState(false);
  if (!c || c.etapa === 'infantil') return null;
  const centros = opcionesCentro(mundo).filter((o) => !o.motivo || !/no se cambia|decide tu familia/.test(o.motivo));
  return (
    <section>
      <h2>Qué puedes hacer este curso</h2>
      <div className="elecciones">
        {accionesEstudio(mundo).map((a) => (
          <button key={a.id} disabled={!!a.motivo} onClick={() => alCambiar(estudiarMas(mundo, a.id))}>
            <Estampa de={DE_ACCION_ESTUDIO[a.id]!} /><strong>{a.nombre}</strong><small>{a.motivo ?? `${a.detalle}. Energía: ${a.energia}`}</small><b>{precio(mundo, a.coste, accionEstudioPorId(a.id).coste)}</b>
          </button>
        ))}
      </div>
      {centros.length > 0 && (cambiando ? (
        <div className="elecciones">
          {centros.map((o) => <button key={o.tipo} disabled={!!o.motivo} onClick={() => { setCambiando(false); alCambiar(cambiarCentro(mundo, o.tipo)); }}><Estampa de={'mochila'} /><strong>Otro centro {nombreCentro(mundo, o.tipo)}</strong><small>{o.motivo ?? 'Clase nueva y unos meses para adaptarte'}</small></button>)}
        </div>
      ) : <button className="boton suave" onClick={() => setCambiando(true)}>Cambiar de centro</button>)}
    </section>
  );
}

/** Cursos cortos e idiomas, a cualquier edad. */
export function CursosLibres({ mundo, alCambiar }: Props) {
  const [todos, setTodos] = useState(false), cursos = cursosCortos(mundo), hechos = cursos.filter((c) => mundo.datos.formacion.certificados[c.id]);
  const pendientes = cursos.filter((c) => !mundo.datos.formacion.certificados[c.id]).sort((a, b) => Number(!!a.motivo) - Number(!!b.motivo));
  const idiomas = [...new Set([paisDe(mundo).idioma, ...Object.keys(mundo.datos.residencia.idiomas), 'inglés'])].filter((i) => dominio(mundo, i) < 98);
  const acceso = mundo.datos.estudios.logros.some((l) => l.id === 'bach') ? motivoNoAcceso(mundo) : undefined;
  const edad = edadDe(mundo, protagonista(mundo));
  return (
    <div>
      <p className="tranquilo">Se hacen a cualquier edad, sin dejar lo que tengas entre manos.</p>
      <div className="elecciones">
        {idiomas.slice(0, 3).map((i) => { const motivo = motivoNoIdioma(mundo, i); return <button key={i} disabled={!!motivo} onClick={() => alCambiar(cursoDeIdioma(mundo, i))}><Estampa de={'bocadillos'} /><strong>Curso de {i}</strong><small>{motivo ?? `Ahora lo hablas al ${Math.round(dominio(mundo, i))} %`}</small><b>{precio(mundo, costeIdioma(mundo), 1)}</b></button>; })}
        {acceso !== undefined && edad >= 17 && <button disabled={!!acceso} onClick={() => alCambiar(repetirAcceso(mundo))}><Estampa de={'examen'} /><strong>{mayuscula(escuelaDe(mundo).acceso)}</strong><small>{acceso ?? 'Presentarte otra vez. Se queda la mejor nota'}</small></button>}
        {pendientes.slice(0, todos ? undefined : 4).map((c) => <button key={c.id} disabled={!!c.motivo} onClick={() => alCambiar(hacerCurso(mundo, c.id))}><Estampa de={DE_CURSO[c.id]!} /><strong>{c.nombre}</strong><small>{c.motivo ?? `Energía: ${c.energia}`}</small><b>{precio(mundo, c.coste, 1)}</b></button>)}
      </div>
      {pendientes.length > 4 && <button className="boton suave" onClick={() => setTodos(!todos)}>{todos ? 'Ver menos' : `Ver los ${pendientes.length} cursos`}</button>}
      {hechos.length > 0 && <div className="ajuste"><h3>Tus certificados</h3><ul className="huellas">{hechos.map((c) => <li key={c.id}>{c.nombre}, {mundo.datos.formacion.certificados[c.id]}</li>)}</ul></div>}
    </div>
  );
}
