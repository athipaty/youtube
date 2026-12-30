const {chromium,devices}=require("playwright"),fs=require("fs");const S=__dirname;const ok=(n,v,x="")=>console.log(v?"PASS":"FAIL",n,x);
(async()=>{const b=await chromium.launch();const x=await b.newContext({...devices["Pixel 7"],permissions:["clipboard-read","clipboard-write"]});const p=await x.newPage();p.setDefaultTimeout(12000);p.on("pageerror",e=>console.log("ERR page",e.message));
await p.addInitScript(()=>{localStorage['shopee-affiliate-id']='"15300000000"'});await p.goto("http://localhost:5199");const L=JSON.parse(fs.readFileSync(S+"/videos/list.json"));
await p.locator('.ready').first().locator('.ready-head').click();const g=p.locator('.ready').first().getByRole('group',{name:'Product'}),c=g.getByRole('button',{name:/^Copy/});await c.click();await g.getByText('Copied').waitFor();const t=await p.evaluate(()=>navigator.clipboard.readText()),n=await g.locator('p span[lang=th]').innerText();
ok('copies only the name',t===n&&t.length>3,t);ok('change still there',await g.getByRole('button',{name:'Change'}).isVisible());await g.screenshot({path:S+'/copy.png'});await g.getByText('Copy',{exact:true}).waitFor();ok('goes back to Copy',true);
const h=(await c.boundingBox()).height;ok('easy to tap',h>=36,h);
await p.evaluate(()=>{navigator.clipboard.writeText=()=>Promise.reject(new Error('no'))});await c.click();ok('says when it cannot',await g.getByRole('alert').isVisible());
ok("no sideways scroll",await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await b.close()})().catch(e=>{console.log("ERR",e.message.slice(0,500));process.exit(1)})
