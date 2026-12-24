import { useState } from 'react';
import { NIVELES_VIDA, type NivelVida } from '../../../datos/precios';
import { edadDe, persona, protagonista } from '../../../motor/consultas';
import type { Mundo } from '../../../motor/tipos';
import { vivirComo } from '../../../sistemas';
import { conviviente, deudaTotal, loQueTienes, motivoNoNivel, padresVivos, patrimonioNeto, prevision, type Linea } from '../../../sistemas/dinero';
import { edadCuentas } from '../../../sistemas/lugar';
import { COYUNTURAS } from '../../../sistemas/mercado';
import { netoDe } from '../../../sistemas/ocupaciones';
import { enMoneda } from '../../../sistemas/textos';
import { GraficoAnual } from '../../GraficoSaldo';
import { Opciones } from '../../Opciones';
import type { SitioDinero } from '../Patrimonio';
import type { PropsPatrimonio } from './piezas';
import { Estampa } from '../../Estampa';
import { DE_VIDA } from '../../estampas/tablas';

type Ritmo = 'anio' | 'mes';
function Tabla({ mundo, lineas, total, texto, ritmo }: { mundo: Mundo; lineas: Linea[]; total: number; texto: string; ritmo: Ritmo }) {
  const orden = [...lineas].sort((a, b) => b.importe - a.importe || 0), k = ritmo === 'mes' ? 12 : 1, entra = orden.filter((l) => l.importe > 0), sale = orden.filter((l) => l.importe < 0).reverse();
  const cifra = (n: number) => `${n > 0 ? '+' : ''}${enMoneda(mundo, n / k)}`, suma = (l: Linea[]) => l.reduce((n, x) => n + x.importe, 0);
  const grupo = (titulo: string, l: Linea[]) => l.length > 0 && (
    <tbody>
      <tr className="titulo"><th scope="rowgroup">{titulo}</th><td>{cifra(suma(l))}</td></tr>
      {l.map((x) => <tr key={x.concepto} className={x.importe > 0 ? 'entra' : undefined}><th scope="row">{x.concepto}</th><td>{cifra(x.importe)}</td></tr>)}
    </tbody>
  );
  return <table className="cuentas">{grupo('Entra', entra)}{grupo('Sale', sale)}<tfoot><tr><th scope="row">{texto}</th><td>{cifra(total)}</td></tr></tfoot></table>;
}

export function Cuentas({ mundo, alCambiar, irA }: PropsPatrimonio & { irA: (p: SitioDinero) => void }) {
  const yo = protagonista(mundo), edad = edadDe(mundo, yo), desde = edadCuentas(mundo), viva = !yo.fallecimiento;
  const { efectivo, vivienda, nivel, cuentas, historial, registro } = mundo.datos.dinero;
  const [ritmo, setRitmo] = useState<Ritmo>('anio'), [todos, setTodos] = useState(false);
  const tienes = loQueTienes(mundo), neto = patrimonioNeto(mundo), hayMas = Object.values(tienes).some(Boolean), deuda = deudaTotal(mundo), pareja = conviviente(mundo), previsto = prevision(mundo);
  const { tuyas } = mundo.datos.empresas, { cartera } = mundo.datos.inversiones, ganan = tuyas.reduce((n, e) => n + (e.historial.at(-1)?.beneficio ?? 0), 0), dif = Object.values(cartera).reduce((n, p) => n + p.valor - p.coste, 0);
  const tarjetas: [SitioDinero, string, string, string][] = [
    ...(deuda > 0 ? [['deudas', 'Debes', enMoneda(mundo, deuda), 'Hipotecas y préstamos'] as [SitioDinero, string, string, string]] : []),
    ...(tuyas.length ? [['empresas', 'Tus empresas', enMoneda(mundo, ganan), `${ganan >= 0 ? 'Ganaron' : 'Perdieron'} el último año`] as [SitioDinero, string, string, string]] : []),
    ...(Object.keys(cartera).length ? [['inversiones', 'Tus inversiones', `${dif > 0 ? '+' : ''}${enMoneda(mundo, dif)}`, dif >= 0 ? 'Lo que ganas ahora' : 'Lo que pierdes ahora'] as [SitioDinero, string, string, string]] : []),
  ];
  const importantes = [...registro].reverse(), coyuntura = COYUNTURAS[mundo.datos.mercado.estado];

  return (
    <>
      <section>
        <h2>{efectivo < 0 ? 'Estás en números rojos' : edad < desde && efectivo === 0 ? 'Todavía no tienes dinero propio' : 'Tu dinero'}</h2>
        {(edad >= desde || efectivo !== 0) ? <p className={`dinero ${efectivo < 0 ? 'rojo' : ''}`}>{enMoneda(mundo, efectivo)}</p> : <p className="situacion">Tu familia se ocupa de todo. Desde los {desde} años podrás trabajar y tener tus cuentas.</p>}
        {tarjetas.length > 0 && <div className="resumen-dinero">{tarjetas.map(([parte, nombre, cifra, detalle]) => <button key={parte} onClick={() => irA(parte)}><span>{nombre}</span><b>{cifra}</b><small>{detalle}</small></button>)}</div>}
        {(hayMas || deuda > 0) && (
          <table className="cuentas balance">
            <tbody>
              {([['En el banco', efectivo], ['Casas', tienes.casas], ['Vehículos y objetos', tienes.bienes], ['Colección', tienes.coleccion], ['Inversiones', tienes.inversiones], ['Empresas', tienes.negocios], ['Lo que debes', -deuda]] as [string, number][]).filter(([, n]) => n).map(([nombre, n]) => <tr key={nombre}><th scope="row">{nombre}</th><td>{enMoneda(mundo, n)}</td></tr>)}
            </tbody>
            <tfoot><tr><th scope="row">Tu patrimonio</th><td>{enMoneda(mundo, neto)}</td></tr></tfoot>
          </table>
        )}
        {historial.length > 2 && <GraficoAnual puntos={historial.map((h) => ({ anio: h.anio, valor: h.saldo }))} nombre="Evolución de tu patrimonio" cuenta={(p) => ({ antes: `Con ${p.anio - yo.nacimiento.anio} años, en ${p.anio}`, valor: enMoneda(mundo, p.valor) })} />}
        {edad >= 14 && <p className="situacion antes">La economía: {coyuntura.nombre.toLowerCase()}. {coyuntura.detalle}</p>}
      </section>

      {edad >= desde && (
        <section>
          <div className="cabecera-cuentas"><h2>Ingresos y gastos</h2><Opciones nombre="Ver las cuentas" valor={ritmo} opciones={[['anio', 'Al año'], ['mes', 'Al mes']]} alElegir={setRitmo} /></div>
          <div className="dos">
            {cuentas && <div><h3>El último año</h3><Tabla mundo={mundo} lineas={cuentas.lineas} total={cuentas.fin - cuentas.inicio} texto={cuentas.fin >= cuentas.inicio ? 'Has ahorrado' : 'Has perdido'} ritmo={ritmo} /></div>}
            {viva && <div><h3>Si todo sigue igual</h3>{previsto.lineas.length ? <Tabla mundo={mundo} lineas={previsto.lineas} total={previsto.total} texto={previsto.total >= 0 ? 'Ahorrarías' : 'Perderías'} ritmo={ritmo} /> : <p className="tranquilo">Sin ingresos ni gastos: tu familia te mantiene.</p>}</div>}
          </div>
        </section>
      )}
      {pareja && viva && <p className="tranquilo">{persona(mundo, pareja).nombre} gana {enMoneda(mundo, netoDe(mundo, pareja))} al año. Pagáis la casa y los hijos según lo que hayáis acordado; lo que ves son tus cuentas.</p>}

      {importantes.length > 0 && (
        <section>
          <h2>Movimientos importantes</h2>
          <table className="cuentas movimientos"><tbody>{(todos ? importantes : importantes.slice(0, 8)).map((m, i) => <tr key={i} className={m.importe > 0 ? 'entra' : undefined}><th scope="row">{m.concepto}<small>{m.anio}</small></th><td>{m.importe > 0 ? '+' : ''}{enMoneda(mundo, m.importe)}</td></tr>)}</tbody></table>
          {importantes.length > 8 && <button className="boton suave antes" onClick={() => setTodos(!todos)}>{todos ? 'Ver solo los últimos' : `Ver los ${importantes.length}`}</button>}
        </section>
      )}

      {viva && edad >= 18 && (
        <section>
          <h2>Cómo vives</h2>
          <div className="elecciones">
            {(Object.keys(NIVELES_VIDA) as NivelVida[]).map((n) => {
              const no = n === nivel ? null : motivoNoNivel(mundo, n), { total } = prevision(mundo, vivienda, n);
              return (
                <button key={n} aria-pressed={n === nivel} disabled={!!no} onClick={() => n !== nivel && alCambiar(vivirComo(mundo, n))}>
                  <Estampa de={DE_VIDA[n]!} /><strong>{NIVELES_VIDA[n].nombre}</strong><small>{no ?? NIVELES_VIDA[n].detalle}</small>
                  <b>{total >= 0 ? `Ahorras ${enMoneda(mundo, total)}` : `Pierdes ${enMoneda(mundo, -total)}`} al año</b>
                </button>
              );
            })}
          </div>
          {vivienda === 'familia' && padresVivos(mundo).length > 0 && <p className="tranquilo antes">En casa de tu familia, casi nada corre de tu cuenta.</p>}
        </section>
      )}
    </>
  );
}
