// Round 3: the seven layout misses + P2s. Run with MODK=Control for Windows keys.
import {open,ok as ok0,done,sleep,chromium} from './lib.mjs';
const ok=(c,m)=>{console.log((c?'  ok ':'  FAIL ')+m);ok0(c,m)};
setTimeout(()=>{console.log('TIMEOUT');process.exit(1)},170000).unref();
const mod=process.env.MODK||(process.platform==='darwin'?'Meta':'Control');const WIN=mod==='Control';
const browser=await chromium.launch({channel:'chrome',headless:true});const allErrs=[];
const mk=async(o={})=>{const r=await open({browser,...(WIN?{init:()=>{Object.defineProperty(navigator,'platform',{get:()=>'Win32'})}}:{}),...o});r.page.on('pageerror',e=>allErrs.push(String(e)));r.page.setDefaultTimeout(6000);return r};
const newPage=async page=>{await page.click('#stop .ib:last-child');await page.keyboard.type('R3');await page.keyboard.press('Enter')};
const L0=process.env.ONLY?[process.env.ONLY]:['en-US','zh-CN'];
for(const loc of L0){const zh=loc==='zh-CN';const T=(e,z)=>zh?z:e;
{const {ctx,page,errs}=await mk({locale:loc});
  // 1. slash menu: Type to search, Close menu esc, single-line rows
  await newPage(page);await page.keyboard.type('/');await sleep(250);
  ok(await page.evaluate(()=>getComputedStyle(document.activeElement,'::after').content)===JSON.stringify(T('Type to search','输入以搜索')),loc+' 1 slash placeholder inline after / (QA: Notion shows it in the line)');
  ok(new RegExp(T('Close menu','关闭菜单')).test(await page.locator('.pop.slash .slfoot').innerText())&&/esc/.test(await page.locator('.pop.slash .slfoot').innerText()),loc+' 1 slash footer');
  ok(await page.locator('.pop.slash .mi small').count()===0,loc+' 1 slash rows single-line');
  await page.keyboard.type('h2');await sleep(150);ok(await page.evaluate(()=>!document.activeElement.classList.contains('slq')),loc+' 1 placeholder hides while typing');
  await page.keyboard.press('Enter');await sleep(150);ok(await page.evaluate(()=>P.get(cur).blocks.some(b=>b.type==='h2')),loc+' 1 slash still inserts');
  await page.keyboard.type('Heading');
  // 3. selection card: Normal Text; the Comment row is removed (networked)
  await page.keyboard.press('Enter');await page.keyboard.type('plain words here');await page.keyboard.press('Shift+Home');await sleep(400);
  ok((await page.locator('#fmt .fturn').innerText()).includes(T('Normal Text','正文')),loc+' 3 Normal Text ›');
  ok(await page.locator('#fmt .fcom, #fmt .off').count()===0,loc+' 3 Comment/reaction/suggest row removed (networked; owner rule 2026-11-30)');
  // 2. Turn into list in Notion order, Page in works
  await page.locator('#fmt .fturn').click();await sleep(150);const ti=(await page.locator('.pop').last().innerText()).split('\n').map(s=>s.trim()).filter(Boolean);
  const want=zh?['文本','标题1','标题2','标题3','标题4','页面','页面位于','项目符号列表','编号列表','待办事项列表','折叠列表','代码','引用','标注','公式区块','折叠标题1','折叠标题2','折叠标题3','折叠标题4','2 栏','3 栏','4 栏','5 栏']:['Text','Heading 1','Heading 2','Heading 3','Heading 4','Page','Page in','Bulleted list','Numbered list','To-do list','Toggle list','Code','Quote','Callout','Block equation','Toggle heading 1','Toggle heading 2','Toggle heading 3','Toggle heading 4','2 columns','3 columns','4 columns','5 columns'];
  const got=ti.filter(x=>want.includes(x));ok(JSON.stringify(got)===JSON.stringify(want),loc+' 2 turn-into list/order '+JSON.stringify(ti));
  await page.locator('.pop .mi',{hasText:T('3 columns','3 栏')}).click();await sleep(200);
  ok(await page.evaluate(()=>P.get(cur).blocks.some(b=>b.type==='columns'&&b.children.length===3&&b.children[0].children.some(x=>/plain words/.test(x.html||'')))),loc+' 2 turn into 3 columns');
  await page.keyboard.press(mod+'+z');await sleep(150);ok(await page.evaluate(()=>!P.get(cur).blocks.some(b=>b.type==='columns')),loc+' 2 undo turn into columns');
  // Block equation through the block menu
  const id=await page.evaluate(()=>P.get(cur).blocks.find(b=>/plain words/.test(b.html||'')).id);
  await page.evaluate(id=>{blockMenu(document.querySelector('.blk[data-id="'+id+'"]'),[id])},id);await sleep(150);
  await page.locator('.pop .mi',{hasText:T('Turn into','转换成')}).first().hover();await sleep(200);await page.locator('.pop .mi',{hasText:T('Block equation','公式区块')}).click();await sleep(200);
  ok(await page.evaluate(id=>{const f=findBlock(P.get(cur),id);return f&&f.b.type==='code'&&f.b.lang==='LaTeX'},id),loc+' 2 block equation → LaTeX code');
  // Page in
  const tgt=await page.evaluate(()=>{const n=createPage({title:'Target'});return n.id});
  await page.evaluate(()=>{const p=P.get(cur);const b=mkBlock('text',{html:'Move me'});tx('x',()=>{M(p.id).blocks.push(b)});renderView()});
  const mid=await page.evaluate(()=>P.get(cur).blocks.find(b=>b.html==='Move me').id);
  await page.evaluate(id=>{blockMenu(document.querySelector('.blk[data-id="'+id+'"]'),[id])},mid);await sleep(150);
  await page.locator('.pop .mi',{hasText:T('Turn into','转换成')}).first().hover();await sleep(200);await page.locator('.pop .mi',{hasText:T('Page in','页面位于')}).click();await sleep(250);
  await page.locator('.modal .mi',{hasText:'Target'}).first().click().catch(async()=>{await page.keyboard.type('Target');await page.keyboard.press('Enter')});await sleep(250);
  ok(await page.evaluate(t=>kidsOf(t).some(p=>p.title==='Move me')&&!P.get(cur).blocks.some(b=>b.html==='Move me'),tgt),loc+' 2 Page in moves the block into a page there');
  // 4 + 5. inline database title and side card
  await page.evaluate(()=>{const p=P.get(cur);const b=mkBlock('text');tx('x',()=>{M(p.id).blocks.push(b)});renderView();focusBlock(b.id,0)});
  await page.keyboard.type('/'+T('database - inline','数据库 - 内嵌'));await sleep(200);await page.keyboard.press('Enter');await sleep(250);
  const r=await page.evaluate(()=>{const m=document.querySelector('.modal.ndb');const b=m.getBoundingClientRect();return {right:Math.round(innerWidth-b.right),h:Math.round(b.height),vh:innerHeight}});
  ok(r.right<=1&&r.h>=r.vh-2,loc+' 5 New database is a side card '+JSON.stringify(r));
  await page.locator('.modal.ndb .mi').first().click();await sleep(250);
  ok(await page.evaluate(z=>[...P.values()].some(p=>p.kind==='db'&&p.title===(z?'新建数据库':'New database')),zh),loc+' 4 inline database titled New database');
  // 7. + Add property
  const db=await page.evaluate(z=>[...P.values()].find(p=>p.kind==='db'&&p.title===(z?'新建数据库':'New database')).id,zh);
  await page.evaluate(id=>go(id),db);await sleep(300);
  await page.locator('.dtbl thead th:last-child .hb').click();await sleep(200);
  ok(await page.evaluate(()=>{const p=document.querySelector('.pop');const i=p&&p.querySelector('input');return !!i&&p.firstElementChild===i&&document.activeElement===i}),loc+' 7 name field at the top, focused');
  await page.keyboard.type('Owner');await page.locator('.pop .mi',{hasText:T('Text','文本')}).first().click();await sleep(400);
  const pm=await page.evaluate(()=>{const p=document.querySelector('.pop');const i=p&&p.querySelector('input');return {v:i&&i.value,f:document.activeElement===i}});
  ok(pm.v==='Owner'&&pm.f,loc+' 7 rename field opens after picking a type '+JSON.stringify(pm));
  await page.keyboard.press('Escape');
  // P2: Board keeps tab name
  await page.click('.dbtools .ib:has(svg):nth-last-of-type(1)').catch(()=>{});await page.evaluate(id=>{if(!POPS.length){const d=P.get(id);viewSettings(document.querySelector('.dbtools'),d,curView(d))}},db);await sleep(150);await page.locator('.pop .mi',{hasText:T('Layout','布局')}).first().click();await sleep(150);await page.locator('.pop .mi',{hasText:T('Board','看板')}).first().click();await sleep(250);await page.keyboard.press('Escape');
  ok(await page.evaluate(id=>P.get(id).views[0].name,db)===T('Board','看板'),loc+' P2 view renamed to Board');
  console.log(loc,'errs',errs);await ctx.close()}
}
// 6. Settings: Use Enter to add a new line + Date format really work
{const {ctx,page,errs}=await mk();
  await page.evaluate(()=>{window.__n=0;window.__sample=async(p,o)=>{window.__n++;return {text:'ok'}}});
  await page.evaluate(()=>openSettings());await sleep(150);await page.locator('.setnav .si[data-k="prefs"]').click();
  ok(/Use Enter to add a new line/.test(await page.locator('.setpane').innerText())&&/Date format/.test(await page.locator('.setpane').innerText()),'6 settings rows present');
  await page.locator('.setpane button.sw[aria-label="Use Enter to add a new line"]').click();await page.selectOption('.setpane select[aria-label="Date format"]','dmy');await page.keyboard.press('Escape');
  await page.evaluate(()=>{newChat();go('chat')});await sleep(200);await page.locator('#aiin textarea').click();await page.keyboard.type('line one');await page.keyboard.press('Enter');await page.keyboard.type('line two');
  ok(await page.evaluate(()=>window.__n)===0&&/line one\nline two/.test(await page.locator('#aiin textarea').inputValue()),'6 Enter adds a new line in chat');
  await page.keyboard.press(mod+'+Enter');await page.waitForFunction(()=>!aiBusy);ok(await page.evaluate(()=>window.__n)===1,'6 Cmd/Ctrl+Enter sends');
  ok(await page.evaluate(()=>fmtDate('2026-03-04'))==='04/03/2026','6 Date format Day/Month/Year applied');
  await page.evaluate(()=>{S.dateFmt='relative';saveS()});ok(await page.evaluate(()=>fmtDate(today())==='Today'),'6 Relative date');
  await page.evaluate(()=>{delete S.dateFmt;S.enterNewline=false;saveS()});
  // P2: all-failing AI request leaves no undo step
  await page.click('#stop .ib[aria-label="New page"]');await page.keyboard.type('U');await page.keyboard.press('Escape');
  await page.evaluate(()=>commit());await sleep(1200);await page.evaluate(()=>commit());const u0=await page.evaluate(()=>UNDO.length);
  await page.evaluate(()=>{window.__sample=async(p,o)=>{const ap=o.tools.find(t=>t.name==='apply');await ap.execute({ops:[{op:'trash_page',page:'nope'}]});return {text:'x'}}});
  await page.click('#top .aitop');await page.fill('#aiin textarea','do it');await page.click('#aiin .send');await page.waitForFunction(()=>!aiBusy);
  ok(await page.evaluate(()=>UNDO.length)===u0,'P2 no empty undo step after all ops fail');
  // P2: plural
  ok(await page.evaluate(()=>Lf("Added {n} rows",{n:1})==="Added 1 row"&&Lf("{n} words",{n:1})==="1 word"&&Lf("{n} rows",{n:2})==="2 rows"),'P2 singular after 1');
  // P2: typing / while the AI review bar is open
  await page.evaluate(()=>{window.__sample=async(p,o)=>{const t='Draft.';o.onText&&o.onText({text:t});return {text:t}};go(cur)});await page.click('#top .aitop');
  await page.evaluate(()=>{const p=P.get(cur);const b=mkBlock('text');tx('x',()=>{M(p.id).blocks.push(b)});renderView();openAIBar(b.id)});await sleep(100);await page.keyboard.type('x');await page.keyboard.press('Enter');await page.waitForFunction(()=>aibar&&aibar.phase==='review');
  await page.keyboard.type('/');await sleep(250);ok(await page.locator('.pop.slash').count()===1,'P2 / works while a review bar is open');await page.keyboard.press('Escape');
  // P2: colour submenu near the bottom stays on screen
  await page.setViewportSize({width:1280,height:560});await page.evaluate(()=>{const p=P.get(cur);for(let i=0;i<14;i++){const b=mkBlock('text',{html:'row '+i});tx('x',()=>{M(p.id).blocks.push(b)})}renderView();$("#scroll").scrollTop=1e5});await sleep(200);
  const lid=await page.evaluate(()=>{const p=P.get(cur);return p.blocks[p.blocks.length-1].id});await page.evaluate(id=>blockMenu(document.querySelector('.blk[data-id="'+id+'"]'),[id]),lid);await sleep(150);
  await page.locator('.pop .mi',{hasText:'Color'}).first().hover();await sleep(250);
  ok(await page.evaluate(()=>{const p=[...document.querySelectorAll('.pop')].pop().getBoundingClientRect();return p.top>=0&&p.bottom<=innerHeight}),'P2 colour submenu fits the window');
  console.log('settings errs',errs);await ctx.close()}
done(allErrs);await browser.close();
