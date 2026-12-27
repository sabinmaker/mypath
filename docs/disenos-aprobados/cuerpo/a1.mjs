import {ed} from './fx.mjs';
ed('motor.mjs',[
["const w=W*S|0,h=H*S|0,L=M.p.filter(Boolean).map(prep),cy=","const L=M.p.filter(Boolean).map(prep),cy="],
["let s=semilla;const az","/*az*/let s=semilla;const az"],
[" const X=new Float32Array(w*h)",` // encuadre: el animal llena el lienzo
 {let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const q of L){if(q.neg)continue;const pt=q.t===0?[[q.a,q.ra],[q.b,q.rb]]:[[q.a,0]];for(const[c,r]of pt){const X=dot(c,ex),Y=dot(c,ey);let rx=r,ry=r;if(!q.t){}else{const B=q.B??[[1,0,0],[0,1,0],[0,0,1]];rx=Math.hypot(...B.map((b,i)=>dot(b,ex)*q.r[i]));ry=Math.hypot(...B.map((b,i)=>dot(b,ey)*q.r[i]))}const m=q.L*.45;x0=Math.min(x0,X-rx-m);x1=Math.max(x1,X+rx+m);y0=Math.min(y0,Y-ry-m*.4);y1=Math.max(y1,Y+ry+m*.6)}}
 const PW=720,PH=630;S=Math.min((PW-36)/(x1-x0),(PH-44)/(y1-y0),M.maxS??9);W=PW/S;H=PH/S;ox=-(x0+x1)/2;oy=26/S-y0}
 const w=720,h=630;
 const X=new Float32Array(w*h)`],
["d-=q.bu*(ruido(x*q.bf,y*q.bf,z*q.bf)-.5)*(e<4?1:0)","{const s=e<1?1:e>4?0:(4-e)/3;if(s)d-=q.bu*(ruido(x*q.bf,y*q.bf,z*q.bf)-.4)*s}"],
["const e=.12;const n","const e=.12;const n".replace('.12','.15')],
].filter(x=>!x[0].startsWith('const e=')));
ed('perros.mjs',[["{bu:1.7,bf:.42,rz}","{bu:1.5,bf:.5,rz}"],["or:'murci',os:.95,cola:'corta',cl_:.4,H:40","or:'murci',os:.72,ow:1.15,cola:'corta',cl_:.4,H:40"],["ojoR:1.150,ez:.72,ancho:1.080,nr:.8,oi:'#c99086',incl:.06","ojoR:.95,ez:.7,ancho:1.080,nr:.8,oi:'#c99086',incl:.02"],["os:1.15,cola:'sable',L:{b:3.800","os:1.0,ow:1.3,cola:'sable',L:{b:3.800"]]);
