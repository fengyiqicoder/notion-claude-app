import {open,sleep,O} from './qlib.mjs';
const lang=process.argv[2]||'zh';const ZH=lang==='zh';
const {browser,page,errs}=await open({locale:ZH?'zh-CN':'en-US'});
const ev=(f,a)=>page.evaluate(f,a);
const ALLOW=/^(Claude|Notion|AI|Markdown|CSV|HTML|PDF|Mermaid|LaTeX|Google|Drive|Tweet|GitHub|Gist|Maps|Figma|Abstract|Invision|Mixpanel|Framer|Whimsical|Miro|Sketch|CodePen|Replit|Hex|Deepnote|Slack|Trello|Pitch|OneDrive|Dropbox|Ctrl|Alt|Shift|Enter|Esc|esc|Tab|Del|Ag|Tx|URL|ID|MCP|Mono|Serif|JSON|zip|Home|Dune|Emma|Notetaker|Gist|Aa|Ask|English|Español|Français|Deutsch|Português|Italiano|Nederlands|Polski|Türkçe|Tiếng|Việt|Indonesia|Bahasa|Svenska|Dansk|Norsk|Suomi|Čeština|Ελληνικά|Melayu|Filipino|Magyar|Română|Українська)$/;
const found=new Map();
const scan=async where=>{const t=await ev(()=>{const out=[];const skip=e=>e.closest('[data-no-i18n],.pbody,.ptitle,#crumbs .cr,.tr .tt,.qprev,.acont,.amsg.u,.tcard');const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){const p=n.parentElement;if(!p||!p.offsetParent||skip(p)||p.closest('script,style'))continue;out.push(n.textContent)}for(const e of document.querySelectorAll('[title],[placeholder],[aria-label]')){if(!e.offsetParent||skip(e))continue;out.push(e.getAttribute('title')||'',e.getAttribute('placeholder')||'',e.getAttribute('aria-label')||'')}return out});
 for(const s of t){const toks=ZH?(s.match(/[A-Za-z][A-Za-z'’]{2,}/g)||[]).filter(x=>!ALLOW.test(x)):(s.match(/[一-鿿]+/g)||[]);if(toks.length&&!found.has(s.trim()))found.set(s.trim().slice(0,90),where)}};
const pop=async(sel,where)=>{const b=await page.locator(sel).filter({visible:true}).first().boundingBox().catch(()=>null);if(!b){found.set('MISSING '+sel,where);return}await page.mouse.click(b.x+b.width/2,b.y+b.height/2);await sleep(300);await scan(where)};
await scan('home');
await page.keyboard.press('Meta+n');await sleep(300);await scan('empty page');
await page.keyboard.type('T');await page.keyboard.press('Enter');await page.keyboard.type('hello world');
await page.keyboard.press('Home');await page.keyboard.down('Shift');for(let i=0;i<5;i++)await page.keyboard.press('ArrowRight');await page.keyboard.up('Shift');await sleep(300);await scan('selection card');
await page.keyboard.press('End');await page.keyboard.press('Enter');await page.keyboard.type('/');await sleep(300);
for(let i=0;i<12;i++){await page.mouse.wheel(0,400);await sleep(60);await scan('slash')}await page.keyboard.press('Escape');
const mitems=async(sel,where)=>{await pop(sel,where);const subs=await page.locator('.pop [role=menuitem]').filter({has:page.locator('.mk2 svg')}).count();for(let i=0;i<subs;i++){const it=page.locator('.pop').first().locator('[role=menuitem]').filter({has:page.locator('.mk2 svg')}).nth(i);const b=await it.boundingBox().catch(()=>null);if(!b)continue;await page.mouse.move(b.x+20,b.y+b.height/2);await sleep(250);await scan(where+' sub')}await page.keyboard.press('Escape');await page.keyboard.press('Escape');await sleep(100)};
await mitems('#top button.ib:last-child','page … menu');
await mitems(ZH?'button[title="工作空间"]':'button[title=Workspace]','workspace menu');
await mitems('#side .ib:has(svg)>>nth=-1','apps');
await mitems('#side .ib:has(svg)>>nth=-2','help');
await pop('#top .tbtn','share');await page.keyboard.press('Escape');
const blk=await page.locator('.pbody .blk').first().boundingBox();await page.mouse.move(blk.x+60,blk.y+blk.height/2);await sleep(200);await mitems('.gh','block menu');
await page.keyboard.press('Meta+k');await sleep(300);await page.keyboard.type('zzqq');await sleep(300);await scan('search');await page.keyboard.press('Escape');
// db
await page.keyboard.press('Meta+n');await sleep(300);const ch=page.locator('#view .gsw .chip').nth(1);await ch.click();await sleep(300);await scan('new db card');
await page.locator('.modal .mi, .modal button').nth(1).click();await sleep(500);
for(const t of ['Filter','Sort','View settings','More ways to add','Add a property','Automations','AI autofill']){const L=ZH?null:null;}
const tb=await page.locator('.pbody .dbtools button, .pbody button.ib').all();for(const b of tb.slice(0,12)){const bb=await b.boundingBox();if(!bb)continue;await page.mouse.click(bb.x+bb.width/2,bb.y+bb.height/2);await sleep(250);await scan('db toolbar');await page.keyboard.press('Escape');await page.keyboard.press('Escape');await sleep(80)}
const th=await page.locator('.pbody th').first().boundingBox().catch(()=>null);if(th){await page.mouse.click(th.x+30,th.y+th.height/2);await sleep(300);await scan('column menu');await page.keyboard.press('Escape')}
await page.keyboard.press('Escape');
// settings all sections
await page.click('button[title=Workspace], button[title="工作空间"]').catch(()=>{});await sleep(200);
const sItem=page.locator('.pop [role=menuitem]').nth(3);await sItem.click().catch(()=>{});await sleep(300);
const navs=await page.locator('.modal nav button, .modal .snav button, .modal [role=tab]').all();for(const n of navs){await n.click().catch(()=>{});await sleep(150);await scan('settings')}
await page.keyboard.press('Escape');
// chat
await page.keyboard.press('Meta+j');await sleep(300);await scan('chat');
console.log([...found.entries()].map(([k,v])=>v+' :: '+k).join('\n')||'none');console.log('errs',errs);
await browser.close();
