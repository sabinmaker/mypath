/** Servicio militar, dejar la escuela por dinero y justicia. A quien ya tiene más de 20 años no se le llama ahora al servicio militar. */
export function de23a24(mundo: any): any {
  const edad = mundo.anio - (mundo.personas[mundo.protagonistaId]?.nacimiento.anio ?? mundo.anio);
  mundo.datos.servicio = { estado: edad > 20 ? 'hecho' : null, actual: null, antes: null };
  mundo.datos.apuros = { fuera: null, ratos: null, tregua: 0, otros: {} };
  mundo.datos.justicia = { casos: [], siguiente: 1, enCurso: null, condena: null, antecedentes: [], historial: [], otros: {}, ajeno: null };
  return mundo;
}
