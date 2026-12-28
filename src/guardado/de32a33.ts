import { famaInicial } from '../sistemas/fama';
import { graciaPorRasgos, propio } from '../sistemas/caracter';

const ANTES = ['inteligencia', 'carisma', 'disciplina', 'creatividad', 'fisico', 'social'];
const DONES = ['musica', 'deporte', 'dibujo', 'cocina', 'escritura', 'manualidades', 'teatro', 'intelecto', 'social', 'negocios', 'liderazgo', 'ingenio'];
const TALENTO_DE: Record<string, string> = { musica: 'musica', deporte: 'deporte', dibujo: 'arte', cocina: 'cocina', escritura: 'escritura', teatro: 'actuacion', intelecto: 'estudios' };
const entre = (n: number) => Math.round(Math.min(99, Math.max(3, n)) * 10) / 10;

/** Las habilidades sociales pasan al carisma, entra el humor y queda, como mucho, un talento por persona. */
function caracter(c: any, desde: number) {
  const gracia = graciaPorRasgos(c.rasgos) + propio(c.huella, 'humor') * 16;
  for (const x of [c.atributos, c.potencial]) {
    x.humor = entre(x.carisma * 0.45 + x.social * 0.25 + x.creatividad * 0.3 + gracia);
    x.carisma = entre(Math.max(x.carisma, x.carisma * 0.6 + x.social * 0.4));
    delete x.social;
  }
  if (c.usado) delete c.usado.social;
  const [mejor, cuanto] = Object.keys(TALENTO_DE).map((h) => [h, c.talentos[h] ?? 0] as const).sort((a, b) => b[1] - a[1])[0]!;
  c.talento = cuanto >= desde ? TALENTO_DE[mejor] : null;
  delete c.talentos; delete c.practicas; delete c.descubiertos;
}

export function de32a33(mundo: any): any {
  for (const [id, c] of Object.entries<any>(mundo.datos.caracter)) caracter(c, id === mundo.protagonistaId ? 82 : 91);
  const lista = (claves: string[], x: number[]) => Object.fromEntries(claves.map((k, i) => [k, x[i]]));
  for (const r of Object.values<any>(mundo.datos.pasado?.gente ?? {})) if (r.detalle) {
    const d = JSON.parse(r.detalle.replaceAll('~', '"')), c = d.c;
    c.atributos = lista(ANTES, c.atributos); c.potencial = lista(ANTES, c.potencial); c.talentos = lista(DONES, c.talentos);
    caracter(c, 91);
    for (const k of ['atributos', 'potencial']) c[k] = [...ANTES.slice(0, 5), 'humor'].map((a) => c[k][a]);
    r.detalle = JSON.stringify(d).replaceAll('"', '~');
  }
  mundo.datos.fama = famaInicial();
  return mundo;
}
