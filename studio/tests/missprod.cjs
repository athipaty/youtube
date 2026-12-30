const {chromium,devices}=require("playwright"),fs=require("fs");const S=__dirname;const get=p=>fetch("http://localhost:5301"+p).then(r=>r.text());const ok=(n,v,x="")=>console.log(v?"PASS":"FAIL",n,x);
(async()=>{const b=await chromium.launch();const x=await b.newContext({...devices["iPhone 13"],permissions:["clipboard-read","clipboard-write"]});const p=await x.newPage();p.setDefaultTimeout(12000);p.on("pageerror",e=>console.log("ERR page",e.message));const scopes=[];await p.exposeFunction("asked",s=>scopes.push(s));
await p.route("https://accounts.google.com/gsi/client",r=>r.fulfill({contentType:"text/javascript",body:`window.google={accounts:{oauth2:{initTokenClient:c=>({requestAccessToken(){asked(c.scope);setTimeout(()=>c.callback({access_token:"tok",expires_in:3600,scope:"openid "+c.scope}),50)}})}}}`}));
await p.goto("http://localhost:5199");const L=JSON.parse(fs.readFileSync(S+"/videos/list.json")),puts=async()=>JSON.parse(await get("/puts"));const LINK=n=>"https://s.shopee.co.th/an_redir?origin_link="+encodeURIComponent("https://shopee.co.th/search?keyword="+encodeURIComponent(n))+"&affiliate_id=14354840000";

await p.getByRole('button',{name:'Show my YouTube'}).click();const T=p.getByRole('button',{name:/videos without one/}),A=p.locator('.all-products');await T.waitFor();const n=+/(\d+) video/.exec(await T.textContent())[1];ok('counts them',n===5,n);
await T.click();ok('every row has a product',await A.locator('li').count()===n&&(await A.locator('li p span').allTextContents()).every(Boolean),(await A.locator('li p span').allTextContents()).join(', '));
await A.getByRole('textbox').fill('14354840000');await A.getByRole('button',{name:'Save ID'}).click();await A.scrollIntoViewIfNeeded();await p.screenshot({path:S+'/m0.png'});
// one video from its own line
const C=p.locator('.card').filter({has:p.getByAltText('Other scheduled video')});await p.locator('.tile').filter({has:p.getByAltText('Other scheduled video')}).click();await C.getByRole('button',{name:'YouTube affiliate: not added'}).click();const G=C.getByRole('group',{name:'Product'});await G.scrollIntoViewIfNeeded();await p.screenshot({path:S+'/m1.png'});
await get('/mode?m=putquota');await G.getByRole('button',{name:'OK, add it'}).click();await G.getByRole('alert').waitFor();ok('refusal is told, not marked',await C.getByRole('button',{name:'YouTube affiliate: not added'}).count()===1);
ok('asks for the edit permission',scopes.at(-1).split(' ').includes('https://www.googleapis.com/auth/youtube'));
await get('/mode?m=bad1');await A.getByRole('button',{name:'OK, add to all 5'}).click();await p.getByText('Added to 4 videos.').waitFor();ok('one refused video does not stop the rest',(await p.locator('[role=alert]').allTextContents()).some(t=>t.includes('1 video could not')));
let q=await puts();ok('four changed, right ones',q.length===4&&!q.some(y=>y.id==='C'),q.map(y=>y.id).join());
const y=q[0].snippet;ok('only the description changes',q[0].q==='?part=snippet'&&y.title==='T '+q[0].id&&y.categoryId==='22'&&y.tags.length===2&&y.defaultLanguage==='th'&&y.description.startsWith('เดิม')&&y.description.endsWith('#แท็ก')&&y.description.includes('an_redir'));
ok('the refused one is still listed',(await T.textContent()).includes('1 video'));await get('/mode?m=ok');
await G.getByRole('button',{name:'OK, add it'}).click();await C.getByRole('button',{name:'YouTube affiliate: added'}).waitFor();q=await puts();ok('one tap for one video',q.length===5&&q[4].id==='C');ok('list gone when all are done',await T.count()===0);await p.screenshot({path:S+'/m2.png'});
await C.getByRole('button',{name:'YouTube affiliate: added'}).click();await C.getByRole('button',{name:'Yes, change it'}).click();ok('undo brings it back',(await T.textContent()).includes('1 video'));
await T.click().catch(()=>{});if(!await A.count())await T.click();await A.getByRole('button',{name:'I already added one'}).click();ok('mark by hand without a change',await T.count()===0&&(await puts()).length===5);

ok("no sideways scroll",await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await b.close()})().catch(e=>{console.log("ERR",e.message.slice(0,500));process.exit(1)})
