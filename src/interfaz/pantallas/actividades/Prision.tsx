import { ACCIONES_PRISION, type AccionPrision } from '../../../datos/prision';
import { RUTINAS, SALIR_ANTES, type Rutina } from '../../../datos/justicia';
import { persona } from '../../../motor/consultas';
import type { Mundo } from '../../../motor/tipos';
import { cambiarEscondite, cambiarRutina, hacerEnPrision, pedirVisita, volverAPrision } from '../../../sistemas';
import { delitoPorId } from '../../../sistemas/justicia';
import { costeEscondite, costeRecurso, motivoNoEscondite, motivoNoPrision, motivoNoVisita, probabilidadFuga, visitasPosibles } from '../../../sistemas/prision';
import { enMoneda } from '../../../sistemas/textos';
import { conPapel, etiqueta, vinculoCon } from '../../../sistemas/vinculos';
import { Medidor } from '../../Medidor';
import { Tarjeta } from '../../Tarjeta';
import { Fila, Gasto } from './piezas';
import { Estampa } from '../../Estampa';
import { DE_PRISION, DE_RUTINA } from '../../estampas/tablas';

interface Props { mundo: Mundo; alCambiar: (mundo: Mundo) => void; alAbrirPersona: (id: string) => void }
const anios = (n: number) => (n === 1 ? '1 año' : `${n} años`);
const fuga = (p: number) => (p >= 0.38 ? 'Puede salir bien' : p >= 0.2 ? 'Tienes algunas opciones' : 'Lo más probable es que salga mal');

function EnFuga({ mundo, alCambiar }: Props) {
  const f = mundo.datos.prision.fuga!;
  return (
    <section>
      <h2>Te están buscando</h2>
      <p className="situacion">Te fugaste cuando te quedaban {anios(f.quedaban)}. Mientras te busquen no puedes trabajar, estudiar ni mudarte. Cada año pueden encontrarte.</p>
      <ul className="listado">
        <Fila dibujo={<Estampa de={'casa'} />} titulo="Cambiar de escondite" detalle="La búsqueda se cierra dos años antes" precio={enMoneda(mundo, costeEscondite(mundo))} motivo={motivoNoEscondite(mundo)} boton="Cambiar" etiqueta="Cambiar de escondite" alPulsar={() => alCambiar(cambiarEscondite(mundo))} />
        <Fila dibujo={<Estampa de={'placa'} />} titulo="Entregarte" detalle={`Vuelves a prisión, con ${anios(f.quedaban + 1)} por delante. Es menos que si te encuentran`} motivo={null} boton="Entregarte" etiqueta="Entregarte y volver a prisión" alPulsar={() => alCambiar(volverAPrision(mundo))} />
      </ul>
    </section>
  );
}

export function Prision(props: Props) {
  const { mundo, alCambiar, alAbrirPersona } = props, c = mundo.datos.justicia.condena, d = mundo.datos.prision;
  if (!c) return d.fuga ? <EnFuga {...props} /> : null;
  const quedan = Math.max(0, c.hasta - mundo.anio), total = c.hasta - c.desde, antes = c.desde + Math.ceil(total * SALIR_ANTES.parte);
  const gente = conPapel(mundo, 'celda').sort((a, b) => vinculoCon(mundo, b)!.cercania - vinculoCon(mundo, a)!.cercania), visitas = visitasPosibles(mundo);
  const acciones = (Object.keys(ACCIONES_PRISION) as AccionPrision[]).filter((q) => !(ACCIONES_PRISION[q].adultos && c.centro === 'menores') && ((q !== 'enfrentarse' && q !== 'paces') || d.enemigo) && (q !== 'fuga' || d.plan > 0));
  const enemigo = d.enemigo && mundo.personas[d.enemigo] ? persona(mundo, d.enemigo).nombre : '';
  return (
    <>
      <section>
        <h2>{c.centro === 'menores' ? 'Estás en un centro de menores' : 'Estás en prisión'}</h2>
        <p className="situacion">Condena por {delitoPorId(c.delito).nombre.toLowerCase()}. Sales en {c.hasta}{quedan ? `, dentro de ${anios(quedan)}` : ''}.{total >= 2 && antes < c.hasta ? ` Con buena conducta podrías salir en ${Math.max(antes, mundo.anio + 1)}.` : ''}</p>
        <Medidor nombre="Conducta" valor={c.conducta} texto={c.conducta >= SALIR_ANTES.conducta ? 'Buena' : c.conducta >= 40 ? 'Normal' : 'Mala'} />
        <Medidor nombre="Respeto" valor={d.respeto} texto={d.respeto >= 60 ? 'Te respetan' : d.respeto >= 30 ? 'Pasas sin llamar la atención' : 'Se meten contigo'} />
        <div className="elecciones antes" role="group" aria-label="Cómo pasas los días">
          {(Object.keys(RUTINAS) as Rutina[]).map((r) => <button key={r} aria-pressed={c.rutina === r} onClick={() => alCambiar(cambiarRutina(mundo, r))}><Estampa de={DE_RUTINA[r]!} /><strong>{RUTINAS[r].nombre}</strong><small>{RUTINAS[r].detalle}</small></button>)}
        </div>
      </section>
      <section>
        <h2>Aquí dentro</h2>
        {enemigo && <p className="situacion">{enemigo} va a por ti.</p>}
        <ul className="listado">
          {acciones.map((q) => <Fila key={q} dibujo={<Estampa de={DE_PRISION[q]!} />} titulo={q === 'paces' ? `Hacer las paces con ${enemigo}` : q === 'enfrentarse' ? `Plantar cara a ${enemigo}` : ACCIONES_PRISION[q].nombre} detalle={q === 'fuga' ? `${ACCIONES_PRISION.fuga.detalle}. ${fuga(probabilidadFuga(mundo))}` : q === 'plan' && d.plan ? `Lo tienes pensado al ${d.plan} %` : ACCIONES_PRISION[q].detalle} {...(q === 'recurso' && { precio: enMoneda(mundo, costeRecurso(mundo)) })} gasto={<Gasto mundo={mundo} energia={ACCIONES_PRISION[q].energia} />} motivo={motivoNoPrision(mundo, q)} boton={q === 'fuga' ? 'Intentarlo' : 'Hacerlo'} etiqueta={ACCIONES_PRISION[q].nombre} alPulsar={() => alCambiar(hacerEnPrision(mundo, q))} />)}
        </ul>
      </section>
      {gente.length > 0 && <section><h2>Con quién compartes esto</h2><div className="filas">{gente.map((id) => <Tarjeta key={id} mundo={mundo} id={id} alAbrir={alAbrirPersona} fila />)}</div></section>}
      <section>
        <h2>Visitas</h2>
        {visitas.length ? <ul className="listado">{visitas.map((id) => <Fila key={id} titulo={persona(mundo, id).nombre} detalle={`Tu ${etiqueta(mundo, id)}`} motivo={motivoNoVisita(mundo, id)} boton="Pedirle que venga" etiqueta={`Pedir a ${persona(mundo, id).nombre} que venga a verte`} alPulsar={() => alCambiar(pedirVisita(mundo, id))} />)}</ul> : <p className="tranquilo">Ahora mismo no hay nadie que pueda venir a verte.</p>}
      </section>
    </>
  );
}
