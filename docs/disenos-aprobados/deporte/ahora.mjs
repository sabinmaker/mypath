import {createRequire} from 'module'; import fs from 'fs'; import {pathToFileURL} from 'url';
const R='C:/Users/tghht/juego bitlife/',{chromium}=createRequire(R+'package.json')('playwright'),{preview}=await import(pathToFileURL(R+'node_modules/vite/dist/node/index.js').href),D=import.meta.dirname;
const s=await preview({root:R,preview:{port:4188,strictPort:true},logLevel:'error'}),b=await chromium.launch({channel:'chrome'}),p=await b.newPage({viewport:{width:1280,height:800},deviceScaleFactor:1.5,locale:'es-ES',reducedMotion:'reduce'});p.setDefaultTimeout(8000);
try{
await p.goto('http://localhost:4188/');await p.evaluate(t=>localStorage.setItem('mi-vida-1',t),fs.readFileSync(R+'pruebas/partidas/v17.json','utf8'));await p.reload();
await p.getByRole('button',{name:'Iniciar'}).click();await p.getByRole('button',{name:'Continuar partida'}).click();await p.locator('button.espacio').first().click();
const cerrar=async()=>{for(let i=0;i<15;i++){const c=p.locator('dialog.cuadro .boton');if(await c.count()){await c.first().click();await p.waitForTimeout(150);continue}const d=p.locator('.decision button:enabled');if(await d.count()){await d.first().click();await p.waitForTimeout(150);continue}break}};
await p.waitForTimeout(800);await cerrar();if(await p.locator('.lucide-sun-medium').count())await p.locator('button:has(.lucide-sun-medium)').first().click();await p.waitForTimeout(900);await p.getByRole('button',{name:/^Trabajo y dinero$/}).first().click();await p.waitForTimeout(800);
await p.screenshot({path:D+'/a1.png'});
fs.writeFileSync(D+'/texto.txt',await p.locator('body').innerText());
// todo de una vez, sin barra de desplazamiento
const alto=await p.evaluate(()=>{const c=document.querySelector('.contenido');return [c.scrollHeight,c.clientHeight]});console.log(alto);
await p.setViewportSize({width:1280,height:800+Math.max(0,alto[0]-alto[1])+20});await p.waitForTimeout(700);await p.screenshot({path:D+'/a2.png'});
await p.evaluate(()=>document.querySelectorAll('.plegables button[aria-expanded=false]').forEach(x=>x.click()));await p.waitForTimeout(500);
console.log(await p.evaluate(()=>[document.querySelector('.contenido').scrollHeight,getComputedStyle(document.documentElement).getPropertyValue('--h'),document.querySelector('.colores')?.innerHTML.length]));
fs.writeFileSync(D+'/todo.txt',await p.evaluate(()=>document.querySelector('.contenido').innerText));const cs=await p.evaluate(()=>[...document.querySelectorAll('canvas')].map((c,i)=>[c.width,c.height,c.parentElement.closest('button,li,div')?.innerText?.slice(0,60),c.toDataURL()]));fs.mkdirSync(D+'/caras',{recursive:true});cs.forEach((c,i)=>{console.log(i,c.slice(0,3).join('|').replace(/\n/g,' '));fs.writeFileSync(D+'/caras/'+i+'.png',Buffer.from(c[3].split(',')[1],'base64'))});fs.writeFileSync(D+'/colores.html',await p.evaluate(()=>document.querySelector('.colores')?.innerHTML??''));
}catch(e){console.log(e.message);await p.screenshot({path:D+'/err.png'})}
await b.close();await s.close();process.exit(0);
