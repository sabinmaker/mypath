import { ATRIBUTOS, DETALLE_ATRIBUTO, NOMBRE_ATRIBUTO, RASGOS, TALENTOS, TALENTOS_IDS } from '../../datos/caracter';
import { edadDe, protagonista } from '../../motor/consultas';
import type { Mundo } from '../../motor/tipos';
import { detalleOrientacion, EDAD_ORIENTACION, nombreOrientacion } from '../../sistemas/armario';
import { aparienciaDe } from '../../sistemas/apariencia';
import { caracterDe, comoSeTeDa } from '../../sistemas/caracter';
import { describirReputacion, reputacionDe } from '../../sistemas/reputacion';
import { describirFama, famaDe, motivosFama } from '../../sistemas/popularidad';
import { Medidor, MedidorFama, palabra } from '../Medidor';
import { Estampa } from '../Estampa';
import { DE_TALENTO } from '../estampas/tablas';
import { nombreRasgo } from '../textos';

const masculino = (s: string) => s.replace(/a$/, 'o');

/** Todo lo que te distingue: cómo eres, cómo te ven y si tienes algún talento. */
export function Caracter({ mundo }: { mundo: Mundo }) {
  const yo = protagonista(mundo), c = caracterDe(mundo, yo.id), edad = edadDe(mundo, yo);
  const { cambios } = mundo.datos.madurez, apariencia = aparienciaDe(mundo, yo.id);
  const dato = (nombre: string, valor: number, texto: string, detalle: string) => <div key={nombre}><Medidor nombre={nombre} valor={valor} texto={texto} /><p>{detalle}</p></div>;
  const gusta = edadDe(mundo, yo) >= EDAD_ORIENTACION ? nombreOrientacion(yo.sexo, c.atraccion) : null;
  return (
    <div className="caracter">
      <section>
        <h2>Tu carácter</h2>
        <dl className="explicados">{c.rasgos.map((r) => <div key={r}><dt>{nombreRasgo(r, yo.sexo)}</dt><dd>{RASGOS[r]!.detalle}</dd></div>)}{gusta && <div><dt>{gusta}</dt><dd>{detalleOrientacion(gusta).replace(/^Le/, 'Te')}</dd></div>}</dl>
        {cambios.length > 0 && (
          <details>
            <summary>Cómo has ido cambiando</summary>
            <ul className="recientes">{cambios.map((x) => <li key={x.anio}><small>{x.anio}</small><p>{x.pierde ? `De ${nombreRasgo(x.pierde, yo.sexo).toLowerCase()} a ${nombreRasgo(x.gana, yo.sexo).toLowerCase()}` : `Te vuelves ${nombreRasgo(x.gana, yo.sexo).toLowerCase()}`}</p></li>)}</ul>
          </details>
        )}
      </section>
      <section>
        <h2>Lo que ven los demás</h2>
        <div className="habilidades">
          {dato('Apariencia', apariencia, palabra(apariencia, ['Muy alta', 'Alta', 'Media', 'Baja']), 'Cuenta en las primeras impresiones. Mejora con la salud, el ejercicio y una imagen cuidada.')}
          {edad >= 12 && dato('Reputación', reputacionDe(mundo), describirReputacion(reputacionDe(mundo)), 'Lo que los demás dicen de ti.')}
          {famaDe(mundo) > 0 && (
            <div>
              <MedidorFama valor={famaDe(mundo)} texto={describirFama(famaDe(mundo))} />
              <p>Lo famosa que es tu cara para quien no te conoce. Se va perdiendo si nada la alimenta.</p>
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
            return dato(NOMBRE_ATRIBUTO[a], valor, a === 'carisma' || a === 'humor' ? masculino(texto) : texto, DETALLE_ATRIBUTO[a]);
          })}
        </div>
      </section>
      <section>
        <h2>Tu talento</h2>
        <p className="tranquilo">Estos son los talentos posibles. Para saber cómo se te da cada uno, tienes que practicarlo.</p>
        <ul className="listado">
          {TALENTOS_IDS.map((id) => {
            const x = comoSeTeDa(mundo, id);
            return <li key={id} className="con-estampa"><Estampa de={DE_TALENTO[id]!} /><span><strong>{TALENTOS[id].nombre}</strong><small>{TALENTOS[id].detalle}</small></span><span className="cifra"><b>{x.nivel}</b>{x.ritmo && <small>{x.ritmo}</small>}</span></li>;
          })}
        </ul>
      </section>
    </div>
  );
}
