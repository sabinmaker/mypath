import { edadDe, nombreCompleto, persona, protagonista } from '../motor/consultas';
import type { Contexto, Mundo, Sistema } from '../motor/tipos';
import { nombreLugar } from './emigracion';
import { gemeloDe, palabraGemelo, parentesco, segundoDelParto } from './parentesco';
import { porCausa, rellenar } from './textos';
import { esMiPareja, etiqueta, vinculoCon, tuPersona } from './vinculos';

export type TipoEntrada = 'vida' | 'familia' | 'amor' | 'amistad' | 'salud' | 'dinero';

export interface EntradaDiario {
  anio: number;
  edad: number;
  texto: string;
  importante: boolean;
  /** Lo que había que decidir, si la entrada es el resultado de una decisión. */
  decision?: string;
  tipo?: TipoEntrada;
  personas?: string[];
  /** Detalle del día a día: se borra a los pocos años. */
  menor?: true;
}

interface Nota {
  texto: string;
  importante?: boolean;
  decision?: string;
  tipo?: TipoEntrada;
  personas?: string[];
  menor?: boolean;
}

declare module '../motor/tipos' {
  interface DatosSistemas {
    diario: EntradaDiario[];
  }
  interface Eventos {
    'diario.anotar': Nota;
  }
}

const ANIOS_DETALLE = 3;

function anotar({ mundo }: Contexto, { texto, importante = false, decision, tipo = 'vida', personas, menor }: Nota, final = false) {
  // El mundo sigue el año de tu muerte, pero ya no lo escribes tú.
  if (protagonista(mundo).fallecimiento && !final) return;
  mundo.datos.diario.push({
    anio: mundo.anio, edad: edadDe(mundo, protagonista(mundo)), texto: rellenar(texto, mundo, personas?.[0], !menor), importante, tipo,
    ...(decision && { decision }), ...(personas && { personas }), ...(menor && { menor: true }),
  });
}

/** «Tu hermana Lucía». */
const quien = (mundo: Mundo, id: string) => tuPersona(mundo, id);
const INTIMOS = new Set(['padre', 'madre', 'hijo', 'hija', 'hermano', 'hermana', 'nieto', 'nieta', 'medio hermano', 'media hermana']);
const intimo = (mundo: Mundo, id: string) => INTIMOS.has(parentesco(mundo, mundo.protagonistaId, id) ?? '');

const queda = (e: EntradaDiario, anio: number) => !e.menor || e.anio > anio - ANIOS_DETALLE;

/** Lo que se ha escrito entre dos momentos. Al cambiar de año se borra lo pequeño de hace tiempo, así que no vale con contar entradas. */
export const escritoDesde = (antes: Mundo, ahora: Mundo) => ahora.datos.diario.slice(antes.datos.diario.filter((e) => queda(e, ahora.anio)).length);

export const diario: Sistema = {
  id: 'diario',
  propio: true,

  // Lo escrito no se cambia nunca: basta con copiar la lista.
  copia: (entradas: EntradaDiario[]) => [...entradas],
  iniciar: ({ mundo }) => void (mundo.datos.diario = []),

  poblar(ctx) {
    const { mundo } = ctx, padres = protagonista(mundo).progenitores.map((id) => persona(mundo, id).nombre), rota = mundo.datos.parejas.some((x) => x.fin === 'ruptura' && x.hasta === mundo.anio);
    const otro = gemeloDe(mundo, mundo.protagonistaId);
    anotar(ctx, { texto: `Has nacido en ${nombreLugar(protagonista(mundo).ciudadId)}${otro ? `, con unos minutos de diferencia de tu ${palabraGemelo(otro)} ${otro.nombre}` : ''}. ${padres.length > 1 ? `${padres.join(' y ')} te han llamado` : `${padres[0]}, que te va a criar a solas, te ha llamado`} {nombre}.${rota && padres.length > 1 ? ' Se separaron poco antes: tendrás dos casas.' : ''}`, importante: true });
  },

  anual({ mundo }) {
    mundo.datos.diario = mundo.datos.diario.filter((e) => queda(e, mundo.anio));
  },

  escucha: {
    'diario.anotar': (ctx, nota) => anotar(ctx, nota),

    'persona.fallece'(ctx, { personaId, causa }) {
      const { mundo } = ctx;
      if (personaId === mundo.protagonistaId) return anotar(ctx, { texto: `Has fallecido ${porCausa(causa)}.`, importante: true }, true);
      const v = vinculoCon(mundo, personaId);
      if (!v || protagonista(mundo).fallecimiento) return;
      const p = persona(mundo, personaId);
      const familia = parentesco(mundo, mundo.protagonistaId, personaId) !== null;
      anotar(ctx, {
        texto: `tu ${etiqueta(mundo, personaId)}, ${nombreCompleto(p)}, ha fallecido a los ${mundo.anio - p.nacimiento.anio} años ${porCausa(causa)}.`,
        importante: v.cercania >= 55 || intimo(mundo, personaId), tipo: familia ? 'familia' : 'amistad', personas: [personaId],
      });
    },

    'familia.nace'(ctx, { personaId }) {
      const { mundo } = ctx;
      if (!vinculoCon(mundo, personaId)) return;
      const p = persona(mundo, personaId), otro = gemeloDe(mundo, personaId);
      if (segundoDelParto(p) && otro) return;
      const mio = p.progenitores.includes(mundo.protagonistaId);
      const llega = p.adoptado ? 'ha llegado por adopción' : 'ha nacido';
      if (otro) {
        const son = p.gemelo!.iguales ? (p.sexo === 'hombre' ? 'gemelos, idénticos' : 'gemelas, idénticas') : p.sexo === 'mujer' && otro.sexo === 'mujer' ? 'mellizas' : 'mellizos';
        const suyos = `tu ${etiqueta(mundo, personaId)} ${p.nombre} y tu ${etiqueta(mundo, otro.id)} ${otro.nombre}`;
        anotar(ctx, { texto: mio ? `han nacido ${suyos}. Son ${son}. En casa hace falta el doble de todo, menos de sueño.` : `han nacido ${suyos}: ${son}.`, importante: mio || intimo(mundo, personaId), tipo: 'familia', personas: [personaId, otro.id] });
        if (mio) ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: 22 });
      } else if (mio) {
        const otro = p.progenitores.find((x) => x !== mundo.protagonistaId), lo = p.sexo === 'hombre' ? 'lo' : 'la', edad = edadDe(mundo, p);
        const juntos = !!otro && esMiPareja(mundo, otro);
        anotar(ctx, { texto: `${llega} tu ${etiqueta(mundo, personaId)} ${p.nombre}${edad > 1 ? `, de ${edad} años` : ''}. ${juntos ? `${persona(mundo, otro).nombre} y tú no podéis` : 'No puedes'} dejar de mirar${lo}.`, importante: true, tipo: 'familia', personas: otro ? [personaId, otro] : [personaId] });
        ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: 18 });
      } else {
        anotar(ctx, { texto: `${llega} ${quien(mundo, personaId)}.`, importante: intimo(mundo, personaId), tipo: 'familia', personas: [personaId] });
      }
    },

    'pareja.avanza'(ctx, { a, b, tipo }) {
      const { mundo } = ctx;
      const yo = mundo.protagonistaId;
      if (a === yo || b === yo) {
        const otro = a === yo ? b : a;
        // La boda ya se ha contado al celebrarla.
        if (tipo === 'matrimonio') return;
        return anotar(ctx, { texto: '{persona} y tú os habéis ido a vivir juntos.', importante: true, tipo: 'amor', personas: [otro] });
      }
      const pariente = [a, b].find((id) => parentesco(mundo, yo, id));
      if (tipo === 'matrimonio' && pariente && vinculoCon(mundo, pariente)) {
        const otro = pariente === a ? b : a;
        anotar(ctx, { texto: `${quien(mundo, pariente)} se ha casado con ${persona(mundo, otro).nombre}.`, importante: intimo(mundo, pariente), tipo: 'familia', personas: [pariente, otro] });
      }
    },

    'pareja.termina'(ctx, { a, b, motivo, tipo }) {
      const { mundo } = ctx;
      const yo = mundo.protagonistaId;
      if (motivo === 'muerte') return;
      if (a === yo || b === yo) {
        return anotar(ctx, { texto: tipo === 'matrimonio' ? '{persona} y tú os habéis divorciado.' : '{persona} y tú habéis roto.', importante: true, tipo: 'amor', personas: [a === yo ? b : a] });
      }
      const pariente = [a, b].find((id) => mundo.personas[id] && parentesco(mundo, yo, id));
      if (pariente && tipo !== 'noviazgo' && intimo(mundo, pariente)) {
        const padres = protagonista(mundo).progenitores;
        const ambos = padres.includes(a) && padres.includes(b);
        anotar(ctx, { texto: ambos ? 'Tus padres se han separado.' : `${quien(mundo, pariente)} se ha separado de su pareja.`, importante: true, tipo: 'familia', personas: ambos ? [a, b] : [pariente] });
        if (ambos) ctx.emitir('persona.efecto', { personaId: yo, felicidad: edadDe(mundo, protagonista(mundo)) < 20 ? -14 : -6 });
      }
    },
  },
};
