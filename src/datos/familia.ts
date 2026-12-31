import type { Habilidad } from './caracter';

/** Valores, bodas, adopción y crianza. Aquí solo hay datos. */
export type Valor = 'familia' | 'carrera' | 'libertad' | 'dinero' | 'tranquilidad';
export const VALORES: Record<Valor, { nombre: string; quiere: string; rasgos: string[]; choca: Valor }> = {
  familia: { nombre: 'los suyos', quiere: 'tener cerca a los suyos', rasgos: ['leal', 'generoso', 'responsable'], choca: 'carrera' },
  carrera: { nombre: 'su trabajo', quiere: 'llegar lejos en su trabajo', rasgos: ['ambicioso', 'trabajador', 'competitivo'], choca: 'familia' },
  libertad: { nombre: 'su libertad', quiere: 'ver mundo sin dar explicaciones', rasgos: ['valiente', 'impulsivo', 'creativo', 'curioso'], choca: 'tranquilidad' },
  dinero: { nombre: 'vivir sin apuros', quiere: 'no volver a mirar un precio', rasgos: ['egoista', 'prudente', 'desconfiado'], choca: 'libertad' },
  tranquilidad: { nombre: 'vivir en calma', quiere: 'una vida tranquila', rasgos: ['tranquilo', 'paciente', 'introvertido', 'perezoso'], choca: 'dinero' },
};
export const OBJETIVOS: Record<Habilidad, string> = {
  musica: 'vivir de la música', deporte: 'competir de verdad', dibujo: 'dedicarse al arte', cocina: 'abrir su propio restaurante', escritura: 'publicar un libro', manualidades: 'tener su propio taller',
  teatro: 'subirse a un escenario', intelecto: 'dedicarse a la ciencia', social: 'ayudar a la gente', negocios: 'montar un negocio', liderazgo: 'mandar algún día', ingenio: 'inventar algo que funcione',
};

// ---------- Boda ----------
export const ESTILOS_BODA = {
  sencilla: { nombre: 'Sencilla', cubierto: 32, lugar: 0.6, extra: 250 },
  tradicional: { nombre: 'Tradicional', cubierto: 85, lugar: 1, extra: 2200 },
  lujosa: { nombre: 'Lujosa', cubierto: 190, lugar: 1.8, extra: 9000 },
} as const;
export const LUGARES_BODA = {
  ayuntamiento: { nombre: 'Ayuntamiento', en: 'en el ayuntamiento', precio: 80 }, iglesia: { nombre: 'Iglesia', en: 'en una iglesia', precio: 250 },
  finca: { nombre: 'Finca', en: 'en una finca', precio: 2400 }, hotel: { nombre: 'Hotel', en: 'en un hotel', precio: 2800 }, playa: { nombre: 'Playa', en: 'en la playa', precio: 1200 },
  jardin: { nombre: 'Jardín', en: 'en un jardín', precio: 900 }, castillo: { nombre: 'Castillo', en: 'en un castillo', precio: 6500 }, restaurante: { nombre: 'Restaurante', en: 'en un restaurante', precio: 500 },
} as const;
export const TIPOS_BODA = {
  civil: { nombre: 'Ceremonia civil', como: 'una ceremonia civil', precio: 60 }, religiosa: { nombre: 'Ceremonia religiosa', como: 'una ceremonia religiosa', precio: 200 },
  simbolica: { nombre: 'Ceremonia simbólica', como: 'una ceremonia a vuestra manera', precio: 350 }, finde: { nombre: 'Fin de semana entero', como: 'una fiesta de tres días', precio: 2600 },
} as const;
export const INVITADOS = [2, 12, 40, 90, 180, 300, 500] as const;
export type EstiloBoda = keyof typeof ESTILOS_BODA;
export type LugarBoda = keyof typeof LUGARES_BODA;
export type TipoBoda = keyof typeof TIPOS_BODA;
export type Regimen = 'compartidos' | 'separacion' | 'mixto';
export const REGIMENES: Record<Regimen, { nombre: string; detalle: string; parte: number }> = {
  compartidos: { nombre: 'Bienes compartidos', detalle: 'Lo que ganéis desde la boda es de los dos.', parte: 1 },
  separacion: { nombre: 'Separación de bienes', detalle: 'Cada cual conserva lo suyo.', parte: 0 },
  mixto: { nombre: 'Régimen mixto', detalle: 'Cada cual lleva lo suyo, pero al separaros se compensa la mitad de la diferencia.', parte: 0.5 },
};
export interface PlanBoda { estilo: EstiloBoda; lugar: LugarBoda; tipo: TipoBoda; invitados: number; regimen: Regimen; /** Qué hacéis con los apellidos. Sin esto, cada uno conserva el suyo. */ apellidos?: 'cada' | 'tomas' | 'toma' | 'dos' }

// ---------- Convivencia ----------
export const GASTOS_PAREJA = { proporcional: 'Cada uno según lo que gana', mitad: 'A medias', tuyos: 'Lo pagas tú todo' } as const;
export const TAREAS_PAREJA = { mitad: 'A medias', tuyas: 'Te encargas tú', suyas: 'Se encarga tu pareja' } as const;
export type GastosPareja = keyof typeof GASTOS_PAREJA;
export type TareasPareja = keyof typeof TAREAS_PAREJA;

// ---------- Hijos ----------
export const EDADES_ADOPCION = {
  bebe: { nombre: 'Un bebé', edad: [0, 1], espera: [2, 5] }, pequeno: { nombre: 'De 2 a 5 años', edad: [2, 5], espera: [1, 3] }, mayor: { nombre: 'De 6 años o más', edad: [6, 11], espera: [1, 2] },
} as const;
export type EdadAdopcion = keyof typeof EDADES_ADOPCION;
export const ADOPCION = { edadMinima: 25, edadMaxima: 55, tasas: 1500, ingresos: 12_000, anosJuntos: 2, reintento: 2 };
export type Custodia = 'compartida' | 'tu' | 'otro';
export const CUSTODIA: Record<Custodia, string> = { compartida: 'Custodia compartida', tu: 'Vive contigo', otro: 'Vive con su otro progenitor' };

/** Lo que va dejando en un hijo la forma en que le tratas de verdad. */
export type Cria = 'apoyo' | 'escucha' | 'libertad' | 'limites' | 'disputas' | 'ausencia';
export const POSO: Record<Cria, { rasgos: string[]; texto: string }> = {
  apoyo: { rasgos: ['optimista', 'valiente', 'trabajador'], texto: 'Se nota que siempre ha tenido a alguien animando desde la grada.' },
  escucha: { rasgos: ['leal', 'paciente', 'alegre'], texto: 'Se nota que en casa se le ha escuchado.' },
  libertad: { rasgos: ['curioso', 'valiente', 'creativo'], texto: 'Se nota que ha podido equivocarse por su cuenta.' },
  limites: { rasgos: ['responsable', 'prudente', 'trabajador'], texto: 'Se nota que en casa había normas.' },
  disputas: { rasgos: ['rencoroso', 'desconfiado', 'impulsivo'], texto: 'Se nota que en casa se ha gritado demasiado.' },
  ausencia: { rasgos: ['introvertido', 'desconfiado', 'melancolico'], texto: 'Se nota que ha tenido que apañarse sin contar mucho contigo.' },
};

// ---------- Familia en la que naces ----------
export type TipoFamilia = 'juntos' | 'separados' | 'monoparental' | 'reconstituida';
export const FAMILIAS: Record<TipoFamilia, { nombre: string; detalle: string; peso: number }> = {
  juntos: { nombre: 'Tus padres, juntos', detalle: 'Viven juntos cuando naces.', peso: 74 },
  separados: { nombre: 'Tus padres, separados', detalle: 'Se separaron antes de que nacieras. Puede que alguno ya tenga otra pareja.', peso: 11 },
  monoparental: { nombre: 'Un solo progenitor', detalle: 'Te cría tu madre o tu padre.', peso: 7 },
  reconstituida: { nombre: 'Familia reconstituida', detalle: 'Hay hermanos mayores de una relación anterior.', peso: 8 },
};
