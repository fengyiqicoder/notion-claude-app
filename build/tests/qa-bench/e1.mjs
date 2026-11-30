import {open,sleep,pop,clickT,clickS,clickX,hover,mi,O} from './qlib.mjs';
const M=process.argv[2]==='win'?'Control':'Meta';
const {browser,page,errs}=await open({});
const log=(k,v)=>console.log('=== '+k+': '+v);
let fails=0;const ok=(c,m)=>{console.log((c?'  ok  ':'  FAIL ')+m);if(!c)fails++};
const blocks=()=>page.evaluate(()=>{const o=[];const w=(a,d)=>{for(const b of a){o.push('  '.repeat(d)+b.type+(b.checked?'[x]':'')+':'+inlineText(b.html||b.text||''));if(b.children)w(b.children,d+1)}};w(P.get(cur).blocks,0);return o});
// T1 write a doc
await page.keyboard.press(M+'+n');await sleep(400);
ok(await page.evaluate(()=>document.activeElement.classList.contains('ptitle')),'⌘N new page focuses title');
await page.keyboard.type('Project kickoff');await page.keyboard.press('Enter');
const lines=['# Goals','- ship v1','next item','',"1. first",'second','','[] call Bob','','---',"## Notes",'> Toggle me'];
for(const l of lines){if(l==='')await page.keyboard.press('Enter');else{await page.keyboard.type(l);await page.keyboard.press('Enter')}}
await sleep(200);let b=await blocks();log('T1 blocks',JSON.stringify(b));
const want=['h1:Goals','bul:ship v1','bul:next item','num:first','num:second','todo:call Bob','toggle:Toggle me','h2:Notes'];
for(const w of want)ok(b.some(x=>x.trim()===w),'md shortcut → '+w);
ok(b.some(x=>/^div/.test(x.trim())),'--- → divider');
// slash /h3
await page.keyboard.press('Shift+Tab');await page.keyboard.type('/h3');await sleep(300);await page.keyboard.press('Enter');await page.keyboard.type('Sub heading');await sleep(100);
b=await blocks();ok(b.some(x=>x.trim()==='h3:Sub heading'),'/h3 → heading 3 '+b.at(-1));
// bold via ⌘B on selection
await page.keyboard.press('Enter');await page.keyboard.type('make this bold');await page.keyboard.down('Shift');for(let i=0;i<4;i++)await page.keyboard.press('ArrowLeft');await page.keyboard.up('Shift');await page.keyboard.press(M+'+b');await sleep(150);
ok(await page.evaluate(()=>{let h='';walk(P.get(cur).blocks,b=>{if(/make this/.test(b.html||''))h=b.html});return /<b>bold<\/b>|<strong>bold/.test(h)||h}),'⌘B bolds selection');
// check todo with mouse
const cb=page.locator('.pbody .blk:has-text("call Bob") input[type=checkbox], .pbody .blk:has-text("call Bob") .cb').first();const cbb=await cb.boundingBox();await page.mouse.click(cbb.x+cbb.width/2,cbb.y+cbb.height/2);await sleep(150);
ok(await page.evaluate(()=>{let c;walk(P.get(cur).blocks,b=>{if(/call Bob/.test(b.html||''))c=b.checked});return c===true}),'click checkbox checks to-do');
// undo/redo to bottom/top
const snapTop=JSON.stringify(await blocks());let n=0;
const pg=await page.evaluate(()=>cur);await page.locator('.pbody .bt').last().click();await page.keyboard.press('Escape');await page.keyboard.press('Escape');
while(n<300&&await page.evaluate(()=>UNDO.length>0)){await page.keyboard.press(M+'+z');await sleep(30);n++}
log('undo steps',n+' now '+JSON.stringify(await blocks().catch(()=>'gone')));
log('redo len',await page.evaluate(()=>REDO.length));for(let i=0;i<n+5;i++){await page.keyboard.press(M+(M==='Control'?'+y':'+Shift+z'));await sleep(30)}await page.evaluate(id=>{if(cur!==id)go(id)},pg);
await sleep(200);const snapRe=JSON.stringify(await blocks());ok(snapRe===snapTop,'redo to top restores doc');if(snapRe!==snapTop)log('diff',snapRe+'\nvs\n'+snapTop);
// T2 reorganise: ⌘⇧↑ move block
const tg=page.locator('.pbody .bt',{hasText:'Sub heading'});await tg.click();
await page.keyboard.press(M+'+Shift+ArrowUp');await sleep(150);b=await blocks();
const ih=b.findIndex(x=>/Sub heading/.test(x));log('after move up',b[ih-1]+' / '+b[ih]);
// drag handle: move "call Bob" above "Goals"
const src=page.locator('.pbody .blk',{hasText:'call Bob'}).first();const sb=await src.boundingBox();await page.mouse.move(sb.x+30,sb.y+sb.height/2);await sleep(200);
const hd=page.locator('.gh').filter({visible:true}).first();const hb=await hd.boundingBox();
const dst=await page.locator('.pbody .blk',{hasText:'Goals'}).first().boundingBox();
await page.mouse.move(hb.x+hb.width/2,hb.y+hb.height/2);await page.mouse.down();await page.mouse.move(hb.x+5,dst.y+3,{steps:15});await sleep(100);await page.mouse.up();await sleep(300);
b=await blocks();log('after drag top 2',b.slice(0,2).join(' | '));ok(/call Bob/.test(b[0]),'drag handle moved block to top');
// Tab indent
const nx=page.locator('.pbody .bt',{hasText:'next item'});await nx.click();await page.keyboard.press('Tab');await sleep(150);b=await blocks();ok(b.some(x=>x==='  bul:next item'),'Tab nests bullet');
await page.keyboard.press('Shift+Tab');await sleep(150);b=await blocks();ok(b.some(x=>x==='bul:next item'),'Shift+Tab unnests');
// reload persistence
const pid=await page.evaluate(()=>cur);const before=JSON.stringify(await blocks());await sleep(1500);await page.reload();await page.waitForFunction(()=>window.__ready===true);await sleep(500);
await page.evaluate(id=>go(id),pid);await sleep(300);ok(JSON.stringify(await blocks())===before,'reload keeps the doc');
console.log('errs',errs,'fails',fails);await browser.close();
