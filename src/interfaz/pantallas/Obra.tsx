import { useState } from 'react';
import { Award } from 'lucide-react';
import { ARTES, type Arte } from '../../datos/obras';
import type { Mundo } from '../../motor/tipos';
import { crearObra, irAudicion } from '../../sistemas';
import { costeEnergia } from '../../sistemas/energia';
import { aqui } from '../../sistemas/lugar';
import { arteActual, deModa, limpiarTitulo, motivoNoAudicion, motivoNoObra, obrasDe, papelesDe, probabilidadAudicion, tituloPropuesto, tusArtes, type Obra } from '../../sistemas/obras';
import { enMoneda } from '../../sistemas/textos';
import { Opciones } from '../Opciones';
import { probable } from './Empleo';
import { Estampa } from '../Estampa';
import { DE_ARTE } from '../estampas/tablas';

interface Props { mundo: Mundo; alCambiar: (m: Mundo) => void }

function Audiciones({ mundo, alCambiar }: Props) {
  return (
    <section>
      <h2 className="con-mini"><Estampa de={'claqueta'} />Audiciones de este año</h2>
      <p className="nota">Ensayar a fondo gasta más energía y sube las posibilidades. Cuanto más pequeño es el papel, más fácil.</p>
      <ul className="listado">
        {papelesDe(mundo).map((p) => {
          const no = motivoNoAudicion(mundo, p.cual, false), fondo = motivoNoAudicion(mundo, p.cual, true);
          return (
            <li key={p.cual}>
              <div>
                <strong>{p.titulo}</strong>
                <small>{p.tipo.nombre}{p.tipo.id === 'anuncio' ? '' : `. ${p.genero}. ${p.papel}`}</small>
                <small>{no ?? `${probable(probabilidadAudicion(mundo, p, false))}. Ensayando, ${probable(probabilidadAudicion(mundo, p, true)).toLowerCase()}`}</small>
              </div>
              <div className="cifra"><b>{enMoneda(mundo, p.paga)}</b></div>
              <div className="opciones">
                <button className="boton" disabled={!!no} onClick={() => alCambiar(irAudicion(mundo, p.cual, false))} aria-label={`Ir a probar: ${p.titulo}`}>Ir a probar</button>
                <button className="boton principal" disabled={!!fondo} onClick={() => alCambiar(irAudicion(mundo, p.cual, true))} aria-label={`Ensayar a fondo: ${p.titulo}`}>Ensayar a fondo</button>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function Crear({ mundo, arte, alCambiar }: Props & { arte: Arte }) {
  const f = ARTES[arte], moda = deModa(mundo, arte);
  const [tipo, setTipo] = useState(f.tipos[0]!.id), [genero, setGenero] = useState(moda), [vuelta, setVuelta] = useState(0), [escrito, setEscrito] = useState<string | null>(null);
  const t = f.tipos.find((x) => x.id === tipo)!, titulo = escrito ?? tituloPropuesto(mundo, arte, vuelta), no = motivoNoObra(mundo, arte, tipo) ?? (limpiarTitulo(titulo) ? null : 'Ponle un título');
  return (
    <section>
      <h2>{t.gira ? 'Salir de gira' : 'Crear algo nuevo'}</h2>
      <div className="ajuste">
        <h3>Qué quieres hacer</h3>
        <div className="elecciones dobles">
          {f.tipos.map((x) => {
            const falta = motivoNoObra(mundo, arte, x.id);
            return <button key={x.id} aria-pressed={tipo === x.id} onClick={() => setTipo(x.id)}><strong>{x.nombre}</strong><small>{falta ?? [x.detalle, `Energía: ${costeEnergia(mundo, { energia: x.energia })}`, ...(x.coste ? [`Cuesta ${enMoneda(mundo, aqui(mundo, x.coste))}`] : [])].join('. ')}</small></button>;
          })}
        </div>
        {!t.gira && (
          <label className="campo"><span>Género</span>
            <select value={genero} onChange={(e) => setGenero(e.target.value)}>{f.generos.map((g) => <option key={g} value={g}>{g}{g === moda ? ' (de moda este año)' : ''}</option>)}</select>
          </label>
        )}
        <label className="campo"><span>{t.gira ? 'Nombre de la gira' : 'Título'}</span><input value={titulo} maxLength={48} onChange={(e) => setEscrito(e.target.value)} /></label>
        <div className="opciones">
          <button className="boton principal" disabled={!!no} onClick={() => { alCambiar(crearObra(mundo, arte, tipo, titulo, genero)); setEscrito(null); setVuelta(0); }}>{t.gira ? 'Empezar la gira' : 'Ponerte a ello'}</button>
          <button className="boton suave" onClick={() => { setEscrito(null); setVuelta(vuelta + 1); }}>Otro título</button>
        </div>
        {no && <p className="tranquilo">{no}</p>}
      </div>
    </section>
  );
}

function Hecha({ mundo, o }: { mundo: Mundo; o: Obra }) {
  const t = ARTES[o.arte].tipos.find((x) => x.id === o.tipo)!;
  return (
    <li>
      <div>
        <strong>{o.titulo}{o.premio && <> <Award aria-label="Con premio" size={17} /></>}</strong>
        <small>{[o.anio, t.nombre, o.papel, o.genero].filter(Boolean).join('. ')}</small>
        {o.tipo !== 'anuncio' && <small>Crítica: {o.critica} de 100. Público: {o.publico} de 100. {o.resena}</small>}
      </div>
      <div className="cifra"><b>{enMoneda(mundo, o.dinero)}</b></div>
    </li>
  );
}

export function TuArte({ mundo, alCambiar }: Props) {
  const artes = tusArtes(mundo), [elegida, setArte] = useState<Arte>(() => arteActual(mundo)!), arte = artes.includes(elegida) ? elegida : artes[0]!, hechas = obrasDe(mundo, arte).toReversed(), vive = !mundo.personas[mundo.protagonistaId]!.fallecimiento;
  return (
    <>
      {artes.length > 1 && <Opciones nombre="Tus artes" valor={arte} opciones={artes.map((a) => [a, ARTES[a].nombre] as [Arte, string])} alElegir={setArte} />}
      {vive && (arte === 'actor' ? <Audiciones mundo={mundo} alCambiar={alCambiar} /> : <Crear key={arte} mundo={mundo} arte={arte} alCambiar={alCambiar} />)}
      <section>
        <h2 className="con-mini"><Estampa de={DE_ARTE[arte]!} />{ARTES[arte].obras}</h2>
        {hechas.length ? <ul className="listado">{hechas.map((o) => <Hecha key={o.id} mundo={mundo} o={o} />)}</ul> : <p className="tranquilo">Aquí irá quedando todo lo que hagas, con lo que diga la crítica.</p>}
      </section>
    </>
  );
}
