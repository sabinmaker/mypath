/** Los animales de cuerpo entero, uno por raza. Lienzo de 200 × 158. */
import { DEFS } from '../base.mjs';
import * as D from './demas.mjs';
import { PERROS, perro } from './perros.mjs';

const reptil = (t) => (o) => D.lagarto({ t, ...o });
const RAZAS = { perro: [PERROS, perro], gato: [D.GATOS, D.gato], conejo: [D.CONEJOS, D.conejo], hamster: [D.HAMSTERS, D.hamster], cobaya: [D.COBAYAS, D.cobaya], chinchilla: [D.CHINCHILLAS, D.chinchilla], huron: [D.HURONES, D.huron], pajaro: [D.PAJAROS, D.pajaro], peces: [D.PECES, D.pez], gallina: [D.GALLINAS, D.gallina], loro: [D.LOROS, D.loro], tortuga: [D.TORTUGAS, D.tortuga], gecko: [D.GECKOS, reptil('gecko')], dragon: [D.DRAGONES, reptil('dragon')], iguana: [D.IGUANAS, reptil('iguana')], camaleon: [D.CAMALEONES, D.camaleon], serpiente: [D.SERPIENTES, D.serpiente], erizo: [D.ERIZOS, D.erizo], petauro: [D.PETAUROS, D.petauro], ajolote: [D.AJOLOTES, D.ajolote], tarantula: [D.TARANTULAS, D.tarantula], cerdito: [D.CERDITOS, D.cerdito], caballo: [D.CABALLOS, D.caballo] };
const UNICOS = { fenec: D.fenec, capibara: D.capibara, lemur: D.lemur };
export const VISTA = '0 0 200 158';
/** Las luces y sombras que usan los dibujos. Van delante, dentro del mismo SVG. */
export const LUCES = DEFS.slice(DEFS.indexOf('<defs>'), DEFS.indexOf('</defs>') + 7);
const hechos = new Map();
export const hay = (especie, raza) => !!UNICOS[especie] || !!RAZAS[especie]?.[0][raza];
/** El dibujo de un animal. Si la raza no está, sale la primera de su especie. */
export function animal(especie, raza) {
  const clave = `${especie}:${raza}`, ya = hechos.get(clave);
  if (ya) return ya;
  const s = UNICOS[especie] ? UNICOS[especie]() : (([tabla, pinta]) => pinta(tabla[raza] ?? Object.values(tabla)[0]))(RAZAS[especie]);
  hechos.set(clave, s);
  return s;
}
