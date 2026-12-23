/** De qué poblaciones viene cada forma base, según la cultura. Solo sirve para completar partidas antiguas. */
const EUROPEA: Record<string, string> = {
  inglesa: 'britanica', irlandesa: 'britanica', afroamericana: 'britanica', nordica: 'nordica', finesa: 'nordica', alemana: 'centroeuropea', neerlandesa: 'centroeuropea', francesa: 'centroeuropea', hungara: 'centroeuropea',
  polaca: 'eslava', checa: 'eslava', rusa: 'eslava', ucraniana: 'eslava', baltica: 'eslava', rumana: 'balcanica', balcanica: 'balcanica', bulgara: 'balcanica', albanesa: 'balcanica', turca: 'anatolia', arabe: 'magrebi', hebrea: 'levantina', persa: 'persa', india: 'surasiaNorte', musulmanaAsia: 'surasiaNorte', etiope: 'cuerno',
};
const AFRICANA: Record<string, string> = { suajili: 'africaOriental', surafricana: 'africaAustral', africanaLusa: 'africaCentral', congolesa: 'africaCentral', etiope: 'cuerno', india: 'surasiaSur', musulmanaAsia: 'surasiaSur', pacifica: 'papua', arabe: 'saheliana' };
const ASIATICA: Record<string, string> = {
  latina: 'mesoamericana', rioplatense: 'andina', caribena: 'mesoamericana', brasilena: 'amazonica', japonesa: 'japonesa', coreana: 'coreana', vietnamita: 'indochina', tailandesa: 'tailandesa', jemer: 'tailandesa', indonesia: 'malaya', filipina: 'filipina',
  esteparia: 'mongola', rusa: 'centroasiatica', turca: 'centroasiatica', india: 'himalaya', musulmanaAsia: 'himalaya', pacifica: 'polinesia', persa: 'centroasiatica',
};

/** Raíces, genes y altura. Las caras no cambian: solo se añade lo que faltaba, sin azar para que salga siempre igual. */
export function de9a10(mundo: any): any {
  const { aspecto } = mundo.datos;
  for (const [id, p] of Object.entries<any>(mundo.personas)) {
    const a = aspecto[id];
    if (!a) continue;
    const cultura = p.cultura ?? 'espanola', raices: Record<string, number> = {};
    [EUROPEA[cultura] ?? 'mediterranea', AFRICANA[cultura] ?? 'africaOccidental', ASIATICA[cultura] ?? 'hanNorte'].forEach((r, i) => { if (a.origen[i] > 0) raices[r] = (raices[r] ?? 0) + a.origen[i]; });
    // Alguna suma antigua se desviaba uno por el redondeo.
    const mayor = Object.keys(raices).sort((x, y) => raices[y]! - raices[x]!)[0]!;
    raices[mayor] = raices[mayor]! + 100 - Object.values(raices).reduce((n, x) => n + x, 0);
    a.raices = raices;
    // Los tintes no se heredan.
    const natural = ['platino', 'plateado', 'rojo', 'rosa', 'morado', 'azulTinte', 'turquesa', 'verdeTinte'].includes(a.pelo) ? 'castanoOscuro' : a.pelo;
    a.genes = { pelo: [natural, natural], ojos: [a.ojos, a.ojos] };
    const padres = p.adoptado ? [] : p.progenitores.map((x: string) => ({ a: aspecto[x], mujer: mundo.personas[x]?.sexo === 'mujer' })).filter((x: any) => x.a?.altura);
    const media = (a.origen[0] * 176 + a.origen[1] * 171 + a.origen[2] * 169) / 100, propio = ((a.semilla % 101) + ((a.semilla >> 5) % 101) - 100) / 100;
    const alto = padres.length === 2 ? padres.reduce((n: number, x: any) => n + (x.mujer ? x.a.altura / 0.927 : x.a.altura) / 2, 0) + propio * 9 : media + propio * 14;
    a.altura = Math.round(alto * (p.sexo === 'mujer' ? 0.927 : 1));
  }
  return mundo;
}
