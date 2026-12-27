/** El examen práctico: tres momentos en la calle y cuatro cosas que hacer en cada uno. */
export type Mando = 'izquierda' | 'frenar' | 'seguir' | 'derecha';
export const MANDOS: [Mando, string][] = [['izquierda', 'Izquierda'], ['frenar', 'Frenar'], ['seguir', 'Seguir'], ['derecha', 'Derecha']];
/** Con más faltas que estas se suspende. Una grave cuenta dos. */
export const FALTAS_MAX = 2, MOMENTOS = 3;
export interface Momento {
  /** El dibujo de `src/dibujos/calle`. */
  id: string; nombre: string; orden: string; /** A cuánto vas al llegar. */ velocidad: number;
  bien: Mando; /** Lo que dice quien examina si aciertas. */ acierto: string;
  /** Lo que pasa con cada una de las otras: 1 leve, 2 grave. */
  mal: Partial<Record<Mando, [1 | 2, string]>>;
}
const M = (id: string, nombre: string, velocidad: number, orden: string, bien: Mando, acierto: string, mal: Momento['mal']): Momento => ({ id, nombre, orden, velocidad, bien, acierto, mal });
export const SITUACIONES: Momento[] = [
  M('rojo', 'Semáforo en rojo', 35, 'Al pasar el semáforo, sigue recto.', 'frenar', 'Has parado antes de la línea, sin brusquedad.', { seguir: [2, 'Te has saltado el semáforo en rojo con gente cruzando.'], izquierda: [2, 'Has invadido el carril contrario con el semáforo en rojo.'], derecha: [2, 'Te has metido en el paso de peatones con el semáforo en rojo.'] }),
  M('ambar', 'Semáforo en ámbar', 30, 'Sigue recto cuando puedas.', 'frenar', 'Había sitio de sobra para parar y has parado.', { seguir: [1, 'Podías parar sin peligro y has pasado en ámbar.'], izquierda: [2, 'Has invadido el carril contrario.'], derecha: [2, 'Te has subido a la acera.'] }),
  M('verde', 'Semáforo en verde', 40, 'Al pasar el semáforo, sigue recto.', 'seguir', 'Verde y sin nadie delante: has pasado con seguridad.', { frenar: [1, 'Has frenado con el semáforo en verde y la calle libre.'], izquierda: [2, 'No te habían pedido girar, y venía un coche de frente.'], derecha: [1, 'No te habían pedido girar.'] }),
  M('verdegente', 'Verde con alguien cruzando', 30, 'Al pasar el semáforo, sigue recto.', 'frenar', 'Tenías verde, pero todavía cruzaba alguien. Has esperado.', { seguir: [2, 'Aún había una persona en el paso, aunque tuvieras verde.'], izquierda: [2, 'Has esquivado a quien cruzaba por el carril contrario.'], derecha: [2, 'Has pasado rozando a quien cruzaba.'] }),
  M('paso', 'Paso de peatones', 40, 'Sigue por esta calle.', 'frenar', 'Has parado y los has dejado cruzar.', { seguir: [2, 'No has cedido el paso a quienes cruzaban.'], izquierda: [2, 'Has intentado rodear a quienes cruzaban.'], derecha: [2, 'Has intentado rodear a quienes cruzaban.'] }),
  M('treinta', 'Límite de velocidad', 50, 'Sigue recto y fíjate en la señal.', 'frenar', 'Has bajado a 30 antes de llegar a la señal.', { seguir: [2, 'Has pasado a 50 por una calle de 30.'], izquierda: [2, 'Has invadido el carril contrario.'], derecha: [1, 'Te has arrimado a la acera sin bajar la velocidad.'] }),
  M('cincuenta', 'Límite de 50', 45, 'Sigue recto y fíjate en la señal.', 'seguir', 'Ibas a 45 en una calle de 50: nada que corregir.', { frenar: [1, 'Has frenado sin motivo: ibas por debajo del límite.'], izquierda: [2, 'Has invadido el carril contrario.'], derecha: [1, 'Te has arrimado a la acera sin motivo.'] }),
  M('averia', 'Coche averiado', 35, 'Hay un coche averiado. No viene nadie de frente: continúa.', 'izquierda', 'Has señalizado, lo has rodeado con espacio y has vuelto a tu carril.', { frenar: [1, 'Te has quedado detrás sin necesidad, con el otro carril libre.'], seguir: [2, 'Casi te llevas el coche averiado por delante.'], derecha: [2, 'Has intentado pasar por la acera.'] }),
  M('averiafrente', 'Coche averiado y tráfico de frente', 35, 'Hay un coche averiado en tu carril.', 'frenar', 'Venía un coche de frente y has esperado a que pasara.', { izquierda: [2, 'Has salido a rodearlo con un coche de frente.'], seguir: [2, 'Casi te llevas el coche averiado por delante.'], derecha: [2, 'Has intentado pasar por la acera.'] }),
  M('cedaviene', 'Ceda el paso', 25, 'En el cruce, sigue recto.', 'frenar', 'Has frenado y has dejado pasar a quien cruzaba.', { seguir: [2, 'No has cedido el paso a quien cruzaba.'], izquierda: [2, 'Has girado delante de quien cruzaba.'], derecha: [2, 'Has girado delante de quien cruzaba.'] }),
  M('cedalibre', 'Ceda el paso sin nadie', 20, 'En el cruce, sigue recto.', 'seguir', 'Has mirado a los dos lados, no venía nadie y has pasado.', { frenar: [1, 'Te has parado del todo sin que viniera nadie.'], izquierda: [1, 'No te habían pedido girar.'], derecha: [1, 'No te habían pedido girar.'] }),
  M('stop', 'Stop', 25, 'En el cruce, sigue recto.', 'frenar', 'Te has detenido del todo aunque no viniera nadie.', { seguir: [2, 'En un stop hay que detenerse siempre.'], izquierda: [2, 'Has girado sin detenerte en el stop.'], derecha: [2, 'Has girado sin detenerte en el stop.'] }),
  M('prohibido', 'Dirección prohibida', 20, 'Gira a la derecha en el cruce, si es posible.', 'derecha', 'Has señalizado y has girado: de frente estaba prohibido.', { seguir: [2, 'De frente había una señal de dirección prohibida.'], frenar: [1, 'Te has quedado en mitad del cruce sin decidirte.'], izquierda: [1, 'Te habían pedido girar a la derecha.'] }),
  M('girar', 'Girar a la izquierda', 20, 'No viene nadie. En el cruce, gira a la izquierda.', 'izquierda', 'Intermitente, mirada a los dos lados y giro limpio.', { seguir: [1, 'Te habían pedido girar a la izquierda.'], frenar: [1, 'Te has parado del todo sin que viniera nadie.'], derecha: [1, 'Has girado al lado contrario.'] }),
  M('rotonda', 'Rotonda', 25, 'La rotonda está libre. Sal por la primera salida.', 'derecha', 'Has puesto el intermitente y has salido por donde te decían.', { izquierda: [2, 'Has entrado en la rotonda en sentido contrario.'], seguir: [1, 'Te has pasado la primera salida.'], frenar: [1, 'Te has parado en la entrada con la rotonda libre.'] }),
  M('rotondaviene', 'Rotonda con un coche dentro', 25, 'En la rotonda, sal por la primera salida.', 'frenar', 'Has cedido el paso a quien ya estaba dentro.', { izquierda: [2, 'Has entrado en la rotonda en sentido contrario.'], seguir: [2, 'No has cedido el paso a quien ya estaba dentro.'], derecha: [2, 'Has entrado delante de quien ya estaba dentro.'] }),
  M('aparcar', 'Aparcar', 5, 'Aparca marcha atrás en el hueco.', 'derecha', 'Volante a la derecha, despacio, y dentro a la primera.', { izquierda: [2, 'Has girado hacia el otro lado y has cortado el carril contrario.'], seguir: [1, 'Te has pasado el hueco.'], frenar: [1, 'Te has quedado en mitad de la calle sin intentarlo.'] }),
];
/** Tres momentos distintos, nunca con la misma respuesta los tres. */
export function sortearMomentos(azar: { entero(a: number, b: number): number }): Momento[] {
  const de = (l: Momento[]) => l[azar.entero(0, l.length - 1)]!;
  const frenar = de(SITUACIONES.filter((m) => m.bien === 'frenar')), otro = de(SITUACIONES.filter((m) => m.bien !== 'frenar')), tercero = de(SITUACIONES.filter((m) => m !== frenar && m !== otro && m.nombre.split(' ')[0] !== frenar.nombre.split(' ')[0] && m.nombre.split(' ')[0] !== otro.nombre.split(' ')[0]));
  const l = [frenar, otro, tercero];
  for (let i = l.length - 1; i > 0; i--) { const j = azar.entero(0, i); [l[i], l[j]] = [l[j]!, l[i]!]; }
  return l;
}
export const faltaDe = (m: Momento, x: Mando): number => (x === m.bien ? 0 : m.mal[x]![0]);
