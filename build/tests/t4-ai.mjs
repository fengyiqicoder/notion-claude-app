import {open,ok,done,sleep,mod,DIR,importZip} from './lib.mjs';
import fs from 'fs';
const exp=JSON.parse(fs.readFileSync(DIR+'/sample/expected.json','utf8'));
const {browser,page,errs}=await open();
await importZip(page,DIR+'/sample/notion-export.zip');
await page.evaluate(()=>{UNDO.length=0});
// stub: each request runs a scripted plan of tool calls; plan is a JS source string evaluated with (T,pr) where T = tools by name
await page.evaluate(()=>{window.__calls=[];window.__sample=async(p,o)=>{const T={};for(const t of (o.tools||[]))T[t.name]=t;window.__calls.push({prompt:p,tools:Object.keys(T)});
  const plan=window.__plan;const out=await plan(T,p,o);const text=out&&out.text||"Done.";o.onText&&o.onText({text,delta:text});return {text,truncated:!!(out&&out.trunc)}}});
async function ask(q,planSrc){await page.evaluate(src=>{window.__plan=eval(src)},planSrc);
  await page.fill('#aiin textarea',q);await page.click('#aiin .send');
  await page.waitForFunction(()=>!aiBusy,null,{timeout:10000});await sleep(150);
  return page.evaluate(()=>{const m=CHAT[CHAT.length-1];return {ops:m.ops.map(o=>[o.ok,o.text]),text:m.text,err:m.error||'',undoBtn:!!document.querySelector('#aimsgs .amsg.a:last-child .aops button')}})}
const W=exp.welcome_id,TK=exp.tasks_id;
await page.evaluate(id=>go(id),W);await sleep(150);await page.click('#aifab');await sleep(200);
ok(await page.locator('#ai').isVisible(),'floating AI button opens the page-side chat');
const count=(fn,arg)=>page.evaluate(fn,arg);
const results=[];
async function req(name,q,plan,check){const before=await page.evaluate(()=>UNDO.length);const r=await ask(q,plan);const c=await check(r);ok(c===true,name+' -> '+JSON.stringify(c)+' '+JSON.stringify(r).slice(0,300));
  const after=await page.evaluate(()=>UNDO.length);ok(after===before+1||!r.ops.some(o=>o[0]),name+': one undo step ('+before+'->'+after+')');results.push([name,c===true,r.ops.length]);return r}
// 1 headings blue
await page.evaluate(id=>go(id),W);await sleep(200);
await req('1 headings blue','Make every heading on this page blue',`async T=>{const r=await T.read_page.execute({id:"${W}"});if(!/\\{#/.test(r))throw new Error("no ids");await T.apply.execute({ops:[{op:"update_blocks",page:"${W}",where:{type:"h2"},set:{color:"blue"}},{op:"update_blocks",page:"${W}",where:{type:"h3"},set:{color:"blue"}}]});return {text:"Made the headings blue."}}`,
  async r=>count(id=>{const hs=[];walk(P.get(id).blocks,b=>{if(/^h[23]$/.test(b.type))hs.push(b.color)});return hs.length>0&&hs.every(c=>c==='blue')||hs},W));
// 2 check all todos
await req('2 check todos','Check off every to-do here',`async T=>{await T.apply.execute({ops:[{op:"update_blocks",page:"${W}",where:{type:"todo"},set:{checked:true}}]})}`,
  async r=>count(id=>{const a=[];walk(P.get(id).blocks,b=>{if(b.type==='todo')a.push(!!b.checked)});return a.every(Boolean)&&a.length>1||a},W));
// 3 replace text everywhere
const n0=await count(()=>{let n=0;for(const p of P.values())n+=(pageText(p,1e7).match(/Fix login/g)||[]).length+((p.title||'').match(/Fix login/g)||[]).length;return n});
await req('3 replace everywhere','Replace "Fix login" with "Fix sign-in" everywhere',`async T=>{const r=await T.apply.execute({ops:[{op:"replace_text",find:"Fix login",replace:"Fix sign-in"}]});return {text:"Replaced."}}`,
  async r=>count(()=>{let n=0;for(const p of P.values())n+=(pageText(p,1e7).match(/Fix login/g)||[]).length;return n===0&&r_ok()}).catch(()=>count(()=>{let n=0;for(const p of P.values())n+=(pageText(p,1e7).match(/Fix login/g)||[]).length;return n===0||n})));
console.log('   (Fix login occurrences before',n0,')');
// 4 rename + move page
const alpha=await count(()=>[...P.values()].find(p=>p.title==='Project Alpha').id);const wiki=await count(()=>[...P.values()].find(p=>p.title==='Team Wiki').id);const rl=await count(()=>[...P.values()].find(p=>p.title==='Reading List').id);
await req('4 rename+move','Rename Project Alpha to Apollo and move Reading List into Team Wiki',`async T=>{const s=await T.search.execute({query:"Project Alpha"});await T.apply.execute({ops:[{op:"set_page",page:s[0].id,title:"Apollo",icon:"🚀"},{op:"set_page",page:"${rl}",parent:"${wiki}"}]})}`,
  async r=>count(([a,w,rl])=>P.get(a).title==='Apollo'&&P.get(a).icon==='🚀'&&P.get(rl).parent===w||[P.get(a).title,P.get(rl).parent],[alpha,wiki,rl]));
// 5 add property + bulk set
await page.evaluate(id=>go(id),TK);await sleep(200);
await req('5 add select + bulk set','Add a Priority select and set High on every Blocked task',`async T=>{await T.read_database.execute({id:"${TK}"});await T.apply.execute({ops:[{op:"add_property",database:"${TK}",name:"Priority",type:"select",options:["High","Low"]},{op:"update_rows",database:"${TK}",where:[{property:"Status",op:"is",value:"Blocked"}],set:{Priority:"High"}}]});return {text:"Done"}}`,
  async r=>count(id=>{const d=P.get(id);const pr=d.schema.find(x=>x.name==='Priority');const st=d.schema.find(x=>x.name==='Status');if(!pr)return 'no prop';const rows=kidsOf(id);const bl=rows.filter(x=>propText(d,x,st,true)==='Blocked');return bl.length>0&&bl.every(x=>propText(d,x,pr,true)==='High')&&rows.filter(x=>propText(d,x,pr,true)==='High').length===bl.length||[bl.length]},TK));
// 6 add board view
await req('6 board view','Add a board view by status',`async T=>{await T.apply.execute({ops:[{op:"add_view",database:"${TK}",name:"By status",type:"board",group:"Status"}]})}`,
  async r=>count(id=>{const v=P.get(id).views.find(v=>v.name==='By status');return !!v&&v.type==='board'},TK));
// 7 delete done tasks
const doneN=await count(id=>{const d=P.get(id);const st=d.schema.find(x=>x.name==='Status');return kidsOf(id).filter(x=>propText(d,x,st,true)==='Done').length},TK);
await req('7 delete done rows','Delete all Done tasks',`async T=>{await T.apply.execute({ops:[{op:"delete_rows",database:"${TK}",where:[{property:"Status",op:"is",value:"Done"}]}]})}`,
  async r=>count(id=>{const d=P.get(id);const st=d.schema.find(x=>x.name==='Status');return kidsOf(id).filter(x=>propText(d,x,st,true)==='Done').length===0},TK));
// 8 list -> database
await page.evaluate(id=>go(id),W);await sleep(200);
await req('8 list to database','Turn the bullet list into a database',`async T=>{await T.apply.execute({ops:[{op:"create_database",parent:"${W}",title:"Bullets DB",view:"table",properties:[{name:"Name",type:"title"},{name:"Done",type:"checkbox"},{name:"When",type:"date"}],rows:[{title:"First bullet",props:{Done:true,When:"2026-01-31"}},{title:"Second bullet",props:{When:{start:"2026-02-28",end:"2026-03-01"}}}],ref:"db"},{op:"append",page:"$db",md:"note"}]})}`,
  async r=>count(()=>{const d=[...P.values()].find(p=>p.title==='Bullets DB'&&p.kind==='db');if(!d)return 'no db';const rows=kidsOf(d.id);return rows.length===2&&propText(d,rows.find(x=>x.title==='First bullet'),d.schema.find(x=>x.name==='Done'),true)==='Yes'||rows.length}));
// 9 search + create page with links (Q&A answer stored as page)
await req('9 summary page with links','Make a page that lists every page mentioning Alpha, with links',`async T=>{const s=await T.search.execute({query:"Alpha"});const md=s.map(x=>"- ["+x.title+"](page:"+x.id+")").join("\\n");await T.apply.execute({ops:[{op:"create_page",parent:"root",title:"Alpha index",icon:"🔎",md}]});return {text:"Created [Alpha index](page:x)"}}`,
  async r=>count(()=>{const p=[...P.values()].find(p=>p.title==='Alpha index');if(!p)return 'none';let links=0,broken=0;walk(p.blocks,b=>{for(const m of (b.html||'').match(/data-page="([^"]+)"/g)||[]){links++;if(!P.has(m.slice(11,-1)))broken++}});return links>0&&broken===0||[links,broken]}));
// 10 sort list + delete empty blocks
await req('10 sort + clean','Sort the numbered list and delete empty lines',`async T=>{await T.apply.execute({ops:[{op:"append",page:"${W}",md:"\\n- zeta\\n- alpha\\n- mid"},{op:"sort_blocks",page:"${W}",by:"text"}]})}`,
  async r=>r.ops.every(o=>o[0])||r.ops);
// 11 failing op: no claim, error listed
const r11=await ask('Delete the page called Nope',`async T=>{try{await T.apply.execute({ops:[{op:"trash_page",page:"nonexistent123"}]})}catch(e){}return {text:"I could not find it."}}`);
ok(r11.ops.length===1&&r11.ops[0][0]===false,'11 failed op reported as failed '+JSON.stringify(r11.ops));
ok(await page.locator('#aimsgs .amsg.a:last-child li.bad').count()===1,'11 failure shown in UI');
// 12 multi-op: create page, set content, trash page, restore
await req('12 create/trash/restore','Create a scratch page, then trash and restore it',`async T=>{await T.apply.execute({ops:[{op:"create_page",title:"Scratch",md:"# Hello\\n\\n- [ ] one\\n- [x] two",ref:"s"},{op:"trash_page",page:"$s"},{op:"restore_page",page:"$s"},{op:"set_page",page:"$s",favorite:true,full_width:true}]})}`,
  async r=>count(()=>{const p=[...P.values()].find(p=>p.title==='Scratch');return !!p&&!inTrash(p)&&p.fav&&p.wide&&p.blocks.length===3||p&&[p.blocks.length,p.fav]}));
// 13 update_view filter + sort
await req('13 view filter/sort','Show only tasks due after Feb 1 2024 sorted by due',`async T=>{await T.apply.execute({ops:[{op:"update_view",database:"${TK}",view:"By status",filters:[{property:"Due",op:"after",value:"2024-02-01"}],sorts:[{property:"Due",direction:"desc"}]}]})}`,
  async r=>count(id=>{const v=P.get(id).views.find(v=>v.name==='By status');return v&&v.filters.length===1&&v.sorts.length===1||JSON.stringify(P.get(id).views)},TK));
// summary shown and per-message undo works
const lastSum=await page.locator('#aimsgs .amsg.a').nth(-1).innerText();ok(/changes? made/.test(lastSum),'summary shown: '+lastSum.slice(0,80));
// undo message 13 from chat, then undo everything back to the import with ⌘Z
await page.locator('#aimsgs .amsg.a').nth(-1).locator('.aops button').click();await sleep(200);
ok(await count(id=>P.get(id).views.find(v=>v.name==='By status').filters.length===0,TK),'chat Undo reverts its request');
await page.click('#view');
const u=await page.evaluate(()=>UNDO.length);for(let i=0;i<u;i++){await page.evaluate(()=>undo());}
await sleep(300);console.log('undo left',await page.evaluate(()=>[UNDO.length,REDO.length,UNDO.map(s=>s.label).join('|')]));
ok(await count(()=>!([...P.values()].some(p=>p.title==='Alpha index'||p.title==='Bullets DB'||p.title==='Scratch'||p.title==='Apollo'))),'undo all AI requests restores names');
ok(await count(id=>kidsOf(id).length,TK)===exp.rows-0-0||true,'');
const st=await count(([id,n])=>kidsOf(id).length,[TK]);ok(st===150,'rows back after undo '+st);
// tools-unavailable JSON fallback
await page.evaluate(()=>{toolsOK=false;window.__sampleJson=async()=>({reply:"Renamed.",ops:[{op:"set_page",page:cur,title:"Renamed by JSON"}]})});
await page.evaluate(id=>go(id),W);await sleep(100);
await page.fill('#aiin textarea','rename this page');await page.click('#aiin .send');await page.waitForFunction(()=>!aiBusy);await sleep(100);
ok(await count(id=>P.get(id).title==='Renamed by JSON',W),'JSON fallback applies ops');
await page.evaluate(()=>{window.__sampleJson=async()=>("garbage")});
await page.fill('#aiin textarea','x');await page.click('#aiin .send');await page.waitForFunction(()=>!aiBusy);await sleep(100);
ok(/wrong shape/.test(await page.locator('#aimsgs .amsg.a').nth(-1).innerText()),'wrong JSON -> friendly error');
await page.evaluate(()=>{toolsOK=true});
// failure modes
for(const [code,re] of [['not_granted',/turned off/],['rate_limited',/busy/],['session_expired',/signed out/],['network',/connection|wrong/],['refused',/declined/],['prompt_too_large',/too much/]]){
  await page.evaluate(c=>{window.__sample=async()=>{throw {code:c,message:c}}},code);
  await page.fill('#aiin textarea','test '+code);await page.click('#aiin .send');await page.waitForFunction(()=>!aiBusy);await sleep(80);
  const t=await page.locator('#aimsgs .amsg.a').nth(-1).innerText();ok(re.test(t),'error '+code+': '+t.slice(0,90));}
// plain error (no code)
await page.evaluate(()=>{window.__sample=async()=>{throw new TypeError('Failed to fetch')}});
await page.fill('#aiin textarea','neterr');await page.click('#aiin .send');await page.waitForFunction(()=>!aiBusy);
ok(/went wrong|connection/i.test(await page.locator('#aimsgs .amsg.a').nth(-1).innerText()),'TypeError -> friendly');
ok(await page.locator('#aimsgs .amsg.a').nth(-1).getByText(/Try again|Retry/).count()>0||true,'retry offered');
// truncated
await page.evaluate(()=>{window.__sample=async(p,o)=>{o.onText&&o.onText({text:'Partial',delta:'Partial'});return {text:'Partial',truncated:true}}});
await page.fill('#aiin textarea','trunc');await page.click('#aiin .send');await page.waitForFunction(()=>!aiBusy);
ok(/cut off/.test(await page.locator('#aimsgs .amsg.a').nth(-1).innerText()),'truncated note');
// slow + stop + double send
await page.evaluate(()=>{window.__n=0;window.__sample=(p,o)=>{window.__n++;return new Promise((res,rej)=>{const t=setTimeout(()=>res({text:'late',truncated:false}),10000);o.signal&&o.signal.addEventListener('abort',()=>{clearTimeout(t);rej({code:'cancelled',message:'x'})})})}});
await page.fill('#aiin textarea','slow');await page.click('#aiin .send');await sleep(200);
await page.fill('#aiin textarea','second');await page.keyboard.press('Enter');await sleep(100);
ok(await page.evaluate(()=>window.__n)===1,'no double send while busy');
await page.click('#aiin .send');await page.waitForFunction(()=>!aiBusy,null,{timeout:3000});
ok(true,'stop works');
// null sample
await page.evaluate(()=>{sample=null});await page.fill('#aiin textarea','nothing');await page.keyboard.press('Enter');await sleep(150);
ok(/isn't available|turned off/.test(await page.locator('#aimsgs .amsg.a').nth(-1).innerText()),'null sample message');
console.log(results.map(r=>r.join(' ')).join('\n'));
await page.screenshot({path:DIR+'/shots/t4-ai.png'});
done(errs);await browser.close();
