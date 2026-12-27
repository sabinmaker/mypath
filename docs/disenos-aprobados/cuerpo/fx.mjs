import fs from 'fs'; export const ed=(f,ps)=>{let s=fs.readFileSync(f,'utf8');for(const[a,b]of ps){if(!s.includes(a))throw 'NO: '+a;s=s.replace(a,()=>b)}fs.writeFileSync(f,s)};
