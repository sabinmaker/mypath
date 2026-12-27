import fs from 'fs'; const ed=(f,ps)=>{let s=fs.readFileSync(f,'utf8');for(const[a,b]of ps){if(!s.includes(a))throw 'NO: '+a;s=s.replaceAll(a,()=>b)}fs.writeFileSync(f,s)};
ed('perros.mjs',[["morro+ojos(ex,ey,er,iris,{inc,borde:'#17100d'})+cej+fle+mon","morro+cej+fle+mon+ojos(ex,ey,er,iris,{inc,borde:'#17100d'})"]]);
const G="sim([[0,28],[34,36],[47,62],[42,86],[22,106],[0,112]])",C="sim([[0,24],[30,30],[44,56],[42,86],[22,106],[0,110]])";
ed('otros.mjs',[
["clip(cur("+G+")","clip(mech("+G+",6,5,.7,5)"],["P(cur("+G+"),'url(#som)',' opacity=\".7\"')","P(mech("+G+",6,5,.7,5),'url(#som)',' opacity=\".6\"')"],
["clip(cur("+C+")","clip(mech("+C+",7,5,.5,6)"],["P(cur("+C+"),'url(#som)',' opacity=\".6\"')","P(mech("+C+",7,5,.5,6),'url(#som)',' opacity=\".55\"')"],
]);
