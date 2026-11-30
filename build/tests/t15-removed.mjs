// QA 2026-11-30 (owner rule): networked features are removed from the interface, not shown disabled.
// Opens every surface in en and zh and checks that none of the removed controls exists anywhere (text, title, aria-label).
import {open,ok,done,sleep,chromium} from './lib.mjs';
const browser=await chromium.launch({channel:'chrome',headless:true});const all=[];
const EN=["Inbox","Start collaborating","Shared","Agents","Upgrade","Invite members","Add account","Log out","Get support","What's new?","Turn into wiki","Available offline","Updates & analytics","Suggest edits","Notify me","Comments","Comment","Add reaction","Add comment","Map","Map view","Form","Mention a person","Google Drive","Tweet","GitHub Gist","Figma","Slack","Dropbox","Notifications","Mail & Calendar","People","Connections","Notion MCP","Public pages","Developer","Admin","Teamspaces","Access & billing","Upgrade plan","Created by","Start transcribing","AI Notetaker","AI Meeting Notes"];
const ZH={"Inbox":"收件箱","Start collaborating":"开始协作","Shared":"已共享","Invite members":"邀请成员","Log out":"退出登录","Comments":"评论","Comment":"评论","Suggest edits":"建议编辑","Form":"表单","Notifications":"通知","People":"成员","Connections":"连接","Public pages":"公开页面","Teamspaces":"团队协作区","Upgrade plan":"升级套餐","Turn into wiki":"转换为 Wiki","Available offline":"离线可用","Add comment":"添加评论","Mention a person":"提及某人","Map view":"地图视图","Developer":"开发者","Start transcribing":"开始转录","AI Notetaker":"AI 速记"};
for(const loc of ['en-US','zh-CN']){const zh=loc==='zh-CN';
  const {ctx,page,errs}=await open({browser,locale:loc});await page.evaluate(()=>{window.__sample=async()=>({text:'ok'})});
  const names=zh?[...new Set(EN.map(k=>ZH[k]).filter(Boolean))]:EN;
  const found=new Set();
  const scan=async where=>{const hits=await page.evaluate(names=>{const out=[];const vis=e=>!!e.offsetParent||getComputedStyle(e).position==='fixed';
    for(const e of document.querySelectorAll('button,[role=menuitem],.si,.sh,.mh,.chip,a,label,h3,.tnone,[title],[aria-label],.ml,.setsec')){if(!vis(e)||e.closest('.pbody,.ptitle,#crumbs,.tr .tt,[data-no-i18n]'))continue;
      const own=[...e.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent.trim()).join(' ').trim();const ml=e.querySelector&&e.querySelector(':scope > .ml');const lab=(ml&&ml.firstChild&&ml.firstChild.nodeType===3?ml.firstChild.textContent.trim():'');
      for(const v of [own,lab,(e.getAttribute('title')||'').split(' — ')[0].trim(),(e.getAttribute('aria-label')||'').trim()])if(v&&names.includes(v))out.push(v)}return out},names);
    for(const h of hits)found.add(where+': '+h);
    const dis=await page.evaluate(()=>[...document.querySelectorAll('.off,[aria-disabled="true"]')].filter(e=>e.offsetParent&&!e.closest('.pbody')&&!/^(Group|分组)/.test(e.innerText.trim())).map(e=>(e.getAttribute('aria-label')||e.innerText||e.title).trim().slice(0,30)));for(const d of dis)found.add(where+': disabled '+d);
    const bad=await page.evaluate(()=>[...document.querySelectorAll('.pop')].filter(p=>{const k=[...p.children].filter(c=>!c.classList.contains('pin'));return k.some((c,i)=>c.classList.contains('msep')&&(i===0||i===k.length-1||k[i-1].classList.contains('msep')))}).length);if(bad)found.add(where+': orphaned separator')};
  const esc=async()=>{for(let i=0;i<4;i++){await page.keyboard.press('Escape');await sleep(40)}};
  const clickAll=async(sel,where)=>{const n=await page.locator(sel).count();for(let i=0;i<n;i++){const b=page.locator(sel).nth(i);if(!(await b.isVisible()))continue;await b.click().catch(()=>{});await sleep(150);await scan(where);
      const subs=await page.locator('.pop [role=menuitem]:has(.mk2 svg)').count();for(let j=0;j<subs;j++){await page.locator('.pop [role=menuitem]:has(.mk2 svg)').nth(j).hover().catch(()=>{});await sleep(120);await scan(where+' sub')}await esc()}};
  await scan('sidebar');
  for(const k of ['#stabs .stab']){const n=await page.locator(k).count();for(let i=0;i<n;i++){await page.locator(k).nth(i).click();await sleep(150);await scan('sidebar tab '+i)}}
  await page.locator('#stabs .stab').first().click();
  await clickAll('#sfoot button','sidebar footer');await clickAll('#scust','customize');
  await page.click('#stop .ib:last-child');await sleep(300);await scan('empty page');
  await page.keyboard.type('T');await page.keyboard.press('Enter');await page.keyboard.type('hello world');
  await clickAll('#top button','top bar');
  const r=page.locator('#side .tr').first();await r.hover();await r.locator('.ta .ib').first().click();await sleep(150);await scan('row menu');await esc();
  await page.locator('.pbody .bt').first().click();await page.keyboard.press('End');await page.keyboard.down('Shift');for(let i=0;i<5;i++)await page.keyboard.press('ArrowLeft');await page.keyboard.up('Shift');await sleep(300);await scan('selection card');
  await page.keyboard.press('End');await page.keyboard.press('Enter');await page.keyboard.type('/');await sleep(300);
  for(let i=0;i<14;i++){await page.locator('.pop').last().evaluate(e=>e.scrollTop+=400).catch(()=>{});await sleep(50);await scan('slash')}
  const all2=await page.evaluate(()=>[...document.querySelectorAll('.pop .mi')].map(e=>e.innerText.split('\n')[0]));for(const v of all2)if(names.includes(v))found.add('slash(all): '+v);
  await esc();await page.keyboard.press('Backspace');
  const blk=await page.locator('.pbody .blk').first().boundingBox();await page.mouse.move(blk.x+60,blk.y+blk.height/2);await sleep(200);await page.locator('.gh').first().click();await sleep(200);await scan('block menu');await esc();
  await page.keyboard.press(process.platform==='darwin'?'Meta+k':'Control+k');await sleep(300);await scan('search');await esc();
  // database
  await page.click('#stop .ib:last-child');await sleep(300);await page.locator('#view .gsw .chip').nth(1).click();await sleep(300);await scan('new db card');
  await page.locator('.modal.ndb .mi').first().click();await sleep(500);
  await clickAll('.pbody .dbtools button, .pbody .dbtabs button','db toolbar');
  const th=page.locator('.pbody th').first();await th.click().catch(()=>{});await sleep(200);await scan('column menu');await esc();
  // settings, every section
  await page.locator('#wsname').click();await sleep(150);await page.locator('.pop [role=menuitem]').nth(0).click();await sleep(300);
  const sn=await page.locator('.modal .setnav .si').count();for(let i=0;i<sn;i++){await page.locator('.modal .setnav .si').nth(i).click();await sleep(120);await scan('settings '+i)}
  const navTxt=await page.locator('.modal .setnav').innerText();await esc();
  ok(found.size===0,loc+' no removed control anywhere: '+[...found].join(' | '));
  ok(!/Admin|Access & billing|管理|访问与账单|Meeting notes|会议记录/.test(navTxt),loc+' settings has no empty sections: '+navTxt.replace(/\n/g,' '));
  ok(await page.evaluate(()=>[...document.querySelectorAll('.pop .msep')].length)===0,loc+' no menu left open');
  all.push(...errs);await ctx.close()}
await browser.close();
// ⌘K "In" and "Filter" are real filters now (QA 2026-11-30)
{const browser2=await chromium.launch({channel:'chrome',headless:true});const {ctx,page,errs}=await open({browser:browser2});
  const mk=async(t,parent)=>page.evaluate(([t,parent])=>{const n=createPage({title:t,parent:parent||null});return n.id},[t,parent]);
  const A=await mk('Alpha zone');const A1=await mk('Kiwi inside',A);const B=await mk('Kiwi outside');await page.evaluate(()=>go('home'));
  await page.keyboard.press(process.platform==='darwin'?'Meta+k':'Control+k');await sleep(250);await page.keyboard.type('Kiwi');await sleep(250);
  const res=()=>page.evaluate(()=>[...document.querySelectorAll('.qs .res .mi')].map(e=>e.innerText.split('\n')[0]).filter(t=>/Kiwi/.test(t)&&!/^(Ask AI|New page)/.test(t)));
  ok((await res()).length===2,'both Kiwi pages found: '+(await res()));
  await page.locator('.qsf .chip').nth(1).click();await sleep(200);await page.keyboard.type('Alpha');await sleep(150);await page.keyboard.press('Enter');await sleep(250);
  ok(JSON.stringify(await res())==='["Kiwi inside"]','In › Alpha zone keeps only pages inside it: '+(await res()));
  ok(/Alpha zone/.test(await page.locator('.qsf .chip').nth(1).innerText()),'In chip shows the page');
  await page.locator('.qsf .chip').nth(1).click();await sleep(200);await page.locator('.pop [role=menuitem]').first().click();await sleep(200);
  ok((await res()).length===2,'In › Anywhere clears');
  await page.locator('.qsf .chip').nth(2).click();await sleep(200);await page.locator('.pop [role=menuitem]',{hasText:'Databases'}).click();await sleep(200);
  ok((await res()).length===0,'Filter › Databases hides pages');
  await page.locator('.qsf .chip').nth(2).click();await sleep(200);await page.locator('.pop [role=menuitem]',{hasText:'Clear filters'}).click();await sleep(200);
  await page.locator('.qsf .chip').nth(2).click();await sleep(200);await page.locator('.pop [role=menuitem]',{hasText:'Today'}).click();await sleep(200);
  ok((await res()).length===2,'Filter › Last edited Today keeps today\'s pages');
  await page.locator('.qsf .chip').nth(2).click();await sleep(200);await page.keyboard.press('Escape');await sleep(100);ok(await page.locator('.qs').count()===1&&await page.locator('.pop').count()===0,'Esc closes the filter menu, not the search');
  await page.keyboard.press('Escape');await sleep(100);ok(await page.locator('.qs').count()===0,'second Esc closes search');
  all.push(...errs);await ctx.close();await browser2.close();done(all)}
