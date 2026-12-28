/** Lo que construyes trabajando: tu nombre en la profesión, el trato con tu empresa y quien te quiere en otra. */
import { ACCIONES_TRABAJO, accionTrabajoPorId, EXTERNAS, PREMIOS, type AccionTrabajo, type MotivoExterno } from '../datos/carrera';
import { ATRIBUTOS, type Atributo, type Habilidad } from '../datos/caracter';
import { TURNOS } from '../datos/condiciones';
import { oficioPorId, type Turno } from '../datos/oficios';
import { ciudadPorId } from '../datos/paises';
import { edadDe, protagonista } from '../motor/consultas';
import type { Contexto, Mundo, Sistema } from '../motor/tipos';
import { esProfesional } from './atleta';
import { caracterDe, soltura } from './caracter';
import { ambienteDe, aTuCargo, encajaConHijos, experienciaEn, vacacionesDe } from './condiciones';
import { hacer, motivoNoHacer, type Requisitos } from './energia';
import { aqui, jubilacionDe, paisDe, renta, sueldoAqui } from './lugar';
import { nombrePuesto, rachaParo, sueldoDe } from './ocupaciones';
import { hijosDe, parejaActual } from './parentesco';
import { elOtro } from './familias';
import { limitar } from './salud';
import { conSuerte } from './suerte';
import { enMoneda } from './textos';
import { crearOferta, probabilidadNegociar, sueldoMinimo, type MiEmpleo, type Oferta } from './trabajo';
import { conPapel, vinculoCon } from './vinculos';
import { viveDelArte } from './vocacion';

export interface OfertaExterna { motivo: MotivoExterno; oferta: Oferta; ciudadId?: string }
declare module '../motor/tipos' {
  interface DatosSistemas {
    carrera: {
      /** Lo que vale tu nombre en tu profesión, de 0 a 100. */
      prestigio: number;
      /** Otra empresa te quiere y espera tu respuesta. */
      externa: OfertaExterna | null;
      premios: { anio: number; texto: string }[];
      /** Última vez que tu salud y tu trabajo chocaron. */
      aviso: number | null;
    };
  }
  interface Eventos {
    'carrera.accion': { id: AccionTrabajo };
    'carrera.prestigio': { puntos: number };
    /** Otra empresa se fija en ti. */
    'carrera.oferta': { motivo?: MotivoExterno };
  }
}

const datos = (mundo: Mundo) => mundo.datos.carrera;
export const prestigioDe = (mundo: Mundo) => Math.round(datos(mundo).prestigio);
const nivelDe = (mundo: Mundo, de: Atributo | Habilidad) => { const c = caracterDe(mundo, mundo.protagonistaId); return (ATRIBUTOS as readonly string[]).includes(de) ? c.atributos[de as Atributo] : soltura(c, de as Habilidad); };
const jefeDe = (mundo: Mundo) => conPapel(mundo, 'jefe')[0];

const requisito = (mundo: Mundo, id: AccionTrabajo): Requisitos => { const a = accionTrabajoPorId(id); return { clave: `trabajo:${id}`, energia: a.energia, porAnio: a.porAnio, ...(a.coste && { coste: aqui(mundo, a.coste) }) }; };
export function motivoNoAccion(mundo: Mundo, id: AccionTrabajo): string | null {
  const e = mundo.datos.trabajo.empleo;
  if (!e || e.jornada === 'verano') return 'No tienes trabajo';
  if (esProfesional(mundo) && id !== 'vacaciones' && id !== 'permiso') return 'Lo tuyo se decide compitiendo';
  if (id === 'consejo' && !jefeDe(mundo)) return 'Ahora mismo nadie manda por encima de ti';
  if (id === 'equipo' && !conPapel(mundo, 'trabajo').length) return 'No tienes compañeros';
  if (id === 'formar' && !aTuCargo(mundo).length) return 'No tienes a nadie a tu cargo';
  if (id === 'condiciones') { const o = oficioPorId(e.oficio); if (o.oposicion || o.aparte) return 'Tu horario lo marcan las normas'; if (e.turno === 'flexible' && e.horas <= 36) return 'No se puede pedir mucho más'; }
  if (id === 'vacaciones' && mundo.anio === e.desde) return 'Acabas de llegar: todavía no te tocan';
  return motivoNoHacer(mundo, requisito(mundo, id));
}
export function probabilidadAccion(mundo: Mundo, id: AccionTrabajo): number {
  const a = accionTrabajoPorId(id), e = mundo.datos.trabajo.empleo!, jefe = jefeDe(mundo), trato = jefe ? (vinculoCon(mundo, jefe)!.cercania - 40) / 200 : 0;
  if (id === 'vacaciones') return limitar(0.93 + trato * 0.4, 0.7, 0.99);
  if (id === 'permiso') return limitar(0.78 + trato + (e.rendimiento - 50) / 250, 0.3, 0.97);
  return a.prueba ? limitar(0.5 + (nivelDe(mundo, a.prueba.de) - a.prueba.dificultad) / 70 + trato + (e.rendimiento - 55) / 300, 0.07, 0.95) : 1;
}

/** Lo cerca que están los tuyos según el trabajo que tienes. */
function enCasa(ctx: Contexto, puntos: number, soloHijos = false) {
  const { mundo } = ctx, yo = mundo.protagonistaId, p = parejaActual(mundo, yo);
  if (p && !soloHijos) ctx.emitir('vinculo.cambia', { personaId: elOtro(p, yo), cercania: puntos, suceso: true });
  for (const h of hijosDe(mundo, yo)) if (!h.fallecimiento && edadDe(mundo, h) < 16 && vinculoCon(mundo, h.id)) ctx.emitir('vinculo.cambia', { personaId: h.id, cercania: puntos, suceso: true });
}

function accion(ctx: Contexto, id: AccionTrabajo) {
  const { mundo, azar } = ctx, motivo = motivoNoAccion(mundo, id), yo = mundo.protagonistaId;
  if (motivo) throw new Error(motivo);
  const a = accionTrabajoPorId(id), e = mundo.datos.trabajo.empleo!, r = requisito(mundo, id), p = probabilidadAccion(mundo, id), rinde = hacer(ctx, r);
  if (r.coste) ctx.emitir('dinero.mueve', { concepto: 'Salidas con el equipo', importe: -r.coste });
  const bien = azar.ocurre(p >= 1 ? 1 : conSuerte(mundo, p)), jefe = jefeDe(mundo), equipo = conPapel(mundo, 'trabajo');
  const cerca = (personaId: string, n: number) => ctx.emitir('vinculo.cambia', { personaId, cercania: Math.round(n * rinde * 10) / 10 });
  let con: string | undefined;
  switch (id) {
    case 'consejo':
      con = jefe!;
      cerca(jefe!, bien ? 6 : -1);
      if (bien) ctx.emitir('trabajo.rinde', { puntos: 4 * rinde });
      break;
    case 'idea':
      if (jefe) cerca(jefe, bien ? 5 : -1);
      ctx.emitir('trabajo.rinde', { puntos: bien ? 7 : 1 });
      if (bien) { ctx.emitir('carrera.prestigio', { puntos: 2.5 }); ctx.emitir('persona.aprende', { personaId: yo, habilidad: ['ingenio', 1.5] }); }
      break;
    case 'condiciones':
      if (bien) { if (e.turno !== 'flexible' && e.turno !== 'dia') ctx.emitir('trabajo.horario', { turno: azar.elegir<Turno>(['dia', 'flexible']) }); else ctx.emitir('trabajo.horario', { horas: Math.max(35, e.horas - 3) }); }
      else if (jefe) cerca(jefe, -4);
      break;
    case 'equipo':
      con = azar.elegir(equipo);
      for (const x of equipo) cerca(x, x === con ? 6 : 3);
      ctx.emitir('estres.cambia', { puntos: -3 });
      break;
    case 'formar': {
      const suyos = aTuCargo(mundo);
      con = azar.elegir(suyos);
      for (const x of suyos) cerca(x, 5);
      ctx.emitir('trabajo.rinde', { puntos: 5 * rinde });
      ctx.emitir('persona.aprende', { personaId: yo, habilidad: ['liderazgo', 3 * rinde] });
      break;
    }
    case 'vacaciones': {
      const dias = vacacionesDe(mundo, e);
      ctx.emitir('energia.cambia', { puntos: bien ? Math.min(20, 6 + dias * 0.5) : 5 });
      ctx.emitir('estres.cambia', { puntos: bien ? -Math.min(16, 5 + dias * 0.4) : -3 });
      if (bien) enCasa(ctx, 2);
      break;
    }
    case 'permiso':
      if (bien) { ctx.emitir('energia.cambia', { puntos: 6 }); ctx.emitir('estres.cambia', { puntos: -4 }); enCasa(ctx, 2.5); if (jefe && azar.ocurre(0.3)) cerca(jefe, -2); }
      break;
  }
  ctx.emitir('persona.efecto', { personaId: yo, felicidad: bien ? { consejo: 1, idea: 4, condiciones: 5, equipo: 3, formar: 3, vacaciones: 5, permiso: 3 }[id] * rinde : id === 'vacaciones' ? 0 : -2 });
  const texto = azar.elegir(esProfesional(mundo) ? (bien ? id === 'vacaciones' ? ['Dos semanas sin entrenar. El tercer día ya estabas corriendo por la playa, pero sin que nadie te cronometrara.', 'Has cogido tus vacaciones. Has comido lo que no debías y ha merecido la pena.'] : ['Te han dejado faltar unos días a los entrenamientos. Has visto a los tuyos y has vuelto con otra cara.'] : ['Te han dicho que ahora no, que hay competición por delante.']) : bien || !a.mal ? a.bien : a.mal);
  ctx.emitir('diario.anotar', { texto, menor: true, ...(con ? { personas: [con] } : jefe && texto.includes('{persona}') ? { personas: [jefe] } : {}) });
  if (id === 'vacaciones' && bien) ctx.emitir('actividad.hecha', { clave: 'trabajo:vacaciones', momentos: ['descanso'] });
  else if (id !== 'permiso' && id !== 'vacaciones') ctx.emitir('actividad.hecha', { clave: `trabajo:${id}`, momentos: ['trabajo'] });
}

// ---------- Ofertas de fuera ----------

/** Lo que llamas la atención de otras empresas en un año. */
export function probabilidadExterna(mundo: Mundo): number {
  const { empleo: e, jubilacion } = mundo.datos.trabajo, edad = edadDe(mundo, protagonista(mundo));
  if (!e || jubilacion || e.jornada !== 'completa' || edad > jubilacionDe(mundo) - 4) return 0;
  const o = oficioPorId(e.oficio);
  if (o.aparte || o.oposicion) return 0;
  return limitar(0.03 + datos(mundo).prestigio / 420 + (e.rendimiento - 50) / 700 + (contactos(mundo) ? 0.02 : 0), 0.01, 0.3) / Math.max(1, rachaParo(mundo));
}
const contactos = (mundo: Mundo) => Object.keys(mundo.datos.vinculos.con).some((id) => { const v = mundo.datos.vinculos.con[id]!; return !v.papel && v.conoces?.papel === 'trabajo' && v.cercania >= 45; });

function llega(ctx: Contexto, fijado?: MotivoExterno) {
  const { mundo, azar } = ctx, e = mundo.datos.trabajo.empleo, yo = protagonista(mundo);
  if (!e || datos(mundo).externa) return;
  const o = oficioPorId(e.oficio), pais = paisDe(mundo), otras = pais.ciudades.map((c) => c.id).filter((id) => id !== yo.ciudadId);
  const posibles = (Object.keys(EXTERNAS) as MotivoExterno[]).filter((m) => (m !== 'puesto' && m !== 'proyeccion') || e.puesto < o.puestos.length - 1).filter((m) => m !== 'traslado' || (otras.length > 0 && !mundo.datos.residencia.oferta)).filter((m) => m !== 'horario' || TURNOS[e.turno].animo < 0 || e.horas > 41);
  const motivo = fijado && posibles.includes(fijado) ? fijado : azar.elegirPorPeso(posibles.map((m) => ({ m, peso: EXTERNAS[m].peso * (m === 'proyeccion' && edadDe(mundo, yo) > 45 ? 0.3 : 1) }))).m;
  const f = EXTERNAS[motivo], sube = motivo === 'puesto' || (motivo === 'traslado' && e.puesto < o.puestos.length - 1 && experienciaEn(mundo, o) >= (e.puesto + 1) * 3 && azar.ocurre(0.4)), puesto = e.puesto + (sube ? 1 : 0);
  const oferta = crearOferta(ctx, o, 'completa', puesto), [min, max] = f.sueldo;
  oferta.sueldo = Math.round(((sube ? Math.max(e.sueldo * 1.08, sueldoDe(azar, o, puesto, pais, motivo === 'traslado' ? ciudadPorId(otras[0]!) : ciudadPorId(yo.ciudadId))) : e.sueldo) * (min + azar.decimal() * (max - min))) / 10) * 10;
  // Nadie paga sin límite por el mismo puesto.
  if (!sube) oferta.sueldo = Math.min(oferta.sueldo, Math.max(e.sueldo, sueldoAqui(mundo, o.puestos[puesto]!.sueldo) * 1.35));
  oferta.sueldo = Math.max(Math.round(oferta.sueldo / 10) * 10, sueldoMinimo(mundo));
  oferta.indefinido = motivo === 'estabilidad' || motivo === 'traslado' || e.fijo;
  if (motivo === 'horario') { oferta.turno = azar.elegir<Turno>(['dia', 'flexible']); oferta.horas = Math.min(oferta.horas, e.horas) - 2; }
  if (motivo === 'puesto') oferta.horas += 2;
  if (motivo === 'proyeccion' && !oferta.ventajas.includes('cursos')) oferta.ventajas.push('cursos');
  const ciudadId = motivo === 'traslado' ? azar.elegir(otras) : undefined;
  datos(mundo).externa = { motivo, oferta, ...(ciudadId && { ciudadId }) };
  ctx.emitir('decision.plantear', {
    origen: 'carrera', sucesoId: 'externa', espera: true,
    texto: `${oferta.empresa} te quiere como ${nombrePuesto(o.id, puesto, yo).toLowerCase()}${ciudadId ? ` en ${ciudadPorId(ciudadId).nombre}` : ''}, por ${enMoneda(mundo, oferta.sueldo)} al año. Ahora cobras ${enMoneda(mundo, e.sueldo)}. ${f.gancho}.`,
    opciones: [{ id: 'aceptar', texto: ciudadId ? 'Decir que sí y mudarte' : 'Aceptar' }, ...(ciudadId ? [] : [{ id: 'negociar', texto: 'Negociar antes de aceptar' }]), { id: 'usar', texto: 'Contarlo en tu empresa para que lo mejoren' }, { id: 'rechazar', texto: 'Quedarte donde estás' }],
  });
}

function responder(ctx: Contexto, opcionId: string) {
  const { mundo, azar } = ctx, x = datos(mundo).externa, e = mundo.datos.trabajo.empleo;
  datos(mundo).externa = null;
  if (!x || !e) return;
  const { oferta, ciudadId, motivo } = x, yo = mundo.protagonistaId;
  if (opcionId === 'rechazar') return ctx.emitir('diario.anotar', { texto: `Has dicho que no a ${oferta.empresa}. Sienta bien que te llamen.`, menor: true });
  if (opcionId === 'usar') {
    const jefe = jefeDe(mundo);
    if (azar.ocurre(conSuerte(mundo, limitar(0.25 + (e.rendimiento - 50) / 110 + (jefe ? (vinculoCon(mundo, jefe)!.cercania - 40) / 200 : 0), 0.05, 0.85)))) {
      const tope = Math.max(1, (sueldoAqui(mundo, oficioPorId(e.oficio).puestos[e.puesto]!.sueldo) * 1.35) / e.sueldo);
      ctx.emitir('trabajo.sueldo', { factor: Math.min(tope, 1.03 + azar.decimal() * 0.05) });
      ctx.emitir('persona.efecto', { personaId: yo, felicidad: 7 });
      return ctx.emitir('diario.anotar', { texto: `Has contado que te quieren en otro sitio y ${e.empresa} te ha subido el sueldo para que te quedes.` });
    }
    if (jefe) ctx.emitir('vinculo.cambia', { personaId: jefe, cercania: -9 });
    ctx.emitir('trabajo.rinde', { puntos: -3 });
    return ctx.emitir('diario.anotar', { texto: `Has contado en ${e.empresa} que te quieren en otro sitio. Te han deseado suerte. No era la idea.` });
  }
  if (opcionId === 'negociar') {
    if (azar.ocurre(conSuerte(mundo, probabilidadNegociar(mundo)))) oferta.sueldo = Math.round((oferta.sueldo * (1.02 + azar.decimal() * 0.05)) / 10) * 10;
    else if (azar.ocurre(0.12)) return ctx.emitir('diario.anotar', { texto: `Has pedido más y ${oferta.empresa} ha dejado de contestar. Sigues donde estabas.` });
  }
  if (ciudadId) {
    ctx.emitir('residencia.ofrecen', { ciudadId, oficio: oferta.oficio, puesto: oferta.puesto, empresa: oferta.empresa, sueldo: oferta.sueldo });
    return ctx.emitir('diario.anotar', { texto: `${oferta.empresa} te espera en ${ciudadPorId(ciudadId).nombre} hasta el año que viene. Falta lo difícil: hacer la mudanza.`, importante: true });
  }
  const antes = e.empresa, { id: _, llaman: __, aspirantes: ___, indefinido, ...entrada } = oferta;
  ctx.emitir('trabajo.entra', { entrada, fijo: indefinido, rendimiento: motivo === 'proyeccion' ? 56 : 54 });
  ctx.emitir('persona.efecto', { personaId: yo, felicidad: 9 });
  ctx.emitir('diario.anotar', { texto: `Has dejado ${antes} y empiezas como ${nombrePuesto(oferta.oficio, oferta.puesto, protagonista(mundo)).toLowerCase()} en ${oferta.empresa}, por ${enMoneda(mundo, oferta.sueldo)} al año.`, importante: true });
}

// ---------- El año ----------

/** Tu empresa pasa apuros y pide un sacrificio. */
function recorte(ctx: Contexto, e: MiEmpleo) {
  ctx.emitir('decision.plantear', {
    origen: 'carrera', sucesoId: 'recorte', espera: true,
    texto: `${e.empresa} pasa apuros y pide a la plantilla que acepte cobrar un 10 % menos.`,
    opciones: [{ id: 'aceptar', texto: 'Aceptar la rebaja' }, { id: 'negociar', texto: 'Proponer un recorte menor' }, { id: 'irse', texto: 'Irte con tu indemnización' }],
  });
}

function anio(ctx: Contexto) {
  const { mundo, azar } = ctx, d = datos(mundo), yo = protagonista(mundo), { empleo: e, jubilacion } = mundo.datos.trabajo;
  d.externa = null;
  if (yo.fallecimiento) return;
  if (!e || e.jornada === 'verano') {
    // Quien deja de trabajar va dejando de sonar.
    const sigue = mundo.datos.autonomo.actual || viveDelArte(mundo) || mundo.datos.empresas.tuyas.length;
    if (!sigue) d.prestigio = Math.round(d.prestigio * (jubilacion ? 0.97 : 0.94) * 10) / 10;
    return;
  }
  const o = oficioPorId(e.oficio), escalon = e.puesto / Math.max(1, o.puestos.length - 1);
  const meta = limitar(4 + Math.min(20, experienciaEn(mundo, o) * 1.1) + escalon * 22 + (e.rendimiento - 50) * 0.55 + Math.min(8, d.premios.length * 3) - (e.jornada === 'parcial' ? 10 : 0));
  d.prestigio = Math.round((d.prestigio + (meta - d.prestigio) * 0.14) * 10) / 10;

  // El horario y los viajes se notan en casa.
  const hijos = encajaConHijos(mundo);
  if (hijos !== null && hijos !== 0) enCasa(ctx, hijos > 0 ? 1 : Math.max(-2.5, hijos * 0.8), true);
  if (o.viaja && e.jornada === 'completa') enCasa(ctx, -1.5);
  if (ambienteDe(mundo) < 30) ctx.emitir('estres.cambia', { puntos: 3 });

  if (e.rendimiento >= 76 && d.prestigio >= 42 && azar.ocurre(0.07)) {
    const texto = azar.elegir(PREMIOS);
    d.premios.push({ anio: mundo.anio, texto });
    ctx.emitir('carrera.prestigio', { puntos: 6 });
    ctx.emitir('reputacion.cambia', { puntos: 4 });
    ctx.emitir('persona.efecto', { personaId: yo.id, felicidad: 10 });
    ctx.emitir('dinero.mueve', { concepto: 'Premio profesional', importe: renta(mundo, 1500) });
    ctx.emitir('diario.anotar', { texto: `Te han dado ${texto}. Has dado las gracias a tres personas y se te ha olvidado la cuarta, que te lo recordará siempre.`, importante: true });
  }

  const { baja } = mundo.datos.enfermedades;
  if (baja >= 0.35 && e.jornada === 'completa' && !o.aparte && (d.aviso === null || mundo.anio - d.aviso >= 6)) {
    d.aviso = mundo.anio;
    return ctx.emitir('decision.plantear', {
      origen: 'carrera', sucesoId: 'salud', espera: true, texto: 'Tu salud no te deja trabajar como antes, y se nota.',
      opciones: [{ id: 'reducir', texto: 'Pasar a media jornada' }, { id: 'parar', texto: 'Parar unos meses y recuperarte' }, { id: 'seguir', texto: 'Seguir como si nada' }],
    });
  }
  if (!o.aparte && !o.oposicion && e.fijo && e.solidez < 32 && azar.ocurre(0.3)) return recorte(ctx, e);
  if (azar.ocurre(probabilidadExterna(mundo))) llega(ctx);
}

export const carrera: Sistema = {
  id: 'carrera',
  propio: true,
  iniciar: ({ mundo }) => void (mundo.datos.carrera = { prestigio: 0, externa: null, premios: [], aviso: null }),
  anual: anio,
  escucha: {
    'carrera.accion': (ctx, { id }) => accion(ctx, id),
    'carrera.prestigio': ({ mundo }, { puntos }) => void (datos(mundo).prestigio = Math.round(limitar(datos(mundo).prestigio + (puntos > 0 ? puntos * (1 - datos(mundo).prestigio / 100) ** 1.5 : puntos)) * 10) / 10),
    'carrera.oferta'(ctx, { motivo }) { if (probabilidadExterna(ctx.mundo) > 0) llega(ctx, motivo); },
    'decision.respondida'(ctx, { origen, sucesoId, opcionId }) {
      if (origen !== 'carrera') return;
      const { mundo, azar } = ctx, yo = mundo.protagonistaId, e = mundo.datos.trabajo.empleo;
      if (sucesoId === 'externa') return responder(ctx, opcionId);
      if (!e) return;
      if (sucesoId === 'recorte') {
        if (opcionId === 'irse') return ctx.emitir('trabajo.deja', { despido: `No has aceptado la rebaja y has dejado ${e.empresa}.` });
        const menos = opcionId === 'negociar' && azar.ocurre(conSuerte(mundo, probabilidadNegociar(mundo)));
        ctx.emitir('trabajo.sueldo', { factor: menos ? 0.96 : 0.9 });
        ctx.emitir('trabajo.salva', { puntos: 18 });
        ctx.emitir('persona.efecto', { personaId: yo, felicidad: menos ? -2 : -5 });
        return ctx.emitir('diario.anotar', { texto: menos ? `Has conseguido que la rebaja en ${e.empresa} se quede en menos de la mitad. Te han aplaudido en el pasillo, en voz baja.` : `Has aceptado cobrar menos para que ${e.empresa} salga adelante. En la máquina del café, eso sí, han subido los precios.` });
      }
      if (opcionId === 'reducir') {
        ctx.emitir('trabajo.horario', { jornada: 'parcial' });
        ctx.emitir('persona.efecto', { personaId: yo, salud: 3 });
        ctx.emitir('diario.anotar', { texto: `Has pasado a media jornada en ${e.empresa} para cuidarte.`, tipo: 'salud' });
      } else if (opcionId === 'parar') {
        ctx.emitir('trabajo.rinde', { puntos: -8 });
        ctx.emitir('energia.cambia', { puntos: 12 });
        ctx.emitir('estres.cambia', { puntos: -10 });
        ctx.emitir('persona.efecto', { personaId: yo, salud: 5, felicidad: 2 });
        ctx.emitir('diario.anotar', { texto: 'Has parado unos meses. El trabajo ha seguido sin ti, y no sabes si eso te alegra.', tipo: 'salud' });
      } else {
        ctx.emitir('estres.cambia', { puntos: 9 });
        ctx.emitir('persona.efecto', { personaId: yo, salud: -5, felicidad: -3 });
        ctx.emitir('diario.anotar', { texto: 'Has seguido trabajando como si nada. Tu cuerpo ha tomado nota.', tipo: 'salud' });
      }
    },
  },
};
export { ACCIONES_TRABAJO };
