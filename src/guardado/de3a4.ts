import { Azar } from '../motor/azar';

/** [oficio, sueldo de entrada, titulación]. Solo oficios corrientes: basta para dar un pasado creíble. */
const SIN_TITULO: [string, number][] = [['dependiente', 17_300], ['camarero', 17_500], ['operario', 18_500], ['peon', 18_200], ['limpiador', 17_100], ['mozo', 17_600], ['cuidador', 17_200]];
const CON_TITULO: [string, number, string, 'medio' | 'superior' | 'grado'][] = [
  ['administrativo', 18_500, 'gestion', 'medio'], ['mecanico', 19_500, 'vehiculos', 'medio'], ['electricista', 20_500, 'electricidad', 'medio'], ['peluquero', 17_500, 'peluqueria', 'medio'],
  ['auxiliarEnfermeria', 18_800, 'auxiliar', 'medio'], ['contable', 23_500, 'finanzas', 'superior'], ['programador', 25_000, 'web', 'superior'], ['mantenimiento', 24_500, 'mecatronica', 'superior'],
  ['enfermero', 30_000, 'enfermeria', 'grado'], ['maestroPrivado', 26_500, 'magisterio', 'grado'], ['banca', 26_000, 'ade', 'grado'], ['asesorJuridico', 20_500, 'derecho', 'grado'], ['ingeniero', 30_500, 'industrial', 'grado'],
];

/**
 * Estudios, trabajo y dinero. Da a cada persona unos estudios y un oficio acordes con su edad y su carácter, y al protagonista
 * la etapa que le toca. Es independiente del resto del juego a propósito: debe seguir igual aunque los sistemas cambien.
 */
export function de3a4(mundo: any): any {
  const azar = new Azar(mundo);
  const { datos, personas, anio } = mundo;
  const yo = personas[mundo.protagonistaId];
  const acotar = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

  /** Decide estudios y oficio según la inteligencia, la disciplina y la suerte. */
  const camino = (id: string) => {
    const { potencial } = datos.caracter[id];
    const n = potencial.inteligencia * 0.6 + potencial.disciplina * 0.4 + azar.normal(11);
    if (n < 45) return { nivel: n < 34 ? 'sin' : 'eso', titulos: [] as string[], fin: 16, oficio: azar.elegir(SIN_TITULO) };
    const nivel = n < 52 ? 'medio' : n < 57 ? 'superior' : 'grado';
    const oficio = azar.elegir(CON_TITULO.filter((o) => o[3] === nivel));
    return { nivel, titulos: [oficio[2]], fin: { medio: 18, superior: 20, grado: 22 }[nivel], oficio };
  };

  const de: any = {};
  for (const p of Object.values<any>(personas)) {
    const edad = p.fallecimiento?.edad ?? anio - p.nacimiento.anio;
    if (p.id === yo.id || edad < 16) continue;
    const { oficio, ...plan } = camino(p.id);
    const sueldo = Math.round(oficio[1] * (1 + acotar(edad - plan.fin, 0, 30) * 0.008));
    de[p.id] = {
      plan,
      empleo: edad < plan.fin ? null : {
        estado: edad >= 67 ? 'jubilado' : azar.ocurre(0.1) ? 'paro' : 'trabaja', oficio: oficio[0], puesto: 0,
        sueldo: edad >= 67 ? Math.max(13_100, Math.round(sueldo * 0.8)) : sueldo, desde: anio - Math.floor(acotar(edad - plan.fin, 0, 45) / 2),
      },
    };
  }
  datos.ocupaciones = { de, paroPais: 12 };

  const edad = yo.fallecimiento?.edad ?? anio - yo.nacimiento.anio;
  const nacido = yo.nacimiento.anio;
  const nota = Math.round(acotar(3.2 + datos.caracter[yo.id].potencial.inteligencia * 0.055, 5, 9.6) * 10) / 10;
  const suyo = camino(yo.id);
  const logros: any[] = [];
  const lograr = (id: string, aLos: number) => { if (edad >= aLos) logros.push({ id, nota, anio: nacido + aLos }); };
  lograr('primaria', 12);
  if (suyo.nivel !== 'sin' || edad < 18) lograr('eso', 16);
  if (edad >= 18 && (suyo.nivel === 'superior' || suyo.nivel === 'grado')) lograr('bach', 18);
  for (const t of suyo.titulos) lograr(t, suyo.fin);

  const curso = (etapa: string, inicio: number, de: number) => ({
    etapa, anio: edad - inicio + 1, de, notas: etapa === 'infantil' ? [] : Array(edad - inicio).fill(nota), repetidos: 0,
    centro: { nombre: `${etapa === 'eso' || etapa === 'bach' ? 'Instituto' : 'Colegio'} Alameda`, tipo: 'publico' }, beca: false,
  });
  const viva = !yo.fallecimiento;
  datos.estudios = {
    curso: !viva || edad < 3 ? null : edad < 6 ? curso('infantil', 3, 3) : edad < 12 ? curso('primaria', 6, 6) : edad < 16 ? curso('eso', 12, 4) : edad < 18 ? curso('bach', 16, 2) : null,
    esfuerzo: 'normal', logros, dejados: [], acceso: logros.some((l) => l.id === 'bach') ? Math.round(acotar(nota * 1.25, 5, 13) * 10) / 10 : null,
  };

  const empieza = Math.max(18, suyo.fin), anios = acotar(Math.min(edad, 67) - empieza, 0, 49);
  const sueldo = Math.round(suyo.oficio[1] * (1 + Math.min(30, anios) * 0.008));
  const trabaja = viva && anios > 0 && edad < 67;
  const pension = Math.round(acotar(sueldo * 0.85, 13_100, 47_000));
  const puesto = { oficio: suyo.oficio[0], puesto: 0, empresa: 'Grupo Alameda' };
  datos.trabajo = {
    empleo: trabaja ? { ...puesto, sueldo, jornada: 'completa', desde: nacido + empieza, puestoDesde: nacido + empieza, rendimiento: 55, fijo: true } : null,
    esfuerzo: 'normal', ofertas: [], siguienteOferta: 1, entrevistas: 0, gestion: null,
    experiencia: anios > 0 ? { [puesto.oficio]: anios } : {}, cotizados: anios, cotizadosParo: Math.min(6, anios), bases: Array(Math.min(25, anios)).fill(sueldo), paro: null,
    jubilacion: edad >= 67 ? { desde: nacido + 67, pension } : null,
    historial: anios > 0 && !trabaja ? [{ ...puesto, desde: nacido + empieza, hasta: Math.min(anio, nacido + 67) }] : [],
  };

  const pareja = datos.parejas.find((x: any) => x.hasta === null && (x.a === yo.id || x.b === yo.id));
  const conPadres = yo.progenitores.some((id: string) => !personas[id].fallecimiento);
  datos.dinero = {
    efectivo: anios * 1500, prestamos: [], nivel: 'normal', movimientos: [], impuestos: 0, cuentas: null, historial: [], insolvencia: null,
    vivienda: (pareja && pareja.tipo !== 'noviazgo') || (edad >= 28 && trabaja) || (edad >= 28 && !conPadres) ? 'alquiler' : 'familia',
  };
  return mundo;
}
