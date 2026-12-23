/**
 * Motor central. La energía sustituye a los huecos de tiempo libre, y aparecen la suerte, la reputación, las noticias, el registro
 * de decisiones y el resumen del año. Nadie pierde nada.
 * Es independiente del resto del juego a propósito: debe seguir igual aunque los sistemas cambien.
 */
export function de6a7(mundo: any): any {
  const { datos, anio, protagonistaId } = mundo;
  const { anio: ultimo, usados = 0, hecho = [], ...ocio } = datos.ocio;
  const deEsteAnio = ultimo === anio;
  // Cada hueco ya gastado equivale a unos quince puntos.
  const veces: Record<string, number> = {};
  if (deEsteAnio) for (const h of hecho as string[]) veces[h.includes(':') ? h : `aficion:${h}`] = 1;
  for (const m of datos.mascotas.tuyas) if (m.mimada === anio) veces[`mimar:${m.id}`] = 1;
  if (datos.vinculos.ultimoIntento === anio) veces.conocer = 1;
  datos.ocio = ocio;
  datos.energia = { valor: Math.max(10, 75 - (deEsteAnio ? usados * 15 : 0)), motivos: [], veces };

  datos.suerte = { vida: 0, racha: 0 };
  datos.reputacion = { valor: 50 };
  datos.noticias = { activas: [], vistas: {} };
  const s = datos.sucesos;
  datos.sucesos = { ...s, desde: Object.fromEntries(s.huellas.map((h: string) => [h, anio])), registro: [], futuro: [], enActividades: 0 };
  // El primer resumen llegará al terminar el próximo año, comparado con ahora.
  const cercania: Record<string, number> = {};
  for (const [id, v] of Object.entries<any>(datos.vinculos.con)) if (!mundo.personas[id].fallecimiento) cercania[id] = Math.round(v.cercania);
  datos.resumen = {
    foto: {
      salud: Math.round(datos.salud[protagonistaId]?.valor ?? 0), felicidad: Math.round(datos.animo[protagonistaId]?.valor ?? 0),
      energia: datos.energia.valor, reputacion: 50, patrimonio: datos.dinero.efectivo, suerte: 0, cercania,
    },
    ultimo: null,
  };
  return mundo;
}
