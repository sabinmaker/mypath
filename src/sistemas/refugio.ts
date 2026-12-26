/** La protectora: animales concretos que esperan casa este año. Cada uno con su edad, su sexo y su carácter. */
import { ESPECIES, IDS_ESPECIE, NOMBRES_MASCOTA, PERSONALIDADES, SIN_RAZA, type Especie, type Personalidad } from '../datos/mascotas';
import type { Mundo } from '../motor/tipos';
import { azarDe } from './aparte';
import { hayEsteAnio } from './mascotas';

export interface AnimalRefugio {
  id: string;
  especie: Especie;
  /** Si es una mezcla, la raza a la que más se parece. */
  raza: string;
  mezcla?: true;
  nombre: string;
  sexo: 'macho' | 'hembra';
  meses: number;
  personalidad: Personalidad;
  salud: number;
}

/** Cuántos suele haber de cada uno; de los que no están aquí, uno. */
const CUANTOS: Partial<Record<Especie, number>> = { perro: 9, gato: 8, conejo: 3, hamster: 2, cobaya: 2, pajaro: 3, tortuga: 2, gallina: 2 };
/** Los que se cruzan entre razas. En los demás son variedades. */
const CRUZA: Especie[] = ['perro', 'gato', 'conejo', 'cobaya', 'caballo'];

/** La lista no se guarda: sale igual todo el año, y al siguiente cambia. Los que te llevas dejan de salir. */
export function refugioDe(mundo: Mundo): AnimalRefugio[] {
  const llevados = mundo.datos.mascotas.acogidos ?? [], usados = new Set(mundo.datos.mascotas.tuyas.map((m) => m.nombre));
  return IDS_ESPECIE.filter((e) => ESPECIES[e].adoptar !== null && hayEsteAnio(mundo, e, 'adopcion')).flatMap((especie) => {
    const f = ESPECIES[especie], azar = azarDe(mundo, `refugio:${especie}`), tope = CUANTOS[especie] ?? 1, plenos = f.razas.filter((r) => !SIN_RAZA.has(r.nombre)), corrientes = f.razas.filter((r) => SIN_RAZA.has(r.nombre));
    return Array.from({ length: tope === 1 ? 1 : azar.entero(Math.ceil(tope * 0.6), tope) }, (_, i): AnimalRefugio => {
      const cruza = CRUZA.includes(especie), dado = azar.decimal(), corriente = cruza && corrientes.length > 0 && dado < 0.3, mezcla = cruza && !corriente && dado < 0.65;
      const raza = azar.elegir(corriente ? corrientes : plenos).nombre, joven = azar.ocurre(0.3), vida = f.vida * 12;
      const meses = joven ? azar.entero(2, 11) : Math.max(12, Math.round(vida * (0.08 + azar.decimal() * 0.6)));
      const sexo = azar.ocurre(0.5) ? 'hembra' : 'macho', personalidad = azar.elegir(Object.keys(PERSONALIDADES) as Personalidad[]), salud = azar.entero(joven ? 72 : 60, 95);
      const libres = NOMBRES_MASCOTA.filter((n) => !usados.has(n)), nombre = azar.elegir(libres.length ? libres : NOMBRES_MASCOTA);
      usados.add(nombre);
      return { id: `${mundo.anio}:${especie}:${i}`, especie, raza, ...(mezcla && { mezcla: true as const }), nombre, sexo, meses, personalidad, salud };
    });
  }).filter((a) => !llevados.includes(a.id));
}
