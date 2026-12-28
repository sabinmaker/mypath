import { famaInicial } from '../sistemas/fama';
import { graciaPorRasgos, propio } from '../sistemas/caracter';
import { escenaInicial } from '../sistemas/vocacion';
import { CINTURONES } from '../datos/variantes';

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

/** El arte pasa a tener su propia carrera, los instrumentos su barra y las artes marciales sus cinturones. */
function artes(mundo: any) {
  const d = mundo.datos, e: any = escenaInicial(), { ocio, obras } = d, yo = mundo.protagonistaId, musica = d.caracter[yo]?.habilidades.musica ?? 0;
  d.escena = e;
  for (const o of obras.hechas) e.dedicado[o.arte] ??= o.anio;
  if (d.autonomo.actual?.id === 'musico') { e.dedicado.musico ??= d.autonomo.actual.desde; d.autonomo.actual = null; }
  d.autonomo.antes = d.autonomo.antes.filter((x: any) => x.id !== 'musico');
  e.preguntado = Object.keys(e.dedicado);
  const suyas = obras.hechas.filter((o: any) => o.arte === 'artista'), de = (t: string) => suyas.filter((o: any) => o.tipo === t).length, p = e.pintor;
  if (suyas.length) {
    Object.assign(p, { nombre: Math.min(85, suyas.length * 7), exposiciones: de('exposicion'), museos: de('museo'), vendidos: suyas.length, ultimo: suyas.at(-1).anio });
    p.escalon = p.nombre >= 80 && p.museos ? 3 : p.nombre >= 45 && p.exposiciones >= 3 ? 2 : p.nombre >= 10 ? 1 : 0;
    for (let i = 1; i <= p.escalon; i++) p.desde[i] = suyas[Math.min(suyas.length - 1, i * 2)].anio;
  }
  ocio.cinturones = {};
  if (ocio.anios.musica) { ocio.niveles['musica:guitarra'] = musica; ocio.anios['musica:guitarra'] = ocio.anios.musica; }
  for (const [id, f] of Object.entries(CINTURONES)) if (ocio.niveles[id]) {
    const grado = Math.min(f.grados.length - 1, Math.floor((ocio.niveles[id] / 76) * (f.grados.length - 1))), anios = Math.max(grado, ocio.anios[id] ?? 0);
    ocio.cinturones[id] = { grado, dan: 0, barra: 0, anios: Array.from({ length: grado + 1 }, (_, i) => mundo.anio - Math.round(anios * (1 - i / Math.max(1, grado)))) };
  }
  const q = d.sucesos.pendiente;
  if (q?.origen === 'ocio' && q.sucesoId === 'oficio:musico') Object.assign(q, { origen: 'escena', sucesoId: 'musico' });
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
  artes(mundo);
  return mundo;
}
