import { useState } from 'react';
import { BUSCA, FOTOS, type Busca, type FotoPerfil } from '../../datos/citas';
import { RASGOS } from '../../datos/caracter';
import { edadDe, persona, protagonista } from '../../motor/consultas';
import type { Mundo } from '../../motor/tipos';
import { buscarCitas, citaACiegas, perfilCitas, quedarCita, responderCita } from '../../sistemas';
import { caracterDe } from '../../sistemas/caracter';
import { motivoNoApp, motivoNoBuscarCita, motivoNoCiegas, motivoNoCita } from '../../sistemas/citas';
import { interesesDe, nombreInteres } from '../../sistemas/preferencias';
import { Dialogo } from '../Dialogo';
import { Opciones } from '../Opciones';
import { Retrato } from '../Retrato';

interface Props { mundo: Mundo; alCambiar: (mundo: Mundo) => void; alElegir: (id: string) => void }

function Formulario({ mundo, alCambiar, alCerrar }: Omit<Props, 'alElegir'> & { alCerrar: () => void }) {
  const edad = edadDe(mundo, protagonista(mundo)), p = mundo.datos.citas.perfil;
  const [busca, setBusca] = useState<Busca>(p?.busca ?? 'serio'), [foto, setFoto] = useState<FotoPerfil>(p?.foto ?? 'natural'), [de, setDe] = useState(p?.de ?? Math.max(18, edad - 6)), [a, setA] = useState(p?.a ?? Math.max(20, edad + 6));
  const edades = Array.from({ length: 73 }, (_, i) => i + 18);
  return (
    <Dialogo titulo="Tus preferencias" alCerrar={alCerrar}>
      <Opciones nombre="Qué buscas" valor={busca} opciones={Object.entries(BUSCA) as [Busca, string][]} alElegir={setBusca} />
      <div className="campos separados">
        <label className="campo"><span>Desde los</span><select value={de} onChange={(e) => { const n = Number(e.target.value); setDe(n); if (a < n) setA(n); }}>{edades.map((n) => <option key={n} value={n}>{n} años</option>)}</select></label>
        <label className="campo"><span>Hasta los</span><select value={a} onChange={(e) => { const n = Number(e.target.value); setA(n); if (de > n) setDe(n); }}>{edades.map((n) => <option key={n} value={n}>{n} años</option>)}</select></label>
      </div>
      <Opciones nombre="Tu foto" valor={foto} opciones={Object.entries(FOTOS) as [FotoPerfil, string][]} alElegir={setFoto} />
      <p className="tranquilo antes">{foto === 'natural' ? 'Quien te elija ya sabe cómo eres.' : 'Te elegirá más gente, pero en la primera cita puede haber alguna sorpresa.'}</p>
      <div className="acciones">
        <button className="boton principal" onClick={() => { alCambiar(perfilCitas(mundo, { busca, de, a, foto })); alCerrar(); }}>Guardar</button>
        {p && <button className="boton suave" onClick={() => { alCambiar(perfilCitas(mundo, null)); alCerrar(); }}>Darte de baja</button>}
      </div>
    </Dialogo>
  );
}

/** La aplicación para ligar, la gente con la que has coincidido y las citas a ciegas. */
export function Citas({ mundo, alCambiar, alElegir }: Props) {
  const [editando, setEditando] = useState(false);
  const yo = protagonista(mundo), d = mundo.datos.citas, motivo = motivoNoApp(mundo);
  // Quien tiene pareja o no tiene edad no necesita verlo.
  if (yo.fallecimiento || edadDe(mundo, yo) < 18 || motivo === 'Ya tienes pareja' || motivo === 'En prisión no puedes') return null;
  const buscar = motivoNoBuscarCita(mundo), ciegas = motivoNoCiegas(mundo);
  const quien = (id: string) => {
    const p = persona(mundo, id), rasgo = RASGOS[caracterDe(mundo, id).rasgos[0]!]!;
    return <><Retrato mundo={mundo} id={id} tamano="pequena" /><span><strong>{p.nombre}, {edadDe(mundo, p)}</strong><small>{p.sexo === 'hombre' ? rasgo.hombre : rasgo.mujer}. Le gusta {interesesDe(mundo, id).slice(0, 2).map(nombreInteres).join(' y ')}</small></span></>;
  };
  return (
    <section className="citas">
      <div className="cabecera-grupo"><h2>Citas</h2>{!motivo && d.perfil && <button className="boton pequeno" onClick={() => setEditando(true)}>Tus preferencias</button>}</div>
      {motivo ? <p className="tranquilo">{motivo}.</p> : (
        <>
          {!d.perfil && <p className="tranquilo">Puedes apuntarte a una aplicación para ligar o pedirle a una amistad que te prepare algo.</p>}
          <div className="acciones">
            {d.perfil ? <button className="boton" disabled={!!buscar} onClick={() => alCambiar(buscarCitas(mundo))}>{d.ven.length ? 'Ver a otras personas' : 'Ver quién hay'}</button> : <button className="boton" onClick={() => setEditando(true)}>Apuntarte a la aplicación</button>}
            <button className="boton" disabled={!!ciegas} onClick={() => alCambiar(citaACiegas(mundo))}>Cita a ciegas</button>
          </div>
          {(d.perfil ? buscar ?? ciegas : ciegas) && <p className="nota">{d.perfil && buscar ? buscar : `Cita a ciegas: ${ciegas!.charAt(0).toLowerCase()}${ciegas!.slice(1)}`}</p>}
          {d.aviso && <p className="lo-ultimo" aria-live="polite">{d.aviso}</p>}
          {d.ven.length > 0 && (
            <ul className="candidatos" aria-label="Gente cerca">
              {d.ven.map((id) => <li key={id}>{quien(id)}<div className="opciones"><button className="boton" aria-label={`Me gusta ${persona(mundo, id).nombre}`} onClick={() => alCambiar(responderCita(mundo, id, true))}>Me gusta</button><button className="boton suave" aria-label={`Pasar de ${persona(mundo, id).nombre}`} onClick={() => alCambiar(responderCita(mundo, id, false))}>Pasar</button></div></li>)}
            </ul>
          )}
          {d.coinciden.length > 0 && (
            <>
              <h3>Habéis coincidido</h3>
              <ul className="candidatos">
                {d.coinciden.map((id) => { const no = motivoNoCita(mundo, id); return <li key={id}>{quien(id)}<div className="opciones"><button className="boton" disabled={!!no} title={no ?? undefined} aria-label={`Quedar con ${persona(mundo, id).nombre}`} onClick={() => alCambiar(quedarCita(mundo, id))}>Quedar</button><button className="boton suave" aria-label={`Ver a ${persona(mundo, id).nombre}`} onClick={() => alElegir(id)}>Ver</button></div></li>; })}
              </ul>
            </>
          )}
        </>
      )}
      {editando && <Formulario mundo={mundo} alCambiar={alCambiar} alCerrar={() => setEditando(false)} />}
    </section>
  );
}
