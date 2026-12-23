import { DESCANSOS, RINDE_DESCANSO, SIN_COBRAR, type Descanso, type FichaDescanso } from '../datos/descanso';
import { edadDe, persona, protagonista } from '../motor/consultas';
import type { Mundo, Sistema } from '../motor/tipos';
import { hacer, motivoNoHacer, type Requisitos } from './energia';
import { aqui } from './lugar';
import { lejosDeTi } from './residencia';
import { esAutoridad } from './vinculos';

declare module '../motor/tipos' {
  interface Eventos {
    'energia.descansar': { id: Descanso };
  }
}

const fichaDe = (id: Descanso): FichaDescanso => {
  const f = DESCANSOS.find((x) => x.id === id);
  if (!f) throw new Error(`No existe el descanso ${id}`);
  return f;
};
/** «descansar» se puede hacer en cualquier sitio; «descanso», solo si puedes salir. */
const claveDe = (f: FichaDescanso) => (f.id === 'dias' ? 'descansar' : `${f.dentro ? 'descansar' : 'descanso'}:${f.id}`);
const deDescanso = /^descans(ar|o)(:|$)/;
const costeDe = (mundo: Mundo, f: FichaDescanso) => (f.id === 'libres' ? Math.round(((mundo.datos.trabajo.empleo?.sueldo ?? 0) * SIN_COBRAR) / 5) * 5 : f.coste ? aqui(mundo, f.coste) : 0);
const requisitos = (mundo: Mundo, f: FichaDescanso): Requisitos => ({ clave: claveDe(f), porAnio: f.porAnio ?? 1, edad: [f.edad, 130], ...(f.coste && { coste: costeDe(mundo, f) }) });

/** Con quien mejor te llevas de los que tienes cerca. */
const querido = (mundo: Mundo): string | undefined => Object.entries(mundo.datos.vinculos.con)
  .filter(([id, v]) => v.cercania >= 50 && !v.enemistad && !esAutoridad(v) && !persona(mundo, id).fallecimiento && !lejosDeTi(mundo, id))
  .sort((a, b) => b[1].cercania - a[1].cercania)[0]?.[0];
const mascota = (mundo: Mundo) => [...mundo.datos.mascotas.tuyas].sort((a, b) => b.carino - a.carino)[0];

/** Lo que devolvería ahora: cada descanso del mismo año rinde menos que el anterior. */
export function devuelve(mundo: Mundo, id: Descanso): number {
  const veces = Object.entries(mundo.datos.energia.veces).reduce((n, [clave, x]) => n + (deDescanso.test(clave) ? x : 0), 0);
  return Math.max(1, Math.round(fichaDe(id).energia * RINDE_DESCANSO[Math.min(veces, RINDE_DESCANSO.length - 1)]!));
}
export const motivoNoDescansar = (mundo: Mundo, id: Descanso = 'dias'): string | null =>
  motivoNoHacer(mundo, requisitos(mundo, fichaDe(id)))
  ?? (id === 'querido' && !querido(mundo) ? 'Ahora no tienes a nadie de confianza cerca' : id === 'mascota' && !mascota(mundo) ? 'No tienes mascota' : id === 'libres' && !mundo.datos.trabajo.empleo ? 'No tienes un empleo' : null)
  ?? (mundo.datos.energia.valor >= 100 ? 'No te hace falta' : null);

/** Las que vienen a cuento, sin contar la primera, que va aparte. */
export const descansosDe = (mundo: Mundo) => DESCANSOS.filter((f) => f.id !== 'dias' && edadDe(mundo, protagonista(mundo)) >= f.edad && (f.id !== 'libres' || mundo.datos.trabajo.empleo) && (f.id !== 'mascota' || mascota(mundo)))
  .map((f) => ({ ...f, devuelve: devuelve(mundo, f.id), precio: costeDe(mundo, f), motivo: motivoNoDescansar(mundo, f.id) }));

export const descanso: Sistema = {
  id: 'descanso',
  escucha: {
    'energia.descansar'(ctx, { id }) {
      const { mundo, azar } = ctx, motivo = motivoNoDescansar(mundo, id);
      if (motivo) throw new Error(motivo);
      const f = fichaDe(id), puntos = devuelve(mundo, id), coste = costeDe(mundo, f), con = id === 'querido' ? querido(mundo) : undefined, m = id === 'mascota' ? mascota(mundo) : undefined;
      hacer(ctx, requisitos(mundo, f));
      if (coste) ctx.emitir('dinero.mueve', { concepto: id === 'libres' ? 'Días sin cobrar' : 'Descansar', importe: -coste });
      ctx.emitir('energia.cambia', { puntos });
      ctx.emitir('estres.cambia', { puntos: f.estres });
      ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: f.animo });
      if (con) ctx.emitir('vinculo.cambia', { personaId: con, cercania: 2, suceso: true });
      if (m) m.carino = Math.min(100, m.carino + 3);
      ctx.emitir('diario.anotar', { texto: azar.elegir(f.textos).replace('{mascota}', m?.nombre ?? ''), menor: true, ...(con && { personas: [con] }) });
      ctx.emitir('actividad.hecha', { clave: claveDe(f), momentos: ['descanso'], ...(con && { personaId: con }) });
    },
  },
};
