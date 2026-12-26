export const palabra = (valor: number, escala: [string, string, string, string]) =>
  escala[valor >= 75 ? 0 : valor >= 50 ? 1 : valor >= 25 ? 2 : 3];
/** En el estrés, más es peor. */
export const palabraEstres = (valor: number) => palabra(valor, ['Al límite', 'Alto', 'Llevadero', 'Bajo']);

/** El color de una barra: verde arriba, luego amarillo, naranja y rojo abajo. Con `alReves`, lo malo es que esté alta. */
export const colorNivel = (valor: number, alReves = false) => palabra(alReves ? 100 - valor : valor, ['verde', 'amarillo', 'naranja', 'rojo']);

/** La fama, en dorado y con su estrella. Solo la tiene quien es conocido. */
export function MedidorFama({ valor, texto, suma = 0 }: { valor: number; texto: string; suma?: number }) {
  return <div className="fama"><Medidor nombre="Fama" valor={valor} texto={texto} suma={suma} /></div>;
}

/** `tope` marca hasta dónde puede llegar; `suma`, lo que acaba de subir o bajar. */
export function Medidor({ nombre, valor, texto, tope, suma = 0, alReves = false, cifra }: { nombre: string; valor: number; texto: string; tope?: number; suma?: number; alReves?: boolean; /** Lo que se lee en lugar de la palabra y el número. Vacía, solo queda la barra. */ cifra?: string }) {
  return (
    <div className="medidor">
      <span>{nombre}</span><b>{cifra === undefined && texto}</b><output>{cifra ?? valor}</output>
      <div role="meter" aria-label={nombre} aria-valuemin={0} aria-valuemax={100} aria-valuenow={valor} aria-valuetext={`${cifra === '' ? texto : `${cifra ?? `${valor} de 100`}${texto && `, ${texto}`}`}${tope ? `, puede llegar a ${tope}` : ''}`}>
        <i data-nivel={colorNivel(valor, alReves)} style={{ transform: `scaleX(${valor / 100})` }} />{suma !== 0 && <s className={suma > 0 ? 'sube' : 'baja'} style={{ left: `${Math.min(valor, valor - suma)}%`, width: `${Math.abs(suma)}%` }} />}{tope !== undefined && <u style={{ left: `${tope}%` }} />}
      </div>
    </div>
  );
}
