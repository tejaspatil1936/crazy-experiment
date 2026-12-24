// Renders carousel.html to ../the-last-seat-carousel.pdf and ../slides/*.png
const {chromium}=require('playwright'),path=require('path'),fs=require('fs');
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1080,height:1350},deviceScaleFactor:1});
await p.goto('file://'+path.join(__dirname,'carousel.html'));await p.evaluate(()=>document.fonts.ready);
const out=path.join(__dirname,'..'),dir=path.join(out,'slides');fs.mkdirSync(dir,{recursive:true});
const s=await p.$$('.s');for(let i=0;i<s.length;i++){const o=await s[i].evaluate(e=>[e.scrollHeight,e.scrollWidth]);if(o[0]>1350||o[1]>1080)console.log('OVERFLOW',i+1,o);await s[i].screenshot({path:path.join(dir,String(i+1).padStart(2,'0')+'.png')});}
await p.pdf({path:path.join(out,'the-last-seat-carousel.pdf'),width:'1080px',height:'1350px',printBackground:true});await b.close();})();
