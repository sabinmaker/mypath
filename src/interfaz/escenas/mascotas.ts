/** Cada animal con el aspecto de su raza, de cuerpo entero. Los dibujos están en `src/dibujos/animales`. */
import type { Especie } from '../../datos/mascotas';
import { animal, LUCES, VISTA } from '../../dibujos/animales/index.mjs';
import type { Luces } from './realce';

export const VISTA_MASCOTA = VISTA;
export const LUZ_MASCOTA: Luces = { luces: LUCES };
export const dibujoMascota = (especie: Especie, raza = '') => animal(especie, raza);
