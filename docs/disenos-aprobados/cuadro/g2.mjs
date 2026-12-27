import fs from 'fs'; let s=fs.readFileSync('gente.mjs','utf8');
s=s.replace("const b=await chromium","G.preso=[{...G.el[0],barba:'sombra',semilla:5},'hombre',28,'triste'];G.duda=[G.ella[0],'mujer',27,'sorpresa'];G.pena=[G.el[0],'hombre',28,'triste'];G.doc=[{...G.ella[0],origen:[100,0,0],piel:12,pelo:'castano',ojos:'verde',peinado:'cola',estilo:'elegante',semilla:21},'mujer',44,null];\nconst b=await chromium");
fs.writeFileSync('gente2.mjs',s);
