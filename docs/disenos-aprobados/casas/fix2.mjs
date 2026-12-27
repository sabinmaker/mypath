import fs from 'fs'; let s=fs.readFileSync('c.mjs','utf8');
const i=s.indexOf("cuerpo(6,0,.7,6,3.100,7,B)"),j=s.indexOf("cuerpo(0,0,0,6,6,7,B)"),k=s.indexOf("(mejoras?[0,1,2]"); if(i<0||j<i||k<j)throw 'orden'; s=s.slice(0,i)+s.slice(j,k)+s.slice(i,j)+s.slice(k);
const r=(a,b)=>{if(!s.includes(a))throw a;s=s.replace(a,b)};
r("losas(12.600,-3,20,5.500)","losas(12.900,-1.500,20,6)");
const m=s.indexOf("(mejoras?pol([[13.300"),n=s.indexOf("+seto(-3.500,-1"); let p=s.slice(m,n); p=p.replaceAll(',.02,-2.200]',',.02,-.7]').replaceAll(',.02,2]',',.02,3.500]').replaceAll(',.02,-1.900]',',.02,-.4]').replaceAll(',.02,1.700]',',.02,3.200]').replaceAll('-1.900+3.600*t','-.4+3.600*t').replaceAll('-1.750+3.600*t','-.25+3.600*t'); s=s.slice(0,m)+p+s.slice(n);
fs.writeFileSync('c.mjs',s);
let a=fs.readFileSync('l1.mjs','utf8'); a=a.replace(/llave:'[^']*'/,"llave:'M13.500 8.500a4.500 4.500 0 1 1-9 0 4.500 4.500 0 0 1 9 0ZM12.300 11.800 20 19.500M16.500 16l-2 2'"); fs.writeFileSync('l1.mjs',a);
let l=fs.readFileSync('l2.mjs','utf8'); l=l.replace("foco:330,hx:220,hy:165","foco:520,hx:220,hy:172").replace("foco:300,hx:220,hy:165","foco:520,hx:205,hy:168").replace("foco:310,hx:220,hy:160","foco:490,hx:220,hy:160").replace("b=3.600","b=2.300").replace("),2.600)}","),1.700)}").replace(".fo{position:absolute;inset:0;width:100%;height:100%}",".fo{position:absolute;inset:-14px;width:calc(100% + 28px);height:calc(100% + 28px)}"); fs.writeFileSync('l2.mjs',l);
