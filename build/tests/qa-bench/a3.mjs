import {open,sleep,pop,clickT,clickS,clickX,hover,mi,O} from './qlib.mjs';
const {browser,page,errs}=await open({});
const log=(k,v)=>console.log('=== '+k+': '+v);
let fails=0;const ok=(c,m)=>{console.log((c?'  ok  ':'  FAIL ')+m);if(!c)fails++};
await page.evaluate(()=>{window.__reqs=[];window.__sample=async(p,o)=>{const T={};for(const t of o.tools||[])T[t.name]=t;const req=p.slice(p.lastIndexOf('## Request')+11);window.__reqs.push({req,tools:Object.keys(T),p});
  const out=window.__plan?await window.__plan(T,p,o,req):{text:'?'};const text=(out&&out.text)||'';o.onText&&o.onText({text,delta:text});return {text,truncated:false}}});
const plan=src=>page.evaluate(s=>{window.__plan=eval(s)},src);
const lastMsg=()=>page.evaluate(()=>document.querySelector('#aimsgs .amsg.a:last-child')?.innerText.replace(/\n/g,' | '));
const waitAI=async()=>{await sleep(200);await page.waitForFunction(()=>!aiBusy,null,{timeout:10000});await sleep(250)};
const U=()=>page.evaluate(()=>UNDO.length);
// setup: page with todos + db
await clickT(page,'button.si','New page');await clickX(page,'Page','.pop');await sleep(300);
await page.keyboard.type('Sprint notes');await page.keyboard.press('Enter');
for(const l of ['[] buy milk','fix the login bug','[] write report'])
{await page.keyboard.type(l);await page.keyboard.press('Enter')}
await page.keyboard.press('Backspace');
await page.keyboard.type('Plain paragraph about the quarterly planning and the very long meeting we had on Monday.');await sleep(300);
const pid=await page.evaluate(()=>cur);
log('blocks',await page.evaluate(()=>JSON.stringify(P.get(cur).blocks.map(b=>b.type+':'+inlineText(b.html||'')))));
// 1 Use with AI > Summarize this page
await plan(`async(T,p,o,req)=>{const r=await T.read_page.execute({id:"${pid}"});await T.apply.execute({ops:[{op:"insert",page:"${pid}",at:"top",md:"## Summary\\n- Two to-dos and a planning note"}]});return {text:"Added a summary at the top."}}`);
await page.evaluate(()=>commit());let u=await U();
await clickS(page,'button[title="Style, export, and more…"]');await hover(page,'.pop [role=menuitem]:has-text("Use with AI")');await mi(page,'Summarize this page');await waitAI();
ok(await page.evaluate(()=>P.get(cur).blocks[0].type==='h2'&&/Summary/.test(P.get(cur).blocks[0].html)),'1 Summarize this page inserted summary');ok(await U()===u+1,'1 one undo step');log('1 msg',await lastMsg());
{const b=await page.locator('.pbody .bt',{hasText:'Plain paragraph'}).boundingBox();await page.mouse.click(b.x+b.width-5,b.y+b.height/2)}await page.keyboard.press('Meta+z');await sleep(200);ok(await page.evaluate(()=>!/Summary/.test(P.get(cur).blocks[0].html||'')),'1 ⌘Z removes summary');
// 2 Apps > My Tasks (read-only)
await plan(`async(T,p,o,req)=>{const r=await T.search.execute({query:"to-do"});return {text:"Open to-dos: [Sprint notes](page:${pid}) — buy milk, write report."}}`);
u=await U();await clickS(page,'button[title="Library, Trash, more…"]');await mi(page,'My Tasks');await waitAI();
ok(/Sprint notes/.test(await lastMsg())&&await U()===u,'2 My Tasks answered, no change');log('2 req',(await page.evaluate(()=>window.__reqs.at(-1).req)).slice(0,120));
// 3 New database card: describe
await page.evaluate(id=>go(id),pid);await sleep(200);
await page.keyboard.press('Meta+n');await sleep(300);await page.keyboard.type('DB host');await page.keyboard.press('Enter');
const hostId=await page.evaluate(()=>cur);
await clickX(page,'Database','.pbody, #view');await sleep(300);
await plan(`async(T,p,o,req)=>{await T.apply.execute({ops:[{op:"create_database",parent:"${hostId}",title:"Reading log",properties:[{name:"Author",type:"text"},{name:"Status",type:"status",options:["To read","Done"]},{name:"Pages",type:"number"}],rows:[{title:"Dune",props:{Author:"Herbert",Status:"Done",Pages:600}},{title:"Emma",props:{Author:"Austen",Status:"To read",Pages:400}}]}]});return {text:"Created a reading log."}}`);
u=await U();await page.locator('.modal textarea, .modal input').first().click();await page.keyboard.type('a reading log with author, status, pages');await page.keyboard.press('Enter');await waitAI();
const db=await page.evaluate(()=>{const d=[...P.values()].find(x=>x.kind==='db'&&x.title==='Reading log');return d?{id:d.id,n:kidsOf(d.id).length,props:d.schema.map(s=>s.name+':'+s.type)}:null});
ok(db&&db.n===2,'3 describe → database created '+JSON.stringify(db));ok(await U()===u+1,'3 one undo step');log('3 msg',await lastMsg());
// open db
await page.evaluate(id=>go(id),db.id);await sleep(400);
// 4 New ▾ > Add rows with AI
await plan(`async(T,p,o,req)=>{await T.apply.execute({ops:[{op:"add_rows",database:"${db.id}",rows:[{title:"Ulysses",props:{Author:"Joyce",Pages:700}}]}]});return {text:"Added one row."}}`);
u=await U();await clickS(page,'button[title="More ways to add"]');await mi(page,'Add rows with AI');await sleep(300);
log('4 after click', (await page.evaluate(()=>[document.querySelector('#aiin textarea')?.value, !!document.querySelector('.modal')]).then(JSON.stringify)));
if(await page.evaluate(()=>!aiBusy&&!!document.querySelector('#aiin textarea')&&document.activeElement===document.querySelector('#aiin textarea'))){await page.keyboard.type('one classic novel');await page.keyboard.press('Enter')}
else if(await page.locator('.modal textarea,.modal input').count()){await page.locator('.modal textarea,.modal input').first().click();await page.keyboard.type('one classic novel');await page.keyboard.press('Enter')}
await waitAI();ok(await page.evaluate(id=>kidsOf(id).length,db.id)===3,'4 Add rows with AI added a row');ok(await U()===u+1,'4 one undo');log('4 msg',await lastMsg());
// 5 View settings > Automations
await plan(`async(T,p,o,req)=>{await T.apply.execute({ops:[{op:"update_rows",database:"${db.id}",where:[{property:"Status",op:"is",value:"To read"}],set:{Pages:1}}]});return {text:"Done."}}`);
u=await U();await clickS(page,'button[title="View settings"]');await mi(page,'Automations');await sleep(300);
log('5 prefill',await page.evaluate(()=>document.querySelector('#aiin textarea')?.value));
await page.keyboard.type('set pages to 1 for To read');await page.keyboard.press('Enter');await waitAI();
ok(await page.evaluate(id=>{const d=P.get(id);const pr=d.schema.find(s=>s.name==='Pages');return kidsOf(id).filter(r=>propText(d,r,pr,true)==='1').length},db.id)>=1,'5 Automations request changed rows');ok(await U()===u+1,'5 one undo');log('5 msg',await lastMsg());
// 6 column header Calculate
await plan(`async(T,p,o,req)=>{const r=await T.read_database.execute({id:"${db.id}"});return {text:"Sum of Pages: 1701"}}`);
await clickS(page,'#ai button[title=Close]');await sleep(300);u=await U();log('hdrs',await page.evaluate(()=>[...document.querySelectorAll('th, .th, [class*=hcell]')].map(e=>e.className+':'+e.innerText.trim()).join(' ; ')));{const L=page.locator('#view').getByText('Pages',{exact:true}).filter({visible:true});log('n',await L.count());const b=await L.first().boundingBox();await page.mouse.click(b.x+5,b.y+5);await sleep(300)}log('6 pop',await pop(page));await hover(page,'.pop [role=menuitem]:has-text("Calculate")');await sleep(200);log('6 calc menu',(await pop(page)).split('>>>').pop());
try{await mi(page,'Sum');await waitAI();log('6 msg',await lastMsg());ok(await U()===u,'6 calculate no change')}catch(e){log('6','ERR '+e.message.slice(0,80))}
await page.keyboard.press('Escape');
// 7 AI autofill toolbar (sample.json)
await page.evaluate(()=>{window.__sampleJson=async(p)=>{window.__lastJ=p;const m=p.match(/"id":\s*"([^"]+)"/g)||[];const o={};for(const x of m){o[x.split('"')[3]]="auto summary"}return o}});
u=await U();await clickS(page,'button[title="AI autofill"]');log('7 menu',await pop(page));
try{await mi(page,'Author');await sleep(300);log('7 dlg',await page.evaluate(()=>[...document.querySelectorAll('.modal')].pop()?.innerText.replace(/\n/g,' | ')));
 await page.locator('.modal textarea,.modal input[type=text]').first().click();await page.keyboard.type('a short summary');{const cb=page.locator('.modal input[type=checkbox]').first();const b=await cb.boundingBox();await page.mouse.click(b.x+b.width/2,b.y+b.height/2)}
 const fb=page.locator('.modal .mfoot .pri').first();const bb=await fb.boundingBox();await page.mouse.click(bb.x+5,bb.y+5);await sleep(1500);
 log('7 after',await page.evaluate(()=>[...document.querySelectorAll('.modal')].pop()?.innerText.replace(/\n/g,' | ')));
 ok(await page.evaluate(id=>{const d=P.get(id);const pr=d.schema.find(s=>s.name==='Author');return kidsOf(id).filter(r=>propText(d,r,pr,true)==='auto summary').length},db.id)>=1,'7 autofill filled');ok(await U()===u+1,'7 one undo '+u+'->'+await U());
}catch(e){log('7','ERR '+e.message.slice(0,100))}
await page.keyboard.press('Escape');await page.keyboard.press('Escape');
console.log('errs',errs,'fails',fails);await browser.close();
