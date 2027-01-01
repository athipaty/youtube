// film.cjs sheet out.jpg est|voice t1 t2 ... | film.cjs render <part> <parts>
const {chromium}=require('playwright');const P=require('../story'+(75)+'.cjs');const fs=require('fs'),cr=require('crypto'),path=require('path');const [mode,A,B,...rest]=['cover','','est'];
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,300))});
const CD=path.join(__dirname,'../voice/');await p.route('**/api/tts',async r=>{const f=CD+cr.createHash('md5').update(r.request().postData()).digest('hex')+'.json';if(fs.existsSync(f))return r.fulfill({contentType:'application/json',body:fs.readFileSync(f,'utf8')});const x=await r.fetch();const t=await x.text();if(x.ok())fs.writeFileSync(f,t);return r.fulfill({response:x,body:t})});
await p.goto('http://localhost:5198/');await p.evaluate(()=>{globalThis.cover75=1});
const info=await p.evaluate(async([P,est])=>{const a=await import('/src/audio.js'),t=await import('/src/timeline.js'),{makeFilm}=await import('/ride/escalator.js');await document.fonts.load('700 88px Kanit','กA');const v={};if(!est){for(const x of P.scenes)await a.narrate(x,P,'');for(const x of P.scenes)v[x.id]=a.cached(a.audioKey(x,P))}
const tl=t.buildTimeline(P,v),s=await import('/src/script.js');const parts=tl.items.map(x=>{if(v[x.id])return v[x.id].parts;const n=s.parseScript(x.text).length,L=x.captions,k=x.speechEnd/n;/*estimate*/let at=.1;return s.parseScript(x.text).map(()=>({from:0,to:0})).map((q,i)=>({from:.1+i*k,to:(i+1)*k-.1}))});
window.K3=[tl.items,parts,tl.duration];window.D=tl.duration;return {D:tl.duration,at:tl.items.map((x,i)=>[+x.at.toFixed(2),...parts[i].map(q=>+(x.at+q.from).toFixed(2))])}},[P,B==='est']);

const out=await p.evaluate(async([P,it,parts,D])=>{const {makeFilm}=await import('/ride/escalator.js');const r=[];for(const [w,h] of [[1080,1920],[1920,1080]]){const v=h>w;globalThis.coverWide=!v;const f=await makeFilm(it,parts,D,w,h),i=f.SH.findIndex(q=>q[5]==='0.2'),t=f.SH[i][0]+.9*(f.SH[i][1]-f.SH[i][0]);
f.draw(t);f.paint();const cv=document.createElement('canvas');cv.width=w;cv.height=h;const c=cv.getContext('2d');
c.drawImage(f.gl,0,0,w,h);
const T=(s,x,y,z,col,ink='#3a0a3a')=>{c.save();c.font=`700 ${z}px Kanit`;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.strokeStyle=ink;c.lineWidth=z*.2;c.strokeText(s,x,y);c.fillStyle=col;c.fillText(s,x,y);c.restore()},R=(x,y,w0,h0,col)=>{c.fillStyle=col;c.beginPath();c.roundRect(x-w0/2,y-h0/2,w0,h0,36);c.fill()};
if(v){T('บันไดเลื่อน',540,210,186,'#16357a','#fff');T('ข้างในมีอะไร?',540,420,150,'#ff4a1c','#fff');R(540,1735,900,190,'#16357a');T('ประกอบทีละชิ้น',540,1735,120,'#fff','#16357a')}else{T('บันไดเลื่อน',1400,170,170,'#16357a','#fff');T('ข้างใน',1480,390,190,'#ff4a1c','#fff');T('มีอะไร?',1480,600,190,'#ff4a1c','#fff');R(1470,900,780,160,'#16357a');T('ประกอบทีละชิ้น',1470,900,104,'#fff','#16357a')}
r.push(cv.toDataURL('image/jpeg',.92))}return r},[P,...await p.evaluate(()=>window.K3)]);
out.forEach((d,i)=>fs.writeFileSync(path.join(__dirname,'../escalator-thumbnail-'+['vertical','wide'][i]+'.jpg'),Buffer.from(d.split(',')[1],'base64')));
await b.close()})().catch(e=>{console.log(e.message.slice(0,900));process.exit(1)})
