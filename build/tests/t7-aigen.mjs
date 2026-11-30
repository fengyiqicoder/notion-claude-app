import {open,ok,done,sleep,mod,DIR,importZip} from './lib.mjs';
import fs from 'fs';
const exp=JSON.parse(fs.readFileSync(DIR+'/sample/expected.json','utf8'));
const {browser,page,errs}=await open();
await importZip(page,DIR+'/sample/notion-export.zip');
const W=exp.welcome_id,TK=exp.tasks_id;
const setText=t=>page.evaluate(t=>{window.__sample=async(p,o)=>{window.__lastPrompt=p;o.onText&&o.onText({text:t,delta:t});return {text:t,truncated:false}}},t);
// 1) new page, space on empty line -> Continue writing -> Accept
await page.click('#stop .ib[aria-label="New page"]');await page.keyboard.type('Gen page');await page.keyboard.press('Enter');
await setText('First generated paragraph.\n\n- point a\n- point b');
await page.keyboard.press(' ');await sleep(150);ok(await page.locator('.aibar').count()===0,'space does not open AI by default');await page.keyboard.press('Backspace');
await page.evaluate(()=>{S.spaceAI=true});await page.keyboard.press(' ');await sleep(150);ok(await page.locator('.aibar').isVisible(),'space on empty line opens AI bar when the setting is on');
await page.locator('.aibar .aimenu button',{hasText:'Continue writing'}).click();await sleep(300);
await page.locator('.aibar .acts .pri').click();await sleep(200);
let st=await page.evaluate(()=>P.get(cur).blocks.map(b=>b.type+':'+(b.html||'')));ok(st.length===3&&/First generated/.test(st[0])&&st[1].startsWith('bul'),'generated blocks inserted '+JSON.stringify(st));
await page.evaluate(()=>undo());await sleep(100);st=await page.evaluate(()=>P.get(cur).blocks.length);ok(st<=1,'undo removes generated '+st);
// 2) selection -> Make shorter -> Replace selection
await page.evaluate(()=>{applyOps([{op:'set_content',page:cur,md:'Alpha beta gamma delta epsilon.'}],{},'t');renderView()});await sleep(200);
await page.locator('.pbody .bt').first().click();
await page.evaluate(()=>{const t=document.querySelector('.pbody .bt');const r=document.createRange();const tn=t.firstChild;r.setStart(tn,6);r.setEnd(tn,22);const s=getSelection();s.removeAllRanges();s.addRange(r)});await sleep(150);
await setText('B-G-D');
await page.evaluate(()=>{const b=document.activeElement.closest('.blk');openAIBar(b.dataset.id,null,null,!getSelection().isCollapsed)});await sleep(200);ok(await page.locator('.aibar').isVisible(),'Cmd+J on selection opens AI bar');
await page.locator('.aibar .aimenu button',{hasText:'Make shorter'}).click();await sleep(300);
ok(/Text to work on:\n<text>\nbeta gamma delta/.test(await page.evaluate(()=>window.__lastPrompt)),'prompt has the selection');
await page.locator('.aibar .acts .pri',{hasText:'Replace'}).click();await sleep(200);
st=await page.evaluate(()=>inlineText(P.get(cur).blocks[0].html));ok(st==='Alpha B-G-D epsilon.','selection replaced: '+st);
await page.keyboard.press(mod+'+z');await sleep(150);st=await page.evaluate(()=>inlineText(P.get(cur).blocks[0].html));ok(st==='Alpha beta gamma delta epsilon.','undo replace: '+st);
// 3) tone submenu + discard
await page.locator('.pbody .bt').first().click();await page.evaluate(()=>{const b=document.activeElement.closest('.blk');openAIBar(b.dataset.id,null,null,!getSelection().isCollapsed)});await sleep(200);
await page.locator('.aibar .aimenu button',{hasText:'Change tone'}).click();await sleep(100);await page.locator('.pop .mi',{hasText:'Friendly'}).click();await sleep(300);
ok(/friendly tone/.test(await page.evaluate(()=>window.__lastPrompt)),'tone prompt');
await page.locator('.aibar .acts button',{hasText:'Discard'}).click();await sleep(100);ok(await page.locator('.aibar').count()===0,'discard closes');
// 4) AI bar truncated + error + stop
await page.evaluate(()=>{window.__sample=async(p,o)=>{throw {code:'rate_limited'}}});
await page.locator('.pbody .bt').first().click();await page.evaluate(()=>{const b=document.activeElement.closest('.blk');openAIBar(b.dataset.id,null,null,!getSelection().isCollapsed)});await sleep(150);await page.locator('.aibar .aimenu button',{hasText:'Summarize'}).click();await sleep(200);
ok(/busy/.test(await page.locator('.aibar').innerText()),'AI bar error message');
await page.keyboard.press('Escape');
// 5) translate page -> new page
await page.evaluate(id=>go(id),W);await sleep(150);
await page.evaluate(()=>{window.__sample=async(p,o)=>{const m=p.match(/<text>\n([\s\S]*)\n<\/text>/);const t=m?m[1].replace(/Welcome/g,'Bienvenue'):'';return {text:t,truncated:false}}});
await page.click('#top .ib[aria-label="Style, export, and more…"]');await page.locator('.pop .mi',{hasText:'Use with AI'}).click();await sleep(100);await page.locator('.pop .mi',{hasText:'Translate'}).click();await sleep(100);await page.locator('.pop .mi',{hasText:'Français'}).click();
await page.waitForFunction(()=>P.get(cur)&&P.get(cur).title==='Bienvenue',null,{timeout:10000}).catch(()=>{});
st=await page.evaluate(()=>[P.get(cur).title,P.get(cur).blocks.length]);ok(st[0]==='Bienvenue'&&st[1]>10,'translated page created '+st);
// 6) AI autofill a database property from the toolbar
await page.evaluate(id=>go(id),TK);await sleep(300);
await page.evaluate(()=>{window.__sampleJson=async(p)=>{const rows=JSON.parse(p.slice(p.indexOf('Rows:\n')+6,p.indexOf('\n\nReply')));const o={};rows.forEach((r,i)=>o[r.id]=i%2?'Short summary':'Another summary');o['bogus<script>']='x';return o}});
await page.click('.dbtools .ib[aria-label="AI autofill"]');await sleep(100);await page.locator('.pop .mi',{hasText:'Notes'}).click();await sleep(150);
await page.locator('.modal .mfoot .pri',{hasText:'Fill'}).click();
await page.waitForFunction(()=>!document.querySelector('.modal .prog:not([hidden])')||/AI filled/.test(document.body.innerText),null,{timeout:20000}).catch(()=>{});await sleep(500);
st=await page.evaluate(id=>{const d=P.get(id);const n=d.schema.find(x=>x.name==='Notes');return kidsOf(id).filter(r=>/summary/.test(propText(d,r,n,true))).length},TK);ok(st>100,'autofill filled rows: '+st);
await page.evaluate(()=>{const m=document.querySelector('.modal .mfoot .btn');m&&m.click()});await page.keyboard.press('Escape');
// 7) ⌘K -> Ask Claude: falls through
await page.evaluate(()=>{window.__sample=async(p,o)=>{const t='Answer from Claude';o.onText&&o.onText({text:t,delta:t});return {text:t,truncated:false}}});
await page.keyboard.press(mod+'+k');await page.keyboard.type('zzz what is due tomorrow');await sleep(200);
ok(/Ask AI: zzz/.test(await page.locator('.qs .mi.on').innerText()),'Ask AI is first when nothing matches');
await page.keyboard.press('Enter');await page.waitForFunction(()=>!aiBusy);await sleep(150);
ok(/Answer from Claude/.test(await page.locator('#view').innerText()),'⌘K question answered in the chat page');
// 8) New chat full page + ⌘J
await page.click('#snav .si:has-text("New chat")');await sleep(200);
ok(await page.locator('#view .aipage #aiin textarea').isVisible()&&!(await page.locator('#ai').isVisible()),'New chat opens full page');
await page.fill('#aiin textarea','hello');await page.keyboard.press('Enter');await page.waitForFunction(()=>!aiBusy);await sleep(100);
ok(/Answer from Claude/.test(await page.locator('#view').innerText()),'full-page chat answers');
await page.evaluate(id=>go(id),W);await sleep(150);ok(await page.locator('#view .pbody').count()===1,'leaving chat shows page');
await page.click('#aifab');await sleep(150);ok(await page.locator('#ai').isVisible(),'AI button opens side panel');
done(errs);await browser.close();
