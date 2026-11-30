import {open,sleep,O} from './qlib.mjs';
const {browser,page,errs}=await open({});
const ev=(f,a)=>page.evaluate(f,a);
await page.keyboard.press('Meta+n');await sleep(300);await page.keyboard.type('T');await page.keyboard.press('Enter');
await page.keyboard.type('alpha beta');await page.keyboard.press('Enter');await page.keyboard.type('second line');await sleep(200);
const b1=await page.locator('.pbody .bt',{hasText:'alpha'}).boundingBox();const b2=await page.locator('.pbody .bt',{hasText:'second'}).boundingBox();
await page.mouse.move(b1.x+3,b1.y+b1.height/2);await page.mouse.down();await page.mouse.move(b2.x+60,b2.y+b2.height/2,{steps:10});await page.mouse.up();await sleep(300);
console.log('drag sel',await ev(()=>[selBlocks.size,String(getSelection()),document.activeElement.className, !!document.querySelector('#fmt')]));
await page.screenshot({path:O+'shots/xb.png'});
await page.keyboard.press('Meta+b');await sleep(200);console.log(await ev(()=>P.get(cur).blocks.map(b=>b.html)));
// Esc + shift-down then ⌘B
const t=await page.locator('.pbody .bt',{hasText:'alpha'}).boundingBox();await page.mouse.click(t.x+t.width-3,t.y+t.height/2);await page.keyboard.press('Escape');await page.keyboard.press('Shift+ArrowDown');await sleep(100);
await page.keyboard.press('Meta+b');await sleep(200);console.log('blocksel ⌘B',await ev(()=>[selBlocks.size,P.get(cur).blocks.map(b=>b.html)]));
await browser.close();
