/** Quién vive al lado: llegan al mudarte, tienen su carácter y con ellos puede pasar de todo. */
import { ACCIONES_VECINO, LANCES_VECINOS, TIPOS_VECINO, type AccionVecino, type TipoVecino } from '../datos/vecinos';
import { edadDe, persona, protagonista } from '../motor/consultas';
import type { Contexto, Mundo, Sistema } from '../motor/tipos';
import { enFilas, enPrision } from './ausencia';
import { hacer, motivoNoHacer, type Requisitos } from './energia';
import { elegirLance, plantearLance, resolverLance } from './lances';
import { redondo, renta } from './lugar';
import { limitar } from './salud';
import { conSuerte } from './suerte';
import { conPapel, dejarDeCoincidir, llegar, vinculoCon } from './vinculos';

declare module '../motor/tipos' {
  interface DatosSistemas {
    vecinos: {
      /** La casa de la que son vecinos: si cambia, cambian ellos. */
      casa: string | null;
      de: Record<string, { tipo: TipoVecino; presentado: boolean; /** Este año da guerra. */ molesta: boolean }>;
      vistas: Record<string, number>;
    };
  }
  interface Eventos { 'vecinos.hacer': { personaId: string; que: AccionVecino } }
}

export const EDAD_VECINOS = 5;
export const vecinosInicial = (): Mundo['datos']['vecinos'] => ({ casa: null, de: {}, vistas: {} });
const datos = (mundo: Mundo) => mundo.datos.vecinos;
const casaDe = (mundo: Mundo) => { const { vivienda } = mundo.datos.dinero, hogar = vivienda === 'propia' ? mundo.datos.viviendas.tuyas.find((v) => v.uso === 'hogar')?.id ?? '' : ''; return `${protagonista(mundo).ciudadId}:${vivienda}:${hogar}`; };
/** Los de ahora, del más al menos cercano. */
export const tusVecinos = (mundo: Mundo): string[] => conPapel(mundo, 'vecino').filter((id) => datos(mundo).de[id]).sort((a, b) => vinculoCon(mundo, b)!.cercania - vinculoCon(mundo, a)!.cercania);

const COSTE = (mundo: Mundo) => redondo(renta(mundo, ACCIONES_VECINO.invitar.coste!));
const REQ = (mundo: Mundo, id: string, que: AccionVecino): Requisitos => ({ clave: `vecino:${que}:${id}`, energia: ACCIONES_VECINO[que].energia, porAnio: 1, ...(que === 'invitar' && { coste: COSTE(mundo), edad: [12, 130] as [number, number] }) });
export function accionesVecino(mundo: Mundo, id: string): { que: AccionVecino; nombre: string; coste: number; motivo: string | null }[] {
  const v = datos(mundo).de[id], enemigo = !!vinculoCon(mundo, id)?.enemistad;
  if (!v) return [];
  const caben: AccionVecino[] = !v.presentado ? ['presentarte', ...(v.molesta ? ['quejarte' as const] : [])] : enemigo ? ['favor', ...(v.molesta ? ['quejarte' as const] : [])] : ['favor', 'pedir', 'invitar', ...(v.molesta ? ['quejarte' as const] : [])];
  return caben.map((que) => ({ que, nombre: ACCIONES_VECINO[que].nombre, coste: que === 'invitar' ? COSTE(mundo) : 0, motivo: motivoNoHacer(mundo, REQ(mundo, id, que)) }));
}

function traer(ctx: Contexto) {
  const { mundo, azar } = ctx, d = datos(mundo), usados = Object.values(d.de).map((x) => x.tipo), edad = edadDe(mundo, protagonista(mundo));
  // Siendo menor, a veces la que se muda al lado es una familia con alguien de tu edad.
  const suya = edad < 18 && azar.ocurre(0.4) ? limitar(edad + azar.entero(-2, 2), 4, 17) : azar.entero(22, 82);
  const p = llegar(ctx, { papel: 'vecino', edad: suya }, 'el mismo edificio');
  const v = vinculoCon(mundo, p.id)!;
  if (v.maxima < 30) v.cercania = v.maxima = azar.entero(8, 20);
  d.de[p.id] = { tipo: azar.elegir((Object.keys(TIPOS_VECINO) as TipoVecino[]).filter((t) => !usados.includes(t))), presentado: false, molesta: false };
  return p.id;
}
function irse(ctx: Contexto) {
  const { mundo } = ctx;
  datos(mundo).de = {};
  for (const id of conPapel(mundo, 'vecino')) dejarDeCoincidir(ctx, id);
}

export const vecinos: Sistema = {
  id: 'vecinos',
  propio: true,
  iniciar: ({ mundo }) => void (mundo.datos.vecinos = vecinosInicial()),
  olvida({ mundo }, id) { delete datos(mundo).de[id]; },
  continua: ({ mundo }) => void (mundo.datos.vecinos = vecinosInicial()),

  anual(ctx) {
    const { mundo, azar } = ctx, d = datos(mundo), yo = protagonista(mundo);
    if (yo.fallecimiento || edadDe(mundo, yo) < EDAD_VECINOS || enPrision(mundo) || enFilas(mundo)) return;
    const casa = casaDe(mundo);
    if (d.casa !== casa) {
      const primera = d.casa === null && !Object.keys(d.de).length;
      irse(ctx);
      d.casa = casa;
      const n = azar.entero(2, 3), ids = Array.from({ length: n }, () => traer(ctx));
      ctx.emitir('diario.anotar', { texto: `${primera ? 'Ya te has fijado en quién vive al lado' : 'Casa nueva, vecinos nuevos'}: ${ids.map((id) => persona(mundo, id).nombre).join(', ').replace(/, ([^,]*)$/, ' y $1')}.`, menor: true, tipo: 'amistad' });
      return;
    }
    for (const id of Object.keys(d.de)) {
      const v = vinculoCon(mundo, id);
      if (v?.papel !== 'vecino' || persona(mundo, id).fallecimiento) { delete d.de[id]; continue; }
      if (azar.ocurre(0.06)) {
        if (d.de[id]!.presentado) ctx.emitir('diario.anotar', { texto: '{persona}, de tu edificio, se ha mudado. Ha dejado una planta en el rellano con tu nombre.', personas: [id], menor: true, tipo: 'amistad' });
        delete d.de[id]; dejarDeCoincidir(ctx, id); continue;
      }
      const x = d.de[id]!;
      x.molesta = azar.ocurre(TIPOS_VECINO[x.tipo].molesta * (v.enemistad ? 1.6 : v.cercania >= 45 ? 0.4 : 1));
      if (x.molesta) ctx.emitir('persona.efecto', { personaId: yo.id, felicidad: -1.5 });
    }
    if (Object.keys(d.de).length < 2) traer(ctx);
    if (edadDe(mundo, yo) < 16 || !azar.ocurre(0.13)) return;
    const mayores = tusVecinos(mundo).filter((id) => edadDe(mundo, persona(mundo, id)) >= 18), l = elegirLance(ctx, LANCES_VECINOS, d.vistas, (x) => !x.con || mayores.length > 0);
    if (l) plantearLance(ctx, 'vecinos', l, l.con ? azar.elegir(mayores) : undefined);
  },

  escucha: {
    // Los de antes quedan atrás; a los nuevos se les conoce con el año.
    'residencia.cambia'(ctx) { irse(ctx); datos(ctx.mundo).casa = 'mudanza'; },

    'vecinos.hacer'(ctx, { personaId, que }) {
      const { mundo, azar } = ctx, x = datos(mundo).de[personaId], a = accionesVecino(mundo, personaId).find((y) => y.que === que), v = vinculoCon(mundo, personaId);
      if (!x || !a || !v || a.motivo) throw new Error(a?.motivo ?? 'Eso ahora no se puede');
      hacer(ctx, REQ(mundo, personaId, que));
      const cambia = (cercania: number) => ctx.emitir('vinculo.cambia', { personaId, cercania, suceso: true }), tipo = TIPOS_VECINO[x.tipo], yo = mundo.protagonistaId;
      const nota = (texto: string) => ctx.emitir('diario.anotar', { texto, personas: [personaId], tipo: 'amistad' }), animo = (n: number) => ctx.emitir('persona.efecto', { personaId: yo, felicidad: n });
      if (que === 'presentarte') { x.presentado = true; cambia(10); animo(1); return nota(azar.elegir(['Te has presentado a {persona}. Habéis hablado del ascensor, como manda la tradición.', 'Has llamado a la puerta de {persona} para presentarte. Ha tardado tres cerrojos en abrir.', '{persona} ya sabía tu nombre: lo había leído en el buzón.'])); }
      if (que === 'favor') { cambia(v.enemistad ? 14 : 9); animo(2); if (v.enemistad && v.cercania >= 25) delete v.enemistad; return nota(azar.elegir(['Le has subido la compra a {persona}. Tres pisos y una sandía.', 'Has ayudado a {persona} a montar un mueble. Han sobrado cuatro tornillos.', 'Has recogido el correo de {persona} toda la semana. Le escriben mucho los bancos.'])); }
      if (que === 'invitar') { ctx.emitir('dinero.mueve', { concepto: 'Invitar a casa', importe: -COSTE(mundo) }); const bien = azar.ocurre(conSuerte(mundo, 0.75)); cambia(bien ? 14 : 3); animo(bien ? 5 : 0); return nota(bien ? azar.elegir(['Has invitado a {persona} a cenar. Se ha ido a la una y vive a cuatro metros.', '{persona} ha venido a merendar y ha acabado contándote por qué dejó de tocar el piano.']) : 'Has invitado a {persona} y ha venido, pero ha pasado la tarde mirando tus paredes.'); }
      if (que === 'pedir') {
        const si = azar.ocurre(conSuerte(mundo, limitar(tipo.favor + (v.cercania - 30) / 150, 0.1, 0.97)));
        cambia(si ? 4 : -3); animo(si ? 3 : -1);
        return nota(si ? azar.elegir(['{persona} te ha arreglado la persiana en diez minutos. Llevaba así dos años.', '{persona} te ha dejado una escalera, un taladro y una opinión.']) : 'Le has pedido un favor a {persona}. Justo hoy no podía. Ni mañana.');
      }
      const cede = azar.ocurre(conSuerte(mundo, limitar(0.4 + v.cercania / 130 + (tipo.favor - 0.6) / 2, 0.12, 0.92)));
      if (cede) { x.molesta = false; cambia(-1); animo(3); return nota('Te has quejado a {persona} y lo ha entendido. Esta noche se oye el frigorífico.'); }
      const mal = azar.ocurre(0.3) && !v.enemistad;
      cambia(-12); animo(-2);
      if (mal) v.enemistad = true;
      nota(mal ? 'Te has quejado a {persona} y ha acabado en gritos por el patio. Ya no os habláis.' : 'Te has quejado a {persona}. Ahora hace lo mismo, pero con más ganas.');
      if (mal || azar.ocurre(0.2)) ctx.emitir('demanda.motivo', { tipo: 'ruido', personaId, contra: persona(mundo, personaId).nombre, peso: 1 });
    },

    'decision.respondida'(ctx, { origen, sucesoId, opcionId }) {
      if (origen !== 'vecinos') return;
      const r = resolverLance(ctx, LANCES_VECINOS, sucesoId, opcionId), x = r?.personaId && datos(ctx.mundo).de[r.personaId];
      if (x) x.presentado = true;
      if (r?.personaId && r.efectos.demanda) ctx.emitir('demanda.motivo', { tipo: 'vecino', personaId: r.personaId, contra: persona(ctx.mundo, r.personaId).nombre, peso: r.efectos.demanda });
    },
  },
};
