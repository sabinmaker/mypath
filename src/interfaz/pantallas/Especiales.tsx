import { useState } from 'react';
import { AYUDA_TAPADERA, ENTRENOS, ESPECIALES, HISTORIAS, misionEspecial, TAPADERAS, type Entreno, type Especial } from '../../datos/misiones';
import type { Mundo } from '../../motor/tipos';
import { accionMision, cambiarIdentidad, empezarMision, presentarseEspecial } from '../../sistemas';
import { costeEnergia } from '../../sistemas/energia';
import { cumplida, energiaMision, misionesDe, motivoNoAccionMision, motivoNoIdentidad, motivoNoMision, motivoNoPresentarse, plusMision, probabilidadEspecial, requisitoMision, tapaderaDe, tuCarrera, ventaja, type AccionMision, type CarreraEspecial } from '../../sistemas/misiones';
import { nombrePuesto } from '../../sistemas/ocupaciones';
import { enMoneda } from '../../sistemas/textos';
import { protagonista } from '../../motor/consultas';
import { Dialogo } from '../Dialogo';
import { Estampa } from '../Estampa';
import { Medidor, palabra } from '../Medidor';
import { Plegable } from '../Plegable';
import { Foto } from '../Retrato';
import { probable } from './Empleo';

type Props = { mundo: Mundo; alCambiar: (mundo: Mundo) => void };
export const DE_ESPECIAL = { astronauta: 'telescopio', espia: 'gafassol' } as const;
const SALIO = ['salió mal', 'salió regular', 'salió muy bien'] as const;

/** Astronauta y servicios de inteligencia. `dejar` es el botón que cierra la puerta. */
export function Especiales({ mundo, alCambiar, dejar }: Props & { dejar: (texto: string) => React.ReactNode }) {
  const c = tuCarrera(mundo), antes = mundo.datos.misiones?.antes ?? [], viva = !protagonista(mundo).fallecimiento;
  const historia = antes.length > 0 && <section><h2>Lo que fuiste</h2><ul className="huellas">{antes.map((a) => <li key={`${a.de}${a.desde}`}>{ESPECIALES[a.de].nombre}, {a.desde}–{a.hasta}, {a.misiones} {a.misiones === 1 ? 'misión' : 'misiones'}</li>)}</ul></section>;
  if (!c) return (
    <>
      {viva && <section>
        <h2>Trabajos con misiones</h2>
        <p className="tranquilo">Hay miles de aspirantes. Una vez al año hay tres pruebas, y cuenta tanto lo que contestas como la forma en que llegas.</p>
        <ul className="listado">
          {(Object.keys(ESPECIALES) as Especial[]).map((de) => { const f = ESPECIALES[de], no = motivoNoPresentarse(mundo, de); return (
            <li key={de} className="con-dibujo">
              <Estampa de={DE_ESPECIAL[de]} />
              <span><strong>{f.nombre}</strong><small>{f.detalle}. {f.pide}.</small><small className={no ? 'falta' : 'cumple'}>{no ?? `Entrar: ${probable(probabilidadEspecial(mundo, de)).toLowerCase()}`}</small></span>
              <button className="boton" disabled={!!no} onClick={() => alCambiar(presentarseEspecial(mundo, de))} aria-label={`Presentarte: ${f.nombre.toLowerCase()}`}>Presentarte</button>
            </li>
          ); })}
        </ul>
      </section>}
      {historia}
    </>
  );
  const e = mundo.datos.trabajo.empleo!, espia = c.de === 'espia', t = tapaderaDe(c), todas = misionesDe(c.de), historiaLarga = HISTORIAS[c.de];
  const fila = (m: (typeof todas)[number]) => { const no = motivoNoMision(mundo, m.id), v = ventaja(c, m.id); return (
    <li key={m.id}>
      <span><strong>{m.nombre}</strong><small>{m.detalle}. {['', 'Sencilla', 'Difícil', 'Muy difícil'][m.dureza]}. Energía: {costeEnergia(mundo, energiaMision(c.de))}.</small>{no ? <small className="falta">{no}</small> : v.porque.map((x) => <small key={x} className={/^(Te falta|La tripulación apenas|No tienes|Hay quien)/.test(x) ? 'falta' : 'cumple'}>{x}</small>)}</span>
      <span className="cifra"><b>{enMoneda(mundo, plusMision(mundo, m))}</b><small>de plus</small></span>
      <button className="boton" disabled={!!no} onClick={() => alCambiar(empezarMision(mundo, m.id))} aria-label={`Aceptar la misión: ${m.nombre}`}>Aceptar</button>
    </li>
  ); };
  const luego = (id: string) => /^(Ya la has|Antes)/.test(motivoNoMision(mundo, id) ?? ''), sueltas = todas.filter((m) => !historiaLarga.misiones.includes(m.id)), ahora = sueltas.filter((m) => !luego(m.id)), despues = sueltas.filter((m) => luego(m.id)), siguiente = historiaLarga.misiones.find((id) => !cumplida(c, id));
  return (
    <>
      <section>
        <h2 className="con-mini"><Estampa de={DE_ESPECIAL[c.de]} />{nombrePuesto(e.oficio, e.puesto, protagonista(mundo))}</h2>
        <p className="situacion">En {e.empresa} desde {c.desde}. {espia ? `Para todo el mundo, ${c.tapadera ? `te llamas ${c.tapadera.nombre} y ` : ''}${t.frase}.` : 'Entrenas a diario para lo que venga.'}</p>
        {espia ? <Doble mundo={mundo} alCambiar={alCambiar} c={c} /> : <Preparacion mundo={mundo} alCambiar={alCambiar} c={c} />}
      </section>
      <section>
        <h2>Misiones</h2>
        <div className="ajuste"><h3>{historiaLarga.nombre}</h3>
        <ol className="etapas" aria-label={historiaLarga.nombre}>{historiaLarga.misiones.map((id) => <li key={id} aria-current={id === siguiente ? 'step' : undefined} data-hecha={cumplida(c, id) || undefined}>{misionEspecial(id)!.nombre.replace(/^.*: (el |la )?/, (_, x?: string) => (x ? x[0]!.toUpperCase() + x.slice(1) : '')).replace(/^./, (x) => x.toUpperCase())}</li>)}</ol>
        {siguiente ? <ul className="listado">{fila(misionEspecial(siguiente)!)}</ul> : <p className="tranquilo">Esta historia ya la has contado entera.</p>}</div>
        {ahora.length > 0 && <div className="ajuste"><h3>Otras misiones</h3><ul className="listado">{ahora.map(fila)}</ul></div>}
        {despues.length > 0 && <Plegable titulo="Más adelante, o ya cumplidas" nota={despues.length} nivel="h3"><ul className="listado">{despues.map(fila)}</ul></Plegable>}
        {!mundo.datos.sucesos.pendiente && <div className="ajuste">{dejar(espia ? 'Dejar el servicio' : 'Dejar la agencia')}</div>}
      </section>
      {c.hechas.length > 0 && <section><h2>Lo que has hecho</h2><ol className="historia">{c.hechas.toReversed().map((h, i) => <li key={i}><small>{h.anio}</small><p>{misionEspecial(h.id)!.nombre}: {SALIO[h.salio]}</p></li>)}</ol></section>}
      {historia}
    </>
  );
}

type Dentro = Props & { c: CarreraEspecial };
const detalle = (mundo: Mundo, q: AccionMision, texto: string) => { const n = costeEnergia(mundo, requisitoMision(q)); return motivoNoAccionMision(mundo, q) ?? `${texto}${n ? `. Energía: ${n}` : ''}`; };
const TRATO: [string, string, string, string] = ['Os queréis mucho', 'Os lleváis bien', 'Os conocéis poco', 'Apenas habláis'], CONFIANZA: [string, string, string, string] = ['Se fía de ti del todo', 'Se fía de ti', 'Se fía a medias', 'Desconfía'];
function Gente({ mundo, alCambiar, c, que, titulo }: Dentro & { que: 'charla' | 'cuidar'; titulo: string }) {
  const no = motivoNoAccionMision(mundo, que), escala = que === 'charla' ? TRATO : CONFIANZA;
  return <ul className="unidad">{(c.equipo ?? []).map((x, i) => <li key={x.nombre}><button disabled={!!no} title={no ?? titulo} aria-label={`${titulo}: ${x.nombre}`} onClick={() => alCambiar(accionMision(mundo, que, { quien: i }))}><Foto aspecto={x.aspecto} sexo={x.sexo} edad={x.edad} tamano="media" gesto={x.trato >= 70 ? 'bien' : null} /><strong>{x.nombre}</strong><small>{palabra(x.trato, escala)}</small><small className="nota-unidad">{x.nota}</small></button></li>)}</ul>;
}
/** Lo que preparas antes de subir, y con quién. */
function Preparacion({ mundo, alCambiar, c }: Dentro) {
  const no = motivoNoAccionMision(mundo, 'entrenar'), cena = motivoNoAccionMision(mundo, 'cena'), escuelas = motivoNoAccionMision(mundo, 'escuelas');
  return (
    <>
      <div className="ajuste"><h3>Entrenar</h3>
      <div className="elecciones dobles entrenos">{(Object.keys(ENTRENOS) as Entreno[]).map((k) => { const n = c.entreno?.[k] ?? 0; return <button key={k} disabled={!!no} onClick={() => alCambiar(accionMision(mundo, 'entrenar', { entreno: k }))}><strong>{ENTRENOS[k].nombre}</strong><small>{detalle(mundo, 'entrenar', ENTRENOS[k].detalle)}</small><span className="barra-fina" role="img" aria-label={`Preparación: ${palabra(n, ['muy buena', 'buena', 'poca', 'ninguna'])}`}><i style={{ width: `${n}%` }} /></span></button>; })}</div></div>
      {!!c.equipo?.length && <div className="ajuste"><h3>Tu tripulación</h3><p className="tranquilo">Toca a alguien para charlar un rato. {motivoNoAccionMision(mundo, 'charla') ?? 'Allí arriba solo os tendréis a vosotros.'}</p><Gente mundo={mundo} alCambiar={alCambiar} c={c} que="charla" titulo="Charlar" /></div>}
      <div className="elecciones dobles">
        <button disabled={!!cena} onClick={() => alCambiar(accionMision(mundo, 'cena'))}><strong>Cenar con todos</strong><small>{detalle(mundo, 'cena', 'Os lleváis mejor los cuatro')}</small></button>
        <button disabled={!!escuelas} onClick={() => alCambiar(accionMision(mundo, 'escuelas'))}><strong>Dar charlas</strong><small>{detalle(mundo, 'escuelas', 'Cobras algo y te conoce más gente')}</small></button>
      </div>
    </>
  );
}
/** Tu otra vida: quién dices ser, a quién conoces y cuánto te miran. */
function Doble({ mundo, alCambiar, c }: Dentro) {
  const [abierto, setAbierto] = useState(false), s = c.sospecha ?? 8, no = motivoNoIdentidad(mundo), nuevo = motivoNoAccionMision(mundo, 'contacto'), rutina = motivoNoAccionMision(mundo, 'rutina');
  return (
    <>
      <div className="atributos"><Medidor nombre="Sospechas" valor={s} texto={palabra(s, ['Te tienen fichado', 'Te miran mucho', 'Alguna mirada', 'Nadie sospecha'])} alReves /></div>
      <div className="elecciones dobles tras-medidor">
        <button disabled={!!no} onClick={() => setAbierto(true)}><strong>{c.tapadera ? 'Cambiar de identidad' : 'Elegir tu identidad'}</strong><small>{no ?? (c.tapadera ? 'Nombre y oficio nuevos: se olvidan de ti' : 'Un nombre y un oficio para los demás')}</small></button>
        <button disabled={!!rutina} onClick={() => alCambiar(accionMision(mundo, 'rutina'))}><strong>Cambiar de costumbres</strong><small>{detalle(mundo, 'rutina', 'Bajan las sospechas')}</small></button>
        <button disabled={!!nuevo} onClick={() => alCambiar(accionMision(mundo, 'contacto'))}><strong>Buscar un contacto</strong><small>{detalle(mundo, 'contacto', 'Alguien que sepa cosas')}</small></button>
      </div>
      {!!c.equipo?.length && <div className="ajuste"><h3>Tus contactos</h3><p className="tranquilo">Toca a alguien para verle. {motivoNoAccionMision(mundo, 'cuidar') ?? 'Si no les ves, dejan de contestar.'}</p><Gente mundo={mundo} alCambiar={alCambiar} c={c} que="cuidar" titulo="Quedar" /></div>}
      {abierto && <Identidad mundo={mundo} alCambiar={(m) => { setAbierto(false); alCambiar(m); }} alCerrar={() => setAbierto(false)} />}
    </>
  );
}
function Identidad({ mundo, alCambiar, alCerrar }: Props & { alCerrar: () => void }) {
  const [oficio, setOficio] = useState('lamparas'), [nombre, setNombre] = useState(''), falta = !nombre.trim();
  return (
    <Dialogo titulo="¿Quién vas a ser?" alCerrar={alCerrar}>
      <div className="formulario">
        <label className="campo"><span>Cómo te llamas ahora</span><input value={nombre} maxLength={30} placeholder="Que no llame la atención" onChange={(e) => setNombre(e.target.value)} /></label>
        <div><strong>A qué te dedicas</strong><div className="fichas">{Object.entries(TAPADERAS).map(([id, x]) => <button key={id} type="button" aria-pressed={id === oficio} onClick={() => setOficio(id)}>{x.nombre}</button>)}</div></div>
        <p className="tranquilo">{AYUDA_TAPADERA[TAPADERAS[oficio]!.ayuda]}.</p>
        <button className="boton principal" disabled={falta} onClick={() => alCambiar(cambiarIdentidad(mundo, oficio, nombre))}>Ser esa persona</button>{falta && <p className="impide">Ponte un nombre.</p>}
      </div>
    </Dialogo>
  );
}
