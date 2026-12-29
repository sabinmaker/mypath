import { madreDe, padreDe, persona, protagonista } from '../motor/consultas';
import type { Mundo } from '../motor/tipos';
import { comoLlamas } from './parentesco';
import { aqui, ciudadDe, escuelaDe, paisDe } from './lugar';
import { principal, valorCampana } from './redes';
import { FICHAS_RED } from '../datos/redes';

export const mayuscula = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

/** Una cantidad con el símbolo de donde vives ahora. La cantidad no se convierte nunca. */
export const enMoneda = (mundo: Mundo, n: number) => conSimbolo(n, paisDe(mundo).simbolo);
/** «300 – 900 €». */
export const entreMoneda = (mundo: Mundo, [a, b]: readonly [number, number]) => (a === b ? enMoneda(mundo, a) : `${conSimbolo(a, '').trim()} – ${enMoneda(mundo, b)}`);
export const conSimbolo = (n: number, simbolo: string) => `${Math.round(n).toLocaleString('es-ES', { useGrouping: 'always' } as Intl.NumberFormatOptions)}\u00a0${simbolo}`;
export const decimal = (n: number) => n.toLocaleString('es-ES', { maximumFractionDigits: 1 });

/** «por causas naturales», «a causa de un ictus». */
export const porCausa = (causa: string) => (causa === 'causas naturales' ? 'por causas naturales' : `a causa de ${causa}`);

/** Elige la forma de «[o|a]». */
export const segunGenero = (texto: string, sexo: string) => texto.replace(/\[([^|\]]*)\|([^\]]*)\]/g, segunSexo(sexo));

const segunSexo = (sexo: string) => (_: string, hombre: string, mujer: string) => (sexo === 'hombre' ? hombre : mujer);

/**
 * Completa las fichas: `{madre}` y `{padre}` («tu madre»), `{nombreMadre}`, `{nombrePadre}`, `{nombre}`,
 * `{ciudad}`, `{pais}` y `{persona}`. `{basica}` y `{superior}` son las etapas del instituto y `{dinero:300}`, un precio de España llevado a donde vives. `{red}` es tu cuenta con más gente y `{campana}`, lo que pagaría una marca. El género va con `[o|a]` para el protagonista y `<o|a>` para la otra persona.
 */
export function rellenar(texto: string, mundo: Mundo, personaId?: string, precisa = true): string {
  const yo = protagonista(mundo);
  // Puede haber dejado tu día a día mientras se escribía la nota.
  const otro = personaId ? (mundo.personas[personaId] ?? mundo.datos.pasado.gente[personaId]?.p ?? persona(mundo, personaId)) : null;
  const valores: Record<string, () => string | undefined> = {
    nombre: () => yo.nombre,
    ciudad: () => ciudadDe(mundo).nombre,
    pais: () => paisDe(mundo).nombre,
    basica: () => escuelaDe(mundo).basica[1],
    superior: () => escuelaDe(mundo).superior,
    madre: () => 'tu madre',
    padre: () => 'tu padre',
    nombreMadre: () => madreDe(mundo, yo)?.nombre ?? 'tu madre',
    nombrePadre: () => padreDe(mundo, yo)?.nombre ?? 'tu padre',
    persona: () => (personaId && mundo.personas[personaId] ? comoLlamas(mundo, personaId, precisa) : otro?.nombre),
    campana: () => enMoneda(mundo, valorCampana(mundo)),
    red: () => FICHAS_RED[principal(mundo)?.red ?? 'instagram'].nombre,
  };
  return texto
    .replace(/\[([^|\]]*)\|([^\]]*)\]/g, segunSexo(yo.sexo))
    .replace(/<([^|>]*)\|([^>]*)>/g, segunSexo(otro?.sexo ?? 'hombre'))
    .replace(/\{dinero:(\d+)\}/g, (_, n: string) => enMoneda(mundo, aqui(mundo, Number(n))))
    .replace(/\{(\w+)\}/g, (_, clave: string) => {
      const valor = valores[clave]?.();
      if (!valor) throw new Error(`Dato desconocido en un texto: {${clave}}`);
      return valor;
    })
    // «De el asma» y «a el examen» se contraen; los nombres propios con artículo, como El Salvador, no.
    .replace(/(?<=\s)(de|a) el (?=\S)/g, (_, x: string) => (x === 'de' ? 'del ' : 'al '))
    // Mayúscula al empezar cada frase.
    .replace(/(^[¿¡«]?|[.?!] [¿¡«]?)(\p{Ll})/gu, (_, antes: string, letra: string) => antes + letra.toUpperCase());
}
