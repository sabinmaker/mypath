/** Los hijos que se van de casa, los que vuelven y los que crecen en otra familia. */
import { edadDe, persona, protagonista } from '../motor/consultas';
import type { Contexto, Mundo, Persona, Sistema } from '../motor/tipos';
import { aparte } from './aparte';
import { tieneRasgo } from './caracter';
import { redondo, renta } from './lugar';
import { hijosDe, parejaActual } from './parentesco';
import { apuntarHito } from './pasado';
import { miPareja } from './romance';
import { limitar } from './salud';
import type { DecisionPendiente } from './sucesos';
import { enMoneda, segunGenero } from './textos';
import { tocar } from './trato';
import { vinculoCon } from './vinculos';

export interface DatosHijos {
  /** Año en que cada hijo adulto se fue de casa. */
  fuera: Record<string, number>;
  /** Hasta cuándo no vuelve a hablarse de irse, si habéis quedado en eso. */
  espera: Record<string, number>;
  /** Los que diste en adopción, y si ya os habéis reencontrado. */
  dados: Record<string, { anio: number; visto?: true }>;
}
declare module '../motor/tipos' {
  interface DatosSistemas { /** Falta en las partidas empezadas antes de existir. */ hijos?: DatosHijos }
  interface Persona { /** Sus padres de sangre, si creció en otra familia. */ sangre?: string[] }
}
const vacio = (): DatosHijos => ({ fuera: {}, espera: {}, dados: {} });
const datos = (mundo: Mundo): DatosHijos => (mundo.datos.hijos ??= empezar(mundo));
/** En una partida ya empezada, los que tienen edad o pareja ya hicieron su vida. */
function empezar(mundo: Mundo): DatosHijos {
  const d = vacio();
  for (const h of hijosDe(mundo, mundo.protagonistaId)) if (!h.fallecimiento && (edadDe(mundo, h) >= 28 || conSuPareja(mundo, h.id))) d.fuera[h.id] = mundo.anio;
  return d;
}
const conSuPareja = (mundo: Mundo, id: string) => { const p = parejaActual(mundo, id); return !!p && p.tipo !== 'noviazgo'; };
const cerca = (mundo: Mundo, h: Persona) => h.ciudadId === protagonista(mundo).ciudadId && mundo.datos.descendencia.custodia[h.id] !== 'otro';

/** Un hijo que ya es mayor y sigue viviendo contigo. */
export const adultoEnCasa = (mundo: Mundo, id: string): boolean => {
  const h = mundo.personas[id], d = mundo.datos.hijos;
  return !!h && !!d && !h.fallecimiento && h.progenitores.includes(mundo.protagonistaId) && edadDe(mundo, h) >= 18 && d.fuera[id] === undefined && !conSuPareja(mundo, id) && cerca(mundo, h) && !mundo.datos.justicia.condena;
};
export const adultosEnCasa = (mundo: Mundo): Persona[] => hijosDe(mundo, mundo.protagonistaId).filter((h) => adultoEnCasa(mundo, h.id));
/** «Vive en casa contigo» o desde cuándo vive por su cuenta. */
export function dondeVive(mundo: Mundo, id: string): string | null {
  const h = mundo.personas[id], desde = mundo.datos.hijos?.fuera[id];
  if (!h?.progenitores.includes(mundo.protagonistaId) || edadDe(mundo, h) < 18 || h.fallecimiento) return null;
  return adultoEnCasa(mundo, id) ? 'Sigue viviendo en casa' : desde ? `Vive por su cuenta desde ${desde}` : null;
}
/** Lo fácil que es que se vaya este año: la edad empuja; el trabajo y la pareja, más. Hay quien no se va nunca. */
export function probabilidadIrse(mundo: Mundo, id: string): number {
  const edad = edadDe(mundo, persona(mundo, id)), empleo = mundo.datos.ocupaciones.de[id]?.empleo;
  const base = edad < 20 ? 0.03 : edad < 23 ? 0.08 : edad < 26 ? 0.17 : edad < 30 ? 0.24 : edad < 35 ? 0.2 : 0.1;
  return limitar(base * (empleo?.estado === 'trabaja' ? 1.45 : 0.45) * (parejaActual(mundo, id) ? 1.4 : 1) * (tieneRasgo(mundo, id, 'valiente') || tieneRasgo(mundo, id, 'ambicioso') || tieneRasgo(mundo, id, 'curioso') ? 1.3 : 1) * (tieneRasgo(mundo, id, 'perezoso') || tieneRasgo(mundo, id, 'prudente') ? 0.65 : 1) * ((vinculoCon(mundo, id)?.cercania ?? 60) < 35 ? 1.5 : 1), 0.01, 0.6);
}
const ayuda = (mundo: Mundo) => redondo(renta(mundo, 3200));

/** Lo que puedes hablar con un hijo sobre esto. */
export function pasosCasa(mundo: Mundo, id: string): string[] {
  const h = persona(mundo, id), pasos: string[] = [];
  if (adultoEnCasa(mundo, id)) pasos.push('independizar');
  if (edadDe(mundo, h) < 18 && edadDe(mundo, protagonista(mundo)) >= 16 && !mundo.datos.justicia.condena) pasos.push('daradopcion');
  return pasos;
}

const plantear = (ctx: Contexto, sucesoId: string, personaId: string, texto: string, opciones: DecisionPendiente['opciones']) => ctx.emitir('decision.plantear', { origen: 'hijos', sucesoId, personaId, texto, opciones, espera: true });
const nota = (ctx: Contexto, texto: string, felicidad: number, personas: string[], importante = true) => {
  ctx.emitir('diario.anotar', { texto, importante, tipo: 'familia', personas });
  if (felicidad) ctx.emitir('persona.efecto', { personaId: ctx.mundo.protagonistaId, felicidad });
};

function irse(ctx: Contexto, id: string, como: 'ayuda' | 'solo' | 'pareja' | 'echado') {
  const { mundo, azar } = ctx, h = persona(mundo, id), edad = edadDe(mundo, h), v = vinculoCon(mundo, id);
  datos(mundo).fuera[id] = mundo.anio;
  delete datos(mundo).espera[id];
  apuntarHito(mundo, id, 'Se fue a vivir por su cuenta');
  ctx.emitir('persona.efecto', { personaId: id, felicidad: como === 'echado' ? -5 : como === 'ayuda' ? 9 : 5 });
  if (como === 'echado') { ctx.emitir('vinculo.cambia', { personaId: id, cercania: -13 }); if (v) tocar(v.trato, { roce: 18 }); return nota(ctx, `Le has dicho a {persona}, con ${edad} años, que tiene que buscarse la vida. Se ha llevado hasta las perchas y no ha dejado dirección.`, -4, [id]); }
  if (como === 'ayuda') { ctx.emitir('dinero.mueve', { concepto: 'Ayuda a tus hijos', importe: -ayuda(mundo) }); ctx.emitir('vinculo.cambia', { personaId: id, cercania: 8 }); }
  nota(ctx, como === 'pareja' ? `{persona} ya no vive en casa: ha empezado su propia vida en pareja, con ${edad} años.` : `{persona} se ha independizado con ${edad} años. ${como === 'ayuda' ? 'Le has ayudado con la fianza y los primeros muebles. ' : ''}${azar.elegir(['Su habitación sigue igual, y hay un silencio nuevo en el pasillo.', 'La primera noche te ha llamado para preguntar cómo se pone una lavadora.', 'Se ha llevado media cocina «prestada».'])}`, como === 'pareja' ? 2 : -2, [id]);
}

// ---------- Dar en adopción ----------

const otroPadre = (mundo: Mundo, h: Persona) => { const id = h.progenitores.find((x) => x !== mundo.protagonistaId), p = id ? mundo.personas[id] : undefined; return p && !p.fallecimiento ? p : null; };
function entregar(ctx: Contexto, id: string) {
  const { mundo } = ctx, h = persona(mundo, id), otro = otroPadre(mundo, h), v = vinculoCon(mundo, id), edad = edadDe(mundo, h), hermanos = hijosDe(mundo, mundo.protagonistaId).filter((x) => x.id !== id && !x.fallecimiento && edadDe(mundo, x) >= 4), { custodia, crianza } = mundo.datos.descendencia;
  h.sangre = h.progenitores;
  h.progenitores = [];
  h.adoptado = true;
  delete custodia[id];
  delete crianza[id];
  if (mundo.datos.celebraciones) delete mundo.datos.celebraciones.padrinos[id];
  datos(mundo).dados[id] = { anio: mundo.anio };
  if (v) { v.distante = true; v.cercania = Math.min(v.cercania, 14); delete v.papel; tocar(v.trato, { confianza: -40, roce: edad >= 5 ? 40 : 10 }); }
  ctx.emitir('persona.efecto', { personaId: id, felicidad: edad >= 3 ? -18 : -4 });
  for (const x of hermanos) { ctx.emitir('vinculo.cambia', { personaId: x.id, cercania: -11, suceso: true }); ctx.emitir('persona.efecto', { personaId: x.id, felicidad: -9 }); }
  if (otro) { ctx.emitir('persona.efecto', { personaId: otro.id, felicidad: -12 }); if (miPareja(mundo)?.id === otro.id) ctx.emitir('vinculo.cambia', { personaId: otro.id, cercania: -6 }); }
  ctx.emitir('reputacion.cambia', { puntos: edad >= 3 ? -6 : -3 });
  apuntarHito(mundo, id, 'Empezó a vivir con otra familia');
  nota(ctx, `Has dado en adopción a {persona}${edad >= 1 ? `, con ${edad} ${edad === 1 ? 'año' : 'años'}` : ''}. Otra familia se ocupará de <él|ella>. ${hermanos.length ? 'En casa, sus hermanos preguntan cuándo vuelve.' : 'Has guardado sus cosas en una caja que no piensas abrir.'}`, -15, [id]);
}

export const hijos: Sistema = {
  id: 'hijos',
  propio: true,
  iniciar: ({ mundo }) => void (mundo.datos.hijos = vacio()),
  // Al seguir con un hijo, los suyos que ya eran mayores no aparecen de golpe en casa.
  continua: ({ mundo }) => void (mundo.datos.hijos = empezar(mundo)),
  olvida({ mundo }, id) { const d = mundo.datos.hijos; if (d) { delete d.fuera[id]; delete d.espera[id]; delete d.dados[id]; } },

  anual(real) {
    const { mundo } = real, yo = protagonista(mundo);
    if (yo.fallecimiento) return;
    const d = datos(mundo);
    for (const h of hijosDe(mundo, yo.id)) {
      const edad = edadDe(mundo, h), v = vinculoCon(mundo, h.id);
      if (h.fallecimiento || edad < 18 || !v) continue;
      const ctx = aparte(real, `casa:${h.id}`), { azar } = ctx;
      if (d.fuera[h.id] !== undefined) {
        // Los primeros años fuera no siempre salen bien.
        const empleo = mundo.datos.ocupaciones.de[h.id]?.empleo;
        if (mundo.anio - d.fuera[h.id]! <= 8 && edad < 40 && !conSuPareja(mundo, h.id) && cerca(mundo, h) && v.cercania >= 35 && empleo?.estado !== 'trabaja' && azar.ocurre(0.1)) plantear(ctx, `vuelve:${h.id}`, h.id, `${h.nombre} no llega a fin de mes desde que está sin trabajo. Te pregunta, mirando al suelo, si puede volver a casa «un tiempo».`, [
          { id: 'si', texto: 'Su habitación sigue ahí' }, { id: 'dinero', texto: 'Ayudarle con dinero', detalle: enMoneda(mundo, ayuda(mundo)), ...(mundo.datos.dinero.efectivo < ayuda(mundo) && { no: 'No puedes pagarlo' }) }, { id: 'no', texto: 'Decirle que tiene que apañarse' },
        ]);
        continue;
      }
      if (conSuPareja(mundo, h.id)) { irse(ctx, h.id, 'pareja'); continue; }
      if (!cerca(mundo, h)) { d.fuera[h.id] = mundo.anio; continue; }
      if (mundo.datos.justicia.condena) continue;
      if ((d.espera[h.id] ?? 0) > mundo.anio) continue;
      if (azar.ocurre(probabilidadIrse(mundo, h.id))) plantear(ctx, `irse:${h.id}`, h.id, `${h.nombre}, con ${edad} años, ha visto un piso y quiere irse a vivir por su cuenta. Lo cuenta deprisa, como si temiera arrepentirse.`, [
        { id: 'ayuda', texto: 'Ayudarle con la fianza', detalle: enMoneda(mundo, ayuda(mundo)), ...(mundo.datos.dinero.efectivo < ayuda(mundo) && { no: 'No puedes pagarlo' }) }, { id: 'solo', texto: 'Darle un abrazo y suerte' }, { id: 'esperar', texto: 'Pedirle que espere un poco' },
      ]);
      else if (edad >= 30 && (edad - 30) % 4 === 0) plantear(ctx, `sigue:${h.id}`, h.id, `${h.nombre} tiene ya ${edad} años y sigue en su habitación de siempre, con el mismo póster.`, [{ id: 'bien', texto: 'Que se quede lo que quiera' }, { id: 'hablar', texto: 'Animarle a dar el paso' }, { id: 'fuera', texto: 'Darle un plazo para irse' }]);
    }
    for (const [id, x] of Object.entries(d.dados)) {
      const h = mundo.personas[id];
      if (x.visto || !h || h.fallecimiento || edadDe(mundo, h) < 18) continue;
      const ctx = aparte(real, `busca:${id}`);
      if (ctx.azar.ocurre(0.09)) { x.visto = true; plantear(ctx, `busca:${id}`, id, segunGenero(`Has recibido una carta escrita a mano. Es de ${h.nombre}, que ya tiene ${edadDe(mundo, h)} años: «Creo que eres mi [padre|madre]. No quiero nada, solo saber por qué».`, yo.sexo), [{ id: 'ver', texto: 'Quedar y contárselo todo' }, { id: 'carta', texto: 'Contestar con otra carta' }, { id: 'no', texto: 'No contestar' }]); }
    }
  },

  escucha: {
    'paso.dado'(ctx, { paso, personaId: id }) {
      const { mundo } = ctx, h = mundo.personas[id];
      if (!h) return;
      if (paso === 'independizar') return plantear(ctx, `sigue:${id}`, id, `Te has sentado con ${h.nombre} a hablar de cuándo se irá a vivir por su cuenta. ¿Qué le dices?`, [{ id: 'bien', texto: 'Que se quede lo que quiera' }, { id: 'hablar', texto: 'Animarle a dar el paso' }, { id: 'fuera', texto: 'Darle un plazo para irse' }]);
      if (paso !== 'daradopcion') return;
      const otro = otroPadre(mundo, h);
      plantear(ctx, `adopcion:${id}`, id, `Vas a dar en adopción a ${h.nombre}. Para la ley dejarás de ser su familia, y después no hay vuelta atrás. ¿Qué haces?`, [
        ...(otro ? [{ id: 'hablar', texto: `Hablarlo antes con ${otro.nombre}`, detalle: 'Hace falta su firma' }, { id: 'callar', texto: 'Empezar los papeles sin decírselo', detalle: 'Se acabará enterando' }] : [{ id: 'seguir', texto: 'Firmar los papeles', detalle: 'No se puede deshacer' }]), { id: 'no', texto: 'No, se queda contigo' },
      ]);
    },

    'decision.respondida'(ctx, { origen, sucesoId, opcionId }) {
      if (origen !== 'hijos') return;
      const { mundo, azar } = ctx, [que, id = ''] = sucesoId.split(':'), h = mundo.personas[id], v = h && vinculoCon(mundo, id), d = datos(mundo);
      if (!h || h.fallecimiento || !v) return;
      const otro = otroPadre(mundo, h), pareja = otro && miPareja(mundo)?.id === otro.id;
      if (que === 'irse') {
        if (opcionId !== 'esperar') return irse(ctx, id, opcionId as 'ayuda' | 'solo');
        if (azar.ocurre(limitar(v.cercania / 130, 0.1, 0.7))) { d.espera[id] = mundo.anio + 3; return nota(ctx, '{persona} ha dicho que vale, que se queda un poco más. Ha vuelto a deshacer las cajas.', 2, [id], false); }
        ctx.emitir('vinculo.cambia', { personaId: id, cercania: -4 });
        return irse(ctx, id, 'solo');
      }
      if (que === 'sigue') {
        if (opcionId === 'bien') { d.espera[id] = mundo.anio + 2; ctx.emitir('vinculo.cambia', { personaId: id, cercania: 3 }); return nota(ctx, 'Le has dicho a {persona} que esta siempre será su casa. Ha contestado que hoy friega.', 1, [id], false); }
        if (opcionId === 'fuera') return irse(ctx, id, 'echado');
        if (azar.ocurre(limitar(probabilidadIrse(mundo, id) * 2 + 0.15, 0.1, 0.85))) return irse(ctx, id, 'solo');
        return nota(ctx, 'Has animado a {persona} a irse a vivir por su cuenta. Dice que sí, que en cuanto encuentre algo. Lo dice mirando el mando de la tele.', 0, [id], false);
      }
      if (que === 'vuelve') {
        if (opcionId === 'si') { delete d.fuera[id]; d.espera[id] = mundo.anio + 2; ctx.emitir('vinculo.cambia', { personaId: id, cercania: 9 }); ctx.emitir('persona.efecto', { personaId: id, felicidad: 6 }); return nota(ctx, '{persona} ha vuelto a casa. Dice que es por poco tiempo, y nadie se lo ha discutido.', 2, [id]); }
        if (opcionId === 'dinero') { ctx.emitir('dinero.mueve', { concepto: 'Ayuda a tus hijos', importe: -ayuda(mundo) }); ctx.emitir('vinculo.cambia', { personaId: id, cercania: 6 }); return nota(ctx, 'Le has dado dinero a {persona} para aguantar unos meses. Ha prometido devolvértelo.', 0, [id], false); }
        ctx.emitir('vinculo.cambia', { personaId: id, cercania: -12 });
        tocar(v.trato, { roce: 15 });
        return nota(ctx, 'Le has dicho a {persona} que tiene que salir adelante por su cuenta. Ha colgado antes que tú.', -4, [id], false);
      }
      if (que === 'busca') {
        if (opcionId === 'no') { d.dados[id] = { ...d.dados[id]!, visto: true }; return nota(ctx, 'No has contestado a la carta de {persona}. La has guardado, eso sí.', -7, [id]); }
        delete v.distante;
        v.cercania = Math.max(v.cercania, opcionId === 'ver' ? 38 : 26);
        tocar(v.trato, { roce: -15, confianza: opcionId === 'ver' ? 25 : 10 });
        ctx.emitir('persona.efecto', { personaId: id, felicidad: opcionId === 'ver' ? 9 : 4 });
        return nota(ctx, opcionId === 'ver' ? 'Has quedado con {persona}. Tiene tu misma forma de coger la taza. Le has contado todo, y ha preguntado si os podéis volver a ver.' : 'Has contestado a {persona} con cuatro folios. Ahora os escribís de vez en cuando.', opcionId === 'ver' ? 10 : 4, [id]);
      }
      if (que === 'adopcion') {
        if (opcionId === 'no') return ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: 1 });
        if (opcionId === 'seguir' || !otro) return entregar(ctx, id);
        const suyo = vinculoCon(mundo, otro.id);
        if (!pareja) {
          // Quien ya no vive contigo prefiere, casi siempre, llevárselo a su casa.
          if (azar.ocurre(0.8)) { mundo.datos.descendencia.custodia[id] = 'otro'; ctx.emitir('vinculo.cambia', { personaId: id, cercania: -14 }); return nota(ctx, `${otro.nombre} se ha negado en redondo a que {persona} crezca en otra familia. A partir de ahora vivirá en su casa.`, -5, [id, otro.id]); }
          return entregar(ctx, id);
        }
        const hermanos = hijosDe(mundo, otro.id).length, animo = mundo.datos.animo[otro.id]?.valor ?? 60;
        const acepta = opcionId === 'hablar' && azar.ocurre(limitar(0.1 + (hermanos >= 3 ? 0.12 : 0) + (animo < 40 ? 0.14 : 0) + (mundo.datos.dinero.efectivo < renta(mundo, 1500) ? 0.14 : 0) + (tieneRasgo(mundo, otro.id, 'egoista') ? 0.2 : 0) - (tieneRasgo(mundo, otro.id, 'responsable') ? 0.08 : 0), 0.04, 0.6));
        if (acepta) { nota(ctx, `Lo has hablado con {persona} durante semanas. Al final ha firmado sin mirarte.`, -3, [otro.id], false); return entregar(ctx, id); }
        const oculto = opcionId === 'callar';
        ctx.emitir('vinculo.cambia', { personaId: otro.id, cercania: oculto ? -26 : -13 });
        ctx.emitir('persona.efecto', { personaId: otro.id, felicidad: oculto ? -18 : -10 });
        if (suyo) tocar(suyo.trato, { roce: oculto ? 45 : 24, confianza: oculto ? -35 : -10 });
        return plantear(ctx, `pelea:${id}`, otro.id, oculto ? `El juzgado ha llamado a ${otro.nombre} para pedirle la firma. Se ha enterado así. Está en la puerta, con ${h.nombre} en brazos o de la mano, gritándote.` : `${otro.nombre} no da crédito: «¿Dar en adopción a ${h.nombre}? ¿A nuestro hijo?». La discusión se oye desde la escalera.`.replace('nuestro hijo', h.sexo === 'mujer' ? 'nuestra hija' : 'nuestro hijo'), [
          { id: 'perdon', texto: 'Pedirle perdón y olvidarlo' }, { id: 'explicar', texto: 'Explicarle que no puedes más', detalle: 'Puede que te entienda' }, { id: 'insistir', texto: 'Mantenerte firme', detalle: 'Se juega vuestra relación' },
        ]);
      }
      if (que === 'pelea' && otro && pareja) {
        const suyo = vinculoCon(mundo, otro.id);
        if (opcionId === 'perdon') { ctx.emitir('vinculo.cambia', { personaId: otro.id, cercania: 5 }); return nota(ctx, `Le has pedido perdón a {persona}. ${h.nombre} se queda en casa, y de esto no se vuelve a hablar. En voz alta, al menos.`, -3, [otro.id, id]); }
        if (opcionId === 'explicar' && azar.ocurre(limitar(0.35 + ((suyo?.cercania ?? 40) - 45) / 110, 0.1, 0.75))) { ctx.emitir('vinculo.cambia', { personaId: otro.id, cercania: 9 }); if (suyo) tocar(suyo.trato, { roce: -14, intimidad: 8 }); ctx.emitir('estres.cambia', { puntos: -10 }); return nota(ctx, `Le has contado a {persona} que no podías más. Os habéis repartido las noches y las tareas de otra manera. ${h.nombre} se queda.`, 5, [otro.id, id]); }
        if (azar.ocurre(opcionId === 'insistir' ? 0.62 : 0.2)) { mundo.datos.descendencia.custodia[id] = 'otro'; ctx.emitir('pareja.rompe', { con: otro.id }); return nota(ctx, `{persona} ha hecho las maletas y se ha llevado a ${h.nombre}. «Contigo no se queda», ha dicho.`, -12, [otro.id, id]); }
        ctx.emitir('vinculo.cambia', { personaId: otro.id, cercania: -8 });
        nota(ctx, `Sin la firma de {persona} no hay adopción. ${h.nombre} se queda, y en casa se habla lo justo.`, -6, [otro.id, id]);
      }
    },
  },
};
