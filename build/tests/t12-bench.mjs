// Benchmark pass: launch states, inline Ask AI flow (prompt → writing → review → accept/discard/retry/undo),
// failure modes (truncated, failed, fake "done", Stop), IME in the prompt bar, selection Ask AI, tool path, full-page chat,
// sidebar tabs, language switch. Real mouse/keyboard where it matters. Run with MODK=Control to test Windows keys.
import {open,ok,done,sleep,DIR,chromium} from './lib.mjs';
const mod=process.env.MODK||(process.platform==='darwin'?'Meta':'Control');
const browser=await chromium.launch({channel:'chrome',headless:true});
const allErrs=[];
const WIN=mod==='Control';
const mk=async(o={})=>{const r=await open({browser,...(WIN?{init:()=>{Object.defineProperty(navigator,'platform',{get:()=>'Win32'});Object.defineProperty(navigator,'userAgent',{get:()=>'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/130'})}}:{}),...o});r.page.on('pageerror',e=>allErrs.push(String(e)));return r};
const blocks=page=>page.evaluate(()=>{const p=P.get(cur);return p?p.blocks.map(b=>b.type+':'+(b.html||'')):[]});
const phase=page=>page.evaluate(()=>aibar?aibar.phase:null);

// ---------- 1. launch states ----------
{const {ctx,page,errs}=await mk({fresh:true});
  const st=await page.evaluate(()=>({cur,title:P.get(cur)&&P.get(cur).title,tabs:S.tabs.slice(),side:$('#side').innerText}));
  ok(/^Welcome to Notion AI Alt$/.test(st.title),'new user lands on the Welcome starter page: '+st.title);
  ok(st.tabs.length===2&&st.tabs[0]==='home','tab bar restores Home + starter page: '+st.tabs);
  ok(/Search or ask/.test(st.side)&&/Home/.test(st.side)&&/New page/.test(st.side)&&/New chat/.test(st.side)&&/Library/.test(st.side)&&/Upcoming events/.test(st.side)&&/Private/.test(st.side)&&/Welcome to Notion AI Alt/.test(st.side),'sidebar shows Notion items');
  ok(!/Teamspaces|Notion Mail|Notion Calendar|Log out|Upgrade/.test(st.side)&&/Start collaborating/.test(st.side)&&await page.locator('#side .ib.off[aria-label="Inbox"]').count()===1,'cloud-only items shown disabled (Shared, Inbox), apps not shown');
  const wl=await page.evaluate(()=>{const p=P.get(cur);return {todo:p.blocks.filter(b=>b.type==='todo').length,callout:p.blocks.some(b=>b.type==='callout'),icon:p.icon,kids:p.blocks.filter(b=>b.type==='todo'&&b.children&&b.children.length).length}});
  ok(wl.todo>=6&&wl.callout&&wl.icon==='👋'&&wl.kids>=6,'starter page: greeting emoji, callout, checklist with explanations '+JSON.stringify(wl));
  ok(await page.locator('.modal').count()===0,'no modal blocks the first launch');
  // returning user lands on the last page
  const n=await page.evaluate(()=>{const n=createPage({title:'Last one'});go(n.id);return n.id});await page.evaluate(()=>flush());await sleep(300);
  await page.reload();await page.waitForFunction(()=>window.__ready===true);
  ok(await page.evaluate(()=>P.get(cur)&&P.get(cur).title)==='Last one','returning user lands on the last visited page');
  ok(await page.evaluate(()=>[...P.values()].filter(p=>p.icon==='👋').length)===1,'starter page is not created twice');
  // Open on start: Home
  await page.evaluate(()=>{S.openOn='home';saveS()});await page.reload();await page.waitForFunction(()=>window.__ready===true);
  ok(await page.evaluate(()=>cur==='home'&&HM==='home'),'Settings → Open on start: Home works');
  ok(await page.locator('.home h1').innerText().then(t=>/Good (morning|afternoon|evening)/.test(t)),'Home greeting by time of day');
  ok(await page.locator('.home .pcard').count()>=2,'Home: recently visited cards');
  ok(/Upcoming events/.test(await page.locator('.home').innerText())&&/Featured templates/.test(await page.locator('.home').innerText()),'Home: upcoming events + templates mapped locally');
  // ⌘K recents first, grouped
  await page.keyboard.press(mod+'+k');await sleep(200);
  const qs=await page.locator('.qs .res').innerText();ok(/^Today/.test(qs.trim())&&qs.indexOf('Last one')<qs.indexOf('Actions'),'⌘K shows recents first under Today');
  ok(await page.locator('.qs .qsf .chip').count()>=1,'⌘K has the Title only filter');
  await page.keyboard.press('Escape');
  console.log('launch errs',errs);await ctx.close()}

// ---------- 2. inline Ask AI ----------
{const {ctx,page,errs}=await mk();const cdp=await ctx.newCDPSession(page);
  await page.evaluate(()=>{window.__calls=[];window.__sample=async(p,o)=>{window.__calls.push({p,tools:!!o.tools});const m=window.__mode||'ok';
    if(m==='fail'){throw {code:'rate_limited'}}
    if(m==='slow'){let t='';for(let i=0;i<40;i++){if(o.signal&&o.signal.aborted){throw {code:'cancelled',text:t}}t+='word'+i+' ';o.onText&&o.onText({text:t});await new Promise(r=>setTimeout(r,50))}return {text:t,truncated:false}}
    if(m==='claim'){const t="I've updated the page as requested.";o.onText&&o.onText({text:t});return {text:t,truncated:false}}
    if(m==='tool'){const ap=o.tools.find(t=>t.name==='apply');const pg=P.get(cur);await ap.execute({ops:[{op:'append',page:pg.id,md:'## Added by tool\n\nTool paragraph'}]});return {text:'Added a section.',truncated:false}}
    if(m==='toolfail'){const ap=o.tools.find(t=>t.name==='apply');await ap.execute({ops:[{op:'trash_page',page:'nope'}]});return {text:"Done! I've moved it to Trash.",truncated:false}}
    const t=m==='trunc'?'Partial answer that was cut':'First paragraph from AI.\n\n- point one\n- point two';
    let acc='';for(const w of t.split(/(?<= )/)){acc+=w;o.onText&&o.onText({text:acc});await new Promise(r=>setTimeout(r,5))}return {text:t,truncated:m==='trunc'}}});
  // empty page shows Get started with chips
  await page.click('#stop .ib[aria-label="New page"]');await sleep(150);
  const gs=await page.locator('.gsw').innerText();ok(/Get started with/.test(gs)&&/Ask AI/.test(gs)&&/Database/.test(gs)&&/Templates/.test(gs),'empty page shows Get started with chips: '+gs.replace(/\n/g,' '));
  await page.keyboard.type('Plan');await page.keyboard.press('Enter');
  ok(await page.evaluate(()=>document.activeElement.getAttribute('data-ph')||'')=== 'Press / to insert blocks','placeholder is Press / to insert blocks');
  // Space does NOT open AI by default
  await page.keyboard.press(' ');await sleep(120);ok(await page.locator('.aibar').count()===0,'space on empty line does not open AI by default');
  await page.keyboard.press('Backspace');
  // /ai in slash menu
  await page.keyboard.type('/ai');await sleep(200);
  ok(/Ask AI/.test(await page.locator('.pop .mi.on').innerText()),'/ai highlights Ask AI in the slash menu');
  await page.keyboard.press('Enter');await sleep(200);
  ok(await page.locator('.aibar input').isVisible()&&await page.evaluate(()=>document.activeElement===document.querySelector('.aibar input')),'slash → inline prompt bar inside the page, focused');
  ok(await page.evaluate(()=>!!document.querySelector('.pbody .aibar')),'prompt bar sits inside the document');
  // IME in prompt bar
  await page.click('.aibar input');
  for(const s of ['写','写一']){await cdp.send('Input.imeSetComposition',{text:s,selectionStart:s.length,selectionEnd:s.length});await sleep(20)}
  await cdp.send('Input.dispatchKeyEvent',{type:'rawKeyDown',key:'Enter',code:'Enter',windowsVirtualKeyCode:229,nativeVirtualKeyCode:229});await cdp.send('Input.dispatchKeyEvent',{type:'keyUp',key:'Enter',code:'Enter',windowsVirtualKeyCode:13});
  await cdp.send('Input.insertText',{text:'写一'});await sleep(150);
  ok(await page.evaluate(()=>window.__calls.length)===0&&await phase(page)==='prompt','IME Enter in prompt bar does not send');
  await page.fill('.aibar input','');await page.keyboard.type('write a short intro');
  const before=await blocks(page);
  await page.keyboard.press('Enter');await sleep(40);
  await page.waitForFunction(()=>aibar&&aibar.phase==='review');
  ok(await page.evaluate(()=>!!document.querySelector('.aidraft')&&/First paragraph/.test(document.querySelector('.aidraft').innerText)),'result lands in the page as a tinted draft');
  ok(JSON.stringify(await blocks(page))===JSON.stringify(before),'nothing changes before Accept');
  ok(/Wrote \d+ words/.test(await page.locator('.aibar .aisum').innerText()),'review bar summary: '+await page.locator('.aibar .aisum').innerText());
  ok(await page.locator('.aibar .aiok').isVisible()&&await page.locator('.aibar .aidis').isVisible()&&await page.locator('.aibar .aichat').isVisible()&&await page.locator('.aibar button[aria-label="Try again"]').isVisible(),'review bar: accept, discard, try again, continue in chat');
  ok(await page.evaluate(()=>window.__calls[0].tools),'free prompt runs with tools available');
  // Try again
  await page.click('.aibar button[aria-label="Try again"]');await page.waitForFunction(()=>aibar&&aibar.phase==='review');ok(await page.evaluate(()=>window.__calls.length)===2,'Try again sends again');
  // Accept with Enter
  await page.keyboard.press('Enter');await sleep(150);
  let after=await blocks(page);ok(after.some(b=>/First paragraph from AI/.test(b))&&after.some(b=>/^bul:point one/.test(b))&&await page.locator('.aibar').count()===0,'Enter accepts: content in page '+JSON.stringify(after));
  await page.keyboard.press(mod+'+z');await sleep(150);
  ok(JSON.stringify(await blocks(page))===JSON.stringify(before),'one undo removes the accepted AI text');
  await page.keyboard.press(mod+'+Shift+z');await sleep(150);ok((await blocks(page)).some(b=>/First paragraph/.test(b)),'redo brings it back');
  // Discard via Esc + Undo toast reopens review
  await page.evaluate(()=>{const p=P.get(cur);const b=mkBlock('text');tx('x',()=>{M(p.id).blocks.push(b)});renderView();openAIBar(b.id)});await sleep(100);
  const b2=await blocks(page);
  await page.keyboard.type('more');await page.keyboard.press('Enter');await page.waitForFunction(()=>aibar&&aibar.phase==='review');
  await page.keyboard.press('Escape');await sleep(120);
  ok(await page.locator('.aibar').count()===0&&await page.locator('.aidraft').count()===0&&JSON.stringify(await blocks(page))===JSON.stringify(b2),'Esc discards: draft gone, page unchanged');
  await page.locator('.toast button',{hasText:'Undo'}).click();await sleep(150);
  ok(await phase(page)==='review'&&await page.locator('.aidraft').count()===1,'Undo on the discard toast brings the draft back');
  await page.locator('.aibar .aidis').click();await sleep(100);
  // Stop during writing
  await page.evaluate(()=>{window.__mode='slow';const p=P.get(cur);const last=p.blocks[p.blocks.length-1];openAIBar(last.id)});await sleep(80);
  await page.keyboard.type('long');await page.keyboard.press('Enter');await sleep(400);
  ok(await phase(page)==='writing'&&/Writing/.test(await page.locator('.aibar').innerText()),'Writing… state with Stop');
  ok(await page.evaluate(()=>/word0/.test(document.querySelector('.aidraft').innerText)),'text streams into the page');
  await page.locator('.aibar .aistop').click();await sleep(150);
  ok(await phase(page)==='review'&&/Stopped early/.test(await page.locator('.aibar').innerText()),'Stop keeps partial text for review');
  await page.locator('.aibar .aidis').click();
  // truncated
  await page.evaluate(()=>{window.__mode='trunc';const p=P.get(cur);openAIBar(p.blocks[p.blocks.length-1].id)});await page.keyboard.type('t');await page.keyboard.press('Enter');await page.waitForFunction(()=>aibar&&aibar.phase==='review');
  ok(/cut off/.test(await page.locator('.aibar').innerText())&&await page.locator('.aibar .aiok').count()===1,'truncated answer is flagged and can still be kept');
  await page.keyboard.press('Escape');
  // failed
  await page.evaluate(()=>{window.__mode='fail';const p=P.get(cur);openAIBar(p.blocks[p.blocks.length-1].id)});await page.keyboard.type('t');await page.keyboard.press('Enter');await page.waitForFunction(()=>aibar&&aibar.phase==='review');
  ok(/busy|limit/.test(await page.locator('.aibar').innerText())&&await page.locator('.aibar .aiok').count()===0&&await page.locator('.aidraft:not([hidden])').count()===0,'failure: message, no accept, nothing inserted');
  await page.keyboard.press('Escape');
  // fake done (no tools used)
  const b3=await blocks(page);
  await page.evaluate(()=>{window.__mode='claim';const p=P.get(cur);openAIBar(p.blocks[p.blocks.length-1].id)});await page.keyboard.type('fix the page');await page.keyboard.press('Enter');await page.waitForFunction(()=>aibar&&aibar.phase==='review');
  ok(/nothing on your page changed/.test(await page.locator('.aibar').innerText())&&await page.locator('.aibar .aiok').count()===0&&JSON.stringify(await blocks(page))===JSON.stringify(b3),'fake "done" is contradicted on screen and nothing is inserted');
  await page.keyboard.press('Escape');
  // tool path: changes applied, tinted, Discard reverts
  await page.evaluate(()=>{window.__mode='tool';const p=P.get(cur);openAIBar(p.blocks[p.blocks.length-1].id)});await page.keyboard.type('add a section at the end');await page.keyboard.press('Enter');await page.waitForFunction(()=>aibar&&aibar.phase==='review');
  ok(/1 changes? made/.test(await page.locator('.aibar .aisum').innerText())&&(await blocks(page)).some(b=>/Tool paragraph/.test(b)),'tool path: diff-computed summary and change applied');
  ok(await page.locator('.blk.ainew').count()>=1,'changed blocks are tinted');
  await page.locator('.aibar .aidis').click();await sleep(150);
  ok(JSON.stringify(await blocks(page))===JSON.stringify(b3),'Discard reverts tool changes in one step');
  // tool path with a failing op and a false "done"
  await page.evaluate(()=>{window.__mode='toolfail';const p=P.get(cur);openAIBar(p.blocks[p.blocks.length-1].id)});await page.keyboard.type('trash it');await page.keyboard.press('Enter');await page.waitForFunction(()=>aibar&&aibar.phase==='review');
  const tf=await page.locator('.aibar').innerText();ok(/No changes were made/.test(tf)&&/✕/.test(tf)&&/nothing on your page changed/.test(tf),'tool failure + false done are shown honestly: '+tf.replace(/\n/g,' | '));
  await page.keyboard.press('Escape');
  // selection toolbar: Ask AI first → Make shorter → Replace
  await page.evaluate(()=>{window.__mode='ok';window.__sample=async(p,o)=>{const t='Short.';o.onText&&o.onText({text:t});return {text:t}};const p=P.get(cur);const b=mkBlock('text',{html:'Keep this. A long sentence to shorten. End.'});tx('x',()=>{M(p.id).blocks.push(b)});renderView()});await sleep(100);
  const el=page.locator('.pbody .bt',{hasText:'A long sentence'});const box=await el.boundingBox();
  await page.evaluate(()=>{const t=[...document.querySelectorAll('.pbody .bt')].find(x=>/A long sentence/.test(x.textContent));const n=t.firstChild;const r=document.createRange();const i=n.textContent.indexOf('A long');r.setStart(n,i);r.setEnd(n,i+'A long sentence to shorten.'.length);t.focus();const s=getSelection();s.removeAllRanges();s.addRange(r)});
  await sleep(300);
  ok(await page.locator('#fmt.fcard .fedit').isVisible()&&/Edit with AI/.test(await page.locator('#fmt .fedit').innerText()),'selection card: Skills + pinned Edit with AI');
  await page.locator('#fmt .fsk',{hasText:'Make shorter'}).click();await page.waitForFunction(()=>aibar&&aibar.phase==='review');
  ok(/Rewrote/.test(await page.locator('.aibar .aisum').innerText()),'selection edit shows rewrite summary');
  await page.locator('.aibar .aiok').click();await sleep(150);
  ok((await blocks(page)).some(b=>b==='text:Keep this. Short. End.'),'selection replaced in place: '+JSON.stringify((await blocks(page)).slice(-1)));
  await page.keyboard.press(mod+'+z');await sleep(120);ok((await blocks(page)).some(b=>/A long sentence to shorten/.test(b)),'one undo restores the selection text');
  // block mode via ⌘J on a block with text → old block struck through while reviewing
  // QA 2026-11-30: ⌘J now opens the chat panel (owner rule); the block menu's "Ask AI" opens the inline bar for a block
  await page.locator('.pbody .bt',{hasText:'Keep this'}).click();await page.keyboard.press(mod+'+j');await sleep(150);
  ok(await page.locator('#ai').isVisible()&&await page.locator('.aibar').count()===0,'⌘J in a block opens the chat panel beside the page');
  await page.keyboard.press(mod+'+j');await sleep(100);
  await page.locator('.pbody .bt',{hasText:'Keep this'}).hover();await page.locator('.pbody .blk:has-text("Keep this") .gh').click();await page.locator('.pop .mi',{hasText:/^Ask AI/}).first().click();await sleep(150);
  ok(await phase(page)==='prompt','block menu Ask AI opens the inline bar');
  await page.locator('.aibar .aim',{hasText:'Improve writing'}).click();await page.waitForFunction(()=>aibar&&aibar.phase==='review');
  ok(await page.locator('.blk.aiold').count()===1,'original block marked while reviewing');
  await page.locator('.aibar .aichat').click();await sleep(200);
  ok(await page.locator('#ai').isVisible()&&/Short\./.test(await page.locator('#aimsgs').innerText()),'Continue in chat moves the draft into page-side chat');
  console.log('inline errs',errs);await ctx.close()}

// ---------- 3. full-page chat, side chat, sidebar Chat tab ----------
{const {ctx,page,errs}=await mk();
  await page.evaluate(()=>{window.__sample=async(p,o)=>{const t='Here you go.';o.onText&&o.onText({text:t});return {text:t}}});
  await page.click('#stop .ib[aria-label="New page"]');await page.keyboard.type('Chat test');await page.keyboard.press('Escape');await page.locator('#top').click();
  ok(await page.locator('#top .aitop').isVisible(),'top bar has a first-level Ask AI button');
  await page.keyboard.press(mod+'+j');await sleep(200);
  ok(await page.locator('#ai').isVisible()&&/Chat test/.test(await page.locator('#aiin .ctx').innerText()),'⌘J on a page opens the chat panel beside the page, knowing the page');
  await page.locator('#top .aitop').click();await sleep(150);ok(!(await page.locator('#ai').isVisible()),'top-bar Ask AI toggles the panel closed');
  await page.locator('#top .aitop').click();await sleep(150);ok(await page.locator('#ai').isVisible(),'top-bar Ask AI opens the panel');
  await page.evaluate(()=>{S.ai=false;saveS();go('home')});await sleep(150);
  await page.keyboard.press(mod+'+j');await sleep(200);
  ok(await page.evaluate(()=>cur==='home'&&HM==='chat')&&/How can I help you today/.test(await page.locator('.aihero').innerText()),'⌘J on Home opens the full-page New chat');
  ok(await page.locator('.aichips .chip').count()===4,'chat page has 4 suggestion chips');
  await page.keyboard.type('hello there');await page.keyboard.press('Enter');await page.waitForFunction(()=>!aiBusy);await sleep(100);
  ok(/Here you go/.test(await page.locator('#aimsgs').innerText()),'chat answer shown');
  await page.click('#stabs .stab[aria-label="Chat"]');await sleep(100);
  ok(/hello there/.test(await page.locator('#tree').innerText()),'sidebar Chat tab lists the recent chat');
  await page.click('#snav .si');await sleep(150);ok(await page.locator('.aihero').isVisible(),'New chat from Chat tab starts a fresh chat');
  await page.locator('#tree .tr',{hasText:'hello there'}).click();await sleep(150);ok(/Here you go/.test(await page.locator('#aimsgs').innerText()),'recent chat reopens');
  await page.click('#stabs .stab[aria-label="Home"]');
  await page.locator('#tree .tr',{hasText:'Chat test'}).click();await sleep(150);
  await page.click('#aifab');await sleep(150);ok(await page.locator('#ai').isVisible()&&/Chat test/.test(await page.locator('#aiin .ctx').innerText()),'floating AI button opens page-side chat that knows the page');
  ok(/Claude/.test(await page.locator('#aih').innerText()),'Claude attribution in chat header');
  console.log('chat errs',errs);await ctx.close()}

// ---------- 4. language switch ----------
{const {ctx,page,errs}=await mk();
  await page.evaluate(()=>openSettings());await sleep(150);
  await page.locator('.setnav .si[data-k="prefs"]').click();
  await Promise.all([page.waitForNavigation({waitUntil:'load'}),page.selectOption('.setpane select[aria-label="Language"]','zh')]);await page.waitForFunction(()=>window.__ready===true&&document.documentElement.lang==='zh-CN',null,{timeout:15000});await sleep(300);
  ok(/主页/.test(await page.locator('#side').innerText())&&/搜索或提问/.test(await page.locator('#side').innerText()),'language switch to 中文 works');
  const side=await page.locator('#side').innerText();ok(!/[A-Za-z]{4,}/.test(side.replace(/Notion|AI|Claude|My Workspace|Ctrl/g,'')),'no leftover English in zh sidebar: '+side.replace(/\n/g,' '));
  await page.evaluate(()=>openSettings());await sleep(150);await page.locator('.setnav .si[data-k="prefs"]').click();
  await page.selectOption('.setpane select','auto').catch(()=>{});
  await page.evaluate(()=>{try{localStorage.removeItem('appstore.lang')}catch{}});
  console.log('lang errs',errs);await ctx.close()}
// ---------- 5. Edit with AI from the selection card opens the bar under the block ----------
{const {ctx,page,errs}=await mk();
  await page.click('#stop .ib[aria-label="New page"]');await page.keyboard.type('Sel');await page.keyboard.press('Enter');await page.keyboard.type('Alpha beta gamma');await page.keyboard.press('Shift+Home');await sleep(400);
  await page.locator('#fmt .fedit').click();await sleep(200);
  ok(await page.evaluate(()=>aibar&&aibar.mode==='sel'&&aibar.phase==='prompt'&&!!document.querySelector('.pbody .aibar')),'Edit with AI opens the inline bar under the selected block');
  await page.keyboard.press('Escape');
  // disabled cloud items show a reason and do nothing
  await page.click('#top .ib[aria-label="Style, export, and more…"]');await sleep(150);
  const off=await page.locator('.pop .mi.off',{hasText:'Comments'});ok(await off.count()===1&&/other people/.test(await off.getAttribute('title')),'Comments shown disabled with a reason');
  await page.keyboard.press('Escape');
  console.log('inv errs',errs);await ctx.close()}
// ---------- 6. round 2: slash preview, New database card, column menu, layout switches ----------
{const {ctx,page,errs}=await mk();
  await page.click('#stop .ib[aria-label="New page"]');await page.keyboard.type('Db test');await page.keyboard.press('Enter');
  await page.keyboard.type('/');await sleep(250);ok(await page.locator('.slprev').isVisible()&&(await page.locator('.slprev b').innerText()).length>0,'slash menu preview card');
  await page.keyboard.type('database - inline');await sleep(150);ok(/Database - Inline/.test(await page.locator('.slprev').innerText()),'preview follows the highlighted item');
  await page.keyboard.press('Enter');await sleep(250);
  const card=await page.locator('.modal.ndb').innerText();ok(/Describe what you want to build|New empty data source/.test(card)&&/Import CSV/.test(card)&&/More templates/.test(card)&&/Link to existing data source/.test(card)&&/Tasks Tracker/.test(card)&&/Projects/.test(card)&&/Document Hub/.test(card)&&/Meeting Notes/.test(card),'New database card has Notion\'s entries');
  await page.evaluate(()=>{window.__sample=async(p,o)=>{const ap=o.tools.find(t=>t.name==='apply');await ap.execute({ops:[{op:'create_database',parent:cur,title:'Reading',properties:[{name:'Title',type:'title'},{name:'Due',type:'date'}],rows:[{title:'A'},{title:'B'},{title:'C'}]}]});return {text:'Built it.'}}});
  await page.fill('.modal.ndb textarea','a reading list');await page.keyboard.press('Enter');await page.waitForFunction(()=>!aiBusy);await sleep(200);
  const built=await page.evaluate(()=>[...P.values()].some(p=>p.kind==='db'&&p.title==='Reading'&&kidsOf(p.id,true).length===3));ok(built,'Describe → Claude builds the database via tools');
  ok(/1 changes? made/.test(await page.locator('#aimsgs').innerText()),'verified change list shown');
  const dbid=await page.evaluate(()=>[...P.values()].find(p=>p.title==='Reading').id);await page.evaluate(id=>go(id),dbid);await sleep(300);
  await page.locator('.dtbl th .hb').first().click();await sleep(150);const cm=await page.locator('.pop').innerText();
  ok(/Show page icon/.test(cm)&&/Freeze/.test(cm)&&/Unwrap content/.test(cm)&&/Calculate/.test(cm)&&/AI autofill/i.test(cm),'column menu items present');
  await page.locator('.pop .mi',{hasText:'Freeze'}).click();await sleep(250);await page.keyboard.press('Escape');await sleep(200);
  ok(await page.evaluate(()=>getComputedStyle(document.querySelector('.dtbl tbody td')).position==='sticky'),'Freeze makes the column sticky');
  await page.click('.dbtools .ib[aria-label="View settings"]');await sleep(150);await page.locator('.pop .mi',{hasText:'Layout'}).first().click();await sleep(150);
  const lay=await page.locator('.pop').last().innerText();ok(/Show vertical lines/.test(lay)&&/Wrap all content/.test(lay)&&/Open pages in/.test(lay)&&/Load limit/.test(lay)&&/Timeline/.test(lay),'Layout panel switches present');
  await page.locator('.pop .mi',{hasText:'Show vertical lines'}).click();await sleep(200);await page.keyboard.press('Escape');await page.keyboard.press('Escape');await sleep(200);
  ok(await page.evaluate(()=>!!document.querySelector('.vlines .dtbl')),'vertical lines switch applies');
  await page.evaluate(id=>{const d=P.get(id);tx('x',()=>{const v=M(id).views[0];v.limit=10;v.openIn='full'});for(let i=0;i<15;i++)addRow(P.get(id),P.get(id).views[0]);renderView()},dbid);await sleep(300);
  ok(await page.locator('.loadmore').isVisible(),'Load limit shows Load more');await page.locator('.loadmore').click();await sleep(200);ok(await page.locator('.loadmore').count()===0,'Load more shows the rest');
  await page.evaluate(id=>{const d=P.get(id);peekRow(d,kidsOf(id,true)[0])},dbid);await sleep(200);ok(await page.evaluate(id=>P.get(cur)&&P.get(cur).parent===id,dbid),'Open pages in: Full page navigates');
  console.log('round2 errs',errs);await ctx.close()}
done(allErrs);await browser.close();
