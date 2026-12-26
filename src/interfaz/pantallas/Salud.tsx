import { HeartPulse, Stethoscope } from 'lucide-react';
import { CUIDADOS, PRUEBAS, type Cobertura } from '../../datos/atencion';
import { enfermedadPorId } from '../../datos/enfermedades';
import { GENES, NOMBRE_GEN } from '../../datos/genes';
import { ADICCIONES, type Adiccion } from '../../datos/habitos';
import { edadDe, persona, protagonista } from '../../motor/consultas';
import type { Mundo } from '../../motor/tipos';
import { cambiarCobertura, consultar, cuidarMente, hacerPrueba, mirarseLaVista, operarse, practicar, rehabilitar, revisarseSiempre, seguirTratamiento } from '../../sistemas';
import {
  coberturas, costeCompleta, costeConsulta, costeOperacion, costePrueba, costeRehabilitar, costeSeguimiento, motivoNoCobertura, motivoNoConsulta, motivoNoOperar, motivoNoPrueba, motivoNoRehabilitar, motivoNoSeguimiento, probabilidadOperacion,
} from '../../sistemas/atencion';
import { ansiedadDe, bienestarDe, cansancioDe, causasCansancio, costeCuidado, motivoNoCuidado } from '../../sistemas/bienestar';
import { antecedentes, costeRevisionMedica, costeTratamiento, EDAD_MEDICO, expediente, graveDe, motivoNoRevision, motivoNoTratar, viaNormal, type Via } from '../../sistemas/enfermedades';
import { causasEstres, estresDe } from '../../sistemas/estres';
import { motivoNoDejar, probabilidadDejar, seMueve } from '../../sistemas/habitos';
import { aqui } from '../../sistemas/lugar';
import { motivoNoAficion, reqAficion } from '../../sistemas/ocio';
import { llevaGafas, motivoNoMirarVista } from '../../sistemas/vista';
import { Fila } from './actividades/piezas';
import { enMoneda, segunGenero } from '../../sistemas/textos';
import { vinculoCon } from '../../sistemas/vinculos';
import { Medidor, palabra } from '../Medidor';
import { Opciones } from '../Opciones';
import { Tarjeta } from '../Tarjeta';
import { mayuscula } from '../textos';
import type { Metodo } from '../../sistemas/habitos';
import { useState } from 'react';
import { Estampa } from '../Estampa';
import { DE_CUIDADO, DE_DOLENCIA, DE_PRUEBA } from '../estampas/tablas';

interface Props {
  mundo: Mundo;
  alDejar: (adiccion: Adiccion, metodo: Metodo) => void;
  alRevisar: (privada: boolean) => void;
  alTratar: (enfermedad: string, via: Via | null) => void;
  alAbrirPersona: (id: string) => void;
  alCambiar: (mundo: Mundo) => void;
}

const probable = (p: number) => (p >= 0.6 ? 'Muy probable' : p >= 0.4 ? 'Probable' : p >= 0.2 ? 'Difícil' : 'Muy difícil');
const precio = (mundo: Mundo, n: number) => (n ? enMoneda(mundo, n) : 'Gratis');
const COBERTURA: Record<Cobertura, string> = { normal: 'La normal', completa: 'Seguro completo', ninguna: 'Sin seguro' };

/** El bienestar: cómo estás por dentro, por qué y qué puedes hacer. */
function PorDentro({ mundo, alCambiar }: Pick<Props, 'mundo' | 'alCambiar'>) {
  const yo = protagonista(mundo), edad = edadDe(mundo, yo);
  if (edad < 6) return null;
  const causas = causasCansancio(mundo), delEstres = causasEstres(mundo).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]));
  return (
    <section>
      <h2>Cómo estás por dentro</h2>
      <div className="por-dentro">
      <Medidor nombre="Bienestar" valor={bienestarDe(mundo)} texto={palabra(bienestarDe(mundo), ['Muy bien', 'Bien', 'Regular', 'Mal'])} />
      <Medidor nombre="Estrés" valor={estresDe(mundo, yo.id)} texto={palabra(estresDe(mundo, yo.id), ['Al límite', 'Mucho', 'Algo', 'Poco'])} alReves />
      <Medidor nombre="Ansiedad" valor={ansiedadDe(mundo)} texto={palabra(ansiedadDe(mundo), ['Muy alta', 'Alta', 'Algo', 'Poca'])} alReves />
      <Medidor nombre="Cansancio emocional" valor={cansancioDe(mundo)} texto={palabra(cansancioDe(mundo), ['Agotamiento', 'Mucho', 'Algo', 'Poco'])} alReves />
      </div>
      {delEstres.length > 0 && (
        <details className="causas">
          <summary>De qué depende tu estrés</summary>
          <ul>{delEstres.map(([texto, n]) => <li key={texto}><span>{texto}</span><b>{n > 0 ? `+${n}` : `−${-n}`}</b></li>)}</ul>
        </details>
      )}
      {causas.length > 0 && <div className="ajuste"><h3>Lo que influye</h3><ul className="huellas">{causas.map(([texto, n]) => <li key={texto}>{texto} {n > 0 ? '(te cansa)' : '(te alivia)'}</li>)}</ul></div>}
      <div className="elecciones">
        {CUIDADOS.filter((c) => edad >= c.edad).map((c) => {
          const motivo = motivoNoCuidado(mundo, c.id);
          return <button key={c.id} disabled={!!motivo} onClick={() => alCambiar(cuidarMente(mundo, c.id))}><Estampa de={DE_CUIDADO[c.id]!} /><strong>{c.nombre}</strong><small>{motivo ?? c.detalle}</small><b>{precio(mundo, costeCuidado(mundo, c.id))}</b></button>;
        })}
      </div>
      <p className="tranquilo">Una mala temporada es parte de la vida. Se pasa con tiempo, apoyo y descanso.</p>
    </section>
  );
}

const GRAVEDAD = ['Avanzada', 'Seria', 'Moderada', 'Leve'] as [string, string, string, string];

/** Tu salud, con lo que ha pasado desde que la abriste. */
export function TuSalud(props: Props) {
  const { diario } = props.mundo.datos, [desde] = useState(diario.length), ultimas = diario.slice(desde).slice(-3);
  return (
    <div className="lista actividades">
      {ultimas.length > 0 && <section className="lo-ultimo" aria-live="polite">{ultimas.map((e, i) => <p key={`${desde}-${i}`}>{e.texto}</p>)}</section>}
      <Salud {...props} />
    </div>
  );
}

function Salud({ mundo, alRevisar, alTratar, alDejar, alAbrirPersona, alCambiar }: Props) {
  const { atencion: { cobertura, periodicas, pruebas, lesiones, ingresos } } = mundo.datos;
  const hacer = (nuevo: Mundo) => alCambiar(nuevo);
  const yo = protagonista(mundo), edad = edadDe(mundo, yo), viva = !yo.fallecimiento;
  const { activas, pasadas, secuelas } = expediente(mundo, yo.id);
  const { habitos: { adicciones }, vista } = mundo.datos;
  const { ultimaRevision, baja } = mundo.datos.enfermedades;
  const diagnosticadas = activas.filter((d) => d.detectada), ocultas = activas.filter((d) => !d.detectada);
  const familia = [...antecedentes(mundo, yo.id)];
  const enfermos = Object.keys(mundo.datos.vinculos.con).filter((id) => !persona(mundo, id).fallecimiento && graveDe(mundo, id) && (vinculoCon(mundo, id)?.cercania ?? 0) >= 25);
  const noRevision = motivoNoRevision(mundo, false);
  return (
    <>
      <section>
        <h2>{diagnosticadas.length ? 'Lo que tienes' : 'No tienes ninguna enfermedad conocida'}</h2>
        {baja >= 0.25 && <p className="situacion">El último año has pasado {Math.round(baja * 12)} meses sin poder hacer vida normal.</p>}
        {diagnosticadas.length > 0 && (
          <div className="dolencias">
            {diagnosticadas.map((d) => {
              const e = enfermedadPorId(d.id);
              const conPrecio = (nombre: string, n: number) => (n ? `${nombre}, ${enMoneda(mundo, n)}` : nombre);
              const vias = ([['publica', conPrecio(viaNormal(mundo)[0], costeTratamiento(mundo, d.id, 'publica'))], ['privada', `Privada, ${enMoneda(mundo, costeTratamiento(mundo, d.id, 'privada'))}`], ['nada', 'Sin tratar']] as [Via | 'nada', string][])
                .filter(([v]) => (v === 'nada' ? null : v) === d.via || !motivoNoTratar(mundo, d.id, v === 'nada' ? null : v));
              return (
                <div key={d.id} className="con-estampa">
                  <Estampa de={DE_DOLENCIA[e.tipo] ?? 'botiquin'} />
                  <Medidor nombre={mayuscula(e.nombre)} valor={Math.round(d.avance)} texto={palabra(d.avance, GRAVEDAD)} alReves />
                  <p>Desde {d.desde}. {e.tratamiento}{e.cura >= 0.15 ? '. Se puede curar' : e.trata >= 0.6 ? '. Se controla con tratamiento' : '. El tratamiento solo la frena'}.{e.privada > 0 && viva && edad >= EDAD_MEDICO ? ' La privada se paga cada año.' : ''}</p>
                  {viva && edad >= EDAD_MEDICO && (vias.length > 1
                    ? <Opciones nombre={`Tratamiento de ${e.nombre}`} valor={d.via ?? 'nada'} opciones={vias} alElegir={(v) => (v === (d.via ?? 'nada') ? undefined : alTratar(d.id, v === 'nada' ? null : v))} />
                    : <p>{d.via ? `Te tratan en ${viaNormal(mundo)[1]}.` : 'Sin tratamiento.'}</p>)}
                  {viva && edad >= EDAD_MEDICO && d.via && (
                    <div className="elecciones">
                      <button disabled={!!motivoNoSeguimiento(mundo, d.id)} onClick={() => hacer(seguirTratamiento(mundo, d.id))}><Estampa de="botiquin" /><strong>Consulta de seguimiento</strong><small>{motivoNoSeguimiento(mundo, d.id) ?? 'Ajustar el tratamiento frena la enfermedad'}</small><b>{precio(mundo, costeSeguimiento(mundo))}</b></button>
                      {e.opera && !(d.operada && !e.opera.cura) && <button disabled={!!motivoNoOperar(mundo, d.id)} onClick={() => hacer(operarse(mundo, d.id))}><Estampa de="hospital" /><strong>{e.opera.nombre}</strong><small>{motivoNoOperar(mundo, d.id) ?? `${probable(probabilidadOperacion(mundo, d.id))} que salga bien`}</small><b>{precio(mundo, costeOperacion(mundo, d.id))}</b></button>}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
        {ocultas.length > 0 && viva && <p className="molestias"><HeartPulse aria-hidden size={22} /><span>{ocultas.map((d) => segunGenero(enfermedadPorId(d.id).texto, yo.sexo)).join(' ')} Un médico puede ponerle nombre.</span></p>}
        {ocultas.length > 0 && viva && edad >= EDAD_MEDICO && (
          <div className="opciones medico"><button className="boton" disabled={!!motivoNoConsulta(mundo)} onClick={() => hacer(consultar(mundo))}>Pedir cita por estas molestias, {precio(mundo, costeConsulta(mundo))}</button></div>
        )}
        {ocultas.length > 0 && viva && edad >= EDAD_MEDICO && motivoNoConsulta(mundo) && <p className="tranquilo">{motivoNoConsulta(mundo)}.</p>}
        {viva && lesiones.length > 0 && (
          <div className="dolencias">
            {lesiones.map((l) => (
              <div key={l.id}>
                <Medidor nombre={mayuscula(enfermedadPorId(l.id).nombre)} valor={Math.max(0, 100 - l.falta)} texto={l.falta >= 60 ? 'Empezando a recuperarte' : l.falta >= 20 ? 'A medio camino' : 'Casi bien'} />
                <p>{l.falta >= 20 ? 'Hasta que mejores no puedes hacer esfuerzos físicos.' : 'Ya puedes volver a moverte con normalidad.'}</p>
                <div className="elecciones"><button disabled={!!motivoNoRehabilitar(mundo, l.id)} onClick={() => hacer(rehabilitar(mundo, l.id))}><Estampa de="camilla" /><strong>Ir a rehabilitación</strong><small>{motivoNoRehabilitar(mundo, l.id) ?? 'Te recuperas antes. Ocupa tiempo y energía'}</small><b>{precio(mundo, costeRehabilitar(mundo))}</b></button></div>
              </div>
            ))}
          </div>
        )}
        {secuelas.length > 0 && <div className="ajuste"><h3>Secuelas</h3><ul className="huellas">{secuelas.map((s) => <li key={s}>{s}</li>)}</ul></div>}
        {familia.length > 0 && <div className="ajuste"><h3>Antecedentes en tu familia</h3><ul className="huellas">{familia.map((id) => <li key={id}>{mayuscula(enfermedadPorId(id).nombre)}</li>)}</ul></div>}
      </section>

      {viva && <PorDentro mundo={mundo} alCambiar={alCambiar} />}

      {viva && (
        <section>
          <h2>Ir al médico</h2>
          <p className="tranquilo">{noRevision ? `${noRevision}.` : ultimaRevision ? `Tu última revisión fue en ${ultimaRevision}.` : 'Todavía no te has hecho ninguna revisión.'} Lo que se detecta pronto se cura mejor.</p>
          {!noRevision && (
            <div className="opciones medico">
              <button className="boton principal" onClick={() => alRevisar(false)}><Stethoscope aria-hidden size={20} />{costeRevisionMedica(mundo, false) ? `Revisión, ${enMoneda(mundo, costeRevisionMedica(mundo, false))}` : 'Revisión gratuita'}</button>
              <button className="boton" disabled={!!motivoNoRevision(mundo, true)} onClick={() => alRevisar(true)}>Clínica privada, {enMoneda(mundo, costeRevisionMedica(mundo, true))}</button>
            </div>
          )}
          {edad >= EDAD_MEDICO && (
            <>
              <div className="ajuste">
                <h3>Revisiones periódicas</h3>
                <Opciones nombre="Revisiones periódicas" valor={periodicas ? 'si' : 'no'} opciones={[['no', 'Cuando te acuerdes'], ['si', edad >= 50 ? 'Cada año' : 'Cada dos años']]} alElegir={(v) => hacer(revisarseSiempre(mundo, v === 'si'))} />
              </div>
              <div className="ajuste">
              <h3>Pruebas</h3>
              <div className="elecciones">
                {PRUEBAS.filter((p) => edad >= p.edad).map((p) => {
                  const motivo = motivoNoPrueba(mundo, p.id), hecha = pruebas[p.id];
                  return <button key={p.id} disabled={!!motivo} onClick={() => hacer(hacerPrueba(mundo, p.id))}><Estampa de={DE_PRUEBA[p.id]!} /><strong>{p.nombre}</strong><small>{motivo ?? `${p.detalle}${hecha ? `. La última, en ${hecha}` : ''}`}</small><b>{precio(mundo, costePrueba(mundo, p.id))}</b></button>;
                })}
              </div>
              </div>
            </>
          )}
          {edad >= 18 && (
            <div className="ajuste">
              <h3>Tu cobertura</h3>
              <Opciones nombre="Cobertura médica" valor={cobertura} opciones={coberturas(mundo).filter((c) => c === cobertura || !motivoNoCobertura(mundo, c)).map((c) => [c, COBERTURA[c]] as [Cobertura, string])} alElegir={(c) => (c === cobertura ? undefined : hacer(cambiarCobertura(mundo, c)))} />
              <p className="tranquilo">{{ normal: `Te atienden en ${viaNormal(mundo)[1]}.`, completa: 'Pagas menos en todo y la clínica privada te sale a la cuarta parte.', ninguna: 'No pagas seguro. Si enfermas, casi todo corre de tu cuenta.' }[cobertura]} El seguro completo cuesta unos {enMoneda(mundo, costeCompleta(mundo))} al año{cobertura === 'completa' ? '' : motivoNoCobertura(mundo, 'completa') ? `. ${motivoNoCobertura(mundo, 'completa')}` : ''}.</p>
            </div>
          )}
        </section>
      )}

      {viva && edad >= 6 && (
        <section>
          <h2>Ponte en forma y mira tu vista</h2>
          <ul className="listado">
            <Fila dibujo={<Estampa de={'gimnasio'} />} titulo="Ir al gimnasio" detalle={seMueve(mundo) ? 'Este año te estás moviendo, y tu cuerpo lo nota' : 'Más salud, más energía y menos estrés'} precio={precio(mundo, reqAficion(mundo, 'gimnasio').coste ?? 0)} motivo={motivoNoAficion(mundo, 'gimnasio')} boton="Ir" etiqueta="Ir al gimnasio" alPulsar={() => alCambiar(practicar(mundo, 'gimnasio'))} />
            <Fila dibujo={<Estampa de={'gafas'} />} titulo="Prueba de la vista" detalle={vista.con === null ? 'No usas gafas' : vista.lentillas ? 'Usas lentillas' : llevaGafas(mundo) ? 'Usas gafas' : 'Necesitas gafas y no las llevas'} precio="Gratis" motivo={motivoNoMirarVista(mundo)} boton="Hacer" etiqueta="Hacer la prueba de la vista" alPulsar={() => alCambiar(mirarseLaVista(mundo))} />
          </ul>
        </section>
      )}

      {Object.keys(adicciones).length > 0 && (
        <section>
          <h2>Lo que te cuesta dejar</h2>
          <div className="habilidades">
            {(Object.entries(adicciones) as [Adiccion, number][]).map(([a, n]) => {
              const x = ADICCIONES[a], motivo = motivoNoDejar(mundo, a);
              return (
                <div key={a}>
                  <Medidor nombre={x.nombre} valor={n} texto={palabra(n, ['Dependencia fuerte', 'Dependencia', 'Costumbre', 'De vez en cuando'])} alReves />
                  <p>{segunGenero(x.detalle, yo.sexo)}{x.coste ? `. Te cuesta unos ${enMoneda(mundo, aqui(mundo, (x.coste * n) / 100))} al año` : ''}.</p>
                  {viva && (motivo ? <p>{motivo}.</p> : (
                    <div className="elecciones">
                      <button onClick={() => alDejar(a, 'ayuda')}><Estampa de="apreton" /><strong>{x.dejar} con ayuda</strong><small>Un grupo y un profesional, gratis</small><b>{probable(probabilidadDejar(mundo, a, 'ayuda'))}</b></button>
                      <button onClick={() => alDejar(a, 'solo')}><Estampa de="puno" /><strong>{x.dejar} por tu cuenta</strong><small>Con tu disciplina y los tuyos</small><b>{probable(probabilidadDejar(mundo, a, 'solo'))}</b></button>
                      <button onClick={() => alDejar(a, 'poco')}><Estampa de="calendario" /><strong>Reducir poco a poco</strong><small>No lo quita de golpe, pero falla menos</small><b>{probable(probabilidadDejar(mundo, a, 'poco'))}</b></button>
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {enfermos.length > 0 && (
        <section>
          <h2>Te necesitan</h2>
          <div className="filas">{enfermos.map((id) => <Tarjeta key={id} mundo={mundo} id={id} alAbrir={alAbrirPersona} fila />)}</div>
        </section>
      )}

      {pruebas.genetica && (
        <section>
          <h2>Lo que has heredado</h2>
          <ul className="listado">
            {GENES.map((g, i) => { const n = mundo.datos.salud[yo.id]!.genes[i] ?? 0; return <li key={g}><div><strong>{NOMBRE_GEN[g][0]}</strong><small>{NOMBRE_GEN[g][1]}</small></div><b>{n >= 1 ? 'Punto fuerte' : n >= 0.4 ? 'Bien' : n > -0.4 ? 'Normal' : n > -1 ? 'Algo delicado' : 'Vigílalo'}</b></li>; })}
          </ul>
        </section>
      )}

      {ingresos.length > 0 && (
        <section>
          <h2>Veces en el hospital</h2>
          <ul className="huellas">{ingresos.toReversed().map((x, i) => <li key={i}>{x.anio}: {enfermedadPorId(x.id).nombre}</li>)}</ul>
        </section>
      )}

      {pasadas.length > 0 && (
        <section>
          <h2>Lo que has superado</h2>
          <ul className="huellas">{pasadas.map((p, i) => <li key={i}>{mayuscula(enfermedadPorId(p.id).nombre)}, hasta {p.hasta}</li>)}</ul>
        </section>
      )}
    </>
  );
}
