import {createRequire} from 'module'; const {chromium}=createRequire('C:/Users/tghht/juego bitlife/package.json')('playwright');
const [,,f,s,w='1520',e='1']=process.argv; const b=await chromium.launch({channel:'chrome'}); const p=await b.newPage({viewport:{width:+w,height:800},deviceScaleFactor:+e}); await p.goto('file:///'+f); await p.screenshot({path:s,fullPage:true}); await b.close();
