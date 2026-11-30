/* ---------- toasts, popovers, modals ---------- */
function toast(msg,actLabel,act,ms){const t=h("div.toast",{role:"status"},h("span",{"data-no-i18n":""},msg));
  if(actLabel)t.append(h("button",{onclick:()=>{t.remove();act()}},actLabel));
  $("#toasts").append(t);while($("#toasts").children.length>3)$("#toasts").firstChild.remove();setTimeout(()=>t.remove(),ms||(actLabel?7000:3200));return t}
const POPS=[];
function closePops(from=0){while(POPS.length>from){const p=POPS.pop();p.el.remove();p.onclose&&p.onclose()}}
function placePop(el,at,side){const r=at.getBoundingClientRect?at.getBoundingClientRect():{left:at.x,right:at.x,top:at.y,bottom:at.y,width:0,height:0};
  document.body.append(el);const w=el.offsetWidth,hh=el.offsetHeight,W=innerWidth,H=innerHeight;let x,y;
  if(side==="right"){x=r.right+2;y=r.top-5;if(x+w>W-8)x=Math.max(8,r.left-w-2)}else{x=r.left;y=r.bottom+4;if(side==="end")x=r.right-w}
  if(x+w>W-8)x=W-8-w;if(x<8)x=8;if(y+hh>H-8){const up=r.top-hh-4;y=up>=8&&side!=="right"?up:Math.max(8,H-8-hh)}
  if(y+hh>H-8){if(r.top-4-8>=H-8-y&&side!=="right"){const h2=Math.min(hh,r.top-12);y=Math.max(8,r.top-4-h2);el.style.maxHeight=h2+"px"}else el.style.maxHeight=Math.max(120,H-8-y)+"px"}
  el.style.left=x+"px";el.style.top=y+"px"}
function popover(at,el,opts={}){if(!opts.keep)closePops(opts.level||0);el.classList.add("pop");placePop(el,at,opts.side);const rec={el,onclose:opts.onclose};POPS.push(rec);return rec}
/* items: {label,icon,em,kbd,on,sub,danger,toggle,sep,head,user,hint,checked,custom,keep} */
function menu(at,items,opts={}){const el=h("div",{role:"menu"});const level=opts.level||0;let idx=-1;const rows=[];
  const filterable=opts.search;let inp=null;
  const build=(q)=>{el.querySelectorAll(".mi,.msep,.mh,.mc").forEach(x=>x.remove());rows.length=0;idx=-1;
    const its=(typeof items==="function"?items():items).filter(Boolean);
    for(const it of its){if(it.sep){if(!q)el.append(h("div.msep"));continue}if(it.head){if(!q)el.append(h("div.mh",it.head));continue}if(it.custom){const c=it.custom;c.classList.add("mc");el.append(c);continue}
      const text=it.user?it.label:L(it.label);if(q&&!text.toLowerCase().includes(q)&&!(it.kw||"").includes(q))continue;
      const b=h("button.mi"+(it.danger?".danger":"")+(it.disabled?".off":""),{role:"menuitem",type:"button","aria-disabled":it.disabled?"true":null,title:it.disabled&&it.why?L(it.why):null},it.icon?ic(it.icon):null,it.em?h("span.em",{"data-no-i18n":""},it.em):null,it.swatch||null,
        h("span.ml",it.user?{"data-no-i18n":""}:null,text,it.hint&&!opts.nohint?h("small",L(it.hint)):null),
        it.toggle!=null?h("span.sw"+(it.toggle?".on":"")):null,it.checked?h("span.mk2",ic("check")):null,it.kbd?h("span.mk2",it.kbd):null,it.sub?h("span.mk2",ic("chev")):null);
      const act=()=>{if(it.disabled){return}if(it.sub){closePops(level+1);menu(b,typeof it.sub==="function"?it.sub():it.sub,{level:level+1,side:"right",keep:true,parent:close})}
        else{if(it.toggle!=null||it.keep){it.on&&it.on();if(it.toggle!=null){it.toggle=!it.toggle;b.querySelector(".sw").classList.toggle("on",it.toggle)}}else{closePops(0);it.on&&it.on()}}};
      b.addEventListener("click",act);b.addEventListener("mouseenter",()=>{setIdx(rows.indexOf(rec));if(it.sub)act();else closePops(level+1)});
      if(opts.nohint&&(it.hint||it.why))b.dataset.hint=L(it.hint||it.why);const rec={b,act,it};rows.push(rec);el.append(b)}
    const ft=el.querySelector(":scope>.mfoot2");if(ft)el.append(ft);
    if(q!=null&&rows.length)setIdx(0);
    if(q&&!rows.length&&opts.empty){const e=opts.empty(inp.value);if(e){const b=h("button.mi",{type:"button",onclick:()=>{closePops(0);e.on()}},e.icon?ic(e.icon):null,h("span.ml",{"data-no-i18n":""},e.label));rows.push({b,act:()=>{closePops(0);e.on()},it:e});el.append(b);setIdx(0)}}};
  const setIdx=i=>{rows.forEach((r,k)=>r.b.classList.toggle("on",k===i));idx=i;if(i>=0&&rows[i])rows[i].b.scrollIntoView({block:"nearest"})};
  const close=()=>closePops(level);
  if(filterable){inp=h("input.pin",{type:"text",placeholder:L(typeof filterable==="string"?filterable:"Search actions…"),oninput:()=>build(inp.value.trim().toLowerCase())});el.append(inp)}
  build(filterable?"":null);
  el.addEventListener("keydown",e=>{if(e.key==="ArrowDown"){e.preventDefault();setIdx((idx+1)%Math.max(1,rows.length))}else if(e.key==="ArrowUp"){e.preventDefault();setIdx((idx-1+rows.length)%Math.max(1,rows.length))}
    else if(e.key==="Enter"){e.preventDefault();e.stopPropagation();rows[idx]&&rows[idx].act()}else if(e.key==="ArrowRight"&&rows[idx]&&rows[idx].it.sub&&!inp){e.preventDefault();rows[idx].act();const top=POPS[POPS.length-1];top&&top.el.focus()}
    else if(e.key==="ArrowLeft"&&level>0&&!inp){e.preventDefault();closePops(level);const top=POPS[POPS.length-1];top&&top.el.focus()}
    else if(e.key==="Escape"){e.preventDefault();e.stopPropagation();closePops(level);if(level>0){const top=POPS[POPS.length-1];top&&top.el.focus()}else opts.onesc&&opts.onesc()}e.stopPropagation()});
  el.tabIndex=-1;const rec=popover(at,el,{level,side:opts.side,keep:opts.keep,onclose:opts.onclose});
  if(!opts.nofocus){(inp||el).focus({preventScroll:true})}
  rec.rows=rows;rec.setIdx=setIdx;rec.rebuild=build;rec.key=e=>{if(e.key==="ArrowDown"){setIdx((idx+1)%Math.max(1,rows.length));return true}if(e.key==="ArrowUp"){setIdx((idx-1+rows.length)%Math.max(1,rows.length));return true}if(e.key==="Enter"){if(rows[idx]){rows[idx].act();return true}return false}return false};
  return rec}
addEventListener("mousedown",e=>{if(!POPS.length)return;let keep=0;for(let i=0;i<POPS.length;i++)if(POPS[i].el.contains(e.target))keep=i+1;if(keep<POPS.length&&!e.target.closest("[data-pop-anchor]"))closePops(keep)},true);
addEventListener("resize",()=>closePops(0));
const MODALS=[];
function modal(o){const prev=document.activeElement;const box=h("div.modal"+(o.cls?"."+o.cls:""),{role:"dialog","aria-modal":"true"});
  if(o.title)box.append(h("h2",L(o.title)));const body=h("div.mbody");if(o.body)body.append(o.body);box.append(o.raw||body);
  const rec={el:null,close(v){const i=MODALS.indexOf(rec);if(i<0)return;MODALS.splice(i,1);ov.remove();o.onclose&&o.onclose(v);try{prev&&prev.isConnected&&prev.focus({preventScroll:true})}catch{}}};
  if(o.foot){const f=h("div.mfoot");for(const b of o.foot)f.append(h("button.btn"+(b.pri?".pri":"")+(b.red?".red":""),{type:"button",onclick:()=>b.on?b.on(rec):rec.close()},L(b.label)));box.append(f)}
  const ov=h("div.ovl",{onmousedown:e=>{if(e.target===ov&&!o.sticky)rec.close()}},box);rec.el=ov;rec.box=box;rec.body=body;rec.o=o;
  ov.addEventListener("keydown",e=>{if(e.key==="Escape"){e.preventDefault();e.stopPropagation();if(POPS.length)closePops(0);else rec.close()}
    else if(e.key==="Enter"&&o.enter&&!e.shiftKey&&e.target.tagName!=="TEXTAREA"&&e.target.tagName!=="BUTTON"){e.preventDefault();o.enter(rec)}
    else if(e.key==="Tab"){const f=$$("button:not([disabled]),input:not([type=hidden]),textarea,select,[tabindex='0']",box).filter(x=>x.offsetParent);if(!f.length)return;const i=f.indexOf(document.activeElement);
      if(e.shiftKey&&i<=0){e.preventDefault();f[f.length-1].focus()}else if(!e.shiftKey&&i===f.length-1){e.preventDefault();f[0].focus()}}
    if(!(mod(e)&&"zZyY".includes(e.key)))e.stopPropagation()});
  closePops(0);document.body.append(ov);MODALS.push(rec);
  const f=o.focus||box.querySelector("input,textarea,button.pri,button");f&&f.focus({preventScroll:true});return rec}
function confirmDlg(title,text,okLabel,red){return new Promise(res=>{let done=false;const fin=v=>{if(done)return;done=true;res(v)};
  modal({title,body:h("p",{style:{margin:"4px 0",color:"var(--mut)"}},text),onclose:()=>fin(false),enter:m=>{fin(true);m.close()},
    foot:[{label:"Cancel"},{label:okLabel||"OK",pri:!red,red,on:m=>{fin(true);m.close()}}]})})}
function promptDlg(title,label,value,okLabel){return new Promise(res=>{let done=false;const fin=v=>{if(done)return;done=true;res(v)};
  const inp=h("input",{type:"text",value:value||"",maxlength:500});
  modal({title,body:h("label.field",h("span",L(label)),inp),focus:inp,onclose:()=>fin(null),enter:m=>{fin(inp.value);m.close()},
    foot:[{label:"Cancel"},{label:okLabel||"OK",pri:true,on:m=>{fin(inp.value);m.close()}}]});inp.select()})}
/* ---------- files in / out ---------- */
let downloads=null,sample=null,desktop=null,toolsOK=false;
async function saveFile(filename,data,mime){filename=String(filename).replace(/[\\/:*?"<>|\u0000-\u001f]/g," ").replace(/\s+/g," ").trim().slice(0,120)||"export";
  const blob=data instanceof Blob?data:new Blob([data],{type:mime||"text/plain;charset=utf-8"});
  if(window.__testSave){window.__testSave(filename,blob);toast(Lf("Saved {name}",{name:filename}));return true}
  if(downloads){try{await downloads.save({filename,data:blob});toast(Lf("Saved {name}",{name:filename}));return true}
    catch(e){toast(e&&e.code==="declined"?L("Save cancelled."):L("Couldn't save the file. Try again."));return false}}
  try{const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);return true}catch{toast(L("Couldn't save the file. Try again."));return false}}
function pickFile(accept,multiple){return new Promise(res=>{const f=$("#fpick");f.value="";f.accept=accept||"";f.multiple=!!multiple;f.onchange=()=>res(multiple?[...f.files]:f.files[0]||null);f.click()})}
function copyText(t){const done=()=>toast(L("Copied to clipboard"));
  const fb=()=>{const ta=h("textarea",{style:{position:"fixed",left:"-999px"}});ta.value=t;document.body.append(ta);ta.select();try{document.execCommand("copy");done()}catch{toast(L("Couldn't copy."))}ta.remove()};
  try{navigator.clipboard.writeText(t).then(done,fb)}catch{fb()}}
/* ---------- navigation ---------- */
const NAV=[];let navI=-1;
let HM="home";const MODES=new Set(["home","library","chat"]);
const curKey=()=>cur==="home"?HM:cur;
function go(id,o={}){commit();closePops(0);let key=id;if(MODES.has(id)){HM=id;id="home"}else if(!P.has(id)){id="home";HM="home";key="home"}
  if(!o.nav&&NAV[navI]!==key){NAV.splice(navI+1);NAV.push(key);navI=NAV.length-1;if(NAV.length>100){NAV.shift();navI--}}
  cur=id;S.last=key;S.tabs[S.tab]=key;document.body.classList.toggle("chatmode",cur==="home"&&HM==="chat");if(id!=="home"){S.recent=[id,...S.recent.filter(x=>x!==id)].slice(0,30);const sn=S.seen&&typeof S.seen==="object"&&!Array.isArray(S.seen)?S.seen:{};sn[id]=Date.now();for(const k of Object.keys(sn))if(!S.recent.includes(k))delete sn[k];S.seen=sn;for(const a of pathOf(id).slice(0,-1))if(a.kind!=="db")S.exp[a.id]=1}saveS();selBlocks.clear();
  if(innerWidth<=760&&S.side){S.side=false;document.body.classList.add("nos")}
  refresh(true);$("#scroll").scrollTop=0;
  if(o.focusTitle){const t=$(".ptitle");t&&t.focus()}}
function navBack(d){const i=navI+d;if(i<0||i>=NAV.length)return;navI=i;go(NAV[i],{nav:true})}
function refresh(full){renderSide();renderTabs();renderTop();if(full)renderView()}
/* ---------- tab bar (desktop app style) ---------- */
function keyTitle(k){if(k==="home")return [ic("home"),L("Home")];if(k==="library")return [ic("book"),L("Library")];if(k==="chat")return [ic("chat"),L("New chat")];const p=P.get(k);return p?[pageIcon(p),U(titleOf(p))]:[ic("page"),L("Untitled")]}
function openTab(key){if(S.tabs.length>=12){toast(L("You can have up to 12 tabs."));return}S.tabs.splice(S.tab+1,0,key||"home");S.tab++;saveS();go(key||"home")}
function closeTab(i){commit();const k=S.tabs[i];if(k){S.closed=[k,...(Array.isArray(S.closed)?S.closed:[])].slice(0,20)}S.tabs.splice(i,1);if(!S.tabs.length)S.tabs=["home"];if(S.tab>=i&&S.tab>0)S.tab--;S.tab=Math.min(S.tab,S.tabs.length-1);saveS();go(S.tabs[S.tab])}
function reopenTab(){const c=Array.isArray(S.closed)?S.closed:[];while(c.length){const k=c.shift();if(k==="home"||MODES.has(k)||P.has(k)&&!inTrash(P.get(k))){saveS();openTab(k);return}}saveS();toast(L("No recently closed tabs"))}
function cycleTab(d){if(S.tabs.length<2)return;S.tab=(S.tab+d+S.tabs.length)%S.tabs.length;saveS();go(S.tabs[S.tab])}
function copyLink(p){if(!p)return;copyText("["+titleOf(p).replace(/([\[\]\\])/g,"\\$1")+"](page:"+p.id+")");toast(L("Link copied. Paste it into a page here to link to this one."))}
function copyName(p){if(!p)return;copyText(titleOf(p));toast(L("Page name copied"))}
function renderTabs(){const bar=$("#tabs");if(!bar)return;
  const list=h("div.tablist",{role:"tablist"},S.tabs.map((k,i)=>h("div.tab"+(i===S.tab?".on":""),{role:"tab","data-no-i18n":"","aria-selected":String(i===S.tab),title:k&&P.has(k)?titleOf(P.get(k)):"",
      onclick:()=>{if(i===S.tab)return;S.tab=i;saveS();go(S.tabs[i])},onauxclick:e=>{if(e.button===1){e.preventDefault();closeTab(i)}}},
    h("span.tl",...keyTitle(k)),S.tabs.length>1||k!=="home"?h("button.tx",{title:L("Close tab"),"aria-label":L("Close tab"),onclick:e=>{e.stopPropagation();closeTab(i)}},ic("x")):null)));
  bar.replaceChildren(...[
    S.side?null:h("button.ib",{title:L("Open sidebar")+" ("+MODK+"\\)","aria-label":L("Open sidebar"),onclick:toggleSide},ic("side")),
    h("button.ib",{title:L("Back"),"aria-label":L("Back"),disabled:navI<=0,onclick:()=>navBack(-1)},ic("left")),
    h("button.ib",{title:L("Forward"),"aria-label":L("Forward"),disabled:navI>=NAV.length-1,onclick:()=>navBack(1)},ic("chev")),
    list,h("button.ib",{title:L("New tab"),"aria-label":L("New tab"),onclick:()=>openTab("home")},ic("plus")),h("div.tabfill")].filter(Boolean))}
function pageIcon(p,size){if(p.icon)return h("span",{"data-no-i18n":"",style:size?{fontSize:size+"px"}:null},p.icon);return ic(p.kind==="db"?"table":(p.blocks&&p.blocks.length?"pagef":"page"))}
/* ---------- sidebar ---------- */
function renderSide(){const side=$("#side");document.body.classList.toggle("nos",!S.side);const st=$("#tree")?$("#tree").scrollTop:0;
  const wsn=S.ws||L("My Workspace");
  const tree=h("div#tree");
  const row=(p,depth,sec)=>{const kids=kidsOf(p.id);const open=!!S.exp[sec+p.id];
    const r=h("div.tr"+(cur===p.id?".on":""),{style:{paddingLeft:(4+depth*14)+"px"},draggable:"true",role:"treeitem","data-id":p.id,
      onclick:e=>{if(e.metaKey||e.ctrlKey){openTab(p.id);return}go(p.id)},
      onauxclick:e=>{if(e.button===1){e.preventDefault();openTab(p.id)}},
      ondragstart:e=>{e.dataTransfer.setData("text/x-page",p.id);e.dataTransfer.effectAllowed="move"},
      ondragover:e=>{if(![...e.dataTransfer.types].includes("text/x-page"))return;e.preventDefault();const b=r.getBoundingClientRect();const low=e.clientY>b.top+b.height*.7;r.classList.toggle("dropb",low);r.classList.toggle("dropin",!low)},
      ondragleave:()=>r.classList.remove("dropb","dropin"),
      ondrop:e=>{e.preventDefault();const low=r.classList.contains("dropb");r.classList.remove("dropb","dropin");const id=e.dataTransfer.getData("text/x-page");if(!okId(id)||id===p.id||!P.has(id))return;
        if(low){const par=p.parent||null;if(P.get(id).parent!==par){if(!movePage(id,par)){toast(L("Can't move a page into itself."));return}}tx("Move page",()=>{const sib=kidsOf(par,true).filter(x=>x.id!==id);const at=sib.findIndex(x=>x.id===p.id);sib.splice(at+1,0,P.get(id));sib.forEach((x,i)=>{if(x.order!==i+1)M(x.id).order=i+1})})}
        else{if(!movePage(id,p.id)){toast(L("Can't move a page into itself."));return}S.exp[sec+p.id]=1;saveS()}refresh(true)}},
      h("button.tw"+(open?".open":""),{title:L(open?"Close":"Open"),"aria-label":L(open?"Close":"Open"),onclick:e=>{e.stopPropagation();if(open)delete S.exp[sec+p.id];else S.exp[sec+p.id]=1;saveS();renderSide()}},ic("chev")),
      h("span.ti",pageIcon(p)),U(titleOf(p),"tt"),
      h("span.ta",h("button.ib",{title:L("Delete, duplicate, and more…"),"aria-label":L("Delete, duplicate, and more…"),onclick:e=>{e.stopPropagation();pageRowMenu(e.currentTarget,p)}},ic("dots")),
        p.kind==="db"?null:h("button.ib",{title:L("Add a page inside"),"aria-label":L("Add a page inside"),onclick:e=>{e.stopPropagation();const n=createPage({parent:p.id});S.exp[sec+p.id]=1;go(n.id,{focusTitle:true})}},ic("plus"))));
    r.addEventListener("contextmenu",e=>{e.preventDefault();pageRowMenu({x:e.clientX,y:e.clientY},p)});
    tree.append(r);
    if(open){if(!kids.length)tree.append(h("div.tnone",{style:{paddingLeft:(30+(depth+1)*14)+"px"}},L("No pages inside")));
      else{kids.slice(0,100).forEach(k=>row(k,depth+1,sec));if(kids.length>100)tree.append(h("div.tnone",{style:{paddingLeft:(30+(depth+1)*14)+"px"}},Lf("{n} more…",{n:kids.length-100})))}}};
  const newPage=()=>{const n=createPage({});go(n.id,{focusTitle:true})};
  const newChatGo=()=>{newChat();go("chat");const t=$("#aiin textarea");t&&t.focus()};
  const newMenu=e=>menu(e.currentTarget,[{label:"Page",icon:"page",kbd:MODK+(MAC?"N":"Alt+N"),on:newPage},{label:"Chat",icon:"chat",kbd:MODK+"J",on:newChatGo},
    {label:"AI Notetaker",icon:"text",hint:"Starts a meeting notes page (no recording here).",on:()=>{const n=createPage({});go(n.id);fillMeetingNotes(n.id)}},
    {label:"Database",icon:"table",on:()=>newDbCard(null,()=>{const d=newDatabase(null);go(d.id,{focusTitle:true})})}]);
  const tab=S.stab==="chat"||S.stab==="meet"?S.stab:"home";const nav=h("div#snav");const hide=S.hideSec||{};
  if(tab==="home"){
    nav.append(h("button.si",{onclick:newMenu},ic("edit"),L("New page")),h("button.si"+(cur==="home"&&HM==="chat"?".on":""),{onclick:newChatGo},ic("chat"),L("New chat"),h("kbd",MODK+"J")),h("button.si"+(cur==="home"&&HM==="library"?".on":""),{onclick:()=>go("library")},ic("book"),L("Library")));
    /* Upcoming events: Notion reads a connected calendar; here it lists dates from your own databases */
    const up=upcoming(14,3);if(!hide.up)tree.append(h("div.sh",L("Upcoming events")));
    if(hide.up){}else if(up.length)up.forEach(u=>tree.append(h("div.tr"+(cur===u.r.id?".on":""),{role:"treeitem","data-id":u.r.id,style:{paddingLeft:"4px"},onclick:()=>go(u.r.id)},h("span.tw0"),h("span.ti",ic("calendar")),U(titleOf(u.r),"tt"),h("span.tdate",u.day===today()?L("Today"):fmtDate(u.day)))));
    else tree.append(h("div.tnone.tup",ic("calendar"),h("span",L("Dates from your databases show up here"))));
    if(!hide.shared)tree.append(h("div.sh",L("Shared")),h("div.tnone.tup",{title:L(WHY_PEOPLE)},ic("plus"),h("span",L("Start collaborating"))));
    const favs=[...P.values()].filter(p=>p.fav&&!inTrash(p)).sort((a,b)=>a.title.localeCompare(b.title));
    if(favs.length){tree.append(h("div.sh",L("Favorites")));favs.forEach(p=>row(p,0,"f:"))}
    tree.append(h("div.sh",L("Private"),h("button.ib",{title:L("Add a page"),"aria-label":L("Add a page"),onclick:newPage},ic("plus"))));
    kidsOf(null).forEach(p=>row(p,0,""));
    tree.append(h("button.si",{onclick:newPage},ic("plus"),L("Add new")));
    tree.addEventListener("dragover",e=>{if(e.target===tree&&[...e.dataTransfer.types].includes("text/x-page"))e.preventDefault()});
    tree.addEventListener("drop",e=>{if(e.target!==tree)return;const id=e.dataTransfer.getData("text/x-page");if(okId(id)&&P.has(id)&&P.get(id).parent){movePage(id,null);refresh(true)}})}
  else if(tab==="meet"){nav.append(h("button.si",{onclick:()=>{const n=createPage({});go(n.id);fillMeetingNotes(n.id)}},ic("edit"),L("New meeting notes")));
    const ms=[...P.values()].filter(p=>!inTrash(p)&&p.kind==="page"&&(p.icon==="📝"||/^(Meeting notes|会议记录)/.test(p.title))).sort((a,b)=>b.updated-a.updated);tree.append(h("div.sh",L("Meeting notes")));
    if(!ms.length)tree.append(h("div.tnone.tup",h("span",L("Meeting notes you create show up here"))));ms.slice(0,40).forEach(p=>tree.append(h("div.tr"+(cur===p.id?".on":""),{role:"treeitem","data-id":p.id,style:{paddingLeft:"4px"},onclick:()=>go(p.id)},h("span.tw0"),h("span.ti",pageIcon(p)),U(titleOf(p),"tt"),h("span.tdate",ago(p.updated)))));
    tree.append(h("div.tnone.tup",{title:L("No audio capture in this app")},h("small.why",L("Recording and transcription need a microphone this app doesn't have."))))}
  else{nav.append(h("button.si"+(cur==="home"&&HM==="chat"&&!CHAT.length?".on":""),{onclick:newChatGo},ic("edit"),L("New chat"),h("kbd",MODK+"J")));
    nav.append(h("button.si.off",{title:L(WHY_SERVER),"aria-disabled":"true",onclick:()=>toast(L(WHY_SERVER))},ic("person"),L("Agents")));
    const cs=loadChats();tree.append(h("div.sh",L("Recent chats")));
    if(!cs.length)tree.append(h("div.tnone.tup",h("span",L("No chats yet"))));
    cs.slice(0,30).forEach(c=>tree.append(h("div.tr"+(cur==="home"&&HM==="chat"&&chatId===c.id?".on":""),{role:"treeitem",style:{paddingLeft:"4px"},title:c.title,onclick:()=>openChat(c.id)},h("span.tw0"),h("span.ti",ic("chat")),h("span.tt",{"data-no-i18n":""},c.title),h("span.tdate",ago(c.ts)))))}
  const stabBtn=(k,icon,label,extra)=>h("button.ib.stab"+(tab===k?".on":"")+(k==="home"?".pill":""),{title:L(label),"aria-label":L(label),"aria-pressed":String(tab===k),onclick:()=>{S.stab=k;saveS();renderSide()}},ic(icon),k==="home"?h("span",L(label)):null);
  const wsMenu=e=>menu(e.currentTarget,[{head:wsn,user:true},{head:L("Free · saved on this device · 1 member")},{label:"Upgrade",icon:"up2",disabled:true,why:"Everything here is free."},{label:"Settings",icon:"gear",on:openSettings},{label:"Invite members",icon:"person",disabled:true,why:WHY_PEOPLE},{sep:1},{label:"Rename workspace",icon:"text",on:async()=>{const v=await promptDlg("Rename workspace","Workspace name",S.ws||L("My Workspace"));if(v!=null){S.ws=v.trim().slice(0,80);saveS();renderSide()}}},{label:"Add account",icon:"person",disabled:true,why:"There is no account here; your profile lives on this device."},
    {label:"New workspace",icon:"plus",sub:[{label:"Download backup of this workspace",icon:"down2",on:()=>backupAll()},{label:"Restore another from backup",icon:"up2",on:()=>restoreBackup()}]},{sep:1},{label:"Download backup",icon:"down2",on:()=>backupAll()},{label:"Restore from backup",icon:"up2",on:()=>restoreBackup()},{label:"Import",icon:"up2",on:()=>openImport()},{sep:1},{label:"Log out",icon:"x",disabled:true,why:"Nothing to log out of: no account, no sign-in."}]);
  const appsMenu=e=>menu(e.currentTarget,[{label:"Library",icon:"book",on:()=>go("library")},{label:"AI Meeting Notes",icon:"text",hint:"Meeting notes pages (no recording here).",on:()=>{S.stab="meet";saveS();renderSide()}},{label:"Skills",icon:"spark",hint:"Standing instructions for Ask AI.",on:()=>openSettings("ai")},{label:"My Tasks",icon:"check",hint:"Ask AI lists your open to-dos and tasks.",on:()=>aiRun("Find every unchecked to-do and every open task (database rows whose status is not done) across my workspace. Reply with a short list grouped by page, each linked as [Title](page:ID). Do not change anything.")},{label:"Marketplace",icon:"tpl",hint:"Templates made for this app.",on:openTemplates},{label:"Trash",icon:"trash",on:openTrash}]);
  const helpMenu=e=>menu(e.currentTarget,[{label:"Keyboard shortcuts",icon:"help",on:openShortcuts},{label:"Documentation",icon:"book",hint:"Opens the Welcome page with the basics.",on:()=>{let w=[...P.values()].find(p=>p.icon==="👋"&&!inTrash(p));const id=w?w.id:seedWelcome();if(id){refresh(true);go(id)}}},{label:"Get support",icon:"chat",disabled:true,why:WHY_SERVER},{label:"What's new?",icon:"spark",disabled:true,why:WHY_SERVER}]);
  const custMenu=e=>{const tg=(k,label)=>({label,toggle:!hide[k],keep:true,on:()=>{const x={...(S.hideSec||{})};x[k]=!x[k];S.hideSec=x;saveS();renderSide()}});menu(e.currentTarget,[{head:L("Show in sidebar")},tg("up","Upcoming events"),tg("shared","Shared")])};
  side.replaceChildren(
    h("div#stop",h("button.ib",{title:L("Close sidebar")+" ("+MODK+"\\)","aria-label":L("Close sidebar"),onclick:toggleSide},ic("side")),h("span.sfill"),
      h("button.ib.off",{title:L("Inbox")+" — "+L(WHY_PEOPLE),"aria-label":L("Inbox"),"aria-disabled":"true",onclick:()=>toast(L(WHY_PEOPLE))},ic("inbox")),
      h("button.ib",{title:L("New page")+" ("+MODK+(MAC?"N":"Alt+N")+")","aria-label":L("New page"),onclick:newPage},ic("edit"))),
    h("button#sask",{onclick:()=>openSearch()},ic("search"),h("span",L("Search or ask")),h("kbd",MODK+"K")),
    h("div.srow#stabs",stabBtn("home","home","Home"),stabBtn("chat","chat","Chat"),stabBtn("meet","calendar","Meetings")),
    nav,tree,
    h("button.si#scust",{onclick:custMenu},ic("tune"),L("Customize sidebar")),
    h("div#sfoot",h("div#ws",h("button#wsname",{title:L("Workspace"),onclick:wsMenu},h("i",{"data-no-i18n":""},(wsn.trim()[0]||"W").toUpperCase()),U(wsn),ic("down"))),
      h("button.ib",{title:L("Help and keyboard shortcuts"),"aria-label":L("Help and keyboard shortcuts"),onclick:helpMenu},ic("help")),
      h("button.ib#sapps",{title:L("Library, Trash, more…"),"aria-label":L("Library, Trash, more…"),onclick:appsMenu},ic("cols"))));
  $("#tree").scrollTop=st}
function toggleSide(){S.side=!S.side;saveS();document.body.classList.toggle("nos",!S.side);renderTop()}
function pageRowMenu(at,p){menu(at,[{head:L(p.kind==="db"?"Database":"Page")},
  {label:p.fav?"Remove from Favorites":"Add to Favorites",icon:"star",on:()=>{tx("Favorite",()=>{M(p.id).fav=!p.fav});refresh()}},
  {sep:1},{label:"Available offline",icon:"check",toggle:true,disabled:true,why:"Everything is already on this device."},
  {sep:1},{label:"Copy link",icon:"link",on:()=>copyLink(p)},
  {label:"Duplicate",icon:"copy",kbd:MODK+"D",on:()=>{const c=duplicatePage(p.id);if(c){refresh(true);toast(L("Page duplicated"))}}},
  {label:"Rename",icon:"text",kbd:MODK+"⇧R",on:()=>{const r=document.querySelector('#tree .tr[data-id="'+p.id+'"]');renamePop(r||at,p)}},
  {label:"Move to",icon:"move",kbd:MODK+"⇧P",on:()=>pickPage({title:"Move page to",exclude:p.id,allowRoot:true,noDb:p.kind==="db"}).then(t=>{if(t===undefined)return;if(!movePage(p.id,t))toast(L("Can't move a page into itself."));refresh(true)})},
  {label:"Move to Trash",icon:"trash",danger:true,on:()=>trashPage(p.id)},
  {sep:1},{label:"Turn into wiki",icon:"book",disabled:true,why:WHY_PEOPLE},
  {sep:1},{label:"Open in new tab",icon:"plus",kbd:MODK+"⇧↵",on:()=>openTab(p.id)},{label:"Open in new window",icon:"cols",hint:"Opens in a new tab: this app has one window.",on:()=>openTab(p.id)},{label:"Open in side peek",icon:"side",hint:"Opens beside the chat panel.",on:()=>go(p.id)},
  {label:"Export",icon:"up2",sub:exportItems(p)},
  {sep:1},{head:Lf("Last edited {t}",{t:ago(p.updated)})}])}
function exportItems(p){return [{label:"Markdown",icon:"down2",on:()=>exportPage(p.id,"md")},{label:"HTML",icon:"down2",on:()=>exportPage(p.id,"html")},{label:"PDF",icon:"down2",on:()=>exportPage(p.id,"pdf")},{label:"Markdown & CSV (with subpages)",icon:"down2",on:()=>exportZip(p.id)}]}
/* page picker: resolves page id, null (root) or undefined (cancel) */
function pickPage(o={}){return new Promise(res=>{let done=false;const fin=v=>{if(done)return;done=true;m.close();res(v)};
  const inp=h("input",{type:"text",placeholder:L("Search pages…")});const list=h("div.res");let idx=0,rows=[];
  const draw=()=>{const q=inp.value.trim().toLowerCase();const ex=o.exclude?new Set([o.exclude,...descendants(o.exclude).map(x=>x.id)]):new Set();
    let ps=[...P.values()].filter(p=>!inTrash(p)&&!ex.has(p.id)&&(!o.noDb||p.kind!=="db")&&(!o.onlyDb||p.kind==="db")&&(o.rows||!isRow(p))&&(!q||titleOf(p).toLowerCase().includes(q)));
    ps.sort((a,b)=>b.updated-a.updated);ps=ps.slice(0,60);rows=[];list.replaceChildren();
    if(o.allowRoot&&!q){const b=h("button.mi",{onclick:()=>fin(null)},ic("home"),h("span.ml",L("Private (top level)")));rows.push({b,v:null});list.append(b)}
    for(const p of ps){const b=h("button.mi",{onclick:()=>fin(p.id)},h("span.em",pageIcon(p)),U(titleOf(p),"ml"),h("span.sn",{"data-no-i18n":""},pathOf(p.id).slice(0,-1).map(titleOf).join(" / ")));rows.push({b,v:p.id});list.append(b)}
    if(!rows.length)list.append(h("div.mh",L("No results")));idx=0;mark()};
  const mark=()=>rows.forEach((r,i)=>r.b.classList.toggle("on",i===idx));
  inp.addEventListener("input",draw);inp.addEventListener("keydown",e=>{if(e.key==="ArrowDown"){e.preventDefault();idx=Math.min(rows.length-1,idx+1);mark()}else if(e.key==="ArrowUp"){e.preventDefault();idx=Math.max(0,idx-1);mark()}else if(e.key==="Enter"){e.preventDefault();e.stopPropagation();rows[idx]&&fin(rows[idx].v)}});
  const m=modal({cls:"qs",raw:h("div",{style:{display:"flex",flexDirection:"column",minHeight:"0",flex:"1"}},h("div.mh",{style:{padding:"12px 18px 0"}},L(o.title||"Choose a page")),inp,list),focus:inp,onclose:()=>{if(!done){done=true;res(undefined)}}});draw()})}
/* ---------- top bar ---------- */
/* clicking the current page in the breadcrumb opens Notion's rename popover (icon + title) */
function renamePop(at,p){if(p.locked||inTrash(p)){toast(L(p.locked?"Page is locked. Click to unlock.":"This page is in Trash."));return}
  const inp=h("input.pin",{type:"text",value:p.title,"aria-label":L("Page title"),placeholder:L("Untitled")});
  const icb=h("button.ib",{type:"button",title:L("Change icon"),"aria-label":L("Change icon"),"data-no-i18n":"",onclick:e=>emojiPicker(e.currentTarget,em=>{tx("Change icon",()=>{M(p.id).icon=em});refresh(true);icb.replaceChildren(em?document.createTextNode(em):ic("page"))},true)},p.icon?p.icon:ic("page"));
  const save=()=>{const v=inp.value.replace(/\n/g," ").slice(0,2000);if(v!==P.get(p.id).title){tx("Rename page",()=>{M(p.id).title=v});refresh(true)}};
  inp.addEventListener("keydown",e=>{if(e.isComposing||e.keyCode===229)return;if(e.key==="Enter"||e.key==="Escape"){e.preventDefault();e.stopPropagation();save();closePops(0);return}e.stopPropagation()});
  const el=h("div",{style:{display:"flex",gap:"6px",alignItems:"center",padding:"6px",width:"300px"}},icb,inp);popover(at,el,{onclose:save});setTimeout(()=>{inp.focus();inp.select()},0)}
const WHY_PEOPLE="Needs other people. This app is just you, on this device.",WHY_SERVER="Needs Notion's servers. Everything here stays on this device.";
function renderTop(){const top=$("#top");const p=cur==="home"?null:P.get(cur);const kids=[];
  const cr=h("div#crumbs");
  if(!p)cr.append(h("span.cr",...keyTitle(HM)));
  else{const path=pathOf(p.id);const show=path.length>4?[path[0],null,...path.slice(-2)]:path;
    show.forEach((x,i)=>{if(i)cr.append(h("span.crs","/"));if(!x){cr.append(h("button.cr",{title:L("More"),onclick:e=>menu(e.currentTarget,path.slice(1,-2).map(q=>({label:titleOf(q),user:true,em:q.icon||"📄",on:()=>go(q.id)})))},"…"));return}
      cr.append(h("button.cr",{onclick:e=>{if(x.id!==cur)go(x.id);else renamePop(e.currentTarget,x)}},pageIcon(x),U(titleOf(x))))});
    if(p.locked)cr.append(h("button.cr",{style:{color:"var(--mut)"},title:L("Page is locked. Click to unlock."),onclick:()=>{tx("Unlock page",()=>{M(p.id).locked=false});refresh(true)}},ic("lock"),L("Locked")))}
  if(p&&!inTrash(p)){const inDb=p.parent&&P.get(p.parent)&&P.get(p.parent).kind==="db";if(!inDb)cr.append(h("button.chip",{title:L("Only you can see this page. It is stored on this computer."),onclick:e=>menu(e.currentTarget,[{head:L("Only you can see this page. It is stored on this computer.")},{label:"Export",icon:"up2",sub:exportItems(p)},{label:"Download backup",icon:"down2",on:()=>backupAll()}])},ic("lock"),L("Private"),ic("down")))}
  kids.push(cr);
  if(p){kids.push(h("span#edited",inTrash(p)?L("In Trash"):Lf("Edited {t}",{t:ago(p.updated)})));
    kids.push(h("button.tbtn",{title:L("Share or export this page"),onclick:e=>menu(e.currentTarget,[{head:L("This workspace lives on this computer. Share a copy by exporting it.")},...exportItems(p),{sep:1},{label:"Copy page contents",icon:"copy",on:()=>copyText("# "+titleOf(p)+"\n\n"+blocksMd(p.blocks,{page:id=>"#"}))}],{side:"end"})},L("Share")));
    kids.push(h("button.ib",{title:L("Copy link")+" ("+(MAC?"⌘⌥L":"Ctrl+Alt+L")+")","aria-label":L("Copy link"),onclick:()=>copyLink(p)},ic("link")));
    kids.push(h("button.tbtn.aitop"+(S.ai?".on":""),{title:L("Chat with Claude about this page")+" ("+MODK+"J)","aria-label":L("Ask AI"),"aria-pressed":String(!!S.ai),onclick:()=>{if(S.ai)closeAI();else openAI(true);renderTop()}},ic("spark"),h("span",L("Ask AI"))));
    kids.push(h("button.ib"+(p.fav?".fav":""),{title:L(p.fav?"Remove from Favorites":"Add to Favorites"),"aria-label":L(p.fav?"Remove from Favorites":"Add to Favorites"),onclick:()=>{tx("Favorite",()=>{M(p.id).fav=!p.fav});refresh()}},ic("star")));
    kids.push(h("button.ib",{title:L("Style, export, and more…"),"aria-label":L("Style, export, and more…"),"data-pop-anchor":"",onclick:e=>pageMenu(e.currentTarget,p)},ic("dots")))}
  else kids.push(h("button.ib",{title:L("Settings"),"aria-label":L("Settings"),onclick:openSettings},ic("gear")));
  top.replaceChildren(...kids)}
const LANGS=[["English","English"],["Chinese (Simplified)","简体中文"],["Japanese","日本語"],["Korean","한국어"],["Spanish","Español"],["French","Français"],["German","Deutsch"],["Portuguese","Português"]];
function pageMenu(at,p){if(POPS.length){closePops(0);return}
  const setF=f=>{tx("Change font",()=>{M(p.id).font=f});closePops(0);renderView()};
  const fonts=h("div.fonts",...[["","Default","-apple-system,system-ui"],["serif","Serif","Georgia,serif"],["mono","Mono","ui-monospace,Menlo,monospace"]].map(([k,n,ff])=>h("button"+((p.font||"")===k?".on":""),{type:"button",onclick:()=>setF(k)},h("b",{style:{fontFamily:ff},"data-no-i18n":""},"Ag"),L(n))));
  const words=(pageText(p,1e7).match(/[一-鿿぀-ヿ]|[^\s一-鿿぀-ヿ]+/g)||[]).length;
  /* order follows Notion's Actions menu; Copy link, Updates & analytics, Suggest edits, Notify me and Comments need other people or a web address, so they are not shown */
  menu(at,[
    {label:"Copy link",icon:"link",kbd:MODK+(MAC?"⌥L":"Alt+L"),hint:"Paste it into a page here to link to this one.",on:()=>copyLink(p)},
    {label:"Copy page contents",icon:"copy",on:()=>copyText("# "+titleOf(p)+"\n\n"+blocksMd(p.blocks,{page:id=>"#"}))},
    {label:"Duplicate",icon:"copy",kbd:MODK+"D",on:()=>{const c=duplicatePage(p.id);if(c){go(c.id);toast(L("Page duplicated"))}}},
    {label:"Move to",icon:"move",kbd:MODK+"⇧P",on:()=>pickPage({title:"Move page to",exclude:p.id,allowRoot:true,noDb:p.kind==="db"}).then(t=>{if(t===undefined)return;if(!movePage(p.id,t))toast(L("Can't move a page into itself."));refresh(true)})},
    {label:"Version history",icon:"clock",on:()=>openHistory(p.id)},
    {label:"Updates & analytics",icon:"eye",disabled:true,why:WHY_PEOPLE},
    {label:"Appearance & layout",icon:"text",sub:()=>[{custom:fonts},{sep:1},p.kind==="db"?null:{label:"Small text",icon:"text",toggle:!!p.small,on:()=>{tx("Small text",()=>{M(p.id).small=!p.small});renderView()}},{label:"Full width",icon:"cols",toggle:!!p.wide,on:()=>{tx("Full width",()=>{M(p.id).wide=!p.wide});renderView()}}]},
    {label:"Use with AI",icon:"spark",sub:()=>[{label:p.kind==="db"?"Ask AI about this database":"Ask AI about this page",icon:"spark",on:()=>openAI(true)},p.kind==="db"?null:{label:"Summarize this page",icon:"list",on:()=>aiRun("Summarize this page in a few bullet points under a “Summary” heading at the top of the page.")},p.kind==="db"?null:{label:"Translate",icon:"turn",sub:LANGS.map(([en,nat])=>({label:nat,user:true,on:()=>translatePage(p.id,en)}))}]},
    {label:"Suggest edits",icon:"edit",disabled:true,why:WHY_PEOPLE},
    {label:"Notify me",icon:"inbox",disabled:true,why:WHY_PEOPLE},
    {label:"Comments",icon:"chat",disabled:true,why:WHY_PEOPLE},
    {label:"Available offline",icon:"check",toggle:true,disabled:true,why:"Everything is already on this device."},
    {label:"Lock page",icon:"lock",toggle:!!p.locked,on:()=>{tx("Lock page",()=>{M(p.id).locked=!p.locked});refresh(true)}},
    inTrash(p)?{label:"Restore",icon:"undo",on:()=>{restorePage(pathOf(p.id).find(x=>x.trashed).id);refresh(true)}}:{label:"Move to Trash",icon:"trash",danger:true,on:()=>trashPage(p.id)},
    {label:"More",icon:"dots",sub:()=>[{label:"Copy page name",icon:"text",on:()=>copyName(p)},{label:"Export",icon:"up2",sub:exportItems(p)},{label:"Import",icon:"down2",on:()=>openImport()},{sep:1},{label:"Undo",icon:"undo",kbd:MODK+"Z",on:undo},{label:"Redo",icon:"redo",kbd:MODK+"⇧Z",on:redo}]},
    {sep:1},{head:Lf("{n} words",{n:words})+" · "+Lf("Last edited {t}",{t:ago(p.updated)})}],{search:true,side:"end"})}
/* ---------- quick search / command palette ---------- */
function commands(){const p=cur!=="home"?P.get(cur):null;return [p?{label:"Copy link",icon:"link",kbd:MODK+(MAC?"⌥L":"Alt+L"),on:()=>copyLink(p)}:null,p?{label:"Copy page name",icon:"text",on:()=>copyName(p)}:null,{label:"New tab",icon:"plus",kbd:MODK+"T",on:()=>openTab("home")},{label:"Reopen closed tab",icon:"undo",kbd:MODK+"⇧T",on:reopenTab},
  {label:"New page",icon:"plus",kbd:MODK+(MAC?"N":"Alt+N"),on:()=>{const n=createPage({});go(n.id,{focusTitle:true})}},
  {label:"New database",icon:"table",on:()=>{const d=newDatabase(null);go(d.id,{focusTitle:true})}},
  {label:"Home",icon:"home",on:()=>go("home")},
  {label:"Ask AI",icon:"spark",kbd:MODK+"J",on:()=>openAI(true)},
  {label:"Templates",icon:"tpl",on:openTemplates},
  {label:"Import",icon:"up2",on:()=>openImport()},
  {label:"Bring your Notion data",icon:"up2",on:()=>openImport()},
  {label:"Export workspace (Markdown & CSV)",icon:"down2",on:()=>exportZip(null)},
  {label:"Download backup",icon:"down2",on:()=>backupAll()},
  {label:"Restore from backup",icon:"up2",on:()=>restoreBackup()},
  {label:"Trash",icon:"trash",on:openTrash},
  {label:"Settings",icon:"gear",on:openSettings},
  {label:"Keyboard shortcuts",icon:"info",on:openShortcuts},
  {label:"Undo",icon:"undo",kbd:MODK+"Z",on:undo},{label:"Redo",icon:"redo",kbd:MODK+"⇧Z",on:redo},
  {label:"Toggle sidebar",icon:"side",kbd:MODK+"\\",on:toggleSide},
  {label:"Switch to light mode",icon:"eye",on:()=>{S.theme="light";saveS();applyTheme()}},
  {label:"Switch to dark mode",icon:"eye",on:()=>{S.theme="dark";saveS();applyTheme()}},
  {label:"Use system appearance",icon:"eye",on:()=>{S.theme="auto";saveS();applyTheme()}},
  p?{label:"Duplicate page",icon:"copy",on:()=>{const c=duplicatePage(p.id);c&&go(c.id)}}:null,
  p?{label:p.fav?"Remove from Favorites":"Add to Favorites",icon:"star",on:()=>{tx("Favorite",()=>{M(p.id).fav=!p.fav});refresh()}}:null,
  p?{label:"Move page to Trash",icon:"trash",on:()=>trashPage(p.id)}:null,
  p&&p.kind!=="db"?{label:"Version history",icon:"clock",on:()=>openHistory(p.id)}:null,
  p?{label:"Export page as Markdown",icon:"down2",on:()=>exportPage(p.id,"md")}:null,
  p?{label:"Export page as HTML",icon:"down2",on:()=>exportPage(p.id,"html")}:null,
  p?{label:"Export page as PDF",icon:"down2",on:()=>exportPage(p.id,"pdf")}:null,
  p?{label:"Toggle full width",icon:"cols",on:()=>{tx("Full width",()=>{M(p.id).wide=!p.wide});renderView()}}:null,
  p&&p.kind!=="db"?{label:"Toggle small text",icon:"text",on:()=>{tx("Small text",()=>{M(p.id).small=!p.small});renderView()}}:null,
  p?{label:p.locked?"Unlock page":"Lock page",icon:"lock",on:()=>{tx("Lock page",()=>{M(p.id).locked=!p.locked});refresh(true)}}:null,
].filter(Boolean)}
let searchIdx=null;
function searchPages(q,limit=40){q=q.trim().toLowerCase();if(!q)return [];const terms=q.split(/\s+/).filter(Boolean);const out=[];
  for(const p of P.values()){if(inTrash(p))continue;const t=titleOf(p).toLowerCase();let score=0,snip="";
    if(t===q)score=100;else if(t.startsWith(q))score=80;else if(terms.every(x=>t.includes(x)))score=60;
    else{let body=p._txt;if(body==null||p._txtAt!==p.updated){body=(p.kind==="db"?"":pageText(p,20000))+(p.props?" "+Object.values(p.props).filter(v=>typeof v==="string").join(" "):"");Object.defineProperty(p,"_txt",{value:body,writable:true,enumerable:false,configurable:true});Object.defineProperty(p,"_txtAt",{value:p.updated,writable:true,enumerable:false,configurable:true})}
      const lb=body.toLowerCase();if(terms.every(x=>lb.includes(x))){score=30;const i=lb.indexOf(terms[0]);snip=body.slice(Math.max(0,i-30),i+90).replace(/\s+/g," ")}}
    if(score)out.push({p,score:score+Math.min(9,(p.updated-1.6e12)/1e11),snip})}
  out.sort((a,b)=>b.score-a.score);return out.slice(0,limit)}
function openSearch(initial){if(MODALS.some(m=>m.o.isSearch)){return}
  const inp=h("input",{type:"text",placeholder:Lf("Search or ask a question in {ws}…",{ws:S.ws||L("My Workspace")}),value:initial||""});const list=h("div.res",{role:"listbox"});let idx=0,rows=[];let titleOnly=false;const prev=h("div.qprev",{"data-no-i18n":""});const tchip=h("button.chip",{type:"button","aria-pressed":"false",onclick:()=>{titleOnly=!titleOnly;tchip.classList.toggle("on",titleOnly);tchip.setAttribute("aria-pressed",String(titleOnly));draw();inp.focus()}},ic("text"),L("Title only"));
  const add=(b,act,pid)=>{rows.push({b,act,pid});list.append(b)};
  const hl=(text,q)=>{const s=h("span.ml",{"data-no-i18n":""});const i=q?text.toLowerCase().indexOf(q.toLowerCase()):-1;if(i<0)s.textContent=text;else s.append(text.slice(0,i),h("mark",text.slice(i,i+q.length)),text.slice(i+q.length));return s};
  const draw=()=>{const q=inp.value.trim();rows=[];list.replaceChildren();
    if(!q){const rec=S.recent.map(id=>P.get(id)).filter(p=>p&&!inTrash(p)).slice(0,16);const sn=S.seen||{};const d0=new Date();d0.setHours(0,0,0,0);const t0=d0.getTime(),DAY=864e5;let lastG="";
      for(const p of rec){const ts=+sn[p.id]||0;const g=!ts?"Earlier":ts>=t0?"Today":ts>=t0-DAY?"Yesterday":ts>=t0-7*DAY?"Past 7 days":ts>=t0-30*DAY?"Past 30 days":"Earlier";if(g!==lastG){list.append(h("div.mh",L(g)));lastG=g}
        const par=pathOf(p.id).slice(0,-1).map(titleOf).join(" / ");add(h("button.mi",h("span.em",pageIcon(p)),U(titleOf(p),"ml"),h("span.sn",{"data-no-i18n":""},par?"— "+par:"")),()=>go(p.id),p.id)}
      list.append(h("div.mh",L("Actions")));for(const c of commands().slice(0,7))add(h("button.mi",ic(c.icon),h("span.ml",L(c.label)),c.kbd?h("span.mk2",c.kbd):null),c.on)}
    else{let res=searchPages(q);if(titleOnly)res=res.filter(r=>r.score>=60);if(res.length)list.append(h("div.mh",L("Pages")));
      for(const r of res){const par=pathOf(r.p.id).slice(0,-1).map(titleOf).join(" / ");add(h("button.mi",h("span.em",pageIcon(r.p)),hl(titleOf(r.p),q),h("span.sn",{"data-no-i18n":""},r.snip?"— "+r.snip:(par?"— "+par:""))),()=>go(r.p.id),r.p.id)}
      const cm=commands().filter(c=>L(c.label).toLowerCase().includes(q.toLowerCase())||c.label.toLowerCase().includes(q.toLowerCase()));if(cm.length)list.append(h("div.mh",L("Actions")));
      for(const c of cm)add(h("button.mi",ic(c.icon),h("span.ml",L(c.label)),c.kbd?h("span.mk2",c.kbd):null),c.on);
      const askRow=h("button.mi",ic("spark"),h("span.ml",L("Ask AI:")+" ",U(q)));const askAct=()=>{if(!(cur==="home"&&HM==="chat")){newChat();go("chat")}askClaude(q)};
      if(!res.length&&!cm.length){rows.unshift({b:askRow,act:askAct});list.prepend(askRow)}else{list.append(h("div.msep"));add(askRow,askAct)}
      add(h("button.mi",ic("plus"),h("span.ml",L("New page:")+" ",U(q))),()=>{const n=createPage({title:q.slice(0,200)});go(n.id)})}
    idx=0;mark()};
  const mark=()=>{rows.forEach((r,i)=>{r.b.classList.toggle("on",i===idx);if(i===idx)r.b.scrollIntoView({block:"nearest"})});const r=rows[idx];const pg=r&&r.pid&&P.get(r.pid);
    if(!pg){prev.replaceChildren(h("div.aino",L("Select a page to preview it")));return}const pv=JSON.parse(JSON.stringify({...pg,blocks:(pg.blocks||[]).slice(0,14)}));
    prev.replaceChildren(h("div",{style:{display:"flex",justifyContent:"flex-end"}},h("button.ib",{title:L("Open in new tab"),"aria-label":L("Open in new tab"),onclick:()=>{m.close();openTab(pg.id)}},ic("arrow"))),h("div",{style:{fontSize:"26px"},"data-no-i18n":""},pg.icon||""),h("h3",{"data-no-i18n":""},titleOf(pg)),pg.kind==="db"?h("div.aino",Lf("{n} rows",{n:kidsOf(pg.id,true).length})):renderStatic(pv))};
  const run=i=>{const r=rows[i];if(!r)return;m.close();r.act()};
  list.addEventListener("click",e=>{const b=e.target.closest(".mi");if(b)run(rows.findIndex(r=>r.b===b))});
  inp.addEventListener("input",draw);
  inp.addEventListener("keydown",e=>{if(e.isComposing||e.keyCode===229)return;if(e.key==="ArrowDown"){e.preventDefault();idx=Math.min(rows.length-1,idx+1);mark()}else if(e.key==="ArrowUp"){e.preventDefault();idx=Math.max(0,idx-1);mark()}else if(e.key==="Enter"){e.preventDefault();e.stopPropagation();const r=rows[idx];if(mod(e)&&r&&r.pid){m.close();openTab(r.pid)}else run(idx)}});
  const m=modal({cls:"qs.qwide",isSearch:true,raw:h("div",{style:{display:"flex",flexDirection:"column",minHeight:"0",flex:"1"}},inp,h("div.qsf",tchip,...[["person","Created by"],["page","In"],["filter","Filter"]].map(([i,l])=>h("button.chip.off",{type:"button","aria-disabled":"true",title:L(l)+" — "+L("There is one author and one workspace here, so this filter isn't needed."),onclick:()=>{toast(L("There is one author and one workspace here, so this filter isn't needed."));inp.focus()}},ic(i),L(l)))),h("div.qbody",list,prev),h("div.qf",h("span","↑↓ "+L("Navigate")),h("span","↵ "+L("Open")),h("span",(MAC?"⌘↵ ":"Ctrl+↵ ")+L("Open in new tab")),h("span","esc "+L("Close")))),focus:inp});draw();inp.select()}
/* ---------- home ---------- */
/* ---------- library: every page, newest first ---------- */
function renderLibrary(v){const q=h("input",{type:"text",placeholder:L("Filter pages…"),"aria-label":L("Filter pages…")});const kind=["recents","favorites","private","db"].includes(S.libKind)?S.libKind:"recents";const body=h("tbody");
  const sn=S.seen||{};const who=S.who||L("You");
  const draw=()=>{const t=q.value.trim().toLowerCase();let ps=[...P.values()].filter(p=>!inTrash(p)&&!isRow(p)&&(!t||titleOf(p).toLowerCase().includes(t)));
    if(kind==="recents"){ps=S.recent.map(id=>P.get(id)).filter(p=>p&&!inTrash(p)&&(!t||titleOf(p).toLowerCase().includes(t)))}
    else if(kind==="favorites")ps=ps.filter(p=>p.fav).sort((a,b)=>b.updated-a.updated);else if(kind==="db")ps=ps.filter(p=>p.kind==="db").sort((a,b)=>b.updated-a.updated);else ps.sort((a,b)=>b.updated-a.updated);
    body.replaceChildren(...(ps.length?ps.slice(0,300).map(p=>h("tr",{onclick:()=>go(p.id),tabindex:"0",onkeydown:e=>{if(e.key==="Enter")go(p.id)}},h("td.lt",h("span.em",pageIcon(p)),U(titleOf(p))),h("td.lw",{"data-no-i18n":""},who),h("td.lp",{"data-no-i18n":""},pathOf(p.id).slice(0,-1).map(titleOf).join(" / ")||L("Private")),h("td.ld",ago(p.updated)),h("td.ld",sn[p.id]?ago(+sn[p.id]):"—"))):[h("tr",h("td",{colspan:"5",style:{color:"var(--mut)",padding:"14px 6px"}},L(kind==="favorites"?"Pages you add to Favorites show up here.":"No results")))]))};
  q.addEventListener("input",draw);
  const seg=(k,l)=>h("button.chip"+(kind===k?".on":""),{onclick:()=>{S.libKind=k;saveS();renderView()}},L(l));
  v.replaceChildren(h("div.home.libw",h("div.libhead",h("h1",L("Library")),h("button.btn.pri",{onclick:()=>{const n=createPage({});go(n.id,{focusTitle:true})}},ic("plus"),L("New page"))),
    h("div.libbar",seg("recents","Recents"),seg("favorites","Favorites"),seg("private","Private"),seg("db","Databases"),q),
    h("div.libtw",h("table.libt",h("thead",h("tr",h("th",L("Page name")),h("th",L("Created by")),h("th",L("Location")),h("th",L("Last edited time")),h("th",L("Last visited time")))),body))));draw()}
function upcoming(days=14,max=6){const t0=today(),t1=addDays(t0,days);const out=[];
  for(const db of P.values()){if(db.kind!=="db"||inTrash(db))continue;const ds=db.schema.filter(d=>d.type==="date");if(!ds.length)continue;
    for(const r of kidsOf(db.id,true)){if(inTrash(r))continue;for(const d of ds){const v=r.props&&r.props[d.id];const s=typeof v==="string"?v:(v&&typeof v.s==="string"?v.s:"");const day=s.slice(0,10);if(day&&day>=t0&&day<=t1){out.push({r,db,day,prop:d.name});break}}}}
  out.sort((a,b)=>a.day<b.day?-1:a.day>b.day?1:0);return out.slice(0,max)}
function renderHome(v){const hr=new Date().getHours();const greet=hr<5?"Good evening":hr<12?"Good morning":hr<18?"Good afternoon":"Good evening";
  const rec=S.recent.map(id=>P.get(id)).filter(p=>p&&!inTrash(p)).slice(0,8);
  const card=p=>{const c=h("button.pcard",{onclick:()=>go(p.id)},h("div.pc-c"),h("div.pc-i",pageIcon(p,22)),U(titleOf(p),"pc-t"),h("div.pc-d",ago(p.updated)));c.firstChild.classList.add("pc-c");coverStyle(c.firstChild,p.cover);c.querySelector(".pc-t").style.display="block";return c};
  const total=[...P.values()].filter(p=>!inTrash(p)).length;const up=upcoming();
  const tdy=today(),tmw=addDays(tdy,1);
  const home=h("div.home",h("h1",L(greet)+(S.who?", "+S.who:"")),
    h("div.hsec",ic("clock"),L("Recently visited")),
    rec.length?h("div.cards",rec.map(card)):h("div",{style:{color:"var(--mut)"}},total?L("Pages you open will show up here."):L("Your workspace is empty. Create a page, start from a template, or bring your Notion data.")),
    h("div.hsec2",ic("calendar"),L("Upcoming events")),
    h("div.upc",up.length?up.map(u=>h("button.ur",{onclick:()=>go(u.r.id)},h("span.ud",u.day===tdy?L("Today"):u.day===tmw?L("Tomorrow"):fmtDate(u.day)),h("span.ti",pageIcon(u.r)),U(titleOf(u.r),"ut"),h("span.ux",{"data-no-i18n":""},titleOf(u.db)+" · "+u.prop))):h("div.uempty",L("Nothing in the next two weeks. Dates from your databases show up here."))),
    h("div.hsec2",ic("tpl"),L("Featured templates")),
    h("div.tcards",TEMPLATES.slice(0,4).map(t=>h("button.tcard",{onclick:()=>{useTemplate(t);toast(L("Template added"),L("Undo"),undo)}},h("span.te",{"data-no-i18n":""},t.em),h("b",L(t.name)),h("small",L(t.desc))))),
    h("div.hsec2",ic("plus"),L("Get started")),
    h("div.chips",h("button.chip",{onclick:()=>{const n=createPage({});go(n.id,{focusTitle:true})}},ic("page"),L("New page")),h("button.chip",{onclick:()=>{const d=newDatabase(null);go(d.id,{focusTitle:true})}},ic("table"),L("New database")),h("button.chip",{onclick:()=>{newChat();go("chat")}},ic("spark"),L("New chat")),h("button.chip",{onclick:()=>openImport()},ic("up2"),L("Bring your Notion data"))));
  v.replaceChildren(home)}
function coverStyle(el,c){el.style.backgroundImage="";el.style.backgroundColor="";if(!c)return;if(c.t==="grad")el.style.backgroundImage=GRADS[c.v];else if(c.t==="color")el.style.backgroundColor=SOLID[c.v];
  else if(c.t==="img")Assets.url(c.v).then(u=>{if(u&&el.isConnected!==false)el.style.backgroundImage='url("'+u+'")'})}
/* ---------- trash ---------- */
function openTrash(){const inp=h("input",{type:"text",placeholder:L("Search pages in Trash")});const list=h("div.res");
  const draw=()=>{const q=inp.value.trim().toLowerCase();const ps=[...P.values()].filter(p=>p.trashed&&(!q||titleOf(p).toLowerCase().includes(q))).sort((a,b)=>b.trashed-a.trashed);list.replaceChildren();
    if(!ps.length){list.append(h("div.mh",{style:{padding:"24px",textAlign:"center"}},L("Trash is empty")));return}
    for(const p of ps.slice(0,300))list.append(h("div.mi",{onclick:()=>{m.close();go(p.id)}},h("span.em",pageIcon(p)),U(titleOf(p),"ml"),h("span.sn",ago(p.trashed)),
      h("button.ib",{title:L("Restore"),"aria-label":L("Restore"),onclick:e=>{e.stopPropagation();restorePage(p.id);draw();toast(L("Page restored"))}},ic("undo")),
      h("button.ib",{title:L("Delete permanently"),"aria-label":L("Delete permanently"),onclick:async e=>{e.stopPropagation();if(await confirmDlg("Delete permanently?",L("This page and the pages inside it will be gone for good."),"Delete",true)){purgePage(p.id);if(!P.has(cur)&&cur!=="home")go("home");else refresh();draw()}}},ic("trash"))))};
  inp.addEventListener("input",draw);
  const m=modal({cls:"qs",raw:h("div",{style:{display:"flex",flexDirection:"column",minHeight:"0",flex:"1"}},inp,list,h("div.qf",h("span",{style:{flex:"1"}},L("Pages in Trash stay here until you delete them.")),h("button",{style:{color:"var(--red)"},onclick:async()=>{const ps=[...P.values()].filter(p=>p.trashed);if(!ps.length)return;if(await confirmDlg("Empty Trash?",Lf("{n} pages will be deleted for good.",{n:ps.length}),"Empty Trash",true)){ps.forEach(p=>purgePage(p.id));if(!P.has(cur)&&cur!=="home")go("home");else refresh();draw()}}},L("Empty Trash")))),focus:inp});draw()}
/* ---------- settings, shortcuts ---------- */
/* Settings: Notion's dialog with a left list; cloud-only sections (People, Notifications, Connections, Public pages, Teamspaces, billing) are not shown */
function openSettings(start){const sel=(opts,val,on,label)=>{const s=h("select",{"aria-label":L(label||""),onchange:()=>on(s.value)},opts.map(([v,l])=>h("option",{value:v},L(l))));s.value=val;return s};
  let lang="auto";try{lang=localStorage.getItem("appstore.lang")||"auto"}catch{}
  const row=(a,b,c)=>h("div.setrow",h("div",h("div",L(a)),b?h("small",L(b)):null),c);
  const sw=(on,fn,label)=>h("button.sw"+(on?".on":""),{role:"switch","aria-checked":String(!!on),"aria-label":L(label),onclick:e=>{const v=fn();e.currentTarget.classList.toggle("on",!!v);e.currentTarget.setAttribute("aria-checked",String(!!v))}});
  const wsn=S.ws||L("My Workspace");
  const SECT={
    profile:()=>{const who=h("input",{type:"text",value:S.who||"",placeholder:L("Your name"),maxlength:60,oninput:()=>{S.who=who.value.trim();saveS()}});
      return [h("h3",L("Profile")),h("p.setsub",L("There is no account and no sign-in. Your profile lives on this device.")),h("label.field",h("span",L("Preferred name")),who),h("small.sethint",L("Shown in the Home greeting."))]},
    prefs:()=>[h("h3",L("Preferences")),h("p.setsub",L("Choose how you want the app to look and behave")),
      h("div.setsec",L("Appearance")),row("Theme","Choose a theme for this device",sel([["auto","Use system setting"],["light","Light"],["dark","Dark"]],S.theme,v=>{S.theme=v;saveS();applyTheme()},"Theme")),
      h("div.setsec",L("Input options")),row("Use Enter to add a new line","Applies to the AI chat and other text boxes. Press Cmd/Ctrl + Enter to send.",sw(S.enterNewline,()=>{S.enterNewline=!S.enterNewline;saveS();return S.enterNewline},"Use Enter to add a new line")),
      h("div.setsec",L("Language & time")),row("Language","Follows your browser unless you choose one. Reloads the app.",sel([["auto","Same as browser"],["en","English"],["zh","简体中文"]],lang,async v=>{commit();await flush();try{if(v==="auto")localStorage.removeItem("appstore.lang");else localStorage.setItem("appstore.lang",v)}catch{}location.reload()},"Language")),
      row("Start week on Monday","This will affect the way your calendars appear",sw(S.weekStart,()=>{S.weekStart=S.weekStart?0:1;saveS();renderView();return S.weekStart},"Start week on Monday")),
      row("Date format","How dates are shown in properties, mentions and calendars.",sel([["full","Full date"],["relative","Relative"],["mdy","Month/Day/Year"],["dmy","Day/Month/Year"],["ymd","Year/Month/Day"]],S.dateFmt||"full",v=>{S.dateFmt=v==="full"?undefined:v;saveS();renderView();renderSide()},"Date format")),
      h("div.setsec",L("Desktop app")),row("Open on start","Choose what to show when the app opens",sel([["last","Last visited page"],["home","Home"]],S.openOn==="home"?"home":"last",v=>{S.openOn=v;saveS()},"Open on start")),
      h("div.setsec",L("Keyboard shortcuts")),row("Keyboard shortcuts","The same keys you know.",h("button.btn",{onclick:openShortcuts},L("Show")))],
    general:()=>{const name=h("input",{type:"text",value:S.ws,placeholder:L("My Workspace"),maxlength:80,oninput:()=>{S.ws=name.value.trim();saveS();renderSide()}});const n=[...P.values()];
      return [h("h3",L("General")),h("label.field",h("span",L("Workspace name")),name),
        h("div.setsec",L("Storage")),h("div.setrow",h("div",h("div","✓ "+L("Saved on this device")),h("small",Lf("{p} pages, {d} databases, {t} in Trash",{p:n.filter(p=>p.kind==="page"&&!inTrash(p)).length,d:n.filter(p=>p.kind==="db"&&!inTrash(p)).length,t:n.filter(p=>inTrash(p)).length}))),null),
        row("Back up everything","One zip with every page, database, image and setting.",h("button.btn",{onclick:()=>backupAll()},ic("down2"),L("Download backup"))),
        row("Restore from backup","Bring back a backup zip made here.",h("button.btn",{onclick:()=>restoreBackup()},ic("up2"),L("Restore…"))),
        row("Export all workspace content","Markdown & CSV zip in the same shape Notion uses.",h("button.btn",{onclick:()=>exportZip(null)},ic("down2"),L("Export all"))),
        h("p.setsub",{style:{marginTop:"14px"}},L("Everything is stored on this computer, in this app. Nothing is uploaded. Claude only sees what you ask it about."))]},
    import:()=>[h("h3",L("Import")),h("p.setsub",L("Bring your pages over from Notion in one step.")),row("Bring your Notion data","Import a Notion export zip (Markdown & CSV or HTML).",h("button.btn.pri",{onclick:()=>openImport()},ic("up2"),L("Import…"))),
      row("Markdown, CSV and HTML files","Drop files anywhere in the window, or choose them here.",h("button.btn",{onclick:()=>openImport()},L("Choose files…")))],
    ai:()=>[h("h3",L("Ask AI")),h("p.setsub",L("Ask AI is powered by Claude. Only the text you send with a request goes to Claude; nothing else leaves this device.")),
      h("div.setrow",h("div",h("div",L("Ask AI")),h("small",L(sample?"Available in this window.":"Open the app from Claude to turn it on.")),null),h("span.aiby",L(sample?"Claude · On":"Claude · Off"))),
      (()=>{const ta=h("textarea",{rows:3,maxlength:1500,placeholder:L("For example: Write in British English. Keep answers short."),"aria-label":L("Custom instructions")});ta.value=S.aiInstr||"";ta.addEventListener("input",()=>{S.aiInstr=ta.value.trim();saveS()});ta.addEventListener("keydown",e=>e.stopPropagation());return h("label.field",h("span",L("Custom instructions")),ta,h("small.sethint",L("Sent with every Ask AI request. Saved on this device.")))})(),
      row("Space for AI on an empty line","Off by default, as in current Notion. When on, pressing space on an empty line opens Ask AI.",sw(S.spaceAI,()=>{S.spaceAI=!S.spaceAI;saveS();renderView();return S.spaceAI},"Space for AI on an empty line")),
      row("Recent chats","Chats are kept on this device.",h("button.btn",{onclick:async()=>{if(await confirmDlg("Clear chat history?",L("Recent chats on this device will be removed."),"Clear",true)){LS.set("altnotion.chats",[]);renderSide()}}},L("Clear")))]};
  SECT.sidebar=()=>{const hide=S.hideSec||{};const t=(k,l,d)=>row(l,d,sw(!hide[k],()=>{const x={...(S.hideSec||{})};x[k]=!x[k];S.hideSec=x;saveS();renderSide();return !x[k]},l));
    return [h("h3",L("Sidebar")),h("p.setsub",L("Choose what the sidebar shows.")),t("up","Upcoming events","Dates from your databases."),t("shared","Shared","Shown as unavailable: there is no one to share with.")]};
  const NOS={notif:["Notifications",WHY_PEOPLE],mail:["Mail & Calendar",WHY_SERVER],people:["People",WHY_PEOPLE],meet:["Meeting notes","Recording and transcription need a microphone this app doesn't have. Use the Meeting notes template instead."],conn:["Connections",WHY_SERVER],mcp:["Notion MCP",WHY_SERVER],pub:["Public pages","Publishing needs a web server."],emoji:["Emoji","Custom emoji are shared with your team; the emoji picker works as usual."],dev:["Developer",WHY_SERVER],teams:["Teamspaces",WHY_PEOPLE],bill:["Upgrade plan","Everything here is free."]};
  for(const k in NOS)SECT[k]=()=>[h("h3",L(NOS[k][0])),h("p.setsub",L("Not available in this app.")),h("p",L(NOS[k][1]))];
  const NAV=[["Account",[["profile",S.who||L("Profile"),"person"],["prefs","Preferences","tune"],["notif","Notifications","inbox",1],["mail","Mail & Calendar","calendar",1]]],["Workspace",[["general","General","gear"],["people","People","person",1],["sidebar","Sidebar","side"],["import","Import","up2"]]],["Features",[["ai","Ask AI","spark"],["meet","Meeting notes","text",1],["conn","Connections","cols",1],["mcp","Notion MCP","link",1],["pub","Public pages","globe",1],["emoji","Emoji","star",1],["dev","Developer","code",1]]],["Admin",[["teams","Teamspaces","group",1]]],["Access & billing",[["bill","Upgrade plan","up2",1]]]];
  const pane=h("div.setpane");const list=h("div.setnav");let curS=SECT[start]?start:"prefs";
  const show=k=>{curS=k;pane.replaceChildren(...SECT[k]());list.querySelectorAll(".si").forEach(b=>b.classList.toggle("on",b.dataset.k===k));pane.scrollTop=0};
  for(const [g,items] of NAV){list.append(h("div.sh",L(g)));for(const [k,l,i,off] of items)list.append(h("button.si"+(off?".off":""),{"data-k":k,title:off?L(NOS[k][1]):null,onclick:()=>show(k)},ic(i),k==="profile"?h("span",{"data-no-i18n":""},l):L(l)))}
  const m=modal({cls:"settings",raw:h("div.setwrap",list,pane,h("button.ib.setx",{title:L("Close"),"aria-label":L("Close"),onclick:()=>m.close()},ic("x")))});show(curS)}
function openShortcuts(){const K=(a,b)=>[h("span",L(a)),h("span",b.split(" ").map(k=>h("kbd",{style:{marginLeft:"3px"}},k)))];const M2=MAC?"⌘":"Ctrl";const A=MAC?"⌥":"Alt";
  modal({title:"Keyboard shortcuts",body:h("div.kbd",
    K("Search or jump to a page",M2+" K"),K("Ask AI",M2+" J"),K("Ask AI on an empty line","Space"),K("New page",MAC?"⌘ N":"Ctrl Alt N"),K("Toggle sidebar",M2+" \\"),K("Go back / forward",M2+" [ "+M2+" ]"),K("Undo / Redo",M2+" Z "+M2+" ⇧ Z"),
    K("Bold / Italic / Underline",M2+" B "+M2+" I "+M2+" U"),K("Strikethrough",M2+" ⇧ S"),K("Inline code",M2+" E"),K("Add link (with text selected)",M2+" K"),
    K("Commands menu","/"),K("Mention a page or date","@"),K("Turn into text, H1–H3",M2+" "+A+" 0–3"),K("To-do, bullet, numbered, toggle, code",M2+" "+A+" 4–8"),
    K("Indent / outdent","Tab ⇧ Tab"),K("Move block up / down",M2+" ⇧ ↑ "+M2+" ⇧ ↓"),K("Duplicate block",M2+" D"),K("Select block","Esc"),K("Select all blocks",M2+" A "+M2+" A"),K("Check / uncheck to-do",M2+" Enter"),K("Open or close toggle",M2+" Enter"),
    K("Heading","# ## ###"),K("Bulleted list","- *"),K("To-do","[]"),K("Numbered list","1."),K("Toggle list",">"),K("Quote","\""),K("Divider","---"),K("Code block","```")),foot:[{label:"Done",pri:true}]})}
/* ---------- icon + cover pickers ---------- */
const EMOJI="😀 😃 😄 😁 😊 🙂 😉 😍 🤔 😎 🥳 😴 🤯 🙌 👍 👏 🙏 💪 👋 ✍️ 👀 🧠 ❤️ 🔥 ✨ ⭐ 🌟 ⚡ 💡 🎯 🎉 🏆 📌 📍 📎 🔖 📝 📄 📃 📑 📚 📖 📒 📓 📔 📕 📗 📘 📙 🗂️ 📁 📂 🗃️ 🗄️ 📅 📆 🗓️ ⏰ ⏳ ✅ ☑️ ❌ ⚠️ ❓ ❗ 💬 💭 📣 📢 🔔 🔍 🔑 🔒 🔧 🔨 ⚙️ 🧰 🧪 🔬 💻 🖥️ ⌨️ 📱 🖨️ 💾 🌐 📡 📷 🎥 🎬 🎨 🎵 🎧 🎮 🕹️ 🧩 ♟️ 🚀 ✈️ 🚗 🚲 🗺️ 🧭 🏠 🏡 🏢 🏫 🏥 🏦 🛒 💰 💳 💵 📈 📉 📊 🧾 💼 🎓 🏃 🧘 🏋️ 🚴 ⚽ 🏀 🎾 🥗 🍎 🍊 🍋 🍓 🥑 🍞 🍜 🍣 🍕 🍔 ☕ 🍵 🍺 🍷 🌱 🌿 🍀 🌳 🌲 🌵 🌸 🌻 🌈 ☀️ 🌙 ☁️ ❄️ 🌊 🐶 🐱 🐼 🦊 🦁 🐸 🐧 🐦 🦋 🐝 🐢 🐙 👶 🧒 👩 👨 👪 🤝 💍 🎁 🎂 🧳 🛏️ 🛁 🧹 🧺 🔋 🪴".split(" ");
function emojiPicker(at,onPick,canRemove){const el=h("div");
  el.append(h("div",{style:{display:"flex",gap:"4px",padding:"2px"}},h("button.mi",{style:{width:"auto"},onclick:()=>{closePops(0);onPick(EMOJI[Math.floor(Math.random()*EMOJI.length)])}},L("Random")),canRemove?h("button.mi",{style:{width:"auto"},onclick:()=>{closePops(0);onPick("")}},L("Remove")):null),
    h("div.emgrid",{"data-no-i18n":""},EMOJI.map(e=>h("button",{type:"button",onclick:()=>{closePops(0);onPick(e)}},e))));
  el.tabIndex=-1;el.addEventListener("keydown",e=>{if(e.key==="Escape"){e.stopPropagation();closePops(0)}});el.style.maxWidth="none";popover(at,el);el.focus()}
function coverPicker(at,p){const set=c=>{closePops(0);tx("Change cover",()=>{M(p.id).cover=c});renderView()};const el=h("div",{style:{width:"300px"}},
  h("div.mh",L("Gradients")),h("div.cvgrid",GRADS.map((g,i)=>h("button",{type:"button",title:L("Gradient")+" "+(i+1),style:{backgroundImage:g},onclick:()=>set({t:"grad",v:i})}))),
  h("div.mh",L("Colors")),h("div.cvgrid",COLORS.map(c=>h("button",{type:"button",title:L(cap(c)),style:{background:SOLID[c]},onclick:()=>set({t:"color",v:c})}))),
  h("div.msep"),h("button.mi",{onclick:async()=>{closePops(0);const f=await pickFile("image/png,image/jpeg,image/gif,image/webp");if(!f)return;if(!/^image\/(png|jpeg|gif|webp)$/.test(f.type)){toast(L("Choose a PNG, JPG, GIF or WebP image."));return}if(f.size>20e6){toast(L("That image is larger than 20 MB."));return}const id=await Assets.put(f,f.name);tx("Change cover",()=>{M(p.id).cover={t:"img",v:id}});renderView()}},ic("image"),L("Add an image from this computer")),
  p.cover?h("button.mi",{onclick:()=>set(null)},ic("x"),L("Remove cover")):null);
  el.tabIndex=-1;el.addEventListener("keydown",e=>{if(e.key==="Escape"){e.stopPropagation();closePops(0)}});popover(at,el,{side:"end"});el.focus()}
const cap=s=>s[0].toUpperCase()+s.slice(1);
/* ---------- version history ---------- */
async function openHistory(id){const p=P.get(id);if(!p)return;commit();await flush();const list=await Hist.list(id);
  const hl=h("div.hl"),hp=h("div.hp");let sel=null;
  const show=(v)=>{sel=v;[...hl.children].forEach(c=>c.classList.toggle("on",c._v===v));const q=v?cleanPage(JSON.parse(v.json)):p;hp.replaceChildren(h("div.ptitle",{"data-no-i18n":""},(q.icon?q.icon+" ":"")+titleOf(q)),renderStatic(q));btn.disabled=!v};
  const item=(label,v)=>{const b=h("button.mi",{onclick:()=>show(v)},h("span.ml",{"data-no-i18n":""},label));b._v=v;return b};
  hl.append(item(L("Current version"),null));for(const v of list){const d=new Date(v.ts);hl.append(item(fmtDate(ymd(d)+"T"+pad2(d.getHours())+":"+pad2(d.getMinutes())),v))}
  if(!list.length)hl.append(h("div.mh",{style:{whiteSpace:"normal"}},L("Versions are saved as you edit, about every 10 minutes.")));
  const m=modal({cls:"big",title:"Version history",raw:h("div.hist",hl,hp),foot:[{label:"Cancel"},{label:"Restore this version",pri:true,on:async mm=>{if(!sel)return;const q=cleanPage(JSON.parse(sel.json));if(!q)return;await Hist.snapshot(P.get(id));
      tx("Restore version",()=>{const cur0=M(id);cur0.title=q.title;cur0.icon=q.icon;cur0.cover=q.cover;cur0.blocks=q.blocks;if(q.props&&cur0.props)cur0.props=q.props});mm.close();refresh(true);toast(L("Version restored"),L("Undo"),undo)}}]});
  const btn=m.box.querySelector(".mfoot .pri");show(null)}
