const {chromium,devices}=require("playwright"),fs=require("fs");const S=__dirname;const get=p=>fetch("http://localhost:5301"+p).then(r=>r.text());const ok=(n,v,x="")=>console.log(v?"PASS":"FAIL",n,x);
(async()=>{const b=await chromium.launch();const x=await b.newContext({...devices["iPhone 13"],permissions:["clipboard-read","clipboard-write"]});const p=await x.newPage();p.setDefaultTimeout(12000);p.on("pageerror",e=>console.log("ERR page",e.message));const scopes=[];await p.exposeFunction("asked",s=>scopes.push(s));
await p.route("https://accounts.google.com/gsi/client",r=>r.fulfill({contentType:"text/javascript",body:`window.google={accounts:{oauth2:{initTokenClient:c=>({requestAccessToken(){asked(c.scope);setTimeout(()=>c.callback({access_token:"tok",expires_in:3600,scope:"openid "+c.scope}),50)}})}}}`}));
await p.goto("http://localhost:5199");const L=JSON.parse(fs.readFileSync(S+"/videos/list.json")),puts=async()=>JSON.parse(await get("/puts"));const LINK=n=>"https://s.shopee.co.th/an_redir?origin_link="+encodeURIComponent("https://shopee.co.th/search?keyword="+encodeURIComponent(n))+"&affiliate_id=14354840000";

const v=L[0],F=p.locator('.ready').first(),B=n=>F.getByRole('button',{name:n,exact:true}),G=F.getByRole('group',{name:'Product'}),D=F.locator('textarea');
await F.locator('.ready-head').click();ok('product chosen already',(await G.textContent()).includes(v.product.name));
await G.getByRole('textbox').fill('myname');await B('Save ID').click();ok('wrong ID refused',await G.getByRole('alert').count()===1);
await G.getByRole('textbox').fill('14354840000');await B('Save ID').click();await p.waitForTimeout(400);let d=await D.inputValue();ok('link made by itself, before hashtags',d.includes(v.product.name+'\n'+LINK(v.product.name))&&d.split('\n\n').at(-1).startsWith('#'));
await B('Change').click();await G.getByRole('textbox').fill('ร่มกันแดด');await B('Save product').click();await p.waitForTimeout(400);d=await D.inputValue();ok('change replaces it',d.includes(LINK('ร่มกันแดด'))&&d.split('an_redir').length===2);await p.screenshot({path:S+'/p0.png',fullPage:true});
await D.fill(d+' แก้');
await F.getByRole('button',{name:/^Upload (to YouTube|and schedule)$/}).click();await F.getByText('Cover sent to YouTube').waitFor({timeout:30000});const r=JSON.parse(await get('/log'));ok('upload carries link and own edits',r.meta.snippet.description.includes(LINK('ร่มกันแดด'))&&r.meta.snippet.description.endsWith('แก้'));
ok('marked with no press at all',await G.getByText('Product added.').count()===1&&!(await puts()).some(y=>y.id==='TEST123'));await p.screenshot({path:S+'/p1.png',fullPage:true});
await B('Copy description').click();await p.waitForTimeout(300);ok('Facebook text has it',(await p.evaluate(()=>navigator.clipboard.readText())).includes(LINK('ร่มกันแดด')));
await p.reload();await F.locator('.ready-head').click();ok('remembered',(await D.inputValue()).includes(LINK('ร่มกันแดด'))&&await G.getByText('Product added.').count()===1);
await F.locator('.ready-head').click();const Q=p.locator('.ready').nth(3);await Q.locator('.ready-head').click();ok('next video asks nothing',(await Q.locator('textarea').inputValue()).includes(LINK(L[3].product.name))&&await Q.getByText('Affiliate ID').count()===0);

ok("no sideways scroll",await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await b.close()})().catch(e=>{console.log("ERR",e.message.slice(0,500));process.exit(1)})
