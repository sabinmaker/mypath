import { TESTAMENTO } from '../../../datos/testamentos';
import { useState } from 'react';
import { edadDe, nombreCompleto, persona, protagonista } from '../../../motor/consultas';
import type { Mundo } from '../../../motor/tipos';
import { contarTestamento, hacerTestamento } from '../../../sistemas';
import { patrimonioNeto } from '../../../sistemas/dinero';
import { costeTestamento, herederosDe, legado, motivoNoContarlo, motivoNoTestar, type Dejado } from '../../../sistemas/herencias';
import { hijosDe, parejaActual } from '../../../sistemas/parentesco';
import { enMoneda } from '../../../sistemas/textos';
import { aQuien, cosasTuyas, motivoNoRepartir, type Testamento as Firmado } from '../../../sistemas/testamentos';
import { etiqueta } from '../../../sistemas/vinculos';
import type { PropsPatrimonio } from './piezas';

type Borrador = Pick<Firmado, 'partes' | 'cosas'>;
const PASO = 5;

/** Para empezar, a partes iguales entre quienes heredarían sin testamento. */
function propuesta(mundo: Mundo, primero: string | undefined): Borrador {
  const pareja = parejaActual(mundo, mundo.protagonistaId), viudo = pareja && pareja.tipo !== 'noviazgo' ? (pareja.a === mundo.protagonistaId ? pareja.b : pareja.a) : null;
  const ley = herederosDe(mundo, mundo.protagonistaId, viudo).quienes.map((q) => q.id).slice(0, TESTAMENTO.personas);
  return { partes: iguales(ley.length ? ley : [primero ?? 'ong']), cosas: {} };
}
const iguales = (ids: string[]) => ids.map((para, i) => ({ para, parte: Math.floor(100 / ids.length) + (i < 100 % ids.length ? 1 : 0) }));

function Reparto({ mundo, reparto, t }: { mundo: Mundo; reparto: Dejado[]; t: Borrador | null }) {
  const cosas = cosasTuyas(mundo);
  return (
    <ul className="listado">{reparto.map((x) => {
      const suyas = cosas.filter((c) => x.id && t && aQuien(t as Firmado, reparto, c.clave) === x.id), valen = suyas.reduce((n, c) => n + c.valor, 0);
      return (
        <li key={x.nombre + x.id}>
          <span><strong>{x.nombre}</strong>{x.id && mundo.datos.vinculos.con[x.id] && <small>Tu {etiqueta(mundo, x.id)}</small>}{suyas.length > 0 && <small>Se queda con: {suyas.map((c) => c.nombre).join('; ')}</small>}{valen > x.importe && <small className="falta">Vale más que su parte: tendrá que poner la diferencia, o se venderá</small>}</span>
          <span className="cifra"><b>{enMoneda(mundo, x.importe)}</b></span>
        </li>
      );
    })}</ul>
  );
}

/** Quién recibe cada parte y cada cosa. No vale nada hasta que se firma. */
function Escribir({ mundo, alCambiar, inicio, alCerrar }: PropsPatrimonio & { inicio: Borrador; alCerrar: () => void }) {
  const [t, setT] = useState(inicio), { con } = mundo.datos.vinculos;
  const gente = Object.keys(con).filter((id) => !persona(mundo, id).fallecimiento).sort((a, b) => con[b]!.cercania - con[a]!.cercania);
  const nombre = (id: string) => (id === 'ong' ? 'Obras benéficas' : nombreCompleto(persona(mundo, id)));
  const libres = [...gente, 'ong'].filter((id) => !t.partes.some((p) => p.para === id)), falta = motivoNoRepartir(mundo, t), motivo = falta ?? motivoNoTestar(mundo);
  const reparto = legado(mundo, undefined, t), reciben = reparto.filter((x) => x.id && x.importe > 0), cosas = cosasTuyas(mundo);
  const poner = (para: string, parte: number) => setT({ ...t, partes: t.partes.map((p) => (p.para === para ? { para, parte: Math.min(100, Math.max(1, parte)) } : p)) });
  return (
    <section className="testamento">
      <h2>Escribir el testamento</h2>
      <h3>Cómo se reparte</h3>
      <ul className="listado">{t.partes.map((p) => (
        <li key={p.para}>
          <span><strong>{nombre(p.para)}</strong>{p.para !== 'ong' && con[p.para] && <small>Tu {etiqueta(mundo, p.para)}</small>}</span>
          <span className="cantidad" role="group" aria-label={`Parte de ${nombre(p.para)}`}>
            <button className="boton" disabled={p.parte <= 1} aria-label={`Quitar a ${nombre(p.para)}`} onClick={() => poner(p.para, Math.ceil(p.parte / PASO) * PASO - PASO)}>−</button>
            <output>{p.parte} %</output>
            <button className="boton" disabled={p.parte >= 100} aria-label={`Añadir a ${nombre(p.para)}`} onClick={() => poner(p.para, Math.floor(p.parte / PASO) * PASO + PASO)}>+</button>
          </span>
          <button className="boton suave" disabled={t.partes.length < 2} aria-label={`Sacar a ${nombre(p.para)} del testamento`} onClick={() => setT({ partes: t.partes.filter((x) => x !== p), cosas: Object.fromEntries(Object.entries(t.cosas).filter(([, id]) => id !== p.para)) })}>Sacar</button>
        </li>
      ))}</ul>
      <div className="opciones">
        {libres.length > 0 && t.partes.length <= TESTAMENTO.personas && (
          <select aria-label="Añadir a alguien" value="" onChange={(e) => { const id = e.target.value; if (id) setT({ ...t, partes: [...t.partes, { para: id, parte: Math.max(1, 100 - t.partes.reduce((n, p) => n + p.parte, 0)) }] }); }}>
            <option value="">Añadir a alguien</option>
            {libres.map((id) => <option key={id} value={id}>{nombre(id)}{id === 'ong' ? '' : `, tu ${etiqueta(mundo, id)}`}</option>)}
          </select>
        )}
        <button className="boton" onClick={() => setT({ ...t, partes: iguales(t.partes.map((p) => p.para)) })}>A partes iguales</button>
      </div>
      {cosas.length > 0 && reciben.length > 0 && (
        <>
          <h3>Quién se queda con cada cosa</h3>
          <ul className="listado">{cosas.map((c) => (
            <li key={c.clave}>
              <span><strong>{c.nombre}</strong>{c.valor > 0 && <small>{enMoneda(mundo, c.valor)}</small>}</span>
              <select aria-label={`Quién se queda con ${c.nombre}`} value={aQuien(t as Firmado, reparto, c.clave) ?? ''} onChange={(e) => { const cosasNuevas = { ...t.cosas }; if (e.target.value) cosasNuevas[c.clave] = e.target.value; else delete cosasNuevas[c.clave]; setT({ ...t, cosas: cosasNuevas }); }}>
                <option value="">Sin decidir</option>
                {reciben.map((x) => <option key={x.id} value={x.id!}>{x.nombre}</option>)}
              </select>
            </li>
          ))}</ul>
        </>
      )}
      {!falta && patrimonioNeto(mundo) > 0 && <><h3>Así quedaría</h3><Reparto mundo={mundo} reparto={reparto} t={t} /></>}
      {motivo && <p className="tranquilo antes" role="status">{motivo}.</p>}
      <div className="opciones">
        <button className="boton principal" disabled={!!motivo} onClick={() => { alCambiar(hacerTestamento(mundo, t)); alCerrar(); }}>Firmarlo, {enMoneda(mundo, costeTestamento(mundo))}</button>
        <button className="boton suave" onClick={alCerrar}>Dejarlo como estaba</button>
      </div>
    </section>
  );
}

/** Hacerlo, cambiarlo, contarlo o anularlo. Se hace en el ayuntamiento. */
export function Testamento({ mundo, alCambiar }: PropsPatrimonio) {
  const { testamento } = mundo.datos.herencias, { con } = mundo.datos.vinculos, [escribe, setEscribe] = useState(false), yo = protagonista(mundo);
  const motivo = motivoNoTestar(mundo), noContar = motivoNoContarlo(mundo), hijos = hijosDe(mundo, yo.id).some((h) => !h.fallecimiento);
  if (yo.fallecimiento) return null;
  if (escribe) return <Escribir mundo={mundo} alCambiar={alCambiar} inicio={testamento ?? propuesta(mundo, Object.keys(con).find((id) => !persona(mundo, id).fallecimiento))} alCerrar={() => setEscribe(false)} />;
  return (
    <section>
      <h2>Testamento</h2>
      {edadDe(mundo, yo) < 18 ? <p className="tranquilo">Podrás hacerlo a los 18 años.</p> : (
        <>
          <p className="tranquilo">{testamento ? `Lo firmaste en ${testamento.anio}. ${testamento.contado ? 'Los tuyos ya saben lo que pone.' : 'Nadie sabe lo que pone.'}` : 'No tienes testamento: decide la ley.'} {hijos ? 'La ley guarda dos tercios para tu familia; tú decides el otro tercio.' : 'Sin hijos, puedes dejarlo todo a quien quieras.'} Un reparto desigual puede acabar en pelea.</p>
          <div className="opciones">
            <button className="boton principal" disabled={!!motivo} onClick={() => setEscribe(true)}>{testamento ? 'Cambiar el testamento' : 'Hacer testamento'}</button>
            {testamento && !testamento.contado && <button className="boton" disabled={!!noContar} onClick={() => alCambiar(contarTestamento(mundo))}>Contárselo a los tuyos</button>}
            {testamento && <button className="boton suave" disabled={!!motivo} onClick={() => alCambiar(hacerTestamento(mundo, null))}>Anularlo</button>}
          </div>
          {testamento && !testamento.contado && <p className="tranquilo antes">Si se lo cuentas, a quien salga perdiendo le dolerá ahora, pero habrá menos peleas después.</p>}
          {motivo && <p className="tranquilo antes">{motivo}.</p>}
        </>
      )}
    </section>
  );
}

/** Lo que dejarías hoy y lo que has heredado. */
export function Herencia({ mundo }: { mundo: Mundo }) {
  const { testamento, recibido, dejado } = mundo.datos.herencias;
  const yo = protagonista(mundo), viva = !yo.fallecimiento;
  const reparto = dejado ?? legado(mundo);
  return (
    <>
      <section>
        <h2>{viva ? 'Si murieras hoy' : 'A quién le quedó'}</h2>
        {viva && patrimonioNeto(mundo) <= 0 ? <p className="tranquilo">No tienes nada que dejar.</p> : <Reparto mundo={mundo} reparto={reparto} t={testamento} />}
        {viva && <p className="tranquilo antes">{testamento ? 'Se reparte según tu testamento.' : 'No tienes testamento: decide la ley.'} Se cambia en Actividades, en el ayuntamiento.</p>}
      </section>
      {recibido.length > 0 && (
        <section><h2>Lo que has heredado</h2>
          <ul className="listado">{recibido.map((x, i) => <li key={i}><span><strong>{mundo.personas[x.de] ? nombreCompleto(persona(mundo, x.de)) : 'Un familiar'}</strong><small>{x.anio}</small></span><span className="cifra"><b>{x.importe > 0 ? enMoneda(mundo, x.importe) : 'Una casa'}</b></span></li>)}</ul>
        </section>
      )}
    </>
  );
}
