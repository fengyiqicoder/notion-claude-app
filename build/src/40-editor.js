/* ---------- page view + block editor ---------- */
const selBlocks=new Set();let selAnchor=null;
/* Notion's "Turn into" order */
const TURNK=["text","h1","h2","h3","page","bul","num","todo","toggle","code","quote","callout"];
const BT={text:["Text","text","Just start writing with plain text."],h1:["Heading 1","hash","Big section heading."],h2:["Heading 2","hash","Medium section heading."],h3:["Heading 3","hash","Small section heading."],
  bul:["Bulleted list","list","Create a simple bulleted list."],num:["Numbered list","num","Create a list with numbering."],todo:["To-do list","chk","Track tasks with a to-do list."],toggle:["Toggle list","toggle","Toggles can hide and show content inside."],
  quote:["Quote","quote","Capture a quote."],callout:["Callout","bulb","Make writing stand out."],code:["Code","code","Capture a code snippet."]};
const PH={text:"Press / to insert blocks",h1:"Heading 1",h2:"Heading 2",h3:"Heading 3",bul:"List",num:"List",todo:"To-do",toggle:"Toggle",quote:"Empty quote",callout:"Type something…"};
const CODELANGS=["","Plain text","Bash","C","C++","C#","CSS","Go","HTML","Java","JavaScript","JSON","Kotlin","Markdown","PHP","Python","Ruby","Rust","SQL","Swift","TypeScript","YAML"];
const NOKIDS=new Set(["h1","h2","h3","div","code","table","image","file","page","link","db","columns"]);
const curPage=()=>cur==="home"?null:P.get(cur);
function captureFocus(){const a=document.activeElement;if(!a||!a.closest)return null;if(a.classList.contains("ptitle"))return {title:true,off:caretOffset(a)};const blk=a.closest(".blk");if(!blk||!a.isContentEditable)return null;
  const td=a.closest("td");return {id:blk.dataset.id,off:caretOffset(a),cell:td?[td.parentNode.rowIndex,td.cellIndex]:null,cap:a.classList.contains("bcap")}}
function restoreFocus(f){if(!f)return;if(f.title){const t=$(".ptitle");if(t){t.focus();setCaret(t,f.off)}return}focusBlock(f.id,f.off,f)}
function renderView(){const v=$("#view");const keep=captureFocus();const sc=$("#scroll").scrollTop;hideFmt();
  if(cur==="home"||!P.has(cur)){cur="home";if(aibar)closeAIBar();document.body.classList.toggle("chatmode",HM==="chat");if(HM==="chat")renderAI();else if(HM==="library")renderLibrary(v);else renderHome(v);return}
  const p=P.get(cur);const ro=p.locked||inTrash(p);const isDb=p.kind==="db";
  const root=h("div.page"+(p.cover?".hascover":"")+(p.font?".f-"+p.font:"")+(p.small?".small":"")+(ro?".locked":""));
  if(p.cover){const c=h("div.cover");coverStyle(c,p.cover);if(!ro)c.append(h("div.cv-act",h("button",{onclick:e=>coverPicker(e.currentTarget,p)},L("Change cover")),h("button",{onclick:()=>{tx("Change cover",()=>{M(p.id).cover=null});renderView()}},L("Remove"))));root.append(c)}
  const pw=h("div.pw"+(isDb?".dbp":"")+(p.wide?".wide":""));
  if(inTrash(p)){pw.append(h("div",{style:{background:"var(--b-red)",padding:"8px 12px",borderRadius:"6px",margin:"12px 0 0 44px",display:"flex",gap:"10px",alignItems:"center"}},h("span",{style:{flex:"1"}},L("This page is in Trash.")),h("button.btn",{onclick:()=>{restorePage(pathOf(p.id).find(x=>x.trashed).id);toast(L("Page restored"))}},L("Restore"))))}
  const head=h("div.phead"+(p.icon?"":".noicon"));
  if(p.icon)head.append(h("div.picon",{role:"button",tabindex:"0","data-no-i18n":"",title:L("Change icon"),onclick:e=>{if(!ro)emojiPicker(e.currentTarget,em=>{tx("Change icon",()=>{M(p.id).icon=em});refresh(true)},true)}},p.icon));
  if(!ro)head.append(h("div.pctl",p.icon?null:h("button",{onclick:()=>{tx("Add icon",()=>{M(p.id).icon=EMOJI[Math.floor(Math.random()*EMOJI.length)]});refresh(true)}},ic("spark"),L("Add icon")),
    p.cover?null:h("button",{onclick:()=>{tx("Add cover",()=>{M(p.id).cover={t:"grad",v:Math.floor(Math.random()*GRADS.length)}});renderView()}},ic("image"),L("Add cover"))));
  const title=h("div.ptitle",{contenteditable:ro?"false":"plaintext-only",spellcheck:true,"data-ph":L(isDb?"Untitled":"New page"),role:"textbox","aria-label":L("Page title")});title.textContent=p.title;
  title.addEventListener("input",()=>{if(title.innerHTML==="<br>")title.textContent="";typing(p.id);const pp=P.get(p.id);pp.title=title.textContent.replace(/\n/g," ").slice(0,2000);clearTimeout(title._t);title._t=setTimeout(()=>{refresh()},200)});
  title.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key==="ArrowDown"){if(isDb){if(e.key==="Enter")e.preventDefault();return}e.preventDefault();
      if(e.key==="Enter"){let first=p.blocks[0];if(!first||!(first.type==="text"&&!first.html)){first=mkBlock("text");tx("New block",()=>{M(p.id).blocks.unshift(first)});renderView()}focusBlock(first.id,0)}
      else{const el=$(".pbody .bt,.pbody pre");if(el){el.focus();setCaret(el,0)}}}});
  title.addEventListener("paste",e=>{e.preventDefault();document.execCommand("insertText",false,(e.clipboardData.getData("text/plain")||"").replace(/\s*\n\s*/g," "))});
  head.append(title);pw.append(head);
  if(isRow(p)&&!isDb)pw.append(renderRowProps(P.get(p.parent),p,ro));
  if(isDb){const box=h("div",{style:{paddingLeft:"0"}});head.style.paddingLeft="0";pw.append(box);renderDb(p,box,{ro})}
  else{const body=h("div.pbody",{"data-page":p.id});body.append(renderBlocks(p.blocks,p,ro));pw.append(body);if(!ro){wireEditor(body);body.addEventListener("mousedown",e=>{if(e.target!==body||e.button!==0)return;const lastEl=body.lastElementChild;if(lastEl&&e.clientY<lastEl.getBoundingClientRect().bottom)return;e.preventDefault();clearSel();const pg=P.get(p.id);const last=pg.blocks[pg.blocks.length-1];if(last&&last.type==="text"&&!last.html&&!(last.children&&last.children.length)){focusBlock(last.id,0);return}const nb=mkBlock("text");tx("New block",()=>{M(p.id).blocks.push(nb)});renderView();focusBlock(nb.id,0)})}}
  if(!ro&&!isDb&&isBlankPage(p))pw.append(isRow(p)?h("div.rowhint",L("Press Enter to continue with an empty page, or use a template from the New ▾ menu.")):getStarted(p));
  root.append(pw);v.replaceChildren(root);markSel();if(aibar)reattachAIBar();$("#scroll").scrollTop=sc;if(!(aibar&&aibar.el.contains(document.activeElement)))restoreFocus(keep)}
function isBlankPage(p){const b=p.blocks;return !b.length||(b.length===1&&b[0].type==="text"&&!b[0].html&&!(b[0].children&&b[0].children.length))}
/* Notion's "Get started with" row on an empty page, mapped to what exists here */
function getStarted(p){const first=()=>{let b=P.get(p.id).blocks[0];if(!b){b=mkBlock("text");tx("New block",()=>{M(p.id).blocks.push(b)});renderView()}return b};
  const chip=(icon,label,fn)=>h("button.chip",{type:"button",onclick:fn},ic(icon),L(label));
  return h("div.gsw",h("span.lbl",L("Get started with")),
    sample?chip("spark","Ask Claude",()=>{const b=first();focusBlock(b.id,0);openAIBar(b.id)}):null,
    chip("table","Database",()=>newDbCard(p.id,()=>{const b=first();let d;tx("New database",()=>{const pg=M(p.id);d=makeDb(pg.id,"table",L("New database"));const ff=findBlock(pg,b.id);const nb=mkBlock("db",{page:d.id});if(ff)ff.arr.splice(ff.i,1,nb);else pg.blocks.push(nb)});refresh(true)})),
    chip("tpl","Templates",()=>openTemplates(p.id)),
    /* Notion's row ends with "…"; the extras live there */
    h("button.chip.more",{type:"button",title:L("More"),"aria-label":L("More"),"aria-haspopup":"menu",onclick:e=>menu(e.currentTarget,[{label:"Meeting notes",icon:"text",hint:"Agenda, notes and action items.",on:()=>fillMeetingNotes(p.id)},{label:"Import",icon:"up2",on:()=>openImport()}])},ic("dots")))}
/* fill an empty page with the meeting notes template (empty-page "…" menu, sidebar New page › Meeting notes / Meetings) */
function fillMeetingNotes(pid){const md=TEMPLATES[0].ops()[0].md;const bs=aiBlocks(md);tx("Meeting notes",()=>{const pg=M(pid);pg.blocks=bs;if(!pg.title)pg.title=T("Meeting notes","会议记录")+" "+fmtDate(today());if(!pg.icon)pg.icon="📝"});refresh(true);bs[0]&&focusBlock(bs[0].id,"end")}
function renderStatic(p){const body=h("div.pbody");body.append(renderBlocks(p.blocks,p,true));return h("div"+(p.font?".f-"+p.font:"")+(p.small?".small":""),body)}
function renderBlocks(arr,page,ro){const f=document.createDocumentFragment();for(const b of arr)f.append(renderBlock(b,page,ro));return f}
function gutter(){return h("div.gut",{contenteditable:"false"},h("button.ga",{tabindex:"-1",title:L("Click to add a block below"),"aria-label":L("Add block")},ic("plus")),h("button.gh",{tabindex:"-1",title:L("Drag to move. Click to open menu."),"aria-label":L("Block menu")},ic("drag")))}
function renderBlock(b,page,ro){const el=h("div.blk",{"data-id":b.id,"data-type":b.type});if(b.color)el.setAttribute("data-c",b.color);const row=h("div.brow");if(!ro)row.append(gutter());el.append(row);
  const ce=ro?"false":"true";
  if(TEXTY.has(b.type)){
    if(b.type==="todo"){el.classList.toggle("done",!!b.checked);row.append(h("div.mk",{contenteditable:"false"},h("button.cb"+(b.checked?".on":""),{role:"checkbox","aria-checked":b.checked?"true":"false","aria-label":L("To-do"),tabindex:"-1"},ic("check"))))}
    else if(b.type==="toggle"){el.classList.toggle("open",!!b.open);row.append(h("div.mk",{contenteditable:"false"},h("button.tg",{"aria-label":L("Open or close toggle"),tabindex:"-1"},ic("toggle"))))}
    else if(b.type==="callout")row.append(h("div.mk",{contenteditable:"false","data-no-i18n":"",role:"button",title:L("Change icon")},b.icon||"💡"));
    else if(b.type==="bul"||b.type==="num")row.append(h("div.mk",{contenteditable:"false"}));
    const bt=h("div.bt",{contenteditable:ce,spellcheck:true,"data-ph":L(b.type==="text"&&S.spaceAI&&sample?"Press 'space' for Claude or '/' for commands…":(PH[b.type]||"")),"data-no-i18n":""});setInline(bt,b.html);row.append(bt);
    if(b.type==="toggle"&&!(b.children&&b.children.length)&&!ro){const k=h("div.kids");k.append(h("button.tnone",{style:{paddingLeft:"4px"},"data-empty-toggle":""},L("Empty toggle. Click to add a block.")));el.append(k)}}
  else if(b.type==="div")row.append(h("hr"));
  else if(b.type==="code"){const sel=h("select",{"aria-label":L("Language"),disabled:ro},CODELANGS.map(l=>h("option",{value:l,"data-no-i18n":""},l||L("Language"))));const known=CODELANGS.find(l=>l.toLowerCase()===String(b.lang||"").toLowerCase());if(b.lang&&!known)sel.append(h("option",{value:b.lang,"data-no-i18n":""},b.lang));sel.value=known||b.lang||"";
    row.append(h("div.codebar",{contenteditable:"false"},sel,h("button",{"data-copy-code":""},L("Copy"))));const pre=h("pre",{contenteditable:ro?"false":"plaintext-only",spellcheck:false,"data-no-i18n":""});pre.textContent=(b.text||"")+(/\n$/.test(b.text||"")?"\n":"");row.append(pre)}
  else if(b.type==="table"){const t=h("table.stbl"+(b.header?".hdr":""),{"data-no-i18n":""});b.rows.forEach(r=>{const tr=h("tr");r.forEach(c=>{const td=h("td",{contenteditable:ce});setInline(td,c);tr.append(td)});t.append(tr)});
    row.append(h("div.bx",h("div.stw",t),ro?null:h("div.stadd",{contenteditable:"false"},h("button",{"data-tadd":"row"},"+ "+L("Row")),h("button",{"data-tadd":"col"},"+ "+L("Column")))))}
  else if(b.type==="image"){const bx=h("div.bx");if(b.asset){const img=h("img.bimg",{alt:b.name||"",draggable:"false"});Assets.url(b.asset).then(u=>{if(u)img.src=u;else img.replaceWith(h("div.bph",ic("image"),L("Image not found")))});bx.append(img);
      const cap=h("div.bcap",{contenteditable:ce,"data-ph":L("Write a caption…"),"data-no-i18n":""});setInline(cap,b.cap);if(b.cap||!ro)bx.append(cap)}
    else bx.append(h("div.bph",{role:"button","data-pick-image":""},ic("image"),L("Add an image")));row.append(bx)}
  else if(b.type==="file")row.append(h("div.bph",{role:"button","data-file":b.asset||""},ic("file"),U(b.name||L("File"))));
  else if(b.type==="page"||b.type==="link"){const q=P.get(b.page);const ok=q&&!inTrash(q);row.append(h("a.bpage",{role:"link","data-go":ok?b.page:"",style:ok?null:{color:"var(--faint)"}},h("span.pi",ok?pageIcon(q):ic("page")),b.type==="link"?ic("arrow","arrow"):null,ok?U(titleOf(q),"pt"):h("span.pt",L("Page not found"))))}
  else if(b.type==="db"){const q=P.get(b.page);const box=h("div.dbinline");if(q&&q.kind==="db"&&!inTrash(q)){box.append(h("div.dbtitle",h("a",{"data-go":q.id,"data-no-i18n":""},(q.icon?q.icon+" ":"")+titleOf(q))));const inner=h("div");box.append(inner);renderDb(q,inner,{ro,inline:true})}else box.append(h("div.bph",ic("table"),L("Database not found")));row.append(box)}
  else if(b.type==="columns"){const cols=h("div.cols");for(const c of b.children||[]){const ce2=h("div.col.blk",{"data-id":c.id,"data-type":"column"});ce2.append(renderBlocks(c.children||[],page,ro));cols.append(ce2)}row.append(cols)}
  if(b.type!=="columns"&&b.children&&b.children.length){const k=h("div.kids");k.append(renderBlocks(b.children,page,ro));el.append(k)}
  return el}
/* ----- caret helpers ----- */
function caretOffset(el){const s=getSelection();if(!s.rangeCount||!el.contains(s.focusNode))return 0;const r=document.createRange();r.selectNodeContents(el);r.setEnd(s.focusNode,s.focusOffset);return r.toString().length}
function setCaret(el,off){const s=getSelection(),r=document.createRange();if(off==="end"||off==null&&false){r.selectNodeContents(el);r.collapse(false)}else{let n=off|0;const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);let node,done=false;
    while((node=w.nextNode())){if(node.parentElement.closest("[contenteditable=false]")&&node.parentElement!==el){n-=node.nodeValue.length;continue}if(n<=node.nodeValue.length){r.setStart(node,Math.max(0,n));done=true;break}n-=node.nodeValue.length}
    if(!done){r.selectNodeContents(el);r.collapse(off<=0)}else r.collapse(true)}
  s.removeAllRanges();s.addRange(r)}
function edgeFrag(el,before){const s=getSelection();if(!s.rangeCount)return null;const c=s.getRangeAt(0);const r=document.createRange();r.selectNodeContents(el);if(before)r.setEnd(c.startContainer,c.startOffset);else r.setStart(c.endContainer,c.endOffset);return r.cloneContents()}
const fragEmpty=f=>!f||(!f.textContent&&!f.querySelector("br,a,time"));
const atStart=el=>getSelection().isCollapsed&&fragEmpty(edgeFrag(el,true));
const atEnd=el=>getSelection().isCollapsed&&fragEmpty(edgeFrag(el,false));
function fragHtml(f){const d=h("div");d.append(f);return cleanInline(d.innerHTML)}
function caretRect(el){const s=getSelection();if(s.rangeCount){const r=s.getRangeAt(0).cloneRange();r.collapse(s.focusNode===r.startContainer&&s.focusOffset===r.startOffset);const rs=r.getClientRects();if(rs.length)return rs[0];}return null}
function editableOf(blkEl){return blkEl&&blkEl.querySelector(":scope>.brow>.bt,:scope>.brow>pre,:scope>.brow td,:scope>.brow .bcap")}
function focusBlock(id,pos,o){const el=document.querySelector('.blk[data-id="'+id+'"]');if(!el)return false;let t=editableOf(el);if(o&&o.cell){const c=el.querySelector(".stbl");const td=c&&c.rows[o.cell[0]]&&c.rows[o.cell[0]].cells[o.cell[1]];if(td)t=td}if(o&&o.cap)t=el.querySelector(".bcap")||t;
  if(!t||t.contentEditable==="false"){selectBlocks([id]);return false}clearSel();t.focus({preventScroll:false});setCaret(t,pos==null?"end":pos);return true}
const flatBlocks=()=>$$(".pbody .blk").filter(e=>e.dataset.type!=="columns"&&e.dataset.type!=="column"&&e.offsetParent!==null&&!e.closest(".dbinline .blk"));
function neighbor(id,d){const all=flatBlocks();const i=all.findIndex(e=>e.dataset.id===id);return i<0?null:all[i+d]||null}
/* ----- typing transaction ----- */
function typing(pageId){if(!TX||TX.typing!==pageId){begin("Typing");TX.typing=pageId;M(pageId)}else{const p=P.get(pageId);p.updated=Date.now();dirty.add(pageId)}clearTimeout(typeT);typeT=setTimeout(()=>{commit();renderTop()},900)}
/* Chrome turns Enter/insertText("\n") in a plaintext-only <pre> into <br>; textContent drops those, so read line breaks explicitly (re-check 2026-12-02: code lost its newlines) */
function preText(el){let s="";const w=n=>{for(const c of n.childNodes){if(c.nodeType===3)s+=c.data;else if(c.nodeName==="BR")s+="\n";else if(c.nodeType===1){if(/^(DIV|P)$/.test(c.nodeName)&&s&&!s.endsWith("\n"))s+="\n";w(c)}}};w(el);return s}
function syncEl(t){const page=curPage();const blk=t.closest(".blk");if(!page||!blk)return null;const f=findBlock(page,blk.dataset.id);if(!f)return null;const b=f.b;
  if(t.innerHTML==="<br>")t.innerHTML="";typing(page.id);
  if(t.classList.contains("bt"))b.html=cleanInline(t.innerHTML);else if(t.tagName==="PRE")b.text=preText(t).replace(/\n$/,"").slice(0,500000);
  else if(t.tagName==="TD"){const r=t.parentNode.rowIndex,c=t.cellIndex;if(b.rows[r])b.rows[r][c]=cleanInline(t.innerHTML)}else if(t.classList.contains("bcap"))b.cap=cleanInline(t.innerHTML);
  return f}
/* ----- block operations (model) ----- */
function op(label,fn,focus){const page=curPage();if(!page||page.locked)return;tx(label,()=>fn(M(page.id)));renderView();renderTop();if(focus)focusBlock(focus[0],focus[1])}
function insertAfter(page,id,blocks){const f=id?findBlock(page,id):null;if(f)f.arr.splice(f.i+1,0,...blocks);else page.blocks.push(...blocks)}
/* the full Notion "Turn into" list; items with no block type of their own map to the closest one here */
function turnItems(ids,curType,after){const page=curPage();const fin=()=>{after&&after()};
  const k=key=>({label:BT[key][0],icon:BT[key][1],checked:curType===key,on:()=>{commit();turnInto(ids,key);fin()}});
  const map=(label,icon,key,hint,extra)=>({label,icon,on:()=>{commit();const n0=UNDO.length;turnInto(ids,key);if(extra){extra();if(UNDO.length-n0===2)mergeLast(2)}fin()}});
  const setLang=lang=>()=>{tx("Turn into",()=>{const pg=M(page.id);for(const i of ids){const f=findBlock(pg,i);if(f&&f.b.type==="code")f.b.lang=lang}});renderView()};
  const cols=n=>({label:n+" columns",icon:"cols",on:()=>{commit();tx("Turn into",()=>{const pg=M(page.id);const fs=ids.map(i=>findBlock(pg,i)).filter(Boolean);if(!fs.length)return;const first=fs[0];const arr=first.arr,at=first.i;const moved=[];for(const i of ids){const f=findBlock(pg,i);if(f&&f.arr===arr){f.arr.splice(f.i,1);moved.push(f.b)}}
      const c=[];for(let j=0;j<n;j++)c.push({id:uid(),type:"column",children:j===0?moved:[mkBlock("text")]});arr.splice(Math.min(at,arr.length),0,{id:uid(),type:"columns",children:c})});renderView();fin()}});
  const pageIn={label:"Page in",icon:"page",on:()=>{commit();pickPage({title:"Turn into page in",exclude:page.id,noDb:true}).then(tid=>{if(!tid)return;let np=null;tx("Turn into page in",()=>{const pg=M(page.id),tg=M(tid);for(const i of ids){const f=findBlock(pg,i);if(!f)continue;const b=f.b;const html=TEXTY.has(b.type)?b.html:(b.type==="code"?esc(b.text):"");
      np=mkPage({parent:tid,title:inlineText(html||"").slice(0,2000),blocks:b.children||[]});np.order=nextOrder(tid);addPage(np);tg.blocks.push(mkBlock("page",{page:np.id}));f.arr.splice(f.i,1)}if(!pg.blocks.length)pg.blocks.push(mkBlock("text"))});refresh(true);fin();if(np)toast(Lf("Moved to {name}",{name:titleOf(P.get(tid))}),L("Undo"),undo)})}};
  return [k("text"),k("h1"),k("h2"),k("h3"),map("Heading 4","hash","h3","Shown as Heading 3 here."),{label:"Page",icon:"page",on:()=>{commit();turnInto(ids,"page");refresh();fin()}},pageIn,
    k("bul"),k("num"),k("todo"),k("toggle"),k("code"),k("quote"),k("callout"),map("Block equation","code","code","Kept as a LaTeX code block.",setLang("LaTeX")),
    ...[1,2,3,4].map(n=>map("Toggle heading "+n,"toggle","toggle","Shown as a toggle list here.")),cols(2),cols(3),cols(4),cols(5)]}
function turnInto(ids,type){const page=curPage();if(!page)return;let focusId=ids[0];
  tx("Turn into",()=>{const pg=M(page.id);for(const id of ids){const f=findBlock(pg,id);if(!f)continue;const b=f.b;if(b.type===type)continue;
      const html=TEXTY.has(b.type)?b.html:(b.type==="code"?esc(b.text).replace(/\n/g,"<br>"):null);if(html==null)continue;
      if(type==="page"){const np=mkPage({parent:pg.id,title:inlineText(html).slice(0,2000),blocks:b.children||[]});np.order=nextOrder(pg.id);addPage(np);f.arr[f.i]={id:b.id,type:"page",page:np.id};continue}
      const nb={id:b.id,type};if(b.color)nb.color=b.color;
      if(type==="code"){nb.text=inlineText(html);nb.lang="";f.arr[f.i]=nb;if(b.children)f.arr.splice(f.i+1,0,...b.children);continue}
      nb.html=html;if(type==="todo")nb.checked=false;if(type==="toggle")nb.open=true;if(type==="callout")nb.icon=b.icon||"💡";
      if(b.children&&b.children.length){if(NOKIDS.has(type))f.arr.splice(f.i+1,0,...b.children);else nb.children=b.children}f.arr[f.i]=nb}});
  renderView();if(ids.length===1&&!selBlocks.size)focusBlock(focusId,"end")}
function delBlocks(ids){const page=curPage();if(!page)return;const first=document.querySelector('.blk[data-id="'+ids[0]+'"]');const prev=first?neighbor(ids[0],-1):null;
  tx("Delete",()=>{const pg=M(page.id);for(const id of ids){const f=findBlock(pg,id);if(!f)continue;const b=f.b;if((b.type==="page"||b.type==="db")&&b.page&&P.has(b.page)){M(b.page).trashed=Date.now()}
      f.arr.splice(f.i,1);if(f.parent&&f.parent.type==="column"&&!f.arr.length)f.arr.push(mkBlock("text"))}
    (function fix(arr){for(let i=arr.length-1;i>=0;i--){const b=arr[i];if(b.type==="columns"){b.children=(b.children||[]).filter(c=>c.children&&c.children.some(x=>x.type!=="text"||x.html||(x.children&&x.children.length)));if(b.children.length<2){arr.splice(i,1,...(b.children[0]?b.children[0].children:[]))}}else if(b.children)fix(b.children)}})(pg.blocks);
    if(!pg.blocks.length)pg.blocks.push(mkBlock("text"))});
  clearSel();renderView();refresh();if(prev&&document.contains(prev)||prev){const pid=prev.dataset.id;if(!focusBlock(pid,"end")){}}else{const f=$(".pbody .blk");f&&focusBlock(f.dataset.id,0)}}
function dupBlocks(ids){const page=curPage();if(!page)return;const made=[];
  tx("Duplicate",()=>{const pg=M(page.id);const last=findBlock(pg,ids[ids.length-1]);if(!last)return;const src=ids.map(id=>findBlock(pg,id)).filter(Boolean).map(f=>f.b).filter(b=>b.type!=="page"&&b.type!=="db");const copies=cloneBlocks(src);made.push(...copies.map(c=>c.id));const at=findBlock(pg,ids[ids.length-1]);at.arr.splice(at.i+1,0,...copies)});
  renderView();if(made.length)selectBlocks(made)}
function moveBlocks(ids,d){const page=curPage();if(!page)return;tx("Move block",()=>{const pg=M(page.id);const f0=findBlock(pg,ids[0]);if(!f0)return;const arr=f0.arr;const idx=ids.map(id=>arr.findIndex(b=>b.id===id)).filter(i=>i>=0).sort((a,b)=>a-b);if(idx.length!==ids.length)return;
    if(d<0){if(idx[0]===0)return;const [x]=arr.splice(idx[0]-1,1);arr.splice(idx[idx.length-1],0,x)}else{if(idx[idx.length-1]===arr.length-1)return;const [x]=arr.splice(idx[idx.length-1]+1,1);arr.splice(idx[0],0,x)}});renderView()}
function indent(ids,out){const page=curPage();if(!page)return false;let ok=false;tx(out?"Outdent":"Indent",()=>{const pg=M(page.id);
    if(!out){const f=findBlock(pg,ids[0]);if(!f||f.i===0)return;const prev=f.arr[f.i-1];if(NOKIDS.has(prev.type))return;const moving=ids.map(id=>f.arr.find(b=>b.id===id)).filter(Boolean);if(moving.length!==ids.length)return;
      for(const m of moving)f.arr.splice(f.arr.indexOf(m),1);(prev.children=prev.children||[]).push(...moving);if(prev.type==="toggle")prev.open=true;ok=true}
    else{for(const id of [...ids].reverse()){const f=findBlock(pg,id);if(!f||!f.parent||f.parent.type==="column")continue;const g=findBlock(pg,f.parent.id);if(!g)continue;f.arr.splice(f.i,1);if(!f.arr.length)delete f.parent.children;g.arr.splice(g.i+1,0,f.b);ok=true}}});
  return ok}
function setColor(ids,c){op("Color",pg=>{for(const id of ids){const f=findBlock(pg,id);if(f){if(c)f.b.color=c;else delete f.b.color}}})}
/* ----- block selection ----- */
function markSel(){$$(".blk.sel").forEach(e=>e.classList.remove("sel"));for(const id of selBlocks){const e=document.querySelector('.pbody .blk[data-id="'+id+'"]');if(e)e.classList.add("sel");else selBlocks.delete(id)}}
function selectBlocks(ids,keepAnchor){selBlocks.clear();ids.forEach(i=>selBlocks.add(i));if(!keepAnchor)selAnchor=ids[0]||null;markSel();if(ids.length){getSelection().removeAllRanges();hideFmt();const s=$("#selsink");s.value="";s.focus({preventScroll:true})}}
function clearSel(){if(selBlocks.size){selBlocks.clear();markSel()}}
function selList(){const all=flatBlocks().filter(e=>selBlocks.has(e.dataset.id));return all.filter(e=>!all.some(o=>o!==e&&o.contains(e))).map(e=>e.dataset.id)}
function selRange(a,b){const all=flatBlocks();let i=all.findIndex(e=>e.dataset.id===a),j=all.findIndex(e=>e.dataset.id===b);if(i<0||j<0)return;if(i>j)[i,j]=[j,i];selectBlocks(all.slice(i,j+1).map(e=>e.dataset.id),true)}
function selMd(){const page=curPage();if(!page)return "";return blocksMd(selList().map(id=>findBlock(page,id)).filter(Boolean).map(f=>f.b),{rich:false})}
$("#selsink").addEventListener("keydown",e=>{if(!selBlocks.size)return;const ids=selList();if(!ids.length)return;const m=mod(e);const page=curPage();if(!page||page.locked){if(e.key==="Escape")clearSel();return}
  const first=ids[0],last=ids[ids.length-1];
  if(m&&e.shiftKey&&!e.altKey&&/^p$/i.test(e.key)){e.preventDefault();e.stopPropagation();moveSelected();return}
  /* ⌘B ⌘I ⌘U ⌘E ⌘⇧S on selected blocks format their whole text, as in Notion */
  if(m&&!e.altKey&&(!e.shiftKey&&/^[biue]$/i.test(e.key)||e.shiftKey&&/^s$/i.test(e.key))){e.preventDefault();const tag={b:"b",i:"i",u:"u",e:"code",s:"s"}[e.key.toLowerCase()];const re=new RegExp("^<"+tag+">([\\s\\S]*)</"+tag+">$");
    const texty=ids.map(id=>findBlock(page,id)).filter(f=>f&&typeof f.b.html==="string"&&f.b.html&&f.b.type!=="code");if(!texty.length)return;const all=texty.every(f=>re.test(f.b.html));
    commit();op("Format",pg=>{for(const f0 of texty){const f=findBlock(pg,f0.b.id);if(!f)continue;const hh=f.b.html;f.b.html=all?hh.replace(re,"$1"):"<"+tag+">"+hh+"</"+tag+">"}});selectBlocks(ids);return}
  if(e.key==="Escape"){e.preventDefault();clearSel();return}
  if(e.key==="Backspace"||e.key==="Delete"){e.preventDefault();delBlocks(ids);return}
  if(e.key==="Enter"){e.preventDefault();clearSel();if(!focusBlock(first,"end")){}return}
  if(m&&e.shiftKey&&(e.key==="ArrowUp"||e.key==="ArrowDown")){e.preventDefault();moveBlocks(ids,e.key==="ArrowUp"?-1:1);selectBlocks(ids);return}
  if(e.key==="ArrowUp"||e.key==="ArrowDown"){e.preventDefault();const d=e.key==="ArrowUp"?-1:1;
    if(e.shiftKey){const all=flatBlocks().map(x=>x.dataset.id);const anchor=selAnchor&&all.includes(selAnchor)?selAnchor:first;const sel=all.filter(x=>selBlocks.has(x));const edge=sel[0]===anchor?sel[sel.length-1]:sel[0];const n=all[all.indexOf(edge)+d];if(n)selRange(anchor,n)}
    else{const n=neighbor(d<0?first:last,d);if(n){selectBlocks([n.dataset.id]);n.scrollIntoView({block:"nearest"})}}return}
  if(e.key==="Tab"){e.preventDefault();indent(ids,e.shiftKey);renderView();selectBlocks(ids);return}
  if(m&&(e.key==="d"||e.key==="D")){e.preventDefault();dupBlocks(ids);return}
  if(m&&(e.key==="a"||e.key==="A")){e.preventDefault();selectBlocks(flatBlocks().map(x=>x.dataset.id));return}
  if(m&&e.key==="/"){e.preventDefault();const el=document.querySelector('.blk[data-id="'+first+'"]');blockMenu(el,ids);return}
  if(m&&e.altKey&&/^Digit\d$/.test(e.code)){e.preventDefault();const t=["text","h1","h2","h3","todo","bul","num","toggle","code","page"][+e.code.slice(5)];turnInto(ids,t);selectBlocks(ids);return}});
$("#selsink").addEventListener("input",e=>{e.target.value=""});
document.addEventListener("copy",e=>{if(!selBlocks.size||document.activeElement!==$("#selsink"))return;const page=curPage();if(!page)return;e.preventDefault();const bs=selList().map(id=>findBlock(page,id)).filter(Boolean).map(f=>f.b);e.clipboardData.setData("text/plain",blocksMd(bs,{}));e.clipboardData.setData("text/x-alt-notion",JSON.stringify(bs))});
document.addEventListener("cut",e=>{if(!selBlocks.size||document.activeElement!==$("#selsink"))return;const page=curPage();if(!page||page.locked)return;e.preventDefault();const ids=selList();const bs=ids.map(id=>findBlock(page,id)).filter(Boolean).map(f=>f.b);e.clipboardData.setData("text/plain",blocksMd(bs,{}));e.clipboardData.setData("text/x-alt-notion",JSON.stringify(bs));delBlocks(ids)});
$("#selsink").addEventListener("paste",e=>{const page=curPage();if(!page||page.locked||!selBlocks.size)return;e.preventDefault();const ids=selList();const blocks=clipBlocks(e.clipboardData);if(!blocks.length)return;op("Paste",pg=>insertAfter(pg,ids[ids.length-1],blocks));selectBlocks(blocks.map(b=>b.id))});
function clipBlocks(cd){const j=cd.getData("text/x-alt-notion");if(j){try{return cloneBlocks(cleanBlocks(JSON.parse(j)))}catch{}}
  const t=cd.getData("text/plain"),html=cd.getData("text/html");
  /* copied from a code editor (VS Code marks it; others paste a white-space:pre box): one code block, indentation kept, as Notion does */
  const vs=cd.getData("vscode-editor-data");const preBox=html&&/^\s*(<meta[^>]*>\s*)?<div[^>]*white-space:\s*pre[;"]/i.test(html);
  if(t&&/\n/.test(t.trim())&&(vs||preBox)){let lang="";try{lang=String(JSON.parse(vs).mode||"")}catch{}lang={shellscript:"Bash",cpp:"C++",csharp:"C#",javascriptreact:"JavaScript",typescriptreact:"TypeScript"}[lang]||lang;
    return [mkBlock("code",{text:t.replace(/\r\n?/g,"\n").replace(/\n$/,""),lang:CODELANGS.find(l=>l&&l.toLowerCase()===lang.toLowerCase())||""})]}
  if(html&&/<(p|li|h[1-6]|table|pre|blockquote|div|br)\b/i.test(html)){const d=DP.parseFromString(html,"text/html");const bs=domBlocks(d.body,{});if(bs.length)return bs}
  /* inline-only HTML (a phrase copied from a web page): keep its bold/italic/links */
  if(html&&/<(b|strong|i|em|u|s|del|strike|code|a)\b/i.test(html)){const x=cleanInline(DP.parseFromString(html,"text/html").body.innerHTML).replace(/^(\s|<br>)+|(\s|<br>)+$/g,"");if(x)return [mkBlock("text",{html:x})]}
  /* plain text: one block per line, as Notion pastes it */
  return t?mdBlocks(t,{lines:true}):[]}
/* ----- editor events ----- */
let ipop=null;      // inline popup: slash or mention {rec,kind,blockId}
function closeIpop(){if(ipop){ipop=null;closePops(0)}}
function textBefore(el){const f=edgeFrag(el,true);return f?f.textContent:""}
function deleteBack(n){const s=getSelection();if(!s.rangeCount)return;for(let i=0;i<n;i++)s.modify("extend","backward","character");document.execCommand("delete")}
function wireEditor(body){
  body.addEventListener("input",onInput);body.addEventListener("keydown",onKey);body.addEventListener("paste",onPaste);body.addEventListener("click",onClick);
  body.addEventListener("change",e=>{const s=e.target.closest(".codebar select");if(s){const id=s.closest(".blk").dataset.id;const page=curPage();tx("Change language",()=>{const f=findBlock(M(page.id),id);if(f)f.b.lang=s.value==="Plain text"?"":s.value})}});
  body.addEventListener("contextmenu",e=>{const td=e.target.closest(".stbl td");if(td){e.preventDefault();tableMenu({x:e.clientX,y:e.clientY},td)}});
  body.addEventListener("focusout",e=>{if(ipop&&!e.relatedTarget)return;});
  body.addEventListener("compositionend",e=>{const t=e.target.closest&&e.target.closest("[contenteditable]");if(t&&body.contains(t)){syncEl(t);if(ipop&&t.classList.contains("bt"))ipopFilter(t)}})}
let inFmt=false;
/* filter the open "/" or "@" menu from the text before the caret (also after an IME commit, which ends with composing input events) */
function ipopFilter(t){const pre=textBefore(t);const re=ipop.kind==="slash"?/\/([^\/\n]{0,24})$/:/@([^@\n]{0,24})$/;const m=pre.match(re);if(ipop.kind==="slash")t.classList.toggle("slq",!!m&&!m[1]);if(!m){closeIpop()}else{ipop.q=m[1];ipop.rec.rebuild(m[1].toLowerCase().trim());if(!ipop.rec.rows.length){if(/\s/.test(m[1])||m[1].length>12)closeIpop()}}}
function onInput(e){const t=e.target;if(!t.isContentEditable)return;if(e.isComposing)return;const f=syncEl(t);if(!f||inFmt)return;const b=f.b;
  if(!t.classList.contains("bt"))return;
  if(ipop){ipopFilter(t);return}
  const d=e.data;if(e.inputType!=="insertText"||!d)return;const pre=textBefore(t).replace(/ /g," ");
  if(d==="/"&&(pre==="/"||/\s\/$/.test(pre))){openSlash(t,b);return}
  if(d==="@"&&(pre==="@"||/\s@$/.test(pre))){openMention(t,b);return}
  if(d===" "&&b.type==="text"||d===" "&&["bul","num","todo","h1","h2","h3"].includes(b.type)){const map={"# ":"h1","## ":"h2","### ":"h3","- ":"bul","* ":"bul","+ ":"bul","1. ":"num","1) ":"num","[] ":"todo","[ ] ":"todo","> ":"toggle",'" ':"quote","“ ":"quote","” ":"quote","| ":"quote"};const ty=map[pre];
    if(ty&&(b.type==="text"||(b.type!==ty&&/^#/.test(pre)))){deleteBack(pre.length);const page=curPage();const ff=findBlock(page,b.id);ff.b.html=cleanInline(t.innerHTML);commit();turnInto([b.id],ty);focusBlock(b.id,0);return}}
  if(b.type==="text"){const whole=t.textContent;if(d==="`"&&whole==="```"){tx("Turn into",()=>{const ff=findBlock(M(cur),b.id);ff.arr[ff.i]={id:b.id,type:"code",text:"",lang:""}});renderView();focusBlock(b.id,0);return}
    if(d==="-"&&whole==="---"){const nb=mkBlock("text");tx("Divider",()=>{const ff=findBlock(M(cur),b.id);ff.arr.splice(ff.i,1,{id:b.id,type:"div"},nb)});renderView();focusBlock(nb.id,0);return}}
  if("*`~_".includes(d)){const pats=[[/\*\*([^*]+)\*\*$/,"bold"],[/(?:^|[^*])(\*([^*\s][^*]*)\*)$/,"italic"],[/~~([^~]+)~~$/,"strikeThrough"],[/`([^`]+)`$/,"code"]];
    for(const [re,cmd] of pats){const m=pre.match(re);if(!m)continue;const full=m[cmd==="italic"?1:0],inner=m[cmd==="italic"?2:1];inFmt=true;try{const s=getSelection();for(let i=0;i<full.length;i++)s.modify("extend","backward","character");
        if(cmd==="code")document.execCommand("insertHTML",false,"<code>"+esc(inner)+"</code>&nbsp;");
        else{document.execCommand("insertText",false,inner);for(let i=0;i<inner.length;i++)s.modify("extend","backward","character");document.execCommand(cmd);s.collapseToEnd();document.execCommand(cmd)}}finally{inFmt=false}
      syncEl(t);break}}}
function slashItems(b){const page=curPage();const mk=(type,extra)=>()=>{applySlash(b.id,type,extra)};
  /* groups and order follow Notion's slash menu; the right column shows the Markdown shortcut */
  const MDK={text:"",h1:"#",h2:"##",h3:"###",bul:"-",num:"1.",todo:"[]",toggle:">",quote:"\"",callout:"",code:"```"};
  const its=[];const B=k=>({label:BT[k][0],icon:BT[k][1],hint:BT[k][2],kbd:MDK[k]||null,kw:k+" "+(k==="todo"?"task checkbox":k==="bul"?"bullet":k==="num"?"ordered":""),on:mk(k)});
  if(sample)its.push({head:L("Suggested")},{label:"Ask Claude",icon:"spark",hint:"Write, edit or answer with Claude.",kw:"ai ask claude write",on:()=>{ipop=null;stripTrigger(b.id,"/");openAIBar(b.id)}});
  if(!sample)its.push({head:L("Suggested")});
  its.push({label:"Meeting notes",icon:"text",hint:"Inserts meeting notes: agenda, notes, action items.",kw:"meeting notes notetaker",on:mk("meeting")});
  its.push({head:L("Basic blocks")},...["text","h1","h2","h3"].map(B),{label:"Heading 4",icon:"hash",hint:"Inserts the smallest heading here (Heading 3).",kbd:"####",kw:"h4 heading",on:mk("h3")},...["bul","num","todo","toggle"].map(B),
    {label:"Page",icon:"page",hint:"Embed a sub-page inside this page.",kw:"page sub",on:mk("page")},B("callout"),B("quote"),
    {label:"Table",icon:"table",hint:"Add a simple table.",kw:"table grid",on:mk("table")},{label:"Divider",icon:"minus",hint:"Visually divide blocks.",kbd:"---",kw:"hr line div",on:mk("div")},
    {label:"Link to page",icon:"arrow",hint:"Link to an existing page.",kw:"link",on:mk("link")},
    {head:L("Media")},{label:"Image",icon:"image",hint:"Add an image from this computer.",kw:"image picture photo",on:mk("image")},
    {label:"Video",icon:"file",hint:"Attach a video file from this computer.",kw:"video movie",on:mk("file","video/*")},{label:"Audio",icon:"file",hint:"Attach an audio file from this computer.",kw:"audio sound music",on:mk("file","audio/*")},
    B("code"),{label:"File",icon:"file",hint:"Attach any file from this computer.",kw:"file attachment upload",on:mk("file","")},{label:"Web bookmark",icon:"link",hint:"Adds the link. Previews of web pages can't load in this app.",kw:"bookmark link url web",on:mk("bookmark")},
    {head:L("Database")});
  for(const [l,i,v] of [["Table view","table","table"],["Board view","board","board"],["Gallery view","gallery","gallery"],["List view","list","list"]])its.push({label:l,icon:i,hint:"Add a new database to this page.",kw:"database db "+v,on:mk("db",v)});
  const DBX=(l,v,hint,kw)=>({label:l,icon:v==="board"?"board":v==="list"?"list":v==="timeline"?"clock":"calendar",hint,kw:"database db "+kw,on:mk("db",v)});
  its.splice(its.length,0,DBX("Feed view","list","Shown as a List view here.","feed"),DBX("Dashboard view","board","Shown as a Board view here.","dashboard"),{label:"Calendar view",icon:"calendar",hint:"Add a new database to this page.",kw:"database db calendar",on:mk("db","calendar")},DBX("Timeline view","timeline",null,"timeline gantt"),
    ...["Vertical bar chart","Horizontal bar chart","Line chart","Donut chart","Number chart"].map(l=>DBX(l,"board","Charts aren't drawn here: a Board grouped by a property shows the counts.","chart graph")),
    {label:"Database - Inline",icon:"table",hint:"Add a database to this page.",kw:"database db inline",on:()=>{const pid=curPage().id;stripTrigger(b.id,"/");ipop=null;newDbCard(pid,()=>applySlash(b.id,"db","table"))}},{label:"Database - Full page",icon:"table",hint:"Add a database as a sub-page.",kw:"database db full page",on:mk("dbpage")},
    {label:"Linked view of data source",icon:"arrow",hint:"Links to an existing database.",kw:"linked database view",on:mk("link")});
  its.push({head:L("Advanced blocks")},{label:"Table of contents",icon:"list",hint:"Lists the headings on this page.",kw:"toc contents",on:mk("toc")},{label:"Block equation",icon:"code",hint:"Kept as a LaTeX code block.",kw:"equation math latex",on:mk("codelang","LaTeX")},
    {label:"Button",icon:"spark",hint:"Ask AI does the action when you ask.",kw:"button automation",on:()=>{ipop=null;stripTrigger(b.id,"/");if(!sample){toast(NOAI());return}openAI(true);const ta=$("#aiin textarea");if(ta){ta.value=L("Do this for me now: ");ta.focus()}}},
    {label:"Breadcrumb",icon:"arrow",hint:"Links to the pages above this one.",kw:"breadcrumb path",on:mk("crumb")},
    {label:"Tabs",icon:"toggle",hint:"Shown as toggle lists here.",kw:"tabs",on:mk("toggle")},{label:"Synced block",icon:"link",hint:"Links to the page that holds the original.",kw:"synced sync",on:mk("link")},
    ...[1,2,3,4].map(n=>({label:"Toggle heading "+n,icon:"toggle",hint:"Shown as a toggle list here.",kw:"toggle heading h"+n,kbd:"#".repeat(n)+" >",on:mk("toggle")})),
    ...[2,3,4,5].map(n=>({label:n+" columns",icon:"cols",hint:"Create "+n+" columns of blocks.",kw:"columns",on:mk("columns",n)})),
    {label:"Code - Mermaid",icon:"code",hint:"A Mermaid code block (diagrams aren't drawn here).",kw:"mermaid diagram",on:mk("codelang","Mermaid")},
    {label:"AI Block",icon:"spark",hint:"Write with AI here.",kw:"ai block",on:()=>{ipop=null;stripTrigger(b.id,"/");if(!sample){toast(NOAI());return}openAIBar(b.id)}});
  if(sample)its.push({head:L("AI")},{label:"Continue writing",icon:"spark",kw:"ai continue",on:()=>{ipop=null;stripTrigger(b.id,"/");openAIBar(b.id,"continue")}});

  its.push({head:L("Inline")},{label:"Mention a page or data source",icon:"at",kw:"mention page @",on:()=>{const t=editableOf(document.querySelector('.blk[data-id="'+b.id+'"]'));t&&t.focus();document.execCommand("insertText",false,"@");openMention(t,b)}},
    {label:"Date or reminder",icon:"calendar",hint:"Insert today's date.",kw:"date today reminder",on:()=>insertInline(b.id,'<time data-d="'+today()+'" contenteditable="false">'+esc(fmtDate(today()))+"</time>&nbsp;")},
    {label:"Emoji",icon:"star",kw:"emoji",on:mk("emoji")},{label:"Inline equation",icon:"code",hint:"Kept as inline code.",kw:"equation math inline",on:()=>{ipop=null;stripTrigger(b.id,"/");insertInline(b.id,"<code>x</code>&nbsp;")}});
  its.push({head:L("Embeds")},{label:"Embed",icon:"link",hint:"Keeps the link. Live embeds can't run in this app.",kw:"embed link",on:mk("bookmark")});
  return its}
function openSlash(t,b){const r=caretRect(t)||t.getBoundingClientRect();let prev=null,mo=null;
  const rec=menu({x:r.left,y:r.bottom+2},slashItems(b),{nofocus:true,nohint:true,onclose:()=>{if(ipop&&ipop.rec===rec)ipop=null;mo&&mo.disconnect();prev&&prev.remove();t.classList.remove("slq")}});rec.el.style.minWidth="280px";rec.el.classList.add("slash");
  /* Notion: "Type to search" right after the "/" in the line itself, "Close menu  esc" at the bottom of the menu */
  const shead=null;t.dataset.sq=L("Type to search");t.classList.add("slq");rec.el.append(h("div.mfoot2.slfoot",h("button",{type:"button",onmousedown:e=>e.preventDefault(),onclick:()=>closePops(0)},L("Close menu")),h("kbd","esc")));
  rec.el.addEventListener("scroll",()=>{},{passive:true});rec.head=shead;
  /* Notion shows a preview card beside the slash menu for the highlighted item */
  if(innerWidth>=700){prev=h("div.slprev",{"aria-hidden":"true"});document.body.append(prev);
    const upd=()=>{const on=rec.el.querySelector(".mi.on");if(!on||!rec.el.isConnected){prev.hidden=true;return}prev.hidden=false;const sv=on.querySelector("svg");const lbl=on.querySelector(".ml");const name=lbl?(lbl.firstChild&&lbl.firstChild.nodeType===3?lbl.firstChild.textContent:lbl.textContent):"";const hint=on.dataset.hint||"";{const q=ipop&&ipop.rec===rec?ipop.q:"";if(t.classList.contains("slq")===!!q)t.classList.toggle("slq",!q)}
      prev.replaceChildren(...[h("div.slart",sv?sv.cloneNode(true):null),h("b",String(name||"")),hint?h("p"+(on.classList.contains("off")?".why":""),hint):null].filter(Boolean));
      const mr=rec.el.getBoundingClientRect();let x=mr.right+6;if(x+240>innerWidth-8)x=Math.max(8,mr.left-246);prev.style.left=x+"px";prev.style.top=Math.max(8,Math.min(mr.top,innerHeight-prev.offsetHeight-8))+"px"};
    mo=new MutationObserver(upd);mo.observe(rec.el,{subtree:true,attributes:true,attributeFilter:["class"],childList:true});}
  rec.setIdx(0);ipop={rec,kind:"slash",blockId:b.id,q:""}}
function stripTrigger(blockId,ch){const el=document.querySelector('.blk[data-id="'+blockId+'"]');const t=editableOf(el);if(!t)return null;t.focus();const pre=textBefore(t);const i=pre.lastIndexOf(ch);if(i>=0){inFmt=true;try{deleteBack(pre.length-i)}finally{inFmt=false}syncEl(t)}return t}
function applySlash(blockId,type,extra){const q=ipop?ipop.q:"";ipop=null;const page=curPage();const t=stripTrigger(blockId,"/");commit();const f=findBlock(page,blockId);if(!f)return;const b=f.b;const empty=TEXTY.has(b.type)&&!b.html;
  if(TEXTY.has(type)){if(empty||type===b.type){turnInto([blockId],type);focusBlock(blockId,0)}else{const nb=mkBlock(type);op("New block",pg=>insertAfter(pg,blockId,[nb]),[nb.id,0])}return}
  const put=(nb,focusId,after)=>{op("New block",pg=>{const ff=findBlock(pg,blockId);if(empty){ff.arr.splice(ff.i,1,nb,...(after||[]))}else ff.arr.splice(ff.i+1,0,nb,...(after||[]))});if(focusId)focusBlock(focusId,0)};
  if(type==="code"){const nb=mkBlock("code");put(nb,nb.id);return}
  if(type==="div"){const nx=mkBlock("text");put(mkBlock("div"),nx.id,[nx]);return}
  if(type==="table"){const nb=mkBlock("table");put(nb,nb.id);return}
  if(type==="image"){const nb=mkBlock("image",{asset:null,name:"",cap:""});put(nb);chooseImage(nb.id);return}
  if(type==="file"){pickFile(extra||"").then(async fl=>{if(!fl)return;if(fl.size>50e6){toast(L("That file is larger than 50 MB."));return}const aid=await Assets.put(fl,fl.name);put(mkBlock("file",{asset:aid,name:str(fl.name,300)}))});return}
  if(type==="bookmark"){promptDlg("Web bookmark","Paste a link","https://").then(u=>{u=String(u||"").trim();if(!/^https?:\/\/\S+$/i.test(u)){if(u)toast(L("That doesn't look like a web address."));return}const nb=mkBlock("text",{html:'<a href="'+esc(u)+'">'+esc(u)+"</a>"});put(nb)});return}
  if(type==="codelang"){const nb=mkBlock("code",{lang:extra});put(nb,nb.id);return}
  if(type==="toc"){const hs=[];walk(page.blocks,x=>{if(/^h[123]$/.test(x.type)&&x.html)hs.push(x)});if(!hs.length){toast(L("Add some headings first; the table of contents lists them."));return}
    const bs=hs.map(x=>mkBlock("bul",{html:(x.type==="h1"?"":x.type==="h2"?"&nbsp;&nbsp;":"&nbsp;&nbsp;&nbsp;&nbsp;")+cleanInline(x.html)}));op("Table of contents",pg=>{const ff=findBlock(pg,blockId);if(empty)ff.arr.splice(ff.i,1,...bs);else ff.arr.splice(ff.i+1,0,...bs)});return}
  if(type==="crumb"){const path=pathOf(page.id).slice(0,-1);const html=path.length?path.map(x=>'<a data-page="'+x.id+'">'+esc(titleOf(x))+"</a>").join(" / ")+" / "+esc(titleOf(page)):esc(titleOf(page));put(mkBlock("text",{html}));return}
  if(type==="dbpage"){const d=newDatabase(page.id);refresh(true);toast(L("Database added as a sub-page"));return}
  if(type==="emoji"){const el=document.querySelector('.blk[data-id="'+blockId+'"]');emojiPicker(el||document.body,em=>{if(em)insertInline(blockId,esc(em))});return}
  if(type==="meeting"){const bs=aiBlocks(TEMPLATES[0].ops()[0].md);op("Meeting notes",pg=>{const ff=findBlock(pg,blockId);if(empty)ff.arr.splice(ff.i,1,...bs);else ff.arr.splice(ff.i+1,0,...bs)});return}
  if(type==="columns"){const cols=[];for(let i=0;i<extra;i++)cols.push({id:uid(),type:"column",children:[mkBlock("text")]});put({id:uid(),type:"columns",children:cols},cols[0].children[0].id);return}
  if(type==="page"){let np;tx("New page",()=>{const pg=M(page.id);np=mkPage({parent:pg.id});np.order=nextOrder(pg.id);addPage(np);const ff=findBlock(pg,blockId);const nb=mkBlock("page",{page:np.id});if(empty)ff.arr.splice(ff.i,1,nb);else ff.arr.splice(ff.i+1,0,nb)});go(np.id,{focusTitle:true});return}
  if(type==="link"){pickPage({title:"Link to page"}).then(id=>{if(!id)return;put(mkBlock("link",{page:id}))});return}
  if(type==="db"){let d;tx("New database",()=>{const pg=M(page.id);d=makeDb(pg.id,extra,L("New database"));const ff=findBlock(pg,blockId);const nb=mkBlock("db",{page:d.id});if(empty)ff.arr.splice(ff.i,1,nb);else ff.arr.splice(ff.i+1,0,nb)});renderView();refresh();return}}
function openMention(t,b){const r=caretRect(t)||t.getBoundingClientRect();const items=()=>{const q=(ipop&&ipop.q||"").trim().toLowerCase();const out=[{head:L("Date")}];
    for(const [l,d] of [["Today",today()],["Tomorrow",addDays(today(),1)],["Yesterday",addDays(today(),-1)]])out.push({label:l,icon:"calendar",kw:l.toLowerCase(),hint:null,kbd:fmtDate(d),on:()=>{finishMention(b.id,'<time data-d="'+d+'" contenteditable="false">'+esc(fmtDate(d))+"</time>&nbsp;")}});
    const pd=q&&parseDateVal(q);if(pd)out.push({label:fmtDate(pd.s),user:true,icon:"calendar",kw:q,on:()=>finishMention(b.id,'<time data-d="'+pd.s+'" contenteditable="false">'+esc(fmtDate(pd.s))+"</time>&nbsp;")});
    out.push({head:L("Link to page")});const ps=[...P.values()].filter(p=>!inTrash(p)&&p.id!==cur&&(!q||titleOf(p).toLowerCase().includes(q))).sort((a,c)=>c.updated-a.updated).slice(0,8);
    for(const p of ps)out.push({label:titleOf(p),user:true,em:p.icon||(p.kind==="db"?"▦":"📄"),kw:titleOf(p).toLowerCase(),on:()=>finishMention(b.id,'<a data-page="'+p.id+'" contenteditable="false">'+esc(titleOf(p))+"</a>&nbsp;")});
    if(q)out.push({label:Lf("New page “{q}”",{q:ipop.q.trim()}),user:true,icon:"plus",kw:q,on:()=>{const title=ipop.q.trim();let np;const pg=curPage();tx("New page",()=>{np=mkPage({parent:pg.id,title});np.order=nextOrder(pg.id);addPage(np)});finishMention(b.id,'<a data-page="'+np.id+'" contenteditable="false">'+esc(title)+"</a>&nbsp;");refresh()}});
    return out};
  ipop={rec:null,kind:"mention",blockId:b.id,q:""};const rec=menu({x:r.left,y:r.bottom+2},items,{nofocus:true,onclose:()=>{if(ipop&&ipop.rec===rec)ipop=null}});ipop.rec=rec;rec.setIdx(0)}
function finishMention(blockId,html){ipop=null;stripTrigger(blockId,"@");inFmt=true;try{document.execCommand("insertHTML",false,html)}finally{inFmt=false}const t=editableOf(document.querySelector('.blk[data-id="'+blockId+'"]'));if(t){syncEl(t);const off=caretOffset(t);setInline(t,cleanInline(t.innerHTML));setCaret(t,off)}}
function insertInline(blockId,html){ipop=null;const t=stripTrigger(blockId,"/");if(!t)return;inFmt=true;try{document.execCommand("insertHTML",false,html)}finally{inFmt=false}syncEl(t)}
function onKey(e){const t=e.target;const page=curPage();if(!page||page.locked||!t.isContentEditable)return;const blkEl=t.closest(".blk");if(!blkEl)return;const id=blkEl.dataset.id;const m=mod(e);
  if(ipop){if(e.key==="Escape"){e.preventDefault();e.stopPropagation();closeIpop();return}if(["ArrowDown","ArrowUp","Enter"].includes(e.key)){if(ipop.rec.key(e)){e.preventDefault();return}if(e.key==="Enter")closeIpop()}else if(e.key==="Tab"){e.preventDefault();ipop.rec.key({key:"Enter"});return}else if(e.key==="ArrowLeft"||e.key==="ArrowRight")closeIpop()}
  if(e.key==="Escape"){e.preventDefault();e.stopPropagation();selectBlocks([id]);return}
  if(m&&(e.key==="z"||e.key==="Z")){e.preventDefault();e.stopPropagation();e.shiftKey?redo():undo();return}
  if(m&&!e.shiftKey&&!e.altKey&&/^[biu]$/i.test(e.key)&&t.classList.contains("bt")){e.preventDefault();commit();inFmt=true;try{document.execCommand({b:"bold",i:"italic",u:"underline"}[e.key.toLowerCase()])}finally{inFmt=false}syncEl(t);return}
  if(m&&e.key==="/"){e.preventDefault();blockMenu(blkEl,[id]);return}
  if(m&&e.shiftKey&&(e.key==="ArrowUp"||e.key==="ArrowDown")){e.preventDefault();const off=caretOffset(t);commit();moveBlocks([id],e.key==="ArrowUp"?-1:1);focusBlock(id,off);return}
  if(m&&!e.shiftKey&&(e.key==="d"||e.key==="D")){e.preventDefault();e.stopPropagation();commit();dupBlocks([id]);return}
  if(t.tagName==="PRE"){if(m&&e.altKey&&/^Digit\d$/.test(e.code)){e.preventDefault();const ty=["text","h1","h2","h3","todo","bul","num","toggle","code","page"][+e.code.slice(5)];commit();turnInto([id],ty);focusBlock(id,0);return}
    if(e.key==="Tab"&&e.shiftKey){e.preventDefault();codeOutdent(t)}
    else if(e.key==="Tab"){e.preventDefault();document.execCommand("insertText",false,"  ")}
    else if(e.key==="Enter"&&(m||e.shiftKey)){e.preventDefault();const nb=mkBlock("text");op("New block",pg=>insertAfter(pg,id,[nb]),[nb.id,0])}
    else if(e.key==="Enter"){e.preventDefault();document.execCommand("insertText",false,"\n")}
    else if(e.key==="Backspace"&&!t.textContent){e.preventDefault();commit();turnInto([id],"text");focusBlock(id,0)}
    else if(e.key==="ArrowDown"&&atEnd(t)){const n=neighbor(id,1);if(n){e.preventDefault();focusBlock(n.dataset.id,0)}else{e.preventDefault();const nb=mkBlock("text");op("New block",pg=>insertAfter(pg,id,[nb]),[nb.id,0])}}
    else if(e.key==="ArrowUp"&&atStart(t)){const n=neighbor(id,-1);if(n){e.preventDefault();focusBlock(n.dataset.id,"end")}}
    return}
  if(t.tagName==="TD"){const tr=t.parentNode,tb=tr.parentNode;const r=tr.rowIndex,c=t.cellIndex;const goCell=(rr,cc)=>{const cell=tb.rows[rr]&&tb.rows[rr].cells[cc];if(cell){cell.focus();setCaret(cell,"end");return true}return false};
    if(e.key==="Tab"){e.preventDefault();if(e.shiftKey){if(!goCell(r,c-1))goCell(r-1,tr.cells.length-1)}else if(!goCell(r,c+1)){if(!goCell(r+1,0)){tableEdit(id,"rowAfter",r);focusBlock(id,0,{cell:[r+1,0]})}}}
    else if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();if(!goCell(r+1,c)){const n=neighbor(id,1);if(n)focusBlock(n.dataset.id,0);else{const nb=mkBlock("text");op("New block",pg=>insertAfter(pg,id,[nb]),[nb.id,0])}}}
    else if(e.key==="Enter"){e.preventDefault();document.execCommand("insertLineBreak")}
    else if(e.key==="ArrowDown"&&atEnd(t)){if(goCell(r+1,c))e.preventDefault()}else if(e.key==="ArrowUp"&&atStart(t)){if(goCell(r-1,c))e.preventDefault()}
    else if(m&&(e.key==="k"||e.key==="K")&&!getSelection().isCollapsed){e.preventDefault();e.stopPropagation();linkPrompt(t)}
    return}
  if(t.classList.contains("bcap")){if(e.key==="Enter"){e.preventDefault();const n=neighbor(id,1);if(n)focusBlock(n.dataset.id,0);else{const nb=mkBlock("text");op("New block",pg=>insertAfter(pg,id,[nb]),[nb.id,0])}}return}
  if(!t.classList.contains("bt"))return;const f=findBlock(page,id);if(!f)return;const b=f.b;
  if(m&&e.shiftKey&&(e.key==="s"||e.key==="S")){e.preventDefault();commit();document.execCommand("strikeThrough");syncEl(t);return}
  if(m&&(e.key==="e"||e.key==="E")){e.preventDefault();commit();toggleCode(t);return}
  if(m&&e.shiftKey&&e.code==="KeyH"&&t.classList.contains("bt")){e.preventDefault();if(!getSelection().isCollapsed){commit();wrapColor(t,S.lastColor||"yellow_bg")}return}
  if(m&&e.altKey&&e.code==="KeyT"){e.preventDefault();toggleAll();return}
  if(m&&(e.key==="k"||e.key==="K")&&!getSelection().isCollapsed){e.preventDefault();e.stopPropagation();linkPrompt(t);return}
  if(m&&e.altKey&&/^Digit\d$/.test(e.code)){e.preventDefault();const ty=["text","h1","h2","h3","todo","bul","num","toggle","code","page"][+e.code.slice(5)];const off=caretOffset(t);commit();turnInto([id],ty);focusBlock(id,off);return}
  if(m&&e.key==="Enter"){e.preventDefault();if(b.type==="todo"||b.type==="toggle"){const off=caretOffset(t);commit();op(b.type==="todo"?"Check to-do":"Toggle",pg=>{const ff=findBlock(pg,id).b;if(ff.type==="todo")ff.checked=!ff.checked;else ff.open=!ff.open},[id,off])}return}
  if(m&&(e.key==="a"||e.key==="A")){const s=getSelection();const all=t.textContent.length;if(!all||s.toString().length>=inlineText(b.html).replace(/\n/g,"").length&&!s.isCollapsed){e.preventDefault();selectBlocks(flatBlocks().map(x=>x.dataset.id))}return}
  if(e.key===" "&&S.spaceAI&&b.type==="text"&&!t.textContent&&sample&&!m&&!e.altKey&&!e.isComposing){e.preventDefault();openAIBar(id);return}
  if(e.key==="Tab"){e.preventDefault();const off=caretOffset(t);commit();if(indent([id],e.shiftKey)){renderView();focusBlock(id,off)}return}
  if(e.key==="Enter"){e.preventDefault();if(e.shiftKey){document.execCommand("insertLineBreak");return}
    const a=fragHtml(edgeFrag(t,true)),z=fragHtml(edgeFrag(t,false));const empty=!a&&!z;commit();
    if(empty&&b.type!=="text"){if(f.parent&&f.parent.type!=="column"&&["bul","num","todo"].includes(b.type)){indent([id],true);renderView();focusBlock(id,0)}else{turnInto([id],"text");focusBlock(id,0)}return}
    if(empty&&f.parent&&f.parent.type!=="column"&&f.parent.type!=="toggle"&&f.parent.type!=="callout"&&f.i===f.arr.length-1){indent([id],true);renderView();focusBlock(id,0);return}
    const cont=["bul","num","todo"].includes(b.type)?b.type:"text";
    if(!a&&z){const nb=mkBlock(cont);op("New block",pg=>{const ff=findBlock(pg,id);ff.arr.splice(ff.i,0,nb)},[id,0]);return}
    const nb=mkBlock(b.type==="toggle"&&b.open?"text":cont,{html:z});
    op("Split block",pg=>{const ff=findBlock(pg,id);ff.b.html=a;if(ff.b.type==="toggle"&&ff.b.open){(ff.b.children=ff.b.children||[]).unshift(nb)}else ff.arr.splice(ff.i+1,0,nb)},[nb.id,0]);return}
  if(e.key==="Backspace"&&atStart(t)){e.preventDefault();commit();
    if(b.type!=="text"){turnInto([id],"text");focusBlock(id,0);return}
    if(f.parent&&f.parent.type!=="column"){indent([id],true);renderView();focusBlock(id,0);return}
    const pe=neighbor(id,-1);if(!pe)return;const pid=pe.dataset.id;const pf=findBlock(page,pid);if(!pf)return;
    if(TEXTY.has(pf.b.type)){const at=inlineText(pf.b.html).length;op("Merge blocks",pg=>{const A=findBlock(pg,pid),B=findBlock(pg,id);A.b.html=(A.b.html||"")+(B.b.html||"");const kids=B.b.children||[];B.arr.splice(B.i,1,...kids);if(B.parent&&B.parent.type==="column"&&!B.arr.length)B.arr.push(mkBlock("text"))},[pid,at]);
      const el=editableOf(document.querySelector('.blk[data-id="'+pid+'"]'));if(el){const tw=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);let n=at,node;const r=document.createRange();let ok=false;while((node=tw.nextNode())){if(n<=node.nodeValue.length){r.setStart(node,n);ok=true;break}n-=node.nodeValue.length}if(ok){r.collapse(true);const s=getSelection();s.removeAllRanges();s.addRange(r)}}}
    else if(!b.html&&!(b.children&&b.children.length)&&!(f.parent&&f.parent.type==="column"&&f.arr.length===1)){op("Delete",pg=>{const B=findBlock(pg,id);B.arr.splice(B.i,1)});selectBlocks([pid])}
    else selectBlocks([pid]);return}
  if(e.key==="Delete"&&atEnd(t)){const ne=neighbor(id,1);if(!ne)return;const nid=ne.dataset.id;const nf=findBlock(page,nid);if(!nf||!TEXTY.has(nf.b.type))return;e.preventDefault();const off=caretOffset(t);commit();
    op("Merge blocks",pg=>{const A=findBlock(pg,id),B=findBlock(pg,nid);A.b.html=(A.b.html||"")+(B.b.html||"");const kids=B.b.children||[];B.arr.splice(B.i,1,...kids)},[id,off]);return}
  if(e.key==="ArrowUp"||e.key==="ArrowDown"){if(e.shiftKey||m||e.altKey)return;const up=e.key==="ArrowUp";const cr=caretRect(t),er=t.getBoundingClientRect();const lh=parseFloat(getComputedStyle(t).lineHeight)||24;
    const edge=!cr||(up?cr.top-er.top<lh*.7:er.bottom-cr.bottom<lh*.7);if(!edge)return;const n=neighbor(id,up?-1:1);if(!n){if(up){e.preventDefault();const ti=$(".ptitle");ti&&ti.focus()}return}
    const ne=editableOf(n);if(!ne||ne.contentEditable==="false"){e.preventDefault();selectBlocks([n.dataset.id]);return}e.preventDefault();ne.focus();const nr=ne.getBoundingClientRect();const x=cr?cr.left:er.left;let rg=null;
    try{rg=document.caretRangeFromPoint(clamp(x,nr.left+1,nr.right-1),up?nr.bottom-Math.min(8,nr.height/2):nr.top+Math.min(8,nr.height/2))}catch{}
    if(rg&&ne.contains(rg.startContainer)){const s=getSelection();s.removeAllRanges();s.addRange(rg)}else setCaret(ne,up?"end":0);return}
  if(e.key==="ArrowLeft"&&atStart(t)&&!e.shiftKey&&!e.metaKey){const n=neighbor(id,-1);if(n){e.preventDefault();focusBlock(n.dataset.id,"end")}return}
  if(e.key==="ArrowRight"&&atEnd(t)&&!e.shiftKey&&!e.metaKey){const n=neighbor(id,1);if(n){e.preventDefault();focusBlock(n.dataset.id,0)}return}}
/* Shift+Tab in a code block removes one indent (two spaces or a tab) from the start of the caret's line, as in Notion */
function codeOutdent(t){const s=getSelection();if(!s.rangeCount)return;const txt=preText(t);const r=document.createRange();r.selectNodeContents(t);r.setEnd(s.focusNode,s.focusOffset);
  const pre=document.createElement("pre");pre.append(r.cloneContents());const off=preText(pre).length;const ls=txt.lastIndexOf("\n",off-1)+1;const lead=txt.slice(ls).match(/^(\t| {1,2})/);if(!lead)return;
  const nt=txt.slice(0,ls)+txt.slice(ls+lead[1].length);t.textContent=nt+(/\n$/.test(nt)?"\n":"");setCaretText(t,Math.max(ls,off-lead[1].length));syncEl(t)}
function setCaretText(el,n){const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);let node;while((node=w.nextNode())){if(n<=node.data.length){const r=document.createRange();r.setStart(node,n);r.collapse(true);const s=getSelection();s.removeAllRanges();s.addRange(r);return}n-=node.data.length}setCaret(el,"end")}
function toggleCode(t){const s=getSelection();if(!s.rangeCount||s.isCollapsed)return;const r=s.getRangeAt(0);const anc=r.commonAncestorContainer;const inCode=(anc.nodeType===1?anc:anc.parentElement).closest("code");inFmt=true;
  try{if(inCode&&t.contains(inCode)){const txt=document.createTextNode(inCode.textContent);inCode.replaceWith(txt);const nr=document.createRange();nr.selectNode(txt);s.removeAllRanges();s.addRange(nr)}else{document.execCommand("insertHTML",false,'<code data-new="1">'+esc(s.toString())+"</code>");const c=t.querySelector("code[data-new]");if(c){c.removeAttribute("data-new");const nr=document.createRange();nr.selectNodeContents(c);s.removeAllRanges();s.addRange(nr)}}}finally{inFmt=false}syncEl(t)}
function wrapColor(t,c){const s=getSelection();if(!s.rangeCount||s.isCollapsed)return;if(c){S.lastColor=c;saveS()}const r=s.getRangeAt(0);const d=h("div");d.append(r.cloneContents());d.querySelectorAll("span[data-c]").forEach(x=>x.replaceWith(...x.childNodes));const inner=cleanInline(d.innerHTML);
  inFmt=true;try{document.execCommand("insertHTML",false,c?'<span data-c="'+c+'">'+inner+"</span>":inner)}finally{inFmt=false}syncEl(t)}
function linkPrompt(t){const s=getSelection();if(!s.rangeCount)return;const saved=s.getRangeAt(0).cloneRange();const rect=saved.getBoundingClientRect();
  const inp=h("input.pin",{type:"text",placeholder:L("Paste a link or search pages")});const list=h("div");const el=h("div",{style:{width:"300px"}},inp,list);
  const apply=(html)=>{closePops(0);t.focus();const s2=getSelection();s2.removeAllRanges();s2.addRange(saved);inFmt=true;try{document.execCommand("insertHTML",false,html)}finally{inFmt=false}syncEl(t)};
  const text=()=>esc(saved.toString());
  const draw=()=>{const q=inp.value.trim();list.replaceChildren();const u=safeUrl(q);if(u)list.append(h("button.mi",{onclick:()=>apply('<a href="'+esc(u)+'">'+text()+"</a>")},ic("link"),h("span.ml",L("Link to web page"))));
    if(q)for(const r of searchPages(q,6))list.append(h("button.mi",{onclick:()=>apply('<a data-page="'+r.p.id+'" contenteditable="false">'+esc(titleOf(r.p))+"</a>")},h("span.em",pageIcon(r.p)),U(titleOf(r.p),"ml")))};
  inp.addEventListener("input",draw);inp.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();e.stopPropagation();const b=list.querySelector(".mi");if(b)b.click();else toast(L("That doesn't look like a link."))}else if(e.key==="Escape"){e.preventDefault();e.stopPropagation();closePops(0);t.focus();const s2=getSelection();s2.removeAllRanges();s2.addRange(saved)}e.stopPropagation()});
  popover({x:rect.left,y:rect.bottom+4},el);inp.focus()}
function linkPop(a,t){const url=a.getAttribute("href");const el=h("div",{style:{padding:"6px"}},h("div",{style:{display:"flex",gap:"6px",alignItems:"center",maxWidth:"320px"}},h("a",{href:safeUrl(url)||"#",target:"_blank",rel:"noopener noreferrer","data-no-i18n":"",style:{flex:"1",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",color:"var(--acc)"}},url),
    h("button.ib",{title:L("Copy link"),"aria-label":L("Copy link"),onclick:()=>{copyText(url);closePops(0)}},ic("copy")),
    t.isContentEditable?h("button.ib",{title:L("Remove link"),"aria-label":L("Remove link"),onclick:()=>{closePops(0);a.replaceWith(...a.childNodes);syncEl(t)}},ic("x")):null));popover(a,el)}
async function chooseImage(blockId){const f=await pickFile("image/png,image/jpeg,image/gif,image/webp");if(!f)return;if(!/^image\/(png|jpeg|gif|webp)$/.test(f.type)){toast(L("Choose a PNG, JPG, GIF or WebP image."));return}if(f.size>20e6){toast(L("That image is larger than 20 MB."));return}
  const id=await Assets.put(f,f.name);op("Add image",pg=>{const ff=findBlock(pg,blockId);if(ff){ff.b.asset=id;ff.b.name=f.name}})}
function tableEdit(id,act,r,c){op("Edit table",pg=>{const f=findBlock(pg,id);if(!f)return;const b=f.b;const w=b.rows[0].length;
  if(act==="rowAfter")b.rows.splice(r+1,0,Array(w).fill(""));else if(act==="rowBefore")b.rows.splice(r,0,Array(w).fill(""));else if(act==="colAfter")b.rows.forEach(x=>x.splice(c+1,0,""));else if(act==="colBefore")b.rows.forEach(x=>x.splice(c,0,""));
  else if(act==="delRow"){if(b.rows.length>1)b.rows.splice(r,1)}else if(act==="delCol"){if(w>1)b.rows.forEach(x=>x.splice(c,1))}else if(act==="header")b.header=!b.header})}
function tableMenu(at,td){const id=td.closest(".blk").dataset.id;const r=td.parentNode.rowIndex,c=td.cellIndex;menu(at,[{label:"Insert row above",icon:"plus",on:()=>tableEdit(id,"rowBefore",r)},{label:"Insert row below",icon:"plus",on:()=>tableEdit(id,"rowAfter",r)},{label:"Insert column left",icon:"plus",on:()=>tableEdit(id,"colBefore",r,c)},{label:"Insert column right",icon:"plus",on:()=>tableEdit(id,"colAfter",r,c)},{sep:1},{label:"Header row",icon:"table",on:()=>tableEdit(id,"header")},{sep:1},{label:"Delete row",icon:"trash",danger:true,on:()=>tableEdit(id,"delRow",r)},{label:"Delete column",icon:"trash",danger:true,on:()=>tableEdit(id,"delCol",r,c)}])}
function onClick(e){const page=curPage();if(!page)return;const t=e.target;const blkEl=t.closest(".blk");const id=blkEl&&blkEl.dataset.id;
  const a=t.closest("a");
  if(a&&a.hasAttribute("data-page")&&a.closest(".bt,td,.bcap")){e.preventDefault();const pid=a.getAttribute("data-page");if(P.has(pid)){if(e.metaKey||e.ctrlKey)openTab(pid);else go(pid)}else toast(L("Page not found"));return}
  if(a&&a.hasAttribute("href")&&a.closest(".bt,td,.bcap")){e.preventDefault();linkPop(a,a.closest("[contenteditable]")||a.parentElement);return}
  const g=t.closest("[data-go]");if(g){e.preventDefault();const pid=g.getAttribute("data-go");if(pid){if(e.metaKey||e.ctrlKey)openTab(pid);else go(pid)}return}
  if(!id)return;
  if(t.closest(".cb")){commit();op("Check to-do",pg=>{const f=findBlock(pg,id);if(f)f.b.checked=!f.b.checked});return}
  if(t.closest(".tg")){commit();op("Toggle",pg=>{const f=findBlock(pg,id);if(f)f.b.open=!f.b.open});return}
  if(t.closest("[data-empty-toggle]")){const nb=mkBlock("text");op("New block",pg=>{const f=findBlock(pg,id);if(f){f.b.children=[nb];f.b.open=true}},[nb.id,0]);return}
  if(t.closest('[data-type="callout"]>.brow>.mk')&&t.closest(".blk")===blkEl){emojiPicker(t.closest(".mk"),em=>{if(em)op("Change icon",pg=>{const f=findBlock(pg,id);if(f)f.b.icon=em})});return}
  if(t.closest("[data-copy-code]")){const f=findBlock(page,id);if(f)copyText(f.b.text||"");return}
  if(t.closest("[data-tadd]")){const f=findBlock(page,id);if(!f)return;const k=t.closest("[data-tadd]").dataset.tadd;if(k==="row")tableEdit(id,"rowAfter",f.b.rows.length-1);else tableEdit(id,"colAfter",0,f.b.rows[0].length-1);return}
  if(t.closest("[data-pick-image]")){chooseImage(id);return}
  if(t.closest("[data-file]")){const aid=t.closest("[data-file]").dataset.file;Assets.get(aid).then(r=>{if(r)saveFile(r.name||"file",r.blob);else toast(L("File not found"))});return}
  if(t.closest(".bimg")||t.tagName==="HR"){selectBlocks([id]);return}
  if(t.closest(".ga")){commit();const f=findBlock(page,id);if(e.altKey){const nb=mkBlock("text");op("New block",pg=>{const ff=findBlock(pg,id);ff.arr.splice(ff.i,0,nb)},[nb.id,0]);return}
    if(f&&f.b.type==="text"&&!f.b.html){focusBlock(id,0);document.execCommand("insertText",false,"/");return}
    const nb=mkBlock("text");op("New block",pg=>insertAfter(pg,id,[nb]),[nb.id,0]);document.execCommand("insertText",false,"/");return}}
function blockMenu(el,ids){const page=curPage();if(!page||!el)return;const f=findBlock(page,ids[0]);if(!f)return;const b=f.b;const texty=ids.every(i=>{const x=findBlock(page,i);return x&&(TEXTY.has(x.b.type)||x.b.type==="code")});
  const colorItems=[{head:L("Text color")},{label:"Default",swatch:h("span.swatch","A"),on:()=>setColor(ids,null)},...COLORS.map(c=>({label:cap(c),swatch:h("span.swatch",{"data-c":c},"A"),on:()=>setColor(ids,c)})),{head:L("Background color")},...COLORS.map(c=>({label:cap(c)+" background",swatch:h("span.swatch",{"data-c":c+"_bg"},"A"),on:()=>setColor(ids,c+"_bg")}))];
  const btxt=ids.map(i=>{const x=findBlock(page,i);return x?inlineText(x.b.html||""):""}).join(" ");const nW=wordCount(btxt),nC=btxt.length;
  const sk=(label,instr)=>({label,icon:"spark",on:()=>{if(!sample){toast(NOAI());return}openAIBar(ids[0],{instr,label:L(label)},ids.length>1?ids:null)}});
  return menu(el.querySelector(".gh")||el,[{head:ids.length>1?Lf("{n} blocks",{n:ids.length}):L((BT[b.type]||[cap(b.type)])[0])},
    texty?{label:"Turn into",icon:"turn",sub:()=>turnItems(ids,ids.length===1?b.type:null,()=>{if(ids.every(i=>document.querySelector('.blk[data-id="'+i+'"]')))selectBlocks(ids)})}:null,
    {label:"Color",icon:"paint",sub:colorItems},
    b.type==="table"&&ids.length===1?{label:"Header row",icon:"table",toggle:!!b.header,on:()=>tableEdit(b.id,"header")}:null,
    b.type==="image"&&ids.length===1?{label:"Replace image",icon:"image",on:()=>chooseImage(b.id)}:null,
    b.type==="image"&&b.asset&&ids.length===1?{label:"Download",icon:"down2",on:()=>Assets.get(b.asset).then(r=>r&&saveFile(r.name||"image.png",r.blob))}:null,
    b.type==="callout"&&ids.length===1?{label:"Change icon",icon:"spark",on:()=>emojiPicker(el,em=>{if(em)op("Change icon",pg=>{const x=findBlock(pg,b.id);if(x)x.b.icon=em})})}:null,
    {sep:1},
    {label:"Copy link to block",icon:"link",kbd:MAC?"⌘⌃L":"Ctrl+Alt+L",hint:"Links to this page here.",on:()=>copyLink(page)},
    {label:"Duplicate",icon:"copy",kbd:MODK+"D",on:()=>dupBlocks(ids)},
    {label:"Move to",icon:"move",kbd:MODK+"⇧P",on:()=>pickPage({title:"Move to",exclude:null,noDb:true}).then(tid=>{if(!tid||tid===page.id)return;tx("Move to",()=>{const pg=M(page.id),tg=M(tid);const moved=[];for(const i of ids){const x=findBlock(pg,i);if(x){x.arr.splice(x.i,1);moved.push(x.b);if((x.b.type==="page"||x.b.type==="db")&&P.has(x.b.page)){M(x.b.page).parent=tid}}}tg.blocks.push(...moved);if(!pg.blocks.length)pg.blocks.push(mkBlock("text"))});clearSel();refresh(true);toast(Lf("Moved to {name}",{name:titleOf(P.get(tid))}),L("Undo"),undo)})},
    {label:"Delete",icon:"trash",kbd:"Del",danger:true,on:()=>delBlocks(ids)},
    {sep:1},texty?{label:"Ask Claude",icon:"spark",kbd:MODK+"J",on:()=>{if(!sample){toast(NOAI());return}openAIBar(ids[0],null,ids)}}:null,
    texty?{label:"Skills",icon:"spark",sub:()=>[sk("Improve writing","Improve the writing: clearer, tighter, same meaning and language."),sk("Proofread","Fix spelling and grammar only. Change nothing else."),sk("Explain","Explain this in simple terms."),sk("Reformat","Reformat this into clean, well-structured Markdown (headings, lists, tables where they help) without changing the words."),sk("Make shorter","Make it shorter while keeping the key points."),sk("Make longer","Make it longer with more detail and examples.")]}:null,
    {sep:1},{head:Lf("Last edited {t}",{t:ago(page.updated)})+" · "+Lf("{w} words, {c} characters",{w:nW,c:nC})}],{search:"Search actions…"})}
/* ⌘⇧P on selected blocks: the block menu's Move to, as in Notion */
function moveSelected(){const ids=selList();const el=ids.length&&document.querySelector('.blk[data-id="'+ids[0]+'"]');if(!el)return;const rec=blockMenu(el,ids);const r=rec&&rec.rows&&rec.rows.find(x=>x.it&&x.it.label==="Move to");if(r)r.act();else closePops(0)}
/* ----- paste ----- */
function onPaste(e){const t=e.target.closest("[contenteditable]");const page=curPage();if(!t||!page||page.locked)return;const cd=e.clipboardData;if(!cd)return;const blkEl=t.closest(".blk");if(!blkEl)return;const id=blkEl.dataset.id;
  const files=[...cd.files].filter(f=>/^image\/(png|jpeg|gif|webp)$/.test(f.type));
  if(files.length){e.preventDefault();addImages(files,id);return}
  const plain=cd.getData("text/plain")||"";
  if(t.tagName==="PRE"){e.preventDefault();document.execCommand("insertText",false,plain);return}
  if(t.tagName==="TD"||t.classList.contains("bcap")){e.preventDefault();document.execCommand("insertText",false,plain.replace(/\s*\n\s*/g," "));return}
  e.preventDefault();
  if(!getSelection().isCollapsed&&safeUrl(plain.trim())&&/^https?:/i.test(plain.trim())&&!/\s/.test(plain.trim())){const s=getSelection();inFmt=true;try{document.execCommand("insertHTML",false,'<a href="'+esc(plain.trim())+'">'+esc(s.toString())+"</a>")}finally{inFmt=false}syncEl(t);return}
  const blocks=clipBlocks(cd);if(!blocks.length)return;
  if(!getSelection().isCollapsed&&t.classList.contains("bt")){inFmt=true;try{document.execCommand("delete")}finally{inFmt=false}syncEl(t)}
  if(blocks.length===1&&blocks[0].type==="text"&&!blocks[0].children){inFmt=true;try{document.execCommand("insertHTML",false,cleanInline(blocks[0].html))}finally{inFmt=false}syncEl(t);return}
  const f=findBlock(page,id);
  if(!f||!t.classList.contains("bt")){commit();op("Paste",pg=>insertAfter(pg,id,blocks),[blocks[blocks.length-1].id,"end"]);return}
  /* split the block at the caret: the first pasted line joins the text before it, the text after the caret follows the last pasted block (Notion) */
  const a=fragHtml(edgeFrag(t,true)),z=fragHtml(edgeFrag(t,false));commit();let fid=null,foff="end";
  op("Paste",pg=>{const ff=findBlock(pg,id);const rest=blocks.slice();const merge=TEXTY.has(ff.b.type)&&rest[0].type==="text"&&!rest[0].children;
    if(merge)ff.b.html=a+rest.shift().html;else ff.b.html=a;
    if(z){const l=rest[rest.length-1];if(l&&TEXTY.has(l.type)&&!(l.children&&l.children.length)){foff=inlineText(l.html).length;l.html+=z}else{rest.push(mkBlock("text",{html:z}));foff=0}}
    const last=rest[rest.length-1]||ff.b;fid=last.id;if(!rest.length&&z)foff=inlineText(a).length;
    if(!merge&&!a&&!(ff.b.children&&ff.b.children.length))ff.arr.splice(ff.i,1,...rest);else ff.arr.splice(ff.i+1,0,...rest)});
  if(fid)focusBlock(fid,foff)}
async function addImages(files,afterId){const made=[];for(const f of files.slice(0,20)){if(f.size>20e6){toast(L("That image is larger than 20 MB."));continue}const aid=await Assets.put(f,f.name);made.push(mkBlock("image",{asset:aid,name:f.name,cap:""}))}
  if(made.length)op("Add image",pg=>insertAfter(pg,afterId,made))}
/* ----- mouse: drag handle, multi-select, format toolbar ----- */
let drag=null;
$("#view").addEventListener("mousedown",e=>{const page=curPage();if(!page||e.button!==0)return;const body=e.target.closest(".pbody");
  const gh=e.target.closest(".gh");
  if(gh&&!page.locked){e.preventDefault();const blk=gh.closest(".blk");drag={kind:"handle",id:blk.dataset.id,x:e.clientX,y:e.clientY,moved:false,el:blk};return}
  if(e.target.closest(".gut,.dbinline,.stbl,.codebar,.bph,.mk,button,input,select"))return;
  if(!body&&!e.target.closest(".page"))return;if(!$(".pbody"))return;
  if(e.target.closest(".ptitle,.props,.phead,.cover,.dbh"))return;
  const blk=e.target.closest(".pbody .blk");
  if(e.shiftKey&&blk&&(selBlocks.size||document.activeElement.closest(".blk"))){const from=selAnchor&&selBlocks.size?selAnchor:(document.activeElement.closest(".blk")||{}).dataset?.id;if(from&&from!==realId(blk)){e.preventDefault();selAnchor=from;selRange(from,realId(blk));return}}
  if(selBlocks.size)clearSel();
  drag={kind:"select",start:blk?realId(blk):null,x:e.clientX,y:e.clientY,moved:false,inText:!!e.target.closest("[contenteditable=true],[contenteditable=plaintext-only]")}});
const realId=el=>{while(el&&(el.dataset.type==="column"||el.dataset.type==="columns"))el=el.querySelector(".blk:not([data-type=column])");return el?el.dataset.id:null};
function blockAtY(y){const all=flatBlocks();let best=null,bd=1e9;for(const el of all){const r=el.querySelector(":scope>.brow").getBoundingClientRect();const d=y<r.top?r.top-y:y>r.bottom?y-r.bottom:0;if(d<bd){bd=d;best=el}}return best}
addEventListener("mousemove",e=>{if(!drag)return;if(!(e.buttons&1)){endDrag(e,true);return}if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<5)return;drag.moved=true;
  if(drag.kind==="handle"){const ids=selBlocks.has(drag.id)?selList():[drag.id];drag.ids=ids;let tgt=document.elementFromPoint(e.clientX+60<innerWidth?Math.max(e.clientX,drag.el.getBoundingClientRect().left+50):e.clientX,e.clientY);tgt=tgt&&tgt.closest(".pbody .blk:not([data-type=column]):not([data-type=columns])");if(!tgt)tgt=blockAtY(e.clientY);
    let line=$("#dropline");if(!line){line=h("div#dropline");document.body.append(line)}
    if(!tgt||ids.some(i=>{const el=document.querySelector('.blk[data-id="'+i+'"]');return el&&el.contains(tgt)})){line.hidden=true;drag.target=null;return}
    const r=tgt.getBoundingClientRect();const after=e.clientY>r.top+r.height/2;drag.target={id:tgt.dataset.id,after};line.hidden=false;line.style.left=r.left+"px";line.style.width=r.width+"px";line.style.top=(after?r.bottom:r.top-2)+"px";
    const sc=$("#scroll"),sr=sc.getBoundingClientRect();if(e.clientY<sr.top+40)sc.scrollTop-=14;else if(e.clientY>sr.bottom-40)sc.scrollTop+=14;return}
  if(drag.kind==="select"){const el=blockAtY(e.clientY);if(!el)return;const id=el.dataset.id;if(!drag.start){drag.start=id}
    if(id!==drag.start||selBlocks.size||!drag.inText){e.preventDefault();selAnchor=drag.start;selRange(drag.start,id)}}});
function endDrag(e,cancel){const d=drag;drag=null;const line=$("#dropline");line&&line.remove();if(!d)return;
  if(d.kind==="handle"){if(!d.moved&&!cancel){if(!selBlocks.has(d.id))selectBlocks([d.id]);blockMenu(d.el,selList());return}
    if(d.target&&!cancel){const page=curPage();const ids=d.ids;tx("Move block",()=>{const pg=M(page.id);const moved=[];for(const i of ids){const f=findBlock(pg,i);if(f){f.arr.splice(f.i,1);moved.push(f.b);if(f.parent&&f.parent.type==="column"&&!f.arr.length)f.arr.push(mkBlock("text"))}}const t=findBlock(pg,d.target.id);if(t)t.arr.splice(t.i+(d.target.after?1:0),0,...moved);else pg.blocks.push(...moved)});renderView();selectBlocks(ids)}}}
addEventListener("mouseup",e=>{if(drag)endDrag(e,false)});
$("#view").addEventListener("click",e=>{const page=curPage();if(!page||page.locked||page.kind==="db"||inTrash(page))return;if(e.target.closest(".blk,.phead,.props,.cover,button,a,input"))return;if(selBlocks.size)return;const body=$(".pbody");if(!body)return;
  const lastEl=body.lastElementChild;if(lastEl&&e.clientY<lastEl.getBoundingClientRect().bottom)return;const last=page.blocks[page.blocks.length-1];
  if(last&&last.type==="text"&&!last.html&&!(last.children&&last.children.length)){focusBlock(last.id,0);return}const nb=mkBlock("text");op("New block",pg=>{pg.blocks.push(nb)},[nb.id,0])});
$("#view").addEventListener("dragover",e=>{if([...e.dataTransfer.types].includes("Files"))e.preventDefault()});
$("#view").addEventListener("drop",e=>{const fs=[...e.dataTransfer.files];if(!fs.length)return;e.preventDefault();const imgs=fs.filter(f=>/^image\/(png|jpeg|gif|webp)$/.test(f.type));const page=curPage();
  if(imgs.length===fs.length&&page&&page.kind==="page"&&!page.locked){const el=blockAtY(e.clientY);addImages(imgs,el?el.dataset.id:null)}else importFiles(fs)});
let fmtEl=null;
function hideFmt(){if(fmtEl){fmtEl.remove();fmtEl=null}}
document.addEventListener("selectionchange",()=>{clearTimeout(hideFmt.t);hideFmt.t=setTimeout(showFmt,120)});
function showFmt(){const s=getSelection();const page=curPage();if(!page||page.locked||!s.rangeCount||s.isCollapsed||POPS.length||MODALS.length||(drag&&drag.moved)){if(!POPS.length||!fmtEl||!POPS.some(p=>p.fromFmt))hideFmt();return}
  const node=s.anchorNode&&(s.anchorNode.nodeType===1?s.anchorNode:s.anchorNode.parentElement);const t=node&&node.closest(".pbody .bt,.pbody td,.pbody .bcap");const t2=s.focusNode&&(s.focusNode.nodeType===1?s.focusNode:s.focusNode.parentElement);
  if(!t||!t.isContentEditable||!t2||t2.closest(".bt,td,.bcap")!==t||t.closest(".dbinline")){hideFmt();return}
  const r=s.getRangeAt(0).getBoundingClientRect();if(!r.width&&!r.height){hideFmt();return}const blkEl=t.closest(".blk");const id=blkEl.dataset.id;const f=findBlock(page,id);if(!f)return;
  const cmd=(c)=>e=>{e.preventDefault();t.focus();commit();if(c==="code")toggleCode(t);else document.execCommand(c);upd()};
  const B=(label,title,fn,cls)=>h("button"+(cls||""),{type:"button",title:L(title),"aria-label":L(title),onmousedown:e=>e.preventDefault(),onclick:fn},label);
  hideFmt();const isBt=t.classList.contains("bt");const saved=s.getRangeAt(0).cloneRange();
  const restore=()=>{try{t.focus({preventScroll:true});const ss=getSelection();ss.removeAllRanges();ss.addRange(saved)}catch{}};
  const selAI=preset=>e=>{e&&e.preventDefault&&e.preventDefault();if(!sample){toast(NOAI());return}restore();openAIBar(id,preset||null,null,true)};
  const colorMenu=e=>{const rec=menu(e.currentTarget,[{head:L("Text color")},{label:"Default",swatch:h("span.swatch","A"),on:()=>{t.focus();restore();wrapColor(t,null)}},...COLORS.map(c=>({label:cap(c),swatch:h("span.swatch",{"data-c":c},"A"),on:()=>{restore();wrapColor(t,c)}})),{head:L("Background color")},...COLORS.map(c=>({label:cap(c)+" background",swatch:h("span.swatch",{"data-c":c+"_bg"},"A"),on:()=>{restore();wrapColor(t,c+"_bg")}}))],{nofocus:true});rec.fromFmt=true};

  const skill=(label,instr)=>h("button.fsk",{type:"button",onmousedown:e=>e.preventDefault(),onclick:selAI({instr,label:L(label)})},ic("spark"),h("span",L(label)));
  /* Notion's selection card: turn into / A B I U Tx / link strike code equation … / comment reaction suggest / Skills / Edit with AI */
  fmtEl=h("div#fmt.fcard",{role:"toolbar",onmousedown:e=>{if(e.target.tagName!=="INPUT")e.preventDefault()}},
    isBt?h("div.frow",B([ic("text"),U(L(f.b.type==="text"?"Normal Text":(BT[f.b.type]||BT.text)[0])),ic("chev")],"Turn into",e=>{const rec=menu(e.currentTarget,turnItems([id],f.b.type,hideFmt),{side:"right"});rec.fromFmt=true},".fturn")):null,
    h("div.frow",B([h("span",{style:{fontWeight:"600"}},"A")],"Text color",colorMenu),B(h("b","B"),"Bold",cmd("bold"),".f-b"),B(h("i","i"),"Italic",cmd("italic"),".f-i"),B(h("u","U"),"Underline",cmd("underline"),".f-u"),B(h("span",{style:{textDecoration:"line-through"}},"Tx"),"Clear formatting",e=>{e.preventDefault();t.focus();commit();document.execCommand("removeFormat");const sl=getSelection();if(sl.rangeCount){const rg=sl.getRangeAt(0);t.querySelectorAll("span[data-c],code").forEach(x=>{if(rg.intersectsNode(x))x.replaceWith(...x.childNodes)})}syncEl(t);upd()})),
    h("div.frow",B(ic("link"),"Add link",e=>{e.preventDefault();linkPrompt(t)}),B(h("s","S"),"Strikethrough",cmd("strikeThrough"),".f-s"),B(ic("code"),"Code",cmd("code"),".f-c"),B(h("span",{style:{fontStyle:"italic",fontFamily:"serif"}},"√x"),"Equation (kept as inline code)",cmd("code")),B(ic("dots"),"More actions",e=>{e.preventDefault();hideFmt();blockMenu(blkEl,[id])})),
    sample?h("div.fsh",L("Skills")):null,
    sample?h("div.fskills",skill("Improve writing","Improve the writing: clearer, tighter, same meaning and language."),skill("Proofread","Fix spelling and grammar only. Change nothing else."),skill("Explain","Explain this in simple terms."),skill("Reformat","Reformat this into clean, well-structured Markdown (headings, lists, tables where they help) without changing the words."),skill("Make shorter","Make it shorter while keeping the key points."),skill("Make longer","Make it longer with more detail and examples."),skill("Simplify language","Rewrite it in simpler words and shorter sentences. Keep the meaning and the language."),
      h("button.fsk",{type:"button",onmousedown:e=>e.preventDefault(),onclick:e=>{const rec=menu(e.currentTarget,LANGS.map(([en,nat])=>({label:nat,user:true,on:selAI({instr:"Translate into "+en+". Output only the translation.",label:L("Translate")})})),{nofocus:true,side:"right"});rec.fromFmt=true}},ic("globe"),h("span",L("Translate")),ic("chev")),
      h("button.fsk",{type:"button",onmousedown:e=>e.preventDefault(),onclick:e=>{const rec=menu(e.currentTarget,TONES.map(x=>({label:x,on:selAI({instr:"Rewrite in a "+x.toLowerCase()+" tone. Keep the meaning and the language.",label:L("Change tone")})})),{nofocus:true,side:"right"});rec.fromFmt=true}},ic("text"),h("span",L("Change tone")),ic("chev"))):null,
    h("button.fedit",{type:"button",title:L("Edit with Claude")+" ("+MODK+"J)",onmousedown:e=>e.preventDefault(),onclick:selAI(null)},ic("spark"),h("span",L("Edit with Claude"))));
  const upd=()=>{if(!fmtEl)return;for(const [c,k] of [["bold",".f-b"],["italic",".f-i"],["underline",".f-u"],["strikeThrough",".f-s"]]){let on=false;try{on=document.queryCommandState(c)}catch{}const b=fmtEl.querySelector(k);b&&b.classList.toggle("on",on)}};
  document.body.append(fmtEl);const w=fmtEl.offsetWidth,hh=fmtEl.offsetHeight;let x=clamp(r.left,8,innerWidth-w-8),y=r.bottom+8;if(y+hh>innerHeight-8)y=Math.max(50,r.top-hh-8);fmtEl.style.left=x+"px";fmtEl.style.top=y+"px";upd()}
/* the "/" and "@" menus follow the caret while the page scrolls (typing at the window bottom scrolls the caret into view right after "/"); they close only when the caret leaves the view (QA r2) */
$("#scroll").addEventListener("scroll",()=>{hideFmt();if(!ipop)return;const t=document.activeElement;const cr=t&&t.isContentEditable?caretRect(t):null;const sr=$("#scroll").getBoundingClientRect();
  if(!cr||cr.bottom<sr.top||cr.top>sr.bottom){closeIpop();return}const m=ipop.rec&&ipop.rec.el;if(m&&m.isConnected){m.style.maxHeight="";placePop(m,{x:cr.left,y:cr.bottom+2})}},{passive:true});

/* Notion ⌘⌥T / Ctrl+Alt+T: expand or close every toggle on the page (one undo step) */
function toggleAll(){const page=curPage();if(!page||page.locked)return;let anyOpen=false;walk(page.blocks,b=>{if(b.type==="toggle"||/^h[1-4]$/.test(b.type)&&b.children&&b.children.length&&"open" in b){if(b.open!==false)anyOpen=true}});
  op("Toggle all",pg=>{walk(pg.blocks,b=>{if(b.type==="toggle"||/^h[1-4]$/.test(b.type)&&"open" in b)b.open=!anyOpen})})}
