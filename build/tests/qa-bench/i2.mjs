import {open,sleep,pop,clickT,clickS,clickX,hover,mi,O} from './qlib.mjs';
const {browser,page,errs}=await open({});
const log=(k,v)=>console.log('=== '+k+': '+v);
await page.evaluate(()=>{window.__kd=[];document.addEventListener('keydown',e=>window.__kd.push(e.key+':'+e.isComposing+':'+e.keyCode),true);window.__reqs=[];window.__sample=async(p,o)=>{window.__reqs.push(p);return {text:'ok'}}});
const cdp=await page.context().newCDPSession(page);
async function imeEnter(text){await cdp.send('Input.imeSetComposition',{text,selectionStart:text.length,selectionEnd:text.length});await sleep(80);
 await page.evaluate(()=>{const a=document.activeElement;for(const kc of [229,13]){a.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',code:'Enter',keyCode:kc,which:kc,isComposing:true,bubbles:true,cancelable:true}))}});await sleep(80);
 await cdp.send('Input.insertText',{text:'中文'});await sleep(150)}
async function imeEnter2(text){ // Enter keyCode 13 while composing (Safari-like / some IMEs)
 await cdp.send('Input.imeSetComposition',{text,selectionStart:text.length,selectionEnd:text.length});await sleep(80);
 await page.keyboard.press('Enter');await sleep(80);await cdp.send('Input.insertText',{text:'中文'});await sleep(150)}
const blocks=()=>page.evaluate(()=>P.get(cur).blocks.map(b=>b.type+':'+inlineText(b.html||'')));
await clickT(page,'button.si','New page');await clickX(page,'Page','.pop');await sleep(300);
// title
await imeEnter('biaoti');log('kd',JSON.stringify(await page.evaluate(()=>window.__kd.slice(-2))));log('title after IME enter',JSON.stringify(await page.evaluate(()=>[P.get(cur).title,document.activeElement.className])));
await imeEnter('biaoti');log('title after IME enter2',JSON.stringify(await page.evaluate(()=>[P.get(cur).title,document.activeElement.className,window.__kd.slice(-3)])));
await page.keyboard.press('Enter');
await imeEnter('zhengwen');log('body after IME',JSON.stringify(await blocks()));
await imeEnter('zhengwen');log('body after IME2',JSON.stringify(await blocks())+' '+JSON.stringify(await page.evaluate(()=>window.__kd.slice(-3))));
// slash with IME
await page.keyboard.press('Enter');await page.keyboard.type('/');await sleep(200);await imeEnter('biao');await sleep(200);log('slash after ime',JSON.stringify(await blocks())+' pops='+await page.evaluate(()=>document.querySelectorAll('.pop').length));
await page.keyboard.press('Escape');
// AI bar
await page.keyboard.press('Enter');await page.keyboard.type('/ai');await sleep(250);await page.keyboard.press('Enter');await sleep(250);
const n0=await page.evaluate(()=>window.__reqs.length);await imeEnter('wenti');log('AI bar after IME',(await page.evaluate(()=>window.__reqs.length))-n0+' val='+await page.evaluate(()=>document.querySelector('.aibar input,.aibar textarea')?.value));
await page.keyboard.press('Escape');await page.keyboard.press('Escape');await sleep(200);
// chat panel
await clickS(page,'button.aitop');await sleep(300);await page.locator('#aiin textarea').click();
const n1=await page.evaluate(()=>window.__reqs.length);await imeEnter('liaotian');log('chat after IME',(await page.evaluate(()=>window.__reqs.length))-n1+' val='+await page.evaluate(()=>document.querySelector('#aiin textarea').value));
await clickS(page,'#ai button[title=Close]');
// search
await page.keyboard.press('Meta+k');await sleep(300);const url0=await page.evaluate(()=>cur);await imeEnter('sousuo');
log('search after IME',JSON.stringify(await page.evaluate(()=>[document.querySelectorAll('.modal,.qs').length,document.querySelector('.qs input, .modal input')?.value,cur])) +' was '+url0);
await page.keyboard.press('Escape');await sleep(200);
// database cell
await page.keyboard.press('Meta+n');await sleep(300);await page.keyboard.type('DB');await page.keyboard.press('Enter');
await clickX(page,'Database','#view');await sleep(300);await clickX(page,'New empty data source','.modal');await sleep(500);
await clickX(page,'New page','.pbody, #view');await sleep(400);
log('after new row',JSON.stringify(await page.evaluate(()=>[document.activeElement.tagName,document.activeElement.className,cur])));
await imeEnter('hang');await sleep(200);
log('db input val',await page.evaluate(()=>document.activeElement.value));log('db after IME',JSON.stringify(await page.evaluate(()=>{const d=[...P.values()].find(x=>x.kind==='db');return kidsOf(d.id).map(r=>P.get(r.id||r)?.title??r.title)})) + ' ae='+await page.evaluate(()=>document.activeElement.className));
await page.screenshot({path:O+'shots/dbime.png'});
console.log(errs);await browser.close();
