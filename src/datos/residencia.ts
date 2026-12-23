/** Todos los valores de las mudanzas y los permisos, juntos para poder ajustarlos. */
export const MUDANZA = {
  /** Transporte, billetes y papeles, en precios de España. Cada acompañante suma una parte. */
  coste: { mismo: 650, cerca: 1700, lejos: 3300 },
  porPersona: 0.45,
  energia: { mismo: 15, cerca: 25, lejos: 32 },
  /** Cercanía que hace falta para que tu pareja lo deje todo y se vaya contigo. */
  pareja: { mismo: 48, cerca: 60, lejos: 66 },
  /** Si vuelve a su país, le cuesta mucho menos. */
  vuelve: -22,
  energiaBuscar: 8,
  buscarPorAnio: 3,
};
export const PERMISOS = {
  /** Años de residencia para el permiso permanente, y margen para arreglar los papeles. */
  permanente: 5,
  margen: 2,
  /** Gastos de un año en el destino que hay que tener ahorrados, según lo exigente que sea el país. */
  ahorros: [0, 1.5, 2.5, 4],
  ahorrosMinimos: 0.6,
  edadEstudios: 35,
  /** Nivel del idioma, de 0 a 100. */
  idiomaTrabajo: [0, 0, 15, 30],
  idiomaEstudios: 30,
  idiomaNacionalidad: 50,
  idiomaRegulado: 60,
  /** Entre países hispanohablantes, la nacionalidad española se pide antes. */
  hispanosEnEspana: 2,
  tasaNacionalidad: 140,
};
export type Via = 'libre' | 'trabajo' | 'estudios' | 'familia' | 'ahorros' | 'asilo' | 'permanente';
export const VIAS: Record<Via, { nombre: string; explica: string }> = {
  libre: { nombre: 'Libre', explica: 'Puedes vivir y trabajar sin pedir permiso.' },
  trabajo: { nombre: 'Permiso de trabajo', explica: 'Vale mientras trabajes o cobres el paro.' },
  estudios: { nombre: 'Permiso de estudios', explica: 'Vale mientras estudies y dos años más para encontrar trabajo.' },
  familia: { nombre: 'Permiso por tu pareja', explica: 'Vale mientras sigáis juntos.' },
  ahorros: { nombre: 'Permiso por ahorros', explica: 'Vale mientras puedas mantenerte.' },
  asilo: { nombre: 'Asilo', explica: 'Protección para quien no puede vivir con normalidad en su país.' },
  permanente: { nombre: 'Residencia permanente', explica: 'Ya no depende de tu trabajo ni de nadie.' },
};
