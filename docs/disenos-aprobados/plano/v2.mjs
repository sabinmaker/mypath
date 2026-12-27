import {lamina} from './lamina.mjs'; import * as t from './todo.mjs';
lamina('v1.html',[['Perros',t.de('perro')],['Gatos',t.de('gato')],['Conejos',t.de('conejo')]],{c:8,w:1900});
lamina('v2.html',[['x',t.IDS_ESPECIE.filter(e=>!['perro','gato','conejo'].includes(e)).flatMap(t.de)]],{c:9,w:1900});
console.log(t.n,'de',t.total(),'faltan',t.falta,'mal',t.mal);
