import { Azar } from '../motor/azar';

const NOMBRES = ['Luna', 'Coco', 'Nala', 'Max', 'Kira', 'Thor', 'Toby', 'Canela', 'Bruno', 'Trufa'];
/** Sucesos que ahora decide el sistema de enfermedades. */
const RETIRADOS = ['otitis', 'varicela', 'brazo-roto', 'perro-muere', 'espalda', 'gripe', 'tension', 'bulto', 'cadera', 'revision'];

/**
 * Salud y actividades. Lo que antes eran huellas (fumar, hacer deporte, tener perro) pasa a ser un hábito, una dependencia o una
 * mascota. Es independiente del resto del juego a propósito: debe seguir igual aunque los sistemas cambien.
 */
export function de4a5(mundo: any): any {
  const azar = new Azar(mundo);
  const { datos, anio } = mundo;
  const yo = mundo.personas[mundo.protagonistaId];
  const { sucesos } = datos;
  const tenia = (h: string) => sucesos.huellas.includes(h);

  datos.habitos = {
    grado: { ejercicio: tenia('deporte') ? 2 : tenia('sedentario') ? 0 : 1, comida: 1, sueno: 1 },
    adicciones: tenia('fumador') ? { tabaco: 50 } : {}, dejadas: {}, intentos: {},
  };
  datos.mascotas = {
    tuyas: tenia('perro') ? [{ id: 1, especie: 'perro', nombre: azar.elegir(NOMBRES), edad: azar.entero(1, 7), carino: 65 }] : [],
    recordadas: [], siguiente: 2, permiso: null,
  };
  datos.enfermedades = { de: {}, baja: 0, incapaz: 0, ultimaRevision: null, cuidados: {} };

  // Los niveles que ya se tenían no se celebran de nuevo.
  const { habilidades, practicas } = datos.caracter[yo.id];
  const logros = Object.entries<number>(habilidades).flatMap(([aficion, n]) => [25, 50, 75].filter((x) => n >= x).map((nivel) => ({ aficion, nivel, anio })));
  datos.ocio = { anio, usados: 0, hecho: [], niveles: {}, anios: { ...practicas }, logros, viajes: [] };

  sucesos.huellas = sucesos.huellas.filter((h: string) => !['perro', 'fumador', 'deporte', 'sedentario'].includes(h));
  if (sucesos.pendiente && RETIRADOS.includes(sucesos.pendiente.sucesoId)) sucesos.pendiente = null;
  return mundo;
}
