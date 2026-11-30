import {open,sleep,pop,clickT,clickS,clickX,hover,mi,O} from './qlib.mjs';
const M=process.argv[2]==='win'?'Control':'Meta';
const {browser,page,errs}=await open({});
const log=(k,v)=>console.log('=== '+k+': '+v);
let fails=0;const ok=(c,m)=>{console.log((c?'  ok  ':'  FAIL ')+m);if(!c)fails++};
const dbState=()=>page.evaluate(()=>{const d=[...P.values()].find(x=>x.kind==='db'&&!inTrash(x));return {id:d.id,schema:d.schema.map(s=>s.name+':'+s.type),rows:kidsOf(d.id).map(r=>{const p=P.get(r.id||r)||r;return [p.title,...d.schema.filter(s=>s.type!=='title').map(s=>propText(d,p,s,true))].join('|')}),views:d.views.map(v=>v.type+':'+v.name)}});
await page.keyboard.press(M+'+n');await sleep(300);await page.keyboard.type('Tasks host');await page.keyboard.press('Enter');
await clickX(page,'Database','#view');await sleep(300);await clickX(page,'New empty data source','.modal');await sleep(500);
// rename db title
log('db',JSON.stringify(await dbState()));
// add property: Select "Status2"
await clickS(page,'button[title="Add a property"]');await sleep(200);
await clickX(page,'Select','.pop');await sleep(400);log('after select pop',await pop(page)+' ae='+await page.evaluate(()=>document.activeElement.tagName+':'+document.activeElement.value));await clickX(page,'Select','.pbody');await sleep(300);log('hdr pop',await pop(page)+' ae='+await page.evaluate(()=>document.activeElement.tagName+':'+document.activeElement.value+':'+document.activeElement.selectionStart+'-'+document.activeElement.selectionEnd));{const inp=page.locator('.pop input').first();const ib=await inp.boundingBox();await page.mouse.click(ib.x+10,ib.y+ib.height/2)}await page.keyboard.press(M+'+a');await page.keyboard.type('Priority');log('typed',await page.evaluate(()=>document.activeElement.value));await page.keyboard.press('Enter');await sleep(200);log('schema now',JSON.stringify((await dbState()).schema));await page.keyboard.press('Escape');await page.keyboard.press('Escape');
log('after add prop',JSON.stringify((await dbState()).schema));
ok((await dbState()).schema.includes('Priority:select'),'add Select property via panel');
// add 3 rows by + New page and typing names
for(const n of ['Write spec','Fix bug','Ship']){await clickX(page,'New page','.pbody');await sleep(250);await page.keyboard.type(n);await page.keyboard.press('Enter');await sleep(200)}
let st=await dbState();log('rows',JSON.stringify(st.rows));ok(st.rows.length===3&&st.rows.some(r=>r.startsWith('Fix bug')),'3 rows typed');
// set Priority cell of "Fix bug" to High (create option)
const row=page.locator('.pbody tr, .pbody .dbrow',{hasText:'Fix bug'}).first();const rb=await row.boundingBox();
const hdr=await page.locator('.pbody').getByText('Priority',{exact:true}).first().boundingBox();
await page.mouse.click(hdr.x+20,rb.y+rb.height/2);await sleep(300);await page.keyboard.type('High');await page.keyboard.press('Enter');await sleep(300);await page.keyboard.press('Escape');await sleep(200);
st=await dbState();log('rows',JSON.stringify(st.rows));ok(st.rows.some(r=>r.startsWith('Fix bug')&&/High/.test(r)),'select cell set High');
// Tags of Ship = urgent
const r2=await page.locator('.pbody tr, .pbody .dbrow',{hasText:'Ship'}).first().boundingBox();await page.mouse.click(hdr.x+20,r2.y+r2.height/2);await sleep(300);await page.keyboard.type('Low');await page.keyboard.press('Enter');await sleep(300);await page.keyboard.press('Escape');
// filter: Priority is High via toolbar
await clickS(page,'button[title="Filter"]');log('filter pop',await pop(page));
try{await mi(page,'Priority');await sleep(300);log('filter2',await pop(page));await clickX(page,'High','.pop');await sleep(300);await page.keyboard.press('Escape');await page.keyboard.press('Escape');}catch(e){log('filter','ERR '+e.message.slice(0,60))}
const vis=await page.evaluate(()=>[...document.querySelectorAll('.pbody tbody tr, .pbody .dbrow')].map(r=>r.innerText.split('\n')[0]));log('visible rows',JSON.stringify(vis));
ok(vis.filter(Boolean).length>=1&&vis.every(v=>!v||/Fix bug|New page/.test(v)),'filter shows only High');
// remove filter chip
const chip=page.locator('.pbody .fchip, .pbody [class*=chip]').filter({hasText:'Priority'}).first();
if(await chip.count()){const cb=await chip.boundingBox();await page.mouse.click(cb.x+cb.width/2,cb.y+cb.height/2);await sleep(200);log('chip pop',await pop(page));try{await mi(page,'Delete filter')}catch{try{await mi(page,'Remove')}catch(e){log('rm','ERR')}}await page.keyboard.press('Escape')}
// sort by Name desc
await clickS(page,'button[title="Sort"]');log('sort pop',await pop(page));try{await mi(page,'Name');await sleep(300);log('sort2',await pop(page));}catch(e){log('sort','ERR')}
await page.keyboard.press('Escape');await page.keyboard.press('Escape');
// group by Priority via view settings
await clickS(page,'button[title="View settings"]');await mi(page,'Group');await sleep(300);log('group pop',(await pop(page)).split('>>>').pop());try{await mi(page,'Priority')}catch(e){log('group','ERR')}await page.keyboard.press('Escape');await page.keyboard.press('Escape');await sleep(200);
log('groups',await page.evaluate(()=>[...document.querySelectorAll('.pbody .ghead, .pbody [class*=grp]')].map(e=>e.innerText.replace(/\n/g,' ')).slice(0,6).join(' ; ')));
// switch to Board
await clickS(page,'button[title="View settings"]');await mi(page,'Layout');await sleep(300);await clickX(page,'Board','.pop');await sleep(400);await page.keyboard.press('Escape');await page.keyboard.press('Escape');
st=await dbState();log('views',JSON.stringify(st.views));ok(st.views.some(v=>v.startsWith('board')),'layout → Board');
await page.screenshot({path:O+'shots/board.png'});
// drag card Fix bug to Low column
const card=page.locator('.pbody .bcard',{hasText:'Fix bug'}).first();const cdb=await card.boundingBox();
const lcb0=await page.locator('.pbody .bcard',{hasText:'Ship'}).first().boundingBox();const lcb={x:lcb0.x-20,y:lcb0.y-30};
log('card/col',JSON.stringify([cdb,lcb]));
if(cdb&&lcb){await page.mouse.move(cdb.x+20,cdb.y+10);await page.mouse.down();for(let i=1;i<=15;i++){await page.mouse.move(cdb.x+20+(lcb.x+40-cdb.x-20)*i/15,cdb.y+10+(lcb.y+60-cdb.y-10)*i/15);await sleep(20)}await page.mouse.up();await sleep(400);
 st=await dbState();log('rows after drag',JSON.stringify(st.rows));ok(st.rows.some(r=>r.startsWith('Fix bug')&&/Low/.test(r)),'card drag changes Priority');}
console.log('errs',errs,'fails',fails);await browser.close();
