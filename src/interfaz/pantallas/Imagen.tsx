import { useState } from 'react';
import { CAMBIOS, ESTILOS, GAFAS, PELOS, PRENDAS, type Estilo, type Pelo } from '../../datos/aspecto';
import { BARBAS, type Barba } from '../../datos/peinados';
import { edadDe, protagonista } from '../../motor/consultas';
import type { Mundo } from '../../motor/tipos';
import { cambiarImagen } from '../../sistemas';
import { aparienciaDe, conCambio, costeCambio, motivoNoCambiar, type Cambio } from '../../sistemas/apariencia';
import { imagenA } from '../../sistemas/aspecto';
import { enMoneda } from '../../sistemas/textos';
import { Eleccion, Peinados } from '../Controles';
import { Medidor, palabra } from '../Medidor';
import { Opciones } from '../Opciones';
import { CIRUGIA, TATUAJE } from '../../datos/identidad';
import { Foto } from '../Retrato';
import { peinadoVisto } from '../retratos/pose';
import { Cirugias, Tatuajes } from './Identidad';

type Sala = 'pelo' | 'ropa' | 'tatuajes' | 'cirugia';
const SALAS: [Sala, string][] = [['pelo', 'Peluquería'], ['ropa', 'Ropa'], ['tatuajes', 'Tatuajes'], ['cirugia', 'Cirugía']];
const DESDE = { tatuajes: TATUAJE.edad, cirugia: CIRUGIA.edad };

/** El edificio Imagen: arriba el espejo, y debajo cada sala. Lo que se prueba se ve antes de pagarlo. */
export function Imagen({ mundo, alCambiar }: { mundo: Mundo; alCambiar: (m: Mundo) => void }) {
  const yo = protagonista(mundo), edad = edadDe(mundo, yo), a = mundo.datos.aspecto[yo.id]!, ahora = { ...imagenA(a, edad), peinado: peinadoVisto(a, yo.sexo, edad) };
  const [cambio, setCambio] = useState<Cambio>({}), [sala, setSala] = useState<Sala>('pelo'), probando = sala === 'pelo' || sala === 'ropa';
  const previsto = conCambio(a, edad, cambio), i = { ...imagenA(previsto, edad), peinado: peinadoVisto(previsto, yo.sexo, edad) }, estilo = ESTILOS[i.estilo];
  // Volver a lo que ya se lleva no es un cambio.
  const poner = (c: Cambio) => {
    const n: Cambio = { ...cambio, ...c };
    if (n.ropa === undefined) delete n.ropa;
    if (n.peinado === ahora.peinado) delete n.peinado;
    if (n.pelo === (ahora.tenido ? ahora.pelo : 'natural')) delete n.pelo;
    if (n.barba === ahora.barba) delete n.barba;
    if (n.gafas === ahora.gafas) delete n.gafas;
    if (n.estilo === ahora.estilo) delete n.estilo;
    setCambio(n);
  };
  const prenda = i.ropa?.prenda ?? estilo.prendas[yo.sexo][0]!, tela = i.ropa?.tela ?? estilo.telas[0]!;
  const nada = Object.keys(cambio).length === 0, motivo = nada ? null : motivoNoCambiar(mundo, cambio), coste = costeCambio(mundo, cambio), puede = (k: keyof typeof CAMBIOS) => edad >= CAMBIOS[k].edad;
  const apariencia = aparienciaDe(mundo, yo.id);
  if (yo.fallecimiento) return null;
  return (
    <section className="imagen">
      <h2>Tu imagen</h2>
      <div className="grandes"><Opciones nombre="Salas" valor={sala} opciones={SALAS} alElegir={setSala} /></div>
      {!puede('peinado') && probando ? <p className="tranquilo">De momento te visten y te peinan en casa. A los {CAMBIOS.peinado.edad} años podrás empezar a elegir.</p> : (
        <>
          <div className="probador">
            <div className="espejo" aria-hidden><Foto aspecto={previsto} sexo={yo.sexo} edad={edad} tamano="grande" elegido /></div>
            <div>
              <Medidor nombre="Apariencia" valor={apariencia} texto={palabra(apariencia, ['Muy alta', 'Alta', 'Media', 'Baja'])} />
              {(probando || !nada) && <p>{nada ? 'Prueba lo que quieras. No cambia nada hasta que lo confirmes.' : coste ? `Este cambio cuesta ${enMoneda(mundo, coste)}.` : 'Lo paga tu familia.'}</p>}
              {motivo && <p className="impide">{motivo}</p>}
              {(probando || !nada) && <div className="opciones">
                <button className="boton principal" disabled={nada || !!motivo} onClick={() => { alCambiar(cambiarImagen(mundo, cambio)); setCambio({}); }}>Cambiar de imagen</button>
                {!nada && <button className="boton suave" onClick={() => setCambio({})}>Deshacer</button>}
              </div>}
            </div>
          </div>
          {(sala === 'tatuajes' || sala === 'cirugia') && (edad < DESDE[sala] ? <p className="tranquilo">Podrás hacerlo a partir de los {DESDE[sala]} años.</p> : <div className="identidad">{sala === 'tatuajes' ? <Tatuajes mundo={mundo} alCambiar={alCambiar} /> : <Cirugias mundo={mundo} alCambiar={alCambiar} />}</div>)}
          {probando && <div className="campos-aspecto">
            {sala === 'ropa' && <><Eleccion titulo="Estilo de vestir" lista={Object.entries(ESTILOS).map(([valor, x]) => ({ valor: valor as Estilo, nombre: x.nombre }))} valor={i.estilo} alElegir={(x) => poner({ estilo: x!, ropa: undefined })} />
            <Eleccion titulo="Prenda" lista={estilo.prendas[yo.sexo].map((valor) => ({ valor, nombre: PRENDAS[valor] }))} valor={i.ropa?.prenda} alElegir={(x) => poner({ ropa: { prenda: x!, tela } })} />
            <Eleccion titulo="Color de la ropa" lista={estilo.telas.map((valor, n) => ({ valor, nombre: `Color ${n + 1}`, color: valor }))} valor={i.ropa?.tela} alElegir={(x) => poner({ ropa: { prenda, tela: x! } })} />
            {puede('gafas') && <Eleccion titulo="Gafas" lista={GAFAS.map((nombre, valor) => ({ valor, nombre }))} valor={i.gafas} alElegir={(x) => poner({ gafas: x! })} />}</>}
            {sala === 'pelo' && <>
            <Peinados aspecto={{ ...previsto, pelo: i.pelo }} sexo={yo.sexo} edad={edad} valor={i.peinado} alElegir={(peinado) => poner({ peinado })} />
            {puede('pelo') ? (
              <div className="con-natural">
                <Eleccion titulo="Color de pelo" lista={Object.entries(PELOS).map(([valor, x]) => ({ valor: valor as Pelo, nombre: x.nombre, color: x.color }))} valor={i.pelo} alElegir={(x) => poner({ pelo: x === a.pelo ? 'natural' : x! })} />
                {i.tenido && <button className="boton suave" onClick={() => poner({ pelo: 'natural' })}>Volver a mi color</button>}
              </div>
            ) : <p className="tranquilo">Podrás teñirte el pelo a partir de los {CAMBIOS.pelo.edad} años.</p>}
            {yo.sexo === 'hombre' && puede('barba') && <Eleccion titulo="Barba" lista={Object.entries(BARBAS).map(([valor, x]) => ({ valor: valor as Barba, nombre: x.nombre }))} valor={i.barba} alElegir={(x) => poner({ barba: x! })} />}
            </>}
          </div>}
        </>
      )}
    </section>
  );
}
