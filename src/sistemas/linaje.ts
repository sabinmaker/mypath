import { aniosDe, edadesDe } from '../datos/lugares/escuelas';
import { RANGO, tituloPorId } from '../datos/titulos';
import { ciudadPorId, paisPorId } from '../datos/paises';
import { ESPECIALIDADES_MILITARES } from '../datos/ejercito';
import { oficioPorId } from '../datos/oficios';
import { edadDe, nombreCompleto, persona, protagonista } from '../motor/consultas';
import type { Contexto, Mundo, Persona, Sistema } from '../motor/tipos';
import { holguraDe } from './cuna';
import { nombreLugar } from './emigracion';
import { patrimonioNeto } from './dinero';
import { cuerposDe } from './ejercito';
import { mandas, nombrarDirector, ofertaEmpresa, parteEmpresa, traspasarParte, type Empresa } from './empresas';
import { alVenderVehiculo, valorObjeto, type Objeto, type Vehiculo } from './bienes';
import { valorPieza, type Pieza } from './coleccion';
import { deber } from './dinero';
import { negocioHeredado } from './herencias';
import { aQuien, type Testamento } from './testamentos';
import { incorporar } from './estudios';
import { escuelaDe, renta, leyesDe } from './lugar';
import type { Mascota } from './mascotas';
import { netoDe, nombrePuesto } from './ocupaciones';
import { afinidad, hijosDe, parejaActual } from './parentesco';
import { archivar, hitosDe, recordadaParaCambiar } from './pasado';
import { ciudadNatal } from './personas';
import { retratar } from './resumen';
import { limitar } from './salud';
import { lazosDe, type Lazo } from './sociedad';
import { buscarOfertas, incorporarse } from './trabajo';
import { creceDesde, describirCasa, habitar, recibirCasa, tuParte, valorCasa, type Vivienda } from './viviendas';
import { tratoInicial } from './trato';
import { tituloDeVida } from './titulosVida';
import { seQueda } from './relevo';
import { AMIGO, esFamilia, esMiPareja, presentar, unir, vinculoCon, type Vinculo } from './vinculos';

/** Lo que queda escrito de alguien con quien ya jugaste. */
export interface VidaPasada {
  id: string;
  nombre: string;
  desde: number;
  hasta: number;
  oficio: string | null;
  patrimonio: number;
  /** Los momentos importantes de su diario. */
  momentos: { anio: number; edad: number; texto: string }[];
  casas: string[];
  negocios: { nombre: string; desde: number; hasta: number }[];
  heredero: string;
  /** Cómo se la recuerda. Las vidas anteriores a la versión 0.26 no lo tienen. */
  titulo?: string;
  dejado: { nombre: string; importe: number }[];
  /** Cambiaste de vida cuando seguía viva: `hasta` es el año en que dejaste de llevarla. */
  sigue?: true;
}
interface Traspaso {
  viviendas: { v: Vivienda; valor: number }[];
  empresas: { e: Empresa; valor: number }[];
  cartera: Record<string, { valor: number; coste: number }>;
  vehiculos: { v: Vehiculo; valor: number }[];
  objetos: Objeto[];
  piezas?: Pieza[];
  grupos: { id: number; nombre: string }[];

  /** Todo lo repartido y con quién. */
  reparto: { id: string | null; nombre: string; importe: number }[];
  mascotas: Mascota[];
  testamento?: Testamento | null;
  /** Las peleas que dejó el reparto. */
  pleitos?: { a: string; b: string }[];
  importe: number;
  reputacion: number;
  vinculos: Record<string, Vinculo>;
  sigue?: true;
}
declare module '../motor/tipos' {
  interface DatosSistemas {
    /** Las vidas anteriores de esta misma partida, de la primera a la última. */
    linaje: { vidas: VidaPasada[]; traspaso: Traspaso | null };
  }
}

/** Con quién puede seguir la partida, ahora o al terminar tu vida: tus hijos vivos, biológicos o adoptados. */
export const sucesores = (mundo: Mundo): Persona[] => hijosDe(mundo, mundo.protagonistaId).filter((h) => !h.fallecimiento).sort((a, b) => a.nacimiento.anio - b.nacimiento.anio);
export function motivoNoSeguir(mundo: Mundo, id: string): string | null {
  if (!sucesores(mundo).some((h) => h.id === id)) return 'Solo puedes seguir con un hijo o una hija que viva';
  if (protagonista(mundo).fallecimiento) return null;
  const { sucesos, descendencia } = mundo.datos;
  return sucesos.pendiente ? 'Antes tienes que tomar la decisión pendiente' : descendencia.embarazo ? 'Espera a que nazca el bebé' : descendencia.adopcion ? 'Espera a que termine la adopción' : null;
}

const MOMENTOS = 60;

/** Pasa de «Se mudó a…» a «Te mudaste a…», para contar en tu diario lo que hasta ahora se sabía de ti. */
const A_TI: [RegExp, string][] = [[/^Empezó/, 'Empezaste'], [/^Cambió/, 'Cambiaste'], [/^Ascendió/, 'Ascendiste'], [/^Se quedó/, 'Te quedaste'], [/^Se jubiló/, 'Te jubilaste'], [/^Abrió su/, 'Abriste tu'], [/^Tuvo/, 'Tuviste'], [/^Se mudó/, 'Te mudaste'], [/^Se casó/, 'Te casaste'], [/^Se fue/, 'Te fuiste'], [/^Se separó/, 'Te separaste'], [/^Terminó sus/, 'Terminaste tus'], [/^Terminó de pagar sus/, 'Terminaste de pagar tus'], [/^Compró/, 'Compraste'], [/^Pasó/, 'Pasaste'], [/^Se distanció/, 'Te distanciaste'], [/^Hizo/, 'Hiciste']];
const enSegunda = (texto: string) => { const r = A_TI.find(([de]) => de.test(texto)); return r ? texto.replace(r[0], r[1]) : null; };

function dineroYCasas(ctx: Contexto, yo: Persona, t: Traspaso) {
  const { mundo } = ctx, d = mundo.datos, edad = edadDe(mundo, yo), r = d.riqueza[yo.id], neto = netoDe(mundo, yo.id);
  delete d.riqueza[yo.id];
  // De niño no se tienen cuentas: lo heredado queda a tu nombre.
  let efectivo = edad >= 18 && r ? r.ahorros : t.importe;
  const todo = t.reparto.reduce((n, x) => n + x.importe, 0), parte = todo > 0 ? t.importe / todo : 0, otros = t.reparto.filter((x) => x.id !== yo.id);
  // Lo que se lleva cada uno en especie sale de lo que le tocaba en dinero.
  const descontar = (id: string | null, valor: number) => { const x = id && d.riqueza[id]; if (x) x.ahorros = Math.max(0, Math.round(x.ahorros - valor)); };
  /** A quién le dejó cada cosa el testamento: `null` si no dice nada. */
  const de = (clave: string) => aQuien(t.testamento ?? null, t.reparto, clave), mio = (clave: string) => de(clave) === yo.id, ajeno = (clave: string) => { const id = de(clave); return id !== null && id !== yo.id; };
  if (parte > 0) {
    let queda = t.importe;
    const paga = (n: number) => { queda -= n; efectivo -= n; };
    d.empresas.grupos = t.grupos;
    // Las empresas no se venden: quien hereda entra en ellas con su parte.
    for (const { e, valor } of t.empresas) {
      if (ajeno(`negocio:${e.id}`)) { descontar(de(`negocio:${e.id}`), valor); continue; }
      const entera = mio(`negocio:${e.id}`) && valor <= queda, mia = parteEmpresa(e), nueva: Empresa = { ...e, id: d.empresas.siguiente++, puesto: 0, cobrado: 0, socios: e.socios.map((s) => ({ ...s })) };
      // Si ya eras socio, se junta con lo tuyo.
      nueva.socios = nueva.socios.filter((s) => s.id !== yo.id);
      for (const s of nueva.socios) if (s.id && (!mundo.personas[s.id] || persona(mundo, s.id).fallecimiento)) { s.id = null; s.nombre = `la familia de ${s.nombre}`; }
      for (const x of entera ? [] : otros) {
        const suya = Math.round(((mia * x.importe) / todo) * 10_000) / 10_000;
        if (suya >= 0.001) traspasarParte(nueva, suya, null, { id: x.id, nombre: x.id ? persona(mundo, x.id).nombre : x.nombre });
        descontar(x.id, valor * (x.importe / todo));
      }
      if (!nueva.director && (edad < 18 || !mandas(nueva) || nueva.ciudadId !== yo.ciudadId)) { nombrarDirector(ctx, nueva); nueva.delega = true; }
      d.empresas.tuyas.push(nueva);
      paga(Math.round(entera ? valor : valor * parte));
    }
    for (const [id, p] of Object.entries(t.cartera)) {
      const valor = Math.round(p.valor * parte);
      if (valor < 1) continue;
      d.inversiones.cartera[id] = { valor, coste: Math.max(1, Math.round(p.coste * parte)) };
      paga(valor);
    }
    const cabe = (valor: number) => valor >= 0 && valor <= Math.max(queda, edad >= 18 ? efectivo : 0);
    const antes = (a: string, b: string) => Number(mio(b)) - Number(mio(a));
    for (const { v, valor } of [...t.viviendas].sort((a, b) => antes(`casa:${a.v.id}`, `casa:${b.v.id}`) || b.valor - a.valor)) {
      if (cabe(valor) && !ajeno(`casa:${v.id}`)) {
        d.viviendas.tuyas.push({ ...v, id: d.viviendas.siguiente++, familia: v.familia ?? v.desde, desde: mundo.anio, compra: valorCasa(mundo, v), reformas: 0, vivida: 0, uso: v.uso === 'hogar' ? 'vacia' : v.uso, heredada: true });
        paga(valor);
        continue;
      }
      // La que no te corresponde se la queda otro de los que heredan.
      const suya = ajeno(`casa:${v.id}`) ? otros.find((x) => x.id === de(`casa:${v.id}`) && x.id && d.riqueza[x.id] && !d.riqueza[x.id]!.casa) : undefined;
      const quien = suya ?? otros.find((x) => x.id && d.riqueza[x.id] && !d.riqueza[x.id]!.casa && d.riqueza[x.id]!.ahorros >= valor * 0.6), donde = `${describirCasa(v)} en ${ciudadPorId(v.ciudadId).nombre}`;
      if (quien) { d.riqueza[quien.id!]!.casa = { tipo: v.tipo, metros: v.metros, zona: v.zona, estado: v.estado, ciudadId: v.ciudadId, encanto: v.encanto, construida: v.construida, crece: creceDesde(v), debe: v.hipoteca?.pendiente ?? 0 }; descontar(quien.id, valor); }
      ctx.emitir('diario.anotar', { texto: quien ? `{persona} se queda con una de las casas (${donde.toLowerCase()}).` : `Una de las casas (${donde.toLowerCase()}) se ha vendido para poder repartir.`, tipo: 'familia', ...(quien && { personas: [quien.id!] }) });
    }
    for (const { v, valor } of t.vehiculos) if (cabe(valor) && !ajeno(`vehiculo:${v.id}`)) { d.bienes.vehiculos.push({ ...v, id: d.bienes.siguiente++, familia: v.familia ?? v.desde, desde: mundo.anio }); paga(valor); }
    for (const o of t.objetos) if (cabe(valorObjeto(o))) { d.bienes.objetos.push({ ...o, id: d.bienes.siguiente++ }); paga(valorObjeto(o)); }
    if (!ajeno('coleccion')) for (const p of t.piezas ?? []) if (cabe(valorPieza(p))) { d.coleccion.piezas.push({ ...p, id: d.coleccion.siguiente++, familia: p.familia ?? p.desde, desde: mundo.anio - 1 }); paga(valorPieza(p)); }
  }
  // Se heredan también las deudas: lo que no se cubre queda pendiente.
  if (efectivo < 0) deber(mundo, { pendiente: Math.round(-efectivo), interes: 0.04, cuota: Math.ceil(-efectivo / 8) });
  d.dinero.efectivo = Math.max(0, Math.round(efectivo));
  if (r?.acciones) { const p = (d.inversiones.cartera[r.acciones.id] ??= { valor: 0, coste: 0 }); p.valor += r.acciones.valor; p.coste += r.acciones.valor; }
  if (r?.deudas) deber(mundo, { pendiente: r.deudas, interes: 0.05, cuota: Math.ceil(r.deudas / 7) });
  const pareja = parejaActual(mundo, yo.id), convive = pareja && pareja.tipo !== 'noviazgo', suya = d.viviendas.tuyas.find((v) => v.ciudadId === yo.ciudadId && v.uso === 'vacia');
  const conPadres = yo.progenitores.some((x) => !persona(mundo, x).fallecimiento && persona(mundo, x).ciudadId === yo.ciudadId);
  if (r?.casa) habitar(mundo, recibirCasa(mundo, r.casa, r.casa.debe > 500 ? { pendiente: r.casa.debe, interes: d.mercado.interes, cuota: Math.round(r.casa.debe * (d.mercado.interes + 0.06)) } : null));
  else if (edad < 18 || (conPadres && !convive && edad < 30)) d.dinero.vivienda = 'familia';
  else if (convive) d.dinero.vivienda = 'pareja';
  else if (suya) habitar(mundo, suya);
  else d.dinero.vivienda = neto > renta(mundo, 15_500) ? 'alquiler' : 'compartido';
  if (r?.coche) d.bienes.vehiculos.push({ id: d.bienes.siguiente++, modelo: r.coche.modelo, edad: r.coche.edad, estado: Math.max(35, 90 - r.coche.edad * 4), seguro: 'terceros', desde: mundo.anio });
  if (edad >= leyesDe(mundo).conducir + 1 && (r?.coche || ctx.azar.ocurre(0.6))) d.bienes.carnets.push('B');
  if (convive) {
    const con = pareja.a === yo.id ? pareja.b : pareja.a, o = d.riqueza[con];
    if (pareja.tipo === 'matrimonio') d.herencias.matrimonio = { con, regimen: 'compartidos', tuyo: Math.max(0, patrimonioNeto(mundo)), suyo: o ? o.ahorros + (o.casa ? valorCasa(mundo, o.casa) - o.casa.debe : 0) : 0 };
  }
}

/** Lo que ya había estudiado y trabajado mientras no eras tú. */
function estudiosYTrabajo(ctx: Contexto, yo: Persona) {
  const { mundo } = ctx, d = mundo.datos, edad = edadDe(mundo, yo), suyo = d.ocupaciones.de[yo.id], nacido = yo.nacimiento.anio;
  delete d.ocupaciones.de[yo.id];
  const plan = suyo?.plan, rango = plan ? Math.max(RANGO[plan.nivel], ...plan.titulos.map((t) => RANGO[tituloPorId(t).nivel])) : 0, acabado = !!plan && edad >= plan.fin;
  const escuela = escuelaDe(mundo), en = edadesDe(escuela), [nInfantil, nPrimaria, nBasica, nSuperior] = escuela.cursos;
  const logro = (id: string, anio: number) => { if (anio <= mundo.anio) d.estudios.logros.push({ id, nota: 6.5, anio }); };
  if (edad >= en.eso) logro('primaria', nacido + en.eso);
  if (edad >= en.bach && (rango >= RANGO.eso || edad < 16)) logro('eso', nacido + en.bach);
  const medio = plan?.titulos.some((t) => tituloPorId(t).nivel === 'medio');
  if (edad >= en.fin && rango >= RANGO.bach && !medio) { logro('bach', nacido + en.fin); d.estudios.acceso = 8; }
  if (plan && acabado) for (const t of plan.titulos) logro(t, nacido + plan.fin);
  const tipo = 'publico' as const, titulo = plan?.titulos[0];
  if (edad >= en.infantil && edad < en.primaria) incorporar(ctx, 'infantil', edad - en.infantil + 1, nInfantil, tipo);
  else if (edad >= en.primaria && edad < en.eso) incorporar(ctx, 'primaria', edad - en.primaria + 1, nPrimaria, tipo);
  else if (edad >= en.eso && edad < en.bach) incorporar(ctx, 'eso', edad - en.eso + 1, nBasica, tipo);
  else if (edad >= en.bach && edad < 16) incorporar(ctx, 'bach', edad - en.bach + 1, nSuperior, tipo);
  else if (plan && !acabado) {
    if (titulo && (edad >= en.fin || (medio && edad >= 16))) { const anios = aniosDe(escuela, tituloPorId(titulo)); incorporar(ctx, 'titulo', limitar(anios - (plan.fin - edad) + 1, 1, anios), anios, tipo, titulo); }
    else if (edad < en.fin && rango >= RANGO.bach) incorporar(ctx, 'bach', edad - en.bach + 1, nSuperior, tipo);
  }
  const e = suyo?.empleo, t = d.trabajo;
  if (!e || !plan || !acabado) { if (edad >= 16) buscarOfertas(ctx); return; }
  t.cotizados = Math.max(0, Math.min(edad, 67) - plan.fin - 1);
  t.bases = Array.from({ length: Math.min(25, t.cotizados) }, () => Math.round(e.sueldo * 0.9));
  if (e.oficio) t.experiencia[e.oficio] = Math.min(20, t.cotizados);
  if (e.estado === 'jubilado') return void (t.jubilacion = { desde: e.desde, pension: e.sueldo });
  if (e.estado === 'trabaja' && e.propio) {
    d.empresas.tuyas.push({ ...negocioHeredado(mundo, e.propio, yo.ciudadId, []), cobrado: e.sueldo });
  } else if (e.estado === 'trabaja' && e.oficio) incorporarse(ctx, { oficio: e.oficio, puesto: e.puesto, empresa: e.empresa ?? 'la Administración', sueldo: e.sueldo, jornada: 'completa' }, e.desde);
  if (t.empleo) conCargo(ctx, e.desde);
  else if (e.oficio && t.cotizados >= 1) { t.paro = { meses: 12, base: e.sueldo }; buscarOfertas(ctx); }
  if (!t.ofertas.length && !t.jubilacion) buscarOfertas(ctx);
}

/** Quien ya llevaba uniforme o tenía un cargo público lo conserva. */
function conCargo({ mundo, azar }: Contexto, desde: number) {
  const d = mundo.datos, e = d.trabajo.empleo!, { aparte } = oficioPorId(e.oficio);
  if (aparte === 'ejercito') {
    const cuerpo = azar.elegir(cuerposDe(mundo)), escala = e.oficio === 'militar' ? 'tropa' as const : 'oficial' as const;
    d.ejercito.actual = { cuerpo, escala, especialidad: azar.elegir(ESPECIALIDADES_MILITARES.filter((x) => x.cuerpos.includes(cuerpo))).id, fase: 'servicio', formacion: Math.min(80, 30 + e.puesto * 12), destino: e.empresa, lejos: false, desde, contratoHasta: null, mision: null, misiones: [], medallas: [] };
  } else if (aparte === 'politica' && d.partidos.lista.length) {
    const cargo = { puesto: e.puesto, desde };
    Object.assign(d.politica, { partidoId: d.partidos.lista[azar.entero(0, 2)]!.id, desde, peso: 40 + e.puesto * 10, apoyo: 35 + e.puesto * 6, cargo, cargos: [{ ...cargo, hasta: null }] });
  }
}

/** Tu gente es otra: tu familia vista desde ti, tus amistades y lo que queda de las suyas. */
function gente(ctx: Contexto, yo: Persona, antes: Persona, t: Traspaso) {
  const { mundo, azar } = ctx, d = mundo.datos, edad = edadDe(mundo, yo);
  d.vinculos.con = {};
  d.vinculos.compania = 0;
  for (const p of Object.values(mundo.personas)) if (p.id !== yo.id && !p.fallecimiento) {
    if (esMiPareja(mundo, p.id)) unir(ctx, p.id, 68);
    else if (esFamilia(mundo, p.id) || afinidad(mundo, yo.id, p.id) !== null) unir(ctx, p.id);
  }
  // A quienes trataba tu padre o tu madre los conoces por su nombre. No se pierde a nadie.
  for (const [id, v] of Object.entries(t.vinculos)) {
    if (d.vinculos.con[id] || !mundo.personas[id] || id === yo.id || persona(mundo, id).fallecimiento) continue;
    const amistad = v.cercania >= AMIGO, cercania = amistad ? azar.entero(20, 32) : 8;
    d.vinculos.con[id] = { cercania, maxima: cercania, desde: mundo.anio, quimica: azar.entero(0, 100), trato: tratoInicial(cercania), ajena: antes.nombre, ...(v.vida && { vida: v.vida }) };
    if (!amistad && !lazosDe(mundo, yo.id).some((l) => l.con === id)) archivar(ctx, id);
  }
  for (const [id, r] of Object.entries(d.pasado.gente)) if (r.v && !r.v.ajena) recordadaParaCambiar(mundo, id).v = { cercania: 5, maxima: 10, desde: r.v.desde, quimica: r.v.quimica, trato: tratoInicial(5), ajena: antes.nombre, ...(r.v.vida && { vida: r.v.vida }) };
  // Las amistades y las riñas que ya tenías son ahora trato directo.
  for (const { con: id, lazo } of lazosDe(mundo, yo.id)) {
    const v = d.vinculos.con[id] ??= { cercania: 20, maxima: 20, desde: lazo.desde, quimica: azar.entero(0, 100), trato: tratoInicial(20) };
    if (lazo.tipo === 'amistad') { v.cercania = v.maxima = Math.max(v.cercania, AMIGO + Math.round(lazo.fuerza / 5)); v.desde = lazo.desde; delete v.ajena; }
    else v.cercania = Math.min(v.cercania, lazo.tipo === 'rivalidad' ? 10 : 22);
  }
  const suyo = (l: Lazo) => l.a === yo.id || l.b === yo.id;
  d.sociedad.lazos = d.sociedad.lazos.filter((l) => !suyo(l));
  for (const [id, x] of Object.entries(d.pasado.gente)) if (x.lazos?.some(suyo)) recordadaParaCambiar(mundo, id).lazos = x.lazos.filter((l) => !suyo(l));
  if (edad < 5) return;
  for (let n = azar.entero(2, edad < 18 ? 4 : 5); n > 0; n--) {
    const v = vinculoCon(mundo, presentar(ctx, 45).id)!;
    v.cercania = v.maxima = azar.entero(AMIGO + 2, 78);
    v.desde = mundo.anio - azar.entero(0, Math.min(15, edad - 4));
  }
}

export const linaje: Sistema = {
  id: 'linaje',

  iniciar: ({ mundo }) => void (mundo.datos.linaje = { vidas: [], traspaso: null }),

  /** Guarda para siempre la vida que termina y aparta lo que puede pasar al siguiente. */
  despide({ mundo }, siguienteId) {
    const yo = protagonista(mundo), d = mundo.datos, dejado = d.herencias.dejado ?? [], ultimo = d.trabajo.empleo ?? d.trabajo.historial.at(-1);
    d.linaje.vidas.push({
      id: yo.id, nombre: nombreCompleto(yo), desde: yo.nacimiento.anio, hasta: yo.fallecimiento?.anio ?? mundo.anio, ...(!yo.fallecimiento && { sigue: true as const }), oficio: ultimo ? nombrePuesto(ultimo.oficio, ultimo.puesto, yo) : null, patrimonio: patrimonioNeto(mundo),
      momentos: d.diario.filter((x) => x.importante).slice(-MOMENTOS).map(({ anio, edad, texto }) => ({ anio, edad, texto })),
      casas: d.viviendas.tuyas.map((v) => `${describirCasa(v)} en ${ciudadPorId(v.ciudadId).nombre}`),
      negocios: [...d.empresas.pasadas.map(({ nombre, desde, hasta }) => ({ nombre, desde, hasta })), ...d.empresas.tuyas.map((e) => ({ nombre: e.nombre, desde: e.desde, hasta: mundo.anio }))],
      titulo: tituloDeVida(mundo).nombre, heredero: siguienteId, dejado: dejado.map(({ nombre, importe }) => ({ nombre, importe })),
    });
    // Quien sigue con su vida conserva todo lo que tenía: no hay nada que repartir.
    if (!yo.fallecimiento) {
      const conHijo = edadDe(mundo, persona(mundo, siguienteId)) < 18;
      d.linaje.traspaso = { sigue: true, viviendas: [], empresas: [], cartera: {}, vehiculos: [], objetos: [], grupos: [], reparto: [], mascotas: conHijo ? d.mascotas.tuyas : [], importe: 0, reputacion: d.reputacion.valor, vinculos: d.vinculos.con };
      return seQueda(mundo, yo);
    }
    // La casa a medias se la queda quien enviuda; tu mitad ya va en el reparto.
    for (const v of d.viviendas.tuyas) {
      const r = v.con && !persona(mundo, v.con).fallecimiento ? d.riqueza[v.con] : null;
      if (!r || r.casa) continue;
      r.casa = { tipo: v.tipo, metros: v.metros, zona: v.zona, estado: v.estado, ciudadId: v.ciudadId, encanto: v.encanto, construida: v.construida, crece: creceDesde(v), debe: v.hipoteca?.pendiente ?? 0 };
      r.ahorros = Math.max(0, Math.round(r.ahorros - (valorCasa(mundo, v) - (v.hipoteca?.pendiente ?? 0)) * tuParte(v)));
    }
    d.linaje.traspaso = {
      viviendas: d.viviendas.tuyas.filter((v) => !v.con).map((v) => ({ v, valor: Math.round(valorCasa(mundo, v) * tuParte(v) - (v.hipoteca?.pendiente ?? 0) * tuParte(v)) })),
      empresas: d.empresas.tuyas.map((e) => ({ e, valor: Math.round(Math.max(0, ofertaEmpresa(mundo, e)) * parteEmpresa(e)) })),
      cartera: d.inversiones.cartera, vehiculos: d.bienes.vehiculos.map((v) => ({ v, valor: alVenderVehiculo(mundo, v) })), objetos: d.bienes.objetos, piezas: d.coleccion.piezas, grupos: d.empresas.grupos, reparto: dejado,
      mascotas: d.mascotas.tuyas, testamento: d.herencias.testamento, pleitos: d.herencias.pleitos, importe: dejado.find((x) => x.id === siguienteId)?.importe ?? 0, reputacion: d.reputacion.valor, vinculos: d.vinculos.con,
    };
  },

  continua(ctx, anteriorId) {
    const { mundo } = ctx, d = mundo.datos, yo = protagonista(mundo), antes = persona(mundo, anteriorId), t = d.linaje.traspaso!, edad = edadDe(mundo, yo);
    d.linaje.traspaso = null;
    const historia = hitosDe(mundo, yo.id), natal = ciudadNatal(yo), origen = yo.origen ?? yo.paisId;
    d.emigracion.idea = null;
    delete d.emigracion.fuera[yo.id];
    Object.assign(d.enfermedades, { baja: 0, incapaz: 0, ultimaRevision: null, cuidados: {} });
    d.residencia.nacionalidades = [...new Set([origen, yo.paisId])];
    d.residencia.idiomas = { [paisPorId(yo.paisId).idioma]: 100, ...(origen !== yo.paisId && { [paisPorId(origen).idioma]: 100 }) };
    d.residencia.historial = [{ ciudadId: natal ?? yo.ciudadId, desde: yo.nacimiento.anio }, ...(natal !== yo.ciudadId && natal ? [{ ciudadId: yo.ciudadId, desde: Math.max(yo.nacimiento.anio, historia.findLast((h) => h.texto.startsWith('Se mudó'))?.anio ?? yo.nacimiento.anio) }] : [])];
    if (ciudadPorId(yo.ciudadId).propia) d.residencia.propias = [yo.ciudadId];
    d.reputacion.valor = Math.round(50 + (t.reputacion - 50) * 0.35);
    // Los animales se quedan con quien sigue en la familia.
    const para = (id: number) => aQuien(t.testamento ?? null, t.reparto, `mascota:${id}`), tuyas = t.mascotas.filter((m) => para(m.id) === yo.id || (para(m.id) === null && antes.ciudadId === yo.ciudadId));
    if (tuyas.length) d.mascotas = { tuyas, recordadas: [], siguiente: Math.max(0, ...tuyas.map((m) => m.id)) + 1, permiso: null };

    d.diario.push({ anio: yo.nacimiento.anio, edad: 0, texto: `Naciste${natal ? ` en ${nombreLugar(natal)}` : ''}. ${antes.sexo === 'hombre' ? 'Tu padre' : 'Tu madre'} ${t.sigue ? 'es' : 'era'} ${nombreCompleto(antes)}.`, importante: true, tipo: 'familia', personas: [antes.id] });
    for (const h of historia) { const texto = enSegunda(h.texto); if (texto) d.diario.push({ anio: h.anio, edad: h.anio - yo.nacimiento.anio, texto: `${texto}.`, importante: false, tipo: 'vida' }); }
    dineroYCasas(ctx, yo, t);
    gente(ctx, yo, antes, t);
    estudiosYTrabajo(ctx, yo);
    if (edad < 18) d.cuna.holgura = holguraDe(mundo);
    if (t.sigue) {
      // Entre vosotros sigue habiendo lo mismo que había.
      const v = vinculoCon(mundo, antes.id), habia = t.vinculos[yo.id];
      if (v && habia) Object.assign(v, { cercania: habia.cercania, maxima: habia.maxima, trato: { ...habia.trato } });
      d.diario.push({ anio: mundo.anio, edad, texto: `A partir de aquí, la historia es la tuya. ${antes.nombre}, tu ${antes.sexo === 'hombre' ? 'padre' : 'madre'}, sigue con la suya.`, importante: true, tipo: 'familia', personas: [antes.id] });
      d.resumen = { foto: retratar(mundo), ultimo: null };
      return;
    }
    d.diario.push({ anio: mundo.anio, edad, texto: `Has perdido a ${antes.sexo === 'hombre' ? 'tu padre' : 'tu madre'}, ${antes.nombre}. A partir de aquí, la historia es la tuya.`, importante: true, tipo: 'familia', personas: [antes.id] });
    ctx.emitir('persona.efecto', { personaId: yo.id, felicidad: -10 });
    // Si el testamento os enfrentó, ahora te toca a ti resolverlo.
    const pleito = edad >= 18 ? t.pleitos?.find((x) => (x.a === yo.id || x.b === yo.id) && [x.a, x.b].every((id) => id === yo.id || (vinculoCon(mundo, id) && edadDe(mundo, persona(mundo, id)) >= 18))) : undefined;
    if (pleito) ctx.emitir('herencia.disputada', { de: antes.id, contra: pleito.a === yo.id ? pleito.b : pleito.a, importe: t.importe, tuya: pleito.a === yo.id, mejorado: true });
    d.resumen = { foto: retratar(mundo), ultimo: null };
  },
};
