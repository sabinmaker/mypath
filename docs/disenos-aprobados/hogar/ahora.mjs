import {createRequire} from 'module'; import fs from 'fs'; import {pathToFileURL} from 'url';
const R='C:/Users/tghht/juego bitlife/',{chromium}=createRequire(R+'package.json')('playwright'),{preview}=await import(pathToFileURL(R+'node_modules/vite/dist/node/index.js').href),D=import.meta.dirname;
const s=await preview({root:R,preview:{port:4189,strictPort:true},logLevel:'error'}),b=await chromium.launch({channel:'chrome'});
for(const n of ['con-hijos','con-cosas']){const c0=await b.newContext({viewport:{width:1280,height:1500},locale:'es-ES',reducedMotion:'reduce'}),p=await c0.newPage();p.setDefaultTimeout(8000);
try{await p.goto('http://localhost:4189/');await p.evaluate(t=>localStorage.setItem('mi-vida-1',t),fs.readFileSync(R+`pruebas/partidas/${n}.json`,'utf8'));await p.reload();
await p.getByRole('button',{name:'Iniciar'}).click();await p.getByRole('button',{name:'Continuar partida'}).click();await p.locator('button.espacio').first().click();
const cerrar=async()=>{for(let i=0;i<15;i++){const c=p.locator('dialog.cuadro .boton');if(await c.count()){await c.first().click();await p.waitForTimeout(150);continue}const d=p.locator('.decision button:enabled');if(await d.count()){await d.first().click();await p.waitForTimeout(150);continue}break}};
await p.waitForTimeout(700);await cerrar();if(await p.locator('.lucide-sun-medium').count())await p.locator('button:has(.lucide-sun-medium)').first().click();
await p.getByRole('button',{name:/^Actividades$/}).first().click();await p.waitForTimeout(500);await p.getByRole('button',{name:/Tu casa/}).first().click();await p.waitForTimeout(900);await p.screenshot({path:`${D}/${n}.png`});fs.writeFileSync(`${D}/${n}.txt`,await p.locator('.contenido').innerText())}catch(e){console.log(n,e.message.slice(0,300));await p.screenshot({path:`${D}/${n}.png`})}await c0.close()}
await b.close();await s.close();process.exit(0);
