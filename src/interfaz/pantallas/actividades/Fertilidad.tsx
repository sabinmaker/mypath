import { useState } from 'react';
import { ASISTIDA, MEJORAS, NIVELES_FERTILIDAD, type Asistida, type Mejora } from '../../../datos/fertilidad';
import { edadDe, persona, protagonista } from '../../../motor/consultas';
import type { Mundo } from '../../../motor/tipos';
import { congelar, mejorarFertilidad, operarseFertilidad, ponerseLarga, probarAsistida, pruebaFertilidad, revertirOperacion } from '../../../sistemas';
import { conviviente } from '../../../sistemas/dinero';
import { costeAsistida, costeFertil, exitoAsistida, fertilDe, fertilidadDe, llevaLarga, motivoNoAsistida, motivoNoCongelar, motivoNoLarga, motivoNoMejorar, motivoNoOperarFertil, motivoNoPruebaFertil, motivoNoRevertir, nivelFertilidad, planAsistida, seSabe } from '../../../sistemas/fertilidad';
import { aqui } from '../../../sistemas/lugar';
import { enMoneda } from '../../../sistemas/textos';
import { esMiPareja } from '../../../sistemas/vinculos';
import { Dialogo } from '../../Dialogo';
import { Estampa } from '../../Estampa';
import { Medidor } from '../../Medidor';
import { Fila } from './piezas';

interface Props { mundo: Mundo; alCambiar: (m: Mundo) => void }
const probable = (p: number) => (p >= 0.45 ? 'Bastante probable' : p >= 0.28 ? 'Puede salir' : p >= 0.12 ? 'Difícil' : 'Muy difícil');

/** Lo que se sabe de cada uno. Sin prueba, no se sabe nada. */
function Cuanta({ mundo, id, nombre }: { mundo: Mundo; id: string; nombre: string }) {
  if (!seSabe(mundo, id)) return <p className="tranquilo">{nombre}: sin prueba, no se sabe.</p>;
  const x = fertilidadDe(mundo, id);
  return <Medidor nombre={nombre} valor={Math.round(x * 100)} texto={NIVELES_FERTILIDAD[nivelFertilidad(x)]!} />;
}

export function Fertilidad({ mundo, alCambiar }: Props) {
  const yo = protagonista(mundo), junto = conviviente(mundo), pareja = junto && esMiPareja(mundo, junto) ? persona(mundo, junto) : null, d = fertilDe(mundo), mujer = yo.sexo === 'mujer';
  const [donante, setDonante] = useState(false), [guardado, setGuardado] = useState(false), [operar, setOperar] = useState(false);
  if (edadDe(mundo, yo) < 18) return <section><h2>Fertilidad</h2><p className="tranquilo">Esta consulta es a partir de los 18 años.</p></section>;
  const $ = (n: number) => (n ? enMoneda(mundo, n) : 'Gratis'), larga = motivoNoLarga(mundo), plan = planAsistida(mundo), ajeno = donante || !!plan?.faltaDonante;
  return (
    <>
      <section>
        <h2>Tu fertilidad</h2>
        <p className="tranquilo">La prueba es voluntaria. Para tener un hijo cuenta la de los dos, y baja con la edad.</p>
        <div className="medidores dos"><Cuanta mundo={mundo} id={yo.id} nombre="Tú" />{pareja && <Cuanta mundo={mundo} id={pareja.id} nombre={pareja.nombre} />}</div>
        <ul className="listado">
          <Fila dibujo={<Estampa de="gota" />} titulo="Hacerte la prueba" detalle="Te dice cómo es ahora" precio={$(costeFertil(mundo, 'prueba'))} motivo={motivoNoPruebaFertil(mundo, yo.id)} boton="Hacerla" etiqueta="Hacerte la prueba de fertilidad" alPulsar={() => alCambiar(pruebaFertilidad(mundo, yo.id))} />
          {pareja && <Fila dibujo={<Estampa de="gota" />} titulo={`Prueba de ${pareja.nombre}`} detalle="La suya también cuenta" precio={$(costeFertil(mundo, 'prueba'))} motivo={motivoNoPruebaFertil(mundo, pareja.id)} boton="Hacerla" etiqueta={`Prueba de fertilidad de ${pareja.nombre}`} alPulsar={() => alCambiar(pruebaFertilidad(mundo, pareja.id))} />}
          {seSabe(mundo, yo.id) && (Object.keys(MEJORAS) as Mejora[]).map((k) => <Fila key={k} dibujo={<Estampa de={k === 'vida' ? 'paseo' : 'pastillas'} />} titulo={MEJORAS[k].nombre} detalle={MEJORAS[k].detalle} precio={$(aqui(mundo, MEJORAS[k].coste))} motivo={motivoNoMejorar(mundo, k)} boton="Empezar" etiqueta={`Empezar: ${MEJORAS[k].nombre.toLowerCase()}`} alPulsar={() => alCambiar(mejorarFertilidad(mundo, k))} />)}
        </ul>
      </section>
      <section>
        <h2>Para no tener hijos ahora, o nunca</h2>
        <ul className="listado">
          {larga !== false && <Fila dibujo={<Estampa de="calendario" />} titulo="Anticonceptivo de larga duración" detalle={llevaLarga(mundo) ? `Hace efecto hasta ${d.larga}` : 'Dura cinco años y se puede quitar'} precio={llevaLarga(mundo) ? 'Gratis' : $(costeFertil(mundo, 'larga'))} motivo={larga} boton={llevaLarga(mundo) ? 'Quitar' : 'Poner'} etiqueta={llevaLarga(mundo) ? 'Quitar el anticonceptivo' : 'Poner el anticonceptivo'} alPulsar={() => alCambiar(ponerseLarga(mundo, !llevaLarga(mundo)))} />}
          {d.operado === null
            ? <Fila dibujo={<Estampa de="hospital" />} titulo="Operarte para no tener hijos" detalle="Para siempre, o casi" precio={$(costeFertil(mundo, 'operarse'))} motivo={motivoNoOperarFertil(mundo)} boton="Operarte" etiqueta="Operarte para no tener hijos" alPulsar={() => setOperar(true)} />
            : <Fila dibujo={<Estampa de="hospital" />} titulo="Volver a poder tener hijos" detalle={`Te operaste en ${d.operado}. No siempre funciona`} precio={$(costeFertil(mundo, 'revertir'))} motivo={motivoNoRevertir(mundo)} boton="Intentarlo" etiqueta="Intentar volver a poder tener hijos" alPulsar={() => alCambiar(revertirOperacion(mundo))} />}
          <Fila dibujo={<Estampa de="reloj" />} titulo={mujer ? 'Congelar óvulos' : 'Congelar esperma'} detalle={d.congelado ? `Guardado en ${d.congelado.anio}, con ${d.congelado.edad} años` : 'Para más adelante, con la edad de hoy'} precio={$(costeFertil(mundo, mujer ? 'ovulos' : 'esperma'))} motivo={motivoNoCongelar(mundo)} boton="Congelar" etiqueta={mujer ? 'Congelar óvulos' : 'Congelar esperma'} alPulsar={() => alCambiar(congelar(mundo))} />
        </ul>
      </section>
      <section>
        <h2>Reproducción asistida</h2>
        {!plan ? <p className="tranquilo">Hace falta que uno de los dos pueda llevar el embarazo. También podéis adoptar, desde Gente.</p> : <>
          <p className="tranquilo">{plan.con ? `El embarazo lo llevaría ${plan.madre.id === yo.id ? 'tú' : plan.madre.nombre}.`.replace('lo llevaría tú', 'lo llevarías tú') : 'Puedes hacerlo por tu cuenta, con un donante.'} Hasta dos intentos al año.</p>
          {!plan.faltaDonante && <label className="casilla"><input type="checkbox" checked={donante} onChange={(e) => setDonante(e.target.checked)} /><span>Con donante: sustituye a quien más le cueste</span></label>}
          {d.congelado && <label className="casilla"><input type="checkbox" checked={guardado} onChange={(e) => setGuardado(e.target.checked)} /><span>Usar lo que congelaste con {d.congelado.edad} años</span></label>}
          <ul className="listado">{(Object.keys(ASISTIDA) as Asistida[]).map((k) => <Fila key={k} dibujo={<Estampa de={k === 'invitro' ? 'adn' : 'frasco'} />} titulo={ASISTIDA[k].nombre} detalle={`${ASISTIDA[k].detalle}. ${probable(exitoAsistida(mundo, k, donante, guardado))}`} precio={$(costeAsistida(mundo, k, ajeno))} motivo={motivoNoAsistida(mundo, k, donante)} boton="Probar" etiqueta={`Probar: ${ASISTIDA[k].nombre.toLowerCase()}`} alPulsar={() => alCambiar(probarAsistida(mundo, k, donante, guardado))} />)}</ul>
        </>}
      </section>
      {operar && (
        <Dialogo titulo="¿Operarte para no tener hijos?" alCerrar={() => setOperar(false)}>
          <p>Se puede intentar deshacer más adelante, pero no siempre funciona.</p>
          <div className="acciones">
            <button className="boton principal" onClick={() => { setOperar(false); alCambiar(operarseFertilidad(mundo)); }}>Operarte</button>
            <button className="boton suave" onClick={() => setOperar(false)}>Ahora no</button>
          </div>
        </Dialogo>
      )}
    </>
  );
}
