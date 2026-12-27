import {hoja} from './hoja.mjs'; import {PERROS,can} from './perros.mjs';
hoja(import.meta.dirname+'/v1.html',[['Perros',Object.entries(PERROS).map(([n,o])=>[n,can(o)])]]);
