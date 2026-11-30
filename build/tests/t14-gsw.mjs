// QA 2026-11-30: empty-page "Get started with" row matches Notion: Start transcribing · Ask AI · Database · Templates (Form removed: networked) · "…" (Meeting notes, Import inside)
import {open,ok,done,sleep,chromium} from './lib.mjs';
const mod=process.env.MODK||(process.platform==='darwin'?'Meta':'Control');const WIN=mod==='Control';
const browser=await chromium.launch({channel:'chrome',headless:true});const all=[];
for(const [loc,dark] of [['en-US',false],['zh-CN',true]]){const zh=loc==='zh-CN';const T=(e,z)=>zh?z:e;
  const {ctx,page,errs}=await open({browser,locale:loc,dark,...(WIN?{init:()=>{Object.defineProperty(navigator,'platform',{get:()=>'Win32'})}}:{})});
  await page.evaluate(()=>{window.__sample=async()=>({text:'ok'})});
  await page.click('#stop .ib:last-child');await sleep(300);
  const chips=await page.locator('.gsw .chip').evaluateAll(a=>a.map(e=>(e.getAttribute('aria-label')||e.innerText).trim()));
  ok(JSON.stringify(chips)===JSON.stringify([T('Start transcribing','开始转录'),T('Ask AI','万事问 AI'),T('Database','数据库'),T('Templates','模板'),T('More','更多')]),loc+' chip row = Notion: '+chips.join(' · '));
  ok(await page.locator('.gsw .chip.off').count()===1,loc+' only Start transcribing disabled (no microphone)');
  // mouse: … → Meeting notes
  await page.locator('.gsw .chip.more').click();await sleep(200);
  const items=await page.locator('.pop [role=menuitem] .ml').evaluateAll(a=>a.map(e=>e.firstChild.textContent.trim()));
  ok(JSON.stringify(items)===JSON.stringify([T('Meeting notes','会议记录'),T('Import','导入')]),loc+' … menu: '+items.join(','));
  await page.keyboard.press('Escape');await sleep(150);ok(await page.locator('.pop').count()===0,loc+' Esc closes … menu');
  // keyboard: focus … chip, Enter, ArrowDown, Enter → Import dialog
  await page.locator('.gsw .chip.more').focus();await page.keyboard.press('Enter');await sleep(200);ok(await page.locator('.pop').count()===1,loc+' Enter opens … menu');
  await page.keyboard.press('ArrowDown');await page.keyboard.press('ArrowDown');await page.keyboard.press('Enter');await sleep(300);ok(await page.locator('.modal .drop').count()===1,loc+' keyboard picks Import');await page.keyboard.press('Escape');await sleep(150);
  await page.locator('.gsw .chip.more').click();await sleep(150);await page.locator('.pop [role=menuitem]').first().click();await sleep(300);
  ok(await page.evaluate(()=>P.get(cur).blocks.length>3&&/📝/.test(P.get(cur).icon||'')),loc+' Meeting notes fills the page');
  ok(await page.locator('.gsw').count()===0,loc+' row goes away once the page has content');
  await page.keyboard.press(mod+'+z');await sleep(200);ok(await page.evaluate(()=>P.get(cur).blocks.length<=1),loc+' one undo step');
  // sidebar New page › AI Notetaker still fills meeting notes
  await page.locator('#snav .si').first().click();await sleep(150);await page.locator('.pop [role=menuitem]').nth(2).click();await sleep(400);
  ok(await page.evaluate(()=>P.get(cur).blocks.length>3),loc+' sidebar AI Notetaker still creates meeting notes');
  all.push(...errs);await ctx.close()}
await browser.close();done(all);
