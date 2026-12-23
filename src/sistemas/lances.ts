/** Escenas con decisión que comparten prisión, banda y vecinos: se plantean igual y cada sistema aplica lo suyo. */
import type { Efectos, Lance } from '../datos/lances';
import { persona } from '../motor/consultas';
import type { Contexto } from '../motor/tipos';
import { caracterDe } from './caracter';
import { redondo, renta } from './lugar';
import { limitar } from './salud';
import { conSuerte } from './suerte';
import { enMoneda } from './textos';
import { vinculoCon } from './vinculos';

const sucesoDe = (l: Lance, personaId?: string) => `lance:${l.id}${personaId ? `:${personaId}` : ''}`;

export function plantearLance(ctx: Contexto, origen: string, l: Lance, personaId?: string) {
  const { mundo } = ctx;
  ctx.emitir('decision.plantear', {
    origen, sucesoId: sucesoDe(l, personaId), espera: true, ...(personaId && { personaId }),
    texto: l.texto.replaceAll('{persona}', personaId ? persona(mundo, personaId).nombre : ''),
    opciones: l.opciones.map((o, i) => {
      const coste = o.coste ? redondo(renta(mundo, o.coste)) : 0;
      return { id: String(i), texto: o.texto, ...(coste && { detalle: `Cuesta ${enMoneda(mundo, coste)}`, ...(mundo.datos.dinero.efectivo < coste && { no: 'No puedes pagarlo' }) }) };
    }),
  });
}

/** Cuenta cómo acaba, aplica lo que vale para todos y devuelve los efectos para que el sistema aplique los suyos. */
export function resolverLance(ctx: Contexto, lances: Lance[], sucesoId: string, opcionId: string): { efectos: Efectos; personaId?: string } | null {
  if (!sucesoId.startsWith('lance:')) return null;
  const { mundo, azar } = ctx, [, id, con] = sucesoId.split(':'), l = lances.find((x) => x.id === id), o = l?.opciones[Number(opcionId)], yo = mundo.protagonistaId;
  if (!l || !o) return null;
  const personaId = con && mundo.personas[con] && vinculoCon(mundo, con) ? con : undefined;
  if (con && !personaId) return null;
  const sale = !o.mal || azar.ocurre(conSuerte(mundo, o.prueba ? limitar(0.55 + (caracterDe(mundo, yo).atributos[o.prueba[0]] - o.prueba[1]) / 90, 0.08, 0.94) : 0.5)), [texto, efectos] = sale ? o.bien : o.mal!;
  if (o.coste) ctx.emitir('dinero.mueve', { concepto: 'Imprevistos', importe: -redondo(renta(mundo, o.coste)) });
  ctx.emitir('diario.anotar', { texto, ...(personaId && { personas: [personaId] }) });
  if (efectos.felicidad || efectos.salud) ctx.emitir('persona.efecto', { personaId: yo, felicidad: efectos.felicidad ?? 0, salud: efectos.salud ?? 0 });
  if (efectos.dinero) ctx.emitir('dinero.mueve', { concepto: 'Imprevistos', importe: redondo(renta(mundo, efectos.dinero)) });
  if (efectos.reputacion) ctx.emitir('reputacion.cambia', { puntos: efectos.reputacion });
  if (personaId && efectos.persona) ctx.emitir('vinculo.cambia', { personaId, cercania: efectos.persona, suceso: true });
  if (personaId && efectos.enemista) { const v = vinculoCon(mundo, personaId)!; v.enemistad = true; v.cercania = Math.min(v.cercania, 15); }
  return { efectos, ...(personaId && { personaId }) };
}

/** Una escena que no haya salido hace poco. `vistas` guarda el año en que salió cada una. */
export function elegirLance(ctx: Contexto, lances: Lance[], vistas: Record<string, number>, cabe: (l: Lance) => boolean): Lance | null {
  const { mundo, azar } = ctx, posibles = lances.filter((l) => cabe(l) && (vistas[l.id] ?? -99) < mundo.anio - 6);
  if (!posibles.length) return null;
  const l = azar.elegir(posibles);
  vistas[l.id] = mundo.anio;
  return l;
}
