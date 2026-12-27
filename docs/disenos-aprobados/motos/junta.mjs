import fs from 'fs';const[,,o,...a]=process.argv;fs.writeFileSync('jt.html','<body style="margin:0;background:#80878f;display:flex">'+a.map(x=>`<img src="${x}.png" width=760>`).join(''));
