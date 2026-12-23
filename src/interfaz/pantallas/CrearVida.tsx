import type { Parto } from '../../sistemas/familias';
import { Shuffle } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { ESTILOS, GAFAS, OJOS, PELOS, RASGOS_CARA, TEXTURAS_PELO, TONOS, type Estilo, type Ojos, type Pelo } from '../../datos/aspecto';
import { ATRIBUTOS, DETALLE_ATRIBUTO, DETALLE_HABILIDAD, HABILIDADES, MAX_RASGOS, NOMBRE_ATRIBUTO, NOMBRE_HABILIDAD, RASGOS } from '../../datos/caracter';
import { FAMILIAS, type TipoFamilia } from '../../datos/familia';
import { ORIGENES, type IdOrigen } from '../../datos/cuna';
import { tieneCorona } from '../../datos/realeza';
import { DOS_APELLIDOS } from '../../datos/lugares/culturas';
import { RAICES, type IdRaiz, type Raices, type Raiz } from '../../datos/lugares/raices';
import { CONTINENTES, paisPorId } from '../../datos/paises';
import { BARBAS, type Barba } from '../../datos/peinados';
import { Azar } from '../../motor/azar';
import type { OpcionesVida, Sexo } from '../../motor/tipos';
import { complexionDe, enMetros, sortearAspecto, type Aspecto } from '../../sistemas/aspecto';
import { ciudadAlAzar, MAX_TALENTOS, motivoNoRasgo, nombreAlAzar, perfilAlAzar, TALENTO_ELEGIDO } from '../../sistemas/creacion';
import { costeVida, sueldoHabitual } from '../../sistemas/lugar';
import { culturaPara, culturaPrincipal, sortearCultura } from '../../sistemas/nombres';
import { Campo, Eleccion, Peinados, Tirador } from '../Controles';
import { ElegirLugar, type Lugar } from '../ElegirLugar';
import { luz } from '../luz';
import { Opciones } from '../Opciones';
import { Foto } from '../Retrato';

const NIVELES = [[25, 'Baja'], [50, 'Media'], [72, 'Alta'], [92, 'Excepcional']] as const;
const POBLACIONES = Object.entries(RAICES) as [IdRaiz, Raiz][];
const PARTES = [['quien', 'Quién eres'], ['familia', 'Familia'], ['caracter', 'Carácter'], ['talentos', 'Talentos'], ['aspecto', 'Aspecto']] as [Parte, string][];
type Parte = 'quien' | 'familia' | 'caracter' | 'talentos' | 'aspecto';
const semillaNueva = () => (Math.random() * 2 ** 31) | 0;
const soloNombre = (s: string) => s.replace(/[^\p{L}\p{M} '’-]/gu, '').slice(0, 24);
const DETALLE_APARIENCIA = 'Es la primera impresión. También cuentan la salud, la forma física y cómo te arreglas.';

/** El formulario para nacer. `medida` lo trae todo decidido y editable; sin ella, lo que no se toca queda al azar. */
export function CrearVida({ anio, medida, alEmpezar, alVolver }: { anio: number; medida: boolean; alEmpezar: (o: OpcionesVida) => void; alVolver: () => void }) {
  const [semilla, setSemilla] = useState(semillaNueva);
  const [lugar, setLugar] = useState<Lugar>(() => ({ paisId: 'es', ciudadId: medida ? ciudadAlAzar(new Azar({ azar: semilla }), 'es') : null, motivo: null }));
  const pais = paisPorId(lugar.paisId);
  const [parte, setParte] = useState<Parte>('quien');
  const formulario = useRef<HTMLFormElement>(null);
  const [o, setO] = useState<OpcionesVida>({});
  const poner = (cambio: Partial<OpcionesVida>) => setO({ ...o, ...cambio });
  const [sorteado, setSorteado] = useState<Sexo>(() => (Math.random() < 0.5 ? 'mujer' : 'hombre'));
  const sexo = o.sexo ?? sorteado;
  const [elegida, setElegir] = useState(false);
  const elegir = medida || elegida;
  const [cambios, setCambios] = useState<Partial<Aspecto>>({});
  const [raices, setRaices] = useState<Raices | null>(null);
  const [verEdad, setVerEdad] = useState(28);
  // El ejemplo es alguien que podría haber nacido allí, salvo que se elija otra ascendencia.
  const alguienDeAlli = (s: number) => {
    const azar = new Azar({ azar: s }), ciudadId = lugar.ciudadId ?? undefined;
    return sortearAspecto(azar, sexo, [], raices ? { raices } : {}, { paisId: pais.id, ciudadId, cultura: sortearCultura(azar, pais.id, ciudadId) });
  };
  const muestra = useMemo(() => alguienDeAlli(semilla), [semilla, sexo, pais.id, lugar.ciudadId, raices]);
  const cara: Aspecto = { ...muestra, ...cambios };
  const cultura = elegir ? culturaPara(cara.raices, pais.id, lugar.ciudadId ?? undefined) : culturaPrincipal(pais.id, lugar.ciudadId ?? undefined), dos = DOS_APELLIDOS.has(cultura);
  // Lo propuesto se ve en los campos hasta que se cambia.
  const nombres = useMemo(() => (medida ? nombreAlAzar(new Azar({ azar: semilla ^ 77 }), cultura, sexo, anio) : {}), [medida, semilla, cultura, sexo]);
  const perfil = useMemo(() => (medida ? perfilAlAzar(new Azar({ azar: semilla ^ 1234 }), pais.id) : {}), [medida, semilla]);
  const v: OpcionesVida = { ...nombres, ...perfil, ...o };
  const rasgos = v.rasgos ?? [], talentos = v.talentos ?? {}, elegidos = HABILIDADES.filter((h) => talentos[h]);
  const [una, otra = una] = (Object.entries(cara.raices) as [IdRaiz, number][]).sort((x, y) => y[1] - x[1]).map(([id]) => id);
  // Al cambiar de ascendencia se conserva solo lo que es estilo; lo demás vuelve a salir de ella.
  const descender = (a: IdRaiz, b: IdRaiz) => { setRaices(a === b ? { [a]: 100 } : { [a]: 50, [b]: 50 }); setCambios(({ peinado, barba, gafas, estilo }) => Object.fromEntries(Object.entries({ peinado, barba, gafas, estilo }).filter(([, x]) => x !== undefined))); };
  const cambiar = (x: Partial<Aspecto>) => setCambios({ ...cambios, ...x });
  /** Lo que solo se nota de mayor se enseña a una edad en la que se vea. */
  const deMayor = (x: Partial<Aspecto>, desde: number, hasta = 90) => { cambiar(x); if (verEdad < desde || verEdad > hasta) setVerEdad(28); };
  const rasgo = (i: number, n: number) => cambiar({ rasgos: cara.rasgos.map((x, k) => (k === i ? n : x)) });
  const otraCara = () => { const { rasgos: r, ceja, pecas, semilla: s } = alguienDeAlli(semillaNueva()); cambiar({ rasgos: r, ceja, pecas, semilla: s }); };
  const barajar = () => { setCambios({}); setRaices(null); setSemilla(semillaNueva()); };
  const irA = (p: Parte) => { setParte(p); setTimeout(() => {
    // Las pestañas quedan arriba y su contenido, a la vista.
    const alto = formulario.current!.querySelector('header')!.offsetHeight, movil = innerWidth <= 900;
    (movil ? window : formulario.current!).scrollTo(0, movil ? alto + 40 : 0);
  }); };

  const muestraCiudad = lugar.ciudadId ?? pais.ciudades[0]!.id;
  const enviar = () => {
    const limpias: Record<string, unknown> = {};
    for (const [clave, valor] of Object.entries(v)) {
      const x = typeof valor === 'string' ? valor.trim() : valor;
      if (x === undefined || x === '' || (Array.isArray(x) && x.length === 0)) continue;
      limpias[clave] = x !== null && typeof x === 'object' && !Array.isArray(x)
        ? Object.fromEntries(Object.entries(x).filter(([, n]) => n !== undefined)) : x;
    }
    if (!dos) delete limpias.apellido2;
    if (!tieneCorona(lugar.paisId)) delete limpias.realeza;
    // Con la cara elegida, lo que se ve es lo que se será.
    alEmpezar({ ...limpias, paisId: lugar.paisId, ...(lugar.ciudadId && { ciudadId: lugar.ciudadId }), ...(elegir ? { sexo, aspecto: cara, cultura } : cambios.gracia !== undefined && { aspecto: { gracia: cambios.gracia } }) } as OpcionesVida);
  };

  const nivel = (id: string, nombre: string, detalle: string, valor: number | undefined, alPoner: (n: number | undefined) => void) => (medida
    ? <Tirador key={id} titulo={nombre} detalle={detalle} min={5} max={95} valor={valor ?? 50} texto={`${valor}`} alMover={alPoner} />
    : (
      <div className="campo con-detalle" key={id}>
        <label htmlFor={`a-${id}`}>{nombre}</label><small>{detalle}</small>
        <select id={`a-${id}`} value={valor ?? ''} onChange={(e) => alPoner(e.target.value ? Number(e.target.value) : undefined)}>
          <option value="">Al azar</option>
          {NIVELES.map(([n, x]) => <option key={n} value={n}>{id === 'carisma' ? x.replace(/a$/, 'o') : id === 'social' ? `${x}${x.endsWith('l') ? 'es' : 's'}` : x}</option>)}
        </select>
      </div>
    ));

  return (
    <main className="crear" style={luz(verEdad)}>
      <div className="escena previa">
        <div className="plato" aria-hidden>
          <span className="numero" data-cifras={String(verEdad).length}>{verEdad}</span>
          <Foto aspecto={cara} sexo={sexo} edad={verEdad} tamano="grande" elegido />
        </div>
        <div className="placa">
          <label className="tirador"><span>Verte a los <b>{verEdad}</b> años</span>
            <input type="range" min={0} max={90} value={verEdad} onChange={(e) => setVerEdad(Number(e.target.value))} /></label>
          <p>{elegir ? 'Así serás, año a año.' : 'Solo es un ejemplo de quien podría nacer allí: te parecerás a tus padres.'}</p>
        </div>
      </div>
      <form ref={formulario} onSubmit={(e) => { e.preventDefault(); enviar(); }}>
        <header>
          <h1>{medida ? 'Vida a medida' : 'Un poco de cada'}</h1>
          <p>{medida ? 'Esta persona ya está completa. Cambia lo que quieras, o nace tal cual.' : 'Elige lo que quieras: el resto lo decidirá el azar.'}</p>
          {medida && <button type="button" className="boton" onClick={() => { setO({}); setSorteado(Math.random() < 0.5 ? 'mujer' : 'hombre'); barajar(); }}><Shuffle aria-hidden size={18} />Proponer otra persona</button>}
        </header>
        <div className="pestanas"><Opciones nombre="Partes de la creación" valor={parte} opciones={PARTES} alElegir={irA} /></div>

        {parte === 'quien' && <>
          <section>
            <h2>Quién eres</h2>
            <div className="campos">
              <Eleccion titulo="Sexo" alAzar={!medida} lista={[{ valor: 'mujer', nombre: 'Mujer' }, { valor: 'hombre', nombre: 'Hombre' }]} valor={medida ? sexo : o.sexo}
                alElegir={(x) => { setSorteado(sexo); poner({ sexo: x as Sexo | undefined }); setCambios(({ peinado: _p, barba: _b, altura: _a, ...resto }) => resto); }} />
              <Campo titulo="Nombre"><input value={v.nombre ?? ''} placeholder="Al azar" onChange={(e) => poner({ nombre: soloNombre(e.target.value) })} /></Campo>
              <Campo titulo={dos ? 'Primer apellido' : 'Apellido'}><input value={v.apellido1 ?? ''} placeholder="Al azar" onChange={(e) => poner({ apellido1: soloNombre(e.target.value) })} /></Campo>
              {dos && <Campo titulo="Segundo apellido"><input value={v.apellido2 ?? ''} placeholder="Al azar" onChange={(e) => poner({ apellido2: soloNombre(e.target.value) })} /></Campo>}
            </div>
          </section>
          <section>
            <h2>Dónde naces</h2>
            <p>El lugar te da la nacionalidad y decide los precios, los sueldos, el colegio, la sanidad y las leyes.</p>
            <div className="campos"><ElegirLugar lugar={lugar} alAzar={!medida} alElegir={setLugar} /></div>
            <dl className="datos">
              <div><dt>Moneda</dt><dd>{pais.moneda} ({pais.simbolo})</dd></div>
              <div><dt>Idioma</dt><dd>{pais.idioma.charAt(0).toUpperCase() + pais.idioma.slice(1)}</dd></div>
              <div><dt>Vivir, al mes</dt><dd>{Math.round(costeVida(muestraCiudad, anio)).toLocaleString('es-ES')} {pais.simbolo}</dd></div>
              <div><dt>Sueldo corriente, al mes</dt><dd>{sueldoHabitual(muestraCiudad, anio).toLocaleString('es-ES')} {pais.simbolo}</dd></div>
              <div><dt>Esperanza de vida</dt><dd>{Math.round(pais.esperanza)} años</dd></div>
            </dl>
          </section>
        </>}

        {parte === 'familia' && (
          <section>
            <h2>Tu familia</h2>
            <p>Marca la infancia: lo que se puede pagar, cómo se vive en casa y las oportunidades que tendrás.</p>
            {!(v.realeza && tieneCorona(lugar.paisId)) && <div className="elecciones" role="group" aria-label="Situación de la familia">
              {!medida && <button type="button" aria-pressed={!v.origen} onClick={() => poner({ origen: undefined })}><strong>Al azar</strong><small>Como en la vida: no se elige.</small></button>}
              {(Object.keys(ORIGENES) as IdOrigen[]).map((id) => (
                <button type="button" key={id} aria-pressed={v.origen === id} onClick={() => poner({ origen: id })}><strong>{ORIGENES[id].nombre}</strong><small>{ORIGENES[id].texto}</small></button>
              ))}
            </div>}
            {tieneCorona(lugar.paisId) && (
              <label className="casilla antes"><input type="checkbox" checked={!!v.realeza} onChange={(e) => poner({ realeza: e.target.checked || undefined })} /><span><strong>Nacer en la familia real</strong><small>{pais.nombre} tiene corona. La familia es inventada: tendrás título, asignación y un lugar para heredar.</small></span></label>
            )}
            <div className="campos separados">
              <Campo titulo="Hermanos mayores">
                <select value={v.hermanos ?? ''} onChange={(e) => poner({ hermanos: e.target.value === '' ? undefined : Number(e.target.value) })}>
                  {!medida && <option value="">Al azar</option>}{v.familia !== 'reconstituida' && <option value="0">Ninguno</option>}<option>1</option><option>2</option><option>3</option>
                </select>
              </Campo>
              <Campo titulo="Quién hay en casa">
                <select value={v.familia ?? ''} onChange={(e) => poner({ familia: (e.target.value || undefined) as TipoFamilia | undefined, ...(e.target.value === 'reconstituida' && v.hermanos === 0 && { hermanos: 1 }) })}>
                  {!medida && <option value="">Al azar</option>}{(Object.keys(FAMILIAS) as TipoFamilia[]).map((id) => <option key={id} value={id}>{FAMILIAS[id].nombre}</option>)}
                </select>
              </Campo>
              <Campo titulo="Cómo naces">
                <select value={v.parto ?? ''} onChange={(e) => poner({ parto: (e.target.value || undefined) as Parto | undefined })}>
                  <option value="">Al azar</option><option value="solo">Sin gemelos</option><option value="gemelo">Con un gemelo idéntico</option><option value="mellizo">Con un mellizo</option>
                </select>
              </Campo>
            </div>
            {v.familia && <p className="nota">{FAMILIAS[v.familia].detalle}</p>}
          </section>
        )}

        {parte === 'caracter' && <>
          <section>
            <h2>Tu forma de ser</h2>
            <p>Hasta {MAX_RASGOS} rasgos. Cambian cómo te va con los demás, en el trabajo y con el dinero. El primero te acompañará siempre; los otros pueden cambiar con la vida.</p>
            <div className="fichas" role="group" aria-label="Rasgos">
              {Object.entries(RASGOS).map(([id, r]) => {
                const puesto = rasgos.includes(id), motivo = puesto ? null : motivoNoRasgo(rasgos, id);
                return (
                  <button type="button" key={id} aria-pressed={puesto} disabled={!!motivo} title={motivo ?? r.detalle}
                    onClick={() => poner({ rasgos: puesto ? rasgos.filter((x) => x !== id) : [...rasgos, id] })}>{r[sexo]}</button>
                );
              })}
            </div>
            {rasgos.length > 0 && <dl className="explicados" aria-live="polite">{rasgos.map((id) => <div key={id}><dt>{RASGOS[id]![sexo]}</dt><dd>{RASGOS[id]!.detalle}</dd></div>)}</dl>}
          </section>
          <section>
            <h2>Tus atributos</h2>
            <p>Es lo que alcanzarás de mayor si nada lo cambia. Naces con menos, y lo que vivas lo subirá o lo bajará.</p>
            <div className="niveles">
              {ATRIBUTOS.map((a) => nivel(a, NOMBRE_ATRIBUTO[a], DETALLE_ATRIBUTO[a], v.atributos?.[a], (n) => poner({ atributos: { ...v.atributos, [a]: n } })))}
              {nivel('apariencia', 'Apariencia', DETALLE_APARIENCIA, medida ? cara.gracia : cambios.gracia, (n) => { if (n === undefined) setCambios(({ gracia: _, ...resto }) => resto); else cambiar({ gracia: n }); })}
            </div>
          </section>
        </>}

        {parte === 'talentos' && (
          <section>
            <h2>Tus talentos</h2>
            <p>Puedes nacer con hasta {MAX_TALENTOS} grandes talentos. Aprenderás antes y llegarás más lejos, pero sin práctica no sirven de nada.</p>
            <div className="elecciones dobles" role="group" aria-label="Talentos">
              {HABILIDADES.map((h) => {
                const puesto = !!talentos[h];
                return (
                  <button type="button" key={h} aria-pressed={puesto} disabled={!puesto && elegidos.length >= MAX_TALENTOS}
                    onClick={() => poner({ talentos: { ...talentos, [h]: puesto ? undefined : TALENTO_ELEGIDO } })}><strong>{NOMBRE_HABILIDAD[h]}</strong><small>{DETALLE_HABILIDAD[h]}</small></button>
                );
              })}
            </div>
            <p className="aparte">Los que no elijas se sortean y quedan ocultos. Solo sabrás si se te da bien algo cuando lo pruebes, y puede que alguno no lo descubras nunca.</p>
          </section>
        )}

        {parte === 'aspecto' && (
          <section>
            <h2>Tu aspecto</h2>
            {!medida && (
              <div className="partes" role="group" aria-label="Cómo decidir tu aspecto">
                <button type="button" aria-pressed={!elegir} onClick={() => setElegir(false)}>Heredarlo de tus padres</button>
                <button type="button" aria-pressed={elegir} onClick={() => setElegir(true)}>Elegirlo</button>
              </div>
            )}
            {elegir && (
              <div className="campos-aspecto">
                <div className="barajar">
                  <button type="button" className="boton" onClick={otraCara}><Shuffle aria-hidden size={18} />Otra cara</button>
                  {!medida && <button type="button" className="boton" onClick={barajar}><Shuffle aria-hidden size={18} />Cambiarlo todo</button>}
                </div>
                <div className="campos">
                  {([['De dónde viene una parte de tu familia', una!, (id: IdRaiz) => descender(id, otra!)], ['De dónde viene la otra', otra!, (id: IdRaiz) => descender(una!, id)]] as const).map(([titulo, valor, elige]) => (
                    <Campo key={titulo} titulo={titulo}>
                      <select value={valor} onChange={(e) => elige(e.target.value as IdRaiz)}>
                        {CONTINENTES.map((c) => <optgroup key={c} label={c}>{POBLACIONES.filter(([, x]) => x.zona === c).map(([id, x]) => <option key={id} value={id}>{x.nombre}</option>)}</optgroup>)}
                      </select>
                    </Campo>
                  ))}
                </div>
                <Eleccion titulo="Piel" lista={TONOS.map((t, i) => ({ valor: t.melanina, nombre: `Tono ${i + 1} de ${TONOS.length}`, color: t.color }))}
                  valor={TONOS.reduce((m, t) => (Math.abs(t.melanina - cara.piel) < Math.abs(m - cara.piel) ? t.melanina : m), 0)} alElegir={(piel) => cambiar({ piel: piel! })} />
                <Eleccion titulo="Ojos" lista={Object.entries(OJOS).map(([valor, x]) => ({ valor: valor as Ojos, nombre: x.nombre, color: x.muestra }))} valor={cara.ojos} alElegir={(ojos) => cambiar({ ojos: ojos! })} />
                <Eleccion titulo="Color de pelo" lista={Object.entries(PELOS).map(([valor, x]) => ({ valor: valor as Pelo, nombre: x.nombre, color: x.color }))} valor={cara.pelo} alElegir={(pelo) => cambiar({ pelo: pelo! })} />
                <Eleccion titulo="Textura del pelo" lista={TEXTURAS_PELO.map((nombre, valor) => ({ valor, nombre }))} valor={cara.rizo} alElegir={(rizo) => cambiar({ rizo: rizo! })} />
                <Peinados aspecto={cara} sexo={sexo} valor={cara.peinado} alElegir={(peinado) => deMayor({ peinado }, 13, 45)} />
                {sexo === 'hombre' && <Eleccion titulo="Barba de adulto" lista={Object.entries(BARBAS).map(([valor, x]) => ({ valor: valor as Barba, nombre: x.nombre }))} valor={cara.barba} alElegir={(barba) => deMayor({ barba: barba! }, 23)} />}
                <Eleccion titulo="Gafas" lista={GAFAS.map((nombre, valor) => ({ valor, nombre }))} valor={cara.gafas} alElegir={(gafas) => deMayor({ gafas: gafas! }, 6, 58)} />
                <Eleccion titulo="Estilo de vestir" lista={Object.entries(ESTILOS).map(([valor, x]) => ({ valor: valor as Estilo, nombre: x.nombre }))} valor={cara.estilo} alElegir={(estilo) => deMayor({ estilo: estilo! }, 13)} />
                <div className="tiradores">
                  <Tirador titulo="Pecas" min={0} valor={cara.pecas} alMover={(pecas) => deMayor({ pecas }, 6)} />
                  <Tirador titulo="Altura de adulto" min={140} max={210} paso={1} valor={cara.altura} texto={enMetros(cara.altura)} alMover={(altura) => deMayor({ altura }, 18)} />
                  <Tirador titulo="Complexión" min={-80} valor={cara.peso} texto={complexionDe(cara)} alMover={(peso) => cambiar({ peso })} />
                </div>
                <details>
                  <summary>Ajustar la cara rasgo a rasgo</summary>
                  <div className="tiradores">{RASGOS_CARA.map((x, i) => <Tirador key={x.id} titulo={x.nombre} valor={cara.rasgos[i]!} alMover={(n) => rasgo(i, n)} />)}</div>
                </details>
              </div>
            )}
          </section>
        )}

        <footer>
          <button type="button" className="boton suave" onClick={alVolver}>Volver</button>
          <button className="boton principal grande" disabled={!!lugar.motivo}>Nacer</button>
        </footer>
      </form>
    </main>
  );
}
