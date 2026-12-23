import { Azar } from '../motor/azar';

/**
 * Retratos realistas. Traduce el aspecto dibujado (números de 0 a 7) al nuevo, conservando lo que ya se veía:
 * piel, pelo, ojos, rizo, peinado y barba. Los rasgos que no existían se sortean y pasan de padres a hijos.
 * Es independiente del resto del juego a propósito: debe seguir igual aunque los sistemas cambien.
 */
export function de2a3(mundo: any): any {
  const azar = new Azar(mundo);
  const acotar = (n: number, min: number, max: number) => Math.round(Math.min(max, Math.max(min, n))) || 0;
  const uno = <T>(lista: T[], i: number) => lista[Math.min(lista.length - 1, Math.max(0, i | 0))]!;
  const viejo = mundo.datos.aspecto, nuevo: any = {};
  const gente = Object.values<any>(mundo.personas).filter((p) => viejo[p.id]).sort((a, b) => a.nacimiento.anio - b.nacimiento.anio);

  for (const p of gente) {
    const v = viejo[p.id];
    const [a, b] = p.progenitores.map((id: string) => nuevo[id]);
    nuevo[p.id] = {
      origen: a && b ? a.origen.map((x: number, i: number) => Math.round((x + b.origen[i]) / 2)) : v.piel >= 5 ? [30, 70, 0] : v.piel >= 3 ? [80, 20, 0] : [100, 0, 0],
      piel: uno([8, 16, 28, 42, 56, 68, 82, 94], v.piel),
      pelo: uno(['negro', 'castanoOscuro', 'castano', 'rubio', 'pelirrojo'], v.pelo),
      ojos: uno(['marron', 'avellana', 'azul', 'verde'], v.ojos),
      rizo: acotar(v.rizo, 0, 3),
      peinado: uno(p.sexo === 'mujer' ? ['largaLado', 'melenita', 'cola', 'pixie'] : ['corto', 'degradado', 'tupe', 'cortina'], v.peinado),
      barba: uno(['afeitado', 'bigote', 'corta'], v.barba),
      ceja: a && azar.ocurre(0.8) ? (b && azar.ocurre(0.5) ? b : a).ceja : azar.entero(0, 11),
      rasgos: Array.from({ length: 27 }, (_, i) => {
        if (!a || !b) return acotar(azar.normal(42), -100, 100);
        const t = 0.5 + azar.normal(0.32);
        return acotar(a.rasgos[i] * t + b.rasgos[i] * (1 - t) + azar.normal(17), -100, 100);
      }),
      peso: acotar(azar.normal(32), -80, 100),
      calvicie: v.calvicie,
      pecas: v.piel < 2 && azar.ocurre(0.25) ? azar.entero(25, 100) : 0,
      gafas: azar.ocurre(0.2) ? azar.entero(1, 4) : 0,
      semilla: azar.entero(0, 1e6),
    };
  }
  mundo.datos.aspecto = nuevo;
  return mundo;
}
