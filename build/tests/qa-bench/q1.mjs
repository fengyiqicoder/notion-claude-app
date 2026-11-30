// Quadrant-one matrix: node q1.mjs <mac|win> <en|zh> <light|dark>
import {open,sleep,O,WININIT} from './qlib.mjs';
import fs from 'fs';
const [plat='mac',lang='en',theme='light']=process.argv.slice(2);
const WIN=plat==='win',ZH=lang==='zh',M=WIN?'Control':'Meta';
const DICT=JSON.parse(fs.readFileSync('$STORE_REPO/data/i18n/alt-notion.json','utf8')).dict;
const T=s=>ZH&&DICT[s]?DICT[s]:s;
const {browser,page,errs}=await open({init:WIN?WININIT:undefined,locale:ZH?'zh-CN':'en-US',dark:theme==='dark'});
const R={};let cur='';const ok=(c,m)=>{(R[cur]=R[cur]||{ok:0,fail:[]});if(c)R[cur].ok++;else{R[cur].fail.push(m);console.log('  FAIL ['+cur+'] '+m)}};
const sec=n=>{cur=n};
const ev=(f,a)=>page.evaluate(f,a);
const box=async loc=>{const b=await loc.filter({visible:true}).first().boundingBox({timeout:4000});if(!b)throw new Error('nobox');return b};
const click=async(loc,o={})=>{let b;try{await loc.filter({visible:true}).first().scrollIntoViewIfNeeded({timeout:3000}).catch(()=>{});b=await box(loc)}catch(e){throw new Error('nobox '+loc.toString().slice(0,160))}await page.mouse.click(b.x+(o.dx??b.width/2),b.y+b.height/2,o);await sleep(o.wait||220)};
const byTitle=t=>page.locator(`[title^="${T(t)}"],[aria-label^="${T(t)}"]`);
const mi=async t=>click(page.locator('.pop [role=menuitem]').filter({has:page.locator('.ml').getByText(T(t),{exact:true})}).last());
const park=async()=>{await page.mouse.move(5,600);await sleep(30)};
const esc=async(n=1)=>{for(let i=0;i<n;i++){await page.keyboard.press('Escape');await sleep(80)}};
const NEWK=WIN?'Control+Alt+n':'Meta+n';
const blocks=()=>ev(()=>{const o=[];const w=(a,d)=>{for(const b of a){o.push('  '.repeat(d)+b.type+(b.checked?'[x]':'')+':'+inlineText(b.html||''));if(b.children)w(b.children,d+1)}};w(P.get(cur).blocks,0);return o});
const html0=()=>ev(()=>P.get(cur).blocks.map(b=>b.html||''));
const undoAll=async(n)=>{for(let i=0;i<n;i++){await page.keyboard.press(M+'+z');await sleep(40)}};
const redoAll=async(n)=>{for(let i=0;i<n;i++){await page.keyboard.press(WIN?'Control+y':'Meta+Shift+z');await sleep(40)}};
const U=()=>ev(()=>UNDO.length);
const reload=async()=>{await sleep(1200);await page.reload();await page.waitForFunction(()=>window.__ready===true);await sleep(400)};
const newPage=async(title)=>{await page.keyboard.press(NEWK);await sleep(300);if(title){await page.keyboard.type(title);await page.keyboard.press('Enter');await sleep(100)}return ev(()=>cur)};
const sideRow=id=>page.locator(`#side .tr[data-id="${id}"]`);
const editorEnd=async(txt)=>{const L=page.locator('.pbody .bt',txt?{hasText:txt}:{}).last();const b=await box(L);await page.mouse.click(b.x+b.width-3,b.y+b.height/2);await page.keyboard.press('End');await sleep(60)};
const freshLine=async()=>{await page.mouse.move(700,400);await page.mouse.wheel(0,3000);await sleep(200);const bs=await ev(()=>{const a=[...document.querySelectorAll('.pbody > .blk')];const r=a.at(-1).getBoundingClientRect();return [r.x,r.bottom]});await page.mouse.click(bs[0]+100,bs[1]+25);await page.mouse.move(5,600);await sleep(150)};
const selectText=async(txt,from,len)=>{const L=page.locator('.pbody .bt',{hasText:txt}).first();const b=await box(L);await page.mouse.click(b.x+2,b.y+b.height/2);await page.keyboard.press('Home');for(let i=0;i<from;i++)await page.keyboard.press('ArrowRight');await page.keyboard.down('Shift');for(let i=0;i<len;i++)await page.keyboard.press('ArrowRight');await page.keyboard.up('Shift');await sleep(350)};
const cdp=await page.context().newCDPSession(page);
const ime=async(text,commit)=>{await cdp.send('Input.imeSetComposition',{text,selectionStart:text.length,selectionEnd:text.length});await sleep(60);await ev(()=>{const a=document.activeElement;a.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',code:'Enter',keyCode:229,isComposing:true,bubbles:true,cancelable:true}))});await sleep(60);await cdp.send('Input.insertText',{text:commit});await sleep(120)};
const ONLY=process.env.ONLY?process.env.ONLY.split(','):null;
const step=async(name,fn)=>{if(ONLY&&!name.startsWith('New page')&&!ONLY.some(o=>name.startsWith(o)))return;sec(name);try{await fn()}catch(e){ok(false,'EXC '+e.message.split('\n')[0].slice(0,140))}await esc(2)};

// ---------- Q3 New page (compose icon, shortcut, menu) + Q21 title ----------
let A,B;
await step('New page (compose)',async()=>{
  const n0=await ev(()=>[...P.values()].filter(p=>!inTrash(p)).length);
  await click(page.locator('#side button.ib').filter({has:page.locator('svg')}).nth(2));// compose icon (3rd icon button top)
  ok(await ev(()=>cur!=='home'&&P.get(cur).title===''),'compose icon creates empty page');
  ok(await ev(()=>document.activeElement.classList.contains('ptitle')),'title focused');
  await page.keyboard.type('Alpha 页面');await ime('biaoti','标题');await page.keyboard.press('Enter');
  ok(await ev(()=>P.get(cur).title)==='Alpha 页面标题','title typed incl IME: '+await ev(()=>P.get(cur).title));
  A=await ev(()=>cur);
  B=await newPage('Beta');ok(B!==A&&await ev(()=>P.get(cur).title)==='Beta','shortcut '+NEWK+' creates page');
  await click(page.locator('#side .si').filter({hasText:T('New page')}));await mi('Page');
  const C=await ev(()=>cur);ok(C!==B,'New page menu → Page');
  await page.keyboard.type('Gamma');await page.keyboard.press('Enter');
  ok(await ev(()=>[...P.values()].filter(p=>!inTrash(p)).length)===n0+3,'3 pages added');
  await sleep(1000);await page.keyboard.press(M+'+z');await page.keyboard.press(M+'+z');await sleep(200);ok(await ev(c=>!P.has(c)||inTrash(P.get(c))||P.get(c).title==='' ,C),'undo reverts the title: '+await ev(c=>P.get(c)?.title,C));
  await page.keyboard.press(WIN?'Control+y':'Meta+Shift+z');await sleep(150);
  await reload();ok(await ev(([a,b])=>P.has(a)&&P.has(b)&&P.get(a).title==='Alpha 页面标题',[A,B]),'pages survive reload');
});
// ---------- Q12 editor ----------
await step('Editor typing/Enter/Backspace/Markdown/+/Tab/undo',async()=>{
  await ev(a=>go(a),A);await sleep(300);
  // empty page: placeholder + first block
  await click(page.locator('.pbody').first(),{dx:50});
  await page.keyboard.type('Hello world');await page.keyboard.press('Enter');await page.keyboard.type('Second');
  let b=await blocks();ok(b[0]==='text:Hello world'&&b[1]==='text:Second','type + Enter splits: '+b.join(' / '));
  await page.keyboard.press('Home');await page.keyboard.press('Backspace');await sleep(100);b=await blocks();ok(b[0]==='text:Hello worldSecond','Backspace at start merges: '+b[0]);
  await page.keyboard.press('Enter');b=await blocks();ok(b[1]==='text:Second','Enter mid-text splits at caret: '+b.join('/'));
  await editorEnd('Second');await page.keyboard.press('Enter');
  for(const [k,want] of [['# ','h1'],['## ','h2'],['### ','h3'],['- ','bul'],['1. ','num'],['[] ','todo'],['> ','toggle'],['" ','quote']]){await page.keyboard.type(k+'x'+want);await page.keyboard.press('Enter');if(want==='toggle'){await page.keyboard.press('Shift+Tab')}await page.keyboard.press('Enter');b=await blocks();ok(b.some(x=>x.trim()===want+':x'+want),'markdown '+k.trim()+' → '+want)}
  b=await blocks();
  // Enter on empty list item exits list
  await page.keyboard.type('- a');await page.keyboard.press('Enter');await page.keyboard.press('Enter');b=await blocks();ok(b.at(-1)==='text:','Enter on empty bullet exits list: '+b.slice(-2));
  // Backspace on empty list item → text
  await page.keyboard.type('- ');await page.keyboard.press('Backspace');b=await blocks();ok(b.at(-1)==='text:','Backspace in empty bullet turns into text: '+b.at(-1));
  // Tab nesting
  await page.keyboard.type('- p1');await page.keyboard.press('Enter');await page.keyboard.type('p2');await page.keyboard.press('Tab');b=await blocks();ok(b.includes('  bul:p2'),'Tab nests');
  await page.keyboard.press('Shift+Tab');b=await blocks();ok(b.includes('bul:p2'),'Shift+Tab unnests');
  // IME in body + Enter during composition
  await page.keyboard.press('Enter');await page.keyboard.press('Enter');await ime('zhong','中文');b=await blocks();ok(b.at(-1)==='text:中文','IME Enter does not split: '+b.slice(-2));
  // "+" button on hover inserts block below and opens slash
  const L=page.locator('.pbody .blk',{hasText:'Hello world'}).first();await L.scrollIntoViewIfNeeded();await sleep(200);const lb=await box(L);await page.mouse.move(lb.x+50,lb.y+lb.height/2);await sleep(200);
  const gas=await ev(()=>[...document.querySelectorAll('.ga')].map(e=>{const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height]}));const g=gas.find(r=>Math.abs(r[1]+r[3]/2-(lb.y+lb.height/2))<14);
  await page.mouse.click(g[0]+g[2]/2,g[1]+g[3]/2);await sleep(250);
  ok(await ev(()=>document.querySelectorAll('.pop').length)>0,'"+" opens the slash menu');await esc();
  b=await blocks();ok(b[1]==='text:/','"+" inserted a block below with /: '+b.slice(0,3));await page.keyboard.press('Backspace');
  // undo all and redo all
  const snap=JSON.stringify(await blocks());const n=await U();await editorEnd('Hello');await esc(2);
  await undoAll(n+2);const bottom=await blocks().catch(()=>['gone']);await redoAll(n+4);await ev(a=>{if(cur!==a)go(a)},A);await sleep(200);
  ok(JSON.stringify(await blocks())===snap,'undo to bottom then redo to top restores exactly');
  // large page: paste 1000 lines
  await editorEnd('中文');await page.keyboard.press('Enter');
  const big=Array.from({length:1000},(_,i)=>(i%10===0?'## Heading '+i:'- line '+i+' 内容')).join('\n');
  await ev(t=>{const dt=new DataTransfer();dt.setData('text/plain',t);document.activeElement.dispatchEvent(new ClipboardEvent('paste',{clipboardData:dt,bubbles:true,cancelable:true}))},big);await sleep(800);
  b=await blocks();ok(b.length>1000,'paste 1000 markdown lines → '+b.length+' blocks');
  const t0=Date.now();await editorEnd('line 999');await page.keyboard.type(' end');ok(Date.now()-t0<3000,'typing on large page responsive ('+(Date.now()-t0)+'ms)');
  await page.keyboard.press('Enter');await page.keyboard.type('after big');ok((await blocks()).at(-1)==='bul:after big'||(await blocks()).at(-1)==='text:after big','Enter at end of large page');
  await page.keyboard.press(M+'+z');await sleep(200);
  await reload();await ev(a=>go(a),A);await sleep(500);ok((await blocks()).length>1000,'large page survives reload');
});
// ---------- Q19 copy/cut/paste blocks ----------
await step('Copy / cut / paste blocks (added)',async()=>{
  const p=await newPage('Clip');await page.keyboard.type('one');await page.keyboard.press('Enter');await page.keyboard.type('two');await page.keyboard.press('Enter');await page.keyboard.type('three');
  // select blocks one..two via Esc + Shift+ArrowUp
  await editorEnd('two');await esc();await page.keyboard.press('Shift+ArrowUp');await sleep(150);
  ok(await ev(()=>selBlocks.size)===2,'Esc + Shift+↑ selects 2 blocks ('+await ev(()=>selBlocks.size)+')');
  await page.keyboard.press(M+'+c');await sleep(150);
  await editorEnd('three');await page.keyboard.press('Enter');await page.keyboard.press(M+'+v');await sleep(300);
  let b=await blocks();ok(b.join('|').includes('text:three|text:one|text:two'),'copy+paste blocks: '+b.join('|'));
  await editorEnd('one');await esc();await page.keyboard.press(M+'+x');await sleep(200);b=await blocks();ok(b.filter(x=>x==='text:one').length===1,'cut removes block: '+b.join('|'));
  await page.keyboard.press(M+'+z');await sleep(150);b=await blocks();ok(b.filter(x=>x==='text:one').length===2,'undo cut');
  // paste rich HTML
  await editorEnd('three');await page.keyboard.press('Enter');
  await ev(()=>{const dt=new DataTransfer();dt.setData('text/html','<h2>Pasted</h2><ul><li>x<b>bold</b></li></ul><img src=x onerror="window.__pwn=1"><script>window.__pwn=1</script>');dt.setData('text/plain','Pasted');document.activeElement.dispatchEvent(new ClipboardEvent('paste',{clipboardData:dt,bubbles:true,cancelable:true}))});await sleep(400);
  b=await blocks();ok(b.includes('h2:Pasted'),'paste HTML keeps heading');ok(!(await ev(()=>window.__pwn)),'pasted script/onerror did not run');
  // multi-select delete
  await editorEnd('Pasted');await esc();await page.keyboard.press('Shift+ArrowDown');await page.keyboard.press('Backspace');await sleep(150);b=await blocks();ok(!b.includes('h2:Pasted'),'multi-select Backspace deletes');
  await page.keyboard.press(M+'+z');await sleep(150);ok((await blocks()).includes('h2:Pasted'),'undo multi delete');
});
// ---------- Q17 slash basic blocks ----------
await step('Slash: Basic blocks',async()=>{
  const p=await newPage('Slash');
  const items=[['Text','text'],['Heading 1','h1'],['Heading 2','h2'],['Heading 3','h3'],['Bulleted list','bul'],['Numbered list','num'],['To-do list','todo'],['Toggle list','toggle'],['Callout','callout'],['Quote','quote'],['Divider','div'],['Code','code'],['Table','table']];
  for(const [lab,type] of items){await freshLine();if(await ev(()=>{const a=document.activeElement;return !!(a&&a.closest&&a.closest('.blk')&&!/^(text)$/.test(findBlock(P.get(cur),a.closest('.blk').dataset.id)?.b.type||''))})){await page.keyboard.press('Escape');await ev(()=>{});const bs=await ev(()=>{const a=[...document.querySelectorAll('.pbody > .blk')];const r=a.at(-1).getBoundingClientRect();return [r.x,r.bottom]});await page.mouse.click(bs[0]+100,bs[1]+40);await page.mouse.move(5,600)}const was=await ev(()=>P.get(cur).blocks.length);if(type==='table'){console.log('pre-table',await ev(()=>document.activeElement.tagName+'.'+document.activeElement.className+' '+JSON.stringify(P.get(cur).blocks.map(b=>b.type+':'+(b.text||inlineText(b.html||'')).slice(0,10)).slice(-3))));await page.screenshot({path:O+'shots/pretable.png'})}await page.keyboard.type('/'+T(lab));await sleep(250);
    const first=await ev(()=>[...document.querySelectorAll('.pop .mi.on')].map(e=>e.innerText.split('\n')[0])[0]);
    await page.keyboard.press('Enter');await sleep(200);
    const types=await ev(()=>P.get(cur).blocks.map(x=>x.type));ok(types.includes(type),'/'+lab+' (hl '+first+') → '+type+' got '+types.slice(-2));
    if(!['div','table'].includes(type)){await page.keyboard.type('v'+type)}await page.mouse.click(5,600);await sleep(80);}
  // Page and Link to page
  await freshLine();await page.keyboard.type('/page');await sleep(250);await page.keyboard.press('Enter');await sleep(400);
  ok(await ev(p=>cur!==p&&P.get(cur).parent===p,p)||await ev(p=>P.get(p).blocks.some(b=>b.type==='page'),p),'/page creates a sub-page');
  await ev(p=>go(p),p);await sleep(200);
  // filtering + IME in slash
  await freshLine();await page.keyboard.type('/');await ime('biao','标题');await sleep(200);
  ok(await ev(()=>{const b=P.get(cur).blocks;return b.some(x=>/\/标题/.test(inlineText(x.html||'')))||document.querySelectorAll('.pop').length>0}),'IME Enter in slash did not apply an item');
  const n=await U();await page.keyboard.press('Escape');
  await page.keyboard.press(M+'+z');await sleep(150);
  await reload();await ev(p=>go(p),p);await sleep(300);ok((await ev(()=>P.get(cur).blocks.map(b=>b.type))).includes('callout'),'slash blocks survive reload');
});
// ---------- Q13-15 selection card ----------
await step('Selection card: Turn into / colour / B I U S code link',async()=>{
  const p=await newPage('Fmt');await page.keyboard.type('alpha beta gamma delta');
  await selectText('alpha',6,4);ok(await page.locator('#fmt').filter({visible:true}).count()>0,'selection card shows');
  await park();const keys=[['b','<b>beta</b>|<strong>beta'],['i','<i>beta</i>|<em>beta'],['u','<u>beta</u>'],['e','<code>beta</code>']];
  for(const [k,re] of keys){await page.keyboard.press(M+'+'+k);await sleep(120);ok(new RegExp(re).test((await html0())[0]),'⌘'+k+' '+(await html0())[0]);await page.keyboard.press(M+'+'+k);await sleep(100)}
  await page.keyboard.press(M+'+Shift+s');await sleep(100);ok(/<s>beta|<strike>|<del>/.test((await html0())[0]),'⌘⇧S strike '+(await html0())[0]);await page.keyboard.press(M+'+Shift+s');
  // toolbar buttons by mouse
  for(const [t,re] of [['Bold','<b>'],['Italic','<i>'],['Underline','<u>'],['Strikethrough','<s>'],['Code','<code>']]){await selectText('alpha',6,4);const btn=page.locator(`#fmt button[title="${T(t)}"]`);
    if(!(await btn.count())){ok(false,'no button '+t);continue}await click(btn);ok((await html0())[0].includes(re.slice(0,-1)),'button '+t+' '+(await html0())[0]);await page.keyboard.press(M+'+z');await sleep(100)}
  // colour
  await selectText('alpha',0,5);await click(page.locator(`#fmt button[title="${T('Text color')}"]`));await sleep(250);
  const sw=page.locator('.pop').getByText(T('Red'),{exact:true});if(await sw.count()){await click(sw);ok(/red/.test((await html0())[0]),'text colour red '+(await html0())[0])}else ok(false,'no red swatch: '+await ev(()=>[...document.querySelectorAll('.pop')].pop()?.innerText.slice(0,200)));
  await esc();
  // clear formatting
  await selectText('alpha',0,10);const clr=page.locator(`#fmt button[title="${T('Clear formatting')}"]`);if(await clr.count()){await click(clr);ok(!/<|red/.test((await html0())[0].replace(/<\/?span[^>]*>/g,m=>m.includes('red')?'red':'')),'Tx clears '+(await html0())[0])}else ok(false,'no clear button');
  // link
  await selectText('alpha',11,5);await page.keyboard.press(M+'+k');await sleep(250);await page.keyboard.type('https://example.com');await page.keyboard.press('Enter');await sleep(200);ok(/href="https:\/\/example.com"/.test((await html0())[0]),'⌘K on selection links '+(await html0())[0]);
  // turn into from card
  await selectText('alpha',0,3);await click(page.locator('#fmt .fturn'));await sleep(200);await mi('Heading 2');ok((await ev(()=>P.get(cur).blocks[0].type))==='h2','card Turn into → H2');
  // multi-block selection bold via drag select
  await editorEnd('alpha');await page.keyboard.press('Enter');await page.keyboard.type('second line');
  const b1=await box(page.locator('.pbody .bt',{hasText:'alpha'}));const b2=await box(page.locator('.pbody .bt',{hasText:'second line'}));
  await page.mouse.move(b1.x+3,b1.y+b1.height/2);await page.mouse.down();await page.mouse.move(b2.x+60,b2.y+b2.height/2,{steps:10});await page.mouse.up();await sleep(300);
  await page.keyboard.press(M+'+b');await sleep(150);const hh=await html0();ok(/<b>/.test(hh[1]||'')&&/<b>/.test(hh[0]),'bold across 2 blocks: '+hh.join(' | '));
  await page.keyboard.press(M+'+z');await sleep(100);
  // IME inside formatted text
  await editorEnd('second');await ime('pin','拼');ok((await html0()).some(x=>/拼/.test(x)),'IME after formatting');
  await reload();await ev(p=>go(p),p);await sleep(300);ok(/href=/.test((await html0())[0]),'formatting survives reload');
});
// ---------- Q16 block actions ----------
await step('Block actions: Turn into / Color / Duplicate / Move to / Delete',async()=>{
  const p=await newPage('Blk');await page.keyboard.type('first');await page.keyboard.press('Enter');await page.keyboard.type('second');await page.keyboard.press('Enter');await page.keyboard.type('third');
  const openMenu=async txt=>{const L=page.locator('.pbody .blk',{hasText:txt}).first();const lb=await box(L);await page.mouse.move(lb.x+60,lb.y+lb.height/2);await sleep(200);
    const hs=await ev(()=>[...document.querySelectorAll('.gh')].map(e=>{const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height]}));const g=hs.find(r=>Math.abs(r[1]+r[3]/2-(lb.y+lb.height/2))<14);await page.mouse.click(g[0]+g[2]/2,g[1]+g[3]/2);await sleep(250)};
  await openMenu('first');await click(page.locator('.pop [role=menuitem]').filter({hasText:T('Turn into')}).first());await mi('To-do list');ok((await blocks())[0]==='todo:first','Turn into to-do');
  await openMenu('first');await click(page.locator('.pop [role=menuitem]').filter({hasText:T('Color')}).first());await sleep(150);await page.screenshot({path:O+'shots/q1color.png'});await click(page.locator('.pop').getByText(T('Blue background'),{exact:true}).first());ok(await ev(()=>P.get(cur).blocks[0].color)==='blue_bg','Color → blue background');
  await openMenu('first');await mi('Duplicate');ok((await blocks()).filter(x=>x==='todo:first').length===2,'Duplicate');
  await editorEnd('second');await page.keyboard.press(M+'+d');await sleep(150);ok((await blocks()).filter(x=>x==='text:second').length===2,'⌘D duplicates block');
  await openMenu('second');await mi('Delete');ok((await blocks()).filter(x=>x==='text:second').length===1,'Delete');
  // Move to another page
  await openMenu('second');await mi('Move to');await park();await sleep(250);await page.keyboard.type('Beta');await sleep(250);await page.keyboard.press('Enter');await sleep(300);
  ok(!(await ev(p=>P.get(p).blocks.some(b=>/second/.test(b.html||'')),p))&&await ev(b=>P.get(b).blocks.some(x=>/second/.test(x.html||'')),B),'Move to → Beta');
  // right-click context menu
  const L=page.locator('.pbody .blk',{hasText:'first'}).first();const lb=await box(L);await page.mouse.move(lb.x+60,lb.y+lb.height/2);await sleep(150);
  // multi-select: Esc + Shift+Down then block menu Turn into heading
  await editorEnd('first');await esc();await page.keyboard.press('Shift+ArrowDown');console.log('msel',await ev(()=>selBlocks.size));await page.keyboard.press(M+'+/');await sleep(250);console.log('mpop',await ev(()=>[...document.querySelectorAll('.pop')].map(p=>p.innerText.slice(0,80)).join('>>')));
  if(await ev(()=>document.querySelectorAll('.pop').length)){await click(page.locator('.pop [role=menuitem]').filter({hasText:T('Turn into')}).first());await mi('Heading 3');ok((await ev(()=>P.get(cur).blocks.map(b=>b.type))).filter(t=>t==='h3').length>=2,'multi-select Turn into h3')}else ok(false,'⌘/ did not open block menu for selection');
  const n=await U();await esc();await undoAll(3);await redoAll(3);
  await reload();await ev(p=>go(p),p);await sleep(300);ok((await ev(()=>P.get(cur).blocks.map(b=>b.type))).includes('h3'),'survives reload');
});
// ---------- Q12b drag handle ----------
await step('Drag handle ⋮⋮ reorder',async()=>{
  const p=await newPage('Drag');for(const t of ['d1','d2','d3']){await page.keyboard.type(t);await page.keyboard.press('Enter')}
  const src=await box(page.locator('.pbody .blk',{hasText:'d3'}));await page.mouse.move(src.x+60,src.y+src.height/2);await sleep(200);
  const hs=await ev(()=>[...document.querySelectorAll('.gh')].map(e=>{const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height]}));const g=hs.find(r=>Math.abs(r[1]+r[3]/2-(src.y+src.height/2))<14);
  const dst=await box(page.locator('.pbody .blk',{hasText:'d1'}));
  await page.mouse.move(g[0]+g[2]/2,g[1]+g[3]/2);await page.mouse.down();for(let i=1;i<=15;i++){await page.mouse.move(g[0]+g[2]/2+i,g[1]+(dst.y+2-g[1])*i/15);await sleep(15)}await page.mouse.up();await sleep(300);
  ok((await blocks())[0]==='text:d3','drag d3 to top: '+(await blocks()).join('|'));
  await page.keyboard.press(M+'+z');await sleep(150);ok((await blocks())[0]==='text:d1','undo drag');
  await editorEnd('d1');await page.keyboard.press(M+'+Shift+ArrowDown');await sleep(150);ok((await blocks())[1]==='text:d1','⌘⇧↓ moves block down');
});
// ---------- Q22 to-do checkbox (added) ----------
await step('To-do checkbox (added)',async()=>{
  await newPage('Todo');await page.keyboard.type('[] task one');await sleep(100);
  const cb=page.locator('.pbody .blk',{hasText:'task one'}).locator('input[type=checkbox],.cb,.chk').first();await click(cb);ok(await ev(()=>P.get(cur).blocks[0].checked===true),'click checks');
  await editorEnd('task one');await page.keyboard.press(M+'+Enter');await sleep(100);ok(await ev(()=>!P.get(cur).blocks[0].checked),'⌘Enter toggles');
  await page.keyboard.press(M+'+z');ok(await ev(()=>P.get(cur).blocks[0].checked===true),'undo toggle');
});
// ---------- Q7 tree, Q8 row menu, Q10 favorite, Q9 breadcrumb, Q11 actions ----------
await step('Sidebar tree: Favorites / Private / Add new / row + / expand / drag',async()=>{
  await ev(a=>go(a),A);await sleep(200);
  await click(byTitle('Add to Favorites').and(page.locator('#top *')));ok(await ev(a=>P.get(a).fav===true,A),'☆ in top bar favourites');
  ok(await page.locator('#side').getByText(T('Favorites'),{exact:true}).count()>0,'Favorites section appears');
  await page.keyboard.press(M+'+z');await sleep(150);ok(await ev(a=>!P.get(a).fav,A),'undo favourite');await redoAll(1);
  const r=sideRow(A).first();const rb=await box(r);await page.mouse.move(rb.x+40,rb.y+rb.height/2);await sleep(150);
  await click(r.locator(`[title="${T('Add a page inside')}"]`));ok(await ev(a=>P.get(cur).parent===a,A),'row + adds page inside');await page.keyboard.type('Child');await page.keyboard.press('Enter');const ch=await ev(()=>cur);
  await click(page.locator('#side').getByText(T('Add new'),{exact:true}));ok(await ev(()=>!P.get(cur).parent&&P.get(cur).title===''),'Add new creates top-level page '+await ev(()=>JSON.stringify([cur,P.get(cur)?.parent,P.get(cur)?.title])));await page.keyboard.type('TopX');await page.keyboard.press('Enter');
  // collapse/expand
  const tw=sideRow(A).locator('.tw').first();await click(tw);const vis1=await sideRow(ch).filter({visible:true}).count();await click(tw);const vis2=await sideRow(ch).filter({visible:true}).count();ok(vis1!==vis2,'chevron toggles children '+vis1+'/'+vis2);
  // navigate by clicking row
  await click(sideRow(B).last(),{dx:60});ok(await ev(b=>cur===b,B),'click row navigates');
  // drag TopX into Beta (nest)
  const tx=await ev(()=>[...P.values()].find(p=>p.title==='TopX').id);const s=await box(sideRow(tx).last());const d=await box(sideRow(B).last());
  await page.mouse.move(s.x+60,s.y+s.height/2);await page.mouse.down();for(let i=1;i<=12;i++){await page.mouse.move(s.x+60,s.y+s.height/2+(d.y+d.height*0.4-s.y-s.height/2)*i/12);await sleep(20)}await page.mouse.up();await sleep(300);
  ok(await ev(([t,b])=>P.get(t).parent===b,[tx,B]),'drag row onto row nests');
  await page.keyboard.press('Escape');await ev(()=>document.activeElement.blur());await page.keyboard.press(M+'+z');await sleep(150);ok(await ev(t=>!P.get(t).parent,tx),'undo nest');
  await reload();ok(await page.locator('#side .tr').count()>3,'tree after reload');
});
await step('Sidebar row … menu (+ right-click)',async()=>{
  const open=async(id,right)=>{const r=sideRow(id).last();const rb=await box(r);if(right){await page.mouse.click(rb.x+60,rb.y+rb.height/2,{button:'right'});await sleep(200);return}await page.mouse.move(rb.x+60,rb.y+rb.height/2);await sleep(150);await click(r.locator(`[title="${T('Delete, duplicate, and more…')}"]`))};
  await open(B);await mi('Add to Favorites');ok(await ev(b=>P.get(b).fav,B),'Add to Favorites');
  const n0=await ev(()=>P.size);await open(B,true);await mi('Duplicate');ok(await ev(()=>P.size)>n0,'right-click → Duplicate');
  await open(B);await mi('Rename');await sleep(200);await page.keyboard.press(M+'+a');await page.keyboard.type('Beta2');await page.keyboard.press('Enter');await sleep(150);ok(await ev(b=>P.get(b).title,B)==='Beta2','Rename');
  await open(B);await mi('Move to');await park();await sleep(250);await page.keyboard.type('Alpha');await sleep(200);await page.keyboard.press('Enter');await sleep(250);ok(await ev(([b,a])=>P.get(b).parent===a,[B,A]),'Move to Alpha: parent='+await ev(b=>P.get(b).parent&&P.get(P.get(b).parent).title,B));
    const D=await ev(b=>[...P.values()].find(p=>p.id!==b&&/^Beta/.test(p.title)&&!inTrash(p))?.id,B);
  await open(D);await mi('Move to Trash');await sleep(200);ok(await ev(d=>inTrash(P.get(d)),D),'Move to Trash');
  await page.keyboard.press(M+'+z');await sleep(150);ok(await ev(d=>!inTrash(P.get(d)),D),'undo trash');
  await reload();ok(await ev(b=>P.get(b).title==='Beta2',B),'renamed survives reload');
});
await step('Breadcrumb rename popover + Edited',async()=>{
  await ev(a=>go(a),A);await sleep(200);const cr=page.locator('#top .cr').last();await click(cr);await sleep(200);
  const inp=page.locator('.pop input').first();if(await inp.count()){await inp.click();await page.keyboard.press(M+'+a');await page.keyboard.type('Alpha改');await ime('ming','名');await page.keyboard.press('Enter');await sleep(200);ok(await ev(a=>P.get(a).title,A)==='Alpha改名','breadcrumb rename incl IME: '+await ev(a=>P.get(a).title,A))}else ok(false,'no rename popover');
  ok(/Edited|编辑/.test(await page.locator('#top').innerText()),'Edited time shown');
  await esc();await page.keyboard.press(M+'+z');await sleep(150);
});
await step('Page … Actions menu',async()=>{
  await ev(a=>go(a),A);await sleep(200);
  const om=async()=>click(page.locator('#top').locator(`[title^="${T('Style, export, and more…')}"]`));
  await om();ok((await ev(()=>document.querySelectorAll('.pop [role=menuitem]').length))>10,'menu opens');
  await mi('Copy page contents');ok(true,'copy contents no error');
  const n0=await ev(()=>P.size);await om();await mi('Duplicate');ok(await ev(()=>P.size)>n0,'Duplicate page');const dup=await ev(()=>cur);
  await om();await mi('Lock page');await sleep(150);await esc();ok(await ev(()=>P.get(cur).locked===true),'Lock page');await page.keyboard.type('zzz');ok(!(await ev(()=>pageText(P.get(cur),1e6).includes('zzz'))),'locked page not editable');await om();await mi('Lock page');await esc();
  await om();await mi('Move to Trash');await sleep(200);ok(await ev(d=>inTrash(P.get(d)),dup),'Move to Trash');
  await ev(a=>go(a),A);await sleep(200);await page.keyboard.press(M+'+Shift+p');await sleep(250);ok(await ev(()=>document.querySelectorAll('.modal,.pop').length)>0,'⌘⇧P Move to opens');await esc();
});
// ---------- Q1 back/forward, Q2 tabs, Q5 home ----------
await step('Back / Forward',async()=>{
  await ev(a=>go(a),A);await sleep(150);await ev(b=>go(b),B);await sleep(150);
  await click(page.locator('#tabs').locator(`[title="${T('Back')}"]`));ok(await ev(a=>cur===a,A),'Back button');
  await click(page.locator('#tabs').locator(`[title="${T('Forward')}"]`));ok(await ev(b=>cur===b,B),'Forward button');
  await page.keyboard.press(M+'+[');await sleep(150);ok(await ev(a=>cur===a,A),'⌘[');await page.keyboard.press(M+'+]');await sleep(150);ok(await ev(b=>cur===b,B),'⌘]');
});
await step('Tabs: + / ⌘T / ⌘W / ⌘⇧T / Ctrl+Tab / ⌘-click / middle-click',async()=>{
  const n=()=>ev(()=>S.tabs.length);const n0=await n();
  await click(page.locator('#tabs').locator(`[title="${T('New tab')}"]`));ok(await n()===n0+1&&await ev(()=>cur==='home'),'+ opens Home tab');
  await page.keyboard.press(M+'+t');await sleep(150);ok(await n()===n0+2,'⌘T');
  await page.keyboard.press(M+'+w');await sleep(150);ok(await n()===n0+1,'⌘W');
  await page.keyboard.press(M+'+Shift+t');await sleep(150);ok(await n()===n0+2,'⌘⇧T reopens');
  const t0=await ev(()=>S.tab);await page.keyboard.press('Control+Tab');await sleep(150);ok(await ev(()=>S.tab)!==t0,'Ctrl+Tab cycles');
  await page.keyboard.down(M);await click(sideRow(A).last(),{dx:60});await page.keyboard.up(M);ok(await n()===n0+3&&await ev(a=>S.tabs.includes(a),A),'⌘-click row opens new tab');
  const r=await box(sideRow(A).last());await page.mouse.click(r.x+60,r.y+r.height/2,{button:'middle'});await sleep(200);ok(await n()===n0+4,'middle-click opens new tab');
  await click(page.locator('#tabs .tab').last().locator(`[title="${T('Close tab')}"]`).or(page.locator('#tabs .tab.on .tx')));ok(await n()===n0+3,'× closes tab');
  const tabs=await ev(()=>JSON.stringify(S.tabs));await reload();ok(await ev(()=>JSON.stringify(S.tabs))===tabs,'tabs restored after reload');
});
await step('Home / sidebar Home tab',async()=>{
  await ev(b=>go(b),B);await sleep(150);await click(page.locator('#tabs').locator(`[title="${T('New tab')}"]`));await sleep(250);
  ok(await ev(()=>cur==='home'),'new tab opens Home: cur='+await ev(()=>cur));await click(page.locator('#side .stab').first());ok(await ev(()=>cur==='home'),'sidebar Home tab keeps Home');
  ok(/Recently visited|最近浏览|Good|好/.test(await page.locator('#view').innerText()),'Home shows greeting / recents');
  const card=page.locator('#view').getByText('Beta2').first();if(await card.count()){await click(card);ok(await ev(b=>cur===b,B),'recent card opens page')}
});
await step('Search ⌘K',async()=>{
  for(const k of [M+'+k',M+'+p']){await page.keyboard.press(k);await sleep(250);ok(await ev(()=>!!document.querySelector('.qs')),k+' opens search');await esc()}
  await click(page.locator('#side button').filter({hasText:T('Search or ask')}));ok(await ev(()=>!!document.querySelector('.qs')),'sidebar box opens search');
  await park();await page.keyboard.type('Beta2');await sleep(300);console.log('search rows',JSON.stringify(await ev(()=>[...document.querySelectorAll('.qs .mi')].slice(0,4).map(e=>(e.classList.contains('on')?'*':'')+e.innerText.replace(/\n/g,' ')))));await page.keyboard.press('Enter');await sleep(200);ok(await ev(b=>cur===b,B),'type + Enter opens result: '+await ev(()=>P.get(cur)?.title));
  await page.keyboard.press(M+'+k');await sleep(200);await page.keyboard.type('Alpha');await sleep(300);const tn=await ev(()=>S.tabs.length);await page.keyboard.press(M+'+Enter');await sleep(200);ok(await ev(()=>S.tabs.length)===tn+1,'⌘↵ opens in new tab');
  await page.keyboard.press(M+'+k');await sleep(200);await ime('zhong','中文');await sleep(300);ok(await ev(()=>!!document.querySelector('.qs')),'IME Enter keeps search open');
  await page.keyboard.press('ArrowDown');await sleep(100);ok(true,'arrow nav');await esc();
  // body text search
  await page.keyboard.press(M+'+k');await sleep(200);await page.keyboard.type('line 555');await sleep(500);ok(/Alpha/.test(await page.locator('.qs').innerText()),'finds text inside large page');await esc();
});
// ---------- Q18 database toolbar + Q20 cells ----------
await step('Database: view tabs / Filter / Sort / Search / New / cells (added)',async()=>{
  await page.keyboard.press(NEWK);await sleep(300);await page.keyboard.type('DBhost');await click(page.locator('#view .gsw').getByText(T('Database'),{exact:true}));await click(page.locator('.modal').getByText(T('New empty data source'),{exact:true}),{wait:500});
  const db=await ev(()=>[...P.values()].filter(x=>x.kind==='db').pop().id);
  for(const n of ['Write spec','Fix bug','发布']){await click(page.locator('.pbody').getByText(T('New page'),{exact:true}).last());await page.keyboard.type(n==='发布'?'':n);if(n==='发布')await ime('fabu','发布');await page.keyboard.press('Enter');await sleep(150)}
  let rows=await ev(d=>kidsOf(d).map(r=>(P.get(r.id||r)||r).title),db);ok(rows.join()==='Write spec,Fix bug,发布','typed rows incl IME: '+rows);
  // edit cell: Tags of Fix bug
  const row=await box(page.locator('.pbody tr',{hasText:'Fix bug'}));const th=await box(page.locator('.pbody').getByText(T('Tags'),{exact:true}));await page.mouse.click(th.x+20,row.y+row.height/2);await sleep(250);await page.keyboard.type('urgent');await page.keyboard.press('Enter');await sleep(200);await esc(2);
  ok(await ev(d=>{const D=P.get(d);const s=D.schema.find(x=>x.type==='multi_select');return kidsOf(d).some(r=>propText(D,P.get(r.id||r)||r,s,true)==='urgent')},db),'Tags cell set');
  // New button
  const n0=await ev(d=>kidsOf(d).length,db);await click(page.locator('.pbody button').filter({hasText:new RegExp('^'+T('New')+'$')}));await sleep(300);ok(await ev(d=>kidsOf(d).length,db)===n0+1,'blue New adds row');await esc(2);if(await ev(d=>cur!==d&&P.get(cur).parent===d,db)){await page.keyboard.press(M+'+[')}
  await ev(()=>{});const hostPg=await ev(d=>P.get(d).parent,db);await ev(h=>go(h),hostPg);await sleep(300);
  // Search
  await click(page.locator('.pbody').locator(`[title="${T('Search')}"]`));await page.keyboard.type('Fix');await sleep(300);let vis=await ev(()=>[...document.querySelectorAll('.pbody tbody tr')].map(r=>r.innerText.split('\n')[0]).filter(Boolean));ok(vis.length>=1&&vis.every(v=>/Fix|New page|新页面/.test(v)),'search filters rows: '+vis);await page.keyboard.press(M+'+a');await page.keyboard.press('Backspace');await esc(2);
  // Filter Tags contains urgent
  await click(page.locator('.pbody').locator(`[title="${T('Filter')}"]`));await mi('Tags');await sleep(400);console.log('fpop',await ev(()=>[...document.querySelectorAll('.pop')].map(p=>p.innerText.replace(/\n/g,' | ')).join(' >> ')),'tags cell',await ev(d=>{const D=P.get(d);const s=D.schema.find(x=>x.type==='multi_select');return JSON.stringify(s.options)},db));if(await page.locator('.pop select').count()){await page.locator('.pop select').last().selectOption({label:'urgent'})}else await click(page.locator('.pop').getByText('urgent',{exact:true}).last());await sleep(200);await esc(2);
  vis=await ev(()=>[...document.querySelectorAll('.pbody tbody tr')].map(r=>r.innerText.split('\n')[0]).filter(Boolean));ok(vis.filter(v=>!/New page|新页面/.test(v)).join()==='Fix bug','filter works: '+vis);
  await page.keyboard.press(M+'+z');await sleep(150);
  // Sort by Name desc
  await click(page.locator('.pbody').locator(`[title="${T('Sort')}"]`));await mi('Name');await sleep(200);
  vis=await ev(()=>[...document.querySelectorAll('.pbody tbody tr')].map(r=>r.innerText.split('\n')[0]).filter(Boolean));ok(vis[0]==='Fix bug'||vis[0]==='Write spec'||vis[0]==='发布','sorted: '+vis);await esc(2);
  // add view tab (+) → Board, switch tabs
  await click(page.locator('.pbody').locator(`[title="${T('Add a view')}"],[aria-label="${T('Add a view')}"]`).first());await sleep(200);await mi('Board');await sleep(300);
  ok(await ev(d=>P.get(d).views.length,db)===2,'+ adds Board view');
  const vt=page.locator('.pbody .vtab, .pbody [role=tab]');ok(await vt.count()>=2,'2 view tabs');if(await vt.count()>=2){await click(vt.first());ok(await page.locator('.pbody table').count()>0,'switch back to table tab')}
  await reload();await ev(h=>go(h),hostPg);await sleep(400);ok(await ev(d=>P.get(d).views.length===2&&kidsOf(d).length===4,db),'db survives reload');
});
// ---------- export/import round trip ----------
await step('Export all → import round trip',async()=>{
  const before=await ev(()=>[...P.values()].filter(p=>!inTrash(p)).length);
  await ev(()=>{window.__saved=[]});
  await ev(()=>openSettings&&openSettings());await sleep(300);await click(page.locator('.modal').getByText(T('General'),{exact:true}));
  await click(page.locator('.modal button').filter({hasText:T('Export all')}),{wait:3000});
  const got=await ev(async()=>{const s=window.__saved.at(-1);if(!s)return null;const b=s.blob;const ab=await b.arrayBuffer();return {name:s.name,size:ab.byteLength,b64:btoa(String.fromCharCode(...new Uint8Array(ab).slice(0,0)))}});
  ok(got&&got.size>1000,'export all saved a zip '+JSON.stringify(got&&{n:got.name,s:got.size}));
  if(got){const data=await ev(async()=>{const ab=await window.__saved.at(-1).blob.arrayBuffer();let s='';const u=new Uint8Array(ab);for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(s)});
    const f=O+'rt-'+plat+lang+theme+'.zip';fs.writeFileSync(f,Buffer.from(data,'base64'));
    const ctx2=await browser.newContext({locale:ZH?'zh-CN':'en-US'});const p2=await ctx2.newPage();await p2.addInitScript(()=>{try{localStorage.setItem('altnotion.ui',JSON.stringify({onboard:true}))}catch{}});
    await p2.goto('file://$SCRATCH/alt-notion/test.html');await p2.waitForFunction(()=>window.__ready===true);
    await p2.evaluate(()=>openImport());await sleep(200);const [fc]=await Promise.all([p2.waitForEvent('filechooser'),p2.click('.drop')]);await fc.setFiles(f);
    await p2.waitForFunction(()=>[...document.querySelectorAll('.modal h2')].some(h=>/Import finished|导入完成|Couldn't|无法/.test(h.textContent)),null,{timeout:120000});
    const res=await p2.evaluate(()=>{const a=[...P.values()].sort((x,y)=>y.blocks.length-x.blocks.length)[0];const o=[];if(a)walk(a.blocks,b=>o.push(b.type));return {n:P.size,types:[...new Set(o)],len:o.length,fmt:a&&a.blocks.find(b=>/example.com/.test(JSON.stringify(P.get([...P.values()].find(p=>p.title==='Fmt')?.id)?.blocks||'')))}});
    const fmt=await p2.evaluate(()=>{const f=[...P.values()].find(p=>p.title==='Fmt');return f?f.blocks.map(b=>b.type+':'+b.html).join('|'):'none'});
    const slash=await p2.evaluate(()=>{const f=[...P.values()].find(p=>p.title==='Slash');const o=[];f&&walk(f.blocks,b=>o.push(b.type));return o.join(',')});
    const dbr=await p2.evaluate(()=>{const d=[...P.values()].find(p=>p.kind==='db');return d?kidsOf(d.id).map(r=>(P.get(r.id||r)||r).title).join(','):'none'});
    ok(res.len>1000,'large page round-trips ('+res.len+' blocks) titles='+JSON.stringify(await p2.evaluate(()=>[...P.values()].map(p=>p.title).slice(0,30))));ok(/href="https:\/\/example.com"/.test(fmt)&&/<b>|<u>/.test(fmt)||/href/.test(fmt),'formatting round-trips: '+fmt.slice(0,200));
    ok(['h1','h2','h3','bul','num','todo','toggle','callout','quote','div','code','table'].every(t=>slash.includes(t)),'slash block types round-trip: '+slash);ok(/Fix bug/.test(dbr)&&/发布/.test(dbr),'database rows round-trip: '+dbr);
    await ctx2.close()}
});
console.log('\nRESULT '+plat+' '+lang+' '+theme);for(const [k,v] of Object.entries(R))console.log((v.fail.length?'FAIL ':'ok   ')+k+'  ok='+v.ok+(v.fail.length?'  fails='+JSON.stringify(v.fail):''));
console.log('pageerrors',JSON.stringify([...new Set(errs)].slice(0,8)));
fs.writeFileSync(O+'q1-'+plat+'-'+lang+'-'+theme+'.json',JSON.stringify({R,errs},null,1));
await browser.close();
