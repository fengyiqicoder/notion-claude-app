// side-by-side material: our screens at the Mobbin capture's aspect (1512x1005 @2x)
import {chromium,DIR,sleep} from './lib.mjs';
const b=await chromium.launch({channel:'chrome',headless:true});
const O=DIR+'/compare/ours/';
for(const loc of ['en-US','zh-CN']){const zh=loc==='zh-CN';
  const ctx=await b.newContext({locale:loc,viewport:{width:1512,height:1005},deviceScaleFactor:2});const p=await ctx.newPage();
  await p.goto('file://'+DIR+'/test.html');await p.waitForFunction(()=>window.__ready&&window.__aiReady);await sleep(500);
  await p.screenshot({path:O+`launch-${loc}.png`});
  // main working page (our own sample text)
  await p.evaluate(zh=>{const refs={};applyOps([{op:'create_page',title:zh?'季度计划':'Quarterly plan',icon:'🧭',ref:'q',md:zh?'这个季度把重心放在三件事上：更快的发布节奏、更清楚的文档，以及每周一次和用户的对话。下面是每件事的负责人和时间点。\n\n## 1. 目标\n\n- 每两周发布一次\n- 文档覆盖所有新功能\n- 每周至少访谈两位用户\n\n## 2. 时间线\n\n- [ ] 第 1 周：定下发布清单\n- [ ] 第 3 周：文档初稿\n- [ ] 第 6 周：中期回顾\n\n':'This quarter we focus on three things: a faster release rhythm, clearer docs, and a weekly conversation with users. Below is who owns each item and when it lands.\n\n## 1. Goals\n\n- Ship every two weeks\n- Docs for every new feature\n- Talk to at least two users a week\n\n## 2. Timeline\n\n- [ ] Week 1: agree on the release checklist\n- [ ] Week 3: first draft of the docs\n- [ ] Week 6: mid-quarter review\n\n'}],refs,'x');tx('c',()=>{M(refs.q).cover={t:'grad',v:2}});go(refs.q)},zh);await sleep(400);
  const pid=await p.evaluate(()=>cur);
  await p.evaluate(()=>{const pg=P.get(cur);const b=mkBlock('text');tx('n',()=>{M(pg.id).blocks.splice(1,0,b)});renderView();focusBlock(b.id,0)});await sleep(200);
  await p.screenshot({path:O+`main-${loc}.png`});
  // AI flow: prompt → writing → review → accepted
  const ans=zh?'这份计划的目标是让团队在一个季度里形成稳定的发布节奏：每两周交付一次，同时让文档和用户反馈跟上，避免功能做完却没人知道怎么用。':'This plan sets one rhythm for the quarter: ship every two weeks, keep the docs in step with each release, and hear from users every week, so nothing we build goes unexplained or unused.';
  await p.evaluate(a=>{window.__sample=async(pr,o)=>{let t='';for(const w of a.split(/(?<=[ ，。])/)){if(o.signal&&o.signal.aborted)throw {code:'cancelled',text:t};t+=w;o.onText&&o.onText({text:t});await new Promise(r=>setTimeout(r,window.__slow||5))}return {text:t}}},ans);
  await p.evaluate(()=>{const pg=P.get(cur);openAIBar(pg.blocks[1].id)});await sleep(150);
  await p.keyboard.type(zh?'写一段简短的概述，放在页面开头':'Write a short overview for this page');await sleep(100);
  await p.screenshot({path:O+`ai1-prompt-${loc}.png`});
  await p.evaluate(()=>{window.__slow=180});await p.keyboard.press('Enter');await sleep(1500);
  await p.screenshot({path:O+`ai2-writing-${loc}.png`});
  await p.waitForFunction(()=>aibar&&aibar.phase==='review',null,{timeout:30000});await sleep(200);
  await p.screenshot({path:O+`ai3-review-${loc}.png`});
  await p.keyboard.press('Enter');await sleep(300);await p.evaluate(()=>{document.querySelectorAll('.toast').forEach(t=>t.remove());document.activeElement.blur()});
  await p.screenshot({path:O+`ai4-accepted-${loc}.png`});
  // new chat, search, home
  await p.evaluate(()=>{newChat();go('chat')});await sleep(300);await p.screenshot({path:O+`chat-${loc}.png`});
  await p.evaluate(()=>go('home'));await sleep(300);await p.screenshot({path:O+`home-${loc}.png`});
  await p.evaluate(id=>go(id),pid);await p.keyboard.press('Meta+k');await sleep(300);await p.screenshot({path:O+`search-${loc}.png`});await p.keyboard.press('Escape');
  await p.evaluate(()=>{const n=createPage({});go(n.id,{focusTitle:true})});await sleep(300);await p.screenshot({path:O+`empty-${loc}.png`});
  await ctx.close()}
await b.close();
