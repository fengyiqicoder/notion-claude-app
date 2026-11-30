import {open,sleep,O,clickX} from './qlib.mjs';
import {chromium} from '../alt-notion/tests/lib.mjs';
const browser=await chromium.launch({channel:'chrome',headless:true});
let bad=[];
for(const dark of [false,true])for(const w of [1280,900,600,400])for(const loc of ['en-US','zh-CN']){
 const {page,errs,ctx}=await open({browser,w,h:800,dark,locale:loc});
 await page.evaluate(()=>{window.__sample=async()=>({text:'ok'})});
 await page.keyboard.press('Meta+n');await new Promise(r=>setTimeout(r,300));await page.keyboard.type('Wide test');await page.keyboard.press('Enter');await page.keyboard.type('Some text here');
 const chk=async name=>{const r=await page.evaluate(()=>({sx:document.documentElement.scrollWidth>innerWidth+1||document.body.scrollWidth>innerWidth+1,cov:[...document.querySelectorAll('#top button,#tabs button,#side button')].filter(e=>{const b=e.getBoundingClientRect();if(b.width<4||!e.offsetParent)return false;const x=b.left+b.width/2,y=b.top+b.height/2;if(x<0||x>innerWidth||y<0||y>innerHeight)return false;const t=document.elementFromPoint(x,y);return t&&!e.contains(t)&&!t.contains(e)}).map(e=>e.title||e.innerText).slice(0,4)}));if(r.sx||r.cov.length)bad.push(`${w} ${dark?'dark':'light'} ${loc} ${name}: hscroll=${r.sx} covered=${JSON.stringify(r.cov)}`)};
 await chk('page');
 await page.evaluate(()=>go('home'));await new Promise(r=>setTimeout(r,200));await chk('home');
 await page.keyboard.press('Meta+j');await new Promise(r=>setTimeout(r,300));await chk('chat');
 if(w===400&&dark)await page.screenshot({path:O+'shots/w400-dark-'+loc+'.png'});
 if(errs.length)bad.push(w+' errs '+errs.slice(0,2));
 await ctx.close()}
console.log(bad.length?bad.join('\n'):'all widths OK');await browser.close();
