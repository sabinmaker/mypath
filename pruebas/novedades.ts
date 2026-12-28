import fs from 'node:fs';
import { expect } from 'vitest';
import { sumar } from '../src/datos/casino';
import { GRUPOS_CLASE, RESPUESTAS, type Grupo, type Respuesta } from '../src/datos/colegio';
import { edadDe, protagonista } from '../src/motor/consultas';
import type { Mundo } from '../src/motor/tipos';
import { buscarCitas, citaACiegas, cometerDelito, entregarse, envejecer, examinarse, girarRuleta, hacerTravesura, jugarMano, juntarse, molestar, moverBotin, nuevaVida, pedirPerdonClase, perfilCitas, quedarCita, repartirCartas, responderAcoso, responderCita, visitarTumba } from '../src/sistemas';
import { examenTeorico, motivoNoExamen } from '../src/sistemas/bienes';
import { fichas, motivoNoRepartir } from '../src/sistemas/casino';
import { motivoNoBuscarCita, motivoNoCiegas, motivoNoCita } from '../src/sistemas/citas';
import { enElColegio, motivoNoGrupo, motivoNoMolestar, motivoNoPerdon, motivoNoResponder, motivoNoTravesura, travesurasPosibles, victimasClase } from '../src/sistemas/colegio';
import { motivoNoVisitar, tumbaDe } from '../src/sistemas/despedidas';
import { complicesPosibles, motivoNoBotin, motivoNoDelito, delitoPorId } from '../src/sistemas/justicia';
import { ACCIONES_PRISION, type AccionPrision } from '../src/datos/prision';
import { buscarBanda, cambiarEscondite, hacerEnPrision, pedirVisita, resolverDemanda, salirDeBanda, tomarElMando, tratarVecino, volverAPrision } from '../src/sistemas';
import { destinosHuida, motivoNoBuscarBanda, motivoNoMandar, motivoNoSalir } from '../src/sistemas/banda';
import { motivoNoDemanda } from '../src/sistemas/demandas';
import { motivoNoEscondite, motivoNoPrision, motivoNoVisita, visitasPosibles } from '../src/sistemas/prision';
import { accionesVecino, tusVecinos } from '../src/sistemas/vecinos';

import { CONCURSOS, type TipoConcurso } from '../src/datos/concursos';
import { empezarPuja, exponerColeccion, hacerActo, irACasting, irDeGala, llamarDesdeConcurso, pedirAyuda, plantarse, pujar, responderConcurso, retirarsePuja, tasarPieza, venderPieza } from '../src/sistemas';
import { motivoNoEmpezarPuja, motivoNoExponer, motivoNoPujar, motivoNoTasar, motivoNoVenderPieza, siguientePuja } from '../src/sistemas/coleccion';
import { motivoNoCasting, quienesLlamar, type Programa } from '../src/sistemas/concursos';
import { motivoNoGala } from '../src/sistemas/gala';
import { agendaDe, herederos, motivoNoEncargar, motivoNoPalacio, motivoNoPreparar, motivoNoReinar, paraEncargar } from '../src/sistemas/casareal';
import { REINAR, type Oficio } from '../src/datos/agenda';
import { esReal } from '../src/sistemas/corona';
import { motivoNoActo } from '../src/sistemas/realeza';
import { ajustarCasa, cuidarPalacio, encargarActo, prepararHeredero, reinar } from '../src/sistemas';
import { aTexto } from '../src/guardado/formato';
import { resolver } from './ayudas';

const GOLPES = ['paquetes', 'bici', 'coche', 'moto', 'almacen', 'museo', 'asalto', 'tienda', 'gasolinera', 'joyeria', 'furgon', 'casino'];
export const vistos: Record<string, number> = {}, ve = (x: string) => { vistos[x] = (vistos[x] ?? 0) + 1; };
/** Una vida que prueba todo lo nuevo según puede. */
export function anio(m: Mundo, turno: number, ladron: boolean): Mundo {
  if (enElColegio(m)) {
    const g = (Object.keys(GRUPOS_CLASE) as Grupo[])[turno % 6]!, t = travesurasPosibles(m)[turno % 5];
    if (!m.datos.colegio.grupo && !motivoNoGrupo(m, g)) { m = resolver(juntarse(m, g)); ve('grupo'); }
    if (t && !motivoNoTravesura(m, t)) { m = resolver(hacerTravesura(m, t.id)); ve('travesura'); }
    const r = (Object.keys(RESPUESTAS) as Respuesta[])[turno % 5]!;
    if (m.datos.colegio.acoso) { ve('acoso'); if (!motivoNoResponder(m, r)) m = resolver(responderAcoso(m, r)); }
    if (ladron && turno % 4 === 0 && !motivoNoMolestar(m)) { m = resolver(molestar(m, victimasClase(m)[0]!)); ve('molestar'); }
    else if (!motivoNoPerdon(m)) { m = resolver(pedirPerdonClase(m)); ve('perdon'); }
    if (m.datos.colegio.baile) ve('baile');
  }
  if (!m.datos.citas.perfil && edadDe(m, protagonista(m)) >= 18 && motivoNoBuscarCita(m) === 'Primero, apúntate a la aplicación') m = perfilCitas(m, { busca: 'serio', de: 18, a: 60, foto: 'natural' });
  if (!motivoNoBuscarCita(m)) { m = buscarCitas(m); for (const id of [...m.datos.citas.ven]) m = responderCita(m, id, true); expect(m.datos.citas.ven).toEqual([]); }
  const c = m.datos.citas.coinciden[0];
  if (c && !motivoNoCita(m, c)) { ve('cita'); m = resolver(quedarCita(m, c)); }
  if (turno % 3 === 0 && !motivoNoCiegas(m)) { ve('ciegas'); m = resolver(citaACiegas(m)); }
  const f = fichas(m)[0]!;
  if (turno % 4 === 0 && !motivoNoRepartir(m, f)) { ve('blackjack'); m = repartirCartas(m, f); while (!m.datos.casino.mano!.fin) m = jugarMano(m, sumar(m.datos.casino.mano!.tuyas).total < 16 ? 'pedir' : 'plantarse'); }
  if (turno % 5 === 0 && !motivoNoRepartir(m, f)) { ve('ruleta'); m = girarRuleta(m, f, 'docena2', 0); }
  if (!motivoNoExamen(m, 'B')) { ve('examen'); m = resolver(examinarse(m, 'B', examenTeorico(m, 'B').map((p) => p.buena))); }
  const golpe = delitoPorId(GOLPES[turno % GOLPES.length]!);
  if (ladron && turno % 3 === 0 && !motivoNoDelito(m, golpe)) { ve('golpe'); const con = turno % 2 ? complicesPosibles(m)[0] : undefined; if (con) ve('complice'); m = resolver(cometerDelito(m, golpe.id, golpe.objetivos[0]!, undefined, { modo: (['poco', 'normal', 'todo'] as const)[turno % 3]!, ...(con && { con }) })); }
  if (m.datos.justicia.botin[0] && turno % 2 && !motivoNoBotin(m)) { ve('botin'); m = resolver(moverBotin(m, m.datos.justicia.botin[0].id, turno % 5 ? 'vender' : 'devolver')); }
  if (m.datos.justicia.casos[0] && turno % 11 === 0 && !motivoNoBotin(m)) { ve('entregarse'); m = resolver(entregarse(m, m.datos.justicia.casos[0].id)); }
  if (m.datos.justicia.condena) {
    ve('prision');
    for (const que of Object.keys(ACCIONES_PRISION) as AccionPrision[]) if (m.datos.justicia.condena && !motivoNoPrision(m, que)) { ve(`prision:${que}`); m = resolver(hacerEnPrision(m, que)); }
    const v = visitasPosibles(m)[0];
    if (v && !motivoNoVisita(m, v)) { ve('visita'); m = resolver(pedirVisita(m, v)); }
  }
  if (m.datos.prision.fuga) { ve('fuga'); if (turno % 4 === 0) m = resolver(volverAPrision(m)); else if (!motivoNoEscondite(m)) m = resolver(cambiarEscondite(m)); }
  if (ladron && !motivoNoBuscarBanda(m)) { ve('buscar-banda'); m = resolver(buscarBanda(m)); }
  if (m.datos.banda.actual) {
    ve('banda');
    if (!motivoNoMandar(m)) { ve('mando'); m = resolver(tomarElMando(m)); }
    const como = (['pagar', 'huir', 'colaborar'] as const)[turno % 3]!;
    if (turno % 7 === 0 && m.datos.banda.actual && !motivoNoSalir(m, como)) { ve(`salir:${como}`); m = resolver(salirDeBanda(m, como, como === 'huir' ? destinosHuida(m)[0] : undefined)); }
  }
  const vecino = tusVecinos(m)[turno % (tusVecinos(m).length || 1)], trato = vecino && accionesVecino(m, vecino).filter((a) => !a.motivo)[turno % 3];
  if (vecino && trato) { ve(`vecino:${trato.que}`); m = resolver(tratarVecino(m, vecino, trato.que)); }
  const pleito = m.datos.demandas.tuyas[0];
  if (pleito) { ve(`demanda:${pleito.tipo}`); const que = turno % 2 && !motivoNoDemanda(m, pleito, 'pactar') ? 'pactar' : !motivoNoDemanda(m, pleito, 'juicio') ? 'juicio' : 'dejar'; m = resolver(resolverDemanda(m, pleito.id, que, 0)); }
  m = realezaYSala(m, turno);
  const t = Object.keys(m.datos.despedidas.tumbas)[0];
  if (t && tumbaDe(m, t) && !motivoNoVisitar(m, t)) { ve('tumba'); m = visitarTumba(m, t, 'flores'); }
  return m;
}

const PROGRAMAS = Object.keys(CONCURSOS) as TipoConcurso[];
/** Familia real, subastas y concursos. */
export function realezaYSala(m: Mundo, turno: number): Mundo {
  const d = () => m.datos.coleccion;
  if (esReal(m)) {
    const toca = agendaDe(m), acto = toca[turno % toca.length];
    if (acto && !motivoNoActo(m, acto)) { ve('acto'); m = resolver(hacerActo(m, acto)); }
    const quien = paraEncargar(m)[0], otro = toca.find((x) => !motivoNoEncargar(m, quien ?? null, x));
    if (quien && otro) { ve('encargar'); m = resolver(encargarActo(m, quien, otro)); }
    const hijo = herederos(m).find((x) => !motivoNoPreparar(m, x));
    if (hijo) { ve('preparar'); m = resolver(prepararHeredero(m, hijo)); }
    const que = (Object.keys(REINAR) as Oficio[])[turno % 4]!;
    if (!motivoNoReinar(m, que)) { ve('reinar-acto'); m = resolver(reinar(m, que)); }
    const obra = turno % 2 ? 'arreglar' as const : 'abrir' as const;
    if (!motivoNoPalacio(m, obra)) { ve('palacio'); m = resolver(cuidarPalacio(m, obra)); if (turno % 5 === 0) m = ajustarCasa(m, turno % 2 ? 'vida' : 'personal', (['poco', 'normal', 'mucho'] as const)[turno % 3]!); }
  }
  if (turno % 2 === 0 && !motivoNoGala(m)) { ve('gala'); m = resolver(irDeGala(m)); }
  if (m.datos.realeza.reinas !== null) ve('reinar');
  const lote = d().lotes[turno % (d().lotes.length || 1)];
  if (lote && !motivoNoTasar(m, { lote: lote.id }) && turno % 3 === 0) { ve('tasar'); m = tasarPieza(m, { lote: lote.id }); }
  if (lote && !motivoNoEmpezarPuja(m, lote.id)) {
    ve('puja'); m = empezarPuja(m, lote.id);
    while (d().puja) m = !motivoNoPujar(m) && siguientePuja(m) < lote.entre[1] && siguientePuja(m) < m.datos.dinero.efectivo / 3 ? pujar(m, turno % 4 === 0 && !motivoNoPujar(m, true)) : retirarsePuja(m);
    m = resolver(m);
  }
  if (!motivoNoExponer(m)) { ve('exponer'); m = resolver(exponerColeccion(m)); }
  const p = d().piezas[turno % (d().piezas.length || 1)];
  if (p && turno % 5 === 0 && !motivoNoVenderPieza(m, p.id)) { ve('vender-pieza'); m = resolver(venderPieza(m, p.id, turno % 2 ? 'subasta' : 'marchante')); }
  const programa = PROGRAMAS[turno % 3]!;
  if (!motivoNoCasting(m, programa)) {
    ve('casting'); m = irACasting(m, programa);
    let a: Programa | null;
    while ((a = m.datos.concursos.actual)) {
      ve(`concurso:${a.tipo}`);
      if (a.mitad && a.ronda === 3) m = pedirAyuda(m, 'mitad');
      else if (a.publico && a.ronda === 4) m = pedirAyuda(m, 'publico');
      else if (a.pregunta && a.llamar !== false && a.ronda === 5 && quienesLlamar(m)[0]) { ve('concurso:llamar'); m = llamarDesdeConcurso(m, quienesLlamar(m)[0]!); }
      else m = a.pregunta ? (turno % 4 === 1 && a.ronda > 2 ? plantarse(m) : responderConcurso(m, a.pregunta.orden.indexOf(a.ronda === turno % 8 ? a.pregunta.orden.find((_, i) => !a!.pregunta!.quitadas.includes(i))! : 0))) : responderConcurso(m, turno % 3);
    }
    m = resolver(m);
  }
  return m;
}

export function vivir(casos: [semilla: number, paisId: string][], muestra?: string) {
  const raros = new Set<string>();
  casos.forEach(([semilla, paisId], i) => {
    let m = resolver(nuevaVida(semilla, 2026, { paisId })), turno = semilla;
    while (!protagonista(m).fallecimiento) {
      m = resolver(envejecer(anio(m, turno++, semilla % 2 === 1)));
      for (const s of [...m.datos.citas.coinciden, ...(m.datos.colegio.grupo?.gente ?? []), ...(m.datos.colegio.acoso ? [m.datos.colegio.acoso.quien] : [])]) expect(m.personas[s]).toBeDefined();
      if (i === 0 && muestra && !fs.existsSync(muestra) && edadDe(m, protagonista(m)) === 34) fs.writeFileSync(muestra, aTexto(m, new Date('2026-12-23')));
    }
    for (const e of m.datos.diario) if (/undefined|NaN|\{|<[^>]*\||\[[^\]]*\|/.test(e.texto.replaceAll('{persona}', ''))) raros.add(e.texto);
  });
  if (process.env.VER) console.log(JSON.stringify(vistos));
  expect([...raros]).toEqual([]);
}
