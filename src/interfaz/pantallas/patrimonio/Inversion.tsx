import { useState } from 'react';
import { ACTIVOS, activoPorId, IMPORTES_INVERSION, type TipoActivo } from '../../../datos/inversiones';
import { edadDe, protagonista } from '../../../motor/consultas';
import type { Mundo } from '../../../motor/tipos';
import { desinvertir, invertir } from '../../../sistemas';
import { dividendosPrevistos, participacion, alVender, motivoNoInvertir, motivoNoVender, topePensiones, valorInversiones } from '../../../sistemas/inversiones';
import { enMoneda } from '../../../sistemas/textos';
import { SECTORES_BOLSA, type SectorBolsa } from '../../../datos/bolsa';
import { COYUNTURAS, nombreActivo } from '../../../sistemas/mercado';
import { Dialogo } from '../../Dialogo';
import { GraficoAnual } from '../../GraficoSaldo';
import { Datos, porcentaje, propio, type PropsPatrimonio } from './piezas';
import { Estampa } from '../../Estampa';
import { estampaActivo } from '../../estampas/tablas';

const TIPOS: [TipoActivo, string][] = [['ahorro', 'Depósitos'], ['fondo', 'Fondos'], ['accion', 'Acciones'], ['pensiones', 'Pensiones'], ['cripto', 'Criptomonedas']];
const AVISO: Record<TipoActivo, string> = {
  ahorro: 'Lo más seguro. Apenas gana a la subida de los precios.', fondo: 'Reparten tu dinero entre muchas empresas. A la larga suelen subir, con años malos por el camino.',
  accion: 'Una sola empresa. Puede doblar su valor o quebrar, y entonces lo pierdes todo.', pensiones: 'Rinde más que un fondo tranquilo, pero no puedes tocarlo hasta jubilarte.',
  cripto: 'Una apuesta. No pongas nada que no puedas perder.',
};

/** Los últimos años de una inversión: hacia arriba los buenos, hacia abajo los malos. */
function Pasado({ cambios, nombre }: { cambios: number[]; nombre: string }) {
  if (cambios.length < 2) return null;
  const tope = Math.max(0.12, ...cambios.map(Math.abs)), alto = 22;
  return (
    <svg className="pasado" viewBox={`0 0 ${cambios.length * 10} ${alto * 2}`} style={{ width: cambios.length * 10 }} role="img" aria-label={`${nombre}, últimos ${cambios.length} años: ${cambios.map(porcentaje).join(', ')}`}>
      {cambios.map((c, i) => { const h = Math.max(1.5, (Math.abs(c) / tope) * (alto - 1)); return <rect key={i} x={i * 10 + 1} y={c >= 0 ? alto - h : alto} width={8} height={h} rx={1.5} className={c >= 0 ? undefined : 'baja'} />; })}
    </svg>
  );
}

const precioAccion = (mundo: Mundo, n: number) => `${enMoneda(mundo, 0).replace('0', n.toLocaleString('es-ES', { maximumFractionDigits: 2, minimumFractionDigits: 2 }))}`;
const millones = (mundo: Mundo, n: number) => enMoneda(mundo, 0).replace('0', n >= 1000 ? `${(n / 1000).toLocaleString('es-ES', { maximumFractionDigits: 1 })} mil millones` : `${n.toLocaleString('es-ES')} millones`);

function Invertir({ mundo, alCambiar, id, alCerrar }: PropsPatrimonio & { id: string; alCerrar: () => void }) {
  const a = activoPorId(id), tope = topePensiones(mundo), { efectivo } = mundo.datos.dinero, x = mundo.datos.mercado.bolsa[id], tuya = participacion(mundo, id);
  const [texto, setTexto] = useState(String(a.tipo === 'pensiones' ? tope : 500));
  const importe = Math.round(Number(texto.replace(/\D/g, '')) || 0), motivo = motivoNoInvertir(mundo, id, importe);
  const rapidos = a.tipo === 'pensiones' ? [500, tope] : [...IMPORTES_INVERSION, ...(efectivo > 1000 ? [Math.floor(efectivo)] : [])];
  return (
    <Dialogo titulo={`Invertir en ${nombreActivo(mundo, id)}`} alCerrar={alCerrar}>
      {x ? (
        <>
          <p>{x.noticia ?? (x.nombre === a.nombre ? a.detalle : 'Acaba de salir a bolsa y todavía nadie sabe qué esperar.')} {AVISO.accion}</p>
          {x.serie.length > 2 && <GraficoAnual puntos={x.serie.map((valor, i) => ({ anio: mundo.anio - x.serie.length + 1 + i, valor }))} desdeCero={false} nombre={`Precio de ${x.nombre}`} cuenta={(p) => ({ antes: `Una acción, en ${p.anio}`, valor: precioAccion(mundo, p.valor) })} />}
          <Datos datos={[['Sector', SECTORES_BOLSA[a.sector!].nombre], ['Precio de una acción', precioAccion(mundo, x.precio)], ['La empresa entera vale', millones(mundo, x.valor)], [x.beneficio >= 0 ? 'El último año ganó' : 'El último año perdió', millones(mundo, Math.abs(x.beneficio))], ['Dividendo', a.dividendo ? `${porcentaje(a.dividendo).replace('+', '')} al año` : 'No reparte'], ...(tuya > 0.0001 ? [['Es tuyo', porcentaje(tuya).replace('+', '')] as [string, string]] : [])]} />
        </>
      ) : <p>{a.detalle} {AVISO[a.tipo]}</p>}
      <label className="campo"><span>Cuánto pones. Tienes {enMoneda(mundo, efectivo)}</span><input inputMode="numeric" value={texto} maxLength={12} onChange={(e) => setTexto(e.target.value.replace(/\D/g, ''))} /></label>
      <div className="fichas">{rapidos.map((n) => <button key={n} aria-pressed={n === importe} disabled={!!motivoNoInvertir(mundo, id, n)} onClick={() => setTexto(String(n))}>{n === Math.floor(efectivo) && n !== tope ? 'Todo' : enMoneda(mundo, n)}</button>)}</div>
      {motivo && <p className="impide">{motivo}.</p>}
      <div className="acciones">
        <button className="boton principal" disabled={!!motivo} onClick={() => { alCambiar(invertir(mundo, id, importe)); alCerrar(); }}>Invertir {enMoneda(mundo, importe)}</button>
        <button className="boton suave" onClick={alCerrar}>Volver</button>
      </div>
    </Dialogo>
  );
}

export function Inversion({ mundo, alCambiar }: PropsPatrimonio) {
  const [tipo, setTipo] = useState<TipoActivo>('accion'), [sector, setSector] = useState<SectorBolsa>('tecnologia');
  const [elegida, setElegida] = useState<string | null>(null);
  const viva = !protagonista(mundo).fallecimiento, { cartera } = mundo.datos.inversiones, { cambio, pasado, estado, titulares, bolsa } = mundo.datos.mercado, { realizado, dividendos } = mundo.datos.inversiones;
  const tuyas = Object.entries(cartera), total = valorInversiones(mundo), puesto = tuyas.reduce((n, [, p]) => n + p.coste, 0);
  return (
    <>
      <section>
        <h2>{tuyas.length ? 'Tu dinero invertido' : 'No tienes nada invertido'}</h2>
        {tuyas.length > 0 && <><p className="dinero">{enMoneda(mundo, total)}</p><p className="situacion">Pusiste {enMoneda(mundo, puesto)}. {total >= puesto ? `Ganas ${enMoneda(mundo, total - puesto)}` : `Pierdes ${enMoneda(mundo, puesto - total)}`} si vendieras hoy, antes de la comisión.</p></>}
        {(tuyas.length > 0 || realizado !== 0 || dividendos > 0) && <Datos datos={[...(dividendosPrevistos(mundo) ? [['Dividendos este año', enMoneda(mundo, dividendosPrevistos(mundo))] as [string, string]] : []), ['Dividendos cobrados hasta hoy', enMoneda(mundo, dividendos)], [realizado >= 0 ? 'Ganado en lo que ya vendiste' : 'Perdido en lo que ya vendiste', enMoneda(mundo, Math.abs(realizado))]]} />}
        {tuyas.length > 0 && (
          <ul className="listado">
            {tuyas.map(([id, p]) => {
              const motivo = motivoNoVender(mundo, id), nombre = nombreActivo(mundo, id);
              return (
                <li key={id} className="con-dibujo">
                  <Estampa de={estampaActivo(activoPorId(id))} />
                  <span><strong>{nombreActivo(mundo, id)}</strong><small>{participacion(mundo, id) >= 0.01 && `Tienes el ${porcentaje(participacion(mundo, id)).replace("+", "")}. `}Pusiste {enMoneda(mundo, p.coste)}{cambio[id] !== undefined && `. El último año, ${porcentaje(cambio[id]!)}`}</small>{propio(motivo) && viva && <small className="falta">{propio(motivo)}</small>}</span>
                  <span className="cifra"><b>{enMoneda(mundo, p.valor)}</b><small>{porcentaje(p.valor / p.coste - 1)}</small></span>
                  {viva && !motivo && <span className="opciones">
                    <button className="boton" onClick={() => alCambiar(desinvertir(mundo, id, 0.5))} aria-label={`Vender la mitad de ${nombre}`}>Vender la mitad</button>
                    <button className="boton suave" onClick={() => alCambiar(desinvertir(mundo, id, 1))} aria-label={`Vender todo ${nombre}`}>Todo por {enMoneda(mundo, alVender(mundo, id, 1).neto)}</button>
                  </span>}
                </li>
              );
            })}
          </ul>
        )}
      </section>
      <section>
        <h2>Este año en la bolsa</h2>
        <p className="situacion">La economía: {COYUNTURAS[estado].nombre.toLowerCase()}. {COYUNTURAS[estado].detalle}</p>
        {titulares.length > 0 && <ul className="huellas">{titulares.map((t) => <li key={t}>{t}</li>)}</ul>}
      </section>
      {viva && (
        <section>
          <h2>Dónde invertir</h2>
          {edadDe(mundo, protagonista(mundo)) < 18 ? <p className="tranquilo">Podrás invertir a los 18 años.</p> : (
            <>
              <div className="fichas" role="group" aria-label="Tipo de inversión">{TIPOS.map(([id, nombre]) => <button key={id} aria-pressed={tipo === id} onClick={() => setTipo(id)}><Estampa de={estampaActivo({ id: '', tipo: id })} mini />{nombre}</button>)}</div>
              <p className="tranquilo antes">{AVISO[tipo]}</p>
              {tipo === 'accion' && <label className="campo"><span>Sector</span><select value={sector} onChange={(e) => setSector(e.target.value as SectorBolsa)}>{Object.entries(SECTORES_BOLSA).map(([id, s]) => <option key={id} value={id}>{s.nombre}</option>)}</select></label>}
              <ul className="listado activos">
                {ACTIVOS.filter((a) => a.tipo === tipo && (tipo !== 'accion' || a.sector === sector)).map((a) => ({ ...a, nombre: nombreActivo(mundo, a.id), detalle: bolsa[a.id]?.noticia ?? (bolsa[a.id] && bolsa[a.id]!.nombre !== a.nombre ? 'Acaba de llegar a la bolsa.' : a.detalle) })).map((a) => (
                  <li key={a.id} className="con-dibujo">
                    <Estampa de={estampaActivo(a)} />
                    <span><strong>{a.nombre}</strong><small>{a.detalle}</small></span>
                    <span className="cifra">{bolsa[a.id] && <b>{precioAccion(mundo, bolsa[a.id]!.precio)}</b>}<Pasado cambios={pasado[a.id] ?? []} nombre={a.nombre} />{cambio[a.id] !== undefined && <small>{porcentaje(cambio[a.id]!)} este año</small>}</span>
                    <button className="boton" disabled={!!mundo.datos.sucesos.pendiente} onClick={() => setElegida(a.id)} aria-label={`Invertir en ${a.nombre}`}>{tipo === 'accion' ? 'Ver' : 'Invertir'}</button>
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>
      )}
      {elegida && <Invertir mundo={mundo} alCambiar={alCambiar} id={elegida} alCerrar={() => setElegida(null)} />}
    </>
  );
}
