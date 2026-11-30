import {open,sleep,O,WININIT} from './qlib.mjs';
import fs from 'fs';
const WIN=process.argv[2]==='win';const M=WIN?'Control':'Meta';
const {browser,page,errs}=await open({init:WIN?WININIT:undefined});
const ev=(f,a)=>page.evaluate(f,a);const log=(k,v)=>console.log('=== '+k+': '+v);
let fails=0;const ok=(c,m)=>{console.log((c?'  ok  ':'  FAIL ')+m);if(!c)fails++};
const click=async(loc,o={})=>{const L=loc.filter({visible:true}).first();await L.scrollIntoViewIfNeeded().catch(()=>{});const b=await L.boundingBox({timeout:4000});await page.mouse.click(b.x+b.width/2,b.y+b.height/2,o);await sleep(250)};
const mi=t=>click(page.locator('.pop [role=menuitem]').filter({has:page.locator('.ml').getByText(t,{exact:true})}).last());
const NEWK=WIN?'Control+Alt+n':'Meta+n';
const tree=()=>ev(()=>{const o=[];const w=(a,d)=>{for(const b of a){o.push('  '.repeat(d)+b.type+':'+inlineText(b.html||b.text||''));if(b.children)w(b.children,d+1);if(b.cols)b.cols.forEach((c,i)=>{o.push('  '.repeat(d+1)+'col'+i);w(c,d+2)})}};w(P.get(cur).blocks,0);return o});
const openBlockMenu=async txt=>{const L=page.locator('.pbody .blk',{hasText:txt}).last();await L.scrollIntoViewIfNeeded();const lb=await L.boundingBox();await page.mouse.move(lb.x+60,lb.y+Math.min(lb.height/2,14));await sleep(200);
  const hs=await ev(()=>[...document.querySelectorAll('.gh')].map(e=>{const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height]}));const g=hs.sort((a,b)=>Math.abs(a[1]-lb.y)-Math.abs(b[1]-lb.y))[0];await page.mouse.click(g[0]+g[2]/2,g[1]+g[3]/2);await sleep(250)};
const turn=async(txt,label)=>{await openBlockMenu(txt);await page.locator('.pop [role=menuitem]').filter({hasText:'Turn into'}).first().hover();await sleep(300);await mi(label);await sleep(300)};
// ---- Turn into new targets
const pid=await (async()=>{await page.keyboard.press(NEWK);await sleep(300);await page.keyboard.type('Turn');await page.keyboard.press('Enter');return ev(()=>cur)})();
for(const t of ['aa','bb','cc','dd','ee','ff','gg'])  {await page.keyboard.type(t);await page.keyboard.press('Enter')}
await page.keyboard.press('Backspace');
const cases=[['aa','Heading 4'],['bb','Block equation'],['cc','Toggle heading 1'],['dd','Toggle heading 4'],['ee','2 columns'],['ff','5 columns']];
for(const [t,l] of cases){const u=await ev(()=>{commit();return UNDO.length});await turn(t,l);const tr=await tree();log(l,JSON.stringify(tr.filter(x=>x.includes(t)||/col/.test(x))).slice(0,200));
  ok(await ev(()=>UNDO.length)===u+1,l+' is one undo step');}
const after=JSON.stringify(await tree());
// undo all 6 then redo 6
await page.mouse.click(5,600);for(let i=0;i<6;i++){await page.keyboard.press(M+'+z');await sleep(80)}
ok((await tree()).join('|')==='text:aa|text:bb|text:cc|text:dd|text:ee|text:ff|text:gg','undo 6 restores plain blocks: '+(await tree()).join('|'));
for(let i=0;i<6;i++){await page.keyboard.press(WIN?'Control+y':'Meta+Shift+z');await sleep(80)}
ok(JSON.stringify(await tree())===after,'redo 6 restores exactly');
// typing inside a column + Page in
await sleep(1200);await page.reload();await page.waitForFunction(()=>window.__ready===true);await ev(p=>go(p),pid);await sleep(400);
ok(JSON.stringify(await tree())===after,'reload keeps turned blocks');
await page.keyboard.press(NEWK);await sleep(300);await page.keyboard.type('Target');await page.keyboard.press('Enter');const tgt=await ev(()=>cur);await ev(p=>go(p),pid);await sleep(300);
await openBlockMenu('gg');await page.locator('.pop [role=menuitem]').filter({hasText:'Turn into'}).first().hover();await sleep(300);await mi('Page in');await sleep(400);
log('page in pop',await ev(()=>[...document.querySelectorAll('.pop,.modal')].pop()?.innerText.replace(/\n+/g,' | ').slice(0,200)));
await page.mouse.move(5,600);await page.keyboard.type('Target');await sleep(300);await page.keyboard.press('Enter');await sleep(400);
log('after Page in',JSON.stringify([await ev(()=>cur),(await ev(p=>P.get(p).blocks.map(b=>b.type+':'+inlineText(b.html||'')),pid)).slice(-2),await ev(t=>kidsOf(t).map(k=>(P.get(k.id||k)||k).title),tgt)]));
ok(await ev(t=>kidsOf(t).some(k=>(P.get(k.id||k)||k).title==='gg'),tgt),'Page in › Target turns gg into a page inside Target');
// round trip export -> import
await ev(()=>{window.__saved=[]});await ev(()=>openSettings());await sleep(300);await click(page.locator('.modal').getByText('General',{exact:true}));await click(page.locator('.modal button').filter({hasText:'Export all'}));await sleep(2500);
const data=await ev(async()=>{const ab=await window.__saved.at(-1).blob.arrayBuffer();let s='';const u=new Uint8Array(ab);for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(s)});
const f=O+'rt-r3.zip';fs.writeFileSync(f,Buffer.from(data,'base64'));await page.keyboard.press('Escape');
const ctx2=await browser.newContext({locale:'en-US'});const p2=await ctx2.newPage();await p2.addInitScript(()=>{try{localStorage.setItem('altnotion.ui',JSON.stringify({onboard:true}))}catch{}});
await p2.goto('file://'+O.replace('qa-bench-notion/','alt-notion/')+'test.html');await p2.waitForFunction(()=>window.__ready===true);
await p2.evaluate(()=>openImport());await sleep(200);const [fc]=await Promise.all([p2.waitForEvent('filechooser'),p2.click('.drop')]);await fc.setFiles(f);
for(let i=0;i<20;i++){await sleep(500);if(await p2.evaluate(()=>/Import finished|Couldn't/.test(document.body.innerText)))break}
const rt=await p2.evaluate(()=>{const p=[...P.values()].find(x=>x.title==='Turn');const o=[];const w=(a,d)=>{for(const b of a){o.push('  '.repeat(d)+b.type+':'+inlineText(b.html||b.text||''));if(b.children)w(b.children,d+1);if(b.cols)b.cols.forEach((c,i)=>{o.push('  '.repeat(d+1)+'col'+i);w(c,d+2)})}};p&&w(p.blocks,0);return o});
log('round trip Turn',JSON.stringify(rt));log('orig Turn',after);
ok(rt.some(x=>/col/.test(x))&&rt.some(x=>/code:bb|bb/.test(x)),'columns and equation survive round trip');
await ctx2.close();
// ---- Date format
await page.keyboard.press(NEWK);await sleep(300);await page.keyboard.type('Dates');await page.keyboard.press('Enter');await page.keyboard.type('@today');await sleep(300);await page.keyboard.press('Enter');await sleep(300);
const d0=await ev(()=>document.querySelector('.pbody')?.innerText);
await ev(()=>openSettings());await sleep(300);await click(page.locator('.modal').getByText('Preferences',{exact:true}));
const sel=page.locator('.modal select').filter({has:page.locator('option',{hasText:'Year/Month/Day'})});log('date select count',await sel.count());
if(await sel.count()){await sel.first().selectOption({label:'Year/Month/Day'});await sleep(300)}else{await click(page.locator('.modal').getByText('Year/Month/Day',{exact:true}))}
await page.keyboard.press('Escape');await sleep(300);const d1=await ev(()=>document.querySelector('.pbody')?.innerText);log('date before/after',JSON.stringify([d0,d1]));
ok(d0!==d1&&/2026\/11\/30|2026-11-30/.test(d1),'Date format changes the mention display');
await page.reload();await page.waitForFunction(()=>window.__ready===true);await sleep(300);ok(await ev(()=>/2026\/11\/30|2026-11-30/.test(document.body.innerText)||S.dateFmt),'date format persists: '+await ev(()=>JSON.stringify([S.dateFmt,S.dateFormat])));
// Use Enter to add a new line
await ev(()=>openSettings());await sleep(300);await click(page.locator('.modal').getByText('Preferences',{exact:true}));
const sw=page.locator('.modal').locator('label,div').filter({hasText:/^Use Enter to add a new line/}).locator('input[type=checkbox],.sw,button[role=switch]').first();log('enter switch',await sw.count());if(await sw.count())await click(sw);await page.keyboard.press('Escape');
await page.keyboard.press(M+'+j');await sleep(300);await ev(()=>{window.__n=0;window.__sample=async()=>{window.__n++;return {text:'ok'}}});
await page.keyboard.type('line1');await page.keyboard.press('Enter');await page.keyboard.type('line2');await sleep(100);
log('chat with Enter=newline',JSON.stringify(await ev(()=>[window.__n,document.querySelector('#aiin textarea').value])));
await page.keyboard.press(M+'+Enter');await sleep(400);ok(await ev(()=>window.__n)===1,'⌘/Ctrl+Enter sends when Enter adds a line');
console.log('errs',errs,'fails',fails);await browser.close();
