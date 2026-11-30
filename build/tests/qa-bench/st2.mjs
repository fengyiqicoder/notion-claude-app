import {open,sleep,O} from './qlib.mjs';
const {browser,page,errs}=await open({});
const ev=(f,a)=>page.evaluate(f,a);const dom=()=>ev(()=>document.querySelector('.pbody .bt').innerHTML);
await page.keyboard.press('Meta+n');await sleep(300);await page.keyboard.type('S');await page.keyboard.press('Enter');
for(const k of ['b','Shift+s','e','u']){
await page.keyboard.type('alpha beta');await page.keyboard.down('Shift');for(let i=0;i<4;i++)await page.keyboard.press('ArrowLeft');await page.keyboard.up('Shift');
await page.keyboard.press('Meta+'+k);await sleep(200);const a=await dom();await page.keyboard.press('Meta+'+k);await sleep(150);const tog=await dom();
await page.keyboard.press('Meta+'+k);await sleep(150);
await page.keyboard.press('Meta+z');await sleep(200);console.log(k,'| on:',a,'| toggled again:',tog,'| after undo:',await dom());
await page.keyboard.press('Meta+a');await page.keyboard.press('Meta+a');await page.keyboard.press('Backspace');await sleep(100);await ev(()=>{});const b=await ev(()=>P.get(cur).blocks.length);
await page.keyboard.press('Escape');await ev(()=>{});
const L=page.locator('.pbody .bt').first();await L.click();await page.keyboard.press('Meta+a');await page.keyboard.press('Backspace');
}
await browser.close();
