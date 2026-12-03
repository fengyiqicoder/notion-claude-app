/* ---------- templates (original content) ---------- */
const T=(en,zh)=>ZH?zh:en;
const d0=n=>addDays(today(),n);
const TEMPLATES=[
 {em:"📝",name:"Meeting notes",desc:"Agenda, notes and action items.",ops:()=>[{op:"create_page",title:T("Meeting notes","会议记录"),icon:"📝",md:T("**Date:** "+fmtDate(today(),true)+"\n\n**Attendees:** \n\n## Agenda\n\n1. \n\n## Notes\n\n- \n\n## Decisions\n\n- \n\n## Action items\n\n- [ ] \n- [ ] ","**日期：**"+fmtDate(today())+"\n\n**参会人：**\n\n## 议程\n\n1. \n\n## 记录\n\n- \n\n## 结论\n\n- \n\n## 待办\n\n- [ ] \n- [ ] ")}]},
 {em:"✅",name:"To-do list",desc:"A simple list grouped by when.",ops:()=>[{op:"create_page",title:T("To-do list","待办清单"),icon:"✅",md:T("## Today\n\n- [ ] \n\n## This week\n\n- [ ] \n\n## Later\n\n- [ ] \n\n<aside>\n💡 Press ⌘/Ctrl + Enter to check an item off.\n</aside>","## 今天\n\n- [ ] \n\n## 本周\n\n- [ ] \n\n## 以后\n\n- [ ] \n\n<aside>\n💡 按 ⌘/Ctrl + Enter 勾掉一项。\n</aside>")}]},
 {em:"🗓️",name:"Weekly planner",desc:"One section per day, with priorities.",ops:()=>[{op:"create_page",title:T("Weekly planner","周计划"),icon:"🗓️",md:T("<aside>\n🎯 Top three for this week\n\n1. \n1. \n1. \n</aside>\n\n"+["Monday","Tuesday","Wednesday","Thursday","Friday","Weekend"].map(d=>"## "+d+"\n\n- [ ] ").join("\n\n")+"\n\n---\n\n## Notes\n\n","<aside>\n🎯 本周最重要的三件事\n\n1. \n1. \n1. \n</aside>\n\n"+["周一","周二","周三","周四","周五","周末"].map(d=>"## "+d+"\n\n- [ ] ").join("\n\n")+"\n\n---\n\n## 备注\n\n")}]},
 {em:"📓",name:"Journal",desc:"A daily entry with prompts.",ops:()=>[{op:"create_page",title:T("Journal — ","日记 — ")+fmtDate(today()),icon:"📓",md:T("## How was today?\n\n\n\n## Three good things\n\n1. \n1. \n1. \n\n## On my mind\n\n\n\n## Tomorrow\n\n- [ ] ","## 今天过得怎么样？\n\n\n\n## 三件好事\n\n1. \n1. \n1. \n\n## 在想的事\n\n\n\n## 明天\n\n- [ ] ")}]},
 {em:"🚀",name:"Project tracker",desc:"A board of tasks with status, priority and due dates.",ops:()=>[{op:"create_database",title:T("Projects","项目"),icon:"🚀",view:"board",ref:"db",properties:[{name:T("Task","任务"),type:"title"},{name:T("Status","状态"),type:"status",options:[T("Not started","未开始"),T("In progress","进行中"),T("Done","已完成")]},{name:T("Priority","优先级"),type:"select",options:[{name:T("High","高"),color:"red"},{name:T("Medium","中"),color:"yellow"},{name:T("Low","低"),color:"gray"}]},{name:T("Due","截止"),type:"date"},{name:T("Owner","负责人"),type:"person"}],
   rows:[{title:T("Write the project brief","写项目简介"),props:{[T("Status","状态")]:T("In progress","进行中"),[T("Priority","优先级")]:T("High","高"),[T("Due","截止")]:d0(2)}},{title:T("Collect feedback","收集反馈"),props:{[T("Status","状态")]:T("Not started","未开始"),[T("Priority","优先级")]:T("Medium","中"),[T("Due","截止")]:d0(6)}},{title:T("Kick-off meeting","启动会"),props:{[T("Status","状态")]:T("Done","已完成"),[T("Priority","优先级")]:T("Low","低"),[T("Due","截止")]:d0(-1)}}]},
   {op:"add_view",database:"$db",name:T("All tasks","全部任务"),type:"table",sorts:[{property:T("Due","截止"),direction:"asc"}]},{op:"add_view",database:"$db",name:T("Calendar","日历"),type:"calendar"}]},
 {em:"📚",name:"Reading list",desc:"Books and articles with status and rating.",ops:()=>[{op:"create_database",title:T("Reading list","阅读清单"),icon:"📚",view:"table",ref:"db",properties:[{name:T("Title","标题"),type:"title"},{name:T("Type","类型"),type:"select",options:[T("Book","书"),T("Article","文章"),T("Paper","论文")]},{name:T("Status","状态"),type:"status",options:[T("To read","想读"),T("Reading","在读"),T("Finished","读完")]},{name:T("Author","作者"),type:"text"},{name:T("Rating","评分"),type:"number"},{name:T("Link","链接"),type:"url"},{name:T("Finished on","读完日期"),type:"date"}],rows:[{title:T("Add your first book","添加第一本书"),props:{[T("Type","类型")]:T("Book","书"),[T("Status","状态")]:T("To read","想读")}}]},
   {op:"add_view",database:"$db",name:T("By status","按状态"),type:"board"},{op:"add_view",database:"$db",name:T("Gallery","画廊"),type:"gallery"}]},
 {em:"🌱",name:"Habit tracker",desc:"One row per day, one checkbox per habit.",ops:()=>[{op:"create_database",title:T("Habit tracker","习惯打卡"),icon:"🌱",view:"table",properties:[{name:T("Day","日期"),type:"title"},{name:T("Date","日期值"),type:"date"},{name:T("Exercise","运动"),type:"checkbox"},{name:T("Read","阅读"),type:"checkbox"},{name:T("Sleep by 11","11 点前睡"),type:"checkbox"},{name:T("Notes","备注"),type:"text"}],rows:[0,1,2,3,4,5,6].map(i=>({title:fmtDate(d0(i)),props:{[T("Date","日期值")]:d0(i)}}))}]},
 {em:"🏠",name:"Wiki home",desc:"A home page with sections and sub-pages.",ops:()=>[{op:"create_page",title:T("Wiki","知识库"),icon:"🏠",ref:"w",md:T("<aside>\n👋 This is the front door. Link the pages people ask for most.\n</aside>\n\n## Start here\n\n","<aside>\n👋 这里是入口，把最常被问到的页面链接放在这里。\n</aside>\n\n## 从这里开始\n\n")},{op:"create_page",parent:"$w",title:T("How we work","我们怎么工作"),icon:"🧭",md:T("## Principles\n\n- \n\n## Rituals\n\n- ","## 原则\n\n- \n\n## 例行安排\n\n- ")},{op:"create_page",parent:"$w",title:T("Guides","指南"),icon:"📖",md:T("Add a sub-page for each guide with /page.","用 /page 给每篇指南建一个子页面。")},{op:"create_page",parent:"$w",title:T("FAQ","常见问题"),icon:"❓",md:T("<details>\n<summary>A question people often ask</summary>\n\nThe answer goes here.\n\n</details>","<details>\n<summary>一个常被问到的问题</summary>\n\n答案写在这里。\n\n</details>")}]},
];
function useTemplate(t,parent){const refs={};const ops=t.ops();if(parent)for(const o of ops)if((o.op==="create_page"||o.op==="create_database")&&!o.parent)o.parent=parent;const {res,step}=applyOps(ops,refs,"Use template");const bad=res.find(r=>!r.ok);if(bad)console.warn(bad.text);
  for(const k in refs)delete S.view[refs[k]];const m=res[0]&&res[0].text.match(/\[([0-9a-f]{32})\]$/);refresh(true);if(m&&P.has(m[1]))go(m[1]);return step}
/* Notion's "New database" card: describe it (AI), empty, import CSV, suggested templates, more templates, link existing */
function newDbCard(parent,empty){if(typeof parent!=="string"||!P.has(parent))parent=null;let m;const ta=h("textarea",{rows:2,maxlength:2000,placeholder:L("Describe what you want to build"),"aria-label":L("Describe what you want to build")});
  const ask=()=>{const q=ta.value.trim();if(!q){ta.focus();return}m.close();if(!sample){toast(NOAI());return}aiRun("Create a database"+(parent?" inside the page “"+titleOf(P.get(parent))+"” (id "+parent+", use it as parent)":" at the top level")+" for: "+q+"\nChoose sensible properties and views, add 3-5 realistic example rows, and give it a fitting icon. Use create_database in one apply call.")};
  ta.addEventListener("keydown",e=>{if(e.isComposing||e.keyCode===229)return;if(e.key==="Enter"&&!e.shiftKey&&(!S.enterNewline||mod(e))){e.preventDefault();ask()}e.stopPropagation()});
  const tasks={em:"✅",name:"Tasks Tracker",desc:"Tasks with status and due date.",ops:()=>[{op:"create_database",title:T("Tasks","任务"),icon:"✅",view:"table",properties:[{name:T("Task","任务"),type:"title"},{name:T("Status","状态"),type:"status",options:[T("Not started","未开始"),T("In progress","进行中"),T("Done","已完成")]},{name:T("Due","截止"),type:"date"}],rows:[{title:T("First task","第一个任务")}]}]};
  /* Notion's four suggestions, in its order; contents are our own */
  const D=n=>{const d=new Date();d.setDate(d.getDate()+n);return d.toISOString().slice(0,10)};
  const docs={em:"📄",name:"Document Hub",desc:"Docs with category and owner, in one place.",ops:()=>[{op:"create_database",title:T("Docs","文档"),icon:"📄",view:"table",properties:[{name:T("Name","名称"),type:"title"},{name:T("Category","类别"),type:"select",options:[T("Guide","指南"),T("Reference","参考"),T("Policy","制度")]},{name:T("Owner","负责人"),type:"person"}],rows:[{title:T("Getting started","入门"),props:{[T("Category","类别")]:T("Guide","指南")}}]}]};
  const meets={em:"📅",name:"Meeting Notes",desc:"One page per meeting, with date and type.",ops:()=>[{op:"create_database",title:T("Meetings","会议"),icon:"📅",view:"table",properties:[{name:T("Name","名称"),type:"title"},{name:T("Date","日期"),type:"date"},{name:T("Type","类型"),type:"select",options:[T("Standup","站会"),T("1:1","一对一"),T("Planning","计划")]},{name:T("Attendees","参会人"),type:"person"}],rows:[{title:T("Weekly planning","每周计划会"),props:{[T("Date","日期")]:D(0),[T("Type","类型")]:T("Planning","计划")}}]}]};
  const sug=[tasks,{...TEMPLATES[4],name:"Projects"},docs,meets];
  const item=(icon,label,fn,hint)=>h("button.mi",{type:"button",onclick:()=>{m.close();fn()}},typeof icon==="string"&&icon.length<=2?h("span.em",{"data-no-i18n":""},icon):ic(icon),h("span.ml",L(label),hint?h("small",L(hint)):null));
  m=modal({title:"New database",cls:"ndb",body:h("div",h("div.ndbask",ic("spark"),ta,h("button.send",{type:"button",title:L("Send"),"aria-label":L("Send"),onclick:ask},ic("send"))),
    h("div.ndblist",item("table","New empty data source",empty),item("up2","Import CSV",()=>openImport()),h("div.mh",L("Suggested")),...sug.map(t=>item(t.em,t.name,()=>{useTemplate(t,parent);toast(L("Template added"),L("Undo"),undo)},t.desc)),
      item("tpl","More templates",()=>openTemplates(parent)),item("link","Link to existing data source",()=>pickPage({title:"Link to page"}).then(id=>{if(!id)return;if(parent){tx("Link database",()=>{M(parent).blocks.push(mkBlock("link",{page:id}))});refresh(true)}else go(id)})))),focus:ta})}
function openTemplates(parent){if(typeof parent!=="string")parent=null;const grid=h("div.tplgrid");let m;for(const t of TEMPLATES)grid.append(h("button.tpl",{onclick:()=>{m.close();useTemplate(t,parent&&P.has(parent)?parent:null);toast(L("Template added"),L("Undo"),undo)}},h("div.te",{"data-no-i18n":""},t.em),h("b",L(t.name)),h("small",L(t.desc))));
  m=modal({title:"Templates",cls:"big",body:h("div",h("p",{style:{color:"var(--mut)",margin:"0 0 4px"}},L("Pick one to add it to your workspace. You can also ask Claude to build a page or database from a description.")),grid),foot:[{label:"Close"}]})}
/* first launch: an original "Welcome" starter page with the same purpose and structure as Notion's */
function welcomeMd(){const K=MAC?"⌘":"Ctrl+";return T(
"<aside>\n🗂️ **This is your workspace.** Notes, docs, task lists and databases live together here, with Claude ready when you want it. Everything is saved on this device, and nothing is uploaded.\n\nThis page takes you through the basics in a few minutes. Tick each step off as you go. Stuck at any point? Click Ask Claude at the top right and ask.\n</aside>\n\n"+
"## Get going in a few steps\n\n"+
"- [ ] **Make a page.**\n    A page can be a two-line note or a whole project plan, and pages can hold other pages. Click **New page** in the sidebar, press "+K+(MAC?"N":"Alt+N")+", or type `/page` on any line.\n"+
"- [ ] **Build with blocks.**\n    Every paragraph, heading, to-do, image and table on a page is a block. Hover a block and drag the ⋮⋮ handle to move it; click the handle for colours, \"Turn into\" and more.\n"+
"- [ ] **Type `/` for the commands menu.**\n    On an empty line, type `/` and pick a heading, to-do, toggle, callout, code, table or sub-page. Markdown works too: `#` heading, `-` list, `[]` to-do, `>` toggle.\n"+
"- [ ] **Track things in a database.**\n    A database is a set of pages with properties, shown as a table, board, list, calendar or gallery. Type `/table`, or start from **Templates** in the sidebar.\n"+
"- [ ] **Ask Claude.**\n    Type `/ai` on an empty line, or click **Ask Claude** on a new page, and say what to write. Select text and choose **Ask Claude** to improve, shorten or translate it. Press "+K+"J for a chat that can search and change your pages. You review every result before it stays.\n"+
"- [ ] **Bring your Notion pages.**\n    In Notion, open Settings → Export all workspace content (Markdown & CSV), then choose **Import** in the sidebar and drop the zip here. Pages, databases and images come across in one step.\n\n"+
"## Good to know\n\n"+
"- "+K+"K searches every page, and anything that isn't a page title becomes a question for Claude.\n- Pages you delete go to **Trash** in the sidebar until you empty it.\n- Settings → **Download backup** saves a copy of everything to move to another computer.\n\n",
"<aside>\n🗂️ **这是你的工作空间。**笔记、文档、待办清单和数据库都放在一起，需要时 Claude 随时帮忙。所有内容都保存在这台设备上，不会上传。\n\n这一页带你几分钟上手，每完成一步就勾掉一项。随时卡住了，就点右上角的“问 Claude”问一问。\n</aside>\n\n"+
"## 几步就能上手\n\n"+
"- [ ] **新建一个页面。**\n    页面可以是两行笔记，也可以是整个项目计划，页面里还能放页面。点侧边栏的**新页面**，按 "+K+(MAC?"N":"Alt+N")+"，或在任意一行输入 `/页面`。\n"+
"- [ ] **用区块搭内容。**\n    页面上每一段文字、标题、待办、图片和表格都是一个区块。鼠标移到区块上，拖动 ⋮⋮ 手柄就能移动；点一下手柄可以改颜色、“转换成”别的类型等。\n"+
"- [ ] **输入 `/` 打开命令菜单。**\n    在空行输入 `/`，选择标题、待办、折叠列表、标注、代码、表格或子页面。也支持 Markdown：`#` 标题，`-` 列表，`[]` 待办，`>` 折叠列表。\n"+
"- [ ] **用数据库管理事情。**\n    数据库是一组带属性的页面，可以用表格、看板、列表、日历或画廊来看。输入 `/表格`，或从侧边栏的**模板**开始。\n"+
"- [ ] **问 Claude。**\n    在空行输入 `/ai`，或在新页面点**问 Claude**，说出想写什么。选中文字后点**问 Claude**，可以改进、缩短或翻译。按 "+K+"J 打开对话，Claude 能搜索和修改你的页面。每个结果都要你确认后才会保留。\n"+
"- [ ] **把 Notion 里的页面搬过来。**\n    在 Notion 里打开 设置 → 导出所有工作空间内容（Markdown 和 CSV），再点侧边栏的**导入**，把 zip 拖进来。页面、数据库和图片一步到位。\n\n"+
"## 小贴士\n\n"+
"- "+K+"K 可以搜索所有页面；不是页面标题的内容，会变成问 Claude 的问题。\n- 删除的页面会进侧边栏的**垃圾箱**，清空前都能找回。\n- 设置 → **下载备份** 可以把所有内容存一份，换电脑时用。\n\n")}
function seedWelcome(){const refs={};const {res}=applyOps([{op:"create_page",title:T("Welcome to Notion AI Alt","欢迎使用 Notion AI 替代"),icon:"👋",ref:"w",md:welcomeMd()}],refs,"Welcome");
  UNDO.length=0;REDO.length=0;const id=refs.w;if(!id||!P.has(id))return null;const pg=P.get(id);const last=pg.blocks[pg.blocks.length-1];if(!last||last.type!=="text"||last.html){tx("New block",()=>{M(id).blocks.push(mkBlock("text"))});UNDO.length=0}
  return id}
function seedWorkspace(){let id=[...P.values()].find(p=>p.icon==="👋"&&!inTrash(p)&&!p.parent);id=id?id.id:seedWelcome();useTemplate(TEMPLATES[4]);useTemplate(TEMPLATES[0]);UNDO.length=0;if(id&&P.has(id)){tx("Favorite",()=>{M(id).fav=true});UNDO.length=0;go(id)}}
/* ---------- global keys ---------- */
document.addEventListener("keydown",e=>{const m=mod(e);const t=e.target;const inField=t&&(t.tagName==="INPUT"||t.tagName==="TEXTAREA"||t.tagName==="SELECT")&&t.id!=="selsink";const k=e.key.toLowerCase();
  if(e.key==="Escape"){if(POPS.length){closePops(0);e.preventDefault();return}/* focus can leave a dialog (its list re-rendered under the click): Esc still closes the top dialog */if(MODALS.length&&!MODALS[MODALS.length-1].o.sticky){e.preventDefault();MODALS[MODALS.length-1].close();return}if(aibar){if(aibar.phase==="writing"||aibar.phase==="review"){if(!aibar.el.contains(e.target))aibar.el.dispatchEvent(new KeyboardEvent("keydown",{key:"Escape",bubbles:true,cancelable:true}));return}closeAIBar();return}if(selBlocks.size){clearSel();return}if(innerWidth<760&&S.side){toggleSide();return}return}
  if(e.key==="Tab"&&e.ctrlKey&&!e.metaKey&&!e.altKey){e.preventDefault();cycleTab(e.shiftKey?-1:1);return}
  if(!m)return;
  if(k==="k"||k==="p"&&!e.shiftKey){e.preventDefault();if(MODALS.length)return;openSearch();return}
  if(k==="j"){e.preventDefault();if(MODALS.length){const top=MODALS[MODALS.length-1];if(top.o.peek&&MODALS.length===1)top.close();else return}closePops(0);const blk=t.closest&&t.closest(".pbody .blk");const page=curPage();
    /* owner rule: ⌘J / Ctrl+J opens the chat beside the page; it already knows the page and the selection (inline AI stays on Edit with AI, /ai, the chip and the block menu) */
    if(cur!=="home"){if(S.ai&&document.activeElement&&document.activeElement.closest("#ai"))closeAI();else openAI(true);renderTop();return}
    newChat();if(HM==="chat")renderAI();else go("chat");const ta=$("#aiin textarea");ta&&ta.focus();return}
  if(e.key==="\\"){e.preventDefault();toggleSide();return}
  if(k==="t"&&!e.altKey){e.preventDefault();if(e.shiftKey)reopenTab();else openTab("home");return}
  if(k==="w"&&!e.shiftKey&&!e.altKey){e.preventDefault();closeTab(S.tab);return}
  if(e.code==="KeyL"&&e.altKey&&cur!=="home"){e.preventDefault();copyLink(P.get(cur));return}
  if(inField)return;
  if(k==="z"){e.preventDefault();e.shiftKey?redo():undo();return}
  if(k==="y"){e.preventDefault();redo();return}
  if(e.key==="["){e.preventDefault();navBack(-1);return}
  if(e.key==="]"){e.preventDefault();navBack(1);return}
  if(k==="n"&&(MAC||e.altKey)){e.preventDefault();const n=createPage({});go(n.id,{focusTitle:true});return}
  if(k==="l"&&e.shiftKey){e.preventDefault();const dark=S.theme==="dark"||(S.theme==="auto"&&matchMedia("(prefers-color-scheme: dark)").matches);S.theme=dark?"light":"dark";saveS();applyTheme();return}
  if(k==="d"&&!e.shiftKey&&cur!=="home"&&!(t.closest&&t.closest(".pbody"))&&!t.isContentEditable){e.preventDefault();const c=duplicatePage(cur);if(c){go(c.id);toast(L("Page duplicated"))}return}
  /* Notion ⌘⇧U / Ctrl+Shift+U: go up to the parent page */
  if(k==="u"&&e.shiftKey&&cur!=="home"&&!(t.isContentEditable&&!getSelection().isCollapsed)){const p=P.get(cur);if(p&&p.parent&&P.has(p.parent)){e.preventDefault();go(p.parent)}return}
  if(k==="p"&&e.shiftKey&&cur!=="home"){e.preventDefault();const p=P.get(cur);pickPage({title:"Move page to",exclude:p.id,allowRoot:true,noDb:p.kind==="db"}).then(tg=>{if(tg===undefined)return;if(!movePage(p.id,tg))toast(L("Can't move a page into itself."));refresh(true)})}});
document.addEventListener("input",e=>{const g=$(".gsw");if(g&&e.target&&e.target.closest&&e.target.closest(".pbody"))g.remove()});
/* the bottom-right AI bubble is removed: the top-right Ask Claude entry replaces it */$("#aifab").remove();document.body.append(Object.assign(document.createElement("i"),{id:"aifab",hidden:true}));
addEventListener("dragover",e=>{if(e.dataTransfer&&[...e.dataTransfer.types].includes("Files"))e.preventDefault()});
addEventListener("drop",e=>{if(e.defaultPrevented||!e.dataTransfer||!e.dataTransfer.files.length)return;e.preventDefault();importFiles(e.dataTransfer.files)});
const _go=go;go=function(id,o){_go(id,o);if(!(cur==="home"&&HM==="chat"))renderAI()};
/* the maintainer step data/icons/apply_dock_icons.py adds dockIconArt() (the app icon); without it fall back to the drawn icon */
if(typeof dockIconArt!=="function")var dockIconArt=()=>Promise.resolve(dockIcon());
function dockIcon(){const c=document.createElement("canvas");c.width=c.height=256;const x=c.getContext("2d");const r=(X,Y,W,H,R)=>{x.beginPath();x.moveTo(X+R,Y);x.arcTo(X+W,Y,X+W,Y+H,R);x.arcTo(X+W,Y+H,X,Y+H,R);x.arcTo(X,Y+H,X,Y,R);x.arcTo(X,Y,X+W,Y,R);x.closePath()};
  x.shadowColor="rgba(0,0,0,.25)";x.shadowBlur=14;x.shadowOffsetY=6;r(28,24,200,200,46);x.fillStyle="#fbfaf8";x.fill();x.shadowColor="transparent";x.lineWidth=7;x.strokeStyle="#2f2e2b";r(72,62,112,132,14);x.fillStyle="#fff";x.fill();x.stroke();
  x.lineCap="round";x.lineWidth=9;for(const [y,w] of [[98,64],[124,48],[150,58]]){x.beginPath();x.moveTo(94,y);x.lineTo(94+w,y);x.stroke()}
  x.fillStyle="#9065b0";const s=(cx,cy,R)=>{x.beginPath();x.moveTo(cx,cy-R);x.quadraticCurveTo(cx+R*.18,cy-R*.18,cx+R,cy);x.quadraticCurveTo(cx+R*.18,cy+R*.18,cx,cy+R);x.quadraticCurveTo(cx-R*.18,cy+R*.18,cx-R,cy);x.quadraticCurveTo(cx-R*.18,cy-R*.18,cx,cy-R);x.fill()};s(178,176,34);s(208,134,14);return c.toDataURL("image/png")}
/* ---------- start ---------- */
(async function init(){refresh(true);
  const ok=await Store.open();
  if(ok){try{const rows=await Store.all("pages");for(const r of rows){const p=cleanPage(r);if(p){P.set(p.id,p);setBase(r)}}}catch{Store.ok=false}}
  replayJournals();
  if(!Store.ok)storageFail();
  KIDS=null;{const k=S.openOn==="home"?"home":(S.tabs[S.tab]||S.last);if(MODES.has(k)){HM=k;cur="home"}else cur=k&&P.has(k)?k:"home";NAV.push(curKey());navI=0;S.tabs[S.tab]=curKey()}if(innerWidth<760)S.side=false;if(innerWidth<1100)S.ai=false;refresh(true);renderAI();
  window.__ready=true;
  if(!P.size&&!S.onboard){S.onboard=true;saveS();const id=seedWelcome();if(id){S.tabs=["home",id];S.tab=1;NAV.length=0;navI=-1;go(id)}}
  const use=window.claude&&window.claude.use?n=>window.claude.use(n).catch(()=>null):async()=>null;
  use("downloads").then(d=>{downloads=d||null});
  use("sample").then(async s=>{sample=s||null;if(sample){try{const lim=await sample.limits();toolsOK=!!(lim&&lim.tools)}catch{toolsOK=false}}window.__aiReady=true});
  use("desktop").then(async d=>{desktop=d||null;if(!d)return;
    if(d.tray){document.body.classList.add("app");try{dockIconArt().then(u=>d.app.dock.setIcon(u)).catch(()=>{})}catch{}try{d.window.setOptions({titleBarStyle:"hiddenInset",dragHeight:8,width:1280,height:840,minWidth:420,minHeight:480}).catch(()=>{})}catch{}}})
})();
setInterval(()=>{if(!document.hidden&&cur!=="home"&&!TX)renderTopTime()},60000);
function renderTopTime(){const e=$("#edited"),p=curPage();if(e&&p&&!inTrash(p))e.textContent=Lf("Edited {t}",{t:ago(p.updated)})}
