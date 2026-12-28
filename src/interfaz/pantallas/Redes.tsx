import { DESDE_PODCAST, oyentesTexto, tuPodcast } from '../../sistemas/podcast';
import { Podcast } from './Podcast';
import { BadgeCheck, BookText, Camera, Cat, ChefHat, Dog, Flower2, Gamepad2, Ghost, Mountain, Music, Rocket, type LucideIcon } from 'lucide-react';
import { useState } from 'react';
import { BOTS, COLORES_PERFIL, CUENTA_EN, EDAD_REDES, EDAD_REDES_PERMISO, FICHAS_RED, FOTOS_PERFIL, formatoDe, NOMBRE_CUALIDAD, NOMBRE_FOTO, REDES, TEMAS, VER_MODA, type FormatoId, type FotoPerfil, type Red, type Tema } from '../../datos/redes';
import { edadDe, nombreCompleto, persona, protagonista } from '../../motor/consultas';
import type { Mundo } from '../../motor/tipos';
import { abandonarCuenta, abrirCuenta, colaborar, comprarBots, editarCuenta, mirarModa, pedirPermisoRedes, pedirMonetizacion, pedirVerificacion, promocionar, publicar, volverCuenta } from '../../sistemas';
import { describirPopularidad, popularidadDe } from '../../sistemas/popularidad';
import { audienciaDe, cobra, costeBots, creadoresConocidos, cuentaDe, describirTiron, edadParaRedes, eresCreador, faltaCobrar, modaVista, motivoNoAbrir, motivoNoModa, motivoNoMonetizar, motivoNoBots, motivoNoColaborar, motivoNoPedirRedes, motivoNoPromo, motivoNoPublicar, motivoNoVerificar, motivoUsuario, ofertasDe, probabilidadColaborar, requisitosPublicar, SEGUIDORES_PROMO, tiron, riesgoBots, usuariosPropuestos, type Cuenta, type Publicacion } from '../../sistemas/redes';
import { enMoneda } from '../../sistemas/textos';
import { cifrasDe, tituloDe } from '../cifrasRed';
import { enLista } from '../textos';
import { Dialogo } from '../Dialogo';
import { Opciones } from '../Opciones';
import { Retrato } from '../Retrato';
import { Gasto, propio } from './actividades/piezas';
import { probable } from './Empleo';

type Props = { mundo: Mundo; alCambiar: (mundo: Mundo) => void; alAbrirPersona: (id: string) => void };
const DIBUJOS: Record<Exclude<FotoPerfil['que'], 'retrato'>, LucideIcon> = { gato: Cat, perro: Dog, montana: Mountain, musica: Music, mando: Gamepad2, cocina: ChefHat, camara: Camera, cohete: Rocket, flor: Flower2, fantasma: Ghost, libro: BookText };
const cifra = (n: number) => Math.round(n).toLocaleString('es-ES', { useGrouping: 'always' } as Intl.NumberFormatOptions);
/** Para donde no cabe el número entero: 1,2 M. */
const breve = (n: number) => (n < 10_000 ? cifra(n) : n.toLocaleString('es-ES', { notation: 'compact', maximumFractionDigits: 1 }));
const signo = (n: number) => (n > 0 ? `+${cifra(n)}` : n < 0 ? `−${cifra(-n)}` : '0');

/** El logotipo original de cada red, guardado en el juego. El del pódcast es propio. */
export const Logo = ({ red, tamano = 32 }: { red: Red | 'podcast'; tamano?: number }) => <img className="logo-red" src={`./redes/${red}.svg`} alt="" width={tamano} height={tamano} />;

function FotoDePerfil({ mundo, foto }: { mundo: Mundo; foto: FotoPerfil }) {
  const Dibujo = foto.que === 'retrato' ? null : DIBUJOS[foto.que];
  return <span className="foto-perfil" style={{ background: COLORES_PERFIL[foto.color]![1] }}>{Dibujo ? <Dibujo aria-hidden /> : <Retrato mundo={mundo} id={mundo.protagonistaId} tamano="pequena" />}</span>;
}

/** Nombre de usuario, nombre visible y foto: sirve para abrir una cuenta y para cambiarla. */
function Datos({ mundo, red, cuenta, boton, impide, alEnviar }: { mundo: Mundo; red: Red; cuenta?: Cuenta; boton: string; impide: string | null; alEnviar: (usuario: string, nombre: string, foto: FotoPerfil) => void }) {
  const propuestos = usuariosPropuestos(mundo);
  const [usuario, setUsuario] = useState(cuenta?.usuario ?? propuestos[0] ?? ''), [nombre, setNombre] = useState(cuenta?.nombre ?? nombreCompleto(protagonista(mundo)).slice(0, 30));
  const [foto, setFoto] = useState<FotoPerfil>(cuenta?.foto ?? { que: 'retrato', color: 0 }), malo = motivoUsuario(usuario), pierde = cuenta?.verificada && usuario !== cuenta.usuario;
  return (
    <form className="formulario datos-red" onSubmit={(e) => { e.preventDefault(); if (!malo && !impide) alEnviar(usuario, nombre, foto); }}>
      <label className="campo"><span>Nombre de usuario</span>
        <input value={usuario} maxLength={24} autoCapitalize="none" autoComplete="off" spellCheck={false} aria-invalid={!!malo} onChange={(e) => setUsuario(e.target.value.toLowerCase().replace(/\s/g, ''))} />
        {malo ? <small className="falta">{malo}</small> : pierde ? <small className="falta">Con otro nombre pierdes la verificación</small> : null}
      </label>
      {!cuenta && <div className="fichas menores" role="group" aria-label="Nombres propuestos">{propuestos.map((x) => <button type="button" key={x} aria-pressed={x === usuario} onClick={() => setUsuario(x)}>{x}</button>)}</div>}
      <label className="campo"><span>Nombre que se ve</span><input value={nombre} maxLength={30} autoComplete="off" onChange={(e) => setNombre(e.target.value)} /></label>
      <div>
        <h3>Foto de perfil</h3>
        <div className="fotos-perfil" role="group" aria-label="Foto de perfil">
          {FOTOS_PERFIL.map((que) => <button type="button" key={que} aria-pressed={foto.que === que} aria-label={NOMBRE_FOTO[que]} title={NOMBRE_FOTO[que]} onClick={() => setFoto({ ...foto, que })}><FotoDePerfil mundo={mundo} foto={{ ...foto, que }} /></button>)}
        </div>
        <div className="fondos-perfil" role="group" aria-label="Color de fondo">
          {COLORES_PERFIL.map(([n, color], i) => <button type="button" key={n} aria-pressed={foto.color === i} aria-label={n} title={n} style={{ background: color }} onClick={() => setFoto({ ...foto, color: i })} />)}
        </div>
      </div>
      {impide && <p className="impide">{impide}</p>}
      <div className="opciones"><button className="boton principal" disabled={!!malo || !!impide}><Logo red={red} tamano={22} />{boton}</button></div>
    </form>
  );
}

function Resultado({ mundo, red, p }: { mundo: Mundo; red: Red; p: Publicacion }) {
  const f = formatoDe(red, p.formato);
  return (
    <section className="resultado-red" aria-live="polite">
      <h3>{tituloDe(p)}</h3>
      <p>{f.titulo ? `«${p.titulo}»` : `${f.nombre} de ${TEMAS[p.tema].nombre.toLowerCase()}`}</p>
      <dl>{cifrasDe(mundo, red, p).map(([n, v]) => <div key={n}><dt>{n}</dt><dd>{v}</dd></div>)}</dl>
    </section>
  );
}

const Requisitos = ({ titulo, bien, faltan }: { titulo: string; bien: string; faltan: string[] }) => (
  <div><h3>{titulo}</h3>{faltan.length ? <><p>Te falta:</p><ul>{faltan.map((x) => <li key={x}>{x}</li>)}</ul></> : <p>{bien}</p>}</div>
);

const riesgo = (p: number) => (p < 0.15 ? 'Riesgo bajo' : p < 0.35 ? 'Riesgo medio' : 'Riesgo alto');
/** Seguidores falsos: suben al momento, y al acabar el año la red puede darse cuenta. */
function Bots({ mundo, cuenta: c, alCambiar }: { mundo: Mundo; cuenta: Cuenta; alCambiar: (mundo: Mundo) => void }) {
  const { publico, nombre } = FICHAS_RED[c.red], no = propio(motivoNoBots(mundo, c.red, BOTS[0]![0]));
  return (
    <section>
      <h2>Comprar {publico}</h2>
      <p className="tranquilo">Son bots: hacen bulto, pero no ven lo que publicas. Al acabar el año puede que no pase nada o que {nombre} te cierre la cuenta.{c.falsos ? ` Ahora tienes ${cifra(c.falsos)}.` : ''}</p>
      {!!c.comprados && <p className="situacion">Este año has comprado {cifra(c.comprados)}. {riesgo(riesgoBots(c))} de que te cierren la cuenta.</p>}
      {no && !no.startsWith('Necesitas') && <p className="tranquilo">{no}.</p>}
      <ul className="listado">
        {BOTS.map(([n]) => { const motivo = motivoNoBots(mundo, c.red, n); return (
          <li key={n}><span><strong>{cifra(n)} {publico}</strong><small>{riesgo(riesgoBots(c, n))}{motivo?.startsWith('Necesitas') ? '. No te llega el dinero' : ''}</small></span><span className="cifra"><b>{enMoneda(mundo, costeBots(mundo, n))}</b></span><button className="boton" disabled={!!motivo} onClick={() => alCambiar(comprarBots(mundo, c.red, n))} aria-label={`Comprar ${cifra(n)} ${publico}`}>Comprar</button></li>
        ); })}
      </ul>
    </section>
  );
}

/** Lo que pagan las marcas por salir en tu cuenta. */
function Promociones({ mundo, cuenta: c, alCambiar }: { mundo: Mundo; cuenta: Cuenta; alCambiar: (mundo: Mundo) => void }) {
  const ofertas = ofertasDe(mundo, c), { publico } = FICHAS_RED[c.red], menor = edadDe(mundo, protagonista(mundo)) < 18;
  return (
    <section>
      <h2>Promociones</h2>
      <p className="tranquilo">{menor ? 'Podrás hacerlas a los 18 años.' : ofertas.length ? 'Marcas que este año te pagan por anunciarlas. Se cobra al momento, pero si haces muchas o no van contigo, hay quien deja de seguirte.' : c.seguidores < SEGUIDORES_PROMO ? `Las marcas se fijan en ti a partir de ${cifra(SEGUIDORES_PROMO)} ${publico}.` : 'Este año ninguna marca quiere salir en tu cuenta. Cuentan los seguidores de verdad y tu reputación.'}</p>
      {!menor && ofertas.length > 0 && <ul className="listado">
        {ofertas.map((o) => { const motivo = motivoNoPromo(mundo, c.red, o.id); return (
          <li key={o.id}><span><strong>{o.marca}</strong><small>{motivo ?? `${TEMAS[o.tema].nombre}. ${o.choca ? 'No va mucho contigo' : 'Pega con lo que haces'}`}</small></span><span className="cifra"><b>{enMoneda(mundo, o.pago)}</b></span><button className="boton" disabled={!!motivo} onClick={() => alCambiar(promocionar(mundo, c.red, o.id))} aria-label={`Aceptar la promoción de ${o.marca}`}>Aceptar</button></li>
        ); })}
      </ul>}
    </section>
  );
}

function TuCuenta({ mundo, cuenta: c, alCambiar, alAbrirPersona }: Props & { cuenta: Cuenta }) {
  const { red } = c, f = FICHAS_RED[red], { disponibles, creadores } = mundo.datos.redes;
  const [formato, setFormato] = useState<FormatoId>(f.formatos.at(-1)!.id), [tema, setTema] = useState<Tema>(c.publicaciones[0]?.tema ?? f.temas[0]!);
  const [titulo, setTitulo] = useState(''), [editando, setEditando] = useState(false), [dejando, setDejando] = useState(false);
  // Solo se enseña el resultado de lo último que se ha hecho.
  const [alEntrar, setAlEntrar] = useState(c.total.publicaciones);
  const [visto, setVisto] = useState(mundo.datos.diario.length);
  const ficha = formatoDe(red, formato), motivo = motivoNoPublicar(mundo, red, formato), req = requisitosPublicar(mundo, red, formato), hechas = mundo.datos.energia.veces[req.clave] ?? 0;
  const noColabora = motivoNoColaborar(mundo, red), noCobra = faltaCobrar(mundo, c), motivoInsignia = motivoNoVerificar(mundo, red), noMonetiza = motivoNoMonetizar(mundo, red);
  const moda = modaVista(mundo), noModa = motivoNoModa(mundo);
  const crece = c.seguidores - c.anio.empezo, anterior = c.historial.at(-1), antes = c.historial.at(-2);
  const hacer = (nuevo: Mundo) => { setVisto(mundo.datos.diario.length); setAlEntrar(c.total.publicaciones); alCambiar(nuevo); };
  const conocidos = creadoresConocidos(mundo).sort((a, b) => creadores[b]!.seguidores - creadores[a]!.seguidores).slice(0, 6);
  const posibles = [...conocidos.map((id) => ({ con: id as string | number, x: creadores[id]!, nombre: persona(mundo, id).nombre })), ...disponibles.map((x, i) => ({ con: i as string | number, x, nombre: null }))];
  const novedades = mundo.datos.diario.slice(visto).filter((e) => !/se ha hecho viral|publicado por primera vez|Has hecho una promoción/.test(e.texto));
  return (
    <>
      <section className="cuenta-red" style={{ borderColor: f.color }}>
        <FotoDePerfil mundo={mundo} foto={c.foto} />
        <div>
          <h2>{c.nombre}{c.verificada && <BadgeCheck className="insignia" role="img" aria-label="Cuenta verificada" />}</h2>
          <p>@{c.usuario}</p>
        </div>
        <p className="gente"><b>{cifra(c.seguidores)}</b> {f.publico}<small>{crece || !c.vaiven ? (crece ? `${signo(crece)} este año` : 'Sin cambios este año') : `${signo(c.vaiven)} al pasar el año`}{red === 'twitch' && c.pago > 0 ? `. ${cifra(c.pago)} pagan suscripción` : ''}</small></p>
        {!c.baneada && <button className="boton" onClick={() => setEditando(!editando)} aria-expanded={editando}>{editando ? 'Cerrar' : 'Editar perfil'}</button>}
      </section>
      {editando && <Datos mundo={mundo} red={red} cuenta={c} boton="Guardar cambios" impide={null} alEnviar={(usuario, nombre, foto) => { hacer(editarCuenta(mundo, red, { usuario, nombre, foto })); setEditando(false); }} />}
      {novedades.length > 0 && <section className="lo-ultimo" aria-live="polite">{novedades.map((e, i) => <p key={`${visto}-${i}`}>{e.texto}</p>)}</section>}
      {c.total.publicaciones > alEntrar && c.publicaciones[0] && <Resultado key={c.total.publicaciones} mundo={mundo} red={red} p={c.publicaciones[0]} />}

      {c.baneada ? (
        <section>
          <h2>Te han cerrado esta cuenta</h2>
          <p className="tranquilo">{f.nombre} descubrió que comprabas {f.publico} y la cerró. Podrás abrir otra desde cero el año que viene.</p>
        </section>
      ) : c.cerrada ? (
        <section>
          <h2>Has abandonado esta cuenta</h2>
          <p className="tranquilo">Sigue ahí, pero cada año la recuerda menos gente.</p>
          <div className="acciones"><button className="boton principal" disabled={!!protagonista(mundo).fallecimiento} onClick={() => hacer(volverCuenta(mundo, red))}>Volver a publicar</button></div>
        </section>
      ) : (
        <section>
          <h2>Publicar</h2>
          <form className="formulario" onSubmit={(e) => { e.preventDefault(); if (motivo) return; hacer(publicar(mundo, red, formato, tema, titulo)); setTitulo(''); }}>
            {f.formatos.length > 1 && <Opciones<FormatoId> nombre="Qué publicas" valor={formato} opciones={f.formatos.map((x) => [x.id, x.nombre])} alElegir={setFormato} />}
            {ficha.titulo && <label className="campo"><span>Título</span><input value={titulo} maxLength={80} placeholder={TEMAS[tema].titulos[c.total.publicaciones % 4]} autoComplete="off" onChange={(e) => setTitulo(e.target.value)} /></label>}
            <div>
              <h3>{red === 'youtube' || red === 'twitch' ? 'Categoría' : 'De qué va'}</h3>
              <div className="fichas" role="group" aria-label="Tema">{f.temas.map((t) => <button type="button" key={t} aria-pressed={t === tema} onClick={() => setTema(t)}>{TEMAS[t].nombre}</button>)}</div>
              <p className="nota">Aquí cuentan sobre todo {enLista(CUENTA_EN[tema].map(([q]) => NOMBRE_CUALIDAD[q]))}, y lo que sepas del tema.</p>
              {moda && <p className="de-moda" aria-live="polite">De moda este año: <strong>{enLista(moda.map((t) => TEMAS[t].nombre.toLowerCase()))}</strong>. Uno tira más que los otros, pero nadie sabe cuál.{moda.some((t) => f.temas.includes(t)) ? '' : ` Ninguno encaja en ${f.nombre}.`}</p>}
            </div>
            <div className="opciones publicar">
              <button className="boton principal" disabled={!!motivo}>{ficha.boton}</button>
              {!moda && <button type="button" className="boton" disabled={!!noModa} onClick={() => hacer(mirarModa(mundo))}>Ver qué está de moda<Gasto mundo={mundo} energia={VER_MODA.energia} /></button>}
              <p className="tranquilo">{motivo ?? `Te quedan ${req.porAnio! - hechas} este año. ${!f.cobra ? `${f.nombre} no paga por publicar: aquí se gana con promociones.` : !cobra(mundo, c) ? `${f.nombre} todavía no te paga.` : 'Lo que ganes se te ingresa al momento.'}`}</p>
            </div>
          </form>
        </section>
      )}

      {!c.cerrada && !protagonista(mundo).fallecimiento && <Promociones mundo={mundo} cuenta={c} alCambiar={hacer} />}

      {!c.cerrada && (
        <section>
          <h2>Colaborar</h2>
          <p className="tranquilo">{propio(noColabora) ?? `Hacéis algo juntos sobre ${TEMAS[tema].nombre.toLowerCase()}, el tema que tienes elegido arriba.`}</p>
          <ul className="listado">
            {posibles.map(({ con, x, nombre }) => (
              <li key={`${con}`}>
                <span><strong>{nombre ?? `@${x.usuario}`}</strong><small>{TEMAS[x.tema].nombre} en {FICHAS_RED[x.red].nombre}, {breve(x.seguidores)} {FICHAS_RED[x.red].publico}</small></span>
                <span className="cifra"><small>{probable(probabilidadColaborar(mundo, red, con, tema))}</small></span>
                <span className="opciones">
                  {typeof con === 'string' && <button className="boton suave" onClick={() => alAbrirPersona(con)} aria-label={`Ver a ${nombre}`}>Ver</button>}
                  <button className="boton" disabled={!!noColabora} onClick={() => hacer(colaborar(mundo, red, con, tema))} aria-label={`Proponer una colaboración a ${nombre ?? x.usuario}`}>Proponer</button>
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {!c.cerrada && !protagonista(mundo).fallecimiento && <Bots mundo={mundo} cuenta={c} alCambiar={hacer} />}

      <section>
        <h2>Estadísticas</h2>
        <dl className="datos">
          <div><dt>Publicaciones</dt><dd>{cifra(c.anio.publicaciones)} este año<small>{cifra(c.total.publicaciones)} en total</small></dd></div>
          <div><dt>{red === 'twitch' ? 'Espectadores' : 'Visualizaciones'}</dt><dd>{cifra(c.anio.vistas)} este año<small>{cifra(c.total.vistas)} en total</small></dd></div>
          <div><dt>Ingresos</dt><dd>{enMoneda(mundo, c.anio.ingresos)} este año<small>{enMoneda(mundo, c.total.ingresos)} en total</small></dd></div>
          {!!c.vaiven && !c.baneada && <div><dt>Al pasar el año</dt><dd>{signo(c.vaiven)}<small>{c.vaiven > 0 ? 'La cuenta va en auge' : 'La cuenta va a menos'}</small></dd></div>}
          <div><dt>Tu forma de ser</dt><dd>{describirTiron(tiron(mundo, red))}<small>Hace que crezcas más o menos deprisa aquí</small></dd></div>
          <div><dt>Crecimiento del año pasado</dt><dd>{anterior ? signo(anterior.seguidores - (antes?.seguidores ?? 0)) : 'Es tu primer año'}</dd></div>
        </dl>
        {c.historial.length > 0 && (
          <details>
            <summary>Año a año</summary>
            <div className="tabla-red"><table>
              <thead><tr><th scope="col">Año</th><th scope="col">{f.publico === 'suscriptores' ? 'Suscriptores' : 'Seguidores'}</th><th scope="col">Publicado</th><th scope="col">Ingresos</th></tr></thead>
              <tbody>{[...c.historial].reverse().map((h) => <tr key={h.anio}><th scope="row">{h.anio}</th><td>{breve(h.seguidores)}</td><td>{cifra(h.publicaciones)}</td><td>{enMoneda(mundo, h.ingresos)}</td></tr>)}</tbody>
            </table></div>
          </details>
        )}
        {c.publicaciones.length > 0 && (
          <details>
            <summary>Tus últimas publicaciones</summary>
            <ul className="listado">{c.publicaciones.map((p, i) => <li key={c.total.publicaciones - i}><span><strong>{formatoDe(red, p.formato).titulo ? p.titulo : `${formatoDe(red, p.formato).nombre} de ${TEMAS[p.tema].nombre.toLowerCase()}`}</strong><small>{p.anio}{p.viral ? ', viral' : ''}{p.con ? `, con ${p.con}` : ''}</small></span><span className="cifra"><b>{breve(formatoDe(red, p.formato).vistas || p.formato === 'directo' ? p.vistas : p.gusta)}</b><small>{p.formato === 'directo' ? 'espectadores' : formatoDe(red, p.formato).vistas ? 'visualizaciones' : red === 'facebook' ? 'reacciones' : 'me gusta'}</small></span></li>)}</ul>
          </details>
        )}
      </section>

      <section className="requisitos-red">
        <div>
          <Requisitos titulo="Monetización" bien={cobra(mundo, c) ? `Ya cobras de ${f.nombre} con cada publicación.` : f.cobra ? 'Cumples lo que piden. Aun así, pueden decirte que no.' : 'Aquí solo se gana con promociones.'} faltan={noCobra} />
          {f.cobra && !cobra(mundo, c) && !noCobra.length && <><button className="boton" disabled={!!noMonetiza} onClick={() => hacer(pedirMonetizacion(mundo, red))}>Solicitar la monetización</button>{noMonetiza && <p className="tranquilo">{/veces|vez/.test(noMonetiza) ? 'Este año ya la has pedido. Podrás volver a intentarlo el año que viene' : noMonetiza}.</p>}</>}
          <p className="tranquilo">{f.paga}</p>
        </div>
        <div>
          <Requisitos titulo="Verificación" bien={c.verificada ? `Verificada desde ${c.verificada}.` : 'Puedes solicitar la insignia una vez al año.'} faltan={[]} />
          {!c.verificada && !c.cerrada && <><button className="boton" disabled={!!motivoInsignia} onClick={() => hacer(pedirVerificacion(mundo, red))}>Solicitar la verificación</button>{motivoInsignia && <p className="tranquilo">{/veces|vez/.test(motivoInsignia) ? 'Este año ya la has pedido' : motivoInsignia}.</p>}</>}
        </div>
      </section>
      {!c.cerrada && !protagonista(mundo).fallecimiento && <button className="boton delicado dejar-red" onClick={() => setDejando(true)}>Abandonar esta cuenta</button>}
      {dejando && (
        <Dialogo titulo={`¿Abandonar tu cuenta de ${f.nombre}?`} alCerrar={() => setDejando(false)}>
          <p>Dejarás de publicar y cada año te seguirá menos gente. Podrás volver cuando quieras.</p>
          <div className="acciones"><button className="boton principal" onClick={() => { setDejando(false); hacer(abandonarCuenta(mundo, red)); }}>Abandonar</button><button className="boton suave" onClick={() => setDejando(false)}>Cancelar</button></div>
        </Dialogo>
      )}
    </>
  );
}

export function Redes(props: Props) {
  const { mundo, alCambiar } = props, { cuentas } = mundo.datos.redes, yo = protagonista(mundo);
  const programa = tuPodcast(mundo), conPodcast = !!programa || (edadDe(mundo, yo) >= DESDE_PODCAST && !yo.fallecimiento);
  const [elegida, setElegida] = useState<Red | 'podcast'>(() => cuentas.filter((c) => !c.cerrada).sort((a, b) => b.seguidores - a.seguidores)[0]?.red ?? (programa ? 'podcast' : 'youtube'));
  const verPodcast = elegida === 'podcast' && conPodcast, red: Red = elegida === 'podcast' ? 'youtube' : elegida;
  const cuenta = cuentaDe(mundo, red), fama = popularidadDe(mundo), ganado = cuentas.reduce((n, c) => n + c.total.ingresos, 0), f = FICHAS_RED[red];
  if (edadDe(mundo, yo) < edadParaRedes(mundo)) {
    const no = motivoNoPedirRedes(mundo), dijeronNo = mundo.datos.redes.permiso?.anio === mundo.anio;
    return (
      <div className="lista redes">
        <h1>Redes sociales</h1>
        <p className="tranquilo">Podrás abrir tus cuentas a los {EDAD_REDES} años, o desde los {EDAD_REDES_PERMISO} si en casa te dan permiso.{edadDe(mundo, yo) < EDAD_REDES_PERMISO ? ' De momento, tu familia ya sube bastantes fotos tuyas.' : ''}</p>
        {edadDe(mundo, yo) >= EDAD_REDES_PERMISO && !yo.fallecimiento && (
          <>
            {dijeronNo && <p className="situacion" role="status">Este año te han dicho que no. Podrás volver a pedirlo el año que viene.</p>}
            {!dijeronNo && <div className="acciones"><button className="boton principal" disabled={!!no} onClick={() => alCambiar(pedirPermisoRedes(mundo))}>Pedir permiso en casa</button></div>}
            <p className="tranquilo antes">{no && !dijeronNo ? `${no}.` : 'Es más fácil que digan que sí si se fían de ti y te llevas bien con ellos.'}</p>
          </>
        )}
      </div>
    );
  }
  return (
    <div className="lista redes">
      <header>
        <h1>Redes sociales</h1>
        {cuentas.length > 0 && <p className="tranquilo">Te {audienciaDe(mundo).total === 1 ? 'sigue' : 'siguen'} unas {cifra(audienciaDe(mundo).total)} personas distintas. {fama ? `Popularidad: ${fama} de 100, ${describirPopularidad(fama).toLowerCase()}. ` : 'Fuera de las redes no te conoce nadie. '}{ganado ? `Llevas ganados ${enMoneda(mundo, ganado)}.` : ''}{eresCreador(mundo) ? ' Es tu profesión: publicas más, mejor y con menos cansancio.' : ''}</p>}
      </header>
      <div className="plataformas" role="group" aria-label="Plataformas">
        {REDES.map((r) => {
          const c = cuentaDe(mundo, r);
          return <button key={r} aria-pressed={!verPodcast && r === red} style={!verPodcast && r === red ? { borderColor: FICHAS_RED[r].color } : undefined} onClick={() => setElegida(r)}><span className="con-insignia"><Logo red={r} />{c?.verificada && <BadgeCheck className="insignia" role="img" aria-label="Verificada" />}</span><strong>{FICHAS_RED[r].nombre}</strong><small>{!c ? 'Sin cuenta' : c.baneada ? 'Cerrada' : c.cerrada ? 'Abandonada' : breve(c.seguidores)}</small></button>;
        })}
        {conPodcast && <button className="de-podcast" aria-pressed={verPodcast} style={verPodcast ? { borderColor: '#d92f5b' } : undefined} onClick={() => setElegida('podcast')}><Logo red="podcast" /><strong>Pódcast</strong><small>{programa ? `${oyentesTexto(programa.oyentes)} oyentes` : 'Sin programa'}</small></button>}
      </div>
      {verPodcast ? <Podcast mundo={mundo} alCambiar={alCambiar} /> : cuenta && (!cuenta.baneada || motivoNoAbrir(mundo, red)) ? <TuCuenta key={red} {...props} cuenta={cuenta} /> : (
        <section key={red}>
          <h2>Abrir una cuenta en {f.nombre}</h2>
          <p className="tranquilo">{f.detalle} {f.paga}</p>
          <Datos mundo={mundo} red={red} boton="Crear cuenta" impide={motivoNoAbrir(mundo, red)} alEnviar={(usuario, nombre, foto) => alCambiar(abrirCuenta(mundo, red, usuario, nombre, foto))} />
        </section>
      )}
    </div>
  );
}
