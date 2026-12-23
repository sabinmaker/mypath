/** Una elección entre varias, siempre visible. */
export function Opciones<T extends string>({ nombre, valor, opciones, alElegir }: {
  nombre: string; valor: T; opciones: [id: T, texto: string][]; alElegir: (id: T) => void;
}) {
  return (
    <div className="partes" role="group" aria-label={nombre}>
      {opciones.map(([id, texto]) => <button type="button" key={id} aria-pressed={valor === id} onClick={() => alElegir(id)}>{texto}</button>)}
    </div>
  );
}
