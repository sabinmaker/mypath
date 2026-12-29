import { Heart, Trash2, X } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { BUSCA, FOTOS, type Busca, type FotoPerfil } from '../../datos/citas';
import { RASGOS } from '../../datos/caracter';
import { ciudadPorId } from '../../datos/paises';
import { edadDe, persona, protagonista } from '../../motor/consultas';
import type { Mundo } from '../../motor/tipos';
import { borrarCita, buscarCitas, citaACiegas, perfilCitas, quedarCita, responderCita } from '../../sistemas';
import { aparienciaDe } from '../../sistemas/apariencia';
import { enMetros, estatura } from '../../sistemas/aspecto';
import { caracterDe, humorDe } from '../../sistemas/caracter';
import { aEscondidas, conQuienQuedar, motivoNoApp, motivoNoBuscarCita, motivoNoCiegas, motivoNoCita, motivoNoFamosos } from '../../sistemas/citas';
import { ocupacionDe } from '../../sistemas/ocupaciones';
import { describirFama, famaDe, tieneFama } from '../../sistemas/popularidad';
import { encaje, enComun, interesesDe, nombreInteres, objetivoDe } from '../../sistemas/preferencias';
import { Dialogo } from '../Dialogo';
import { Medidor, MedidorFama, palabra } from '../Medidor';
import { Opciones } from '../Opciones';
import { Retrato } from '../Retrato';
import { enLista } from '../textos';

interface Props { mundo: Mundo; alCambiar: (mundo: Mundo) => void; alElegir: (id: string) => void }

function Formulario({ mundo, alCambiar, alCerrar }: Omit<Props, 'alElegir'> & { alCerrar: () => void }) {
  const edad = edadDe(mundo, protagonista(mundo)), p = mundo.datos.citas.perfil;
  const [busca, setBusca] = useState<Busca>(p?.busca ?? 'serio'), [foto, setFoto] = useState<FotoPerfil>(p?.foto ?? 'natural'), [de, setDe] = useState(p?.de ?? Math.max(18, edad - 6)), [a, setA] = useState(p?.a ?? Math.max(20, edad + 6));
  const edades = Array.from({ length: 73 }, (_, i) => i + 18);
  return (
    <Dialogo titulo="Tus preferencias" alCerrar={alCerrar}>
      <div className="perfil-cita">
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
      </div>
    </Dialogo>
  );
}

/** Lo que enseña su perfil: cómo es, qué le gusta y en qué os parecéis. */
function PerfilCita({ mundo, id, pie, alCerrar }: { mundo: Mundo; id: string; pie: ReactNode; alCerrar: () => void }) {
  const p = persona(mundo, id), edad = edadDe(mundo, p), c = caracterDe(mundo, id), fisico = mundo.datos.aspecto[id]!, trabajo = ocupacionDe(mundo, id), quiere = objetivoDe(mundo, id), comun = enComun(mundo, mundo.protagonistaId, id), va = encaje(mundo, mundo.protagonistaId, id);
  const NIVEL: [string, string, string, string] = ['Muy alta', 'Alta', 'Media', 'Baja'], CUANTO: [string, string, string, string] = ['Muchísimo', 'Mucho', 'Lo normal', 'Poco'];
  const dato = (nombre: string, n: number, palabras: [string, string, string, string]) => <Medidor nombre={nombre} valor={Math.round(n)} texto={palabra(n, palabras)} />;
  const suyos = interesesDe(mundo, id);
  return (
    <Dialogo titulo={`${p.nombre}, ${edad}`} alCerrar={alCerrar}>
      <div className="perfil-cita">
        <Retrato mundo={mundo} id={id} />
        <p className="de-que">{[trabajo, ciudadPorId(p.ciudadId).nombre, `Mide ${enMetros(estatura(fisico, p.sexo, edad))}`].filter(Boolean).join('. ')}</p>
        {tieneFama(mundo, id) && <MedidorFama valor={famaDe(mundo, id)} texto={describirFama(famaDe(mundo, id))} />}
        <p className="afin"><Heart aria-hidden size={18} />{va >= 18 ? 'Encajáis muy bien' : va >= 6 ? 'Encajáis bien' : va >= -6 ? 'Podéis encajar' : 'Sois muy distintos'}</p>
        <h3>Cómo es</h3>
        <p>{enLista(c.rasgos.map((r) => (p.sexo === 'hombre' ? RASGOS[r]!.hombre : RASGOS[r]!.mujer).toLowerCase())).replace(/^./, (l) => l.toUpperCase())}.</p>
        <div className="medidores cualidades">
          {dato('Apariencia', aparienciaDe(mundo, id), NIVEL)}
          {dato('Humor', humorDe(mundo, id), CUANTO)}
          {dato('Inteligencia', c.atributos.inteligencia, NIVEL)}
          {dato('Carisma', c.atributos.carisma, CUANTO)}
          {dato('Disciplina', c.atributos.disciplina, NIVEL)}
          {dato('Físico', c.atributos.fisico, NIVEL)}
        </div>
        <h3>Lo que le gusta</h3>
        <p>{enLista(suyos.map(nombreInteres)).replace(/^./, (l) => l.toUpperCase())}.{comun.length > 0 && ` A ti también: ${enLista(comun.map(nombreInteres))}.`}{quiere && ` Lo que quiere: ${quiere.charAt(0).toLowerCase()}${quiere.slice(1).replace(/\.$/, '')}.`}</p>
        <div className="acciones">{pie}</div>
      </div>
    </Dialogo>
  );
}

/** La aplicación para ligar, la gente con la que has coincidido y las citas a ciegas. */
export function Citas({ mundo, alCambiar, alElegir }: Props) {
  const [editando, setEditando] = useState(false), [viendo, setViendo] = useState<string | null>(null);
  const yo = protagonista(mundo), d = mundo.datos.citas, motivo = motivoNoApp(mundo);
  if (yo.fallecimiento || edadDe(mundo, yo) < 18 || motivo === 'En prisión no puedes') return null;
  const buscar = motivoNoBuscarCita(mundo), ciegas = motivoNoCiegas(mundo), conFama = tieneFama(mundo), coinciden = conQuienQuedar(mundo), famosos = motivoNoFamosos(mundo);
  const tarjeta = (id: string, botones: ReactNode) => {
    const p = persona(mundo, id), rasgo = RASGOS[caracterDe(mundo, id).rasgos[0]!]!;
    return (
      <li key={id}>
        <button className="ver-perfil" aria-label={`Ver el perfil de ${p.nombre}`} onClick={() => setViendo(id)}>
          <Retrato mundo={mundo} id={id} />
          {tieneFama(mundo, id) && <span className="con-fama"><span aria-hidden>⭐</span> {ocupacionDe(mundo, id)}</span>}
          <span className="quien"><strong>{p.nombre}, {edadDe(mundo, p)}</strong><small>{p.sexo === 'hombre' ? rasgo.hombre : rasgo.mujer}. Le gusta {interesesDe(mundo, id).slice(0, 2).map(nombreInteres).join(' y ')}</small></span>
        </button>
        <div className="opciones">{botones}</div>
      </li>
    );
  };
  const responder = (id: string, gusta: boolean) => { setViendo(null); alCambiar(responderCita(mundo, id, gusta)); };
  const decidir = (id: string) => { const { nombre } = persona(mundo, id); return <><button className="boton" aria-label={`Pasar de ${nombre}`} onClick={() => responder(id, false)}><X aria-hidden size={19} />Pasar</button><button className="boton principal" aria-label={`Me gusta ${nombre}`} onClick={() => responder(id, true)}><Heart aria-hidden size={19} />Me gusta</button></>; };
  const quedar = (id: string) => { const no = motivoNoCita(mundo, id), { nombre } = persona(mundo, id); return <><button className="boton" aria-label={`Ver a ${nombre}`} onClick={() => { setViendo(null); alElegir(id); }}>Su ficha</button><button className="boton principal" disabled={!!no} title={no ?? undefined} aria-label={`Quedar con ${nombre}`} onClick={() => { setViendo(null); alCambiar(quedarCita(mundo, id)); }}><Heart aria-hidden size={19} />Quedar</button><button className="boton suave borrar" aria-label={`Borrar a ${nombre}`} onClick={() => { setViendo(null); alCambiar(borrarCita(mundo, id)); }}><Trash2 aria-hidden size={17} />Borrar</button></>; };
  const abierto = viendo && mundo.personas[viendo] ? (d.ven.includes(viendo) ? decidir(viendo) : coinciden.includes(viendo) ? quedar(viendo) : null) : null;
  return (
    <section className="citas">
      <div className="cabecera-grupo"><h2><Heart aria-hidden size={24} />Citas</h2>{!motivo && d.perfil && <button className="boton pequeno" onClick={() => setEditando(true)}>Tus preferencias</button>}</div>
      {motivo ? <p className="tranquilo">{motivo}.</p> : (
        <>
          {aEscondidas(mundo) && <p className="tranquilo">Tienes pareja. Si quedas con alguien, tú decides si se lo dices, y tu pareja puede enterarse.</p>}
          {!d.perfil && <p className="tranquilo">Puedes apuntarte a una aplicación para ligar o pedirle a una amistad que te prepare algo.</p>}
          <div className="acciones">
            {d.perfil ? <button className="boton principal" disabled={!!buscar} onClick={() => alCambiar(buscarCitas(mundo))}>{d.ven.length ? 'Ver a otras personas' : 'Ver quién hay'}</button> : <button className="boton principal" onClick={() => setEditando(true)}>Apuntarte a la aplicación</button>}
            {conFama && <button className="boton dorado" disabled={!!famosos} onClick={() => alCambiar(buscarCitas(mundo, true))}><span aria-hidden>⭐</span>Gente famosa</button>}
            <button className="boton" disabled={!!ciegas} onClick={() => alCambiar(citaACiegas(mundo))}>Cita a ciegas</button>
          </div>
          {(d.perfil ? buscar ?? ciegas : ciegas) && <p className="nota">{d.perfil && buscar ? buscar : `Cita a ciegas: ${ciegas!.charAt(0).toLowerCase()}${ciegas!.slice(1)}`}</p>}
          {d.aviso && <p className="lo-ultimo" aria-live="polite">{d.aviso}</p>}
          {d.ven.length > 0 && <ul className="candidatos" aria-label="Gente cerca">{d.ven.map((id) => tarjeta(id, decidir(id)))}</ul>}
          {coinciden.length > 0 && <><h3>{d.perfil ? 'Habéis coincidido' : 'De tus citas a ciegas'}</h3><ul className="candidatos">{coinciden.map((id) => tarjeta(id, quedar(id)))}</ul></>}
        </>
      )}
      {editando && <Formulario mundo={mundo} alCambiar={alCambiar} alCerrar={() => setEditando(false)} />}
      {abierto && <PerfilCita key={viendo} mundo={mundo} id={viendo!} pie={abierto} alCerrar={() => setViendo(null)} />}
    </section>
  );
}
