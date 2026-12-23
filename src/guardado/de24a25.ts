/** Despedidas, vida de colegio, citas, casino, y robos con cómplice y botín. */
export function de24a25(mundo: any): any {
  mundo.datos.despedidas = { tumbas: {}, disputa: null };
  mundo.datos.colegio = { grupo: null, acoso: null, haces: null, faltas: 0, expulsiones: 0, baile: null };
  mundo.datos.citas = { perfil: null, ven: [], coinciden: [], cita: null, aviso: null };
  mundo.datos.casino = { mano: null, tirada: null, saldo: 0, jugadas: 0 };
  Object.assign(mundo.datos.justicia, { golpe: null, botin: [], golpes: 0 });
  return mundo;
}
