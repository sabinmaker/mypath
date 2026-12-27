import {createRequire} from 'module'; import fs from 'fs'; import {pathToFileURL} from 'url';
const rq=createRequire('C:/Users/tghht/juego bitlife/package.json'), {build}=await import(pathToFileURL('C:/Users/tghht/juego bitlife/node_modules/vite/dist/node/index.js').href), {chromium}=rq('playwright'), D=import.meta.dirname;
await build({configFile:false,root:D,logLevel:'warn',build:{outDir:D+'/sal',emptyOutDir:true,minify:false,lib:{entry:D+'/ent.ts',formats:['iife'],name:'X',fileName:()=>'x.js'}}});
const base={raices:{},genes:{pelo:['negro','negro'],ojos:['marronOscuro','marronOscuro']},ojos:'marronOscuro',rizo:0,barba:'afeitado',ceja:10,pecas:0,gafas:0,calvicie:0,gracia:80,peso:-10};
const G={el:[{...base,altura:180,origen:[70,10,20],piel:40,pelo:'negro',peinado:'corto',rasgos:Array(30).fill(0).map((_,i)=>[12,-20,18,25,-10,30][i%6]),semilla:12,estilo:'informal'},'hombre',28,'bien'],ella:[{...base,altura:166,origen:[70,10,20],piel:46,pelo:'negro',peinado:'largaAtras',rizo:0,rasgos:Array(30).fill(0).map((_,i)=>[-14,15,-8,20,5,-20][i%6]),semilla:33,estilo:'informal'},'mujer',27,'bien']};
G.traje=[{...G.el[0],estilo:'elegante'},...G.el.slice(1)];
const b=await chromium.launch({channel:'chrome'}),p=await b.newPage(); await p.addScriptTag({path:D+'/sal/x.js'});
for(const [n,a] of Object.entries(G)) fs.writeFileSync(`${D}/${n}.png`,Buffer.from((await p.evaluate(a=>window.pinta(...a),a)).split(',')[1],'base64'));
await p.setContent(`<body style="background:#89a;margin:0"><img src="data:image/png;base64,${fs.readFileSync(D+'/el.png','base64')}" width=560><img width=560 src="data:image/png;base64,${fs.readFileSync(D+'/ella.png','base64')}">`); await p.screenshot({path:D+'/gente.png'}); await b.close();
