import { ChevronLeft, ChevronRight, Pencil, Shuffle } from 'lucide-react';
import { useState } from 'react';
import { CATEGORIAS_MASCOTA, CUIDADOS, ESPECIES, IDS_ESPECIE, NOMBRES_MASCOTA, PERSONALIDADES, type CategoriaMascota, type Especie } from '../../../datos/mascotas';
import { edadDe, persona, protagonista } from '../../../motor/consultas';
import type { Mundo } from '../../../motor/tipos';
import { adoptarMascota, cederMascota, cuidarMascota, nombrarMascota } from '../../../sistemas';
import { vecesHecho } from '../../../sistemas/energia';
import { aqui } from '../../../sistemas/lugar';
import { costeCuidado, costeMascota, cuidadosDe, describirMascota, favoritaDe, LARGO_NOMBRE_MASCOTA, limpiarNombre, MAXIMO_MASCOTAS, motivoNoAdoptar, motivoNoCuidar, type Mascota, type Via } from '../../../sistemas/mascotas';
import { enMoneda } from '../../../sistemas/textos';
import { Dialogo } from '../../Dialogo';
import { Medidor, palabra } from '../../Medidor';
import { Dibujo } from '../../escenas/Escenario';
import { BULTO } from '../../escenas/realce';
import { dibujoMascota, VISTA_MASCOTA } from '../../escenas/mascotas';
import { Fila, Gasto, gratis, propio } from './piezas';

interface Props { mundo: Mundo; alCambiar: (mundo: Mundo) => void }
const Bicho = ({ especie, raza, clase = '' }: { especie: Especie; raza?: string; clase?: string }) => <Dibujo clase={`bicho ${clase}`} vista={VISTA_MASCOTA} s={dibujoMascota(especie, raza)} bulto={BULTO.mascota} />;
const edad = (n: number) => (n === 0 ? 'menos de un año' : n === 1 ? '1 año' : `${n} años`);

/** El nombre lo eliges tú. Los dados proponen uno que aún no tengas en casa. */
function ElegirNombre({ mundo, nombre, alCambiar }: { mundo: Mundo; nombre: string; alCambiar: (nombre: string) => void }) {
  const usados = mundo.datos.mascotas.tuyas.map((m) => m.nombre), libres = NOMBRES_MASCOTA.filter((n) => !usados.includes(n) && n !== nombre);
  return (
    <div className="poner-nombre">
      <label className="campo"><span>Nombre</span><input value={nombre} maxLength={LARGO_NOMBRE_MASCOTA} autoComplete="off" placeholder="Escribe su nombre" onChange={(e) => alCambiar(e.target.value)} /></label>
      <button type="button" className="boton" onClick={() => alCambiar(libres[Math.floor(Math.random() * libres.length)] ?? NOMBRES_MASCOTA[0]!)}><Shuffle aria-hidden size={18} />Proponer uno</button>
    </div>
  );
}

function Tuya({ mundo, alCambiar, m, alCeder }: Props & { m: Mascota; alCeder: () => void }) {
  const viva = !protagonista(mundo).fallecimiento, fav = favoritaDe(mundo, m), p = PERSONALIDADES[m.personalidad], [nuevo, setNuevo] = useState<string | null>(null);
  return (
    <div>
      <div className="mascota"><Bicho especie={m.especie} raza={m.raza} /><span><strong>{m.nombre}</strong><small>{describirMascota(m)}, {edad(m.edad)}. Suele vivir unos {ESPECIES[m.especie].vida}{m.edad > m.vida * 0.75 ? '. Se le nota la edad' : ''}</small></span></div>
      {nuevo !== null && (
        <Dialogo titulo={`Cambiar el nombre a ${m.nombre}`} alCerrar={() => setNuevo(null)}>
          <ElegirNombre mundo={mundo} nombre={nuevo} alCambiar={setNuevo} />
          <div className="acciones">
            <button className="boton principal" disabled={!limpiarNombre(nuevo)} onClick={() => { alCambiar(nombrarMascota(mundo, m.id, nuevo)); setNuevo(null); }}>Guardar</button>
            <button className="boton suave" onClick={() => setNuevo(null)}>Cancelar</button>
          </div>
        </Dialogo>
      )}
      <p>Personalidad {m.personalidad}. {p.detalle}.{fav ? ` Adora a ${persona(mundo, fav).nombre}.` : ''}</p>
      {m.mal && <p className="falta">Tiene {m.mal.nombre} y necesita tratamiento.</p>}
      <Medidor nombre="Salud" valor={m.salud} texto={palabra(m.salud, ['Muy buena', 'Buena', 'Delicada', 'Mala'])} />
      <Medidor nombre="Bienestar" valor={m.bienestar} texto={palabra(m.bienestar, ['Feliz', 'A gusto', 'Algo triste', 'Muy triste'])} />
      <Medidor nombre="Cariño" valor={m.carino} texto={palabra(m.carino, ['Inseparables', 'Mucho', 'Algo', 'Poco'])} />
      {viva && (
        <div className="opciones cuidados">
          {cuidadosDe(m).map((c) => {
            const motivo = motivoNoCuidar(mundo, m, c), coste = costeCuidado(mundo, m, c), hecho = vecesHecho(mundo, `mascota:${c}:${m.id}`) > 0, falta = propio(motivo);
            return <button key={c} className={`boton ${c === 'tratar' ? 'principal' : ''}`} disabled={!!motivo} onClick={() => alCambiar(cuidarMascota(mundo, m.id, c))} aria-label={`${CUIDADOS[c].nombre}: ${m.nombre}`}>{CUIDADOS[c].nombre}<small className="gasto">{hecho ? 'Hecho este año' : falta ?? <>{coste > 0 && <span className="precio">{enMoneda(mundo, coste)}</span>}<Gasto mundo={mundo} energia={CUIDADOS[c].energia} /></>}</small></button>;
          })}
          <button className="boton suave" onClick={() => setNuevo(m.nombre)} aria-label={`Cambiar el nombre a ${m.nombre}`}><Pencil aria-hidden size={17} />Cambiar nombre</button>
          <button className="boton suave" onClick={alCeder} aria-label={`Buscar otra familia para ${m.nombre}`}>Buscarle otra familia</button>
        </div>
      )}
    </div>
  );
}

/** Un animal: de qué raza lo quieres y cómo llega a casa. */
function Llegada({ mundo, alCambiar, especie, alCerrar }: Props & { especie: Especie; alCerrar: () => void }) {
  const e = ESPECIES[especie], [raza, setRaza] = useState(e.razas[0]!.nombre), [nombre, setNombre] = useState(''), menor = edadDe(mundo, protagonista(mundo)) < 18, elige = !menor && e.razas.length > 1;
  const traer = (via: Via) => { alCambiar(adoptarMascota(mundo, especie, via, via === 'compra' ? raza : undefined, limpiarNombre(nombre))); alCerrar(); };
  const elegida = e.razas.find((r) => r.nombre === raza)!;
  const boton = (via: Via, texto: string) => {
    const motivo = motivoNoAdoptar(mundo, especie, via, raza);
    return <Fila titulo={texto} detalle={via === 'adopcion' ? `De una protectora. Será ${e.razas.length > 1 ? 'de la raza que haya, y puede tener' : 'quien te necesite, y puede tener'} ya algún año` : 'De un criador responsable. Será una cría'} precio={menor ? undefined : gratis(mundo, costeMascota(mundo, especie, via, raza))} motivo={motivo} boton={menor ? 'Pedir' : via === 'adopcion' ? 'Adoptar' : 'Comprar'} etiqueta={`${menor ? 'Pedir' : via === 'adopcion' ? 'Adoptar' : 'Comprar'} ${e.uno}`} alPulsar={() => traer(via)} />;
  };
  return (
    <Dialogo titulo={e.nombre} alCerrar={alCerrar}>
      <Bicho clase="grande" especie={especie} raza={raza} />
      <p>Suele vivir {e.vida + (elige ? elegida.vida ?? 0 : 0)} años{menor ? '.' : ` y cuesta unos ${enMoneda(mundo, aqui(mundo, e.coste))} al año.`}{e.espacio ? ' Necesita una casa tuya con terreno.' : ''}</p>
      {elige && (
        <>
          <h3>Elige la raza</h3>
          <div className="razas" role="group" aria-label="Raza">
            {e.razas.map((r) => <button type="button" key={r.nombre} aria-pressed={raza === r.nombre} onClick={() => setRaza(r.nombre)}><Bicho especie={especie} raza={r.nombre} /><strong>{r.nombre}</strong><small>{enMoneda(mundo, costeMascota(mundo, especie, 'compra', r.nombre))}</small></button>)}
          </div>
        </>
      )}
      <ElegirNombre mundo={mundo} nombre={nombre} alCambiar={setNombre} />
      {!limpiarNombre(nombre) && <p className="tranquilo">Si lo dejas en blanco, el nombre se elige al azar.</p>}
      <ul className="listado llegada">{(!menor || e.adoptar === null) && boton('compra', elige ? `Comprar: ${raza.toLowerCase()}` : 'Comprar')}{e.adoptar !== null && boton('adopcion', 'Adoptar')}</ul>
      <div className="acciones"><button className="boton suave" onClick={alCerrar}>Volver</button></div>
    </Dialogo>
  );
}

export function Mascotas({ mundo, alCambiar }: Props) {
  const [ceder, setCeder] = useState<Mascota | null>(null), [ver, setVer] = useState<Especie | null>(null), [categoria, setCategoria] = useState<CategoriaMascota | null>(null);
  const { tuyas, recordadas } = mundo.datos.mascotas, viva = !protagonista(mundo).fallecimiento, menor = edadDe(mundo, protagonista(mundo)) < 18;
  const impide = (id: Especie) => { const a = motivoNoAdoptar(mundo, id, 'adopcion'), b = motivoNoAdoptar(mundo, id, 'compra'); return a && b ? b : null; };
  const comun = IDS_ESPECIE.map(impide), motivo = comun.every((m) => m && m === comun[0]) ? comun[0] : null;
  return (
    <>
      {tuyas.length > 0 && <section><h2>En casa</h2><div className="habilidades">{tuyas.map((m) => <Tuya key={m.id} mundo={mundo} alCambiar={alCambiar} m={m} alCeder={() => setCeder(m)} />)}</div></section>}
      {viva && (
        <section>
          <h2>{menor ? 'Pedir una mascota en casa' : 'Una mascota nueva'}</h2>
          {motivo ? <p className="tranquilo">{motivo}.</p> : (
            <>
              <p className="tranquilo">{menor ? 'Tu familia tiene la última palabra. Cuanto más trabajo dé, más difícil será convencerla.' : `Puedes tener hasta ${MAXIMO_MASCOTAS}. La comida y los cuidados de cada día se pagan solos una vez al año.`}</p>
              {!categoria ? (
                <ul className="categorias" aria-label="Tipo de mascota">
                  {CATEGORIAS_MASCOTA.map((c) => {
                    const suyos = IDS_ESPECIE.filter((id) => ESPECIES[id].categoria === c);
                    return <li key={c}><button type="button" onClick={() => setCategoria(c)}><Bicho especie={suyos[0]!} /><span><strong>{c}</strong><small>{suyos.map((id) => ESPECIES[id].nombre).join(', ')}</small></span><ChevronRight aria-hidden size={22} /></button></li>;
                  })}
                </ul>
              ) : (
                <>
                  <div className="volver-a"><button type="button" className="boton suave" onClick={() => setCategoria(null)}><ChevronLeft aria-hidden size={20} />Todas las mascotas</button><h3>{categoria}</h3></div>
                  <ul className="listado">
                    {IDS_ESPECIE.filter((id) => ESPECIES[id].categoria === categoria).map((id) => {
                      const e = ESPECIES[id], coste = costeMascota(mundo, id, e.adoptar === null ? 'compra' : 'adopcion');
                      return <Fila key={id} dibujo={<Bicho especie={id} />} titulo={e.nombre} detalle={[e.razas.length > 1 && `${e.razas.length} razas o variedades`, `Suele vivir ${e.vida} años`, e.rara >= 0.7 ? 'Muy difícil de encontrar' : e.rara >= 0.3 ? 'No siempre hay' : null].filter(Boolean).join('. ')} precio={menor ? undefined : `Desde ${enMoneda(mundo, coste)}`} motivo={impide(id)} boton="Ver" etiqueta={`Ver ${e.nombre.toLowerCase()}`} alPulsar={() => setVer(id)} />;
                    })}
                  </ul>
                </>
              )}
            </>
          )}
        </section>
      )}
      {recordadas.length > 0 && <section><h2>Siempre contigo</h2><ul className="huellas">{recordadas.map((m, i) => <li key={i}>{m.nombre}, {ESPECIES[m.especie].nombre.toLowerCase()}, hasta {m.hasta}</li>)}</ul></section>}
      {ver && <Llegada mundo={mundo} alCambiar={alCambiar} especie={ver} alCerrar={() => setVer(null)} />}
      {ceder && (
        <Dialogo titulo={`¿Buscar otra familia para ${ceder.nombre}?`} alCerrar={() => setCeder(null)}>
          <p>Se irá de casa y no volverá. Te dolerá más cuanto más cariño os tengáis{favoritaDe(mundo, ceder) ? `, y a ${persona(mundo, favoritaDe(mundo, ceder)!).nombre} también` : ''}.</p>
          <div className="acciones">
            <button className="boton principal" onClick={() => { alCambiar(cederMascota(mundo, ceder.id)); setCeder(null); }}>Buscarle otra familia</button>
            <button className="boton suave" onClick={() => setCeder(null)}>Cancelar</button>
          </div>
        </Dialogo>
      )}
    </>
  );
}
