import {open,sleep,O} from './qlib.mjs';
const {browser,page,errs}=await open({});
const ev=(f,a)=>page.evaluate(f,a);let fails=0;const ok=(c,m)=>{console.log((c?'  ok  ':'  FAIL ')+m);if(!c)fails++};
await ev(()=>{window.__sample=async(p,o)=>{const T={};for(const t of o.tools||[])T[t.name]=t;try{await T.apply.execute({ops:[{op:"update_block",page:cur,block:"nope",md:"x"}]})}catch{}return {text:'Tried.'}}});
await page.keyboard.press('Meta+n');await sleep(300);await page.keyboard.type('P');await page.keyboard.press('Enter');await page.keyboard.type('one word');await sleep(1200);
const u0=await ev(()=>{commit();return UNDO.length});await page.keyboard.press('Meta+j');await sleep(200);await page.keyboard.type('fail please');await page.keyboard.press('Enter');await page.waitForFunction(()=>!aiBusy);await sleep(200);
ok(await ev(()=>UNDO.length)===u0,'all-failed ops add no undo step ('+u0+'->'+await ev(()=>UNDO.length)+')');
await page.keyboard.press('Escape');
const blk=await page.locator('.pbody .blk').first().boundingBox();await page.mouse.move(blk.x+60,blk.y+blk.height/2);await sleep(200);await page.locator('.gh').first().click();await sleep(200);
ok(/1 word,/.test(await ev(()=>document.querySelector('.pop')?.innerText)),'block menu footer "1 word": '+(await ev(()=>document.querySelector('.pop')?.innerText.split('\n').pop())));await page.keyboard.press('Escape');
// view rename on layout switch
await page.keyboard.press('Meta+n');await sleep(300);await page.keyboard.type('D');await page.locator('#view .gsw .chip',{hasText:'Database'}).click();await sleep(300);await page.getByText('New empty data source',{exact:true}).click();await sleep(400);
await page.locator('button[title="View settings"]').click();await page.locator('.pop [role=menuitem]',{hasText:'Layout'}).first().click();await sleep(300);await page.locator('.pop').getByText('Board',{exact:true}).first().click();await sleep(300);await page.keyboard.press('Escape');await page.keyboard.press('Escape');
ok(await ev(()=>[...P.values()].find(p=>p.kind==='db').views[0].name)==='Board','view renamed to Board on layout switch');
console.log('errs',errs,'fails',fails);await browser.close();
