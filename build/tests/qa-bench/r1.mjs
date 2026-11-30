import {open,sleep,O} from './qlib.mjs';
const H=O+'hostile/';
let fails=0;const ok=(c,m)=>{console.log((c?'  ok  ':'  FAIL ')+m);if(!c)fails++};
const {browser,ctx,page,errs}=await open({});
const ev=(f,a)=>page.evaluate(f,a);
page.on('dialog',d=>{ok(false,'dialog fired: '+d.message());d.dismiss()});
async function imp(file){await ev(()=>openImport());await sleep(200);const [fc]=await Promise.all([page.waitForEvent('filechooser'),page.click('.drop')]);await fc.setFiles(file);
  const t0=Date.now();await page.waitForFunction(()=>[...document.querySelectorAll('.modal h2')].some(h=>/Import finished|导入完成|Couldn't|无法|Nothing/.test(h.textContent)),null,{timeout:60000}).catch(()=>{});
  const sum=await ev(()=>[...document.querySelectorAll('.modal')].pop()?.innerText.replace(/\n/g,' | ').slice(0,200));await ev(()=>{document.querySelectorAll('.modal .mfoot .pri').forEach(b=>b.click())});await sleep(300);return [sum,Date.now()-t0]}
for(const f of ['evil.md','evil.html','evil.csv','evil-notion.zip']){const [s,t]=await imp(H+f);console.log(f,t+'ms',s);ok(!(await ev(()=>window.__pwn)),f+': nothing executed');
  ok(!(await ev(()=>document.querySelector('#view script, #view [onerror], #view [onclick], #view iframe, #view a[href^="javascript"], #side [onerror]'))),f+': no live markup in DOM')}
// open imported pages to render them
const ids=await ev(()=>[...P.values()].map(p=>p.id));for(const id of ids.slice(0,40)){await ev(i=>go(i),id);await sleep(30)}
ok(!(await ev(()=>window.__pwn)),'rendering imported pages executed nothing');
ok(!(await ev(()=>[...P.values()].some(p=>/\.\.\/|passwd/.test(p.title)))),'no traversal page names? '+JSON.stringify(await ev(()=>[...P.values()].map(p=>p.title.slice(0,40)).filter(t=>/passwd|\.\./.test(t)))));
// backup restore hostile
await ev(()=>{window.__fp=null});
await page.click('button[title=Workspace]');await sleep(200);const [fc]=await Promise.all([page.waitForEvent('filechooser',{timeout:10000}),page.locator('.pop [role=menuitem]',{hasText:'Restore from backup'}).click()]);await fc.setFiles(H+'evil-backup.zip');await sleep(800);
console.log('restore modal',await ev(()=>[...document.querySelectorAll('.modal')].pop()?.innerText.replace(/\n/g,' | ').slice(0,300)));
await ev(()=>{const b=[...document.querySelectorAll('.modal .mfoot .pri, .modal .mfoot .danger')].pop();b&&b.click()});await sleep(1500);
await ev(()=>{const b=[...document.querySelectorAll('.modal .mfoot .pri')].pop();b&&b.click()});await sleep(500);
const ids2=await ev(()=>[...P.values()].map(p=>p.id));for(const id of ids2){await ev(i=>go(i),id);await sleep(30)}
ok(!(await ev(()=>window.__pwn)),'hostile backup executed nothing');console.log('pages after restore',ids2.length,JSON.stringify(await ev(()=>[...P.values()].map(p=>p.title.slice(0,30)))));
// poisoned storage
const ctx2=await browser.newContext();const p2=await ctx2.newPage();const e2=[];p2.on('pageerror',e=>e2.push(e.message));
await p2.addInitScript(()=>{try{for(const k of ['altnotion.ui','altnotion.chats','altnotion.s','altnotion.tabs'])localStorage.setItem(k,'{"tabs":[1,{"x":2}],"tab":99,"ai":"<img src=x onerror=window.__pwn=1>","theme":"<b>","ws":"<img src=x onerror=window.__pwn=1>","exp":"x","last":"__proto__"}');localStorage.setItem('altnotion.chats','[{"id":"x","msgs":[{"role":"assistant","text":"<img src=x onerror=window.__pwn=1>","ops":[{"ok":true,"text":"<b>x</b>"}]}],"title":"<script>"}]')}catch{}});
await p2.goto('file://'+O.replace('qa-bench-notion/','alt-notion/')+'test.html');await p2.waitForFunction(()=>window.__ready===true,null,{timeout:15000}).catch(()=>e2.push('not ready'));
await p2.evaluate(()=>{try{go('chat')}catch{}});await sleep(400);
// poison IndexedDB
await p2.evaluate(async()=>{const db=await new Promise(r=>{const q=indexedDB.open('alt-notion',1);q.onsuccess=()=>r(q.result)});const st=[...db.objectStoreNames];const t=db.transaction(st,'readwrite');for(const s of st){try{t.objectStore(s).put({id:'<img src=x onerror=window.__pwn=1>',title:{a:1},blocks:[{type:'x',html:'<img src=x onerror=window.__pwn=1>'}],parent:'zz',kind:'db',schema:[{id:1,type:'nope'}],views:5})}catch(e){}try{t.objectStore(s).put({id:'e'.repeat(32),title:'<img src=x onerror=window.__pwn=1>',blocks:null})}catch(e){}}await new Promise(r=>t.oncomplete=r)});
await p2.reload();await p2.waitForFunction(()=>window.__ready===true,null,{timeout:15000}).catch(()=>e2.push('not ready after idb poison'));
const ids3=await p2.evaluate(()=>[...P.values()].map(p=>p.id));for(const id of ids3){await p2.evaluate(i=>go(i),id);await sleep(30)}
ok(!(await p2.evaluate(()=>window.__pwn)),'poisoned storage executed nothing');ok(e2.length===0,'poisoned storage no page errors '+JSON.stringify(e2.slice(0,3)));
// storage throwing
const ctx3=await browser.newContext();const p3=await ctx3.newPage();const e3=[];p3.on('pageerror',e=>e3.push(e.message));
await p3.addInitScript(()=>{Object.defineProperty(window,'localStorage',{get(){throw new Error('denied')}});Object.defineProperty(window,'indexedDB',{get(){throw new Error('denied')}})});
await p3.goto('file://'+O.replace('qa-bench-notion/','alt-notion/')+'test.html');await p3.waitForFunction(()=>window.__ready===true,null,{timeout:15000}).catch(()=>e3.push('not ready'));
await p3.keyboard.press('Meta+n');await sleep(300);await p3.keyboard.type('works');await sleep(200);
ok(await p3.evaluate(()=>P.get(cur)?.title==='works'),'storage throwing: still edits');console.log('banner',await p3.evaluate(()=>document.querySelector('#banner')?.innerText));ok(e3.length===0,'storage throwing no errors '+e3.slice(0,2));
// two tabs
const ctx4=await browser.newContext();const a=await ctx4.newPage();const b=await ctx4.newPage();const e4=[];a.on('pageerror',e=>e4.push(e.message));b.on('pageerror',e=>e4.push(e.message));
for(const p of [a,b]){await p.addInitScript(()=>{try{if(!localStorage.getItem('altnotion.ui'))localStorage.setItem('altnotion.ui',JSON.stringify({onboard:true}))}catch{}});await p.goto('file://'+O.replace('qa-bench-notion/','alt-notion/')+'test.html');await p.waitForFunction(()=>window.__ready===true)}
await a.keyboard.press('Meta+n');await sleep(300);await a.keyboard.type('Shared');await a.keyboard.press('Enter');await a.keyboard.type('from A');await sleep(1500);
const sid=await a.evaluate(()=>cur);await sleep(800);
await b.evaluate(i=>go(i),sid);await sleep(500);ok(await b.evaluate(()=>pageText(P.get(cur),1e4).includes('from A')),'tab B sees A edit');
const bb=await b.locator('.pbody .bt').last().boundingBox();await b.mouse.click(bb.x+bb.width-3,bb.y+bb.height/2);await b.keyboard.press('End');await b.keyboard.press('Enter');await b.keyboard.type('from B');
await a.locator('.pbody .bt').last().click();await a.keyboard.press('End');await a.keyboard.press('Enter');await a.keyboard.type('more A');await sleep(2500);
const ta=await a.evaluate(()=>pageText(P.get(cur),1e4)),tb=await b.evaluate(()=>pageText(P.get(cur),1e4));console.log('A:',JSON.stringify(ta),'B:',JSON.stringify(tb));
const c=await ctx4.newPage();await c.goto('file://'+O.replace('qa-bench-notion/','alt-notion/')+'test.html');await c.waitForFunction(()=>window.__ready===true);await c.evaluate(i=>go(i),sid);await sleep(300);
const tc=await c.evaluate(()=>pageText(P.get(cur),1e4));console.log('fresh:',JSON.stringify(tc));ok(/from A/.test(tc)&&/from B/.test(tc)&&/more A/.test(tc),'concurrent edits in 2 tabs both kept');ok(e4.length===0,'2 tabs no errors '+e4.slice(0,2));
console.log('errs',errs.slice(0,3),'fails',fails);await browser.close();
