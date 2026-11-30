import {open,sleep,O} from './qlib.mjs';
const lang=process.argv[2]||'en';
const {browser,page,errs}=await open({locale:lang==='zh'?'zh-CN':'en-US'});
const ev=(f,a)=>page.evaluate(f,a);let fails=0;const ok=(c,m)=>{console.log((c?'  ok  ':'  FAIL ')+m);if(!c)fails++};
const alive=async(lbl)=>{const t0=Date.now();const r=await Promise.race([ev(()=>1),new Promise(r=>setTimeout(()=>r(0),3000))]);ok(r===1,lbl+' page responsive ('+(Date.now()-t0)+'ms)')};
const cdp=await page.context().newCDPSession(page);
await page.keyboard.press('Meta+n');await sleep(300);await page.keyboard.type('S');await page.keyboard.press('Enter');await page.mouse.move(5,600);
// rapid open/close
for(let i=0;i<30;i++){await page.keyboard.type('/');await page.keyboard.press('Escape');await page.keyboard.press('Backspace')}await alive('30× open/close');
ok(await ev(()=>document.querySelectorAll('.pop').length)===0,'no stray menus');
// typing filter + arrows
await page.keyboard.type('/head');await sleep(200);const n1=await ev(()=>document.querySelectorAll('.pop .mi').length);for(let i=0;i<40;i++)await page.keyboard.press('ArrowDown');for(let i=0;i<13;i++)await page.keyboard.press('ArrowUp');await alive('arrows');
const hl=await ev(()=>document.querySelector('.pop .mi.on')?.innerText.split('\n')[0]);console.log('filtered',n1,'hl',hl);
await page.keyboard.press('Escape');await page.keyboard.press('Meta+a');await page.keyboard.press('Backspace');
// long query
await page.keyboard.type('/'+'x'.repeat(300));await sleep(300);await alive('long query');ok(await ev(()=>document.querySelectorAll('.pop').length)===0,'menu closes on no match');
await page.keyboard.press('Meta+a');await page.keyboard.press('Backspace');
// IME
await page.keyboard.type('/');await cdp.send('Input.imeSetComposition',{text:'biaoti',selectionStart:6,selectionEnd:6});await sleep(200);await alive('during composition');
await ev(()=>document.activeElement.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',keyCode:229,isComposing:true,bubbles:true,cancelable:true})));await cdp.send('Input.insertText',{text:'标题'});await sleep(300);await alive('after IME');
console.log('after IME text',await ev(()=>document.activeElement.innerText),'pops',await ev(()=>document.querySelectorAll('.pop .mi').length),'hl',await ev(()=>document.querySelector('.pop .mi.on')?.innerText.split('\n')[0]));
await page.keyboard.press('Enter');await sleep(200);console.log('after Enter types',await ev(()=>P.get(cur).blocks.map(b=>b.type).join(',')));
await page.keyboard.press('Meta+a');await page.keyboard.press('Backspace');
// typing quickly then Enter
for(const q of ['todo','h2','quote','callout','divider','2 columns','toggle heading 2','table view']){await page.keyboard.press('End');await page.keyboard.press('Enter');await page.keyboard.type('/'+q,{delay:10});await page.keyboard.press('Enter');await sleep(200);await alive('/'+q)}
console.log('types',await ev(()=>P.get(cur).blocks.map(b=>b.type).join(',')));
// click item with mouse, scroll menu with wheel
await page.keyboard.press('Escape');await page.keyboard.press('Escape');
const bs=await ev(()=>{const a=[...document.querySelectorAll('.pbody > .blk')];const r=a.at(-1).getBoundingClientRect();return [r.x,r.bottom]});await page.mouse.wheel(0,3000);await sleep(200);
console.log('errs',errs,'fails',fails);await browser.close();
