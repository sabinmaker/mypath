import { PAISES } from '../datos/paises';
import { VIAJES } from '../datos/viajes';

const RAZA: Record<string, string> = { perro: 'Mestizo', gato: 'Común europeo', conejo: 'Enano', pajaro: 'Canario', hamster: 'Sirio', tortuga: 'De tierra', peces: 'Guppys' };
const VIDA: Record<string, number> = { perro: 14, gato: 17, conejo: 9, pajaro: 9, hamster: 3, tortuga: 40, peces: 5 };
const CARACTER = ['juguetona', 'tranquila', 'miedosa', 'independiente', 'cariñosa', 'traviesa', 'glotona', 'protectora', 'curiosa'];

/** Los viajes pasan a guardarse por país, y cada mascota tiene su salud, su raza y su forma de ser. */
export function de19a20(mundo: any): any {
  const { ocio, energia, mascotas } = mundo.datos;
  const donde = (id: string) => { const v = VIAJES.find((x) => x.id === id); return { lugar: v?.nombre ?? id, paisId: PAISES.find((p) => p.nombre === v?.pais)?.id ?? 'es' }; };
  ocio.viajes = ocio.viajes.map((v: any) => ({ ...donde(v.id), anio: v.anio, con: Array.isArray(v.con) ? v.con : v.con ? [v.con] : [] }));
  for (const clave of Object.keys(energia.veces)) {
    if (clave.startsWith('viaje:')) { energia.veces[`viaje:${donde(clave.slice(6)).paisId}`] = 1; delete energia.veces[clave]; }
    if (clave.startsWith('mimar:')) { energia.veces[`mascota:jugar:${clave.slice(6)}`] = 1; delete energia.veces[clave]; }
  }
  mascotas.tuyas = mascotas.tuyas.map((m: any) => {
    const vida = VIDA[m.especie]! + (m.id % 3) - 1, vejez = m.edad / vida;
    return { id: m.id, especie: m.especie, raza: RAZA[m.especie], nombre: m.nombre, sexo: m.id % 2 ? 'hembra' : 'macho', edad: m.edad, personalidad: CARACTER[(m.id * 5 + m.nombre.length) % CARACTER.length], salud: Math.round(Math.max(35, 88 - vejez * 30)), bienestar: Math.round(45 + m.carino * 0.35), carino: m.carino, vida: Math.max(vida, m.edad + 1), origen: 'encontrada' };
  });
  return mundo;
}
