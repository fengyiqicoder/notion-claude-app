// Deep test (TEST_STANDARD 2.6): two tabs, storage failure, IME, Windows Ctrl, backup/restore, boundary data, rapid actions, undo/redo + reload
import {open,ok,done,sleep,mod,DIR,chromium,importZip} from './lib.mjs';
import fs from 'fs';
const browser=await chromium.launch({channel:'chrome',headless:true});
const allErrs=[];
const mk=async(o={})=>{const r=await open({browser,...o});allErrs.push(...[]);r.page.on('pageerror',e=>allErrs.push(String(e)));return r};
const text=(page)=>page.evaluate(()=>{const p=P.get(cur);return p?p.blocks.map(b=>b.type+':'+(b.html||'')):[]});

// ---------- 1. IME composition (Chinese) in block, title, ⌘K, AI box, db cell ----------
{const {ctx,page,errs}=await mk({locale:'zh-CN'});const cdp=await ctx.newCDPSession(page);
  const ime=async(str,commit=true)=>{for(let i=1;i<=str.length;i++){await cdp.send('Input.imeSetComposition',{text:str.slice(0,i),selectionStart:i,selectionEnd:i});await sleep(20)}
    await cdp.send('Input.dispatchKeyEvent',{type:'rawKeyDown',key:'Enter',code:'Enter',windowsVirtualKeyCode:229,nativeVirtualKeyCode:229});await cdp.send('Input.dispatchKeyEvent',{type:'keyUp',key:'Enter',code:'Enter',windowsVirtualKeyCode:13}); // Enter while composing (IME keyCode 229): must only confirm
    if(commit)await cdp.send('Input.insertText',{text:str});await sleep(80)};
  await page.click('#stop .ib:last-child');await sleep(150);
  await ime('标题');await sleep(100);
  let st=await page.evaluate(()=>[P.get(cur).title,document.activeElement.className]);ok(st[0]==='标题'&&/ptitle/.test(st[1]),'IME in title: Enter while composing does not jump '+st);
  await page.keyboard.press('Enter');await sleep(100);await ime('中文输入');
  st=await text(page);ok(st.length===1&&/中文输入/.test(st[0]),'IME in block: no split '+JSON.stringify(st));
  await page.keyboard.press('Enter');await page.keyboard.type('/');await sleep(100);await ime('标');await sleep(100);
  ok(await page.evaluate(()=>P.get(cur).blocks.length)===2,'IME after / keeps menu, no block change');await page.keyboard.press('Escape');
  await page.keyboard.press('Control+a').catch(()=>{});
  await page.keyboard.press(mod+'+k');await sleep(100);await ime('标题');ok(await page.evaluate(()=>MODALS.length===1&&document.querySelector('.qs input').value==='标题'),'IME in ⌘K: Enter does not open');await page.keyboard.press('Escape');
  await page.keyboard.press('Escape');await page.keyboard.press('Escape');await page.click('#snav .si:nth-child(2)');await sleep(100);await page.evaluate(()=>{window.__sentN=0;window.__sample=async(p,o)=>{window.__sentN++;return {text:'ok',truncated:false}}});
  await page.locator('#aiin textarea').click();await ime('总结');ok(await page.evaluate(()=>window.__sentN)===0&&await page.locator('#aiin textarea').inputValue()==='总结','IME in Ask Claude: Enter does not send');
  await page.keyboard.press('Enter');await page.waitForFunction(()=>!aiBusy);ok(await page.evaluate(()=>window.__sentN)===1,'plain Enter sends');
  // db cell
  await page.evaluate(()=>{const d=newDatabase(null);go(d.id)});await sleep(300);
  await page.locator('.dbnew').click();await sleep(250);await ime('任务一');await sleep(100);ok(await page.evaluate(()=>document.activeElement.value==='任务一'),'IME Enter keeps cell editing');await page.keyboard.press('Enter');await sleep(150);
  st=await page.evaluate(()=>{const rs=kidsOf(cur);return rs.map(r=>r.title)});ok(st.includes('任务一')&&st.length===1,'IME in db title cell '+JSON.stringify(st));
  // view name popover
  await page.keyboard.press('Escape');await page.locator('.dbtabs button').first().click();await sleep(100);await page.locator('.dbtabs button').first().click().catch(()=>{});await sleep(150);
  if(await page.locator('input[aria-label="视图名称"]').count()){await page.locator('input[aria-label="视图名称"]').fill('');await ime('全部');ok(await page.evaluate(()=>POPS.length)>0,'IME in view name: popover stays open');await page.keyboard.press('Escape')}
  ok(errs.length===0,'IME no errors '+errs.join('|'));await ctx.close()}

// ---------- 2. Windows: Ctrl shortcuts ----------
{const {ctx,page,errs}=await mk({init:()=>{Object.defineProperty(navigator,'platform',{get:()=>'Win32'})}});
  ok(await page.evaluate(()=>MAC===false&&MODK==='Ctrl+'),'Windows mode detected');
  await page.keyboard.press('Control+Alt+n');await sleep(200);ok(await page.evaluate(()=>cur!=='home'),'Ctrl+Alt+N new page');
  await page.keyboard.type('Win page');await page.keyboard.press('Enter');await page.keyboard.type('hello world');
  await page.keyboard.press('Shift+Home');await page.keyboard.press('Control+b');await sleep(100);
  ok(/<b>hello world<\/b>/.test((await text(page))[0]),'Ctrl+B bold '+(await text(page))[0]);
  await page.keyboard.press('End');await page.keyboard.press('Control+z');await sleep(100);ok(!/<b>/.test((await text(page))[0]||''),'Ctrl+Z undo');
  await page.keyboard.press('Control+Shift+z');await sleep(100);ok(/<b>/.test((await text(page))[0]||''),'Ctrl+Shift+Z redo');
  await page.keyboard.press('Control+y').catch(()=>{});
  await page.keyboard.press('Control+Alt+1');await sleep(100);ok((await text(page))[0].startsWith('h1'),'Ctrl+Alt+1 turn into H1');
  await page.keyboard.press('Control+d');await sleep(100);ok((await text(page)).length===2,'Ctrl+D duplicate block');
  await page.keyboard.press('Control+k');await sleep(150);ok(await page.evaluate(()=>MODALS.length===0&&POPS.length>0)||await page.evaluate(()=>!!document.querySelector('.qs')),'Ctrl+K in text: link or search');await page.keyboard.press('Escape');await page.keyboard.press('Escape');
  await page.evaluate(()=>document.activeElement.blur());await page.keyboard.press('Control+k');await sleep(150);ok(await page.locator('.qs').count()===1,'Ctrl+K search palette');await page.keyboard.press('Escape');
  await page.keyboard.press('Control+j');await sleep(150);ok(await page.locator('#ai').isVisible(),'Ctrl+J on a page opens the chat panel');await page.keyboard.press('Control+j');
  await page.keyboard.press('Control+\\');await sleep(150);ok(await page.evaluate(()=>!S.side),'Ctrl+\\ toggles sidebar');await page.keyboard.press('Control+\\');
  ok(/Ctrl/.test(await page.locator('#sask').innerText()),'sidebar shows Ctrl+K');
  ok(errs.length===0,'win no errors '+errs.join('|'));await ctx.close()}

// ---------- 3. Mac paths for the same set, with buttons ----------
{const {ctx,page,errs}=await mk({init:()=>{Object.defineProperty(navigator,'platform',{get:()=>'MacIntel'})}});
  await page.keyboard.press('Meta+n');await sleep(200);ok(await page.evaluate(()=>cur!=='home'),'⌘N new page');
  await page.keyboard.type('Mac page');await page.keyboard.press('Enter');await page.keyboard.type('abc');await page.keyboard.press('Shift+Home');await page.keyboard.press('Meta+i');await sleep(80);
  ok(/<i>abc<\/i>/.test((await text(page))[0]),'⌘I italic');
  // formatting toolbar buttons with mouse
  {const bb=await page.locator('.pbody .bt').first().boundingBox();await page.keyboard.press('End');await page.mouse.move(bb.x+2,bb.y+bb.height/2);await page.mouse.down();await page.mouse.move(bb.x+bb.width-2,bb.y+bb.height/2,{steps:5});await page.mouse.up();await sleep(900)}
  const fmt=await page.locator('#fmt').isVisible().catch(()=>false);ok(fmt,'format toolbar shows on selection');
  if(fmt){await page.locator('#fmt button[aria-label^="Strikethrough"]').first().click();await sleep(100);ok(/<s>/.test((await text(page))[0]),'toolbar strike button')}
  // page menu buttons: undo/redo via menu
  await page.click('#top .ib[aria-label="Style, export, and more…"]');await page.locator('.pop .mi',{hasText:'More'}).click();await sleep(100);await page.locator('.pop .mi',{hasText:'Undo'}).click();await sleep(100);
  ok(!/<s>/.test((await text(page))[0]),'Undo from page menu');
  await page.click('#top .ib[aria-label="Style, export, and more…"]');await page.locator('.pop .mi',{hasText:'More'}).click();await sleep(100);await page.locator('.pop .mi',{hasText:'Redo'}).click();await sleep(100);ok(/<s>/.test((await text(page))[0]),'Redo from page menu');
  await page.click('#top .ib[aria-label="Style, export, and more…"]');await page.locator('.pop .mi',{hasText:'Appearance'}).click();await sleep(100);await page.locator('.pop .mi',{hasText:'Full width'}).click();await sleep(100);ok(await page.evaluate(()=>P.get(cur).wide),'Full width toggle');
  await page.click('#top .ib[aria-label="Add to Favorites"]');await sleep(100);ok(await page.evaluate(()=>P.get(cur).fav)&&/Favorites/.test(await page.locator('#tree').innerText()),'favorite star + Favorites section');
  // tabs: new tab, switch, close
  const pid=await page.evaluate(()=>cur);await page.click('#tabs .ib[aria-label="New tab"]');await sleep(150);ok(await page.evaluate(()=>S.tabs.length===2&&cur==='home'),'new tab opens Home');
  await page.locator('#tabs .tab').first().click();await sleep(100);ok(await page.evaluate(p=>cur===p,pid),'switch tab');
  await page.locator('#tabs .tab').nth(1).locator('.tx').click();await sleep(100);ok(await page.evaluate(()=>S.tabs.length===1),'close tab');
  await page.click('#tabs .ib[aria-label="Back"]');await sleep(100);ok(await page.evaluate(()=>cur==='home'),'Back button');await page.click('#tabs .ib[aria-label="Forward"]');await sleep(100);ok(await page.evaluate(p=>cur===p,pid),'Forward button');
  // trash + restore via UI
  await page.click('#top .ib[aria-label="Style, export, and more…"]');await page.locator('.pop .mi',{hasText:'Move to Trash'}).click();await sleep(150);
  ok(await page.evaluate(p=>inTrash(P.get(p)),pid),'moved to trash');await page.click('#sapps');await page.locator('.pop .mi',{hasText:'Trash'}).click();await sleep(150);
  await page.locator('.modal [title="Restore"],.modal button[aria-label="Restore"]').first().click().catch(async()=>{await page.locator('.modal button',{hasText:'Restore'}).first().click()});await sleep(150);
  ok(await page.evaluate(p=>!inTrash(P.get(p)),pid),'restored from Trash dialog');await page.keyboard.press('Escape');
  ok(errs.length===0,'mac no errors '+errs.join('|'));await ctx.close()}

// ---------- 4. two tabs: edits in both, merged, none lost ----------
{const ctx=await browser.newContext({locale:'en-US',viewport:{width:1200,height:800}});
  const a=await open({browser,ctx});const b=await open({browser,ctx,keepOnboard:false});
  await a.page.evaluate(()=>{const p=createPage({title:'From A'});go(p.id)});await a.page.evaluate(()=>flush());await sleep(600);
  ok(await b.page.evaluate(()=>[...P.values()].some(p=>p.title==='From A')),'tab B sees page from A');
  const id=await a.page.evaluate(()=>cur);
  await b.page.evaluate(()=>{const p=createPage({title:'From B'})});await b.page.evaluate(()=>flush());await sleep(600);
  await a.page.evaluate(id=>{applyOps([{op:'append',page:id,md:'line from A'}],{},'a')},id);await a.page.evaluate(()=>flush());await sleep(600);
  await b.page.evaluate(id=>{applyOps([{op:'append',page:id,md:'line from B'}],{},'b')},id);await b.page.evaluate(()=>flush());await sleep(600);
  const ta=await a.page.evaluate(id=>[[...P.values()].map(p=>p.title).sort().join(','),pageText(P.get(id),1e5)],id);
  const tb=await b.page.evaluate(id=>[[...P.values()].map(p=>p.title).sort().join(','),pageText(P.get(id),1e5)],id);
  ok(ta[0]==='From A,From B'&&tb[0]===ta[0],'both tabs have both pages '+ta[0]+' / '+tb[0]);
  ok(/line from A/.test(tb[1])&&/line from B/.test(tb[1])&&ta[1]===tb[1],'same-page edits: later edit builds on earlier one: '+JSON.stringify([ta[1],tb[1]]));
  await a.page.reload();await a.page.waitForFunction(()=>window.__ready===true);
  ok(await a.page.evaluate(id=>/line from B/.test(pageText(P.get(id),1e5)),id),'reload has both');
  // delete in A propagates
  await a.page.evaluate(()=>{const p=[...P.values()].find(p=>p.title==='From B');trashPage(p.id);purgePage(p.id)});await a.page.evaluate(()=>flush());await sleep(700);
  ok(await b.page.evaluate(()=>![...P.values()].some(p=>p.title==='From B')),'permanent delete propagates to tab B');
  await ctx.close()}

// ---------- 5. storage throws ----------
{const {ctx,page,errs}=await mk({init:()=>{Object.defineProperty(window,'indexedDB',{get(){throw new Error('blocked')}});const t=()=>{throw new Error('denied')};Storage.prototype.getItem=t;Storage.prototype.setItem=t}});
  ok(await page.locator('#banner').isVisible(),'storage-failure banner shown');
  await page.click('#stop .ib:last-child');await page.keyboard.type('Works anyway');await page.keyboard.press('Enter');await page.keyboard.type('text');await sleep(500);
  ok(await page.evaluate(()=>P.get(cur).title==='Works anyway'),'editing works without storage');
  await page.evaluate(()=>window.__saved.length=0);await page.locator('#banner .btn').click();await page.waitForFunction(()=>window.__saved.length>0,null,{timeout:10000}).catch(()=>{});
  ok(await page.evaluate(()=>window.__saved.length)===1,'backup from banner works');
  ok(errs.length===0,'no errors with storage throwing '+errs.slice(0,3).join('|'));await ctx.close()}

// ---------- 6. backup -> restore (replace and merge) ----------
{const {ctx,page,errs}=await mk();await importZip(page,DIR+'/sample/notion-export.zip');
  await page.evaluate(()=>window.__saved.length=0);await page.click('#wsname');await page.locator('.pop .mi',{hasText:'Download backup'}).click();
  await page.waitForFunction(()=>window.__saved.length>0,null,{timeout:60000});
  const bk=await page.evaluate(async()=>Array.from(new Uint8Array(await window.__saved[0].blob.arrayBuffer())));fs.writeFileSync(DIR+'/out/backup.zip',Buffer.from(bk));
  const n0=await page.evaluate(()=>P.size);const img0=await page.evaluate(async()=>(await Assets.all()).length);
  await ctx.close();
  const r=await mk();
  await r.page.evaluate(()=>{createPage({title:'Local only'})});
  const [fc]=await Promise.all([r.page.waitForEvent('filechooser'),r.page.evaluate(()=>{restoreBackup()})]);await fc.setFiles(DIR+'/out/backup.zip');
  await r.page.locator('.modal .btn',{hasText:'Merge'}).click();await r.page.waitForFunction(()=>/Restored/.test(document.body.innerText),null,{timeout:60000});
  const n1=await r.page.evaluate(()=>P.size);ok(n1===n0+1,'merge restore keeps local page: '+n1+' vs '+(n0+1));
  ok(await r.page.evaluate(async()=>(await Assets.all()).length)===img0,'images restored '+img0);
  const [fc2]=await Promise.all([r.page.waitForEvent('filechooser'),r.page.evaluate(()=>{restoreBackup()})]);await fc2.setFiles(DIR+'/out/backup.zip');
  await r.page.locator('.modal .btn',{hasText:'Replace everything'}).click();await sleep(1500);
  ok(await r.page.evaluate(()=>P.size)===n0,'replace restore = backup exactly');
  await r.page.reload();await r.page.waitForFunction(()=>window.__ready===true);ok(await r.page.evaluate(()=>P.size)===n0,'restore persisted');
  // hostile backup: poisoned ids/colors/dates
  const z=await r.page.evaluate(async()=>{const zip=new JSZip();const bad='"><img src=x onerror=window.__xssFlag=1>';
    zip.file('backup.json',JSON.stringify({app:'alt-notion',v:1,pages:[{id:bad,title:bad,kind:'page',blocks:[{id:bad,type:bad,html:bad+'<script>window.__xssFlag=1</script>',color:bad}]},{id:'okid1',title:bad,icon:bad,cover:{t:'img',v:'javascript:alert(1)'},kind:'db',schema:[{id:bad,name:bad,type:'select',options:[{id:'o',name:bad,color:bad}]}],views:[{id:'v',name:bad,type:bad,filters:[{prop:bad,op:bad,val:bad}]}],blocks:[]},{id:'okid2',parent:'okid1',title:'row',props:{[bad]:bad},kind:'page',created:'x',updated:1e20}],assets:[{id:bad,type:'text/html'}]}));
    zip.file('assets/'+bad,'<script>');return Array.from(new Uint8Array(await zip.generateAsync({type:'uint8array'})))});
  fs.writeFileSync(DIR+'/out/badbackup.zip',Buffer.from(z));
  const [fc3]=await Promise.all([r.page.waitForEvent('filechooser'),r.page.evaluate(()=>{restoreBackup()})]);await fc3.setFiles(DIR+'/out/badbackup.zip');
  await r.page.locator('.modal .btn',{hasText:'Merge'}).click();await sleep(1200);
  for(const id of await r.page.evaluate(()=>[...P.keys()].slice(-5))){await r.page.evaluate(id=>go(id),id);await sleep(100)}
  await r.page.evaluate(()=>go('okid1'));await sleep(200);
  ok(!(await r.page.evaluate(()=>window.__xssFlag)),'poisoned backup: no script');
  ok(await r.page.evaluate(()=>[...document.querySelectorAll('*')].every(el=>![...el.attributes].some(a=>/^on/i.test(a.name)))),'poisoned backup: no on* attrs');
  ok(await r.page.evaluate(()=>[...P.values()].every(p=>p.updated<=Date.now())),'future timestamps clamped');
  ok(r.errs.length===0&&errs.length===0,'backup errors '+r.errs.slice(0,3).join('|'));await r.ctx.close()}

// ---------- 7. boundary data + rapid actions ----------
{const {ctx,page,errs}=await mk();
  const big='长文 '+('The quick brown fox 🦊 jumps. 中文混排 日本語 한국어 ').repeat(250);
  await page.evaluate(big=>{const p=createPage({title:'<script>alert(1)</script> "\'&<>'});applyOps([{op:'append',page:p.id,md:big+'\n\nمرحبا بالعالم RTL\n\n<script>window.__xssFlag=1</script>\n\n"\'&<>'}],{},'t');go(p.id)},big);await sleep(300);
  ok(await page.evaluate(()=>document.querySelector('.ptitle').textContent==='<script>alert(1)</script> "\'&<>'),'title shown literally');
  ok(!(await page.evaluate(()=>window.__xssFlag)),'script text not executed');
  ok(await page.evaluate(()=>pageText(P.get(cur),1e6).length>10000),'10k chars kept');
  // 1000 rows database, all views
  await page.evaluate(()=>{const rows=[];for(let i=0;i<1000;i++)rows.push({title:'Row '+i,props:{N:i%7-3,When:'2024-0'+(1+i%9)+'-'+String(1+i%28).padStart(2,'0'),S:['a','b','c'][i%3]}});applyOps([{op:'create_database',title:'Big',properties:[{name:'Name',type:'title'},{name:'N',type:'number'},{name:'When',type:'date'},{name:'S',type:'select',options:['a','b','c']}],rows,ref:'d'}],{},'t');go([...P.values()].find(p=>p.title==='Big').id)});
  const t0=Date.now();for(const t of ['board','list','gallery','calendar','table']){await page.evaluate(t=>{applyOps([{op:'add_view',database:cur,name:'v-'+t,type:t,group:'S',date:'When'}],{},'v');const d=P.get(cur);S.view[d.id]=d.views[d.views.length-1].id;renderView()},t);await sleep(100)}
  ok(Date.now()-t0<15000,'1000 rows in 5 views rendered in '+(Date.now()-t0)+'ms');
  // number sort with negatives, date month end / leap year
  await page.evaluate(()=>{applyOps([{op:'update_view',database:cur,view:'v-table',sorts:[{property:'N',direction:'asc'}]}],{},'v');renderView()});await sleep(200);
  ok(await page.evaluate(()=>{const d=P.get(cur);const v=d.views.find(x=>x.name==='v-table');const rs=getRows(d,v,'');const n=d.schema.find(x=>x.name==='N');return rawVal(rs[0],n)===-3&&rawVal(rs[rs.length-1],n)===3}),'number sort with negatives');
  ok(await page.evaluate(()=>{const v=parseDateVal('February 29, 2024');const w=parseDateVal('2023-02-29');return v&&v.s==='2024-02-29'&&!(w&&w.s==='2023-02-29')}),'leap day valid, Feb 29 2023 rejected');
  ok(await page.evaluate(()=>addDays('2024-01-31',1)==='2024-02-01'&&addDays('2024-03-30',2)==='2024-04-01'),'month-end date math');
  ok(await page.evaluate(()=>addDays('2026-03-08',1)==='2026-03-09'&&addDays('2026-11-01',1)==='2026-11-02'),'DST days');
  // rapid: double-click New, quick undo spam
  const n0=await page.evaluate(()=>kidsOf(cur).length);await page.locator('.dbnew').dblclick();await sleep(300);await page.keyboard.press('Escape');
  const n1=await page.evaluate(()=>kidsOf(cur).length);ok(n1-n0<=2,'double-click New adds at most 2 rows ('+(n1-n0)+')');
  for(let i=0;i<30;i++)await page.keyboard.press(mod+'+z');for(let i=0;i<30;i++)await page.keyboard.press(mod+'+Shift+z');await sleep(200);
  ok(await page.evaluate(()=>!!document.querySelector('#view').children.length),'undo/redo spam: still renders');
  await page.setViewportSize({width:420,height:700});await sleep(100);await page.setViewportSize({width:1280,height:800});
  ok(errs.length===0,'boundary errors '+errs.slice(0,3).join('|'));await ctx.close()}

// ---------- 8. undo to the bottom, redo to the top, then reload ----------
{const {ctx,page,errs}=await mk();
  await page.click('#stop .ib:last-child');await page.keyboard.type('U');await page.keyboard.press('Enter');
  const steps=['# H','- a','[] t','> q','1. n','plain **b**'];for(const s of steps){await page.keyboard.type(s);await page.keyboard.press('Enter');await page.keyboard.press('Enter')}
  await page.evaluate(()=>commit());const fin=JSON.stringify(await text(page));
  let k=0;while(await page.evaluate(()=>UNDO.length)&&k<200){await page.evaluate(()=>undo());k++}
  ok(await page.evaluate(()=>!P.size||[...P.values()].every(p=>!p.blocks.length||p.blocks.every(b=>!b.html))),'undo to bottom empties ('+k+' steps)');
  for(let i=0;i<k;i++)await page.evaluate(()=>redo());await sleep(100);
  await page.evaluate(()=>{const p=[...P.values()].find(p=>p.title==='U');p&&go(p.id)});
  ok(JSON.stringify(await text(page))===fin,'redo to top restores exactly');
  await page.evaluate(()=>undo());await page.evaluate(()=>flush());await page.reload();await page.waitForFunction(()=>window.__ready===true);
  await page.evaluate(()=>{const p=[...P.values()].find(p=>p.title==='U');p&&go(p.id)});
  const after=await text(page);ok(after.length>0&&JSON.stringify(after)!==fin,'undo then reload keeps the undone state');
  ok(errs.length===0,'undo errors '+errs.join('|'));await ctx.close()}

console.log('page errors overall:',allErrs.length?allErrs.slice(0,5):'none');
done([]);await browser.close();
