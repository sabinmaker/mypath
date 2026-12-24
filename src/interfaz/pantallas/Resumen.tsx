import { useEffect } from 'react';
import { edadDe, protagonista } from '../../motor/consultas';
import type { Mundo } from '../../motor/tipos';
import { sucesores } from '../../sistemas/linaje';
import { ocupacionDe } from '../../sistemas/ocupaciones';
import { enMoneda, porCausa } from '../../sistemas/textos';
import { balanceDe, tituloDeVida, type Balance } from '../../sistemas/titulosVida';
import { apuntarTitulo } from '../titulosGuardados';
import { luz } from '../luz';
import { Album, Retrato } from '../Retrato';
import { enAnios } from '../textos';

const ETAPAS: [hasta: number, nombre: string][] = [[13, 'Infancia'], [18, 'Adolescencia'], [30, 'Juventud'], [50, 'Plenitud'], [65, 'Madurez'], [999, 'Los últimos años']];
/** Las cifras de una vida: solo las que no son cero. */
const CIFRAS: [keyof Balance, string][] = [
  ['hijos', 'Hijos'], ['nietos', 'Nietos'], ['bodas', 'Bodas'], ['divorcios', 'Divorcios'], ['amigos', 'Amistades al final'], ['paises', 'Países visitados'], ['mascotas', 'Mascotas'], ['empresas', 'Empresas'],
  ['obras', 'Obras'], ['premios', 'Grandes premios'], ['condenas', 'Condenas'], ['prision', 'Años de prisión'],
];

export function Resumen({ mundo, alEmpezar, alSeguir }: { mundo: Mundo; alEmpezar: () => void; alSeguir: (id: string) => void }) {
  const hijos = sucesores(mundo);
  const yo = protagonista(mundo);
  const fin = yo.fallecimiento!;
  const { decisiones } = mundo.datos.sucesos;
  const momentos = mundo.datos.diario.filter((e) => e.importante), titulo = tituloDeVida(mundo), b = balanceDe(mundo), cifras = CIFRAS.filter(([k]) => b[k] > 0);
  useEffect(() => void apuntarTitulo(mundo), [mundo]);
  return (
    <div className="resumen">
      <section>
        <h2 className="fechas">{yo.nacimiento.anio} – {fin.anio}</h2>
        <p className="titulo-vida"><strong>{titulo.nombre}</strong> {titulo.frase}</p>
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
      <section>
        <h2>En cifras</h2>
        <dl className="datos">
          {cifras.map(([k, nombre]) => <div key={k}><dt>{nombre}</dt><dd>{b[k]}</dd></div>)}
          <div><dt>Patrimonio</dt><dd>{enMoneda(mundo, b.patrimonio)}</dd></div>
        </dl>
      </section>
      {!!mundo.datos.herencias.dejado?.length && (
        <section>
          <h2>Lo que dejó</h2>
          <ul className="listado legado">{mundo.datos.herencias.dejado.map((x) => <li key={`${x.id}${x.nombre}`}><strong>{x.nombre}</strong><span className="cifra"><b>{enMoneda(mundo, x.importe)}</b></span></li>)}</ul>
          {mundo.datos.herencias.lectura.length > 0 && <><h3>Al abrir el testamento</h3><ul className="recientes lectura">{mundo.datos.herencias.lectura.map((x, i) => <li key={i}><p>{x.texto}</p></li>)}</ul></>}
        </section>
      )}
      <section>
        <h2>Una vida entera</h2>
        <Album mundo={mundo} id={yo.id} />
      </section>
      <section className="diario">
        <h2>Su vida, paso a paso</h2>
        {ETAPAS.map(([hasta, nombre], n) => { const suyos = momentos.filter((e) => e.edad < hasta && e.edad >= (ETAPAS[n - 1]?.[0] ?? 0)); return suyos.length > 0 && <div key={nombre} className="etapa"><h3 className="nombre-etapa">{nombre}</h3><ol>{suyos.map((e, i) => (
          <li key={i}><h4 style={luz(e.edad)}><b>{e.edad}</b><small>{e.anio}</small></h4><div><p>{e.decision && <span>{e.decision}</span>}{e.texto}</p></div></li>
        ))}</ol></div>; })}
      </section>
    </div>
  );
}
