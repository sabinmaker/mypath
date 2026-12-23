export const palabra = (valor: number, escala: [string, string, string, string]) =>
  escala[valor >= 75 ? 0 : valor >= 50 ? 1 : valor >= 25 ? 2 : 3];
/** En el estrés, más es peor. */
export const palabraEstres = (valor: number) => palabra(valor, ['Al límite', 'Alto', 'Llevadero', 'Bajo']);

/** `tope` marca hasta dónde puede llegar. */
export function Medidor({ nombre, valor, texto, tope }: { nombre: string; valor: number; texto: string; tope?: number }) {
  return (
    <div className="medidor">
      <span>{nombre}</span><b>{texto}</b><output>{valor}</output>
      <div role="meter" aria-label={nombre} aria-valuemin={0} aria-valuemax={100} aria-valuenow={valor} aria-valuetext={`${valor} de 100${texto && `, ${texto}`}${tope ? `, puede llegar a ${tope}` : ''}`}>
        <i style={{ transform: `scaleX(${valor / 100})` }} />{tope !== undefined && <u style={{ left: `${tope}%` }} />}
      </div>
    </div>
  );
}
