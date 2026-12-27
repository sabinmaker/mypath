import {lamina} from './lamina.mjs'; import {PERROS,perro} from './perros.mjs';
lamina('v.html',[['Perros',Object.entries(PERROS).map(([n,o])=>[n,perro(o)])]],{c:7,w:1900});
