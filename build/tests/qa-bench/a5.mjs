import {open,sleep,pop,clickT,clickS,clickX,hover,mi,O} from './qlib.mjs';
const mod=process.argv[2]||'Meta';
const {browser,page,errs}=await open({});
const log=(k,v)=>console.log('=== '+k+': '+v);
let fails=0;const ok=(c,m)=>{console.log((c?'  ok  ':'  FAIL ')+m);if(!c)fails++};
// streaming stub: window.__chunks array, delay per chunk
await page.evaluate(()=>{window.__reqs=[];window.__sample=async(p,o)=>{window.__reqs.push(p);if(window.__err)throw window.__err;const T={};for(const t of o.tools||[])T[t.name]=t;if(window.__tool)await window.__tool(T);
  let acc='';for(const c of (window.__chunks||['Done.'])){if(o.signal&&o.signal.aborted)throw {code:'cancelled'};await new Promise(r=>setTimeout(r,window.__delay||30));acc+=c;o.onText&&o.onText({text:acc,delta:c})}return {text:acc,truncated:!!window.__trunc}}});
const set=o=>page.evaluate(o=>{window.__chunks=o.chunks;window.__delay=o.delay||30;window.__err=o.err||null;window.__trunc=!!o.trunc;window.__tool=o.tool?eval(o.tool):null},o);
const blocks=()=>page.evaluate(()=>P.get(cur).blocks.map(b=>b.type+':'+inlineText(b.html||'')));
const U=()=>page.evaluate(()=>UNDO.length);
await clickT(page,'button.si','New page');await clickX(page,'Page','.pop');await sleep(300);
await page.keyboard.type('Inline test');await page.keyboard.press('Enter');
await page.keyboard.type('The meeting was long and it covered many many topics in great detail.');await sleep(200);
await page.keyboard.press('Enter');
// /ai on empty line
await page.keyboard.type('/ai');await sleep(300);await page.keyboard.press('Enter');await sleep(300);
ok(await page.locator('.aibar').isVisible(),'/ai opens inline bar');
log('bar text',await page.locator('.aibar').innerText().then(t=>t.replace(/\n/g,' | ')));
await set({chunks:['First ','generated ','paragraph.\n\n','- point a\n','- point b'],delay:250});
await page.keyboard.type('write three points');await page.keyboard.press('Enter');await sleep(500);
const mid=await page.evaluate(()=>({bar:document.querySelector('.aibar')?.innerText.replace(/\n/g,' | '),draft:!!document.querySelector('.aidraft, .draft, [class*=draft]')}));log('while writing',JSON.stringify(mid));
await page.screenshot({path:O+'shots/inline-writing.png'});
await page.waitForFunction(()=>/Accept|接受/.test(document.querySelector('.aibar')?.innerText||''),null,{timeout:8000});
log('review',await page.locator('.aibar').innerText().then(t=>t.replace(/\n/g,' | ')));
await page.screenshot({path:O+'shots/inline-review.png'});
const b0=await blocks();ok(!b0.some(x=>/First generated/.test(x)),'nothing in page before accept');
let u=await U();await page.keyboard.press('Enter');await sleep(300);
let b1=await blocks();ok(b1.some(x=>/First generated/.test(x))&&b1.some(x=>x==='bul:point b'),'Enter accepts → blocks inserted '+JSON.stringify(b1));
ok(await U()===u+1,'accept one undo step');
await page.keyboard.press(mod+'+z');await sleep(300);ok(!(await blocks()).some(x=>/First generated/.test(x)),'undo removes accepted');
// selection → Make shorter (selection card Skills) with mouse
const t=page.locator('.pbody .bt',{hasText:'meeting was long'});const tb=await t.boundingBox();
await page.mouse.move(tb.x+2,tb.y+tb.height/2);await page.mouse.down();await page.mouse.move(tb.x+tb.width-2,tb.y+tb.height/2,{steps:8});await page.mouse.up();await sleep(400);
await set({chunks:['The meeting ','covered many topics.'],delay:40});
await clickX(page,'Make shorter','.fmt, .pop, body');await sleep(200);
await page.waitForFunction(()=>/Accept|Replace|接受|替换/.test(document.querySelector('.aibar')?.innerText||''),null,{timeout:8000}).catch(()=>{});
log('shorter review',await page.locator('.aibar').innerText().then(t=>t.replace(/\n/g,' | ')));
u=await U();await page.keyboard.press('Enter');await sleep(300);
let b2=await blocks();ok(b2.some(x=>x==='text:The meeting covered many topics.'),'Make shorter replaced '+JSON.stringify(b2));ok(await U()===u+1,'one undo');
// Discard via Esc
const t2=page.locator('.pbody .bt',{hasText:'The meeting covered'});await t2.click({clickCount:3});await sleep(300);
await set({chunks:['Rewritten.'],delay:40});
await clickX(page,'Improve writing','body');await page.waitForFunction(()=>/Accept|Replace|接受|替换/.test(document.querySelector('.aibar')?.innerText||''),null,{timeout:8000}).catch(()=>{});
await page.keyboard.press('Escape');await sleep(300);ok((await blocks()).some(x=>x==='text:The meeting covered many topics.')&&!(await page.locator('.aibar').count()),'Esc discards');
// Try again
await t2.click({clickCount:3});await sleep(300);await set({chunks:['Version A.'],delay:40});
await clickX(page,'Improve writing','body');await page.waitForFunction(()=>!!document.querySelector('.aibar button[title*="Try again"]'),null,{timeout:8000}).catch(()=>{});
await set({chunks:['Version B.'],delay:40});const n0=await page.evaluate(()=>window.__reqs.length);
await clickS(page,'.aibar button[title*="Try again"]');await sleep(600);log('after try again',await page.locator('.aibar').innerText().then(t=>t.replace(/\n/g,' | '))+' reqs+'+((await page.evaluate(()=>window.__reqs.length))-n0));
await page.keyboard.press('Escape');await sleep(200);
// Stop during writing
const ins=async()=>{const L=page.locator('.pbody .bt').last();const bx=await L.boundingBox();await page.mouse.click(bx.x+bx.width-3,bx.y+bx.height/2);await page.keyboard.press('End');await page.keyboard.press('Enter');await page.keyboard.type('/ai');await sleep(250);await page.keyboard.press('Enter');await sleep(250)};
await ins();
await set({chunks:['Slow ','slow ','slow ','slow ','slow ','slow.'],delay:600});
await page.keyboard.type('go slow');await page.keyboard.press('Enter');await sleep(1500);
log('writing bar',await page.locator('.aibar').innerText().then(t=>t.replace(/\n/g,' | '))+' focus='+await page.evaluate(()=>document.activeElement.className));
await page.keyboard.press('Escape');await sleep(500);
log('after Esc',(await page.locator('.aibar').count()?await page.locator('.aibar').innerText().then(t=>t.replace(/\n/g,' | ')):'(no bar)')+' blocks '+JSON.stringify(await blocks()));
await page.keyboard.press('Escape');await sleep(300);
await ins();log('bar after ins2',await page.locator('.aibar').count()+' '+JSON.stringify(await blocks()));await page.screenshot({path:O+'shots/ins2.png'});await page.keyboard.type('go slow');await page.keyboard.press('Enter');await sleep(1500);
await clickS(page,'.aibar button:has-text("Stop")');await sleep(500);
log('after Stop click',(await page.locator('.aibar').count()?await page.locator('.aibar').innerText().then(t=>t.replace(/\n/g,' | ')):'(no bar)')+' blocks '+JSON.stringify(await blocks()));
await page.keyboard.press('Escape');await sleep(300);await page.keyboard.press('Escape');await sleep(300);
// error inline
await ins();
await set({err:{code:'rate_limited'}});await page.keyboard.type('x');await page.keyboard.press('Enter');await sleep(400);
log('inline err',await page.locator('.aibar').innerText().then(t=>t.replace(/\n/g,' | ')));
// fake done inline: free prompt with tools, claims done
await set({chunks:["I've updated the page."]});
await page.keyboard.press('Escape');await sleep(300);await ins();
const bb=await blocks();await page.keyboard.type('add a heading at the top');await page.keyboard.press('Enter');await sleep(800);
log('inline fake done',await page.locator('.aibar').innerText().then(t=>t.replace(/\n/g,' | ')));
await page.keyboard.press('Escape');await sleep(200);
// IME composition in AI bar: Enter during composition must not submit
await page.keyboard.press('Escape');await sleep(300);await ins();
const nreq=await page.evaluate(()=>window.__reqs.length);
const cdp=await page.context().newCDPSession(page);
await cdp.send('Input.imeSetComposition',{text:'zhong',selectionStart:5,selectionEnd:5});await sleep(100);
await page.keyboard.press('Enter');await sleep(300);
const imeSt=await page.evaluate(()=>({n:window.__reqs.length,bar:!!document.querySelector('.aibar'),val:document.querySelector('.aibar input,.aibar textarea')?.value}));
log('IME enter in AI bar',JSON.stringify(imeSt)+' reqs before '+nreq);
await cdp.send('Input.insertText',{text:'中文'});await sleep(200);
console.log('errs',errs,'fails',fails);await browser.close();
