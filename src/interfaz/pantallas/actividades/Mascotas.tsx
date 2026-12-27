import { ChevronLeft, ChevronRight, Pencil, Shuffle } from 'lucide-react';
import { useState } from 'react';
import { CATEGORIAS_MASCOTA, CUIDADOS, ESPECIES, IDS_ESPECIE, NOMBRES_MASCOTA, PERSONALIDADES, SIN_RAZA, type CategoriaMascota, type Especie } from '../../../datos/mascotas';
import { edadDe, persona, protagonista } from '../../../motor/consultas';
import type { Mundo } from '../../../motor/tipos';
import { adoptarMascota, cederMascota, cuidarMascota, nombrarMascota } from '../../../sistemas';
import { vecesHecho } from '../../../sistemas/energia';
import { aqui } from '../../../sistemas/lugar';
import { costeCuidado, costeMascota, cuidadosDe, describirMascota, favoritaDe, LARGO_NOMBRE_MASCOTA, limpiarNombre, MAXIMO_MASCOTAS, motivoNoAdoptar, motivoNoCuidar, type Mascota } from '../../../sistemas/mascotas';
import { enVenta, type AnimalVenta } from '../../../sistemas/criadero';
import { refugioDe, type AnimalRefugio } from '../../../sistemas/refugio';
import { enMoneda } from '../../../sistemas/textos';
import { Dialogo } from '../../Dialogo';
import { Medidor, palabra } from '../../Medidor';
import { Dibujo } from '../../escenas/Escenario';
import { dibujoMascota, LUZ_MASCOTA, VISTA_MASCOTA } from '../../escenas/mascotas';
import { Fila, gratis, propio } from './piezas';

interface Props { mundo: Mundo; alCambiar: (mundo: Mundo) => void }
export const Bicho = ({ especie, raza, clase = '' }: { especie: Especie; raza?: string; clase?: string }) => <Dibujo clase={`bicho ${clase}`} vista={VISTA_MASCOTA} s={dibujoMascota(especie, raza)} bulto={LUZ_MASCOTA} />;
const edad = (n: number) => (n === 0 ? 'menos de un año' : n === 1 ? '1 año' : `${n} años`);

const edadDeAnimal = (meses: number) => (meses < 12 ? `${meses} meses` : meses < 24 ? '1 año' : `${Math.floor(meses / 12)} años`);
/** De raza, mezcla o sin raza. En los animales que no tienen razas, su variedad. */
const deQueRaza = (a: AnimalRefugio) => (a.mezcla ? `Mezcla, con parte de ${a.raza.toLowerCase()}` : SIN_RAZA.has(a.raza) ? `Sin raza: ${a.raza.toLowerCase()}` : ['perro', 'gato', 'conejo', 'cobaya', 'caballo'].includes(a.especie) ? `De raza: ${a.raza.toLowerCase()}` : `Variedad: ${a.raza.toLowerCase()}`);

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
      {m.inteligencia !== undefined && <Medidor nombre="Inteligencia" valor={m.inteligencia} texto={palabra(m.inteligencia, RASGOS_ANIMAL[2]![2])} />}
      {m.locura !== undefined && <Medidor nombre="Locura" valor={m.locura} texto={palabra(m.locura, RASGOS_ANIMAL[3]![2])} />}
      {viva && (
        <div className="opciones cuidados">
          {cuidadosDe(m).map((c) => {
            const motivo = motivoNoCuidar(mundo, m, c), coste = costeCuidado(mundo, m, c), hecho = vecesHecho(mundo, `mascota:${c}:${m.id}`) > 0, falta = propio(motivo);
            return <button key={c} className={`boton ${c === 'tratar' ? 'principal' : ''}`} disabled={!!motivo} onClick={() => alCambiar(cuidarMascota(mundo, m.id, c))} aria-label={`${CUIDADOS[c].nombre}: ${m.nombre}`}>{CUIDADOS[c].nombre}<small className="gasto">{hecho ? 'Hecho este año' : falta ?? <span className="precio">{coste > 0 ? enMoneda(mundo, coste) : 'Gratis'}</span>}</small></button>;
          })}
          <button className="boton suave" onClick={() => setNuevo(m.nombre)} aria-label={`Cambiar el nombre a ${m.nombre}`}><Pencil aria-hidden size={17} />Cambiar nombre</button>
          <button className="boton suave" onClick={alCeder} aria-label={`Buscar otra familia para ${m.nombre}`}>Buscarle otra familia</button>
        </div>
      )}
    </div>
  );
}

const RASGOS_ANIMAL: ['salud' | 'felicidad' | 'inteligencia' | 'locura', string, [string, string, string, string]][] = [
  ['salud', 'Salud', ['Muy buena', 'Buena', 'Delicada', 'Mala']], ['felicidad', 'Felicidad', ['Feliz', 'A gusto', 'Algo triste', 'Muy triste']],
  ['inteligencia', 'Inteligencia', ['Muy alta', 'Alta', 'Normal', 'Baja']], ['locura', 'Locura', ['Un terremoto', 'Mucha', 'Algo', 'Casi nada']],
];

/** Comprarla, o pedirla en casa de pequeño: primero la raza, luego cuál de los que hay y su nombre. */
function Llegada({ mundo, alCambiar, especie, alCerrar }: Props & { especie: Especie; alCerrar: () => void }) {
  const e = ESPECIES[especie], unica = e.razas.length === 1, [raza, setRaza] = useState<string | null>(unica ? e.razas[0]!.nombre : null), [cual, setCual] = useState<AnimalVenta | null>(null), [nombre, setNombre] = useState(''), menor = edadDe(mundo, protagonista(mundo)) < 18;
  const elegida = e.razas.find((r) => r.nombre === raza), verbo = menor ? 'Pedir' : 'Comprar', hay = raza ? enVenta(mundo, especie, raza) : [];
  const vive = `Suele vivir ${e.vida + (elegida?.vida ?? 0)} años${menor ? '.' : ` y cuesta unos ${enMoneda(mundo, aqui(mundo, e.coste))} al año.`}${e.espacio ? ' Necesita una casa tuya con terreno.' : ''}`;
  if (!raza) return (
    <Dialogo titulo={`${e.nombre}: elige la raza`} alCerrar={alCerrar}>
      <div className="razas" role="group" aria-label="Raza">
        {e.razas.map((r) => <button type="button" key={r.nombre} onClick={() => setRaza(r.nombre)}><Bicho especie={especie} raza={r.nombre} /><strong>{r.nombre}</strong>{!menor && <small>{enMoneda(mundo, costeMascota(mundo, especie, 'compra', r.nombre))}</small>}</button>)}
      </div>
      <div className="acciones"><button className="boton suave" onClick={alCerrar}>Volver</button></div>
    </Dialogo>
  );
  if (!cual) return (
    <Dialogo titulo={unica ? e.nombre : raza} alCerrar={alCerrar}>
      <p>{vive}</p>
      {hay.length ? (
        <ul className="ejemplares" aria-label="Los que hay">
          {hay.map((a, i) => (
            <li key={a.id}>
              <Bicho especie={especie} raza={raza} />
              <div>
                <strong>{a.sexo === 'macho' ? 'Macho' : 'Hembra'}, {edadDeAnimal(a.meses)}</strong>
                <p>{a.descripcion}</p>
              </div>
              <div className="rasgos-animal">{RASGOS_ANIMAL.map(([k, n, p]) => <Medidor key={k} nombre={n} valor={a[k]} texto={palabra(a[k], p)} />)}</div>
              <button className="boton principal" aria-label={`Elegir el ${i + 1}: ${a.sexo}, ${edadDeAnimal(a.meses)}`} onClick={() => setCual(a)}>Elegir{!menor && <small className="gasto"><span className="precio">{enMoneda(mundo, costeMascota(mundo, especie, 'compra', raza, a))}</span></small>}</button>
            </li>
          ))}
        </ul>
      ) : <p className="tranquilo">Este año no quedan más. Prueba con otra raza o vuelve el año que viene.</p>}
      <div className="acciones"><button className="boton suave" onClick={() => (unica ? alCerrar() : setRaza(null))}>{unica ? 'Volver' : 'Ver otras razas'}</button></div>
    </Dialogo>
  );
  const coste = costeMascota(mundo, especie, 'compra', raza, cual), motivo = motivoNoAdoptar(mundo, especie, 'compra', raza, cual);
  return (
    <Dialogo titulo={unica ? e.nombre : raza} alCerrar={alCerrar}>
      <Bicho clase="grande" especie={especie} raza={raza} />
      <p>{cual.sexo === 'macho' ? 'Macho' : 'Hembra'}, {edadDeAnimal(cual.meses)}. {cual.descripcion} {vive}</p>
      <ElegirNombre mundo={mundo} nombre={nombre} alCambiar={setNombre} />
      {!limpiarNombre(nombre) && <p className="tranquilo">Si lo dejas en blanco, el nombre se elige al azar.</p>}
      <ul className="listado llegada"><Fila titulo={unica ? verbo : `${verbo}: ${raza.toLowerCase()}`} detalle={menor ? 'Decide tu familia' : 'De un criador responsable'} precio={menor ? undefined : gratis(mundo, coste)} motivo={motivo} boton={verbo} etiqueta={`${verbo} ${e.uno}`} alPulsar={() => { alCambiar(adoptarMascota(mundo, especie, 'compra', raza, nombre, cual.id)); alCerrar(); }} /></ul>
      <div className="acciones"><button className="boton suave" onClick={() => setCual(null)}>Ver los demás</button></div>
    </Dialogo>
  );
}

/** Uno de la protectora: es quien es, y solo eliges si le dejas su nombre. */
function Acogida({ mundo, alCambiar, animal: a, alCerrar }: Props & { animal: AnimalRefugio; alCerrar: () => void }) {
  const e = ESPECIES[a.especie], [nombre, setNombre] = useState(a.nombre), menor = edadDe(mundo, protagonista(mundo)) < 18, motivo = motivoNoAdoptar(mundo, a.especie, 'adopcion'), verbo = menor ? 'Pedir' : 'Adoptar';
  return (
    <Dialogo titulo={a.nombre} alCerrar={alCerrar}>
      <Bicho clase="grande" especie={a.especie} raza={a.raza} />
      <dl className="ficha-animal">
        {([['Animal', e.nombre], ['Raza', deQueRaza(a).replace(/^(De raza|Variedad): /, '').replace(/^./, (x) => x.toUpperCase())], ['Edad', edadDeAnimal(a.meses)], ['Sexo', a.sexo === 'macho' ? 'Macho' : 'Hembra'], ['Salud', palabra(a.salud, ['Muy buena', 'Buena', 'Delicada', 'Mala'])], ['Personalidad', a.personalidad.replace(/^./, (x) => x.toUpperCase())]] as [string, string][]).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
      </dl>
      <p>{PERSONALIDADES[a.personalidad].detalle}. Suele vivir {e.vida} años{menor ? '.' : ` y cuesta unos ${enMoneda(mundo, aqui(mundo, e.coste))} al año.`}{e.espacio ? ' Necesita una casa tuya con terreno.' : ''}</p>
      <ElegirNombre mundo={mundo} nombre={nombre} alCambiar={setNombre} />
      <ul className="listado llegada"><Fila titulo={menor ? `Pedir que adoptéis a ${a.nombre}` : `Adoptar a ${a.nombre}`} detalle={menor ? 'Decide tu familia' : 'Lo que cuesta cubre las vacunas y el papeleo'} precio={menor ? undefined : gratis(mundo, costeMascota(mundo, a.especie))} motivo={motivo} boton={verbo} etiqueta={`${verbo} a ${a.nombre}`} alPulsar={() => { alCambiar(adoptarMascota(mundo, a.especie, 'adopcion', undefined, limpiarNombre(nombre), a.id)); alCerrar(); }} /></ul>
      <div className="acciones"><button className="boton suave" onClick={alCerrar}>Volver</button></div>
    </Dialogo>
  );
}

/** Todos los que esperan casa este año. */
function Protectora({ mundo, alVer }: { mundo: Mundo; alVer: (a: AnimalRefugio) => void }) {
  const todos = refugioDe(mundo), [filtro, setFiltro] = useState<Especie | null>(null), hay = IDS_ESPECIE.filter((id) => todos.some((a) => a.especie === id)), vista = filtro && hay.includes(filtro) ? filtro : null;
  if (!todos.length) return <p className="tranquilo">Este año no queda ningún animal en adopción.</p>;
  return (
    <>
      <p className="tranquilo">Hay {todos.length} {todos.length === 1 ? 'animal que espera' : 'animales que esperan'} casa. Cada año llegan otros.</p>
      <div className="fichas antes" role="group" aria-label="Qué animal buscas">
        <button aria-pressed={!vista} onClick={() => setFiltro(null)}>Todos</button>
        {hay.map((id) => <button key={id} aria-pressed={vista === id} onClick={() => setFiltro(id)}>{ESPECIES[id].nombre}</button>)}
      </div>
      <ul className="listado antes protectora">
        {todos.filter((a) => !vista || a.especie === vista).map((a) => <Fila key={a.id} dibujo={<Bicho especie={a.especie} raza={a.raza} />} titulo={a.nombre} detalle={<>{ESPECIES[a.especie].nombre}, {a.sexo}, {edadDeAnimal(a.meses)}<br />{deQueRaza(a)}</>} motivo={null} boton="Conocer" etiqueta={`Conocer a ${a.nombre}`} alPulsar={() => alVer(a)} />)}
      </ul>
    </>
  );
}

/** Las que viven contigo y las que recuerdas. Se ven en Gente, con la familia. */
export function TusMascotas({ mundo, alCambiar }: Props) {
  const [ceder, setCeder] = useState<Mascota | null>(null), [desde, setDesde] = useState(mundo.datos.diario.length), { tuyas, recordadas } = mundo.datos.mascotas;
  const hacer = (nuevo: Mundo) => { setDesde(mundo.datos.diario.length); alCambiar(nuevo); }, ultimas = mundo.datos.diario.slice(desde).slice(-3);
  if (!tuyas.length && !recordadas.length) return null;
  return (
    <>
      {tuyas.length > 0 && <section><div className="cabecera-grupo"><h2>Mascotas<small>{tuyas.length}</small></h2></div>{ultimas.length > 0 && <div className="lo-ultimo" aria-live="polite">{ultimas.map((e, i) => <p key={`${desde}-${i}`}>{e.texto}</p>)}</div>}<div className="habilidades">{tuyas.map((m) => <Tuya key={m.id} mundo={mundo} alCambiar={hacer} m={m} alCeder={() => setCeder(m)} />)}</div></section>}
      {recordadas.length > 0 && <section><h2>Mascotas que recuerdas</h2><ul className="huellas">{recordadas.map((m, i) => <li key={i}>{m.nombre}, {ESPECIES[m.especie].nombre.toLowerCase()}, hasta {m.hasta}</li>)}</ul></section>}
      {ceder && (
        <Dialogo titulo={`¿Buscar otra familia para ${ceder.nombre}?`} alCerrar={() => setCeder(null)}>
          <p>Se irá de casa y no volverá. Te dolerá más cuanto más cariño os tengáis{favoritaDe(mundo, ceder) ? `, y a ${persona(mundo, favoritaDe(mundo, ceder)!).nombre} también` : ''}.</p>
          <div className="acciones">
            <button className="boton principal" onClick={() => { hacer(cederMascota(mundo, ceder.id)); setCeder(null); }}>Buscarle otra familia</button>
            <button className="boton suave" onClick={() => setCeder(null)}>Cancelar</button>
          </div>
        </Dialogo>
      )}
    </>
  );
}

export function Mascotas({ mundo, alCambiar, alVerlas }: Props & { alVerlas: () => void }) {
  const [ver, setVer] = useState<Especie | null>(null), [categoria, setCategoria] = useState<CategoriaMascota | null>(null), [via, setVia] = useState<'compra' | 'adopcion'>('compra'), [animal, setAnimal] = useState<AnimalRefugio | null>(null);
  const { tuyas } = mundo.datos.mascotas, viva = !protagonista(mundo).fallecimiento, menor = edadDe(mundo, protagonista(mundo)) < 18;
  const impide = (id: Especie) => { const x = motivoNoAdoptar(mundo, id, 'compra', ESPECIES[id].razas.reduce((a, b) => (b.precio < a.precio ? b : a)).nombre); return x?.startsWith('Necesitas') && !x.startsWith('Necesitas una casa') ? null : x; };
  const comun = IDS_ESPECIE.map(impide), motivo = comun.every((m) => m && m === comun[0]) ? comun[0] : null;
  return (
    <>
      {tuyas.length > 0 && <section><h2>En casa</h2><p className="tranquilo">{tuyas.map((m) => m.nombre).join(', ').replace(/, ([^,]*)$/, ' y $1')} {tuyas.length > 1 ? 'viven' : 'vive'} contigo. {tuyas.length > 1 ? 'Las' : 'La'} cuidas desde Gente, en Familia.</p><div className="opciones antes"><button className="boton" onClick={alVerlas}>Ir con {tuyas.length > 1 ? 'tus mascotas' : tuyas[0]!.nombre}</button></div></section>}
      {viva && (
        <section>
          <h2>Una mascota nueva</h2>
          {motivo ? <p className="tranquilo">{motivo}.</p> : (
            <>
              <p className="tranquilo">{menor ? 'Tu familia tiene la última palabra. Cuanto más trabajo dé, más difícil será convencerla.' : `Puedes tener hasta ${MAXIMO_MASCOTAS}. La comida y los cuidados de cada día se pagan solos una vez al año.`}</p>
              <div className="vias" role="group" aria-label="Cómo conseguirla">
                <button aria-pressed={via === 'compra'} onClick={() => setVia('compra')}><strong>{menor ? 'Pedir una en casa' : 'Comprar'}</strong><small>Eliges el animal y la raza</small></button>
                <button aria-pressed={via === 'adopcion'} onClick={() => setVia('adopcion')}><strong>Adoptar</strong><small>Animales que esperan casa</small></button>
              </div>
              {via === 'adopcion' ? <Protectora mundo={mundo} alVer={setAnimal} /> : !categoria ? (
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
                      const e = ESPECIES[id], coste = Math.min(...e.razas.map((r) => costeMascota(mundo, id, 'compra', r.nombre)));
                      return <Fila key={id} dibujo={<Bicho especie={id} />} titulo={e.nombre} detalle={[e.razas.length > 1 && `${e.razas.length} razas o variedades`, `Suele vivir ${e.vida} años`, e.rara >= 0.7 ? 'Muy difícil de encontrar' : e.rara >= 0.3 ? 'No siempre hay' : null].filter(Boolean).join('. ')} precio={menor ? undefined : `Desde ${enMoneda(mundo, coste)}`} motivo={impide(id)} boton="Ver" etiqueta={`Ver ${e.nombre.toLowerCase()}`} alPulsar={() => setVer(id)} />;
                    })}
                  </ul>
                </>
              )}
            </>
          )}
        </section>
      )}
      {ver && <Llegada mundo={mundo} alCambiar={alCambiar} especie={ver} alCerrar={() => setVer(null)} />}
      {animal && <Acogida mundo={mundo} alCambiar={alCambiar} animal={animal} alCerrar={() => setAnimal(null)} />}
    </>
  );
}
