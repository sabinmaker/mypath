import { edadDe, protagonista } from '../../motor/consultas';
import type { Mundo } from '../../motor/tipos';
import { sucesores } from '../../sistemas/linaje';
import { ocupacionDe } from '../../sistemas/ocupaciones';
import { enMoneda, porCausa } from '../../sistemas/textos';
import { luz } from '../luz';
import { Album, Retrato } from '../Retrato';
import { enAnios } from '../textos';

export function Resumen({ mundo, alEmpezar, alSeguir }: { mundo: Mundo; alEmpezar: () => void; alSeguir: (id: string) => void }) {
  const hijos = sucesores(mundo);
  const yo = protagonista(mundo);
  const fin = yo.fallecimiento!;
  const { decisiones } = mundo.datos.sucesos;
  const momentos = mundo.datos.diario.filter((e) => e.importante);
  return (
    <div className="resumen">
      <section>
        <h2 className="fechas">{yo.nacimiento.anio} – {fin.anio}</h2>
        <p className="epitafio">
          {yo.nombre} vivió {fin.edad} {fin.edad === 1 ? 'año' : 'años'} y murió {porCausa(fin.causa)}.
          {decisiones > 0 && ` Por el camino tomó ${decisiones} ${decisiones === 1 ? 'decisión' : 'decisiones'}.`}
        </p>
        {!hijos.length && <button className="boton principal grande" onClick={alEmpezar}>Empezar otra vida</button>}
      </section>
      {hijos.length > 0 && (
        <section className="sucesores">
          <h2>La historia puede seguir</h2>
          <p className="nota">Si sigues con {hijos.length === 1 ? (hijos[0]!.sexo === 'hombre' ? 'su hijo' : 'su hija') : 'uno de sus hijos'}, el mundo continúa tal como está: la misma familia, la misma gente y lo que {yo.nombre} dejó.</p>
          <ul className="listado">
            {hijos.map((h) => (
              <li key={h.id}>
                <div className="sucesor"><Retrato mundo={mundo} id={h.id} tamano="pequena" /><span><strong>{h.nombre}</strong><small>{[enAnios(edadDe(mundo, h)), ocupacionDe(mundo, h.id)].filter(Boolean).join('. ')}</small></span></div>
                <button className="boton principal" onClick={() => alSeguir(h.id)}>Seguir con {h.nombre}</button>
              </li>
            ))}
          </ul>
          <button className="boton" onClick={alEmpezar}>Empezar otra vida</button>
        </section>
      )}
      {!!mundo.datos.herencias.dejado?.length && (
        <section>
          <h2>Lo que dejó</h2>
          <ul className="listado legado">{mundo.datos.herencias.dejado.map((x) => <li key={`${x.id}${x.nombre}`}><strong>{x.nombre}</strong><span className="cifra"><b>{enMoneda(mundo, x.importe)}</b></span></li>)}</ul>
        </section>
      )}
      <section>
        <h2>Una vida entera</h2>
        <Album mundo={mundo} id={yo.id} />
      </section>
      <section className="diario">
        <h2>Lo que quedó</h2>
        <ol>{momentos.map((e, i) => (
          <li key={i}><h3 style={luz(e.edad)}><b>{e.edad}</b><small>{e.anio}</small></h3><div><p>{e.decision && <span>{e.decision}</span>}{e.texto}</p></div></li>
        ))}</ol>
      </section>
    </div>
  );
}
