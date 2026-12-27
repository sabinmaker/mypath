import fs from 'fs'; const ed=(f,ps)=>{let s=fs.readFileSync(f,'utf8');for(const[a,b]of ps){if(!s.includes(a))throw a;s=s.replaceAll(a,()=>b)}fs.writeFileSync(f,s)};
ed('base.mjs',[["export const P=(d,c",`export const onda=(p,k=5,s=7)=>{const q=muestra(p,14),r=azar(s),t=[q[0]];let area=0,ac=0;for(let i=0;i<q.length;i++){const a=q[i],b=q[(i+1)%q.length];area+=a[0]*b[1]-b[0]*a[1];if(i){ac+=Math.hypot(a[0]-q[i-1][0],a[1]-q[i-1][1]);if(ac>=k*(.8+r()*.5)){t.push(a);ac=0}}}return\`M\${f1(t[0][0])} \${f1(t[0][1])}\`+t.map((_,i)=>{const b=t[(i+1)%t.length],l=Math.hypot(b[0]-t[i][0],b[1]-t[i][1])*.56;return\`A\${f1(l)} \${f1(l)} 0 0 \${area>0?1:0} \${f1(b[0])} \${f1(b[1])}\`}).join('')+'Z'};
export const P=(d,c`]]);
ed('perros.mjs',[
["mech,bulto","mech,onda,bulto"],
["cab=L?mech(","cab=pl==='rizo'?onda(hp,6):L?mech("],
["od=opl?mech(","od=opl&&o.orizo?onda(op,6.5):opl?mech("],
["const ment=P(","const ment=barba?'':P("],["m-4],[0,m-1]])),osc(mh,.22))","m-3.5],[0,m-1]])),osc(mh,.12))"],
["[60+a*1.02,t+20],[60+ex+5,ey-3],[60+ex-4,ey-5],[60,ey-12]]","[60+a*1.08,t+22],[60+a*.98,ey+2],[60+ex+4,ey-10],[60,ey-15]]"],
["[[60+ex-7,ey-6],[60+ex+1,ey-10],[60+ex+8,ey-6],[60+ex+3,ey-4]],4,3,1.1,6)","[[60+ex-8,ey-9],[60+ex,ey-12.5],[60+ex+9,ey-9],[60+ex+3,ey-7.5]],2.6,2.6,.9,6)"],
["(o.melena?P(","(o.copete?P(onda(sim([[0,t-15],[15,t-13],[24,t-2],[21,t+10],[0,t+13]]),6.5,4),c)+clip(cur(sim([[0,t-15],[15,t-13],[24,t-2],[21,t+10],[0,t+13]])),rizos(60,2.8,c,{rx:24,ry:15,cy:t})):'')+(o.melena?P("],
["o.melena,{rx:56,ry:56,o:.45})+","o.melena,{rx:56,ry:56,o:.45})+P(cur(sim([[0,t],[a*1.5,t+20],[a*1.5,hy+10],[0,m+16]])),'url(#som)')+"],
["),7,6,.7,21)","),6,4.6,.7,21)"],
["m:99,n:5.5,t:17,","m:99,n:5.5,t:26,copete:1,"],
]);
