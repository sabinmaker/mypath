import { useState } from 'react';
import { ciudadPorId } from '../../datos/paises';
import { CASAS, ENTRADAS, fichaMejora, PLAZOS, ZONAS } from '../../datos/viviendas';
import { protagonista } from '../../motor/consultas';
import type { Mundo } from '../../motor/tipos';
import { elegirCasa } from '../../sistemas';
import { padresCerca } from '../../sistemas/dinero';
import { casasAqui, eligiendoCasa, entradaMorada, mesMorada, moradaDeEntrada, motivoMorada, type Morada } from '../../sistemas/morada';
import { enMoneda } from '../../sistemas/textos';
import { alquilerCasa, antiguedad, costeCasa, describirCasa, ESTADO_ALQUILABLE, mejorasDe, type OfertaCasa } from '../../sistemas/viviendas';
import { Dialogo } from '../Dialogo';
import { CasaEntera } from '../escenas/CasaEntera';
import { Opciones } from '../Opciones';
import { DE_SIEMPRE } from './patrimonio/Casa';
import { Datos, Estado } from './patrimonio/piezas';

type Parte = 'corriente' | 'casa' | 'comprar';
interface Props { /** Ya en la ciudad nueva. */ alli: Mundo; valor: Morada; alElegir: (x: Morada) => void }
const misma = (a: Morada, b: Morada) => a.como === b.como && ('id' in a ? a.id : 'ofertaId' in a ? a.ofertaId : 0) === ('id' in b ? b.id : 'ofertaId' in b ? b.ofertaId : 0);

/** Cómo se llama la casa elegida, para el resumen. */
export function nombreMorada(alli: Mundo, x: Morada): string {
  if (x.como === 'familia') return 'Casa de tus padres';
  if (x.como === 'compartido') return 'Habitación en un piso compartido';
  if (x.como === 'alquiler') return 'Un piso de alquiler';
  const casa = x.como === 'propia' ? alli.datos.viviendas.tuyas.find((v) => v.id === x.id) : 'ofertaId' in x && alli.datos.viviendas.ofertas.find((o) => o.id === x.ofertaId);
  return casa ? `${describirCasa(casa)}${x.como === 'casa' ? ', de alquiler' : x.como === 'comprar' ? ', en propiedad' : ''}` : '';
}

/** Una casa anunciada de cerca, para quedarte con ella al llegar. */
function Anuncio({ alli, oferta, compra, alElegir, alCerrar }: { alli: Mundo; oferta: OfertaCasa; compra: boolean; alElegir: (x: Morada) => void; alCerrar: () => void }) {
  const [entrada, setEntrada] = useState('0.2'), [plazo, setPlazo] = useState('25');
  const x: Morada = compra ? { como: 'comprar', ofertaId: oferta.id, entrada: Number(entrada), plazo: Number(plazo) } : { como: 'casa', ofertaId: oferta.id };
  const motivo = motivoMorada(alli, x), mes = mesMorada(alli, x), pagas = entradaMorada(alli, x), mejoras = mejorasDe(oferta).map((m) => fichaMejora(m).nombre.toLowerCase());
  return (
    <Dialogo titulo={describirCasa(oferta)} alCerrar={alCerrar}>
      <CasaEntera de={oferta} />
      <Estado n={oferta.estado} />
      <p>En {ciudadPorId(oferta.ciudadId).nombre}. {antiguedad(alli, oferta)}.{mejoras.length > 0 && ` Tiene ${mejoras.join(', ').replace(/, ([^,]*)$/, ' y $1')}.`}</p>
      {compra && <div className="formulario">
        <div><h3>Entrada</h3><Opciones nombre="Entrada" valor={entrada} opciones={ENTRADAS.map((n) => [String(n), n === 1 ? 'Todo' : `${n * 100} %`])} alElegir={setEntrada} /></div>
        {entrada !== '1' && <div><h3>Años de hipoteca</h3><Opciones nombre="Años de hipoteca" valor={plazo} opciones={PLAZOS.map((n) => [String(n), String(n)])} alElegir={setPlazo} /></div>}
      </div>}
      <Datos datos={[
        ...(compra ? [['Precio de la casa', enMoneda(alli, oferta.precio)]] as [string, string][] : []),
        ...(mes ? [[compra ? 'Cuota' : 'Alquiler', `${enMoneda(alli, mes)} al mes`]] as [string, string][] : []),
        ...(compra ? [['Mantenerla', `${enMoneda(alli, costeCasa(alli, oferta))} al año`]] as [string, string][] : []),
      ]} />
      <p className="total"><span>{compra ? 'Pagas al firmar' : 'Pagas al entrar'}</span><b>{pagas ? enMoneda(alli, pagas) : 'Nada'}</b></p>
      {motivo && <p className="impide">{motivo}.</p>}
      <div className="acciones">
        <button className="boton principal" disabled={!!motivo} onClick={() => { alElegir(x); alCerrar(); }}>Elegir esta casa</button>
        <button className="boton suave" onClick={alCerrar}>Volver</button>
      </div>
    </Dialogo>
  );
}

/** Todas las formas de tener casa en la ciudad a la que vas. */
export function DondeViviras({ alli, valor, alElegir }: Props) {
  const [parte, setParte] = useState<Parte>(valor.como === 'casa' || valor.como === 'comprar' ? valor.como : 'corriente'), [ver, setVer] = useState<OfertaCasa | null>(null);
  const { ciudadId } = protagonista(alli), compra = parte === 'comprar';
  const corrientes = [
    ...casasAqui(alli).map((v) => ({ x: { como: 'propia', id: v.id } as Morada, casa: v, nombre: `Tu ${describirCasa(v).replace(/^./, (c) => c.toLowerCase())}` })),
    ...(padresCerca(alli) ? [{ x: { como: 'familia' } as Morada, casa: { ...DE_SIEMPRE.familia, ciudadId }, nombre: 'Casa de tus padres' }] : []),
    { x: { como: 'compartido' } as Morada, casa: { ...DE_SIEMPRE.compartido, ciudadId }, nombre: 'Habitación en piso compartido' },
    { x: { como: 'alquiler' } as Morada, casa: { ...DE_SIEMPRE.alquiler, ciudadId }, nombre: 'Piso de alquiler' },
  ];
  return (
    <div className="donde-viviras">
      <Opciones nombre="Qué casa buscas" valor={parte} opciones={[['corriente', 'Sencillo'], ['casa', 'Alquilar'], ['comprar', 'Comprar']]} alElegir={setParte} />
      {parte === 'corriente' ? (
        <div className="elecciones casas">
          {corrientes.map(({ x, casa, nombre }) => {
            const no = motivoMorada(alli, x), mes = mesMorada(alli, x), entrada = entradaMorada(alli, x);
            return (
              <button type="button" key={JSON.stringify(x)} aria-pressed={misma(x, valor)} disabled={!!no} onClick={() => alElegir(x)}>
                <CasaEntera de={casa} />
                <strong>{nombre}</strong>
                <small>{no ?? (entrada ? `Entrar cuesta ${enMoneda(alli, entrada)}` : 'Entrar no cuesta nada')}</small>
                <b>{mes ? `${enMoneda(alli, mes)} al mes` : 'Sin alquiler'}</b>
              </button>
            );
          })}
        </div>
      ) : (
        <ul className="mis-casas">
          {alli.datos.viviendas.ofertas.filter((o) => compra || o.estado >= ESTADO_ALQUILABLE).map((o) => {
            const elegida = valor.como === parte && 'ofertaId' in valor && valor.ofertaId === o.id;
            return (
              <li key={o.id}>
                <button type="button" aria-pressed={elegida} onClick={() => setVer(o)} aria-label={`Ver ${describirCasa(o)}`}>
                  <CasaEntera de={o} />
                  <span><strong>{CASAS[o.tipo].nombre} de {o.metros} m²</strong><b>{enMoneda(alli, compra ? o.precio : alquilerCasa(alli, o) / 12)}</b></span>
                  <span><small>{elegida ? 'La has elegido' : `${ZONAS[o.zona].nombre.replace(/^./, (c) => c.toUpperCase())}${compra ? '' : ', al mes'}`}</small><small className={o.estado >= 70 ? 'bien' : o.estado >= 50 ? 'regular' : 'mal'}>Estado {Math.round(o.estado)}</small></span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
      {ver && <Anuncio alli={alli} oferta={ver} compra={compra} alElegir={alElegir} alCerrar={() => setVer(null)} />}
    </div>
  );
}

/** Te ha trasladado un club o tu empresa: eliges casa nada más llegar. */
export function CuadroCasa({ mundo, alCambiar }: { mundo: Mundo; alCambiar: (m: Mundo) => void }) {
  const [casa, setCasa] = useState<Morada>(() => {
    const { vivienda } = mundo.datos.dinero;
    return vivienda === 'familia' || vivienda === 'compartido' || vivienda === 'alquiler' ? { como: vivienda } : moradaDeEntrada(mundo);
  });
  if (!eligiendoCasa(mundo)) return null;
  const motivo = motivoMorada(mundo, casa), pagas = entradaMorada(mundo, casa);
  return (
    <Dialogo titulo={`¿Dónde vas a vivir en ${ciudadPorId(protagonista(mundo).ciudadId).nombre}?`} alCerrar={() => alCambiar(elegirCasa(mundo, null))}>
      <p>El traslado y la entrada del alquiler no los pagas tú. Si compras una casa, sí.</p>
      <DondeViviras alli={mundo} valor={casa} alElegir={setCasa} />
      <Datos datos={[['Vivirás en', nombreMorada(mundo, casa)], ['Pagas ahora', pagas ? enMoneda(mundo, pagas) : 'Nada']]} />
      {motivo && <p className="impide">{motivo}.</p>}
      <div className="acciones"><button className="boton principal" disabled={!!motivo} onClick={() => alCambiar(elegirCasa(mundo, casa))}>Vivir aquí</button></div>
    </Dialogo>
  );
}
