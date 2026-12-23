/** Idiomas parecidos entre sí: se aprenden antes si ya se habla uno del grupo. */
const GRUPOS = [
  ['español', 'portugués', 'italiano', 'francés', 'rumano', 'catalán'],
  ['inglés', 'alemán', 'neerlandés', 'sueco', 'danés', 'noruego', 'islandés'],
  ['ruso', 'ucraniano', 'polaco', 'checo', 'eslovaco', 'búlgaro', 'serbio', 'croata', 'bosnio', 'esloveno', 'macedonio'],
  ['hindi', 'urdu', 'bengalí', 'nepalí', 'cingalés', 'maldivo'],
  ['indonesio', 'malayo', 'filipino'],
  ['turco', 'kazajo', 'azerí', 'uzbeko', 'turkmeno', 'kirguís'],
  ['persa', 'tayiko'],
  ['tailandés', 'lao'],
  ['amhárico', 'tigriña'],
];
export const parecidos = (a: string, b: string) => a !== b && GRUPOS.some((g) => g.includes(a) && g.includes(b));
export const nivelIdioma = (n: number) => (n >= 95 ? 'Lo hablas como cualquiera' : n >= 75 ? 'Lo hablas con soltura' : n >= 50 ? 'Te defiendes bien' : n >= 25 ? 'Te haces entender' : n >= 8 ? 'Sabes cuatro frases' : 'No lo hablas');
