import {open,sleep,pop,clickT,clickS,clickX,hover,mi,O} from './qlib.mjs';
const {browser,page,errs}=await open({});
const log=(k,v)=>console.log('=== '+k+': '+v);
let fails=0;const ok=(c,m)=>{console.log((c?'  ok  ':'  FAIL ')+m);if(!c)fails++};
const ev=(f,a)=>page.evaluate(f,a);
await ev(()=>{window.__reqs=[];window.__sample=async(p,o)=>{const T={};for(const t of o.tools||[])T[t.name]=t;window.__reqs.push(p);const out=window.__plan?await window.__plan(T,p,o):{text:'ok'};const text=(out&&out.text)||'';o.onText&&o.onText({text,delta:text});return {text,truncated:false}}});
const plan=src=>ev(s=>{window.__plan=eval(s)},src);
const waitAI=async()=>{await sleep(200);await page.waitForFunction(()=>!aiBusy&&!(aibar&&aibar.phase==='writing'),null,{timeout:10000});await sleep(250)};
const U=()=>ev(()=>{commit();return UNDO.length});
await page.keyboard.press('Meta+n');await sleep(300);await page.keyboard.type('Host');
await clickX(page,'Database','#view .gsw');await sleep(300);
const db=await ev(()=>new Promise(r=>setTimeout(r,10))).then(()=>null);
await plan(`async(T,p)=>{const m=p.match(/\\(id ([0-9a-f]{32})/);await T.apply.execute({ops:[{op:"create_database",parent:m?m[1]:"root",title:"Books",properties:[{name:"Pages",type:"number"},{name:"Status",type:"status",options:["To read","Done"]}],rows:[{title:"Dune",props:{Pages:600,Status:"Done"}},{title:"Emma",props:{Pages:400,Status:"To read"}}]}]});return {text:"Created."}}`);
await page.locator('.modal textarea,.modal input').first().click();await page.keyboard.type('books');await page.keyboard.press('Enter');await waitAI();
const D=await ev(()=>[...P.values()].find(p=>p.kind==='db'&&p.title==='Books')?.id);ok(!!D,'db created via describe');
await ev(d=>go(d),D);await sleep(400);if(await page.locator('#ai').isVisible())await clickS(page,'#ai button[title=Close]');
// 1 toolbar Automations ⚡
await plan(`async T=>{await T.apply.execute({ops:[{op:"update_rows",database:"${D}",where:[{property:"Status",op:"is",value:"To read"}],set:{Status:"Done"}}]});return {text:"Marked as done."}}`);
let u=await U();await clickS(page,'button[title="Automations"]');await sleep(300);log('prefill',await ev(()=>document.querySelector('#aiin textarea')?.value));
await page.keyboard.type('mark all as done');await page.keyboard.press('Enter');await waitAI();
ok(await ev(d=>{const x=P.get(d);const s=x.schema.find(q=>q.name==='Status');return kidsOf(d).every(r=>propText(x,P.get(r.id||r)||r,s,true)==='Done')},D),'toolbar ⚡ Automations changed rows');ok(await U()===u+1,'one undo');
await clickS(page,'#ai button[title=Close]');
// 2 + Add property › Formula
await plan(`async T=>{const r=JSON.parse(await T.read_database.execute({id:"${D}"}));await T.apply.execute({ops:[{op:"update_rows",database:"${D}",rows:[{id:"Dune",props:{"Formula":"1200"}},{id:"Emma",props:{"Formula":"800"}}]}]});return {text:"Filled."}}`).catch(()=>{});
await plan(`async T=>{await T.apply.execute({ops:[{op:"update_rows",database:"${D}",rows:[{id:"Dune",props:{"Formula":"1200"}},{id:"Emma",props:{"Formula":"800"}}]}]});return {text:"Filled."}}`);
u=await U();await clickS(page,'button[title="Add a property"]');await page.mouse.move(5,600);await page.locator('.pop input').nth(1).click().catch(()=>{});await page.keyboard.type('Formula');await sleep(200);log('addprop rows',await ev(()=>[...document.querySelectorAll('.pop .mi')].map(e=>(e.classList.contains('on')?'*':'')+e.innerText.split('\n')[0]).join(',')));await page.keyboard.press('Enter');await sleep(400);log('schema',await ev(d=>P.get(d).schema.map(s=>s.name).join(','),D));
log('formula prefill',await ev(()=>document.querySelector('#aiin textarea')?.value));await page.keyboard.type('Pages times 2');await page.keyboard.press('Enter');await waitAI();
ok(await ev(d=>{const x=P.get(d);const s=x.schema.find(q=>q.name==='Formula');return !!s&&kidsOf(d).some(r=>propText(x,P.get(r.id||r)||r,s,true)==='1200')},D),'Formula property filled by AI');
log('formula msg',await ev(()=>document.querySelector('#aimsgs .amsg.a:last-child')?.innerText.replace(/\n/g,' | ')));
await clickS(page,'#ai button[title=Close]');
// 3 column header › AI autofill (json)
await ev(()=>{window.__sampleJson=async p=>{const o={};for(const m of p.matchAll(/"id":\s*"([0-9a-f]{32})"/g))o[m[1]]=7;return o}});
u=await U();{const L=page.locator('#view').getByText('Pages',{exact:true}).first();const b=await L.boundingBox();await page.mouse.click(b.x+5,b.y+5);await sleep(300)}
await mi(page,'AI autofill');await sleep(300);log('col autofill dlg',await ev(()=>[...document.querySelectorAll('.modal')].pop()?.innerText.replace(/\n/g,' | ')));
await page.locator('.modal textarea,.modal input[type=text]').first().click().catch(()=>{});await page.keyboard.type('a number');
const cb=page.locator('.modal input[type=checkbox]').first();if(await cb.count()&&await cb.isChecked())await cb.click();
await page.locator('.modal .mfoot .pri').first().click();await sleep(1500);await ev(()=>{const b=[...document.querySelectorAll('.modal .mfoot .btn,.modal .mfoot .pri')].pop();b&&/Done|Close|OK|完成|关闭/.test(b.textContent)&&b.click()});
ok(await ev(d=>{const x=P.get(d);const s=x.schema.find(q=>q.name==='Pages');return kidsOf(d).every(r=>propText(x,P.get(r.id||r)||r,s,true)==='7')},D),'column AI autofill filled');ok(await U()===u+1,'one undo '+u+'->'+await U());
await page.keyboard.press('Escape');
// 4 block menu › Skills › Improve writing; 5 selection card › Translate › Français
await page.keyboard.press('Meta+n');await sleep(300);await page.keyboard.type('Txt');await page.keyboard.press('Enter');await page.keyboard.type('this sentence are bad written');await sleep(300);
await plan(`async()=>({text:"This sentence is badly written."})`);
const blk=await page.locator('.pbody .blk').first().boundingBox();await page.mouse.move(blk.x+60,blk.y+blk.height/2);await sleep(200);
await clickS(page,'.gh');await hover(page,'.pop [role=menuitem]:has-text("Skills")');await sleep(300);await mi(page,'Improve writing');await waitAI();
log('skills review',await ev(()=>document.querySelector('.aibar')?.innerText.replace(/\n/g,' | ')));
u=await U();await page.keyboard.press('Enter');await sleep(300);
ok(await ev(()=>inlineText(P.get(cur).blocks[0].html))==='This sentence is badly written.','block menu Skills › Improve writing replaced');ok(await U()===u+1,'one undo');
await plan(`async()=>({text:"Cette phrase est mal écrite."})`);
const t=await page.locator('.pbody .bt').first().boundingBox();await page.mouse.click(t.x+5,t.y+t.height/2,{clickCount:3});await sleep(400);
await clickS(page,'#fmt .fsk:has-text("Translate")');await sleep(250);await mi(page,'Français');await waitAI();
log('translate review',await ev(()=>document.querySelector('.aibar')?.innerText.replace(/\n/g,' | ')));await page.keyboard.press('Enter');await sleep(300);
ok(/Cette phrase/.test(await ev(()=>inlineText(P.get(cur).blocks[0].html))),'selection Translate › Français applied');
// 6 Edit with AI free prompt with fake claim
await plan(`async()=>({text:"I've updated the page."})`);
await page.mouse.click(t.x+5,t.y+t.height/2,{clickCount:3});await sleep(400);await clickS(page,'#fmt .aiedit, #fmt button:has-text("Edit with AI")');await sleep(250);
await page.keyboard.type('make it formal');await page.keyboard.press('Enter');await waitAI();log('edit with AI fake claim',await ev(()=>document.querySelector('.aibar')?.innerText.replace(/\n/g,' | ')));
console.log('errs',errs,'fails',fails);await browser.close();
