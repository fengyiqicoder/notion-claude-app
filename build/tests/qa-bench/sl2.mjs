import {open,sleep,O} from './qlib.mjs';
const lang=process.argv[2]||'en';
const {browser,page,errs}=await open({locale:lang==='zh'?'zh-CN':'en-US'});
const ev=(f,a)=>page.evaluate(f,a);
await page.keyboard.press('Meta+n');await sleep(300);await page.keyboard.type('S');await page.keyboard.press('Enter');await page.mouse.move(5,600);
for(const [q,d] of [['todo',10],['h2',10],['quote',0],['callout',30],['todo',80],['待办',10],['标题2',10]]){await page.keyboard.type('/'+q,{delay:d});const hl=await ev(()=>document.querySelector('.pop .mi.on')?.innerText.split('\n')[0]);await page.keyboard.press('Enter');await sleep(250);
 const t=await ev(()=>{const b=P.get(cur).blocks.at(-1);return b.type+':'+inlineText(b.html||'')});console.log(q,'delay',d,'hl',hl,'->',t,'aibar',await ev(()=>!!document.querySelector('.aibar')));
 await page.keyboard.press('Escape');await page.keyboard.press('Escape');const bs=await ev(()=>{const a=[...document.querySelectorAll('.pbody > .blk')];const r=a.at(-1).getBoundingClientRect();return [r.x,r.bottom]});await page.mouse.click(bs[0]+100,bs[1]+25);await page.mouse.move(5,600);await sleep(150)}
await browser.close();
