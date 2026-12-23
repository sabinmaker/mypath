import { Bird, Bug, Cat, Dog, Egg, Fish, PawPrint, PiggyBank, Rabbit, Rat, Squirrel, Turtle, Worm } from 'lucide-react';
import { useState } from 'react';
import { CATEGORIAS_MASCOTA, CUIDADOS, ESPECIES, IDS_ESPECIE, PERSONALIDADES, type CategoriaMascota, type Especie } from '../../../datos/mascotas';
import { edadDe, persona, protagonista } from '../../../motor/consultas';
import type { Mundo } from '../../../motor/tipos';
import { adoptarMascota, cederMascota, cuidarMascota } from '../../../sistemas';
import { vecesHecho } from '../../../sistemas/energia';
import { aqui } from '../../../sistemas/lugar';
import { costeCuidado, costeMascota, cuidadosDe, describirMascota, favoritaDe, MAXIMO_MASCOTAS, motivoNoAdoptar, motivoNoCuidar, type Mascota, type Via } from '../../../sistemas/mascotas';
import { enMoneda } from '../../../sistemas/textos';
import { Dialogo } from '../../Dialogo';
import { Medidor, palabra } from '../../Medidor';
import { Fila, Gasto, gratis, propio } from './piezas';

interface Props { mundo: Mundo; alCambiar: (mundo: Mundo) => void }
const ICONOS: Partial<Record<Especie, typeof Dog>> = { perro: Dog, gato: Cat, conejo: Rabbit, pajaro: Bird, loro: Bird, gallina: Egg, hamster: Rat, cobaya: Rat, chinchilla: Squirrel, huron: Squirrel, petauro: Squirrel, tortuga: Turtle, peces: Fish, ajolote: Fish, tarantula: Bug, serpiente: Worm, cerdito: PiggyBank };
const edad = (n: number) => (n === 0 ? 'menos de un año' : n === 1 ? '1 año' : `${n} años`);

function Tuya({ mundo, alCambiar, m, alCeder }: Props & { m: Mascota; alCeder: () => void }) {
  const Icono = ICONOS[m.especie] ?? PawPrint, viva = !protagonista(mundo).fallecimiento, fav = favoritaDe(mundo, m), p = PERSONALIDADES[m.personalidad];
  return (
    <div>
      <div className="mascota"><Icono aria-hidden size={30} strokeWidth={1.6} /><span><strong>{m.nombre}</strong><small>{describirMascota(m)}, {edad(m.edad)}. Suele vivir unos {ESPECIES[m.especie].vida}{m.edad > m.vida * 0.75 ? '. Se le nota la edad' : ''}</small></span></div>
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
          <button className="boton suave" onClick={alCeder} aria-label={`Buscar otra familia para ${m.nombre}`}>Buscarle otra familia</button>
        </div>
      )}
    </div>
  );
}

function Llegada({ mundo, alCambiar, especie, alCerrar }: Props & { especie: Especie; alCerrar: () => void }) {
  const e = ESPECIES[especie], [raza, setRaza] = useState(e.razas[0]!.nombre), menor = edadDe(mundo, protagonista(mundo)) < 18;
  const traer = (via: Via) => { alCambiar(adoptarMascota(mundo, especie, via, via === 'compra' ? raza : undefined)); alCerrar(); };
  const boton = (via: Via, texto: string) => {
    const motivo = motivoNoAdoptar(mundo, especie, via, raza);
    return <Fila titulo={texto} detalle={via === 'adopcion' ? 'De una protectora. Puede tener ya algún año' : 'De un criador responsable. Será una cría'} precio={menor ? undefined : gratis(mundo, costeMascota(mundo, especie, via, raza))} motivo={motivo} boton={menor ? 'Pedir' : via === 'adopcion' ? 'Adoptar' : 'Comprar'} etiqueta={`${menor ? 'Pedir' : via === 'adopcion' ? 'Adoptar' : 'Comprar'} ${e.uno}`} alPulsar={() => traer(via)} />;
  };
  return (
    <Dialogo titulo={e.nombre} alCerrar={alCerrar}>
      <p>Suele vivir {e.vida} años{menor ? '.' : ` y cuesta unos ${enMoneda(mundo, aqui(mundo, e.coste))} al año.`}{e.espacio ? ' Necesita una casa tuya con terreno.' : ''}</p>
      {!menor && e.razas.length > 1 && <label className="campo"><span>Raza o variedad, si la compras</span><select value={raza} onChange={(x) => setRaza(x.target.value)}>{e.razas.map((r) => <option key={r.nombre}>{r.nombre}</option>)}</select></label>}
      <ul className="listado">{e.adoptar !== null && boton('adopcion', 'Adoptar')}{(!menor || e.adoptar === null) && boton('compra', 'Comprar')}</ul>
      <div className="acciones"><button className="boton suave" onClick={alCerrar}>Volver</button></div>
    </Dialogo>
  );
}

export function Mascotas({ mundo, alCambiar }: Props) {
  const [ceder, setCeder] = useState<Mascota | null>(null), [ver, setVer] = useState<Especie | null>(null), [categoria, setCategoria] = useState<CategoriaMascota>('De casa');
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
              <div className="fichas" role="group" aria-label="Tipo de mascota">{CATEGORIAS_MASCOTA.map((c) => <button key={c} aria-pressed={categoria === c} onClick={() => setCategoria(c)}>{c}</button>)}</div>
              <ul className="listado">
                {IDS_ESPECIE.filter((id) => ESPECIES[id].categoria === categoria).map((id) => {
                  const e = ESPECIES[id], coste = costeMascota(mundo, id, e.adoptar === null ? 'compra' : 'adopcion');
                  return <Fila key={id} titulo={e.nombre} detalle={[`Suele vivir ${e.vida} años`, e.rara >= 0.7 ? 'Muy difícil de encontrar' : e.rara >= 0.3 ? 'No siempre hay' : null].filter(Boolean).join('. ')} precio={menor ? undefined : `Desde ${enMoneda(mundo, coste)}`} motivo={impide(id)} boton="Ver" etiqueta={`Ver ${e.nombre.toLowerCase()}`} alPulsar={() => setVer(id)} />;
                })}
              </ul>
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
