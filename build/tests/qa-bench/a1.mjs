import {open,sleep,pop,clickT,clickS,clickX,hover,O} from './qlib.mjs';
const mod=process.argv[2]||'Meta';
const {browser,page,errs}=await open({});
const log=(k,v)=>console.log('=== '+k+': '+v);
let fails=0;const ok=(c,m)=>{console.log((c?'  ok  ':'  FAIL ')+m);if(!c)fails++};
await page.evaluate(()=>{window.__calls=[];window.__sample=async(p,o)=>{window.__calls.push({p,tools:(o.tools||[]).map(t=>t.name)});const T={};for(const t of o.tools||[])T[t.name]=t;
  const out=await window.__plan(T,p,o);const text=(out&&out.text)||'';o.onText&&o.onText({text,delta:text});return {text,truncated:!!(out&&out.trunc)}}});
const plan=src=>page.evaluate(s=>{window.__plan=eval(s)},src);
// make page with content
await clickT(page,'button.si','New page');await clickX(page,'Page','.pop');await sleep(300);
await page.keyboard.type('Plan doc');await page.keyboard.press('Enter');
await page.keyboard.type('Alpha line one');await page.keyboard.press('Enter');await page.keyboard.type('Beta line two');await sleep(300);
// select "Beta" with shift
await page.keyboard.press('Home');await page.keyboard.down('Shift');for(let i=0;i<4;i++)await page.keyboard.press('ArrowRight');await page.keyboard.up('Shift');
await page.keyboard.press(mod+'+j');await sleep(500);
const st=await page.evaluate(()=>({side:!!document.querySelector('#ai')&&document.querySelector('#ai').offsetParent!==null,bar:!!document.querySelector('.aibar'),foc:document.activeElement.tagName+'.'+document.activeElement.className}));
log('after '+mod+'+J with selection',JSON.stringify(st));
await page.screenshot({path:O+'shots/cmdj-'+mod+'.png'});
await page.keyboard.press('Escape');await sleep(200);
// top bar button
await page.mouse.click(700,500);
await clickS(page,'button.aitop');await sleep(400);
ok(await page.locator('#ai').isVisible(),'top-bar Ask AI opens panel');
await page.screenshot({path:O+'shots/chatpanel.png'});
// add block via tool
const pid=await page.evaluate(()=>cur);
await plan(`async T=>{const r=await T.read_page.execute({id:"${pid}"});window.__read=r;await T.apply.execute({ops:[{op:"append",page:"${pid}",md:"- Gamma added"}]});return {text:"Added a bullet."}}`);
const u0=await page.evaluate(()=>UNDO.length);
await page.locator('#aiin textarea').click();await page.keyboard.type('Add a bullet Gamma');await page.keyboard.press('Enter');
await page.waitForFunction(()=>!aiBusy);await sleep(300);
const c1=await page.evaluate(()=>({txt:pageText(P.get(cur),1e5),u:UNDO.length,prompt:window.__calls.at(-1).p.slice(0,3000),msg:document.querySelector('#aimsgs .amsg.a:last-child').innerText}));
ok(/Gamma added/.test(c1.txt),'tool append changed page');ok(c1.u===u0+1,'one undo step '+u0+'->'+c1.u);
ok(/Plan doc/.test(c1.prompt),'prompt knows page title');log('msg',c1.msg.replace(/\n/g,' | '));
await page.mouse.click(700,600);await page.keyboard.press(mod+'+z');await sleep(300);
ok(!/Gamma added/.test(await page.evaluate(()=>pageText(P.get(cur),1e5))),'⌘Z reverts AI change in one step');
await page.keyboard.press(mod+'+Shift+z');await sleep(300);
ok(/Gamma added/.test(await page.evaluate(()=>pageText(P.get(cur),1e5))),'redo restores');
// fake done
await plan(`async T=>({text:"I've updated the page with a summary."})`);
await page.locator('#aiin textarea').click();await page.keyboard.type('Summarize this page at top');await page.keyboard.press('Enter');await page.waitForFunction(()=>!aiBusy);await sleep(300);
log('fake-done msg',await page.evaluate(()=>document.querySelector('#aimsgs .amsg.a:last-child').innerText.replace(/\n/g,' | ')));
// failing tool
await plan(`async T=>{try{await T.apply.execute({ops:[{op:"update_block",page:"${pid}",id:"nope",set:{text:"x"}}]})}catch(e){};return {text:"Done, updated the block."}}`);
await page.locator('#aiin textarea').click();await page.keyboard.type('change block');await page.keyboard.press('Enter');await page.waitForFunction(()=>!aiBusy);await sleep(300);
log('failing tool msg',await page.evaluate(()=>document.querySelector('#aimsgs .amsg.a:last-child').innerText.replace(/\n/g,' | ')));
for(const code of ['not_granted','rate_limited','network','refused']){await plan(`async T=>{throw {code:"${code}"}}`);
 await page.locator('#aiin textarea').click();await page.keyboard.type('x '+code);await page.keyboard.press('Enter');await page.waitForFunction(()=>!aiBusy);await sleep(200);
 log(code,await page.evaluate(()=>document.querySelector('#aimsgs .amsg.a:last-child').innerText.replace(/\n/g,' | ')))}
// partial then error
await plan(`async T=>{await T.apply.execute({ops:[{op:"append",page:"${pid}",md:"Delta partial"}]});throw {code:"rate_limited"}}`);
const u1=await page.evaluate(()=>UNDO.length);
await page.locator('#aiin textarea').click();await page.keyboard.type('partial');await page.keyboard.press('Enter');await page.waitForFunction(()=>!aiBusy);await sleep(200);
log('partial+error',await page.evaluate(()=>document.querySelector('#aimsgs .amsg.a:last-child').innerText.replace(/\n/g,' | '))+' undo '+u1+'->'+await page.evaluate(()=>UNDO.length));
// truncated
await plan(`async T=>({text:"Here is half of",trunc:true})`);
await page.locator('#aiin textarea').click();await page.keyboard.type('trunc');await page.keyboard.press('Enter');await page.waitForFunction(()=>!aiBusy);await sleep(200);
log('truncated',await page.evaluate(()=>document.querySelector('#aimsgs .amsg.a:last-child').innerText.replace(/\n/g,' | ')));
// slow + Stop + double send
await plan(`async (T,p,o)=>{await new Promise((res,rej)=>{const t=setTimeout(res,8000);o.signal&&o.signal.addEventListener('abort',()=>{clearTimeout(t);rej({code:'cancelled'})})});await T.apply.execute({ops:[{op:"append",page:"${pid}",md:"SLOW"}]});return {text:"ok"}}`);
const nc=await page.evaluate(()=>window.__calls.length);
await page.locator('#aiin textarea').click();await page.keyboard.type('slow');await page.keyboard.press('Enter');await sleep(150);
await page.keyboard.type('second');await page.keyboard.press('Enter');await sleep(100);
const sendBtn=page.locator('#aiin .send');const sb=await sendBtn.boundingBox();if(sb){await page.mouse.dblclick(sb.x+sb.width/2,sb.y+sb.height/2)}await sleep(300);
log('calls during busy',(await page.evaluate(()=>window.__calls.length))-nc);
log('stop ui',await page.evaluate(()=>document.querySelector('#aiin').innerText+' | btns:'+[...document.querySelectorAll('#ai button')].map(b=>b.title||b.innerText).join(',')));
await page.screenshot({path:O+'shots/busy.png'});
await page.keyboard.press('Escape');await sleep(300);
const stopB=page.locator('#aiin .send, #ai button[title*=Stop], #ai .stop').filter({visible:true}).first();if(await stopB.count()){const b=await stopB.boundingBox();await page.mouse.click(b.x+b.width/2,b.y+b.height/2)}
await sleep(500);
log('after stop busy?',await page.evaluate(()=>!!aiBusy)+' msg:'+await page.evaluate(()=>document.querySelector('#aimsgs .amsg.a:last-child').innerText.replace(/\n/g,' | ')));
await sleep(8500);ok(!/SLOW/.test(await page.evaluate(()=>pageText(P.get(cur),1e5))),'stopped request did not apply later');
// null claude
await page.evaluate(()=>{sample=null});await page.locator('#aiin textarea').click();await page.keyboard.type('hi');await page.keyboard.press('Enter');await sleep(300);
log('null sample',await page.evaluate(()=>document.querySelector('#aimsgs .amsg.a:last-child')?.innerText.replace(/\n/g,' | ')));
console.log('errs',errs,'fails',fails);await browser.close();
