import fs from 'fs'; let s=fs.readFileSync('c.mjs','utf8'); const r=(a,b)=>{if(!s.includes(a))throw a;s=s.replace(a,b)};
r("(arriba?pol(","(arriba&&cam.ojo>y+h?pol(");
r("+pol([[x+w+v,y-.3,z+d+v],[x+w+v,y-.1,z+d+v]","+(mur?pol([[x+w,y+h-.2,z+d/2],[x+w+v,y+h-.2,z+d/2],[x+w+v,y-.2,z+d+v],[x+w,y-.2,z+d+v]],'#4a4148'):'')+pol([[x+w+v,y-.3,z+d+v],[x+w+v,y-.1,z+d+v]");
r("camara({dist:25,cx:5.500,cz:3,yaw:.52,foco:470,hy:142,ojo:4.200,hx:188})","camara({dist:27,cx:mejoras?8:6,cz:3,yaw:.5,foco:mejoras?400:435,hy:138,ojo:4.200,hx:195})");
// ala del chalet más adelantada
r("c=pared('f',6,2),d=pared('s',12,2)","c=pared('f',6,.7),d=pared('s',12,.7)"); r("cuerpo(6,0,2,6,3.100,7,B)","cuerpo(6,0,.7,6,3.100,7,B)"); r("alero(6,3.100,2,6)","alero(6,3.100,.7,6)"); r("cuatro(6,3.100,2,6,7,1.900,T)","cuatro(6,3.100,.7,6,7,1.900,T)"); r("piedra(b,0,0,2,.7","piedra(b,0,0,.7,.7"); r("[7.300,0,2],[9.300,0,2]","[7.300,0,.7],[9.300,0,.7]"); r("mata(9.500,1.500","mata(9.600,.2");
r("[0,1,2,3].map(i=>{const q=(u,v)=>[7.100+u*1.050,3.280+v*1.100,2.350+v*2.200]","[0,1,2].map(i=>{const q=(u,v)=>[7.500+u*1.020,3.420+v*.720,.95+v*1.250]");
r("camara({dist:30,cx:5,cz:2,yaw:.5,foco:420,hy:196,ojo:3,hx:196})","camara({dist:44,cx:5,cz:2,yaw:.5,foco:560,hy:196,ojo:3,hx:196})");
r("yaw:.55,foco:430,hy:128,ojo:7.500,hx:205}","yaw:.5,foco:480,hy:92,ojo:7.500,hx:196}"); r("+ciudad(9,'#8d8aa0')","+ciudad(9,'#8d8aa0')+`<g transform=\"translate(0 75)\">${ciudad(4,'#77748c')}</g><g transform=\"translate(0 150)\">${ciudad(7,'#666379')}</g>`");
r("yaw:.42,foco:470,hy:158,ojo:3,hx:192","yaw:.42,foco:425,hy:146,ojo:3,hx:186"); r("yaw:.55,foco:480,hy:158,ojo:2.600,hx:186","yaw:.5,foco:450,hy:152,ojo:2.600,hx:186"); r("yaw:.36,foco:560,hy:150,ojo:4,hx:194","yaw:.36,foco:535,hy:140,ojo:4,hx:192");
fs.writeFileSync('c.mjs',s);
