// TEST_STANDARD 2.1 smoke + dead-button check, on several views, en/zh, browser/installed, 4 widths, light/dark
import {chromium,DIR,sleep} from './lib.mjs';
const SKIP=/export|download|save|delete|remove|clear|reset|discard|trash|backup|restore|导出|下载|保存|删除|移除|清空|清除|废纸篓|备份|恢复|import|导入/i;
const b=await chromium.launch({channel:'chrome',headless:true});
const audit=(p,installed)=>p.evaluate(installed=>{const opts=(window.__opts||[]).slice(-1)[0]||{};const strip=installed?(opts.titleBarStyle?(opts.dragHeight??28):0):0;
  const reg=el=>{const cs=getComputedStyle(el);return cs.getPropertyValue('app-region')||cs.webkitAppRegion||''};
  const sel='button,a[href],input:not([type=hidden]),select,textarea,[role=button],[contenteditable=""],[contenteditable=true]';const covered=[],dragged=[];let n=0;
  for(const el of document.querySelectorAll(sel)){const r=el.getBoundingClientRect();if(r.width<4||r.height<4)continue;const cs=getComputedStyle(el);if(cs.visibility==='hidden'||cs.display==='none'||+cs.opacity===0)continue;if(el.type==='file'||el.closest('[aria-hidden=true]'))continue;
    if(el.checkVisibility&&!el.checkVisibility({opacityProperty:true,visibilityProperty:true}))continue;
    const name=(el.getAttribute('aria-label')||el.title||el.innerText||el.placeholder||el.tagName).trim().replace(/\s+/g,' ').slice(0,28);
    if(r.top<innerHeight&&r.bottom>0&&(r.right>innerWidth+1||r.left<-1)){if(!el.closest('#scroll,.tablist,#tree'))covered.push('off-screen '+name);continue}
    if(r.bottom<=0||r.top>=innerHeight||r.right<=0||r.left>=innerWidth)continue;
    const cx=Math.min(Math.max(r.left+r.width/2,1),innerWidth-1),cy=Math.min(Math.max(r.top+r.height/2,1),innerHeight-1);const top=document.elementFromPoint(cx,cy);const label=el.closest('label');
    if(!top||!(el===top||el.contains(top)||top.contains(el)||(label&&label.contains(top)))){covered.push(name+' <- '+(top?(top.id?'#'+top.id:(String(top.className).slice(0,30)||top.tagName+'<'+String(top.parentElement&&top.parentElement.className).slice(0,40))):'none'));continue}
    let eff='none';for(let x=el;x&&x.nodeType===1;x=x.parentElement){const v=reg(x);if(v==='no-drag'){eff='no-drag';break}if(v==='drag'){eff='drag';break}}
    if(installed&&eff==='drag')dragged.push('CSS drag: '+name);if(installed&&strip&&r.top<strip&&(strip-r.top)>r.height*.25)dragged.push('dragHeight: '+name);n++}
  return {n,covered,dragged,hscroll:document.documentElement.scrollWidth>innerWidth+1}},installed);
let fails=0;const log=[];
for(const loc of ['en-US','zh-CN'])for(const installed of [false,true])for(const w of [1280,900,600,400]){if(installed&&w<900)continue;
  const dark=w===900;const ctx=await b.newContext({locale:loc,viewport:{width:w,height:800},colorScheme:dark?'dark':'light'});const p=await ctx.newPage();const errs=[];
  p.on('pageerror',e=>errs.push('pageerror '+String(e).slice(0,160)));p.on('console',m=>{if(m.type()==='error'&&!/favicon|net::ERR/.test(m.text()))errs.push('console '+m.text().slice(0,160))});
  p.on('filechooser',fc=>fc.setFiles([]).catch(()=>{}));p.on('dialog',d=>{errs.push('native dialog '+d.message());d.dismiss()});
  await p.addInitScript(inst=>{window.__ev=0;const bump=()=>{window.__ev++};new MutationObserver(bump).observe(document,{subtree:true,childList:true,attributes:true,characterData:true});
    if(inst){window.__instFlag=true}},installed);
  if(installed)await p.addInitScript(()=>{const t=setInterval(()=>{if(window.__stubCfg){window.__stubCfg.desktop=true;clearInterval(t)}},0)});
  await p.goto('file://'+DIR+'/test.html');await p.waitForFunction(()=>window.__ready===true);await sleep(500);
  if(installed)await p.evaluate(()=>{window.__opts=[window.__winOpts||{}]});
  await p.evaluate(()=>{const b=[...document.querySelectorAll('.modal button')].find(x=>/sample|示例/i.test(x.textContent));b&&b.click()});await sleep(400);await p.keyboard.press('Escape');
  const views=await p.evaluate(()=>{const pg=[...P.values()].find(x=>x.kind==='page'&&x.blocks.length>3);const db=[...P.values()].find(x=>x.kind==='db');return ['home',pg&&pg.id,db&&db.id,'library','chat'].filter(Boolean)});
  for(const v of views){await p.evaluate(v=>go(v),v);await sleep(250);
    // a toast left over from clicks on the previous view is transient (auto-dismisses); clear it so it is not counted as covering this view
    await p.evaluate(()=>document.querySelectorAll('.toast').forEach(t=>t.remove()));
    const a=await audit(p,installed);const key=`${loc} ${installed?'inst':'brow'} ${w}${dark?' dark':''} ${v.length>12?(v===views[1]?'page':'db'):v}`;
    const dead=[],clickErr=[];let clicked=0;
    if(!installed&&(w===1280||w===400)){const N=(await p.$$('button,[role=button]')).length;const seen=new Set();
      for(let i=0;i<Math.min(N,160);i++){try{const h=(await p.$$('button,[role=button]'))[i];if(!h)break;if(!(await h.isVisible())||(await h.isDisabled()))continue;const name=((await h.getAttribute('aria-label'))||(await h.getAttribute('title'))||(await h.innerText())||'').trim().replace(/\s+/g,' ').slice(0,30);if(SKIP.test(name)||seen.has(name))continue;seen.add(name);
        await h.scrollIntoViewIfNeeded().catch(()=>{});const box=await h.boundingBox();if(!box||box.width<4)continue;const e0=await p.evaluate(()=>window.__ev);const n0=errs.length;
        await p.mouse.click(box.x+box.width/2,box.y+box.height/2);await sleep(150);const e1=await p.evaluate(()=>window.__ev);clicked++;
        if(e1===e0)dead.push(name);if(errs.length>n0)clickErr.push(name+': '+errs.slice(n0).join('|'));
        for(let i=0;i<3;i++){await p.keyboard.press('Escape')}await sleep(60);
        if(await p.evaluate(()=>MODALS.length||POPS.length))clickErr.push(name+': Esc did not close');
        if(await p.evaluate(v=>curKey()!==v,v)){await p.evaluate(v=>go(v),v);await sleep(100)}}catch(e){}}}
    const bad=a.covered.length+a.dragged.length+(a.hscroll?1:0)+clickErr.length+dead.length;
    if(bad||errs.length){fails++;log.push('FAIL '+key+' '+JSON.stringify({covered:a.covered.slice(0,6),dragged:a.dragged.slice(0,6),hscroll:a.hscroll,dead,clickErr:clickErr.slice(0,4),errs:[...new Set(errs)].slice(0,4)}))}
    else log.push('PASS '+key+' controls='+a.n+' clicked='+clicked)}
  if(w===1280||w===400)await p.screenshot({path:DIR+`/shots/smoke-${loc}-${installed?'inst':'brow'}-${w}.png`});
  if(installed)log.push('  window options: '+JSON.stringify(await p.evaluate(()=>window.__winOpts)));
  await ctx.close()}
console.log(log.join('\n'));console.log('fails',fails);await b.close();
