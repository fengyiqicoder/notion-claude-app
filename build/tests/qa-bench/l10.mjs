import {open,sleep,O,pop} from './qlib.mjs';
import fs from 'fs';
const lang=process.argv[2]||'en',theme=process.argv[3]||'light';const ZH=lang==='zh';
const DICT=JSON.parse(fs.readFileSync('$STORE_REPO/data/i18n/alt-notion.json','utf8')).dict;const T=s=>ZH&&DICT[s]?DICT[s]:s;
const {browser,page,errs}=await open({locale:ZH?'zh-CN':'en-US',dark:theme==='dark'});
const ev=(f,a)=>page.evaluate(f,a);const log=(k,v)=>console.log('=== '+k+': '+v);const sh=n=>page.screenshot({path:O+'shots/r3-'+lang+theme+'-'+n+'.png'});
const click=async(loc)=>{const b=await loc.filter({visible:true}).first().boundingBox();await page.mouse.click(b.x+b.width/2,b.y+b.height/2);await sleep(250)};
const popText=()=>ev(()=>[...document.querySelectorAll('.pop')].map(p=>p.innerText.replace(/\n+/g,' | ')).join(' >>> '));
await page.keyboard.press('Meta+n');await sleep(300);await page.keyboard.type('R3');await page.keyboard.press('Enter');await page.mouse.move(5,600);
// 1 slash
await page.keyboard.type('/');await sleep(400);await sh('slash');
log('slash dom',await ev(()=>{const p=[...document.querySelectorAll('.pop')].pop();return p?p.innerText.split('\n').slice(0,14).join(' | ')+' ... '+p.innerText.split('\n').slice(-3).join(' | '):'none'}));
log('slash line placeholder',await ev(()=>{const a=document.activeElement;return a.innerText+' / ph='+(a.getAttribute('data-ph')||a.getAttribute('placeholder')||getComputedStyle(a,'::after').content)}));
await page.keyboard.press('Escape');
// 2 turn into (block menu)
const blk=await page.locator('.pbody .blk').first().boundingBox();await page.keyboard.type('hello world');await page.mouse.move(blk.x+60,blk.y+blk.height/2);await sleep(200);
await click(page.locator('.gh'));await page.locator('.pop [role=menuitem]').filter({hasText:T('Turn into')}).first().hover();await sleep(300);log('turn into (block menu)',(await popText()).split('>>>').pop());await sh('turninto');await page.keyboard.press('Escape');await page.keyboard.press('Escape');
// 3 selection card
await page.locator('.pbody .bt').first().click();await page.keyboard.press('End');await page.keyboard.down('Shift');for(let i=0;i<5;i++)await page.keyboard.press('ArrowLeft');await page.keyboard.up('Shift');await sleep(400);
log('sel card',await ev(()=>document.querySelector('#fmt')?.innerText.replace(/\n+/g,' | ').slice(0,250)));await sh('selcard');
await click(page.locator('#fmt .fturn'));log('card turn into',await popText());await page.keyboard.press('Escape');await page.keyboard.press('Escape');
// 4 inline db + 5 New database card
await page.keyboard.press('Meta+n');await sleep(300);await page.keyboard.type('DBH');
await click(page.locator('#view .gsw .chip').filter({hasText:T('Database')}));await sleep(300);await sh('dbcard');
log('db card rect',await ev(()=>{const m=document.querySelector('.modal,.dbcard,.sidecard,[class*=card]');const r=m&&m.getBoundingClientRect();return m?m.className+' '+[r.x|0,r.y|0,r.width|0,r.height|0]+' vw='+innerWidth:'none'}));
await click(page.getByText(T('New empty data source'),{exact:true}));await sleep(500);
log('inline db title',await ev(()=>{const d=[...P.values()].find(p=>p.kind==='db');return JSON.stringify([d.title,document.querySelector('.pbody .dbtitle, .pbody [class*=dbt]')?.innerText])}));await sh('inlinedb');
// 7 add property name field
await click(page.locator(`button[title="${T('Add a property')}"]`));await sleep(300);log('add prop pop',(await popText()).slice(0,200)+' ae='+await ev(()=>document.activeElement.tagName+':'+(document.activeElement.placeholder||'')));await sh('addprop');
await page.keyboard.type('Priority');await sleep(200);log('after typing name',(await popText()).slice(0,200));
await click(page.locator('.pop [role=menuitem]').filter({hasText:T('Select')}).first());await sleep(300);
log('after pick',(await popText()).slice(0,200)+' ae='+await ev(()=>document.activeElement.tagName+':'+document.activeElement.value)+' schema='+await ev(()=>[...P.values()].find(p=>p.kind==='db').schema.map(s=>s.name+':'+s.type).join(',')));
await page.keyboard.press('Escape');await page.keyboard.press('Escape');
// 6 settings preferences
await click(page.locator(`button[title="${T('Workspace')}"]`));await click(page.locator('.pop [role=menuitem]').filter({hasText:T('Settings')}).first());await sleep(300);
log('prefs',await ev(()=>[...document.querySelectorAll('.modal')].pop().innerText.replace(/\n+/g,' | ').slice(0,1200)));await sh('prefs');
console.log('errs',errs);await browser.close();
