import fs from 'fs'; let s=fs.readFileSync('m.mjs','utf8'); const R=(a,b)=>{if(!s.includes(a))throw 'NO '+a;s=s.replaceAll(a,()=>b)};
R('stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".45"/>\n${peluche','stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".3" filter="${u(\'e\')}"/>\n${peluche');
R('</g></g>${mano}','</g></g>');
R('translate(0 4)">${cara}${g}','translate(0 7) scale(1.13)">${cara}${g}');
R("Q${f(x*.82+4)} ${f(y*.86+3)} ${f(x*.66+6)} ${f(y*.7)}`","Q${f(x*.94+2)} ${f(y*.95+2)} ${f(x*.86+3)} ${f(y*.86)}`");
R("mez(s1,'#c2453f',.45)","mez(piel,'#c2504a',.34)");R("mez(piel,'#d9605a',.55)","mez(piel,'#dc6f68',.36)");R("mez(lin,'#7a2320',.4)","mez(s2,'#8a332c',.35)");
R('fill="${osc(m,.5)}"/><path d="M0-80','fill="${osc(m,.38)}"/><path d="M0-80');
fs.writeFileSync('m.mjs',s);
