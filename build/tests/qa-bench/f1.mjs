import {open,sleep,pop,clickT,clickS,clickX,hover,mi,O,plat} from './qlib.mjs';
const {M,init}=plat();
const {browser,page,errs}=await open({init});
const log=(k,v)=>console.log('=== '+k+': '+v);
let fails=0;const ok=(c,m)=>{console.log((c?'  ok  ':'  FAIL ')+m);if(!c)fails++};
await page.evaluate(()=>{window.__calls=[];window.__sample=async(p,o)=>{window.__calls.push(p);return {text:'ok'}}});
const lastP=()=>page.evaluate(()=>window.__calls.at(-1)||'');
await page.keyboard.press(M==='Meta'?'Meta+n':'Control+Alt+n');await sleep(300);await page.keyboard.type('Plan doc');await page.keyboard.press('Enter');
await page.keyboard.type('Alpha line one');await page.keyboard.press('Enter');await page.keyboard.type('Beta line two');await sleep(200);
await page.keyboard.press('Home');await page.keyboard.down('Shift');for(let i=0;i<4;i++)await page.keyboard.press('ArrowRight');await page.keyboard.up('Shift');
// 1 top-bar button
await clickS(page,'button.aitop');await sleep(300);
log('chip',await page.evaluate(()=>document.querySelector('#aiin .selctx')?.innerText));
await page.locator('#aiin textarea').click();await page.keyboard.type('explain selection');await page.keyboard.press('Enter');await page.waitForFunction(()=>!aiBusy);
ok(/Selected text[^\n]*"Beta"/.test(await lastP()),'button: prompt has selected text');
ok(/Plan doc/.test(await lastP()),'prompt has page');
await page.keyboard.press('Escape');await sleep(800);
// 2 ⌘J with selection in editor
const t=page.locator('.pbody .bt',{hasText:'Alpha'});const dbl=async()=>{const b=await t.boundingBox();await page.mouse.dblclick(b.x+15,b.y+b.height/2)};await dbl();await sleep(200);log('aiSel after dbl',JSON.stringify(await page.evaluate(()=>[aiSel,String(getSelection())])));
await page.keyboard.press(M+'+j');await sleep(300);
log('aiSel after J',JSON.stringify(await page.evaluate(()=>aiSel)));ok(await page.locator('#ai').isVisible()&&!(await page.locator('.aibar').count()),M+'+J opens side panel (not inline)');
ok(await page.evaluate(()=>document.activeElement.closest('#aiin')!==null),'focus in composer');
await page.keyboard.type('what is this');await page.keyboard.press('Enter');await page.waitForFunction(()=>!aiBusy);
log('sel line',((await lastP()).match(/Selected[^\n]*/)||['none'])[0]+' | aiSel='+JSON.stringify(await page.evaluate(()=>aiSel)));ok(/Selected text[^\n]*"Alpha"/.test(await lastP()),M+'+J: prompt has selected text');
// 3 ⌘J toggles closed from composer
log('ae before toggle',await page.evaluate(()=>document.activeElement.tagName+' in#ai='+!!document.activeElement.closest('#ai')));await page.keyboard.press(M+'+j');await sleep(200);ok(!(await page.locator('#ai').isVisible()),M+'+J from composer closes panel');
// 4 collapsed caret → no selection
await t.click();await sleep(100);await page.keyboard.press(M+'+j');await sleep(200);await page.keyboard.type('q');await page.keyboard.press('Enter');await page.waitForFunction(()=>!aiBusy);
ok(!/Selected text/.test(await lastP()),'caret only: no stale selection');
// 5 block selection (Esc) then ⌘J
await page.keyboard.press(M+'+j');await sleep(200);await t.click();await page.keyboard.press('Escape');await sleep(150);
log('selBlocks',await page.evaluate(()=>selBlocks.size));
await page.keyboard.press(M+'+j');await sleep(300);log('chip2',await page.evaluate(()=>document.querySelector('#aiin .selctx')?.innerText));
await page.keyboard.type('blocks?');await page.keyboard.press('Enter');await page.waitForFunction(()=>!aiBusy);
ok(/Selected blocks: [0-9a-f]/.test(await lastP()),'block selection known');
// 6 other entries still inline: Edit with AI
await page.keyboard.press(M+'+j');await sleep(200);await dbl();await sleep(300);
await clickX(page,'Edit with AI','body');await sleep(300);ok(await page.locator('.aibar').isVisible(),'Edit with AI still opens inline bar');
console.log('errs',errs,'fails',fails);await browser.close();
