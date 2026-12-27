import fs from 'fs'; let s=fs.readFileSync('p.mjs','utf8');
const r=(a,b)=>{if(!s.includes(a))throw new Error('falta '+a.slice(0,60));s=s.replaceAll(a,b)};
r("const W=480,H=300,HZ=112,F=330,ALT=3.1,D=8.5;","const W=480,H=300,F=330;let HZ=112,ALT=3.1,D=8.5;const cam=(a,b,c)=>{HZ=a;ALT=b;D=c};");
r("pol([[x,.9,a],[x,2.4,a+.2],[x,2.4,a+p*.4],[x,.5,a+p*.2]],'#cfe0ea','opacity=\".35\"')","pol([[x,1.7,a],[x,2.4,a],[x,2.4,b],[x,1.7,b]],'#cfe0ea','opacity=\".22\"')+pol([[x,.5,a],[x,1,a],[x,1,b],[x,.5,b]],t,'opacity=\".5\"')+pol([[x,.5,(a+b)/2-.06],[x,2.4,(a+b)/2-.06],[x,2.4,(a+b)/2+.06],[x,.5,(a+b)/2+.06]],'#1f2c38')");
// caminos suaves
r("const linea=ps=>'M'+ps.map(q=>P(...q).map(f).join(' ')).join('L');","const linea=ps=>'M'+ps.map(q=>P(...q).map(f).join(' ')).join('L');const suave=ps=>{const q=[ps[0],...ps,ps.at(-1)],o=[];for(let i=1;i<q.length-2;i++)for(let k=0;k<10;k++){const t=k/10;o.push([0,1,2].map(j=>.5*(2*q[i][j]+(q[i+1][j]-q[i-1][j])*t+(2*q[i-1][j]-5*q[i][j]+4*q[i+1][j]-q[i+2][j])*t*t+(3*q[i][j]-q[i-1][j]-3*q[i+1][j]+q[i+2][j])*t*t*t)))}o.push(ps.at(-1));return linea(o)};");
r("rotonda:()=>{let o=","rotonda:()=>{cam(66,9.5,13);let o=");
r("const cam=[[2.3,.05,8],[3,.05,14],[6,.05,18.5],[9.2,.05,24],[9.6,.05,30],[8,.05,36],[4.5,.05,40.500],[2.6,.05,46]]","const via=[[2.6,.05,9],[4.4,.05,15.500],[8.6,.05,22],[9.8,.05,30],[8,.05,37],[4,.05,42.500],[2.6,.05,50]]");
r("P(2.6,.05,46)","P(2.6,.05,50)"); r("flecha(linea(cam)+","flecha(suave(via)+");
r("aparcar:()=>{let o=","aparcar:()=>{cam(70,6.2,7);let o=");
r("flecha(linea([[2.6,.05,16],[2.9,.05,13],[4,.05,10.500],[5.1,.05,9]])","flecha(suave([[2.6,.05,14],[2.9,.05,12],[4,.05,10],[5.1,.05,8.500]])");
r("P(5.1,.05,9)))","P(5.1,.05,8.500)))");
r("limite:()=>calle","limite:()=>(cam(112,3.1,6),0)||calle"); r("ceda:()=>{let","ceda:()=>{cam(104,3.6,5);let"); r("u=F/28;const","u=F/(19.6+D);const");
r("url(traje.png) 50% 12%/190%","url(ella.png) 50% 12%/190%"); r("Rogelio, tu examinador<","Rosa, tu examinadora<"); r("Rogelio ha","Rosa ha"); r("El examinador te","La examinadora te");
fs.writeFileSync('p.mjs',s);
