import { MOTIVOS_FAVORITO } from '../datos/testamentos';
import { CEREMONIAS, DISPUTA, MOTIVOS_DISPUTA, PALABRAS, SIN_CENIZAS, SITIOS_CENIZAS, VISITAS, type Ceremonia, type Palabras, type Visita } from '../datos/despedidas';
import { ciudadPorId } from '../datos/paises';
import { edadDe, persona, protagonista } from '../motor/consultas';
import type { Contexto, Mundo, Sistema } from '../motor/tipos';
import { enPrision } from './ausencia';
import { caracterDe } from './caracter';
import { hacer, motivoNoHacer, type Requisitos } from './energia';
import { aqui, renta } from './lugar';
import { gemeloDe, hermanosDe, hijosDe, parentesco, comoLlamas } from './parentesco';
import { limitar } from './salud';
import { conSuerte } from './suerte';
import { enMoneda } from './textos';
import { tocar } from './trato';
import { AMIGO, esMiPareja, etiqueta, vinculoCon } from './vinculos';

/** Dónde descansa alguien. `sitio` solo si se esparcieron sus cenizas. */
export interface Tumba { como: Ceremonia; anio: number; ciudadId: string; sitio?: string }

declare module '../motor/tipos' {
  interface DatosSistemas {
    despedidas: {
      tumbas: Record<string, Tumba>;
      /** Quien reclama más parte de una herencia, y lo que te tocó a ti. */
      disputa: { de: string; contra: string; importe: number; /** Quien reclama eres tú. */ tuya?: true } | null;
    };
  }
  interface Eventos {
    'tumba.visitar': { personaId: string; que: Visita };
    /** Una herencia ya repartida. `importe` es lo que te toca. */
    'herencia.repartida': { de: string; entre: string[]; importe: number; /** A quién mejoraba el testamento, si lo había. */ favorito: string | null };
    /** Alguien reclama su parte: `tuya` si quien ha salido perdiendo eres tú. */
    'herencia.disputada': { de: string; contra: string; importe: number; tuya: boolean; /** Lo reclaman porque el testamento te mejoraba. */ mejorado?: boolean };
  }
}

const CERCANOS = /^(madre|padre|hij[oa]|herman[oa]|medio hermano|media hermana)$/;
const EDAD_ENTENDER = 6;

/** Si te toca a ti organizarlo: lo hace quien era su pareja, sus hijos, sus padres o, si no hay nadie más, sus hermanos. */
export function teTocaOrganizar(mundo: Mundo, id: string): boolean {
  const yo = protagonista(mundo), vivo = (x: string) => !!mundo.personas[x] && !persona(mundo, x).fallecimiento, que = parentesco(mundo, yo.id, id);
  if (edadDe(mundo, yo) < 18 || enPrision(mundo)) return false;
  const viudo = mundo.datos.parejas.findLast((x) => x.fin === 'muerte' && x.hasta === mundo.anio && (x.a === id || x.b === id)), quien = viudo && (viudo.a === id ? viudo.b : viudo.a);
  if (quien === yo.id || /^hij[oa]$/.test(que ?? '')) return true;
  if (/^(madre|padre)$/.test(que ?? '')) return !(quien && vivo(quien));
  return /herman/.test(que ?? '') && !(quien && vivo(quien)) && !hijosDe(mundo, id).some((h) => vivo(h.id) && edadDe(mundo, h) >= 18) && !persona(mundo, id).progenitores.some(vivo);
}

const VISITA = (id: string): Requisitos => ({ clave: `tumba:${id}`, edad: [5, 130] });
export const tumbaDe = (mundo: Mundo, id: string): Tumba | null => {
  const p = mundo.personas[id];
  return p?.fallecimiento ? mundo.datos.despedidas.tumbas[id] ?? { como: 'sencilla', anio: p.fallecimiento.anio, ciudadId: p.ciudadId } : null;
};
export const dondeDescansa = (mundo: Mundo, id: string): string => {
  const t = tumbaDe(mundo, id)!;
  return t.sitio ? `Sus cenizas están ${t.sitio}, cerca de ${ciudadPorId(t.ciudadId).nombre}` : `Descansa en el cementerio de ${ciudadPorId(t.ciudadId).nombre}`;
};
export function motivoNoVisitar(mundo: Mundo, id: string): string | null {
  const t = tumbaDe(mundo, id);
  return !t ? 'No es posible' : t.ciudadId !== protagonista(mundo).ciudadId ? `Está en ${ciudadPorId(t.ciudadId).nombre}, demasiado lejos para ir hoy` : motivoNoHacer(mundo, VISITA(id));
}

/** Quienes estaban allí: tu gente que también era la suya. */
function presentes(mundo: Mundo, id: string): string[] {
  const suyos = new Set([...persona(mundo, id).progenitores, ...hijosDe(mundo, id).map((h) => h.id), ...hermanosDe(mundo, id).map((h) => h.id)]);
  return Object.keys(mundo.datos.vinculos.con).filter((x) => x !== id && !persona(mundo, x).fallecimiento && (suyos.has(x) || esMiPareja(mundo, x)));
}

function pedirPalabras(ctx: Contexto, id: string) {
  const { mundo } = ctx;
  ctx.emitir('decision.plantear', {
    origen: 'despedidas', sucesoId: `palabras:${id}`, personaId: id, espera: true, texto: `Antes de terminar, preguntan si alguien quiere decir unas palabras sobre ${comoLlamas(mundo, id)}. Te miran a ti.`,
    opciones: (Object.keys(PALABRAS) as Palabras[]).map((k) => ({ id: k, texto: PALABRAS[k].nombre })),
  });
}

function hablar(ctx: Contexto, id: string, que: Palabras) {
  const { mundo, azar } = ctx, f = PALABRAS[que], yo = mundo.protagonistaId;
  const bien = !f.atributo || azar.ocurre(conSuerte(mundo, limitar(0.62 + (caracterDe(mundo, yo).atributos[f.atributo] - f.dificultad) / 90, 0.2, 0.95)));
  ctx.emitir('persona.efecto', { personaId: yo, felicidad: que === 'callar' ? 0 : bien ? (que === 'breve' ? 2 : 5) : -1 });
  // Decirlo delante de todos une a los que quedan, salga como salga.
  if (que !== 'callar') for (const x of presentes(mundo, id)) { ctx.emitir('vinculo.cambia', { personaId: x, cercania: bien ? (que === 'breve' ? 1.5 : 4) : 2, suceso: true }); ctx.emitir('persona.efecto', { personaId: x, felicidad: bien ? 2 : 0 }); }
  ctx.emitir('diario.anotar', { texto: azar.elegir(bien ? f.bien : f.mal), tipo: 'familia', personas: [id], menor: que === 'callar' });
}

function disputar(ctx: Contexto, que: string) {
  const { mundo, azar } = ctx, d = mundo.datos.despedidas, x = d.disputa, yo = mundo.protagonistaId;
  d.disputa = null;
  const contra = x && mundo.personas[x.contra], v = x && vinculoCon(mundo, x.contra);
  if (!x || !contra || contra.fallecimiento || !v) return;
  const suyo = mundo.datos.riqueza[contra.id], pasar = (n: number) => { ctx.emitir('dinero.mueve', { concepto: 'Reparto de la herencia', importe: n }); if (suyo) suyo.ahorros = Math.max(0, Math.round(suyo.ahorros - n)); };
  const nota = (texto: string, felicidad: number) => { ctx.emitir('diario.anotar', { texto, importante: true, tipo: 'familia', personas: [contra.id] }); ctx.emitir('persona.efecto', { personaId: yo, felicidad }); };
  if (que === 'aceptar') {
    ctx.emitir('vinculo.cambia', { personaId: contra.id, cercania: 3, suceso: true }); tocar(v.trato, { confianza: 5 });
    return nota('Has firmado sin discutir. {persona} te ha dado las gracias en el portal, sin mirarte del todo.', -3);
  }
  if (que === 'ceder') {
    const n = Math.min(Math.round(x.importe * DISPUTA.ceder), Math.max(0, mundo.datos.dinero.efectivo));
    pasar(-n); ctx.emitir('vinculo.cambia', { personaId: contra.id, cercania: 6, suceso: true }); tocar(v.trato, { roce: -15 });
    return nota(`Le has dado a {persona} ${enMoneda(mundo, n)} de tu parte. Ese domingo habéis comido todos en la misma mesa.`, 1);
  }
  if (que === 'hablar') {
    const { atributos } = caracterDe(mundo, yo);
    if (azar.ocurre(conSuerte(mundo, limitar(0.42 + (atributos.carisma - 50) / 130 + (v.trato.confianza - 50) / 200 - v.trato.roce / 250, 0.12, 0.88)))) {
      ctx.emitir('vinculo.cambia', { personaId: contra.id, cercania: 4, suceso: true }); tocar(v.trato, { confianza: 8, roce: -12 });
      if (x.tuya) { pasar(Math.round(Math.min(x.importe * DISPUTA.ceder, suyo?.ahorros ?? 0))); return nota('Habéis hablado con calma y {persona} te ha dado una parte de lo suyo. Decía que tampoco le parecía justo.', 4); }
      return nota('Habéis hablado hasta las dos de la madrugada. No era por el dinero, y {persona} lo ha acabado diciendo.', 4);
    }
    ctx.emitir('vinculo.cambia', { personaId: contra.id, cercania: -14, suceso: true }); tocar(v.trato, { roce: 25 });
    return nota('Has intentado hablarlo con {persona} y habéis terminado sacando cosas de hace veinte años. Cada cual se queda con lo suyo, y con lo dicho.', -7);
  }
  const cuesta = aqui(mundo, DISPUTA.abogados), gana = azar.ocurre(conSuerte(mundo, 0.5));
  ctx.emitir('dinero.mueve', { concepto: 'Abogados', importe: -cuesta });
  pasar(gana ? Math.round(Math.min(x.importe * DISPUTA.gana, suyo?.ahorros ?? 0)) : -Math.round(Math.min(x.importe * DISPUTA.pierde, Math.max(0, mundo.datos.dinero.efectivo))));
  ctx.emitir('vinculo.cambia', { personaId: contra.id, cercania: -32, suceso: true }); tocar(v.trato, { roce: 45, confianza: -20 });
  nota(gana ? 'El juez te ha dado la razón. {persona} ha salido por la otra puerta y no ha vuelto a escribir en el grupo de la familia.' : 'El juez le ha dado la razón a {persona}. Entre abogados y papeles, habéis perdido los dos.', gana ? -4 : -11);
}

export const despedidas: Sistema = {
  id: 'despedidas',
  propio: true,

  iniciar: ({ mundo }) => void (mundo.datos.despedidas = { tumbas: {}, disputa: null }),
  olvida({ mundo }, id) { const d = mundo.datos.despedidas; delete d.tumbas[id]; if (d.disputa?.contra === id) d.disputa = null; },

  escucha: {
    'persona.fallece'(ctx, { personaId: id }) {
      const { mundo } = ctx, yo = protagonista(mundo), v = vinculoCon(mundo, id);
      if (id === yo.id || yo.fallecimiento || !v || edadDe(mundo, yo) < EDAD_ENTENDER) return;
      const p = persona(mundo, id), que = parentesco(mundo, yo.id, id), eraPareja = mundo.datos.parejas.some((x) => x.fin === 'muerte' && x.hasta === mundo.anio && [x.a, x.b].includes(id) && [x.a, x.b].includes(yo.id));
      mundo.datos.despedidas.tumbas[id] = { como: 'sencilla', anio: mundo.anio, ciudadId: p.ciudadId };
      const quien = /^(padre|madre)$/.test(que ?? '') ? `tu ${que}` : `${p.nombre}, tu ${etiqueta(mundo, id)}`;
      if (teTocaOrganizar(mundo, id)) {
        const tuyo = mundo.datos.dinero.efectivo;
        return ctx.emitir('decision.plantear', {
          origen: 'despedidas', sucesoId: `organizar:${id}`, personaId: id, espera: true, texto: `Te toca organizar la despedida de ${quien}. ¿Cómo la quieres?`,
          opciones: (Object.keys(CEREMONIAS) as Ceremonia[]).filter((k) => k !== 'cenizas' || !SIN_CENIZAS.has(yo.paisId)).map((k) => {
            const coste = aqui(mundo, CEREMONIAS[k].coste), falta = k !== 'intima' && tuyo < coste;
            return { id: k, texto: CEREMONIAS[k].nombre, detalle: `${CEREMONIAS[k].detalle}. ${k === 'intima' && tuyo < coste ? 'Lo pagáis entre todos' : enMoneda(mundo, coste)}`, ...(falta && { no: 'No te llega el dinero' }) };
          }),
        });
      }
      // A quien apenas tratabas no hace falta que te lo pregunten.
      if (!eraPareja && !(CERCANOS.test(que ?? '') ? v.cercania >= 20 : v.cercania >= (que ? 50 : AMIGO))) return;
      ctx.emitir('decision.plantear', {
        origen: 'despedidas', sucesoId: `entierro:${id}`, personaId: id, espera: true, texto: `Hoy despiden a ${quien}.`,
        opciones: enPrision(mundo) ? [{ id: 'carta', texto: 'Escribir una carta para que la lean' }, { id: 'no', texto: 'Quedarte a solas con ello' }]
          : [...(p.ciudadId === yo.ciudadId || edadDe(mundo, yo) >= 18 ? [{ id: 'ir', texto: 'Ir' }, ...(edadDe(mundo, yo) >= 10 && p.fallecimiento!.edad >= 12 ? [{ id: 'hablar', texto: 'Ir y decir unas palabras' }] : [])] : []), { id: 'carta', texto: 'Mandar unas flores y una nota' }, { id: 'no', texto: 'No ir' }],
      });
    },

    'decision.respondida'(ctx, { origen, sucesoId, opcionId }) {
      if (origen !== 'despedidas') return;
      const { mundo, azar } = ctx, [que, id] = sucesoId.split(':') as [string, string], yo = mundo.protagonistaId;
      if (que === 'disputa') return disputar(ctx, opcionId);
      if (!mundo.personas[id]) return;
      if (que === 'palabras') return hablar(ctx, id, opcionId as Palabras);
      if (que === 'organizar') {
        const como = opcionId as Ceremonia, f = CEREMONIAS[como], coste = aqui(mundo, f.coste), paga = Math.min(coste, Math.max(0, mundo.datos.dinero.efectivo)), nino = persona(mundo, id).fallecimiento!.edad < 12, sitio = como === 'cenizas' ? azar.elegir(SITIOS_CENIZAS) : null;
        if (paga) ctx.emitir('dinero.mueve', { concepto: 'Funeral', importe: -paga });
        mundo.datos.despedidas.tumbas[id] = { como, anio: mundo.anio, ciudadId: protagonista(mundo).ciudadId, ...(sitio && { sitio: sitio[1] }) };
        ctx.emitir('persona.efecto', { personaId: yo, felicidad: f.animo });
        for (const x of presentes(mundo, id)) ctx.emitir('vinculo.cambia', { personaId: x, cercania: f.animo, suceso: true });
        ctx.emitir('diario.anotar', { texto: nino ? CEREMONIAS.intima.textos[0]! : azar.elegir(f.textos).replace('{sitio}', sitio?.[0] ?? ''), importante: true, tipo: 'familia', personas: [id] });
        return nino ? undefined : pedirPalabras(ctx, id);
      }
      const familia = parentesco(mundo, yo, id) !== null, tipo = familia ? 'familia' as const : 'amistad' as const, nota = (texto: string, felicidad: number) => { ctx.emitir('diario.anotar', { texto, tipo, personas: [id], menor: true }); ctx.emitir('persona.efecto', { personaId: yo, felicidad }); };
      if (opcionId === 'no') return nota(azar.elegir(['No has ido a la despedida de {persona}. Has dicho que tenías trabajo, y luego te has pasado la tarde mirando por la ventana.', 'Has preferido recordar a {persona} como era y no has ido.']), -2);
      if (opcionId === 'carta') return nota('Has mandado una nota para {persona}. Te han escrito después: la han leído en voz alta.', 1);
      for (const x of presentes(mundo, id)) ctx.emitir('vinculo.cambia', { personaId: x, cercania: 2, suceso: true });
      if (opcionId === 'hablar') return pedirPalabras(ctx, id);
      nota(azar.elegir(['Has ido a despedir a {persona}. Has visto a gente a la que no veías desde hacía años y habéis prometido, otra vez, no esperar al próximo entierro.', 'Has estado en la despedida de {persona}. Te has llevado un recordatorio con su foto y lo has metido en la cartera.']), 2);
    },

    'tumba.visitar'(ctx, { personaId: id, que }) {
      const { mundo, azar } = ctx, motivo = motivoNoVisitar(mundo, id);
      if (motivo || !VISITAS[que]) throw new Error(motivo ?? 'No es posible');
      hacer(ctx, VISITA(id));
      const v = vinculoCon(mundo, id), animo = mundo.datos.animo[mundo.protagonistaId]!.valor;
      // Reconforta más a quien peor lo está pasando.
      ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: Math.round((1 + (v?.maxima ?? 40) / 40 + Math.max(0, 55 - animo) / 15) * 10) / 10 });
      ctx.emitir('diario.anotar', { texto: gemeloDe(mundo, mundo.protagonistaId)?.id === id && que === 'recuerdo' ? 'Has ido a ver a {persona}. En la foto de la lápida, por un segundo, te has visto a ti.' : azar.elegir(VISITAS[que].textos), tipo: 'familia', personas: [id], menor: true });
    },

    'herencia.repartida'(ctx, { de, entre, importe, favorito }) {
      const { mundo, azar } = ctx, yo = protagonista(mundo);
      if (yo.fallecimiento || edadDe(mundo, yo) < 18 || importe < renta(mundo, DISPUTA.minimo)) return;
      const rivales = entre.filter((x) => x !== yo.id && /herman|sobrin|prim/.test(parentesco(mundo, yo.id, x) ?? '') && edadDe(mundo, persona(mundo, x)) >= 18 && vinculoCon(mundo, x));
      if (favorito && favorito !== yo.id) return rivales.includes(favorito) ? ctx.emitir('herencia.disputada', { de, contra: favorito, importe, tuya: true }) : undefined;
      const rival = rivales.find((x) => { const { trato } = vinculoCon(mundo, x)!; return azar.ocurre(limitar(DISPUTA.base + (favorito ? DISPUTA.favorito : 0) + trato.roce * DISPUTA.roce - (trato.confianza - 50) * DISPUTA.confianza, 0.02, 0.8)); });
      if (rival) ctx.emitir('herencia.disputada', { de, contra: rival, importe, tuya: false, mejorado: !!favorito });
    },

    'herencia.disputada'(ctx, { de, contra, importe, tuya, mejorado }) {
      const { mundo, azar } = ctx, d = mundo.datos.despedidas;
      if (d.disputa) return;
      d.disputa = { de, contra, importe, ...(tuya && { tuya }) };
      const p = persona(mundo, contra), cuesta = aqui(mundo, DISPUTA.abogados), difunto = persona(mundo, de).nombre;
      ctx.emitir('decision.plantear', {
        origen: 'despedidas', sucesoId: `disputa:${contra}`, personaId: contra, espera: true,
        texto: tuya ? `${difunto} dejó testamento, y le toca bastante más a ${p.nombre}, tu ${etiqueta(mundo, contra)}, que a ti. ¿Qué haces?` : `${p.nombre}, tu ${etiqueta(mundo, contra)}, no está de acuerdo con el reparto de lo que dejó ${difunto}. ${azar.elegir(mejorado ? MOTIVOS_FAVORITO : MOTIVOS_DISPUTA)}`,
        opciones: [tuya ? { id: 'aceptar', texto: 'Aceptarlo: era su dinero' } : { id: 'ceder', texto: 'Darle una parte de lo tuyo', detalle: enMoneda(mundo, importe * DISPUTA.ceder) }, { id: 'hablar', texto: 'Sentaros a hablarlo' }, { id: 'abogados', texto: 'Ir a juicio', detalle: `Los abogados cuestan ${enMoneda(mundo, cuesta)}`, ...(mundo.datos.dinero.efectivo < cuesta && { no: 'No te llega el dinero' }) }],
      });
    },
  },
};
