/** Lo que viene después de un rollo y lo que trae una aventura: qué decides, quién se entera y qué pide la otra persona. Solo entre adultos y contado en una frase. */
import { edadDe, persona, protagonista } from '../motor/consultas';
import type { Contexto, Mundo, Sistema } from '../motor/tipos';
import { trasNoche } from './acuerdos';
import { aparte, azarDe } from './aparte';
import { tieneRasgo } from './caracter';
import { emparejar, terminarPareja } from './familias';
import { elOtro, parejaActual } from './parentesco';
import { apuntarHito } from './pasado';
import { lejosDeTi } from './residencia';
import { abierta, descubrirAventura, miPareja, seEnfadanTusHijos } from './romance';
import { limitar } from './salud';
import type { DecisionPendiente } from './sucesos';
import { conSuerte } from './suerte';
import { tocar } from './trato';
import { conPareja, grupoDe, nombreYQuien, vinculoCon } from './vinculos';

declare module '../motor/tipos' {
  interface Eventos {
    /** Has tenido un rollo con alguien que ya conocías: toca decidir qué hacéis. */
    'rollo.luego': { con: string };
    /** Lo tuyo con esa persona se ha sabido y puede llegar a oídos de su pareja. */
    'aventura.sabe': { con: string; /** Hay un hijo: no se puede esconder. */ hijo?: true };
  }
}

/** Con quién está, sea alguien con ficha o alguien de quien solo se sabe el nombre. */
export function suPareja(mundo: Mundo, id: string): { nombre: string; id?: string; casados: boolean; que: string } | null {
  const p = parejaActual(mundo, id), con = vinculoCon(mundo, id)?.vida?.con;
  if (!p && !conPareja(mundo, id)) return null;
  const otro = p ? persona(mundo, elOtro(p, id)) : null, casados = p ? p.tipo === 'matrimonio' : !!con?.casados, sexo = otro?.sexo ?? con?.sexo;
  return { nombre: otro?.nombre ?? con?.nombre ?? 'su pareja', ...(otro && { id: otro.id }), casados, que: !casados || !sexo ? 'su pareja' : sexo === 'hombre' ? 'su marido' : 'su mujer' };
}
/** «Marcos, su marido». */
const quien = (s: { nombre: string; que: string }) => (s.nombre === s.que ? s.que : `${s.nombre}, ${s.que}`);
/** Cómo le va este año en casa. No se te dice: se nota en lo que contesta. */
const vaBien = (mundo: Mundo, id: string) => azarDe(mundo, `en-casa:${id}`).decimal() < 0.6;

/** Lo que cuesta que alguien que te atrae diga que sí a un rollo. */
export function diraQueSi(mundo: Mundo, id: string): number {
  const v = vinculoCon(mundo, id)!, suya = suPareja(mundo, id), mia = miPareja(mundo), x = (r: string, n: number) => (tieneRasgo(mundo, id, r) ? n : 1);
  let p = 0.02 + v.quimica / 220 + (v.cercania - 40) / 200;
  if (suya) p *= x('leal', 0.25) * x('responsable', 0.65) * x('impulsivo', 1.4) * x('egoista', 1.3) * (vaBien(mundo, id) ? 0.5 : 1.2) * (suya.casados ? 0.85 : 1);
  if (mia && !abierta(mundo) && !mundo.datos.romance.separados) p *= x('leal', 0.6) * 0.9;
  return limitar(p, 0.02, 0.7);
}
/** Lo que te contesta cuando no quiere. */
export function diceQueNo(ctx: Contexto, id: string): { texto: string; cercania: number } {
  const { mundo, azar } = ctx, suya = suPareja(mundo, id), mia = miPareja(mundo);
  if (suya && (vaBien(mundo, id) || tieneRasgo(mundo, id, 'leal'))) return { texto: `Le has propuesto un rollo a {persona}. Quiere a ${quien(suya)}, y le ha dolido que se lo pidieras.`, cercania: -10 };
  if (suya) return { texto: `Le has propuesto un rollo a {persona}. Ha tardado en contestar, y ha dicho que no puede hacerle eso a ${quien(suya)}.`, cercania: -6 };
  if (mia && !abierta(mundo)) return { texto: `Le has propuesto un rollo a {persona}. Te ha recordado que estás con ${persona(mundo, mia.id).nombre}.`, cercania: -7 };
  return { texto: azar.elegir(['Le has propuesto un rollo a {persona} y te ha dicho que no. Ahora os cuesta un poco miraros.', '{persona} te ha dicho que no quiere un rollo contigo. Habéis cambiado de tema los dos a la vez.']), cercania: -7 };
}

type Opcion = DecisionPendiente['opciones'][number];
const plantear = (ctx: Contexto, sucesoId: string, personaId: string, texto: string, opciones: Opcion[]) => ctx.emitir('decision.plantear', { origen: 'aventuras', sucesoId, personaId, texto, opciones, espera: true });
const nota = (ctx: Contexto, texto: string, con: string, felicidad = 0, importante = true) => {
  ctx.emitir('diario.anotar', { texto, tipo: 'amor', personas: [con], importante, menor: !importante });
  if (felicidad) ctx.emitir('persona.efecto', { personaId: ctx.mundo.protagonistaId, felicidad });
};
const acercar = (ctx: Contexto, personaId: string, cercania: number) => ctx.emitir('vinculo.cambia', { personaId, cercania, suceso: true });
/** Tu pareja, si le estarías engañando. */
const enganas = (mundo: Mundo) => { const mia = miPareja(mundo); return mia && !mundo.datos.romance.separados && !abierta(mundo) ? mia : null; };

function preguntar(ctx: Contexto, con: string) {
  const { mundo } = ctx, r = mundo.datos.romance, mia = enganas(mundo), suya = suPareja(mundo, con);
  // Con una relación abierta manda vuestra regla.
  if (miPareja(mundo) && !r.separados && !mia) return;
  const opciones: Opcion[] = [{ id: 'una', texto: 'Dejarlo en una noche' }];
  if ((mia || suya) && !r.tuya) opciones.push({ id: 'seguir', texto: 'Seguir viéndoos', detalle: 'Sería una aventura' });
  if (!miPareja(mundo) && !suya) opciones.push({ id: 'algo', texto: 'Proponerle algo más' });
  if (mia) opciones.push({ id: 'confesar', texto: `Contárselo a ${persona(mundo, mia.id).nombre}`, detalle: 'Quizá te perdone, y quizá no' });
  const espera = `${mia ? ` En casa te espera ${nombreYQuien(mundo, mia.id)}.` : ''}${suya ? ` A ${persona(mundo, con).nombre} le espera ${quien(suya)}.` : ''}`;
  plantear(ctx, `rollo:${con}`, con, `Has pasado la noche con ${nombreYQuien(mundo, con)}.${espera} ¿Y ahora qué?`, opciones);
}
function trasRollo(ctx: Contexto, con: string, opcion: string) {
  const { mundo, azar } = ctx, v = vinculoCon(mundo, con), r = mundo.datos.romance;
  if (!v) return;
  if (opcion === 'algo') return trasNoche(ctx, con, 'quedar');
  if (opcion === 'confesar') return trasNoche(ctx, con, 'confesar');
  if (opcion === 'seguir' && !r.tuya) {
    if (azar.ocurre(limitar(0.4 + v.quimica / 260 + (v.cercania - 50) / 260 - (tieneRasgo(mundo, con, 'leal') ? 0.25 : 0), 0.1, 0.9))) {
      r.tuya = { con, desde: mundo.anio };
      delete r.lio; delete r.noche;
      acercar(ctx, con, 10);
      return nota(ctx, `Has quedado en volver a ver a {persona}. ${lejosDeTi(mundo, con) ? 'Con tantos kilómetros en medio, será cuando se pueda.' : 'Nadie lo sabe, y cada mensaje te acelera el pulso.'}`, con, 4);
    }
    acercar(ctx, con, -6);
    return nota(ctx, 'Le has dicho a {persona} que quieres volver a verle. Te ha contestado que fue una noche, y que ahí se queda.', con, -3);
  }
  const incomodo = azar.ocurre(suPareja(mundo, con) ? 0.5 : 0.3);
  acercar(ctx, con, incomodo ? -9 : 1);
  if (incomodo) tocar(v.trato, { roce: 8 });
  nota(ctx, incomodo ? '{persona} y tú habéis quedado en no repetirlo. Desde entonces os cuesta estar a solas.' : '{persona} y tú habéis quedado en que fue una noche, y seguís como siempre.', con, incomodo ? -2 : 1, false);
}

/** Se acaba lo suyo con quien estaba. */
function dejaASuPareja(ctx: Contexto, con: string) {
  const { mundo } = ctx, p = parejaActual(mundo, con), vida = vinculoCon(mundo, con)?.vida;
  if (p) return terminarPareja(ctx, p, 'ruptura');
  if (!vida?.pareja) return;
  if (vida.con) apuntarHito(mundo, con, `Se separó de ${vida.con.nombre}`);
  vida.pareja = false;
  delete vida.con;
}
/** Su pareja lo sabe. Puede perdonarle o irse, y puede contárselo a la tuya. */
function seEnteraSuPareja(ctx: Contexto, con: string, avisa: boolean, hijo = false) {
  const { mundo, azar } = ctx, suya = suPareja(mundo, con), r = mundo.datos.romance, v = vinculoCon(mundo, con);
  if (!suya || !v) return;
  const era = r.tuya?.con === con, nombre = persona(mundo, con).nombre, mia = enganas(mundo);
  if (era) r.tuya = null;
  if (r.noche?.con === con) delete r.noche;
  const deja = azar.ocurre(0.45 + (era ? 0.12 : 0) + (hijo ? 0.2 : 0) - (suya.casados ? 0.08 : 0)), Suya = suya.nombre === suya.que ? 'Su pareja' : `${suya.nombre}, ${suya.que},`;
  ctx.emitir('persona.efecto', { personaId: con, felicidad: deja ? -15 : -10 });
  acercar(ctx, con, deja ? -7 : -24);
  nota(ctx, `${Suya} se ha enterado ${hijo ? 'de que el hijo de {persona} es tuyo' : 'de lo tuyo con {persona}'}. ${deja ? 'Lo suyo se ha acabado esa misma semana.' : `Van a intentar arreglarlo, y ${nombre} te ha pedido que no la llames.`.replace('no la', persona(mundo, con).sexo === 'hombre' ? 'no lo' : 'no la')}`, con, -5);
  if (deja) dejaASuPareja(ctx, con);
  // Si le conocías, también has perdido a esa persona.
  const w = suya.id ? vinculoCon(mundo, suya.id) : undefined;
  if (suya.id && w && suya.id !== mundo.protagonistaId) {
    if (grupoDe(mundo, suya.id) === 'amistad') { w.enemistad = true; w.cercania = Math.min(w.cercania, 10); } else acercar(ctx, suya.id, -40);
    ctx.emitir('diario.anotar', { texto: '{persona} no quiere volver a saber nada de ti.', tipo: 'amistad', personas: [suya.id], importante: true });
  }
  if (avisa && mia && azar.ocurre(0.5)) {
    descubrirAventura(ctx, con, `${suya.nombre === suya.que ? `La pareja de ${nombre}` : `${suya.nombre}, la pareja de ${nombre},`} se lo ha contado todo a {persona}.`, 0);
  }
}

/** Una aventura que dura no se queda quieta. */
function pasaElTiempo(ctx: Contexto, con: string) {
  const { mundo, azar } = ctx, r = mundo.datos.romance, t = r.tuya!, v = vinculoCon(mundo, con)!, { nombre } = persona(mundo, con), mia = enganas(mundo), suya = suPareja(mundo, con), lejos = lejosDeTi(mundo, con);
  const x = (rasgo: string, n: number) => (tieneRasgo(mundo, con, rasgo) ? n : 0), frio = lejos && (v.accion ?? 0) < mundo.anio - 1;
  if (!mia && !suya && !miPareja(mundo)) return plantear(ctx, `libres:${con}`, con, `Ni ${nombre} ni tú tenéis ya que esconderos de nadie. Te pregunta qué sois.`, [{ id: 'si', texto: 'Empezar a salir en serio' }, { id: 'no', texto: 'Decirle que era solo una aventura' }]);
  if (frio) acercar(ctx, con, -5);
  if (t.desde >= mundo.anio || !azar.ocurre(frio ? 0.6 : 0.42)) return;
  const que = azar.elegirPorPeso([
    { id: 'cansa', peso: 1 + (lejos ? 0.8 : 0) + (v.quimica < 45 ? 0.8 : 0) }, { id: 'pide', peso: mia || suya ? 1.4 + x('impulsivo', 0.4) : 0 },
    { id: 'amenaza', peso: mia ? 0.2 + x('rencoroso', 1) + x('egoista', 0.6) + x('impulsivo', 0.5) + (t.pidio ? 1.4 : 0) : 0 },
  ]).id;
  if (que === 'cansa') { r.tuya = null; acercar(ctx, con, -12); return nota(ctx, lejos ? '{persona} te ha dicho que así no se puede: demasiados trenes y demasiadas mentiras. Se ha acabado.' : '{persona} se ha cansado de esconderse y ha terminado lo vuestro.', con, -6); }
  if (que === 'amenaza') return plantear(ctx, `amenaza:${con}`, con, `${nombre} está harta de esperar. Dice que, si no lo cuentas tú, se lo contará a ${nombreYQuien(mundo, mia!.id)}.`.replace('harta', persona(mundo, con).sexo === 'hombre' ? 'harto' : 'harta'), [{ id: 'contar', texto: 'Contarlo tú antes' }, { id: 'pedir', texto: 'Pedirle que no lo haga', detalle: 'Puede que no te haga caso' }, { id: 'cortar', texto: 'Terminar la aventura', detalle: 'Puede enfadarse y contarlo' }]);
  if (!mia) return plantear(ctx, `pide:${con}`, con, `${nombre} quiere dejar a ${quien(suya!)}, por ti. Te pregunta si vas en serio.`, [{ id: 'dejar', texto: 'Decirle que sí' }, { id: 'no', texto: 'Decirle que no', detalle: 'Será el final de la aventura' }]);
  plantear(ctx, `pide:${con}`, con, `${nombre} te pide que dejes a ${nombreYQuien(mundo, mia.id)}.${suya ? ` Dice que haría lo mismo con ${quien(suya)}.` : ' No quiere seguir a escondidas.'}`, [{ id: 'dejar', texto: `Dejar a ${persona(mundo, mia.id).nombre} e iros juntos` }, { id: 'tiempo', texto: 'Pedirle tiempo', detalle: 'La paciencia se acaba' }, { id: 'no', texto: 'Decirle que no', detalle: 'Será el final de la aventura' }]);
}
function empezar(ctx: Contexto, con: string, texto: string) {
  const { mundo } = ctx, yo = mundo.protagonistaId;
  mundo.datos.romance.tuya = null;
  if (parejaActual(mundo, yo) || parejaActual(mundo, con)) return;
  acercar(ctx, con, 12);
  emparejar(ctx, yo, con);
  nota(ctx, texto, con, 9);
}
function responde(ctx: Contexto, que: string, con: string, opcion: string) {
  const { mundo, azar } = ctx, r = mundo.datos.romance, v = vinculoCon(mundo, con), mia = enganas(mundo), { nombre } = persona(mundo, con);
  if (!v || r.tuya?.con !== con) return;
  const loCuenta = (p: number) => { if (mia && azar.ocurre(p)) descubrirAventura(ctx, con, `${nombre} se lo ha contado todo a {persona}. Le ha enseñado hasta los mensajes.`); };
  if (que === 'libres') {
    if (opcion === 'si') return empezar(ctx, con, '{persona} y tú habéis salido a cenar sin mirar quién había en la mesa de al lado. Ya sois pareja.');
    r.tuya = null; acercar(ctx, con, -16);
    return nota(ctx, 'Le has dicho a {persona} que nunca fue algo serio. Se ha quedado con las llaves en la mano.', con, -3);
  }
  if (que === 'pide') {
    if (opcion === 'dejar') {
      const suya = suPareja(mundo, con), viene = !suya || !mia || azar.ocurre(0.68);
      if (mia) {
        nota(ctx, `Has dejado a {persona} por ${nombre}, y se lo has dicho a la cara.`, mia.id, -6);
        seEnfadanTusHijos(ctx, mia.id, false);
        terminarPareja(ctx, mia.p, 'ruptura');
      }
      if (!viene) { r.tuya = null; acercar(ctx, con, -22); return nota(ctx, `A la hora de la verdad, {persona} se ha quedado con ${quien(suya!)}. Te lo ha dicho por teléfono.`, con, -12); }
      if (suya) dejaASuPareja(ctx, con);
      return empezar(ctx, con, '{persona} y tú habéis dejado de esconderos. Ya sois pareja, y medio mundo tiene algo que opinar.');
    }
    if (opcion === 'tiempo') { r.tuya.pidio = mundo.anio; acercar(ctx, con, -6); return nota(ctx, 'Le has pedido tiempo a {persona}. Ha dicho que vale, sin mirarte.', con, -2, false); }
    r.tuya = null; acercar(ctx, con, -18);
    nota(ctx, 'Le has dicho a {persona} que no. Lo vuestro ha terminado ahí mismo.', con, -4);
    return loCuenta(0.22);
  }
  if (opcion === 'contar') { if (mia) descubrirAventura(ctx, con, `Le has contado a {persona} lo tuyo con ${nombre}, antes de que lo hiciera otra persona. No ha dicho nada durante un buen rato.`, 0.18); acercar(ctx, con, -8); return; }
  if (opcion === 'pedir') {
    if (azar.ocurre(limitar(0.35 + v.cercania / 250, 0.2, 0.7))) { acercar(ctx, con, -5); return nota(ctx, '{persona} no lo va a contar, de momento. Te ha dicho que no te acostumbres.', con, -3, false); }
    acercar(ctx, con, -14);
    return loCuenta(1);
  }
  r.tuya = null; acercar(ctx, con, -22);
  nota(ctx, 'Has terminado lo tuyo con {persona}. Ha dado un portazo.', con, -4);
  loCuenta(0.5);
}

export const aventuras: Sistema = {
  id: 'aventuras',
  propio: true,
  olvida({ mundo: { datos: { romance: r } } }, id) { if (r?.noche?.con === id) delete r.noche; },

  anual(real) {
    const { mundo } = real, yo = protagonista(mundo), r = mundo.datos.romance, con = r.tuya?.con ?? r.noche?.con;
    if (!con || yo.fallecimiento || mundo.datos.justicia.condena) return;
    const p = mundo.personas[con];
    if (!p || p.fallecimiento || !vinculoCon(mundo, con) || edadDe(mundo, yo) < 18) { delete r.noche; return; }
    const ctx = aparte(real, 'aventuras'), tuya = r.tuya?.con === con, desde = tuya ? r.tuya!.desde : r.noche!.desde, hijo = !tuya && !!r.noche!.hijo;
    if (conPareja(mundo, con) && mundo.anio > desde) {
      const riesgo = tuya ? (0.12 + (mundo.anio - desde) * 0.04) * (lejosDeTi(mundo, con) ? 0.5 : 1) : hijo ? 0.09 : 0.07;
      if (ctx.azar.ocurre(conSuerte(mundo, Math.min(riesgo, 0.5), -0.05))) return seEnteraSuPareja(ctx, con, true, hijo);
    }
    if (tuya) return pasaElTiempo(ctx, con);
    // Lo de una noche se olvida con los años; un hijo, no.
    if (!conPareja(mundo, con) || (!hijo && mundo.anio - desde >= 5)) delete r.noche;
  },

  escucha: {
    'lio.pasa'({ mundo }, { con }) { const r = mundo.datos.romance; if (conPareja(mundo, con) && r.tuya?.con !== con && !r.noche?.hijo) r.noche = { con, desde: mundo.anio }; },
    'rollo.luego'(ctx, { con }) { if (vinculoCon(ctx.mundo, con)) preguntar(ctx, con); },
    'aventura.sabe'(ctx, { con, hijo }) { if (ctx.mundo.personas[con] && conPareja(ctx.mundo, con) && (hijo || ctx.azar.ocurre(0.5))) seEnteraSuPareja(ctx, con, false, !!hijo); },
    'persona.fallece'({ mundo: { datos: { romance: r } } }, { personaId }) { if (r.noche?.con === personaId) delete r.noche; },
    'decision.respondida'(ctx, { origen, sucesoId, opcionId }) {
      if (origen !== 'aventuras') return;
      const [que = '', con = ''] = sucesoId.split(':');
      if (!ctx.mundo.personas[con]) return;
      if (que === 'rollo') return trasRollo(ctx, con, opcionId);
      responde(ctx, que, con, opcionId);
    },
  },
};
