import { useEffect, useState, type ReactNode } from 'react';
import { PEINADOS_DE } from '../datos/aspecto';
import { PEINADOS, type Peinado } from '../datos/peinados';
import type { Sexo } from '../motor/tipos';
import type { Aspecto } from '../sistemas/aspecto';
import { Foto } from './Retrato';

/** Controles que comparten crear una vida y cambiar de imagen. */
export function Campo({ titulo, children }: { titulo: string; children: ReactNode }) {
  return <label className="campo"><span>{titulo}</span>{children}</label>;
}

/** Opciones excluyentes. Con `alAzar`, la primera deja la decisión al azar. */
export function Eleccion<V extends string | number>({ titulo, lista, valor, alElegir, alAzar = false }: {
  titulo: string; lista: { valor: V; nombre: string; color?: string }[]; valor: V | undefined; alElegir: (v: V | undefined) => void; alAzar?: boolean;
}) {
  const colores = lista[0]?.color !== undefined;
  return (
    <fieldset className="opciones-campo">
      <legend>{titulo}{colores && <b>{lista.find((x) => x.valor === valor)?.nombre}</b>}</legend>
      <div>
        {alAzar && <button type="button" aria-pressed={valor === undefined} onClick={() => alElegir(undefined)}>Al azar</button>}
        {lista.map((x) => (
          <button type="button" key={x.valor} aria-pressed={valor === x.valor} onClick={() => alElegir(x.valor)}
            className={x.color ? 'color' : undefined} style={x.color ? { background: x.color } : undefined} aria-label={x.color ? x.nombre : undefined} title={x.color ? x.nombre : undefined}>
            {!x.color && x.nombre}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export function Tirador({ titulo, valor, min = -100, max = 100, paso = 5, texto, detalle, alMover }: { titulo: string; valor: number; paso?: number; /** El valor, en palabras. */ texto?: string; detalle?: string; min?: number; max?: number; alMover: (n: number) => void }) {
  return <label className="tirador"><span>{titulo}{texto && <b>{texto}</b>}</span>{detalle && <small>{detalle}</small>}<input type="range" min={min} max={max} step={paso} value={valor} aria-valuetext={texto} onChange={(e) => alMover(Number(e.target.value))} /></label>;
}

/** Todos los peinados, puestos en la cara de quien los elige. */
export function Peinados({ aspecto, sexo, edad = 26, valor, alElegir }: { aspecto: Aspecto; sexo: Sexo; edad?: number; valor: Peinado; alElegir: (p: Peinado) => void }) {
  const [todos, setTodos] = useState(false);
  // Las miniaturas esperan a que se deje de retocar la cara.
  const clave = JSON.stringify(aspecto);
  const [reposada, setReposada] = useState(aspecto);
  useEffect(() => { const t = setTimeout(() => setReposada(aspecto), 700); return () => clearTimeout(t); }, [clave]);
  return (
    <fieldset className="opciones-campo">
      <legend>Peinado<b>{PEINADOS[valor].nombre}</b></legend>
      <div className="peinados">
        {(Object.keys(todos ? PEINADOS : PEINADOS_DE[sexo]) as Peinado[]).map((id) => (
          <button type="button" key={id} aria-pressed={valor === id} aria-label={PEINADOS[id].nombre} onClick={() => alElegir(id)}>
            <Foto aspecto={{ ...reposada, barba: 'afeitado', gafas: 0, looks: [{ desde: 0, peinado: id }] }} sexo={sexo} edad={edad} tamano="pequena" elegido /><span>{PEINADOS[id].nombre}</span>
          </button>
        ))}
      </div>
      <button type="button" className="boton suave" onClick={() => setTodos(!todos)}>{todos ? 'Ver menos peinados' : 'Ver todos los peinados'}</button>
    </fieldset>
  );
}
