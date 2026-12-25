/** Las cocinas que puede tener un restaurante, cada una con sus quince platos. */
export type Cocina = 'mediterranea' | 'italiana' | 'mexicana' | 'japonesa' | 'hamburgueseria' | 'china' | 'india' | 'vegetariana';
export const COCINAS: Record<Cocina, { nombre: string; detalle: string }> = {
  mediterranea: { nombre: 'Mediterránea', detalle: 'Arroces, pescado y producto de mercado' }, italiana: { nombre: 'Italiana', detalle: 'Horno de leña y pasta fresca' },
  mexicana: { nombre: 'Mexicana', detalle: 'Maíz, picante y mucho color' }, japonesa: { nombre: 'Japonesa', detalle: 'Producto fresco y mucha precisión' },
  hamburgueseria: { nombre: 'Hamburguesería', detalle: 'Rápido, sabroso y con patatas' }, china: { nombre: 'China', detalle: 'Wok, vapor y platos para compartir' },
  india: { nombre: 'India', detalle: 'Especias, horno de barro y pan recién hecho' }, vegetariana: { nombre: 'Vegetariana', detalle: 'Verdura, legumbre y grano' },
};
/** Cómo se dibuja cada plato. */
export type FormaPlato = 'flan' | 'sopa' | 'pasta' | 'pizza' | 'hamburguesa' | 'taco' | 'rollo' | 'maki' | 'nigiri' | 'filete' | 'pescado' | 'arroz' | 'ensalada' | 'brocheta' | 'bocadillo' | 'tarta' | 'copa' | 'bolas' | 'empanadilla' | 'capas' | 'curry' | 'gambas' | 'tabla' | 'fritas' | 'muslo' | 'tortilla' | 'pan' | 'verduras' | 'helado';
export interface Articulo {
  id: string; nombre: string;
  /** Lo que se cobra y lo que cuesta hacerlo, en euros de España. */
  precio: number; coste: number;
  /** Lo que gusta en general: 1 es lo corriente. */
  gusta: number;
  dibujo?: readonly [FormaPlato, string, string, string?];
}
const platos = (cocina: Cocina, lista: [nombre: string, precio: number, coste: number, gusta: number, forma: FormaPlato, a: string, b: string, c?: string][]): Articulo[] =>
  lista.map(([nombre, precio, coste, gusta, ...dibujo], i) => ({ id: `${cocina}-${i}`, nombre, precio, coste, gusta, dibujo }));

export const PLATOS: Record<Cocina, Articulo[]> = {
  mediterranea: platos('mediterranea', [
    ['Arroz de marisco', 19, 7.5, 1.5, 'arroz', '#f0b93f', '#e2574c', '#3f9a6a'], ['Tortilla de patatas', 9, 2, 1.4, 'tortilla', '#f6c945', '#d99a2b'], ['Croquetas de la casa', 10, 2.6, 1.45, 'bolas', '#c98a3f', '#a86b2a'], ['Pulpo a la brasa', 22, 11, 1.1, 'gambas', '#a8485a', '#d98a96', '#f0d9b0'],
    ['Merluza al horno', 18, 8, 0.95, 'pescado', '#cfdbe4', '#8fa7b8', '#f4d35e'], ['Gazpacho', 7, 1.4, 0.95, 'sopa', '#e2574c', '#3f9a6a', '#fff'], ['Ensalada de tomate y ventresca', 13, 4.8, 0.9, 'ensalada', '#e2574c', '#f0c9a8', '#7a4f9a'], ['Entrecot con patatas', 24, 11.5, 1.2, 'filete', '#8a4b32', '#f3c04b'],
    ['Lentejas guisadas', 10, 2.2, 0.8, 'sopa', '#7a4a2a', '#e08a3a', '#b3402f'], ['Gambas al ajillo', 15, 7, 1.1, 'gambas', '#f08a5a', '#ffc7a3', '#c9402f'], ['Tabla de quesos', 14, 6, 0.85, 'tabla', '#f6d264', '#fff0c2', '#8c3a56'], ['Calamares fritos', 13, 5, 1.15, 'bolas', '#e8b65c', '#c98f33'],
    ['Flan casero', 5.5, 1, 0.95, 'flan', '#f0b45a', '#8a4b1f'], ['Tarta de queso', 6.5, 1.8, 1.35, 'tarta', '#fbe6b8', '#b8702c'], ['Crema catalana', 5.5, 1.1, 0.9, 'copa', '#f6d27a', '#a5602a'],
  ]),
  italiana: platos('italiana', [
    ['Pizza margarita', 10, 2.4, 1.5, 'pizza', '#e2574c', '#fff', '#3f9a6a'], ['Pizza de pepperoni', 12, 3.3, 1.45, 'pizza', '#d8772f', '#c23b31', '#a32a24'], ['Pizza cuatro quesos', 13, 4.2, 1.15, 'pizza', '#fbe08a', '#fff', '#8fb0d0'], ['Espaguetis a la carbonara', 12, 2.9, 1.4, 'pasta', '#f7dc8a', '#d98a7a', '#fff3cf'],
    ['Lasaña al horno', 13, 3.8, 1.25, 'capas', '#d8432f', '#f7dc8a', '#fff'], ['Raviolis de ricota y espinaca', 14, 4, 0.95, 'empanadilla', '#f4dd95', '#3f9a6a'], ['Risotto de setas', 15, 4.6, 1, 'arroz', '#ead9b2', '#8a6238', '#5a8a4a'], ['Ñoquis al pesto', 13, 3.4, 0.9, 'bolas', '#e9dc9c', '#4d8f3a'],
    ['Carpaccio de ternera', 14, 6.5, 0.8, 'filete', '#c2374a', '#fff3cf'], ['Ensalada caprese', 11, 3.9, 0.85, 'ensalada', '#e2574c', '#fff', '#3f9a6a'], ['Focaccia de romero', 6, 1.1, 0.95, 'pan', '#e0a850', '#4d8f3a'], ['Berenjena a la parmesana', 12, 3.3, 0.85, 'capas', '#5a3560', '#e2574c', '#fff'],
    ['Tiramisú', 6.5, 1.7, 1.35, 'tarta', '#e8cfa4', '#5a3621'], ['Panacota con frutos rojos', 6, 1.3, 1, 'copa', '#fff', '#b3304a'], ['Helado artesano', 5, 1.2, 1.1, 'helado', '#f7b9c6', '#b7dba0', '#fbe6b8'],
  ]),
  mexicana: platos('mexicana', [
    ['Tacos al pastor', 11, 3, 1.5, 'taco', '#c9602f', '#f6c945', '#3f9a6a'], ['Tacos de pescado', 12, 4, 1.05, 'taco', '#f0dcb8', '#c9a0d8', '#7fbf5a'], ['Guacamole con totopos', 9, 2.9, 1.4, 'sopa', '#7fae3f', '#e2574c', '#e9c04a'], ['Quesadillas', 9, 2.3, 1.2, 'empanadilla', '#e9bd6a', '#f7d774'],
    ['Enchiladas verdes', 13, 3.4, 1, 'capas', '#6fa03f', '#f2dca4', '#fff'], ['Burrito de ternera', 12, 3.8, 1.3, 'rollo', '#efd5a0', '#8a4b32', '#7fbf5a'], ['Nachos con queso', 10, 2.4, 1.35, 'fritas', '#f0b93f', '#ffd84d', '#e2574c'], ['Chili con carne', 12, 3.6, 0.95, 'sopa', '#8f3322', '#5a2418', '#7fbf5a'],
    ['Fajitas de pollo', 14, 4.4, 1.15, 'filete', '#d99a4b', '#e2574c'], ['Mole poblano', 15, 4.7, 0.8, 'curry', '#4a2a1c', '#fff', '#e8d6b0'], ['Elote asado', 5, 0.9, 0.85, 'brocheta', '#f6d23f', '#e9a92c', '#fff'], ['Ceviche', 14, 5.6, 0.95, 'copa', '#f7e8d4', '#e2574c', '#7fbf5a'],
    ['Sopa de tortilla', 8, 1.8, 0.8, 'sopa', '#c9502a', '#f0c65a', '#7fae3f'], ['Churros con chocolate', 6, 1, 1.25, 'fritas', '#c98a3f', '#5a3018'], ['Tarta de tres leches', 6, 1.4, 1, 'tarta', '#fff7e4', '#e9cfa0'],
  ]),
  japonesa: platos('japonesa', [
    ['Sushi de salmón', 14, 5.4, 1.5, 'nigiri', '#ff8a5c', '#ffb18e'], ['Sushi de atún', 16, 7, 1.15, 'nigiri', '#c9304a', '#e06a7c'], ['Maki de aguacate', 9, 2.3, 1.1, 'maki', '#7fae3f', '#c9d88a'], ['Maki de salmón', 11, 3.7, 1.3, 'maki', '#ff8a5c', '#ffd0ba'],
    ['Ramen de cerdo', 13, 3.6, 1.5, 'sopa', '#c98a4b', '#f7dc8a', '#3f7a4a'], ['Gyozas a la plancha', 9, 2.2, 1.35, 'empanadilla', '#f0dcb4', '#c98a3f'], ['Tempura de langostino', 14, 5.3, 1.1, 'gambas', '#f0c060', '#ffe3a4', '#e2574c'], ['Yakisoba', 11, 2.8, 1.15, 'pasta', '#a5682f', '#3f9a6a', '#e2574c'],
    ['Sashimi variado', 19, 9.5, 0.9, 'tabla', '#ff8a5c', '#c9304a', '#fff'], ['Udon con ternera', 13, 3.9, 0.95, 'sopa', '#a5703f', '#fff', '#7fbf5a'], ['Brochetas yakitori', 10, 3, 1.05, 'brocheta', '#a5602a', '#d98a3f', '#7fbf5a'], ['Ensalada de algas', 7, 1.6, 0.7, 'ensalada', '#2f7a4a', '#7fbf5a', '#fff'],
    ['Katsu curry', 13, 3.8, 1.1, 'curry', '#b8762c', '#fff', '#d99a3f'], ['Mochis', 6, 1.5, 1.2, 'bolas', '#f7c9d6', '#cfe6b8'], ['Helado de té verde', 5, 1.2, 0.9, 'helado', '#a9c98a', '#8fb56a', '#fff'],
  ]),
  hamburgueseria: platos('hamburgueseria', [
    ['Clásica con queso', 9, 2.7, 1.5, 'hamburguesa', '#7a4028', '#ffc93c', '#7fbf5a'], ['Doble con beicon', 12, 4.1, 1.45, 'hamburguesa', '#6a3422', '#ffb02e', '#c9402f'], ['Hamburguesa de pollo', 10, 2.9, 1.2, 'hamburguesa', '#e0a450', '#fff', '#7fbf5a'], ['Hamburguesa vegetal', 10, 2.6, 0.95, 'hamburguesa', '#5f7a3a', '#e2574c', '#b7d88a'],
    ['La del chef', 14, 5.2, 1.1, 'hamburguesa', '#5a2c1c', '#8c5aa0', '#f0d9b0'], ['Patatas fritas', 4, 0.6, 1.5, 'fritas', '#ffd35c', '#e2574c'], ['Patatas con queso y beicon', 7, 1.7, 1.3, 'fritas', '#ffd35c', '#ffb02e', '#c9402f'], ['Aros de cebolla', 6, 1.1, 1.05, 'bolas', '#dfa04a', '#b9762a'],
    ['Alitas picantes', 9, 2.9, 1.25, 'muslo', '#c9502a', '#f0e0c0'], ['Perrito caliente', 7, 1.6, 1.05, 'bocadillo', '#b8452f', '#ffd84d'], ['Tiras de pollo', 8, 2.4, 1.15, 'fritas', '#d9963f', '#c9402f'], ['Ensalada césar', 9, 2.6, 0.75, 'ensalada', '#7fbf5a', '#e0a450', '#fff'],
    ['Batido de vainilla', 5, 1.1, 1.15, 'copa', '#fff3cf', '#e2574c'], ['Brownie con helado', 6, 1.4, 1.2, 'tarta', '#4a2818', '#fff3cf'], ['Costillas barbacoa', 16, 6.4, 1.1, 'filete', '#7a2e1c', '#ffd35c'],
  ]),
  china: platos('china', [
    ['Pollo con almendras', 10, 2.8, 1.3, 'curry', '#d99a4b', '#fff', '#a5602a'], ['Ternera con pimientos', 12, 4.1, 1.1, 'filete', '#6a3422', '#3f9a6a'], ['Rollitos de primavera', 5, 0.9, 1.4, 'rollo', '#d99a3f', '#c9762a', '#7fbf5a'], ['Arroz tres delicias', 7, 1.3, 1.45, 'arroz', '#fff', '#f2a0a0', '#7fbf5a'],
    ['Tallarines salteados', 8, 1.6, 1.3, 'pasta', '#d9a04a', '#3f9a6a', '#e2574c'], ['Pato laqueado', 21, 9.6, 1.1, 'filete', '#a5402a', '#e9d2a0'], ['Dim sum al vapor', 9, 2.3, 1.2, 'bolas', '#fff', '#f0d9c0'], ['Cerdo agridulce', 10, 2.8, 1.15, 'curry', '#e2574c', '#fff', '#f0b93f'],
    ['Sopa wantán', 7, 1.6, 0.9, 'sopa', '#e9cf8a', '#fff', '#7fbf5a'], ['Empanadillas a la plancha', 7, 1.6, 1.2, 'empanadilla', '#efd8a8', '#b9762a'], ['Tofu picante', 9, 2, 0.8, 'sopa', '#c9402f', '#fff3dc', '#3f9a6a'], ['Gambas en salsa', 13, 5.6, 0.95, 'gambas', '#f08a5a', '#ffd0ba', '#e2574c'],
    ['Verduras al wok', 8, 1.5, 0.8, 'verduras', '#3f9a6a', '#e2824c', '#f6d23f'], ['Bao de panceta', 8, 2.3, 1.25, 'bocadillo', '#8a3f2a', '#fff'], ['Plátano frito con miel', 5, 0.8, 0.95, 'bolas', '#eebc5a', '#c98a2c'],
  ]),
  india: platos('india', [
    ['Pollo tikka masala', 13, 3.5, 1.5, 'curry', '#e0702f', '#fff', '#fbd7a8'], ['Curry de cordero', 15, 5.5, 1.1, 'curry', '#8a3f1f', '#fff3cf', '#c9602f'], ['Pollo tandoori', 14, 4, 1.25, 'muslo', '#c9402f', '#fff'], ['Pan naan con ajo', 3.5, 0.5, 1.45, 'pan', '#efd09a', '#7fae3f'],
    ['Samosas', 6, 1.1, 1.3, 'empanadilla', '#d9a04a', '#7fae3f'], ['Arroz biryani', 13, 3.4, 1.15, 'arroz', '#f0c04f', '#c9602f', '#7fbf5a'], ['Lentejas dal', 9, 1.4, 0.9, 'sopa', '#e9b03a', '#c9602f', '#7fbf5a'], ['Espinacas con queso', 11, 2.5, 0.95, 'curry', '#3f7a3a', '#fff', '#fff3cf'],
    ['Brochetas de cordero', 14, 5.1, 0.95, 'brocheta', '#8a4b32', '#c9402f', '#7fbf5a'], ['Garbanzos especiados', 9, 1.6, 0.85, 'sopa', '#c9762a', '#f0c65a', '#3f9a6a'], ['Gambas al coco', 16, 6.6, 0.95, 'gambas', '#f6b98a', '#fff3dc', '#e9b03a'], ['Ensalada raita', 5, 0.9, 0.7, 'copa', '#fff', '#7fbf5a'],
    ['Batido de mango', 4.5, 1, 1.25, 'copa', '#f6b03a', '#fff'], ['Bolitas gulab jamun', 5, 0.9, 0.9, 'bolas', '#9a4f22', '#6f3516'], ['Helado de pistacho', 5, 1.2, 0.9, 'helado', '#b9d39a', '#a5c47f', '#7fae3f'],
  ]),
  vegetariana: platos('vegetariana', [
    ['Hamburguesa de garbanzos', 11, 2.6, 1.3, 'hamburguesa', '#b9863a', '#e2574c', '#7fbf5a'], ['Bol de quinoa y verduras', 12, 3.2, 1.35, 'ensalada', '#f0dcb4', '#e2824c', '#3f9a6a'], ['Curry de verduras', 11, 2.4, 1.15, 'curry', '#e9a92c', '#fff', '#3f9a6a'], ['Lasaña de calabacín', 13, 3.4, 1.1, 'capas', '#6fa03f', '#fff', '#e2574c'],
    ['Falafel con hummus', 10, 2, 1.35, 'bolas', '#8a6a2c', '#6a8a3a'], ['Crema de calabaza', 7, 1.2, 1.1, 'sopa', '#ee9a35', '#fff', '#5a7a3a'], ['Tostada de aguacate', 9, 2.7, 1.4, 'pan', '#c98f4b', '#7fae3f'], ['Pasta con verduras asadas', 11, 2.2, 1.05, 'pasta', '#f2d88a', '#e2574c', '#3f9a6a'],
    ['Tofu a la plancha', 12, 2.9, 0.8, 'filete', '#e6c890', '#3f9a6a'], ['Berenjenas rellenas', 12, 2.7, 0.95, 'empanadilla', '#5a3560', '#e2824c'], ['Ensalada de lentejas', 9, 1.7, 0.85, 'ensalada', '#7a5230', '#e2574c', '#7fbf5a'], ['Tacos de setas', 11, 2.8, 1.1, 'taco', '#8a6a4a', '#fff', '#7fbf5a'],
    ['Zumo verde', 5, 1.2, 0.95, 'copa', '#7fbf5a', '#3f9a6a'], ['Tarta de zanahoria', 6, 1.4, 1.3, 'tarta', '#c9762a', '#fff3dc'], ['Fruta de temporada', 5, 1.5, 0.75, 'verduras', '#e2574c', '#f6b03a', '#8c5aa0'],
  ]),
};
