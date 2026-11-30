import {open,sleep,O} from './qlib.mjs';
for(const loc of ['en-US','zh-CN']){const {browser,page,errs}=await open({locale:loc});const ev=(f,a)=>page.evaluate(f,a);
await page.keyboard.press('Meta+n');await sleep(300);await page.keyboard.type('H');await page.locator('#view .gsw .chip').nth(2).click();await sleep(300);
console.log(loc,await ev(()=>document.querySelector('.modal.ndb').innerText.replace(/\n+/g,' | ')));
for(const n of [2,3,4,5]){const items=page.locator('.modal.ndb .mi');await items.nth(n).click();await sleep(400);console.log(' ->',await ev(()=>{const d=[...P.values()].filter(p=>p.kind==='db').pop();return d?d.title+' ['+d.schema.map(s=>s.name+':'+s.type).join(',')+'] rows='+kidsOf(d.id).length:'none'}));
 await page.keyboard.press('Meta+n');await sleep(300);await page.keyboard.type('H');await page.locator('#view .gsw .chip').nth(2).click();await sleep(300)}
console.log('errs',errs);await browser.close()}
