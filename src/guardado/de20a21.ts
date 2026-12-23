/** Llegan las redes sociales y la popularidad. Quien ya vivía de crear contenido conserva a su público en una cuenta. */
export function de20a21(mundo: any): any {
  const { autonomo, sucesos } = mundo.datos, a = autonomo.actual, yo = mundo.personas[mundo.protagonistaId];
  mundo.datos.popularidad = { de: {}, hito: 0 };
  mundo.datos.redes = { cuentas: [], creadores: {}, tendencias: [], disponibles: [] };
  // Una propuesta a medias de vivir de los vídeos ya no se puede aceptar sin una cuenta.
  const caduca = (d: any) => d?.origen === 'ocio' && d.sucesoId === 'oficio:creador';
  if (caduca(sucesos.pendiente)) sucesos.pendiente = sucesos.cola.shift() ?? null;
  sucesos.cola = sucesos.cola.filter((d: any) => !caduca(d));
  if (a?.id !== 'creador' || yo.fallecimiento) return mundo;
  const seguidores = Math.round(10 ** (3 + a.clientes / 40)), anios = Math.max(1, mundo.anio - a.desde), publicaciones = 8 + anios * 8;
  const usuario = yo.nombre.normalize('NFD').replace(/[^a-zA-Z]/g, '').toLowerCase().slice(0, 18);
  mundo.datos.redes.cuentas.push({
    red: 'youtube', usuario: `${usuario}.tv`, nombre: yo.nombre, foto: { que: 'retrato', color: 0 }, desde: a.desde, seguidores, pago: 0, verificada: null, ultima: mundo.anio, renombrada: null, gancho: 1,
    hito: [1_000_000, 100_000, 10_000, 1000].find((n) => seguidores >= n) ?? 0, total: { publicaciones, vistas: publicaciones * seguidores, ingresos: 0 }, anio: { publicaciones: 0, vistas: 0, ingresos: 0, empezo: seguidores }, historial: [], publicaciones: [],
  });
  return mundo;
}
