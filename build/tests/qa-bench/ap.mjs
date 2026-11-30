import {open,sleep,O} from './qlib.mjs';
const {browser,page,errs}=await open({});
const ev=(f,a)=>page.evaluate(f,a);let fails=0;const ok=(c,m)=>{console.log((c?'  ok  ':'  FAIL ')+m);if(!c)fails++};
await page.keyboard.press('Meta+n');await sleep(300);await page.keyboard.type('H');await page.locator('#view .gsw .chip').nth(2).click();await sleep(300);await page.getByText('New empty data source',{exact:true}).click();await sleep(400);
const sch=()=>ev(()=>[...P.values()].find(p=>p.kind==='db').schema.map(s=>s.name+':'+s.type).join(','));
// name then search type then Enter
await page.locator('button[title="Add a property"]').click();await sleep(300);
await page.keyboard.type('Due date');const q=page.locator('.pop input[placeholder="Search for a property type…"]');ok(await q.count()===1,'type search field present');
await q.click();await page.keyboard.type('dat');await sleep(200);
const rows=await ev(()=>[...document.querySelectorAll('.pop .mi')].map(e=>(e.classList.contains('on')?'*':'')+e.innerText.split('\n')[0]));console.log(rows);ok(rows[0]==='*Date','filter shows Date first');
ok(await ev(()=>document.activeElement.placeholder)==='Search for a property type…','focus stays in search');
await page.keyboard.press('Enter');await sleep(500);ok(/Due date:date/.test(await sch()),'Enter adds "Due date" of type Date: '+await sch());
await page.keyboard.press('Escape');await page.keyboard.press('Escape');
// mouse pick with name
await page.locator('button[title="Add a property"]').click();await sleep(300);await page.keyboard.type('Owner');await page.locator('.pop [role=menuitem]').filter({hasText:'Person'}).first().click();await sleep(400);
ok(/Owner:person/.test(await sch()),'name + mouse pick: '+await sch());await page.keyboard.press('Escape');
// IME in search
const cdp=await page.context().newCDPSession(page);await page.locator('button[title="Add a property"]').click();await sleep(300);await q.click();
await cdp.send('Input.imeSetComposition',{text:'riqi',selectionStart:4,selectionEnd:4});await ev(()=>document.activeElement.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',keyCode:229,isComposing:true,bubbles:true,cancelable:true})));await cdp.send('Input.insertText',{text:'日期'});await sleep(200);
ok(await ev(()=>document.querySelectorAll('.pop').length)>0&&!/:date.*:date/.test(await sch()),'IME Enter in type search adds nothing');
await page.keyboard.press('Escape');await page.keyboard.press('Escape');
await page.keyboard.press('Meta+z');await sleep(200);ok(!/Owner/.test(await sch()),'undo removes property');
console.log('errs',errs,'fails',fails);await browser.close();
