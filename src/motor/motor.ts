import { Azar } from './azar';
import type { Contexto, DatosSistemas, Eventos, Mundo, OpcionesVida, Sistema } from './tipos';

const MAXIMO_EVENTOS = 10_000;

/** Copia de la partida. Solo contiene datos sencillos, así que esto va mucho más rápido que la copia general del navegador. */
export function copiar<T>(x: T): T {
  if (typeof x !== 'object' || x === null) return x;
  if (Array.isArray(x)) return x.map(copiar) as T;
  const otro = { ...x } as Record<string, unknown>;
  for (const k in otro) { const v = otro[k]; if (typeof v === 'object' && v !== null) otro[k] = copiar(v); }
  return otro as T;
}

export function crearMotor(sistemas: readonly Sistema[]) {
  const porSuCuenta = new Map(sistemas.flatMap((s) => (s.copia ? [[s.id, s.copia]] : [])));
  /** Trabaja sobre una copia: si algo falla, la partida original queda intacta. */
  function ejecutar(original: Mundo, accion: (ctx: Contexto, repartir: () => void) => void): Mundo {
    const { datos, ...resto } = original, mundo = { ...copiar(resto), datos: {} } as Mundo, nuevos = mundo.datos as unknown as Record<string, unknown>;
    for (const [id, suyos] of Object.entries(datos)) nuevos[id] = porSuCuenta.get(id)?.(suyos as never) ?? copiar(suyos);
    const cola: { tipo: keyof Eventos; datos: unknown }[] = [];
    const ctx: Contexto = {
      mundo,
      azar: new Azar(mundo),
      nacer: (persona, opciones = {}) => {
        mundo.personas[persona.id] = persona;
        for (const sistema of sistemas) sistema.nace?.(ctx, persona, opciones);
      },
      olvidar: (id) => {
        for (const sistema of sistemas) sistema.olvida?.(ctx, id);
        delete mundo.personas[id];
      },
      emitir: (tipo, datos) => void cola.push({ tipo, datos }),
    };
    const repartir = () => {
      let atendidos = 0;
      for (let evento = cola.shift(); evento; evento = cola.shift()) {
        if (++atendidos > MAXIMO_EVENTOS) {
          throw new Error(`Los sistemas no dejan de anunciar eventos (${String(evento.tipo)})`);
        }
        for (const sistema of sistemas) {
          const reaccion = sistema.escucha?.[evento.tipo] as
            | ((ctx: Contexto, datos: unknown) => void)
            | undefined;
          reaccion?.(ctx, evento.datos);
        }
      }
    };
    accion(ctx, repartir);
    return mundo;
  }

  function motivoBloqueo(mundo: Mundo): string | null {
    for (const sistema of sistemas) {
      const motivo = sistema.bloquea?.(mundo);
      if (motivo) return motivo;
    }
    return null;
  }

  return {
    motivoBloqueo,

    nuevaVida(semilla: number, anio: number, opciones: OpcionesVida = {}): Mundo {
      const vacio: Mundo = {
        semilla, azar: semilla, anio, siguienteId: 1, protagonistaId: '', personas: {},
        datos: {} as DatosSistemas,
      };
      return ejecutar(vacio, (ctx, repartir) => {
        for (const sistema of sistemas) sistema.iniciar?.(ctx);
        for (const sistema of sistemas) sistema.poblar?.(ctx, opciones);
        repartir();
      });
    },

    avanzar(mundo: Mundo): Mundo {
      const motivo = motivoBloqueo(mundo);
      if (motivo) throw new Error(motivo);
      return ejecutar(mundo, (ctx, repartir) => {
        ctx.mundo.anio += 1;
        for (const sistema of sistemas) {
          sistema.anual?.(ctx);
          repartir();
        }
      });
    },

    /** La partida sigue con otra persona del mismo mundo, que no se detiene ni vuelve a empezar. */
    continuar(mundo: Mundo, siguienteId: string): Mundo {
      return ejecutar(mundo, (ctx, repartir) => {
        const anterior = ctx.mundo.protagonistaId;
        for (const sistema of sistemas) sistema.despide?.(ctx, siguienteId);
        ctx.mundo.protagonistaId = siguienteId;
        for (const sistema of sistemas) if (sistema.propio) sistema.iniciar?.(ctx);
        for (const sistema of sistemas) sistema.continua?.(ctx, anterior);
        repartir();
      });
    },

    /** Entrada de las decisiones del jugador. */
    enviar<E extends keyof Eventos>(mundo: Mundo, tipo: E, datos: Eventos[E]): Mundo {
      return ejecutar(mundo, (ctx, repartir) => {
        ctx.emitir(tipo, datos);
        repartir();
      });
    },
  };
}
