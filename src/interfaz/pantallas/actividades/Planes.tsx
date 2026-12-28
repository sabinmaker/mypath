import { useState } from 'react';
import { aparecido } from '../../../datos/epocas';
import { CATEGORIAS_PLAN, esGrupo, GRUPOS, PLANES, planPorId, type CategoriaPlan, type FichaPlan, type Grupo } from '../../../datos/planes';
import { SITIOS } from '../../../datos/sitios';
import { edadDe, persona, protagonista } from '../../../motor/consultas';
import type { Mundo } from '../../../motor/tipos';
import { GALA } from '../../../datos/gala';
import { hacerPlan, irDeGala } from '../../../sistemas';
import { costeGala, motivoNoGala, organizas } from '../../../sistemas/gala';
import { enMoneda } from '../../../sistemas/textos';
import { costeEnergia, vecesHecho } from '../../../sistemas/energia';
import { acompanantes, companiaDe, costePlan, motivoNoPlan, reqPlan } from '../../../sistemas/ocio';
import { esHabitual, sitiosCerrados, tusSitios } from '../../../sistemas/sitios';
import { etiqueta, vinculoCon } from '../../../sistemas/vinculos';
import { Hitos } from '../Pasado';
import { Partidas } from './Partidas';
import { Fila, Gasto, gratis } from './piezas';
import { Estampa } from '../../Estampa';
import { DE_CATEGORIA_PLAN, DE_PLAN, DE_SITIO } from '../../estampas/tablas';

interface Props { mundo: Mundo; alCambiar: (mundo: Mundo) => void; alAbrirPersona: (id: string) => void }

/** Los sitios a los que vas a menudo y quién hay en ellos. */
function Sitios({ mundo, alAbrirPersona }: Props) {
  const tuyos = tusSitios(mundo).filter(esHabitual), cerrados = sitiosCerrados(mundo);
  if (!tuyos.length && !cerrados.length) return null;
  return (
    <section className="sitios">
      <h2>Tus sitios de siempre</h2>
      {tuyos.length > 0 ? <ul className="listado">
        {tuyos.map((s) => (
          <li key={s.id} className="con-dibujo"><Estampa de={DE_SITIO[s.tipo]!} /><div>
            <strong>{s.nombre}</strong>
            <small>{SITIOS[s.tipo].nombre}, vas desde {s.desde}. {s.marcha < 28 ? 'Últimamente se ve muy vacío' : s.marcha > 75 ? 'Siempre está lleno' : 'Va tirando bien'}{s.nivel === 3 ? ', y lo han dejado precioso' : ''}.</small>
            {s.gente.some((x) => vinculoCon(mundo, x.id)) ? <div className="fichas">{s.gente.filter((x) => vinculoCon(mundo, x.id)).map((x) => <button key={x.id} onClick={() => alAbrirPersona(x.id)}>{persona(mundo, x.id).nombre}<small>{x.id === s.dueno ? 'lo lleva' : x.papel === 'personal' ? 'trabaja aquí' : 'viene a menudo'}</small></button>)}</div> : <small>Hace tiempo que no vas.</small>}
            {s.historia.length > 0 && <details><summary>Lo que ha pasado aquí</summary><Hitos hitos={s.historia} /></details>}
          </div></li>
        ))}
      </ul> : <p className="tranquilo">Ahora mismo no tienes ninguno abierto en tu ciudad.</p>}
      {cerrados.length > 0 && <p className="nota">Ya no están: {cerrados.map((s) => `${s.nombre} (${s.cierre})`).join(', ')}.</p>}
    </section>
  );
}

export function Planes(props: Props) {
  const { mundo, alCambiar } = props, yo = protagonista(mundo), edad = edadDe(mundo, yo);
  const [con, setCon] = useState(''), [invita, setInvita] = useState(false), [elegida, setCategoria] = useState<CategoriaPlan | null>(null);
  const posibles = PLANES.filter((p) => aparecido('plan', p.id, mundo.anio) && edad >= p.edad[0] && edad <= p.edad[1]);
  const categorias = (Object.keys(CATEGORIAS_PLAN) as CategoriaPlan[]).filter((c) => posibles.some((p) => p.categoria === c));
  const categoria = elegida && categorias.includes(elegida) ? elegida : categorias.includes('cultura') ? 'cultura' : categorias[0];
  const gente = companiaDe(mundo), grupos = (Object.keys(GRUPOS) as Grupo[]).filter((g) => g !== 'grupo:companeros' && posibles.some((p) => acompanantes(mundo, p.id, g).length > 1));
  const quien = gente.includes(con) || (esGrupo(con) && grupos.includes(con)) ? con : null;
  const fila = (p: FichaPlan) => {
    const van = acompanantes(mundo, p.id, quien).length, pago = invita && !!quien, hecho = vecesHecho(mundo, `plan:${p.id}`), boton = hecho ? 'Repetir' : 'Hacerlo';
    return <Fila key={p.id} dibujo={<Estampa de={DE_PLAN(p.id)} />} titulo={p.nombre} detalle={[p.detalle, quien && esGrupo(quien) && van > 1 && `Seréis ${van + 1}`].filter(Boolean).join('. ') || undefined} precio={p.id === 'fiesta' ? 'Según el sitio' : gratis(mundo, costePlan(mundo, p.id, quien, pago))} gasto={<Gasto mundo={mundo} energia={costeEnergia(mundo, reqPlan(mundo, p.id, quien, pago))} />}
      motivo={motivoNoPlan(mundo, p.id, quien, pago)} boton={boton} etiqueta={`${p.nombre}: ${boton.toLowerCase()}`} alPulsar={() => alCambiar(hacerPlan(mundo, p.id, quien, pago && !planPorId(p.id).organiza))} />;
  };
  return (
    <>
      {!yo.fallecimiento && edad >= 5 && (
        <section>
          <h2>¿Qué te apetece?</h2>
          <label className="campo con-quien"><span>Compañía</span>
            <select value={quien ?? ''} onChange={(e) => setCon(e.target.value)}>
              <option value="">Por tu cuenta</option>
              {grupos.map((g) => <option key={g} value={g}>{GRUPOS[g].nombre}</option>)}
              {gente.map((id) => <option key={id} value={id}>Con {persona(mundo, id).nombre}, tu {etiqueta(mundo, id)}</option>)}
            </select>
          </label>
          {quien && edad >= 18 && <label className="casilla"><input type="checkbox" checked={invita} onChange={(e) => setInvita(e.target.checked)} />Invito yo</label>}
          <div className="fichas" role="group" aria-label="Tipo de plan">
            {categorias.map((c) => <button key={c} aria-pressed={c === categoria} onClick={() => setCategoria(c)}><Estampa de={DE_CATEGORIA_PLAN[c]!} mini />{CATEGORIAS_PLAN[c]}</button>)}
          </div>
          <ul className="listado">
            {categoria === 'fiestas' && edad >= GALA.edad[0] && <Fila dibujo={<Estampa de="elegante" />} titulo={organizas(mundo) ? 'Organizar tu gala benéfica' : 'Ir a una gala benéfica'} detalle={organizas(mundo) ? 'La paga la Casa. Tú decides cómo sale' : 'Traje de noche, tres momentos y gente que no conoces'} precio={organizas(mundo) ? undefined : enMoneda(mundo, costeGala(mundo))} gasto={<Gasto mundo={mundo} energia={GALA.energia} />} motivo={motivoNoGala(mundo)} boton={organizas(mundo) ? 'Organizarla' : 'Ir'} etiqueta={organizas(mundo) ? 'Organizar tu gala benéfica' : 'Ir a una gala benéfica'} alPulsar={() => alCambiar(irDeGala(mundo))} />}
            {posibles.filter((p) => p.categoria === categoria).map(fila)}
          </ul>
        </section>
      )}
      <Partidas mundo={mundo} alCambiar={alCambiar} />
      <Sitios {...props} />
    </>
  );
}
