import { useState } from 'react';
import { ACCIONES_MUSICA, NOMBRE_ROL, NOMBRES_BANDA, ROLES_BANDA, SELLOS, selloPorId, type AccionMusica, type RolBanda } from '../../../datos/escena';
import { persona } from '../../../motor/consultas';
import type { Mundo } from '../../../motor/tipos';
import { buscarMusico, dejarSello, echarDeBanda, firmarConSello, formarBanda, hacerMusica, irDeSolista, probarBanda, renegociarSello, separarse } from '../../../sistemas';
import { mejorInstrumento } from '../../../sistemas/instrumentos';
import { bandasLibres, costeDejarSello, motivoNoBanda, motivoNoBuscar, motivoNoDejarSello, motivoNoEchar, motivoNoSeparar, motivoNoFormar, motivoNoMusica, motivoNoRenegociar, motivoNoSello, motivoNoSolista, pagaMusica, probabilidadBanda, probabilidadSello, reqMusica, REQ_FORMAR, REQ_SOLISTA, rolesTuyos, tuMusica, type Proyecto } from '../../../sistemas/musico';
import { limpiarTitulo } from '../../../sistemas/obras';
import { enMoneda } from '../../../sistemas/textos';
import { VARIANTES } from '../../../datos/variantes';
import { Estampa } from '../../Estampa';
import type { NombreEstampa } from '../../estampas/tablas';
import { Medidor, palabra } from '../../Medidor';
import { mayuscula } from '../../textos';
import { Fila, Gasto, propio } from '../actividades/piezas';
import { Dejar } from '../Dejar';
import { probable } from '../Empleo';
import { Crear, TuObra } from '../Obra';
import { enPalabras, Portada, type PropsEscena } from './DeporteYEspectaculo';

const DE_ROL: Record<RolBanda, NombreEstampa> = { voz: 'monologos', guitarra: 'electrica', bajo: 'bajo', bateria: 'bateria', teclado: 'teclado' };
const DE_ACCION: Record<AccionMusica, NombreEstampa> = { ensayar: 'musica', concierto: 'concierto', videoclip: 'claqueta', festival: 'fiesta', colaborar: 'manos', componer: 'pluma' };
const toca = (rol: string) => (rol in NOMBRE_ROL ? NOMBRE_ROL[rol as RolBanda] : rol === 'canto' ? 'Voz' : VARIANTES.musica!.find((v) => v.id === rol)?.nombre ?? mayuscula(rol));
const siguen = (n: number) => palabra(n, ['Llenas estadios', 'Suenas en todas partes', 'Tienes tu público', 'Te siguen los de siempre']);

/** La carrera de músico: una banda o tu propio nombre, lo que se publica y quién lo vende. */
export function Musico({ mundo, alCambiar }: PropsEscena) {
  const p = tuMusica(mundo), { exitos, antes } = mundo.datos.escena.musico;
  return (
    <>
      {p ? <EnMarcha mundo={mundo} alCambiar={alCambiar} p={p} /> : <Empezar mundo={mundo} alCambiar={alCambiar} />}
      {exitos.length > 0 && (
        <section>
          <h2>Lo más escuchado del año</h2>
          <ol className="exitos">{exitos.map((x) => <li key={`${x.titulo}${x.quien}`} className={x.tuya ? 'tuya' : undefined}><strong>{x.titulo}</strong><small>{x.quien}</small></li>)}</ol>
        </section>
      )}
      <TuObra mundo={mundo} arte="musico" />
      {antes.length > 0 && <p className="nota">Antes: {antes.map((x) => `${x.nombre} (${x.desde}-${x.hasta})`).join(', ')}.</p>}
    </>
  );
}

function Empezar({ mundo, alCambiar }: PropsEscena) {
  const roles = rolesTuyos(mundo), mejor = mejorInstrumento(mundo), bandas = bandasLibres(mundo), [rol, setRol] = useState<RolBanda>(roles[0] ?? 'voz'), [nombre, setNombre] = useState(() => NOMBRES_BANDA[(mundo.anio + mundo.semilla) % NOMBRES_BANDA.length]!), [solo, setSolo] = useState(() => persona(mundo, mundo.protagonistaId).nombre);
  const suyo = roles.includes(rol) ? rol : roles[0] ?? 'voz', noBanda = motivoNoFormar(mundo) ?? (limpiarTitulo(nombre) ? null : 'Ponle un nombre'), noSolo = motivoNoSolista(mundo) ?? (limpiarTitulo(solo) ? null : 'Pon tu nombre artístico');
  return (
    <>
      <Portada mundo={mundo} lugar="escenario" titulo="Dedicarte a la música" detalle={mejor ? `${mejor.nombre}: ${enPalabras(mejor.nivel).toLowerCase()}` : 'Todavía no tocas nada'} />
      <section>
        <h2>Bandas que buscan a alguien</h2>
        {bandas.length ? (
          <ul className="listado">
            {bandas.map((b) => { const no = motivoNoBanda(mundo, b); return <Fila key={b.cual} dibujo={<Estampa de={DE_ROL[b.rol]} />} titulo={b.nombre} detalle={`Necesitan: ${NOMBRE_ROL[b.rol].toLowerCase()}. ${siguen(b.publico)}`} precio={no ? undefined : probable(probabilidadBanda(mundo, b))} gasto={<Gasto mundo={mundo} energia={5} />} motivo={no} boton="Probar" etiqueta={`Hacer la prueba con ${b.nombre}`} alPulsar={() => alCambiar(probarBanda(mundo, b.cual))} />; })}
          </ul>
        ) : <p className="tranquilo">Para entrar en una banda hace falta tocar algo: guitarra, bajo, batería o teclado, o cantar. Practica en Aficiones.</p>}
        <p className="nota">Cambian cada año. Las conocidas piden mucho más nivel.</p>
      </section>
      <section>
        <h2>Montar la tuya</h2>
        <div className="ajuste">
          <label className="campo"><span>Nombre de la banda</span><input value={nombre} maxLength={48} onChange={(e) => setNombre(e.target.value)} /></label>
          {roles.length > 1 && <label className="campo"><span>Tú serás</span><select value={suyo} onChange={(e) => setRol(e.target.value as RolBanda)}>{roles.map((r) => <option key={r} value={r}>{NOMBRE_ROL[r]}</option>)}</select></label>}
          <div className="opciones"><button className="boton principal" disabled={!!noBanda} onClick={() => alCambiar(formarBanda(mundo, nombre, suyo))}>Formar la banda<Gasto mundo={mundo} energia={REQ_FORMAR.energia!} /></button></div>
          {noBanda && <p className="tranquilo">{noBanda}</p>}
        </div>
      </section>
      <section>
        <h2>Ir por tu cuenta</h2>
        <div className="ajuste">
          <label className="campo"><span>Nombre artístico</span><input value={solo} maxLength={48} onChange={(e) => setSolo(e.target.value)} /></label>
          <div className="opciones"><button className="boton principal" disabled={!!noSolo} onClick={() => alCambiar(irDeSolista(mundo, solo))}>Empezar en solitario<Gasto mundo={mundo} energia={REQ_SOLISTA.energia!} /></button></div>
          {noSolo && <p className="tranquilo">{noSolo}</p>}
        </div>
      </section>
    </>
  );
}

function EnMarcha({ mundo, alCambiar, p }: PropsEscena & { p: Proyecto }) {
  const banda = p.forma === 'banda', cubiertos = new Set([p.rol, ...p.miembros.map((m) => m.rol)]), huecos = banda ? ROLES_BANDA.filter((r) => !cubiertos.has(r)) : [], [rol, setRol] = useState<RolBanda | null>(null), busca = rol && huecos.includes(rol) ? rol : huecos[0], noBusca = busca ? motivoNoBuscar(mundo, busca) : null, noSeparar = motivoNoSeparar(mundo);
  return (
    <>
      <Portada mundo={mundo} lugar="escenario" con={p.miembros.map((m) => m.id)} titulo={p.nombre} detalle={`${banda ? 'Banda' : 'En solitario'} desde ${p.desde}. ${banda ? toca(p.rol) : siguen(p.publico)}`} />
      <section className="habilidades">
        <Medidor nombre="Tu público" valor={Math.round(p.publico)} texto={siguen(p.publico)} />
        {banda && <Medidor nombre="Cómo os lleváis" valor={Math.round(p.union)} texto={palabra(p.union, ['Como hermanos', 'Bien', 'Con roces', 'A punto de romper'])} />}
      </section>
      <Crear mundo={mundo} arte="musico" alCambiar={alCambiar} />
      <section>
        <h2>Este año</h2>
        <ul className="listado">
          {(Object.keys(ACCIONES_MUSICA) as AccionMusica[]).map((id) => { const f = ACCIONES_MUSICA[id], r = reqMusica(mundo, id), gana = pagaMusica(mundo, id); return (
            <Fila key={id} dibujo={<Estampa de={DE_ACCION[id]} />} titulo={f.nombre} detalle={f.detalle} precio={gana ? `+${enMoneda(mundo, gana)}` : r.coste ? enMoneda(mundo, r.coste) : undefined} gasto={<Gasto mundo={mundo} energia={r.energia!} />} motivo={motivoNoMusica(mundo, id)} boton="Hacerlo" etiqueta={`${f.nombre}: hacerlo`} alPulsar={() => alCambiar(hacerMusica(mundo, id))} />
          ); })}
        </ul>
      </section>
      <Discografica mundo={mundo} alCambiar={alCambiar} p={p} />
      {banda && (
        <section>
          <h2>La banda</h2>
          <ul className="listado">
            {p.miembros.map((m) => { const quien = persona(mundo, m.id); return <li key={m.id} className="con-dibujo"><Estampa de={DE_ROL[m.rol]} /><span><strong>{quien.nombre} {quien.apellidos[0]}</strong><small>{NOMBRE_ROL[m.rol]}, desde {m.desde}</small></span><span className="cifra" />{!motivoNoEchar(mundo, m.id) && <Dejar texto="Echar de la banda" titulo={`¿Echar a ${quien.nombre}?`} detalle="Os llevaréis peor, y los demás tomarán nota." alDejar={() => alCambiar(echarDeBanda(mundo, m.id))} />}</li>; })}
          </ul>
          {busca && (
            <div className="ajuste antes">
              <label className="campo"><span>Puesto libre</span><select value={busca} onChange={(e) => setRol(e.target.value as RolBanda)}>{huecos.map((r) => <option key={r} value={r}>{NOMBRE_ROL[r]}</option>)}</select></label>
              <div className="opciones"><button className="boton" disabled={!!noBusca} onClick={() => alCambiar(buscarMusico(mundo, busca))}>Buscar a alguien<Gasto mundo={mundo} energia={4} /></button></div>
              {noBusca && <p className="tranquilo">{noBusca}</p>}
            </div>
          )}
        </section>
      )}
      {noSeparar ? <p className="tranquilo">{noSeparar}</p> : banda ? (
        <div className="opciones">
          <Dejar texto="Seguir en solitario" titulo={`¿Dejar ${p.nombre}?`} detalle="Parte de vuestro público se viene contigo. El resto se queda con las canciones de siempre." alDejar={() => alCambiar(separarse(mundo, true))} />
          <Dejar texto="Dejar la banda" titulo={`¿Dejar ${p.nombre}?`} detalle="Podrás entrar en otra o formar una nueva." alDejar={() => alCambiar(separarse(mundo, false))} />
        </div>
      ) : <Dejar texto="Cerrar esta etapa" titulo="¿Dejar de tocar en solitario?" detalle="Podrás entrar en una banda, formar la tuya o volver a empezar por tu cuenta." alDejar={() => alCambiar(separarse(mundo, false))} />}
    </>
  );
}

function Discografica({ mundo, alCambiar, p }: { mundo: Mundo; alCambiar: (m: Mundo) => void; p: Proyecto }) {
  const suyo = p.sello && selloPorId(p.sello.id), coste = costeDejarSello(mundo), noNuevo = motivoNoRenegociar(mundo), noIrse = motivoNoDejarSello(mundo);
  if (suyo && p.sello) return (
    <section>
      <h2>Tu discográfica</h2>
      <ul className="listado"><li className="con-dibujo"><Estampa de="documento" /><span><strong>{suyo.nombre}</strong><small>Contrato hasta {p.sello.hasta}. Te quedas el {Math.round(p.sello.parte * 100)} % de lo que se vende</small></span><span className="cifra" /></li></ul>
      <div className="opciones">
        <button className="boton" disabled={!!noNuevo} onClick={() => alCambiar(renegociarSello(mundo))}>Pedir más<Gasto mundo={mundo} energia={4} /></button>
        {!noIrse && <Dejar texto="Irme de la discográfica" titulo={`¿Dejar ${suyo.nombre}?`} detalle={coste ? `Romper el contrato antes de ${p.sello.hasta} te cuesta ${enMoneda(mundo, coste)}.` : 'No tendrás que pagar nada.'} alDejar={() => alCambiar(dejarSello(mundo))} />}
      </div>
      {[noNuevo, noIrse].map((no) => propio(no)).filter((no, i, l) => no && l.indexOf(no) === i).map((no) => <p key={no} className="tranquilo">{no}</p>)}
    </section>
  );
  return (
    <section>
      <h2>Discográficas</h2>
      <ul className="listado">
        {SELLOS.map((s) => { const no = motivoNoSello(mundo, s); return <Fila key={s.id} dibujo={<Estampa de="documento" />} titulo={s.nombre} detalle={`${s.detalle}. Te quedas el ${Math.round(s.parte * 100)} %, ${s.anios} años`} precio={no ? undefined : probable(probabilidadSello(mundo, s))} gasto={<Gasto mundo={mundo} energia={5} />} motivo={no} boton="Enviar maqueta" etiqueta={`Enviar una maqueta a ${s.nombre}`} alPulsar={() => alCambiar(firmarConSello(mundo, s.id))} />; })}
      </ul>
      <p className="nota">Sin discográfica te quedas con todo, pero llegas a menos gente.</p>
    </section>
  );
}
