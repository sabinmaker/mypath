import {hoja} from './hoja.mjs'; import {PERROS,can} from './perros.mjs';
hoja(import.meta.dirname+'/z.html',[['',process.argv.slice(2).map(n=>[n,can(PERROS[n])])]],{t:280,w:1500});
