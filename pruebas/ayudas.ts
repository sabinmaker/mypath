import { ACCIONES_MUSICA, AGENCIAS, CLIENTES_MURAL, SELLOS, TEMAS_CUADRO, TRABAJOS_MODELO, type AccionMusica, type TrabajoModelo } from '../src/datos/escena';
import { bandasLibres, motivoNoBanda, motivoNoFormar, motivoNoMusica, motivoNoRenegociar, motivoNoSello, motivoNoSolista, rolesTuyos } from '../src/sistemas/musico';
import { motivoNoAgencia, motivoNoCasting, motivoNoMarca } from '../src/sistemas/modelo';
import { motivoNoExamen as motivoNoCinturon } from '../src/sistemas/ocio';
import { motivoNoExponer, motivoNoPintar, motivoNoProponer, motivoNoVender as motivoNoCuadro } from '../src/sistemas/pintor';
import { motivoNoDedicar } from '../src/sistemas/vocacion';
import { motivoNoDoparse } from '../src/sistemas/dopaje';
import { motivoNoSeleccion } from '../src/sistemas/seleccion';
import { ARTES } from '../src/datos/obras';
import { CIRUGIAS } from '../src/datos/identidad';
import { bailasEnSala, motivoNoProbarSala, motivoNoSala } from '../src/sistemas/espectaculo';
import { motivoNoFaena, oficiosDeFaena } from '../src/sistemas/faenas';
import { motivoNoAudicion, motivoNoObra, tituloPropuesto, tusArtes } from '../src/sistemas/obras';
import { motivoNoBorrar, motivoNoContar, motivoNoNombre, motivoNoOperar as motivoNoEstetica, motivoNoTatuar } from '../src/sistemas/identidad';
import { DELITOS } from '../src/datos/justicia';
import { motivoNoDelito, victimasPosibles } from '../src/sistemas/justicia';
import { DEPORTES, FISICO } from '../src/datos/deportes/deportes';
import { motivoNoDespues, motivoNoElegir, motivoNoEntrenar, motivoNoOferta, motivoNoProbar, motivoNoProfesional, motivoNoTrato, motivoNoUnirse, pruebasPosibles, TRATOS } from '../src/sistemas/atleta';
import { FICHAS_RED, REDES } from '../src/datos/redes';
import { creadoresConocidos, cuentaDe, motivoNoAbrir as motivoNoAbrirCuenta, motivoNoColaborar, motivoNoPublicar, motivoNoMonetizar, motivoNoVerificar, usuariosPropuestos } from '../src/sistemas/redes';
import { CUIDADOS, PRUEBAS } from '../src/datos/atencion';
import { ACCIONES_ESTUDIO, CURSOS_CORTOS } from '../src/datos/formacion';
import { costeOperacion, costePrueba, motivoNoCobertura, motivoNoConsulta, motivoNoOperar, motivoNoPrueba, motivoNoRehabilitar, motivoNoSeguimiento } from '../src/sistemas/atencion';
import { motivoNoCuidado } from '../src/sistemas/bienestar';
import { motivoNoAcceso, motivoNoCentro } from '../src/sistemas/estudios';
import { motivoNoAccion, motivoNoCurso, motivoNoIdioma } from '../src/sistemas/formacion';
import { protagonista } from '../src/motor/consultas';
import type { Mundo, OpcionesVida } from '../src/motor/tipos';
import * as juego from '../src/sistemas';
import { DESCANSOS } from '../src/datos/descanso';
import { motivoNoDescansar } from '../src/sistemas/descanso';
import { adoptarMascota, cuidarMascota, dejarAdiccion, irAlMedico, tratarse, conocerGente, decidir, descansar, envejecer, esforzarse, gestionarTrabajo, matricular, mudarse, nuevaVida, pedirPrestamo } from '../src/sistemas';
import { importesPrestamo, motivoNoMudar, motivoNoPrestamo, prevision } from '../src/sistemas/dinero';
import { opcionesEstudio } from '../src/sistemas/estudios';
import { ACCIONES_TRABAJO } from '../src/datos/carrera';
import { ACCIONES_MILITARES } from '../src/datos/ejercito';
import { ACCIONES_POLITICAS } from '../src/datos/politica';
import { motivoNoAccion as motivoNoTarea } from '../src/sistemas/carrera';
import { motivoNoClientes, motivoNoEmpezar, motivoNoEncargo, PROFESIONES, soloRatos } from '../src/sistemas/autonomo';
import { motivoNoAccionMilitar, motivoNoAlistarse, motivoNoAscenso, motivoNoDestino, servicioDe } from '../src/sistemas/ejercito';
import { cargosDe, motivoNoAfiliarse, motivoNoPolitica, motivoNoPresentarse } from '../src/sistemas/politica';
import { motivoIdioma, motivoNoPedir, motivoNoSolicitar, motivoNoProyecto, motivoNoTrabajar } from '../src/sistemas/trabajo';
import { comprarEmpresa, moverDinero, abrirNegocio, ajustarNegocio, ampliarNegocio, comprarCasa, comprarObjeto, comprarVehiculo, desinvertir, examinarse, hacerTestamento, contarTestamento, invertir, reformarCasa, regalarObjeto, usarCasa, venderCasa, venderNegocio, venderObjeto, venderVehiculo } from '../src/sistemas';
import { motivoNoBuscarFuera, planMudanza, viasPara } from '../src/sistemas/residencia';
import { ACTIVOS } from '../src/datos/inversiones';
import { NEGOCIOS } from '../src/datos/negocios';
import { OBJETOS } from '../src/datos/objetos';
import { motivoNoDinero, paraDinero } from '../src/sistemas/propuestas';
import { aQuienRegalar, motivoNoExamen, motivoNoObjeto, motivoNoVehiculo } from '../src/sistemas/bienes';
import { mandas, cuentasEmpresa, motivoNoComprarEmpresa, motivoNoAbrir, motivoNoAmpliar, ofertaEmpresa, posiblesSocios } from '../src/sistemas/empresas';
import { motivoNoTestar } from '../src/sistemas/herencias';
import { motivoNoInvertir, motivoNoVender } from '../src/sistemas/inversiones';
import { costeReforma, hogar, motivoNoAMedias, motivoNoComprar, motivoNoReformar, motivoNoUsar, motivoNoRenta, motivoNoVenderCasa, rangoAlquiler } from '../src/sistemas/viviendas';
import { AFICIONES } from '../src/datos/aficiones';
import { IDS_ESPECIE } from '../src/datos/mascotas';
import { GRUPOS, PLANES } from '../src/datos/planes';
import { PAISES } from '../src/datos/paises';
import { ALOJAMIENTOS } from '../src/datos/viajes';
import { motivoNoViajar, presupuestoViaje, type PlanViaje } from '../src/sistemas/viajes';
import type { Adiccion } from '../src/datos/habitos';
import { expediente, motivoNoRevision, motivoNoTratar } from '../src/sistemas/enfermedades';
import { motivoNoDejar } from '../src/sistemas/habitos';
import { cuidadosDe, motivoNoAdoptar, motivoNoCuidar } from '../src/sistemas/mascotas';
import { TIENDA } from '../src/datos/objetos';
import { haceFalta, sirvePara } from '../src/datos/material';
import { tuMaterial } from '../src/sistemas/material';
import { claveDeporte, clavePermiso, motivoNoPedir as motivoNoPermiso, motivoNoPedirRegalo } from '../src/sistemas/permisos';
import { conQuien, frutosDe, motivoNoAficion, motivoNoFruto, motivoNoPlan } from '../src/sistemas/ocio';
import { motivoNoAdoptar as motivoNoAdoptarHijo } from '../src/sistemas/descendencia';
import { motivoNoBoda } from '../src/sistemas/romance';
import { accionesCon, esMiPareja, motivoNoBuscar } from '../src/sistemas/vinculos';

/** Una de cada siete vidas comete algún delito cuando puede. */
function saltarseLaLey(m: Mundo, turno: number): Mundo {
  if (turno % 3) return m;
  const posibles = DELITOS.filter((d) => !motivoNoDelito(m, d)), d = posibles[turno % (posibles.length || 1)], gente = victimasPosibles(m);
  if (!d) return m;
  const objetivo = d.objetivos.at(-1)!;
  return objetivo === 'conocida' && !gente.length ? m : resolver(juego.cometerDelito(m, d.id, objetivo, gente[turno % (gente.length || 1)]));
}

/** Resuelve lo que haya surgido haciendo algo, sin elegir siempre lo mismo. */
export function resolver(m: Mundo): Mundo {
  for (let p = m.datos.sucesos.pendiente; p; p = m.datos.sucesos.pendiente) { const o = p.opciones.filter((x) => !x.no); m = decidir(m, o[(m.anio + m.datos.sucesos.decisiones) % o.length]!.id); }
  return m;
}
const yResolver = <A extends unknown[]>(accion: (m: Mundo, ...a: A) => Mundo) => (m: Mundo, ...a: A) => resolver(accion(m, ...a));
const practicar = yResolver(juego.practicar), hacerPlan = yResolver(juego.hacerPlan), viajar = yResolver(juego.viajar);
const actuar = yResolver(juego.actuar), proyecto = yResolver(juego.proyecto);

/** Las otras maneras de ganarse la vida, y lo que se hace dentro de un trabajo. Cada semilla tira por su camino. */
function carreras(m: Mundo, semilla: number, turno: number): Mundo {
  const edad = m.anio - protagonista(m).nacimiento.anio, tarea = ACCIONES_TRABAJO[turno % ACCIONES_TRABAJO.length]!.id;
  if (!motivoNoTarea(m, tarea)) m = resolver(juego.enElTrabajo(m, tarea));
  if (semilla % 13 === 5) {
    if (!motivoNoAlistarse(m, 'oficial')) m = juego.alistarse(m, 'tierra', 'oficial');
    else if (edad >= 20 && !m.datos.estudios.curso && !motivoNoAlistarse(m, 'tropa')) m = juego.alistarse(m, 'tierra', 'tropa');
  }
  if (servicioDe(m)) {
    const a = ACCIONES_MILITARES[turno % ACCIONES_MILITARES.length]!.id;
    if (!motivoNoAccionMilitar(m, a)) m = resolver(juego.enElEjercito(m, a));
    if (!motivoNoAscenso(m)) m = juego.pedirRango(m);
    if (!motivoNoDestino(m)) m = juego.pedirDestino(m);
  } else if (semilla % 9 === 4) {
    if (!m.datos.autonomo.actual && edad >= 26 && edad < 60) {
      const p = PROFESIONES.find((x) => !motivoNoEmpezar(m, x));
      if (p) m = juego.empezarPorTuCuenta(m, p.id, soloRatos(m) ? 'ratos' : 'completa');
    }
    if (!motivoNoClientes(m)) m = juego.buscarClientes(m);
    if (!motivoNoEncargo(m)) m = juego.aceptarEncargo(m);
    if (m.datos.autonomo.actual && turno % 7 === 0) m = juego.ajustarTuCuenta(m, { tarifa: (['baja', 'normal', 'alta'] as const)[turno % 3]! });
    if (m.datos.autonomo.actual && edad >= 72) m = juego.cerrarTuCuenta(m);
  }
  if (semilla % 8 === 3 && edad >= 24 && edad < 76) {
    const { lista } = m.datos.partidos;
    if (!m.datos.politica.partidoId && !motivoNoAfiliarse(m) && lista.length) m = juego.afiliarse(m, lista[semilla % 3]!.id);
    for (let i = 0; i < 2; i++) { const a = ACCIONES_POLITICAS[(turno + i * 3) % ACCIONES_POLITICAS.length]!.id; if (!motivoNoPolitica(m, a)) m = juego.hacerPolitica(m, a); }
    const puesto = [...cargosDe(m)].reverse().find((x) => x > (m.datos.politica.cargo?.puesto ?? -1) && !motivoNoPresentarse(m, x));
    if (puesto !== undefined) m = juego.presentarse(m, puesto);
  }
  return resolver(m);
}

/** Estudia, busca trabajo y administra su casa como lo haría una persona sensata. */
function ganarseLaVida(m: Mundo, semilla: number, turno: number, soloEmpleo = false): Mundo {
  const edad = m.anio - protagonista(m).nacimiento.anio;
  if (edad < 16) return m;
  const { curso } = m.datos.estudios;
  if (edad === 16) m = esforzarse(m, 'estudios', (['poco', 'normal', 'mucho'] as const)[semilla % 3]!);
  if (edad === 18) m = esforzarse(m, 'trabajo', (['normal', 'mucho', 'normal', 'poco'] as const)[semilla % 4]!);
  // Una de cada seis vuelve a estudiar de adulta, o prepara una oposición.
  if (!curso && semilla % 6 === 1 && [24, 33, 41].includes(edad)) {
    const o = opcionesEstudio(m).filter((x) => !x.motivo && !x.motivoPublico && (edad !== 24 || x.id.startsWith('oposicion')));
    if (o.length) m = matricular(m, o[turno % o.length]!.id);
  }
  const busca = () => (!m.datos.trabajo.jubilacion || semilla % 5 === 0) && (!m.datos.trabajo.empleo || (m.datos.trabajo.empleo.jornada !== 'completa' && !m.datos.estudios.curso) || turno % 9 === 0);
  const estudiante = !!m.datos.estudios.curso;
  while (busca() && !motivoNoTrabajar(m) && (!estudiante || semilla % 2)) {
    const actual = m.datos.trabajo.empleo;
    const mejores = m.datos.trabajo.ofertas
      .filter((o) => !motivoIdioma(m, o) && (estudiante ? o.jornada !== 'completa' : o.jornada !== 'verano') && (!actual || actual.jornada !== 'completa' || o.sueldo > actual.sueldo * 1.05))
      .sort((a, b) => Number(b.jornada === 'completa') - Number(a.jornada === 'completa') || b.sueldo - a.sueldo);
    if (!mejores.length) break;
    const o = mejores.find((x) => x.llaman) ?? mejores.find((x) => !motivoNoSolicitar(m, x));
    if (!o) break;
    if (!o.llaman) m = juego.solicitar(m, o.id);
    if (!m.datos.trabajo.ofertas.some((x) => x.id === o.id && x.llaman) || motivoNoTrabajar(m)) continue;
    m = juego.entrevistarse(m, o.id);
    // Un puesto que se ha buscado casi siempre se coge, a veces negociando.
    if (m.datos.sucesos.pendiente?.origen === 'trabajo') m = decidir(m, turno % 4 ? 'aceptar' : 'negociar');
    m = resolver(m);
  }
  if (!soloEmpleo) m = carreras(m, semilla, turno);
  if (turno % 4 === 0 && !motivoNoProyecto(m)) m = proyecto(m);
  if (!motivoNoPedir(m, 'ascenso')) m = gestionarTrabajo(m, 'ascenso');
  else if (!motivoNoPedir(m, 'aumento')) m = gestionarTrabajo(m, 'aumento');
  for (const v of ['alquiler', 'compartido'] as const) {
    if (m.datos.dinero.vivienda === 'familia' && edad >= 23 && !m.datos.estudios.curso && !motivoNoMudar(m, v) && prevision(m, v).total > 0) m = mudarse(m, v);
  }
  const prestado = importesPrestamo(m)[1]!;
  if (semilla % 5 === 0 && edad === 35 && !motivoNoPrestamo(m, prestado)) m = pedirPrestamo(m, prestado);
  return m;
}

/** Compra, invierte y emprende. Según la semilla, unas personas lo hacen mucho y otras nada. */
export function administrar(m: Mundo, semilla: number, turno: number): Mundo {
  const edad = m.anio - protagonista(m).nacimiento.anio, libre = () => m.datos.dinero.efectivo;
  if (edad < 18 || m.datos.sucesos.pendiente) return m;
  if (semilla % 4 && edad < 40 && libre() > 2500 && !motivoNoExamen(m, 'B')) m = examinarse(m, 'B');
  if (semilla % 11 === 3 && libre() > 9000 && !motivoNoExamen(m, 'A')) m = examinarse(m, 'A');
  const d = m.datos.bienes;
  if (!d.vehiculos.length && libre() > 8000) {
    const u = d.usados.find((x) => x.precio < libre() * 0.5 && !motivoNoVehiculo(m, x.modelo, x.precio));
    if (u) m = comprarVehiculo(m, u.modelo, u.id, turno % 2 ? 'todo' : 'terceros');
  } else if (turno % 17 === 0 && m.datos.bienes.vehiculos[0]) m = venderVehiculo(m, m.datos.bienes.vehiculos[0].id);

  if (semilla % 5 !== 4 && !hogar(m)) {
    for (const aMedias of [true, false]) {
      const o = m.datos.viviendas.ofertas.filter((x) => x.metros > 45).find((x) => (!aMedias || !motivoNoAMedias(m, x.precio, 0.2)) && [30, 25, 20, 15].some((plazo) => !motivoNoComprar(m, { ofertaId: x.id, entrada: 0.2, plazo, aMedias })));
      if (!o || hogar(m)) continue;
      const plazo = [30, 25, 20, 15].find((p) => !motivoNoComprar(m, { ofertaId: o.id, entrada: 0.2, plazo: p, aMedias }))!;
      m = comprarCasa(m, { ofertaId: o.id, entrada: 0.2, plazo, uso: 'hogar', aMedias });
    }
  }
  for (const v of m.datos.viviendas.tuyas) {
    if (turno % 5 === 2 && !motivoNoRenta(m, v)) { const r = rangoAlquiler(m, v); m = resolver(juego.cambiarRenta(m, v.id, [r.minimo, r.habitual, r.maximo][semilla % 3]!)); }
    if (!motivoNoReformar(m, v, 'repaso') && costeReforma(m, v, 'repaso') < libre() * 0.3) m = reformarCasa(m, v.id, 'repaso');
    else if (v.uso === 'vacia') m = !hogar(m) && !motivoNoUsar(m, v, 'hogar') ? usarCasa(m, v.id, 'hogar') : turno % 2 && !motivoNoUsar(m, v, 'alquilada') ? usarCasa(m, v.id, 'alquilada') : !motivoNoVenderCasa(m, v) ? venderCasa(m, v.id) : m;
  }
  // Una de cada seis compra también para alquilar.
  if (semilla % 6 === 2 && hogar(m) && m.datos.viviendas.tuyas.length < 3) {
    const o = m.datos.viviendas.ofertas.find((x) => !motivoNoComprar(m, { ofertaId: x.id, entrada: 0.4, plazo: 15, aMedias: false }) && x.precio * 0.5 < libre() * 0.7);
    if (o) m = comprarCasa(m, { ofertaId: o.id, entrada: 0.4, plazo: 15, uso: 'inversion', aMedias: false });
  }

  if (semilla % 4 === 1 && libre() > 20_000) {
    const a = ACTIVOS[turno % ACTIVOS.length]!, importe = a.tipo === 'pensiones' ? 1500 : Math.round(libre() * 0.3);
    if (!motivoNoInvertir(m, a.id, importe)) m = invertir(m, a.id, importe);
  } else if (turno % 5 === 0) for (const id of Object.keys(m.datos.inversiones.cartera).slice(0, 1)) if (!motivoNoVender(m, id)) m = desinvertir(m, id, turno % 2 ? 1 : 0.5);

  if (semilla % 7 === 2 && edad < 60 && m.datos.empresas.tuyas.length < (semilla % 14 === 2 ? 1 : 2)) {
    for (let i = 0; i < 3; i++) {
      const n = NEGOCIOS[(turno * 7 + i) % NEGOCIOS.length]!, socio = turno % 3 ? null : posiblesSocios(m, n.id)[0] ?? null;
      if (n.inversion * (socio ? 0.5 : 1) > libre() * 0.6 || motivoNoAbrir(m, n.id, !!socio)) continue;
      m = abrirNegocio(m, n.id, '', socio ? [{ id: socio, parte: 0.5 }] : [], { director: turno % 5 === 1 && m.datos.empresas.candidatos.length ? 0 : null });
      break;
    }
  }
  const enVenta = m.datos.empresas.venta.find((x) => x.precio < libre() * 0.4);
  if (semilla % 9 === 4 && enVenta && !motivoNoComprarEmpresa(m, enVenta) && m.datos.empresas.tuyas.length < 6) m = comprarEmpresa(m, enVenta.id);
  const alguien = paraDinero(m)[0];
  if (turno % 9 === 0 && alguien) for (const que of ['dar', 'prestar', 'pedir'] as const) { const n = Math.round(Math.max(1, libre() * 0.02)); if (!motivoNoDinero(m, que, alguien, n)) m = moverDinero(m, que, alguien, n); }
  if (semilla % 10 === 6 && turno % 4 === 0 && !motivoNoPrestamo(m, importesPrestamo(m)[3]!, 8)) m = pedirPrestamo(m, importesPrestamo(m)[3]!, 8);
  for (const e of m.datos.empresas.tuyas) {
    if (!mandas(e)) continue;
    if (e.director && !e.delega && turno % 2) { m = ajustarNegocio(m, e.id, { delega: true }); continue; }
    // Prueba con uno más y con uno menos, y se queda con lo que mejor pinta.
    const mejor = [e.empleados - 1, e.empleados, e.empleados + 1].filter((n) => n >= 0).map((n) => [n, cuentasEmpresa(m, { ...e, empleados: n }).beneficio] as const).sort((a, b) => b[1] - a[1])[0]![0];
    if (mejor !== e.empleados) m = ajustarNegocio(m, e.id, { empleados: mejor });
    if (turno % 6 === 0) m = ajustarNegocio(m, e.id, { precios: (['bajos', 'normales', 'altos'] as const)[turno % 3]!, publicidad: turno % 4 === 0, reparto: turno % 5 ? 'todo' : 'mitad' });
    const ahora = m.datos.empresas.tuyas.find((x) => x.id === e.id)!;
    if (!motivoNoAmpliar(m, ahora)) m = ampliarNegocio(m, e.id);
    const dos = e.historial.slice(-2);
    if ((edad >= 66 || (dos.length === 2 && dos[0]!.beneficio + dos[1]!.beneficio < 14_000)) && ofertaEmpresa(m, e) > 0 && !m.datos.sucesos.pendiente) m = venderNegocio(m, e.id);
  }

  if (turno % 4 === 0) {
    const o = OBJETOS[turno % OBJETOS.length]!;
    if (o.precio < libre() * 0.08 && !motivoNoObjeto(m, o.id)) m = comprarObjeto(m, o.id);
    else if (m.datos.bienes.objetos[0]) {
      const x = m.datos.bienes.objetos[0], quien = aQuienRegalar(m)[0];
      m = turno % 8 && quien ? regalarObjeto(m, x.id, quien) : venderObjeto(m, x.id);
    }
  }
  if (edad === 60 && !motivoNoTestar(m)) {
    const quien = Object.keys(m.datos.riqueza)[0];
    m = hacerTestamento(m, { partes: quien && semilla % 3 ? [{ para: quien, parte: 70 }, { para: 'ong', parte: 30 }] : [{ para: 'ong', parte: 100 }], cosas: {} });
    if (semilla % 2) m = contarTestamento(m);
  }
  return m;
}

/** Abre cuentas y publica. Una de cada cinco se lo toma en serio. */
function publicarAlgo(m: Mundo, semilla: number, turno: number): Mundo {
  const { redes } = m.datos, seria = semilla % 5 === 2, red = REDES[(seria ? semilla + (turno % 7 === 0 ? 1 : 0) : turno) % REDES.length]!, f = FICHAS_RED[red];
  if (!motivoNoAbrirCuenta(m, red) && (seria || turno % 11 === 0)) m = juego.abrirCuenta(m, red, usuariosPropuestos(m)[0]!, '', { que: 'retrato', color: turno % 6 });
  const c = cuentaDe(m, red);
  if (!c) return m;
  if (c.cerrada) return turno % 5 ? m : juego.volverCuenta(m, red);
  for (let i = 0; i < (seria ? 5 : 1); i++) {
    const formato = f.formatos[(turno + i) % f.formatos.length]!.id;
    if (!motivoNoPublicar(m, red, formato)) m = resolver(juego.publicar(m, red, formato, f.temas[seria ? semilla % f.temas.length : (turno + i) % f.temas.length]!));
  }
  const con = creadoresConocidos(m)[0] ?? 0;
  if (turno % 3 === 0 && !motivoNoColaborar(m, red) && (typeof con === 'string' || redes.disponibles.length)) m = resolver(juego.colaborar(m, red, con, f.temas[0]!));
  if (turno % 4 === 1 && !motivoNoVerificar(m, red)) m = juego.pedirVerificacion(m, red);
  if (!motivoNoMonetizar(m, red)) m = juego.pedirMonetizacion(m, red);
  return !seria && turno % 37 === 0 && !cuentaDe(m, red)!.cerrada ? juego.abandonarCuenta(m, red) : m;
}

/** Hace algo por sus estudios y, de vez en cuando, un curso suelto, a cualquier edad. */
function formarse(m: Mundo, semilla: number, turno: number): Mundo {
  const accion = ACCIONES_ESTUDIO[turno % ACCIONES_ESTUDIO.length]!.id, curso = CURSOS_CORTOS[turno % CURSOS_CORTOS.length]!, holgado = m.datos.dinero.efectivo > 6000;
  if (!motivoNoAccion(m, accion)) m = juego.estudiarMas(m, accion);
  if (turno % 9 === 0 && holgado && !motivoNoCurso(m, curso.id)) m = juego.hacerCurso(m, curso.id);
  if (turno % 17 === 0 && holgado && !motivoNoIdioma(m, 'inglés')) m = juego.cursoDeIdioma(m, 'inglés');
  if (turno % 29 === 0 && !motivoNoAcceso(m)) m = juego.repetirAcceso(m);
  const centro = (['publico', 'concertado', 'privado'] as const)[semilla % 3]!;
  if (turno % 31 === 0 && !motivoNoCentro(m, centro)) m = juego.cambiarCentro(m, centro);
  return m;
}

/** Usa la sanidad y se cuida por dentro. */
function atenderse(m: Mundo, turno: number): Mundo {
  const libre = () => m.datos.dinero.efectivo;
  if (!motivoNoConsulta(m)) m = juego.consultar(m);
  while (m.datos.sucesos.pendiente) m = decidir(m, m.datos.sucesos.pendiente.opciones.find((o) => !o.no)!.id);
  const p = PRUEBAS[turno % PRUEBAS.length]!.id;
  if (turno % 4 === 0 && costePrueba(m, p) < libre() * 0.05 && !motivoNoPrueba(m, p)) m = juego.hacerPrueba(m, p);
  while (m.datos.sucesos.pendiente) m = decidir(m, m.datos.sucesos.pendiente.opciones.find((o) => !o.no)!.id);
  for (const { id } of expediente(m, m.protagonistaId).activas) {
    if (costeOperacion(m, id) < libre() * 0.3 && !motivoNoOperar(m, id)) m = juego.operarse(m, id);
    else if (turno % 3 === 0 && !motivoNoSeguimiento(m, id)) m = juego.seguirTratamiento(m, id);
  }
  for (const l of m.datos.atencion.lesiones) if (!motivoNoRehabilitar(m, l.id)) m = juego.rehabilitar(m, l.id);
  const c = CUIDADOS[turno % CUIDADOS.length]!.id;
  if (m.datos.bienestar.cansancio > 45 && !motivoNoCuidado(m, c)) m = juego.cuidarMente(m, c);
  if (turno % 37 === 0 && libre() > 20_000 && !motivoNoCobertura(m, 'completa')) m = juego.cambiarCobertura(m, 'completa');
  if (!m.datos.atencion.periodicas && turno % 5 === 0) m = juego.revisarseSiempre(m, true);
  return m;
}

/** Una de cada tres se cuida, otra hace vida normal y otra se descuida. */
export const cuidado = (semilla: number) => (['sano', 'normal', 'descuidado'] as const)[semilla % 3]!;

/** De menor, pide permiso; y si hace falta un instrumento o una bici, lo pide en casa o lo compra. */
export function prepararse(m: Mundo, id: string, estilo?: string): Mundo {
  const clave = clavePermiso(id);
  if (clave && !motivoNoPermiso(m, clave)) m = resolver(juego.pedirPermiso(m, clave));
  if (!haceFalta(id) || tuMaterial(m, id, estilo).length) return m;
  if (!motivoNoPedirRegalo(m, id, estilo)) return resolver(juego.pedirQueTeCompren(m, id, estilo));
  const f = TIENDA.filter((o) => sirvePara(o, id, estilo)).sort((a, b) => a.precio - b.precio)[0]!;
  return motivoNoObjeto(m, f.id) ? m : resolver(juego.comprarObjeto(m, f.id));
}

function disfrutar(m: Mundo, semilla: number, turno: number, modo: ReturnType<typeof cuidado>): Mundo {
  // Quien se cuida va al gimnasio; quien se descuida, no.
  if (modo === 'sano' && !motivoNoAficion(m, 'gimnasio')) m = practicar(m, 'gimnasio');
  if (modo !== 'descuidado' && turno % 3 === 0 && !motivoNoRevision(m, false)) m = irAlMedico(m, false);
  while (m.datos.sucesos.pendiente) m = decidir(m, m.datos.sucesos.pendiente.opciones.find((o) => !o.no)!.id);
  m = formarse(m, semilla, turno);
  if (modo !== 'descuidado') m = atenderse(m, turno);
  m = publicarAlgo(m, semilla, turno);
  if (modo !== 'descuidado') {
    for (const d of expediente(m, m.protagonistaId).activas) if (!d.via && !motivoNoTratar(m, d.id, 'publica')) m = tratarse(m, d.id, 'publica');
    for (const a of Object.keys(m.datos.habitos.adicciones) as Adiccion[]) if (!motivoNoDejar(m, a)) m = dejarAdiccion(m, a, (['ayuda', 'solo', 'poco'] as const)[turno % 3]!);
  }
  if (turno % 9 === 0) { const e = IDS_ESPECIE[(semilla + turno) % IDS_ESPECIE.length]!; for (const via of ['adopcion', 'compra'] as const) if (!motivoNoAdoptar(m, e, via)) { m = adoptarMascota(m, e, via); break; } }
  for (const x of m.datos.mascotas.tuyas) for (const c of cuidadosDe(x)) {
    const ahora = m.datos.mascotas.tuyas.find((y) => y.id === x.id);
    if (ahora && (c === 'tratar' || (turno + x.id) % 3 === 0) && !motivoNoCuidar(m, ahora, c)) m = resolver(cuidarMascota(m, x.id, c));
  }
  const fija = AFICIONES[semilla % AFICIONES.length]!.id;
  m = prepararse(m, fija);
  if (!motivoNoAficion(m, fija)) m = practicar(m, fija);
  for (const x of frutosDe(m, fija).ya) if (!motivoNoFruto(m, fija, x.id)) m = resolver(juego.aprovecharAficion(m, fija, x.id));
  const plan = PLANES[turno % PLANES.length]!.id, gente = conQuien(m);
  const quien = turno % 2 ? (turno % 3 ? gente[turno % gente.length] : Object.keys(GRUPOS)[turno % 4]) ?? null : null, pago = turno % 7 === 0 && !!quien;
  if (!motivoNoPlan(m, plan, quien, pago)) m = hacerPlan(m, plan, quien, pago);
  const viaje: PlanViaje = { paisId: turno % 3 ? PAISES[(semilla * 7 + turno) % PAISES.length]!.id : protagonista(m).paisId, con: (['solo', 'pareja', 'familia', 'amigos'] as const)[turno % 4]!, transporte: (['avion', 'avion', 'coche', 'barco'] as const)[turno % 4]!, clase: 'economica', alojamiento: ALOJAMIENTOS[turno % ALOJAMIENTOS.length]!.id };
  if (turno % 2 === 0 && !motivoNoViajar(m, viaje) && m.datos.dinero.efectivo > presupuestoViaje(m, viaje).total * 5) m = viajar(m, viaje);
  // Quien tiene ganas repite, y quien se cansa descansa.
  if (turno % 2 && !motivoNoAficion(m, fija)) m = practicar(m, fija);
  if (turno % 3 === 0 && !motivoNoPlan(m, plan)) m = hacerPlan(m, plan, null);
  if (turno % 5 === 0) { const { id } = DESCANSOS[(turno / 5) % DESCANSOS.length]!; if (!motivoNoDescansar(m, id)) m = resolver(descansar(m, id)); }
  return m;
}

/** Una de cada cuatro vidas se toma en serio un deporte. */
function competir(m: Mundo, semilla: number, turno: number): Mundo {
  if (semilla % 4 !== 1) return m;
  const at = m.datos.atleta, f = DEPORTES[(semilla >> 2) % DEPORTES.length]!;
  if (!at.deporte && !motivoNoPermiso(m, claveDeporte(f.id))) m = resolver(juego.pedirPermiso(m, claveDeporte(f.id)));
  if (!at.deporte && !motivoNoElegir(m, f.id)) m = resolver(juego.elegirDeporte(m, f.id, turno % 4));
  for (const [tipo, foco] of [...f.tecnica.map(([h]) => ['tecnico', h] as const), ...FISICO.map(([x]) => ['fisico', x] as const)]) if (m.datos.atleta.deporte === f.id && !motivoNoEntrenar(m, tipo, foco)) m = resolver(juego.entrenar(m, tipo, foco));
  if (!motivoNoUnirse(m)) m = resolver(juego.competir(m));
  if (semilla % 8 === 5 && turno % 3 && !motivoNoDoparse(m)) m = resolver(juego.doparse(m));
  if (turno % 11 === 0 && m.datos.atleta.seleccion?.pais && !motivoNoSeleccion(m)) m = resolver(juego.conLaSeleccion(m, m.datos.atleta.seleccion.fuera ? 'vuelve' : 'renuncia'));
  if (!motivoNoProfesional(m)) m = resolver(juego.hacerseProfesional(m));
  const prueba = pruebasPosibles(m)[turno % 5];
  if (prueba && !motivoNoProbar(m)) m = resolver(juego.hacerPruebaClub(m, prueba.club.id));
  for (const o of m.datos.atleta.ofertas) if (m.datos.atleta.ofertas.some((x) => x.id === o.id)) { const que = turno % 4 === 3 ? 'rechazar' as const : 'aceptar' as const; if (!motivoNoOferta(m, o, 'negociar')) m = resolver(juego.responderClub(m, o.id, 'negociar')); if (m.datos.atleta.ofertas.some((x) => x.id === o.id) && !motivoNoOferta(m, o, que)) m = resolver(juego.responderClub(m, o.id, que)); }
  const trato = TRATOS[turno % TRATOS.length]!.id;
  if (!motivoNoTrato(m, trato)) m = resolver(juego.enElEquipo(m, trato));
  const luego = turno % 2 ? 'entrenador' as const : 'comentarista' as const;
  if (m.datos.atleta.retirado && !m.datos.trabajo.empleo && !motivoNoDespues(m, luego)) m = resolver(juego.trasLaCarrera(m, luego));
  return m;
}

/** Lo propio del oficio, las obras y los cambios de identidad. */
export function oficioArteIdentidad(m: Mundo, semilla: number, turno: number): Mundo {
  if (protagonista(m).fallecimiento) return m;
  for (const { oficio } of oficiosDeFaena(m)) { const i = turno % 3; if (!motivoNoFaena(m, oficio, i)) m = resolver(juego.hacerFaena(m, oficio, i)); }
  if (bailasEnSala(m)) for (const que of ['numero', 'grande', 'despedida', 'publico', 'companeros', 'normas', 'contar'] as const) if (!motivoNoSala(m, que)) m = resolver(juego.hacerEspectaculo(m, que, (['elegante', 'divertido', 'teatral', 'acrobatico'] as const)[turno % 4]!));
  if (semilla % 5 === 0 && turno % 3 === 0 && !m.datos.trabajo.empleo && !motivoNoProbarSala(m)) m = resolver(juego.probarEspectaculo(m));
  const artes = tusArtes(m), arte = artes[turno % Math.max(1, artes.length)];
  if (arte === 'actor') { if (!motivoNoAudicion(m, turno % 3, turno % 2 === 0)) m = resolver(juego.irAudicion(m, turno % 3, turno % 2 === 0)); }
  else if (arte) { if (arte === 'artista') { const c = CLIENTES_MURAL.findLast((x) => !motivoNoProponer(m, x.id)); if (c) m = resolver(juego.proponerMural(m, c.id)); } const t = ARTES[arte].tipos.findLast((x) => !motivoNoObra(m, arte, x.id) && x.coste * 8 < m.datos.dinero.efectivo + 1); if (t) m = resolver(juego.crearObra(m, arte, t.id, tituloPropuesto(m, arte), ARTES[arte].generos[turno % ARTES[arte].generos.length]!)); }
  m = enEscena(m, semilla, turno);
  const con = m.datos.dinero.efectivo;
  if (semilla % 5 === 1 && m.anio - protagonista(m).nacimiento.anio === 17) { m = juego.meGustan(m, (['hombres', 'mujeres', 'ambos'] as const)[turno % 3]!); if (motivoNoContar(m) === null) m = resolver(juego.contarEnCasa(m)); }
  if (semilla % 3 === 1 && con > 9000 && turno % 6 === 0) {
    if (!motivoNoTatuar(m, 'brazo', 'pequeno')) m = resolver(juego.tatuarse(m, 'ola', 'brazo', 'pequeno'));
    const c = CIRUGIAS.filter((x) => !x.solo || x.solo === protagonista(m).sexo)[turno % 9]!;
    if (con > 40_000 && !motivoNoEstetica(m, c)) m = resolver(juego.operarEstetica(m, c.id));
    const t = m.datos.identidad.tatuajes[0];
    if (t?.pesa && !motivoNoBorrar(m)) m = resolver(juego.borrarTatuaje(m, t.id));
  }
  // Un nombre distinto cada vez: ponerse el que ya se tiene no se puede.
  if (semilla % 11 === 4 && turno % 13 === 0 && con > 3000 && !motivoNoNombre(m)) m = resolver(juego.cambiarNombre(m, protagonista(m).nombre === 'Alma' ? 'Noa' : 'Alma', 'Prueba'));
  return m;
}

/** La carrera de artista, la música, la moda y los exámenes de cinturón. */
function enEscena(m: Mundo, semilla: number, turno: number): Mundo {
  for (const id of Object.keys(m.datos.ocio.cinturones)) if (!motivoNoCinturon(m, id)) m = resolver(juego.examinarseCinturon(m, id));
  const vocacion = (['artista', 'escritor', 'actor', 'comico', 'bailarin'] as const)[semilla % 5]!;
  if (semilla % 2 && !motivoNoDedicar(m, vocacion)) m = resolver(juego.dedicarse(m, vocacion));
  if (!motivoNoPintar(m)) m = resolver(juego.pintarCuadro(m, tituloPropuesto(m, 'artista'), TEMAS_CUADRO[turno % TEMAS_CUADRO.length]!));
  if (!motivoNoExponer(m)) m = resolver(juego.exponerCuadros(m));
  const cuadro = m.datos.escena.pintor.cuadros.find((c) => !motivoNoCuadro(m, c.id));
  if (cuadro) m = resolver(turno % 5 ? juego.venderCuadro(m, cuadro.id) : juego.guardarCuadro(m, cuadro.id, true));
  if (semilla % 3 === 0) {
    const b = bandasLibres(m).find((x) => !motivoNoBanda(m, x));
    if (b) m = resolver(juego.probarBanda(m, b.cual));
    if (turno % 3 === 0 && !motivoNoFormar(m)) m = resolver(juego.formarBanda(m, 'Los del Ensayo', rolesTuyos(m)[0]!));
    if (turno % 3 === 1 && !motivoNoSolista(m)) m = resolver(juego.irDeSolista(m, 'Alma Sola'));
    for (const id of Object.keys(ACCIONES_MUSICA) as AccionMusica[]) if (!motivoNoMusica(m, id)) m = resolver(juego.hacerMusica(m, id));
    const s = SELLOS.findLast((x) => !motivoNoSello(m, x));
    if (s) m = resolver(juego.firmarConSello(m, s.id));
    if (turno % 7 === 0 && !motivoNoRenegociar(m)) m = resolver(juego.renegociarSello(m));
  }
  if (semilla % 4 === 1) {
    const a = AGENCIAS.findLast((x) => !motivoNoAgencia(m, x));
    if (a && turno % 3 === 0) m = resolver(juego.irAgencia(m, a.id));
    for (const t of Object.keys(TRABAJOS_MODELO) as TrabajoModelo[]) if (!motivoNoCasting(m, t)) m = resolver(juego.castingModelo(m, t));
    if (!motivoNoMarca(m)) m = resolver(juego.lanzarMarca(m, 'Prueba'));
  }
  return m;
}

/** Nadie forma un hogar sin tener con qué pagarlo. */
const sensato = (m: Mundo, accion: string) => !['convivir', 'casarse', 'hijo'].includes(accion) || !!m.datos.trabajo.empleo || !!m.datos.trabajo.jubilacion || m.datos.dinero.efectivo > 15_000;

/** Busca trabajo en el siguiente destino y se muda en cuanto le dejan, con su pareja si quiere ir. */
export function emigrarSiPuede(m: Mundo, destinos: string[]): Mundo {
  const { historial } = m.datos.residencia, desde = historial.at(-1)!.desde, edad = m.anio - protagonista(m).nacimiento.anio;
  if (edad < 20 || m.anio - desde < 9) return m;
  const destino = destinos[(historial.length - 1) % destinos.length]!;
  if (destino === protagonista(m).ciudadId) return m;
  if (!motivoNoBuscarFuera(m, destino)) m = juego.buscarFuera(m, destino);
  for (const { via, motivo } of viasPara(m, destino)) for (const con of [true, false]) if (!motivo && !planMudanza(m, destino, via, con).motivo) return juego.emigrar(m, destino, via, con);
  return m;
}

/** Vive una vida entera con decisiones, acciones y prácticas que dependen solo de la semilla. */
export function vivir(semilla: number, cadaPaso?: (mundo: Mundo) => void, opciones: OpcionesVida = {}, modo = cuidado(semilla), destinos: string[] = []): Mundo {
  return vivirDesde(nuevaVida(semilla, 2026, opciones), semilla, cadaPaso, modo, destinos);
}

/** Una vida corriente: trabaja, compra casa, sale y quiere a los suyos. Sin delitos, negocios, inversiones ni arte. Sirve para medir el dinero de quien juega sin buscarlo. */
export function vivirCorriente(semilla: number, cadaPaso?: (mundo: Mundo) => void, opciones: OpcionesVida = {}): Mundo {
  let mundo = nuevaVida(semilla, 2026, opciones), turno = semilla;
  while (!protagonista(mundo).fallecimiento) {
    mundo = resolver(mundo);
    if (turno % 3 === 0 && !motivoNoBuscar(mundo)) mundo = resolver(conocerGente(mundo));
    mundo = resolver(disfrutar(mundo, semilla, turno, cuidado(semilla)));
    mundo = resolver(ganarseLaVida(mundo, semilla, turno, true));
    // Con este número, `administrar` solo lleva coche, casa y cuentas.
    mundo = resolver(administrar(mundo, 15, turno));
    for (const id of Object.keys(mundo.datos.vinculos.con)) {
      const posibles = accionesCon(mundo, id).filter((a) => !a.falta).map((a) => a.id);
      const paso = posibles.includes('salir') ? 'salir' : !posibles.includes('romper') ? undefined : (mundo.anio % 2 ? ['cita'] : ['hijo', 'casarse', 'convivir', 'cita']).find((x) => (x !== 'hijo' || semilla % 3) && sensato(mundo, x) && posibles.includes(x));
      if (paso) mundo = actuar(mundo, id, paso);
    }
    turno++;
    mundo = envejecer(resolver(mundo));
    cadaPaso?.(mundo);
  }
  return mundo;
}

/** Lo mismo, pero a partir de una vida ya empezada. */
export function vivirDesde(mundo: Mundo, semilla: number, cadaPaso?: (mundo: Mundo) => void, modo = cuidado(semilla), destinos: string[] = []): Mundo {
  const tope = protagonista(mundo).nacimiento.anio + 125;
  let turno = semilla;
  while (!protagonista(mundo).fallecimiento) {
    const { pendiente } = mundo.datos.sucesos;
    if (pendiente) { const o = pendiente.opciones.filter((x) => !x.no); mundo = decidir(mundo, o[turno++ % o.length]!.id); }
    while (mundo.datos.sucesos.pendiente) mundo = decidir(mundo, mundo.datos.sucesos.pendiente.opciones.find((o) => !o.no)!.id);
    if (turno % 3 === 0 && !motivoNoBuscar(mundo)) mundo = conocerGente(mundo);
    mundo = disfrutar(mundo, semilla, turno, modo);
    mundo = competir(mundo, semilla, turno);
    if (semilla % 7 === 0) mundo = saltarseLaLey(mundo, turno);
    mundo = ganarseLaVida(mundo, semilla, turno);
    mundo = administrar(mundo, semilla, turno);
    if (destinos.length) mundo = emigrarSiPuede(mundo, destinos);
    mundo = oficioArteIdentidad(mundo, semilla, turno);
    // Las vidas pares quieren formar una familia: cuidan a su pareja y dan pasos con ella.
    if (semilla % 2 === 0) {
      for (const id of Object.keys(mundo.datos.vinculos.con)) {
        const posibles = accionesCon(mundo, id).filter((a) => !a.falta).map((a) => a.id);
        const paso = posibles.includes('salir') ? 'salir' : !posibles.includes('romper') ? undefined
          : mundo.anio % 2 ? 'cita' : ['hijo', 'casarse', 'convivir', 'cita'].find((x) => sensato(mundo, x) && posibles.includes(x));
        if (paso && posibles.includes(paso)) mundo = actuar(mundo, id, paso);
      }
    }
    // Dos acciones al año con personas distintas.
    const con = mundo.datos.vinculos.con;
    const gente = Object.keys(con).sort((a, b) => con[b]!.cercania - con[a]!.cercania);
    for (let i = 0; i < 2 && gente.length > 0; i++) {
      const id = gente[(turno * (i * 6 + 1)) % Math.min(gente.length, 9)]!;
      // Las rupturas y broncas, solo de vez en cuando; los pasos importantes, a menudo.
      const todas = accionesCon(mundo, id).filter((a) => !a.falta);
      const pasos = todas.filter((a) => sensato(mundo, a.id) && ['salir', 'convivir', 'casarse', 'hijo', 'suegros'].includes(a.id));
      const suaves = todas.filter((a) => sensato(mundo, a.id) && !['romper', 'finamistad', 'pelearse', 'insultar', 'alejarse', 'discutir', 'separarse', ...(!esMiPareja(mundo, id) && semilla % 4 ? ['intimidad'] : []), 'bloquear', 'intimidadSin', 'custodia'].includes(a.id) && a.coste < mundo.datos.dinero.efectivo / 8 + 1);
      const acciones = turno % 23 === 0 ? todas : pasos.length > 0 && turno % 2 ? pasos : suaves;
      if (acciones.length > 0) mundo = actuar(mundo, id, acciones[turno++ % acciones.length]!.id);
    }
    const plan = { estilo: 'sencilla', lugar: turno % 2 ? 'ayuntamiento' : 'restaurante', tipo: 'civil', invitados: turno % 3 ? 12 : 40, regimen: (['compartidos', 'separacion', 'mixto'] as const)[turno % 3]! } as const;
    if (!motivoNoBoda(mundo, plan)) mundo = juego.celebrarBoda(mundo, plan);
    if (turno % 11 === 0 && sensato(mundo, 'hijo') && !motivoNoAdoptarHijo(mundo, 'pequeno')) mundo = juego.solicitarAdopcion(mundo, 'pequeno');
    turno++;
    while (mundo.datos.sucesos.pendiente) { const o = mundo.datos.sucesos.pendiente.opciones.filter((x) => !x.no); mundo = decidir(mundo, o[turno % o.length]!.id); }
    mundo = envejecer(mundo);
    if (mundo.anio > tope) throw new Error(`La vida ${semilla} no termina`);
    cadaPaso?.(mundo);
  }
  return mundo;
}
