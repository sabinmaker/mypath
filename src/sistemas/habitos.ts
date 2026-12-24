import { AFICIONES } from '../datos/aficiones';
import { ADICCIONES, HABITOS, type Adiccion, type Grado, type Habito } from '../datos/habitos';
import type { Factor } from '../datos/enfermedades';
import { edadDe, protagonista } from '../motor/consultas';
import type { Contexto, Mundo, Sistema } from '../motor/tipos';
import { felicidadDe } from './animo';
import { caracterDe, porRasgos } from './caracter';
import { limitar } from './salud';

declare module '../motor/tipos' {
  interface DatosSistemas {
    /** Cómo se cuida el protagonista. */
    habitos: {
      grado: Record<Habito, Grado>;
      /** De 0 a 100. Solo figuran las que tiene. */
      adicciones: Partial<Record<Adiccion, number>>;
      /** Año en que las dejó: durante un tiempo puede recaer. */
      dejadas: Partial<Record<Adiccion, number>>;
      /** Último intento de dejar cada una. */
      intentos: Partial<Record<Adiccion, number>>;
      /** Cuántas veces lo has intentado: cada una enseña algo. */
      veces: Partial<Record<Adiccion, number>>;
      /** Cómo te has cuidado a lo largo de los años, de -1 a 1. */
      historial: Record<Habito, number>;
      /** Lo que cada dependencia ha dejado en tu cuerpo, de 0 a 100. Tarda en irse. */
      huella: Partial<Record<Adiccion, number>>;
    };
  }
  interface Eventos {
    'habito.cambiar': { habito: Habito; grado: Grado };
    'habito.dejar': { adiccion: Adiccion; metodo: Metodo };
    'adiccion.supera': { adiccion: Adiccion };
    'adiccion.crece': { adiccion: Adiccion; puntos: number };
  }
}

/** `poco` no la quita de golpe, pero casi siempre la reduce. */
export type Metodo = 'solo' | 'ayuda' | 'poco';
/** Lo que pesa cómo te cuidas hoy; el resto es lo que llevas haciendo años. */
const HOY = 0.4;
export const EDAD_HABITOS = 14;
const lista = (mundo: Mundo) => Object.entries(mundo.datos.habitos.adicciones) as [Adiccion, number][];

/** Lo que sube o baja la salud a la que tiende. */
export function saludPorHabitos(mundo: Mundo): number {
  const { grado, historial, huella } = mundo.datos.habitos;
  return (Object.keys(HABITOS) as Habito[]).reduce((n, h) => {
    const { grados } = HABITOS[h], x = historial[h];
    return n + grados[grado[h]]!.salud * HOY + (x < 0 ? grados[0]!.salud * -x : grados[2]!.salud * x) * (1 - HOY);
  }, 0) + (Object.keys(ADICCIONES) as Adiccion[]).reduce((n, a) => n + ADICCIONES[a].salud * (((mundo.datos.habitos.adicciones[a] ?? 0) * HOY + (huella[a] ?? 0) * (1 - HOY)) / 100), 0);
}
export function animoPorHabitos(mundo: Mundo): number {
  const { grado } = mundo.datos.habitos;
  return (Object.keys(HABITOS) as Habito[]).reduce((n, h) => n + HABITOS[h].grados[grado[h]]!.animo, 0)
    + lista(mundo).reduce((n, [a, dep]) => n + ADICCIONES[a].animo * (dep / 100), 0);
}

/** Exposición a cada riesgo, de 0 a 1. Para los demás se usa un valor medio. */
export function exposicion(mundo: Mundo, id: string, factor: Factor): number {
  const porAnimo = limitar((62 - felicidadDe(mundo, id)) / 40, 0, 1);
  if (factor === 'animo') return porAnimo;
  if (factor === 'estres') return limitar(((mundo.datos.estres[id] ?? 40) - 32) / 50, 0, 1);
  if (id !== mundo.protagonistaId) return 0.22;
  const { grado, adicciones, historial, huella } = mundo.datos.habitos;
  if (factor === 'tabaco' || factor === 'alcohol') return ((adicciones[factor] ?? 0) * HOY + (huella[factor] ?? 0) * (1 - HOY)) / 100;
  const h = ({ sedentario: 'ejercicio', comida: 'comida', sueno: 'sueno', higiene: 'higiene' } as const)[factor], x = historial[h];
  return [1, 0.25, 0][grado[h]]! * HOY + (x < 0 ? 0.25 - 0.75 * x : 0.25 * (1 - x)) * (1 - HOY);
}

const comun = (mundo: Mundo): string | null =>
  protagonista(mundo).fallecimiento ? 'Esta vida ha terminado'
    : edadDe(mundo, protagonista(mundo)) < EDAD_HABITOS ? `Podrás decidirlo a partir de los ${EDAD_HABITOS} años` : null;

export function motivoNoDejar(mundo: Mundo, adiccion: Adiccion): string | null {
  if (!mundo.datos.habitos.adicciones[adiccion]) return 'No la tienes';
  return comun(mundo) ?? (mundo.datos.habitos.intentos[adiccion] === mundo.anio ? 'Ya lo has intentado este año' : null);
}

/** Lo fácil que es que algo te atrape: impulsividad, disciplina, estrés y lo que viste en casa. */
export function vulnerabilidad(mundo: Mundo): number {
  const yo = mundo.protagonistaId, { disciplina } = caracterDe(mundo, yo).atributos;
  return limitar(1 + porRasgos(mundo, yo, 'riesgo') * 1.5 - (disciplina - 50) / 160 + ((mundo.datos.estres[yo] ?? 40) - 45) / 200 + (60 - felicidadDe(mundo, yo)) / 200, 0.65, 1.6);
}
/** Cuánta gente cercana te ayudaría a dejarlo. */
export const apoyoCercano = (mundo: Mundo) => Math.min(3, Object.entries(mundo.datos.vinculos.con).filter(([id, v]) => v.cercania >= 70 && !mundo.personas[id]?.fallecimiento).length);

export function probabilidadDejar(mundo: Mundo, adiccion: Adiccion, metodo: Metodo): number {
  const { disciplina } = caracterDe(mundo, mundo.protagonistaId).atributos;
  const dependencia = mundo.datos.habitos.adicciones[adiccion] ?? 0;
  if (metodo === 'poco') return limitar(0.62 + (disciplina - 50) / 220 + apoyoCercano(mundo) * 0.03, 0.3, 0.92);
  return limitar(0.2 + apoyoCercano(mundo) * 0.025 + Math.min(4, mundo.datos.habitos.veces[adiccion] ?? 0) * 0.03 + (disciplina - 50) / 200 - dependencia / 350 + (metodo === 'ayuda' ? 0.24 : 0) - Math.max(0, (mundo.datos.estres[mundo.protagonistaId] ?? 0) - 55) / 250 + (felicidadDe(mundo, mundo.protagonistaId) - 65) / 400, 0.04, 0.85);
}

/** Reducir sin dejarlo del todo: es más lento y falla menos. */
function menosCadaVez(ctx: Contexto, a: Adiccion, bien: boolean) {
  const { mundo, azar } = ctx, d = mundo.datos.habitos, antes = d.adicciones[a]!, { con } = ADICCIONES[a];
  const queda = Math.round(antes - (bien ? azar.entero(18, 30) : azar.entero(0, 5)));
  if (queda > 8) {
    d.adicciones[a] = queda;
    ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: bien ? 1 : -2 });
    return ctx.emitir('diario.anotar', { texto: bien ? `Has ido reduciendo ${con} mes a mes. Aún no se ha ido, pero ocupa mucho menos sitio.` : `Te habías propuesto reducir ${con}. Ha durado hasta la primera semana mala.`, menor: true, tipo: 'salud' });
  }
  delete d.adicciones[a];
  d.dejadas[a] = mundo.anio;
  ctx.emitir('persona.aprende', { personaId: mundo.protagonistaId, atributos: { disciplina: 2 } });
  ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: 5, salud: 2 });
  ctx.emitir('diario.anotar', { texto: `Un día te has dado cuenta de que ya no necesitabas ${con}. Ha sido poco a poco, y ha sido de verdad.`, importante: true, tipo: 'salud' });
}

/** Una dependencia fuerte también la notan en casa y en el trabajo. */
function consecuencias(ctx: Contexto) {
  const { mundo, azar } = ctx, fuertes = lista(mundo).filter(([a, n]) => n >= 45 && a !== 'tabaco');
  if (!fuertes.length) return;
  const [peor, n] = fuertes.sort((x, y) => y[1] - x[1])[0]!, { con } = ADICCIONES[peor];
  if (mundo.datos.trabajo.empleo) ctx.emitir('trabajo.rinde', { puntos: -Math.round(n / 14) });
  const cerca = Object.entries(mundo.datos.vinculos.con).filter(([id, v]) => v.cercania >= 60 && !mundo.personas[id]?.fallecimiento && edadDe(mundo, mundo.personas[id]!) >= 12).sort((x, y) => y[1].cercania - x[1].cercania).slice(0, 2);
  for (const [personaId] of cerca) ctx.emitir('vinculo.cambia', { personaId, cercania: -Math.round(n / 22) });
  if (cerca[0] && azar.ocurre(0.3)) ctx.emitir('diario.anotar', { texto: `{persona} te ha dicho que ${con} te ${con.startsWith('las') ? 'están' : 'está'} cambiando. Te ha dolido porque tiene razón.`, tipo: 'salud', personas: [cerca[0][0]] });
}

/** Si este año ha ido al gimnasio, ha hecho deporte o compite. */
export const seMueve = (mundo: Mundo): boolean => !!mundo.datos.atleta?.deporte || AFICIONES.some((a) => (a.grupo === 'Cuerpo' || a.id === 'senderismo') && mundo.datos.energia?.veces[`aficion:${a.id}`]);

export const habitos: Sistema = {
  id: 'habitos',
  propio: true,

  iniciar: ({ mundo }) => void (mundo.datos.habitos = { grado: { ejercicio: 1, comida: 1, sueno: 1, higiene: 1 }, adicciones: {}, dejadas: {}, intentos: {}, veces: {}, historial: { ejercicio: 0, comida: 0, sueno: 0, higiene: 0 }, huella: {} }),

  anual(ctx) {
    const { mundo, azar } = ctx;
    const yo = protagonista(mundo), edad = edadDe(mundo, yo);
    if (yo.fallecimiento) return;
    const d = mundo.datos.habitos;
    // A los cinco años de dejarlo, ya no hay peligro.
    for (const [a, anio] of Object.entries(d.dejadas) as [Adiccion, number][]) {
      if (mundo.anio - anio > 5) delete d.dejadas[a];
      else if (azar.ocurre(0.05 + Math.max(0, 60 - felicidadDe(mundo, yo.id)) / 500)) {
        delete d.dejadas[a];
        d.adicciones[a] = 35;
        ctx.emitir('diario.anotar', { texto: `Has recaído en ${ADICCIONES[a].con}. Volver a empezar no borra lo que ya conseguiste.`, importante: true, tipo: 'salud' });
        ctx.emitir('persona.efecto', { personaId: yo.id, felicidad: -6 });
      }
    }
    const cien = (n: number) => Math.round(n * 100) / 100;
    for (const h of Object.keys(HABITOS) as Habito[]) d.historial[h] = cien(d.historial[h] + (d.grado[h] - 1 - d.historial[h]) * 0.16);
    for (const a of Object.keys(ADICCIONES) as Adiccion[]) {
      const dep = d.adicciones[a] ?? 0, antes = d.huella[a] ?? 0, n = cien(antes + (dep - antes) * (dep > antes ? 0.14 : 0.08));
      if (n >= 1) d.huella[a] = n; else delete d.huella[a];
    }
    consecuencias(ctx);
    let gasto = 0;
    for (const [a, dep] of lista(mundo)) {
      // Sin ayuda suele ir a más; en una buena época puede aflojar sola.
      const afloja = dep < 45 && felicidadDe(mundo, yo.id) >= 72 && azar.ocurre(0.3);
      d.adicciones[a] = Math.round(limitar(dep + (afloja ? -azar.entero(3, 9) : azar.entero(2, 7) * vulnerabilidad(mundo)), 5));
      if (edad >= 18) gasto += ADICCIONES[a].coste * (dep / 100);
    }
    if (gasto) ctx.emitir('dinero.mueve', { concepto: 'Vicios', importe: -gasto });
    // No hace falta decidirlo: el cuerpo recuerda lo que has hecho este año, y lo demás vuelve a su sitio.
    if (edad >= 18) {
      const extra = (Object.keys(HABITOS) as Habito[]).reduce((n, h) => n + HABITOS[h].grados[d.grado[h]]!.coste, 0);
      if (extra > 0) ctx.emitir('dinero.mueve', { concepto: 'Cuidarte', importe: -extra });
    }
    d.grado = { ejercicio: seMueve(mundo) ? 2 : 1, comida: 1, sueno: 1, higiene: 1 };
  },

  escucha: {
    'habito.cambiar'({ mundo }, { habito, grado }) {
      mundo.datos.habitos.grado[habito] = grado;
    },

    'actividad.hecha'({ mundo }) { if (seMueve(mundo)) mundo.datos.habitos.grado.ejercicio = 2; },

    'adiccion.crece'({ mundo }, { adiccion, puntos }) {
      const { adicciones, dejadas } = mundo.datos.habitos;
      adicciones[adiccion] = limitar(Math.round((adicciones[adiccion] ?? 0) + puntos * (puntos > 0 ? 0.6 + vulnerabilidad(mundo) * 0.4 : 1)), 5);
      delete dejadas[adiccion];
    },

    'adiccion.supera'({ mundo }, { adiccion }) {
      const d = mundo.datos.habitos;
      if (!d.adicciones[adiccion]) return;
      delete d.adicciones[adiccion];
      d.dejadas[adiccion] = mundo.anio;
    },

    'habito.dejar'(ctx, { adiccion, metodo }) {
      const { mundo, azar } = ctx;
      const motivo = motivoNoDejar(mundo, adiccion);
      if (motivo) throw new Error(motivo);
      const d = mundo.datos.habitos;
      const exito = azar.ocurre(probabilidadDejar(mundo, adiccion, metodo));
      d.intentos[adiccion] = mundo.anio;
      const { con } = ADICCIONES[adiccion];
      if (metodo === 'poco') return menosCadaVez(ctx, adiccion, exito);
      d.veces[adiccion] = (d.veces[adiccion] ?? 0) + 1;
      if (exito) {
        delete d.adicciones[adiccion];
        d.dejadas[adiccion] = mundo.anio;
        ctx.emitir('persona.aprende', { personaId: mundo.protagonistaId, atributos: { disciplina: 2 } });
        ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: 5, salud: 3 });
        return ctx.emitir('diario.anotar', { texto: `Lo has conseguido: ${con} ya no manda${con.startsWith('las') ? 'n' : ''} en ti. ${metodo === 'ayuda' ? 'El grupo te ha aplaudido en pie.' : 'Han sido los meses más largos de tu vida.'}`, importante: true, tipo: 'salud' });
      }
      d.adicciones[adiccion] = limitar(d.adicciones[adiccion]! - 12, 5);
      ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: -4 });
      ctx.emitir('diario.anotar', { texto: `Has intentado dejar ${con} y has recaído a las pocas semanas. Al menos, ahora es menos que antes.`, menor: true, tipo: 'salud' });
    },
  },
};
