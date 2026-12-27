import fs from 'fs'; import {pathToFileURL as u} from 'url';
const d=import.meta.dirname, L=fs.readdirSync(d+'/lib'); const g=n=>import(u(d+'/lib/'+L.find(x=>x.startsWith(n))));
const {ESPECIES,IDS_ESPECIE}=await g('datos'), {dibujoMascota,VISTA_MASCOTA}=await g('dib');
let h=''; for(const e of IDS_ESPECIE){console.log(e+': '+ESPECIES[e].razas.map(r=>r.nombre).join(' | ')); for(const r of ESPECIES[e].razas) h+=`<div><svg viewBox="${VISTA_MASCOTA}" width=78>${dibujoMascota(e,r.nombre)}</svg><br>${r.nombre}</div>`}
fs.writeFileSync(d+'/hoja0.html',`<body style="margin:8px;width:1500px;font:10px sans-serif;display:flex;flex-wrap:wrap;gap:4px"><style>div{width:84px;text-align:center}</style>${h}`);
