import { ATRIBUTOS, DETALLE_ATRIBUTO, DETALLE_HABILIDAD, HABILIDADES, NOMBRE_ATRIBUTO, NOMBRE_HABILIDAD, RASGOS, type Habilidad } from '../../datos/caracter';
import { edadDe, protagonista } from '../../motor/consultas';
import type { Mundo } from '../../motor/tipos';
import { felicidadDe } from '../../sistemas/animo';
import { aparienciaDe } from '../../sistemas/apariencia';
import { caracterDe, descubierto, describirTalento, experienciaEn, potencialEn, velocidadEn } from '../../sistemas/caracter';
import { causasEstres, estresDe } from '../../sistemas/estres';
import { describirReputacion, reputacionDe } from '../../sistemas/reputacion';
import { describirPopularidad, motivosFama, popularidadDe } from '../../sistemas/popularidad';
import { saludDe } from '../../sistemas/salud';
import { Medidor, palabra, palabraEstres } from '../Medidor';
import { nombreRasgo } from '../textos';

const masculino = (s: string) => s.replace(/a$/, 'o');
const ritmo = (v: number) => (v >= 1.25 ? 'Muy rápido' : v >= 1.08 ? 'Rápido' : v >= 0.9 ? 'Normal' : 'Despacio');

/** Todo lo que te distingue: cómo eres, cómo estás y qué se te da bien. */
export function Caracter({ mundo }: { mundo: Mundo }) {
  const yo = protagonista(mundo), c = caracterDe(mundo, yo.id), edad = edadDe(mundo, yo);
  const { cambios } = mundo.datos.madurez, causas = causasEstres(mundo).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]));
  const estres = estresDe(mundo, yo.id), felicidad = felicidadDe(mundo, yo.id), salud = saludDe(mundo, yo.id), apariencia = aparienciaDe(mundo, yo.id);
  const probadas = HABILIDADES.filter((h) => descubierto(c, h) || (c.habilidades[h] ?? 0) >= 1).sort((a, b) => (c.habilidades[b] ?? 0) - (c.habilidades[a] ?? 0));
  const porProbar = HABILIDADES.filter((h) => !probadas.includes(h));
  const dato = (nombre: string, valor: number, texto: string, detalle: string) => <div key={nombre}><Medidor nombre={nombre} valor={valor} texto={texto} /><p>{detalle}</p></div>;
  const capacidad = (h: Habilidad) => {
    const sabe = descubierto(c, h), nivel = Math.round(c.habilidades[h] ?? 0), tope = potencialEn(c, h);
    return (
      <div key={h}>
        <Medidor nombre={NOMBRE_HABILIDAD[h]} valor={nivel} tope={sabe ? tope : undefined} texto={palabra(nivel, ['Maestría', 'Gran nivel', 'Con soltura', 'Principiante'])} />
        {sabe ? (
          <dl className="capacidad">
            <div><dt>Talento</dt><dd>{describirTalento(c.talentos[h])}</dd></div>
            <div><dt>Puedes llegar a</dt><dd>{tope}</dd></div>
            <div><dt>Aprendes</dt><dd>{ritmo(velocidadEn(c, h))}</dd></div>
            <div><dt>Experiencia</dt><dd>{experienciaEn(c, h)} de 100</dd></div>
          </dl>
        ) : <p>Todavía no sabes hasta dónde puedes llegar. Practícalo más.</p>}
      </div>
    );
  };
  return (
    <div className="caracter">
      <section>
        <h2>Tu carácter</h2>
        <dl className="explicados">{c.rasgos.map((r) => <div key={r}><dt>{nombreRasgo(r, yo.sexo)}</dt><dd>{RASGOS[r]!.detalle}</dd></div>)}</dl>
        {cambios.length > 0 && (
          <details>
            <summary>Cómo has ido cambiando</summary>
            <ul className="recientes">{cambios.map((x) => <li key={x.anio}><small>{x.anio}</small><p>{x.pierde ? `De ${nombreRasgo(x.pierde, yo.sexo).toLowerCase()} a ${nombreRasgo(x.gana, yo.sexo).toLowerCase()}` : `Te vuelves ${nombreRasgo(x.gana, yo.sexo).toLowerCase()}`}</p></li>)}</ul>
          </details>
        )}
      </section>
      <section>
        <h2>Cómo estás</h2>
        <div className="habilidades">
          {dato('Felicidad', felicidad, palabra(felicidad, ['Muy alta', 'Alta', 'Baja', 'Muy baja']), 'Depende de lo que te pasa, de tu gente y de tu forma de ser.')}
          {dato('Salud', salud, palabra(salud, ['Muy buena', 'Buena', 'Delicada', 'Crítica']), 'La cuidan los hábitos, el descanso y el médico.')}
          <div>
            <Medidor nombre="Estrés" valor={estres} texto={palabraEstres(estres)} />
            <p>Si es alto, rindes peor, te quita alegría y acaba dañando la salud.</p>
            {causas.length > 0 && !yo.fallecimiento && (
              <details className="causas">
                <summary>De qué depende ahora</summary>
                <ul>{causas.map(([texto, n]) => <li key={texto}><span>{texto}</span><b>{n > 0 ? `+${n}` : `−${-n}`}</b></li>)}</ul>
              </details>
            )}
          </div>
          {dato('Apariencia', apariencia, palabra(apariencia, ['Muy alta', 'Alta', 'Media', 'Baja']), 'Cuenta en las primeras impresiones. Mejora con la salud, el ejercicio y una imagen cuidada.')}
          {edad >= 12 && dato('Reputación', reputacionDe(mundo), describirReputacion(reputacionDe(mundo)), 'Lo que los demás dicen de ti.')}
          {edad >= 12 && (
            <div>
              <Medidor nombre="Popularidad" valor={popularidadDe(mundo)} texto={describirPopularidad(popularidadDe(mundo))} />
              <p>Cuánta gente que no te conoce sabe quién eres. Se va perdiendo si nada la alimenta.</p>
              {motivosFama(mundo, yo.id).length > 0 && !yo.fallecimiento && <p>Ahora la alimenta: {motivosFama(mundo, yo.id).map(([t]) => t.toLowerCase()).join(' y ')}.</p>}
            </div>
          )}
        </div>
      </section>
      <section>
        <h2>Tus atributos</h2>
        <div className="habilidades">
          {ATRIBUTOS.map((a) => {
            const valor = Math.round(c.atributos[a]), texto = palabra(valor, ['Muy alta', 'Alta', 'Media', 'Baja']);
            return dato(NOMBRE_ATRIBUTO[a], valor, a === 'carisma' ? masculino(texto) : a === 'social' ? `${texto}s` : texto, DETALLE_ATRIBUTO[a]);
          })}
        </div>
      </section>
      <section>
        <h2>Tus capacidades</h2>
        {probadas.length > 0 && <div className="habilidades">{probadas.map(capacidad)}</div>}
        {porProbar.length > 0 && !yo.fallecimiento && (
          <>
            <h3 className="por-descubrir">Por descubrir</h3>
            <p className="tranquilo">Prueba algo relacionado y sabrás cómo se te da.</p>
            <ul className="huellas">{porProbar.map((h) => <li key={h} title={DETALLE_HABILIDAD[h]}>{NOMBRE_HABILIDAD[h]}</li>)}</ul>
          </>
        )}
        {yo.fallecimiento && porProbar.length > 0 && <p className="tranquilo">Nunca llegaste a probar: {porProbar.map((h) => NOMBRE_HABILIDAD[h].toLowerCase()).join(', ')}.</p>}
      </section>
    </div>
  );
}
