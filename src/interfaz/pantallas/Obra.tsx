import { useState } from 'react';
import { Award } from 'lucide-react';
import { ESTILOS_TEMA } from '../../datos/escena';
import { ARTES, type Arte } from '../../datos/obras';
import type { Mundo } from '../../motor/tipos';
import { crearObra, irAudicion } from '../../sistemas';
import { costeEnergia } from '../../sistemas/energia';
import { aqui } from '../../sistemas/lugar';
import { deModa, limpiarTitulo, motivoNoAudicion, motivoNoObra, obrasDe, papelesDe, probabilidadAudicion, tituloPropuesto, type Obra } from '../../sistemas/obras';
import { enMoneda } from '../../sistemas/textos';
import { probable } from './Empleo';
import { Estampa } from '../Estampa';
import { DE_ARTE } from '../estampas/tablas';

interface Props { mundo: Mundo; alCambiar: (m: Mundo) => void }

export function Audiciones({ mundo, alCambiar }: Props) {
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

export function Crear({ mundo, arte, alCambiar }: Props & { arte: Arte }) {
  const f = ARTES[arte], tipos = f.tipos.filter((x) => arte !== 'artista' || x.id === 'mural'), moda = deModa(mundo, arte);
  const [tipo, setTipo] = useState(tipos[0]!.id), [genero, setGenero] = useState(moda), [vuelta, setVuelta] = useState(0), [escrito, setEscrito] = useState<string | null>(null), [tema, setTema] = useState<string>(ESTILOS_TEMA[0]);
  const t = f.tipos.find((x) => x.id === tipo)!, titulo = escrito ?? tituloPropuesto(mundo, arte, vuelta), no = motivoNoObra(mundo, arte, tipo) ?? (limpiarTitulo(titulo) ? null : 'Ponle un título');
  return (
    <section>
      <h2>{t.gira ? 'Salir de gira' : arte === 'artista' ? 'Pintar un mural' : arte === 'musico' ? 'Tu próxima canción' : 'Crear algo nuevo'}</h2>
      <div className="ajuste">
        <h3>Qué quieres hacer</h3>
        <div className="elecciones dobles">
          {tipos.map((x) => {
            const falta = motivoNoObra(mundo, arte, x.id);
            return <button key={x.id} aria-pressed={tipo === x.id} onClick={() => setTipo(x.id)}><strong>{x.nombre}</strong><small>{falta ?? [x.detalle, ...(x.energia ? [`Energía: ${costeEnergia(mundo, { energia: x.energia })}`] : []), ...(x.coste ? [`Cuesta ${enMoneda(mundo, aqui(mundo, x.coste))}`] : [])].join('. ')}</small></button>;
          })}
        </div>
        {!t.gira && (
          <label className="campo"><span>{arte === 'musico' ? 'Estilo' : 'Género'}</span>
            <select value={genero} onChange={(e) => setGenero(e.target.value)}>{f.generos.map((g) => <option key={g} value={g}>{g}{g === moda ? ' (de moda este año)' : ''}</option>)}</select>
          </label>
        )}
        {arte === 'musico' && !t.gira && <label className="campo"><span>De qué habla</span><select value={tema} onChange={(e) => setTema(e.target.value)}>{ESTILOS_TEMA.map((x) => <option key={x}>{x}</option>)}</select></label>}
        <label className="campo"><span>{t.gira ? 'Nombre de la gira' : 'Título'}</span><input value={titulo} maxLength={48} onChange={(e) => setEscrito(e.target.value)} /></label>
        <div className="opciones">
          <button className="boton principal" disabled={!!no} onClick={() => { alCambiar(crearObra(mundo, arte, tipo, titulo, genero, arte === 'musico' && !t.gira ? tema : undefined)); setEscrito(null); setVuelta(0); }}>{t.gira ? 'Empezar la gira' : 'Ponerte a ello'}</button>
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
        <small>{[o.anio, t.nombre, o.papel, o.genero, o.tema].filter(Boolean).join('. ')}</small>
        {o.tipo !== 'anuncio' && <small>Crítica: {o.critica} de 100. Público: {o.publico} de 100. {o.resena}</small>}
      </div>
      <div className="cifra"><b>{enMoneda(mundo, o.dinero)}</b></div>
    </li>
  );
}

/** Lo que has hecho hasta ahora. */
export function TuObra({ mundo, arte }: { mundo: Mundo; arte: Arte }) {
  const [todas, setTodas] = useState(false), hechas = obrasDe(mundo, arte).toReversed();
  return (
    <section>
      <h2 className="con-mini"><Estampa de={DE_ARTE[arte]!} />{ARTES[arte].obras}</h2>
      {hechas.length ? <ul className="listado">{hechas.slice(0, todas ? undefined : 8).map((o) => <Hecha key={o.id} mundo={mundo} o={o} />)}</ul> : <p className="tranquilo">Aquí irá quedando todo lo que hagas, con lo que diga la crítica.</p>}
      {!todas && hechas.length > 8 && <button className="boton suave" onClick={() => setTodas(true)}>Ver las {hechas.length}</button>}
    </section>
  );
}
