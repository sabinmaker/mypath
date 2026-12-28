import { useState } from 'react';
import { CATEGORIAS_DELITO, DELITOS, ES_GOLPE, GRAVEDAD, MODOS, type CategoriaDelito, type Delito, type Modo, type Objetivo } from '../../../datos/justicia';
import { edadDe, persona, protagonista } from '../../../motor/consultas';
import type { Mundo } from '../../../motor/tipos';
import { cometerDelito, entregarse, moverBotin } from '../../../sistemas';
import { antecedentesDe } from '../../../sistemas/ausencia';
import { complicesPosibles, delitoPorId, justiciaAqui, motivoNoBotin, manaDelito, motivoNoDelito, oficioGolpes, policiaAtenta, probabilidadComplice, valeBotin, victimasPosibles, type ResultadoJuicio, type Sentencia } from '../../../sistemas/justicia';
import { paisDe } from '../../../sistemas/lugar';
import { enMoneda } from '../../../sistemas/textos';
import { etiqueta, vinculoCon } from '../../../sistemas/vinculos';
import { Dialogo } from '../../Dialogo';
import { Opciones } from '../../Opciones';
import { Banda } from './Banda';
import { Demandas } from './Demandas';
import { Fila } from './piezas';
import { Prision } from './Prision';
import { Estampa } from '../../Estampa';
import { DE_DELITO } from '../../estampas/tablas';

interface Props { mundo: Mundo; alCambiar: (mundo: Mundo) => void; alAbrirPersona: (id: string) => void }

const anios = (n: number) => (n === 1 ? '1 año' : `${n} años`);
const RESULTADO: Record<ResultadoJuicio, string> = { absuelto: 'Te absolvieron', multa: 'Multa', comunitarios: 'Trabajos para la comunidad', suspendida: 'Condena sin entrar en prisión', prision: 'Prisión', menores: 'Centro de menores' };
const pena = (s: Sentencia) => [RESULTADO[s.resultado] + (s.anios ? `, ${anios(s.anios)}` : ''), s.resultado === 'absuelto' && `con ${s.abogado}`].filter(Boolean).join(' ');
const OBJETIVO: Record<Objetivo, string> = { azar: 'Al azar', conocida: 'Elegir a alguien', empresa: 'Una empresa', bien: 'Al azar', nadie: '' };

/** Lo que puede pasar, dicho antes de hacerlo. */
function riesgo(mundo: Mundo, d: Delito) {
  const j = justiciaAqui(mundo), tope = Math.min(j.maxima, Math.round(d.prision[1] * (d.categoria === 'sustancias' ? j.sustancias : j.dureza)));
  return d.gravedad === 1 ? 'Si te descubren, lo normal es una multa. Si repites, puede haber prisión' : `Si te descubren, hasta ${anios(Math.max(1, tope))} de prisión`;
}

/** Una pista de lo fácil que es que te pillen, sin dar números: la suerte no se ve. */
function pista(mundo: Mundo, d: Delito) {
  const m = manaDelito(mundo, d), atenta = policiaAtenta(mundo);
  return `${m >= 0.45 ? 'Se te da muy bien no dejar rastro' : m >= 0.1 ? 'Se te da bien no dejar rastro' : m > -0.3 ? 'No se te da ni bien ni mal' : 'Se te da mal: dejas rastro'}.${atenta >= 2 ? ' Este año llevas demasiado y la policía está muy atenta.' : atenta >= 1.2 ? ' Por lo que llevas este año, la policía está más atenta.' : ''}`;
}

function Cometer({ mundo, alCambiar, delito: d, alCerrar }: Props & { delito: Delito; alCerrar: () => void }) {
  const gente = victimasPosibles(mundo), objetivos = d.objetivos.filter((o) => o !== 'conocida' || gente.length > 0);
  const [objetivo, setObjetivo] = useState<Objetivo>(objetivos[0] ?? 'azar'), [quien, setQuien] = useState(gente[0] ?? '');
  const enemigos = gente.filter((id) => vinculoCon(mundo, id)?.enemistad);
  const golpe = ES_GOLPE.has(d.categoria), [modo, setModo] = useState<Modo>('normal'), [con, setCon] = useState(''), ayudan = golpe ? complicesPosibles(mundo).filter((id) => objetivo !== 'conocida' || id !== quien) : [], va = ayudan.includes(con) ? con : '', querra = va ? probabilidadComplice(mundo, va, d) : 0;
  return (
    <Dialogo titulo={d.nombre} alCerrar={alCerrar}>
      <p>{riesgo(mundo, d)}. {d.gravedad > 1 ? 'También puede costarte el trabajo y a gente que quieres.' : 'Aunque nadie se entere, tú lo sabrás.'}</p>
      <p className="tranquilo antes">{pista(mundo, d)}</p>
      {objetivos.length > 1 && <Opciones nombre="A quién" valor={objetivo} opciones={objetivos.map((o): [Objetivo, string] => [o, OBJETIVO[o]])} alElegir={setObjetivo} />}
      {objetivo === 'conocida' && (
        <label className="campo antes"><span>Persona</span>
          <select value={quien} onChange={(e) => setQuien(e.target.value)}>{([['Con quien te llevas mal', enemigos], ['Los demás', gente.filter((id) => !enemigos.includes(id)).slice(0, 80)]] as [string, string[]][]).map(([titulo, ids]) => ids.length > 0 && <optgroup key={titulo} label={titulo}>{ids.map((id) => <option key={id} value={id}>{persona(mundo, id).nombre}, tu {etiqueta(mundo, id)}</option>)}</optgroup>)}</select>
        </label>
      )}
      {objetivo === 'conocida' && <p className="tranquilo antes">{d.personal ? d.id === 'homicidio' ? 'Si sale mal, sabrá que has sido tú.' : 'Sabrá que has sido tú, y eso puede traer cola.' : 'Puede que lo descubra, y eso puede traer cola.'}</p>}
      {golpe && (
        <>
          <h3 className="antes">Cuánto arriesgas</h3>
          <Opciones nombre="Cuánto arriesgas" valor={modo} opciones={(Object.keys(MODOS) as Modo[]).map((m): [Modo, string] => [m, MODOS[m].nombre])} alElegir={setModo} />
          {MODOS[modo].detalle && <p className="tranquilo antes">{MODOS[modo].detalle}.</p>}
          {ayudan.length > 0 && (
            <label className="campo antes"><span>Con quién vas</span>
              <select value={va} onChange={(e) => setCon(e.target.value)}><option value="">Sin nadie más</option>{ayudan.slice(0, 40).map((id) => <option key={id} value={id}>{persona(mundo, id).nombre}, tu {etiqueta(mundo, id)}</option>)}</select>
            </label>
          )}
          {va && <p className="tranquilo antes">{querra >= 0.55 ? 'Seguramente dirá que sí' : querra >= 0.25 ? 'Puede que diga que sí' : 'Lo más probable es que se niegue'}. Os repartís lo que saquéis, y algún día podría contarlo.</p>}
          {d.botin && <p className="tranquilo antes">No sacarás dinero al momento: tendrás que venderlo después.</p>}
        </>
      )}
      <div className="acciones">
        <button className="boton principal" disabled={!objetivos.length} onClick={() => { alCambiar(cometerDelito(mundo, d.id, objetivo, objetivo === 'conocida' ? quien : undefined, golpe ? { modo, ...(va && { con: va }) } : undefined)); alCerrar(); }}>Hacerlo</button>
        <button className="boton suave" onClick={alCerrar}>Mejor no</button>
      </div>
    </Dialogo>
  );
}

function Delitos(props: Props) {
  const { mundo, alAbrirPersona } = props, d = mundo.datos.justicia, yo = protagonista(mundo), pais = paisDe(mundo);
  const [categoria, setCategoria] = useState<CategoriaDelito>('robos'), [elegido, setElegido] = useState<Delito | null>(null);
  const quedan = antecedentesDe(mundo), libre = !d.condena && !yo.fallecimiento && edadDe(mundo, yo) >= 14;
  const ajenos = Object.entries(d.otros).filter(([id, x]) => vinculoCon(mundo, id) && !persona(mundo, id).fallecimiento && x.resultado !== 'absuelto').sort((a, b) => b[1].anio - a[1].anio);
  return (
    <>
      {quedan.length > 0 && (
        <section>
          <h2>Tus antecedentes</h2>
          <p className="tranquilo">Te cierran algunas puertas: ciertos empleos, permisos, cargos públicos y otros países.</p>
          <ul className="listado">{quedan.map((a, i) => <li key={i}><span><strong>{delitoPorId(a.delito).nombre}</strong><small>{GRAVEDAD[a.gravedad]}, en {a.anio}</small></span><span className="cifra"><b>Hasta {a.hasta}</b></span></li>)}</ul>
        </section>
      )}
      {d.botin.length > 0 && (
        <section>
          <h2>Lo que tienes escondido</h2>
          <p className="tranquilo">Recién robado se paga mal y se busca mucho. Si esperas al año que viene, vale más y es menos arriesgado.</p>
          <ul className="listado">{d.botin.map((b) => <li key={b.id}><span><strong>{b.que}</strong><small>Desde {b.anio}</small></span><span className="cifra"><b>{enMoneda(mundo, valeBotin(mundo, b))}</b></span><span className="opciones"><button className="boton" disabled={!!motivoNoBotin(mundo)} onClick={() => props.alCambiar(moverBotin(mundo, b.id, 'vender'))}>Vender</button><button className="boton suave" disabled={!!motivoNoBotin(mundo)} onClick={() => props.alCambiar(moverBotin(mundo, b.id, 'devolver'))}>Devolver</button></span></li>)}</ul>
        </section>
      )}
      {libre && d.casos.length > 0 && (
        <section>
          <h2>Lo que no se sabe</h2>
          <p className="tranquilo">Si te entregas, la condena será bastante más corta.</p>
          <ul className="listado">{d.casos.map((c) => <Fila key={c.id} dibujo={<Estampa de={DE_DELITO[delitoPorId(c.delito).categoria]!} />} titulo={delitoPorId(c.delito).nombre} detalle={`En ${c.anio}${c.complice && mundo.personas[c.complice] ? `, con ${persona(mundo, c.complice).nombre}` : ''}`} motivo={motivoNoBotin(mundo)} boton="Entregarte" etiqueta={`Entregarte por ${delitoPorId(c.delito).nombre.toLowerCase()}`} alPulsar={() => props.alCambiar(entregarse(mundo, c.id))} />)}</ul>
        </section>
      )}
      {libre && (
        <section>
          <h2>Saltarte la ley</h2>
          <p className="tranquilo">Lo que decidas tiene consecuencias, para ti y para los demás.{d.casos.length > 0 ? ` Hay ${d.casos.length === 1 ? 'algo que hiciste y que' : `${d.casos.length} cosas que hiciste y que`} todavía no se ha descubierto.` : ''}</p>
          <Opciones nombre="Tipo de delito" valor={categoria} opciones={Object.entries(CATEGORIAS_DELITO) as [CategoriaDelito, string][]} alElegir={setCategoria} />
          {ES_GOLPE.has(categoria) && d.golpes > 0 && <p className="tranquilo antes">{d.golpes === 1 ? 'Te ha salido bien un robo' : `Te han salido bien ${d.golpes} robos`}. {oficioGolpes(mundo) >= 0.06 ? 'Se te nota la experiencia.' : 'Algo has aprendido.'}</p>}
          <ul className="listado">
            {DELITOS.filter((x) => x.categoria === categoria && !x.oculto).map((x) => <Fila key={x.id} dibujo={<Estampa de={DE_DELITO[x.categoria]!} />} titulo={x.nombre} detalle={`${x.detalle}. ${riesgo(mundo, x)}`} precio={GRAVEDAD[x.gravedad]} motivo={motivoNoDelito(mundo, x)} boton="Elegir" etiqueta={`Elegir: ${x.nombre}`} alPulsar={() => setElegido(x)} />)}
          </ul>
        </section>
      )}
      {d.historial.length > 0 && (
        <section>
          <h2>Tus juicios</h2>
          <ul className="listado">{d.historial.toReversed().map((s, i) => <li key={i} className="con-dibujo"><Estampa de={DE_DELITO[delitoPorId(s.delito).categoria]!} /><span><strong>{delitoPorId(s.delito).nombre}</strong><small>{pena(s)}{s.multa ? `. Pagaste ${enMoneda(mundo, s.multa)}` : ''}</small></span><span className="cifra"><b>{s.anio}</b></span></li>)}</ul>
        </section>
      )}
      {ajenos.length > 0 && (
        <section>
          <h2>Gente que conoces</h2>
          <ul className="listado">{ajenos.slice(0, 8).map(([id, x]) => <li key={id} className="con-dibujo"><Estampa de={DE_DELITO[delitoPorId(x.delito).categoria]!} /><span><strong>{persona(mundo, id).nombre}, tu {etiqueta(mundo, id)}</strong><small>{delitoPorId(x.delito).categoria === 'graves' ? 'Un delito muy grave' : CATEGORIAS_DELITO[delitoPorId(x.delito).categoria]}. {x.hasta > mundo.anio ? `En prisión hasta ${x.hasta}` : `${RESULTADO[x.resultado]}, en ${x.anio}`}</small></span><button className="boton pequeno" onClick={() => alAbrirPersona(id)} aria-label={`Ver a ${persona(mundo, id).nombre}`}>Ver</button></li>)}</ul>
        </section>
      )}
      <p className="tranquilo">En {pais.nombre}, una defensa gratuita es {justiciaAqui(mundo).oficio >= 45 ? 'bastante buena' : justiciaAqui(mundo).oficio >= 35 ? 'normal' : 'floja'} y las penas son {justiciaAqui(mundo).dureza < 0.9 ? 'más cortas que' : justiciaAqui(mundo).dureza > 1.1 ? 'más duras que' : 'parecidas a las que hay'} en la mayoría de los países.</p>
      {elegido && <Cometer {...props} delito={elegido} alCerrar={() => setElegido(null)} />}
    </>
  );
}

type Parte = 'prision' | 'delitos' | 'banda' | 'demandas';
/** Todo lo que tiene que ver con la ley: dentro, fuera y en los juzgados. */
export function Justicia(props: Props) {
  const { mundo } = props, d = mundo.datos, dentro = !!d.justicia.condena || !!d.prision.fuga, mayor = edadDe(mundo, protagonista(mundo)) >= 18, pendientes = d.demandas.tuyas.length;
  const partes: [Parte, string][] = [...(dentro ? [['prision', d.prision.fuga ? 'En fuga' : 'Prisión'] as [Parte, string]] : []), ['delitos', 'Delitos'], ...(mayor ? [['banda', 'Banda'], ['demandas', pendientes ? `Demandas (${pendientes})` : 'Demandas']] as [Parte, string][] : [])];
  const [elegida, setParte] = useState<Parte>(dentro ? 'prision' : pendientes ? 'demandas' : 'delitos'), parte = partes.some(([p]) => p === elegida) ? elegida : partes[0]![0];
  return (
    <>
      {partes.length > 1 && <Opciones nombre="Partes de Justicia" valor={parte} opciones={partes} alElegir={setParte} />}
      {parte === 'prision' ? <Prision {...props} /> : parte === 'banda' ? <Banda {...props} /> : parte === 'demandas' ? <Demandas {...props} /> : <Delitos {...props} />}
    </>
  );
}
