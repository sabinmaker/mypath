import { useState } from 'react';
import { ENFOQUES, NOMBRES_PODCAST, TEMAS_PODCAST, type Enfoque, type TemaPodcast } from '../../datos/podcast';
import { edadDe, persona, protagonista } from '../../motor/consultas';
import type { Mundo } from '../../motor/tipos';
import { cerrarPodcast, crearPodcast, grabarEpisodio } from '../../sistemas';
import { vecesHecho } from '../../sistemas/energia';
import { costePodcast, DESDE_PODCAST, famososDelAnio, invitadosTuyos, motivoNoCrear, motivoNoGrabar, oyentesTexto, probabilidadInvitado, requisitosEpisodio, tuPodcast } from '../../sistemas/podcast';
import { enMoneda } from '../../sistemas/textos';
import { Opciones } from '../Opciones';
import { probable } from './Empleo';

/** Tu pódcast: abrirlo, elegir invitado y ver cómo le va. */
export function Podcast({ mundo, alCambiar }: { mundo: Mundo; alCambiar: (mundo: Mundo) => void }) {
  const p = tuPodcast(mundo), yo = protagonista(mundo), famosos = famososDelAnio(mundo), tuyos = invitadosTuyos(mundo);
  const [nombre, setNombre] = useState(NOMBRES_PODCAST[yo.nacimiento.anio % NOMBRES_PODCAST.length]!), [tema, setTema] = useState<TemaPodcast>('charlas');
  const [quien, setQuien] = useState('solo'), [enfoque, setEnfoque] = useState<Enfoque>('sincero'), [cerrar, setCerrar] = useState(false);
  if (edadDe(mundo, yo) < DESDE_PODCAST || (yo.fallecimiento && !p)) return null;
  if (!p) {
    const motivo = motivoNoCrear(mundo);
    return (
      <section className="podcast">
        <h2>Tu propio pódcast</h2>
        <p className="tranquilo">Un programa en el que hablas con quien quieras. Con oyentes suficientes, los anuncios pagan. También trae algún lío.</p>
        <div className="formulario">
          <label className="campo"><span>Nombre</span><input value={nombre} maxLength={40} onChange={(e) => setNombre(e.target.value)} /></label>
          <label className="campo"><span>De qué va</span><select value={tema} onChange={(e) => setTema(e.target.value as TemaPodcast)}>{(Object.keys(TEMAS_PODCAST) as TemaPodcast[]).map((t) => <option key={t} value={t}>{TEMAS_PODCAST[t].nombre}</option>)}</select></label>
        </div>
        <p className="tranquilo">{TEMAS_PODCAST[tema].detalle}. El micro y la mesa cuestan {enMoneda(mundo, costePodcast(mundo))}.</p>
        {motivo && <p className="impide">{motivo}.</p>}
        <div className="acciones"><button className="boton principal" disabled={!!motivo || nombre.trim().length < 3} onClick={() => alCambiar(crearPodcast(mundo, nombre, tema))}>Crear el pódcast</button></div>
      </section>
    );
  }
  const elegido = quien === 'solo' || famosos.some((f) => f.id === quien) || tuyos.includes(quien) ? quien : 'solo', famoso = famosos.find((f) => f.id === elegido), motivo = motivoNoGrabar(mundo, elegido);
  return (
    <section className="podcast">
      <h2>«{p.nombre}»</h2>
      <p>{TEMAS_PODCAST[p.tema].nombre}, desde {p.desde}. <strong>{oyentesTexto(p.oyentes)} oyentes</strong>, {p.episodios} {p.episodios === 1 ? 'episodio' : 'episodios'}{p.ganado > 0 ? ` y ${enMoneda(mundo, p.ganado)} ganados` : ''}.{p.polemica >= 25 ? ' Ahora mismo arrastras bastante polémica.' : ''}</p>
      {p.oyentes < 3000 && <p className="tranquilo">Los anuncios empezarán a pagar a partir de 3.000 oyentes{edadDe(mundo, yo) < 18 ? ' y de los 18 años' : ''}.</p>}
      {!yo.fallecimiento && (
        <>
          <div className="formulario">
            <label className="campo"><span>Invitado</span>
              <select value={elegido} onChange={(e) => setQuien(e.target.value)}>
                <option value="solo">Sin invitado</option>
                <optgroup label="Gente conocida">{famosos.map((f) => <option key={f.id} value={f.id}>{f.nombre}, {f.oficio}{f.pide ? ` (${enMoneda(mundo, f.pide)})` : ''}</option>)}</optgroup>
                {tuyos.length > 0 && <optgroup label="De los tuyos">{tuyos.map((id) => <option key={id} value={id}>{persona(mundo, id).nombre} {persona(mundo, id).apellidos.split(' ')[0]}</option>)}</optgroup>}
              </select>
            </label>
            <div><h3>Cómo será la charla</h3><Opciones nombre="Cómo será la charla" valor={enfoque} opciones={(Object.keys(ENFOQUES) as Enfoque[]).map((e) => [e, ENFOQUES[e].nombre])} alElegir={setEnfoque} /></div>
          </div>
          <p className="tranquilo">{ENFOQUES[enfoque].detalle}.{famoso ? ` Que venga ${famoso.nombre}: ${probable(probabilidadInvitado(mundo, famoso)).toLowerCase()}.` : ''} Este año has grabado {vecesHecho(mundo, 'podcast')} de {requisitosEpisodio.porAnio}.</p>
          {motivo && <p className="impide">{motivo}.</p>}
          <div className="acciones">
            <button className="boton principal" disabled={!!motivo} onClick={() => alCambiar(grabarEpisodio(mundo, elegido, enfoque))}>Grabar episodio</button>
            {cerrar ? <button className="boton peligro" onClick={() => { setCerrar(false); alCambiar(cerrarPodcast(mundo)); }}>Sí, terminar el programa</button> : <button className="boton suave" onClick={() => setCerrar(true)}>Terminar el programa</button>}
          </div>
        </>
      )}
      {p.ultimos.length > 0 && <ul className="listado">{[...p.ultimos].reverse().map((e, i) => <li key={i}><span><strong>{e.con ? `Con ${e.con}` : 'En solitario'}</strong><small>{e.anio}, {e.nota >= 75 ? 'episodio redondo' : e.nota >= 50 ? 'buen episodio' : 'episodio flojo'}</small></span><span className="cifra"><b>{oyentesTexto(e.oyentes)}</b><small>{e.ingresos ? enMoneda(mundo, e.ingresos) : 'escuchas'}</small></span></li>)}</ul>}
    </section>
  );
}
