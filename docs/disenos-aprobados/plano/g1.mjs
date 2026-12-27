import fs from 'fs'; let s=fs.readFileSync('perros.mjs','utf8'); const R=(a,b)=>{if(!s.includes(a))throw 'NO '+a;s=s.replaceAll(a,()=>b)};
R("d=(n,o)=>({m:M3[n],...o})","d=(n,o)=>({m:{H:60,B:58,D:26,lg:4.2,nk:17,hr:9.5,mz:11,mh:5,tk:.25,...M3[n]},...o})");
R("Math.min(.55,a.tk??.25)","Math.min(.42,a.tk??.25)");
R("'Shiba inu':{c:'#d48440',","'Shiba inu':{c:'#d48440',mz:-3.5,");R("Akita:{c:'#b45d34',","Akita:{c:'#b45d34',mz:-3,");
R("'Gran danés':{c:'#8a95a2',","'Gran danés':{c:'#8a95a2',r:1.14,");R("'Bulldog inglés':{","'Bulldog inglés':{md:.84,r:.92,os:.8,");
fs.writeFileSync('perros.mjs',s);s=fs.readFileSync('util.mjs','utf8');R("medio:1.5,","medio:1.25,");R("medio:7,","medio:8,");fs.writeFileSync('util.mjs',s);
