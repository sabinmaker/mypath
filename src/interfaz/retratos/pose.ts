/** Traduce el aspecto guardado de una persona y su edad a lo que hace falta para dibujarla. */
import { ESTILOS, OJOS, PELOS, RASGOS_CARA, TONOS } from '../../datos/aspecto';
import { PEINADOS, type Barba, type Corte, type Peinado } from '../../datos/peinados';
import type { Sexo } from '../../motor/tipos';
import { imagenA, type Aspecto } from '../../sistemas/aspecto';
import type { Melena } from './pelo';
import { mezcla, rgb, tramo, type Rgb } from './pincel';

export interface Pose {
  sexo: Sexo;
  edad: number;
  /** Mezcla de orígenes: europeo, africano y asiático. */
  origen: Rgb;
  /** Lo que se aparta de una altura corriente, de −1 a 1. */
  talla: number;
  /** De −1 (muy delgado) a 1. */
  peso: number;
  /** Rasgos de la cara, de −1 a 1, por su nombre en `RASGOS_CARA`. */
  r: Record<string, number>;
  piel: Rgb;
  /** Arrugas y piel vencida, de 0 a 1. */
  vejez: number;
  rubor: number;
  pecas: number;
  gesto: number;
  ojos: Rgb;
  ceja: number;
  cejaFuerza: number;
  melena: Melena;
  barba: Barba;
  /** Cuánta barba ha salido ya, de 0 a 1. */
  bozo: number;
  ropa: string;
  colorRopa: string;
  gafas: number;
}

function piel(melanina: number): Rgb {
  const i = Math.max(1, TONOS.findIndex((t) => t.melanina >= melanina)), a = TONOS[i - 1]!, b = TONOS[i]!;
  return mezcla(rgb(a.color), rgb(b.color), (melanina - a.melanina) / (b.melanina - a.melanina));
}
/** El peinado acompaña a la edad: los bebés apenas tienen pelo y los mayores lo llevan más corto. */
function peinadoPorEdad(a: Aspecto, sexo: Sexo, edad: number): Peinado {
  if (edad < 1) return 'rapado';
  if (edad < 3) return a.rizo === 3 ? 'afroCorto' : 'garcon';
  let p: Peinado = a.peinado;
  if (edad > 30 && (p === 'dosColas' || p === 'dosMonos')) p = 'cola';
  if (edad < 13) {
    if (sexo === 'hombre') p = a.rizo === 3 ? 'afroCorto' : (['cesar', 'corto', 'hongo', 'garcon', 'desenfadado'] as const)[a.semilla % 5]!;
    else if (a.semilla % 3 === 0) p = (['dosColas', 'dosTrenzas', 'cola', 'trenza'] as const)[a.semilla % 4]!;
  }
  if (edad > 66 && sexo === 'mujer' && a.semilla % 5 < 3 && a.rizo < 3) p = (['garcon', 'bob', 'pixie', 'mono'] as const)[a.semilla % 4]!;
  if (edad > 70 && sexo === 'hombre' && a.rizo < 3) p = (['corto', 'engominado', 'militar'] as const)[a.semilla % 3]!;
  return p;
}
/** El peinado que se le ve a tu personaje: el que ha elegido o, de niño, el que le hacen en casa. */
export function peinadoVisto(a: Aspecto, sexo: Sexo, edad: number): Peinado {
  const i = imagenA(a, edad);
  return edad >= 13 || (i.elegido && edad >= 3) ? i.peinado : peinadoPorEdad({ ...a, peinado: i.peinado }, sexo, edad);
}
const comoCae = (edad: number) => (edad < 1 ? { largo: 0.8, densidad: 0.38 } : edad < 3 ? { largo: 0.55, densidad: 0.6 } : { largo: 1, densidad: 1 - tramo(edad, 55, 95) * 0.35 });

export function poseDe(suyo: Aspecto, sexo: Sexo, edad: number, fijo = false): Pose {
  const imagen = imagenA(suyo, edad), a: Aspecto = { ...suyo, peinado: imagen.peinado, pelo: imagen.pelo, barba: imagen.barba, gafas: imagen.gafas };
  // Lo operado se ve desde que se operó, no en las fotos de antes.
  const { retoques } = imagen;
  if (retoques) Object.assign(a, { rasgos: a.rasgos.map((x, i) => Math.max(-100, Math.min(100, x + (retoques.rasgos[i] ?? 0)))), peso: Math.max(-80, a.peso + retoques.peso), ...(retoques.pelo && { calvicie: 0 }) });
  // Los rasgos personales se van marcando al crecer.
  const adulto = edad >= 13, marca = 0.45 + 0.55 * tramo(edad, 3, 18), r = Object.fromEntries(RASGOS_CARA.map((x, i) => [x.id, ((a.rasgos[i] ?? 0) / 100) * marca]));
  const corte: Corte = PEINADOS[fijo || (imagen.elegido && edad >= 3) ? peinadoVisto(suyo, sexo, edad) : peinadoPorEdad(a, sexo, edad)], c = { corte, ...comoCae(edad) };
  const caida = sexo === 'hombre' ? tramo(edad, 24, 66) * tramo(a.calvicie, 0.3, 1) : 0;
  const canas = imagen.tenido || 'tinte' in PELOS[a.pelo] ? 0 : tramo(edad, 34 + (a.semilla % 14), 80) ** 1.2 * 0.97;
  // De niño no se elige traje, salvo que se pida.
  const estilo = ESTILOS[edad < 13 && !suyo.looks?.some((l) => l.estilo && l.desde <= edad) && (imagen.estilo === 'elegante' || imagen.estilo === 'aventurero') ? 'informal' : imagen.estilo];
  const prendas = estilo.prendas[sexo];
  // Cada pocos años se renueva el armario.
  const epoca = Math.floor((edad + (a.semilla % 7)) / 7);
  const vista = a.gafas || (edad > 58 && a.semilla % 3 === 0 ? 1 + (a.semilla % 4) : 0);

  return {
    sexo, edad, talla: Math.max(-1, Math.min(1, (a.altura - 173) / 34)) * tramo(edad, 4, 18), origen: a.origen.map((x) => x / 100) as Rgb, peso: (a.peso / 100) * (edad < 13 ? 0.5 : 0.6 + 0.4 * tramo(edad, 18, 50)), r, piel: piel(a.piel), vejez: tramo(edad, 30, 84) ** 1.25,
    rubor: (1 - tramo(edad, 4, 14)) * 0.6 + (sexo === 'mujer' && adulto ? 0.35 : 0), pecas: edad < 4 ? 0 : (a.pecas / 100) * (1 - tramo(a.piel, 30, 60) * (fijo ? 0.25 : 1)),
    // Un gesto amable y ligeramente distinto en cada persona.
    gesto: (a.semilla % 97) / 97, ojos: rgb(OJOS[a.ojos].muestra), ceja: a.ceja, cejaFuerza: edad < 3 ? 0.4 : edad < 12 ? 0.75 : 1,
    melena: { ...c, rizo: edad < 1 ? 0 : a.rizo, color: rgb(PELOS[a.pelo].color), canas, calvicie: caida, entradas: sexo === 'hombre' && edad > 17, semilla: a.semilla },
    barba: sexo === 'hombre' ? a.barba : 'afeitado', bozo: tramo(edad, 16, 23),
    ropa: edad < 4 ? 'male_casualsuit06' : imagen.ropa?.prenda ?? prendas[(a.semilla + epoca) % prendas.length]!, colorRopa: (edad >= 4 && imagen.ropa?.tela) || estilo.telas[((a.semilla >> 3) + epoca * 5) % estilo.telas.length]!,
    gafas: edad < 6 ? 0 : vista,
  };
}
