/* ---------- HTML -> blocks (paste and Notion HTML export) ---------- */
const BLOCKTAGS=new Set(["P","DIV","UL","OL","LI","H1","H2","H3","H4","H5","H6","BLOCKQUOTE","PRE","TABLE","HR","FIGURE","DETAILS","SECTION","ARTICLE","HEADER","FOOTER","MAIN","NAV","ASIDE","IMG","DL","DT","DD"]);
function domBlocks(root,ctx={}){
  const colorOf=el=>{const m=(el.getAttribute("class")||"").match(/(?:block-color|highlight)-([a-z]+)(_background)?/);if(!m||!COLORS.includes(m[1]))return null;return m[1]+(m[2]?"_bg":"")};
  const inl=el=>{const c=el.cloneNode(true);c.querySelectorAll("ul,ol,details,table,pre,blockquote,figure,.indented,.checkbox,input,summary,img").forEach(x=>x.remove());
    c.querySelectorAll("a[href]").forEach(a=>{const id=ctx.href?ctx.href(a.getAttribute("href")):null;if(id)a.setAttribute("data-page",id)});
    c.querySelectorAll("mark,span").forEach(s=>{const col=colorOf(s);if(col){s.setAttribute("data-c",col);return}const st=s.getAttribute("style")||"";let n=s;const wrap=t=>{const w=c.ownerDocument.createElement(t);while(n.firstChild)w.append(n.firstChild);n.append(w)};
      if(/font-weight:\s*(bold|[6-9]00)/.test(st))wrap("b");if(/font-style:\s*italic/.test(st))wrap("i");if(/text-decoration[^;]*line-through/.test(st))wrap("s");if(/text-decoration[^;]*underline|border-bottom:\s*0?\.05em/.test(st))wrap("u")});
    c.querySelectorAll("time").forEach(t=>{const d=parseDateVal(t.textContent.trim());if(d)t.setAttribute("data-d",d.s)});
    return cleanInline(c.innerHTML).replace(/^(\s|<br>)+|(\s|<br>)+$/g,"")};
  const nested=el=>{const out=[];for(const ch of el.children){if(["UL","OL","DETAILS","TABLE","PRE","BLOCKQUOTE","FIGURE"].includes(ch.tagName)||ch.classList.contains("indented")||ch.classList.contains("column-list"))out.push(...(ch.classList.contains("indented")?domBlocks(ch,ctx):one(ch)))}return out};
  const withKids=(b,kids)=>{if(kids.length)b.children=kids;return b};
  const paint=(b,el)=>{const c=colorOf(el);if(c)b.color=c;return b};
  function one(el){const t=el.tagName;const cls=el.classList;
    if(/^H[1-6]$/.test(t)){const html=inl(el);return html?[paint(mkBlock("h"+Math.min(3,+t[1]),{html}),el)]:[]}
    if(t==="P"){const img=el.querySelector("img");const html=inl(el);const out=[];if(html)out.push(withKids(paint(mkBlock("text",{html}),el),nested(el)));if(img&&ctx.img){const b=ctx.img(img.getAttribute("src"),img.getAttribute("alt")||"");b&&out.push(b)}return out}
    if(t==="UL"||t==="OL"){const out=[];for(const li of el.children){if(li.tagName!=="LI"){out.push(...one(li));continue}
        const det=[...li.children].find(c=>c.tagName==="DETAILS");if(cls.contains("toggle")&&det){out.push(...one(det));continue}
        const cb=li.querySelector(":scope>.checkbox,:scope>input[type=checkbox],:scope>label>input[type=checkbox],:scope>p>input[type=checkbox]");
        if(cls.contains("to-do-list")||cb||li.hasAttribute("data-checked")){const on=cb?(cb.classList.contains("checkbox-on")||cb.checked||cb.hasAttribute("checked")):li.getAttribute("data-checked")==="true";out.push(withKids(paint(mkBlock("todo",{html:inl(li),checked:!!on}),el),nested(li)))}
        else out.push(withKids(paint(mkBlock(t==="OL"?"num":"bul",{html:inl(li)}),el),nested(li)))}return out}
    if(t==="DETAILS"){const s=el.querySelector(":scope>summary");const kids=[];for(const ch of el.children)if(ch!==s)kids.push(...one(ch));return [withKids(mkBlock("toggle",{html:s?inl(s):"",open:false}),kids)]}
    if(t==="BLOCKQUOTE"){return [withKids(paint(mkBlock("quote",{html:inl(el)}),el),nested(el))]}
    if(t==="PRE"){const code=el.querySelector("code");const m=code&&(code.getAttribute("class")||"").match(/language-([\w+#.-]+)/);return [mkBlock("code",{text:(code||el).textContent.replace(/\n$/,""),lang:m?m[1]:""})]}
    if(t==="HR")return [mkBlock("div")];
    if(t==="TABLE"){if(cls.contains("collection-content")&&ctx.collection){const b=ctx.collection(el);return b?[b]:[]}if(cls.contains("properties"))return [];
      const rows=[...el.querySelectorAll("tr")].filter(tr=>tr.closest("table")===el).map(tr=>[...tr.children].filter(c=>c.tagName==="TD"||c.tagName==="TH").map(c=>inl(c)));if(!rows.length)return [];
      const w=Math.max(...rows.map(r=>r.length),1);rows.forEach(r=>{while(r.length<w)r.push("")});return [mkBlock("table",{rows,header:!!el.querySelector("thead,th")})]}
    if(t==="IMG"){const b=ctx.img?ctx.img(el.getAttribute("src"),el.getAttribute("alt")||""):null;return b?[b]:[]}
    if(t==="FIGURE"){if(cls.contains("callout")){const divs=[...el.children];const iconEl=el.querySelector(".icon");const body=divs[divs.length-1]||el;const kids=[];let html="";
        const hasBlocks=[...body.children].some(c=>BLOCKTAGS.has(c.tagName));if(hasBlocks){const bs=domBlocks(body,ctx);if(bs.length&&TEXTY.has(bs[0].type)&&bs[0].type==="text"){html=bs[0].html;kids.push(...(bs[0].children||[]),...bs.slice(1))}else kids.push(...bs)}else html=inl(body);
        return [withKids(paint(mkBlock("callout",{html,icon:(iconEl&&iconEl.textContent.trim().slice(0,16))||"💡"}),el),kids)]}
      if(cls.contains("link-to-page")){const a=el.querySelector("a");const id=a&&ctx.href?ctx.href(a.getAttribute("href")):null;if(id)return [ctx.pageBlock?ctx.pageBlock(id):mkBlock("link",{page:id})];const html=inl(el);return html?[mkBlock("text",{html})]:[]}
      const img=el.querySelector("img");if(img&&ctx.img){const b=ctx.img(img.getAttribute("src"),img.getAttribute("alt")||"");if(b){const fc=el.querySelector("figcaption");if(fc&&b.type==="image")b.cap=inl(fc);return [b]}}
      const a=el.querySelector("a[href]");if(a&&ctx.file){const b=ctx.file(a.getAttribute("href"),a.textContent.trim());if(b)return [b]}
      const out=[];for(const ch of el.children)out.push(...one(ch));if(!out.length){const html=inl(el);if(html)out.push(mkBlock("text",{html}))}return out}
    if(cls.contains("column-list")){const cols=[...el.children].filter(c=>c.classList.contains("column")).map(c=>({id:uid(),type:"column",children:(x=>x.length?x:[mkBlock("text")])(domBlocks(c,ctx))}));if(cols.length>=2)return [{id:uid(),type:"columns",children:cols}];return cols[0]?cols[0].children:[]}
    if(cls.contains("collection-content")&&t==="DIV"){const tb=el.querySelector("table.collection-content");if(tb&&ctx.collection){const b=ctx.collection(tb,(el.querySelector(".collection-title")||{}).textContent);return b?[b]:[]}}
    if(t==="LI")return [mkBlock("bul",{html:inl(el)})];
    if(DROPTAG.has(t)||t==="NAV")return [];
    return domBlocks(el,ctx)}
  const out=[];let run=null;const flush=()=>{if(run){const html=inl(run);if(html)out.push(mkBlock("text",{html}));run=null}};
  for(const n of root.childNodes){if(n.nodeType===3){if(n.nodeValue.trim()){run=run||root.ownerDocument.createElement("span");run.append(n.cloneNode())}else if(run)run.append(n.cloneNode());continue}
    if(n.nodeType!==1)continue;if(n.tagName==="BR"){flush();continue}
    if(BLOCKTAGS.has(n.tagName)||n.querySelector&&n.querySelector("p,div,ul,ol,h1,h2,h3,table,pre,blockquote,figure")){flush();out.push(...one(n))}else{run=run||root.ownerDocument.createElement("span");run.append(n.cloneNode(true))}}
  flush();return out}
/* ---------- import: Notion export zip (Markdown & CSV, or HTML) ---------- */
const dirOf=p=>{const i=p.lastIndexOf("/");return i<0?"":p.slice(0,i)};
const baseOf=p=>p.slice(p.lastIndexOf("/")+1);
const dec=s=>{try{return decodeURIComponent(s)}catch{return s}};
function resolveRel(dir,rel){rel=String(rel||"").split("#")[0].split("?")[0];if(!rel||/^[a-z][a-z0-9+.-]*:/i.test(rel))return null;rel=dec(rel);const parts=(rel[0]==="/"?[]:dir?dir.split("/"):[]);for(const s of rel.split("/")){if(!s||s===".")continue;if(s==="..")parts.pop();else parts.push(s)}return parts.join("/")}
const MIME={png:"image/png",jpg:"image/jpeg",jpeg:"image/jpeg",gif:"image/gif",webp:"image/webp",svg:"image/svg+xml",pdf:"application/pdf",txt:"text/plain",csv:"text/csv",md:"text/markdown",mp4:"video/mp4",mp3:"audio/mpeg",zip:"application/zip",docx:"application/vnd.openxmlformats-officedocument.wordprocessingml.document",xlsx:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"};
const extOf=p=>{const m=baseOf(p).match(/\.([A-Za-z0-9]{1,8})$/);return m?m[1].toLowerCase():""};
function inferType(name,vals,total){if(!vals.length)return "text";const every=fn=>vals.every(fn);
  if(vals.length===total&&every(v=>v==="Yes"||v==="No"))return "checkbox";
  if(every(v=>/^-?[\d,]*\.?\d+%?$/.test(v)&&isFinite(parseFloat(v.replace(/,/g,"")))))return "number";
  if(every(v=>!!parseDateVal(v)))return /created/i.test(name)&&false?"created_time":"date";
  if(every(v=>/^https?:\/\/\S+$/.test(v)))return "url";
  if(every(v=>/^[^\s@,]+@[^\s@,]+\.[^\s@,]+$/.test(v)))return "email";
  if(every(v=>/\(https:\/\/www\.notion\.so\/[^)\s]+\)/.test(v)||/%20[0-9a-f]{32}\.md/.test(v)||/ [0-9a-f]{32}\.md/.test(v)))return "relation";
  const hintStatus=/^(status|stage|state|状态|进度)$/i.test(name.trim());const hintTags=/tags?$|labels?$|categor|genre|标签|分类|类别/i.test(name);const hintPerson=/assign|owner|person|people|author|负责人|created by|作者/i.test(name);
  const maxLen=Math.max(...vals.map(v=>v.length));const whole=new Set(vals).size;const parts=vals.flatMap(v=>v.split(",").map(s=>s.trim()).filter(Boolean));const dp=new Set(parts).size;const anyComma=vals.some(v=>v.includes(","));
  if(hintPerson&&maxLen<=80)return "person";
  if(!anyComma&&maxLen<=60&&(whole<vals.length||hintStatus)&&whole<=Math.max(12,vals.length*.5))return hintStatus?"status":"select";
  if(anyComma&&parts.every(p=>p.length<=40)&&dp<parts.length&&dp<=Math.max(15,parts.length*.6))return "multi_select";
  if(hintTags&&parts.every(p=>p.length<=40))return "multi_select";
  return "text"}
function cleanRelation(v){return v.split(/,\s*(?=[^()]*(?:\(|$))/).map(s=>{s=s.trim().replace(/\s*\((?:https?:\/\/[^)]*|[^()]*\.md)\)\s*$/,"");if(/\.md$/.test(s)){s=dec(baseOf(s)).replace(/\.md$/,"").replace(/\s[0-9a-f]{32}$/,"")}return s}).filter(Boolean).join(", ")}
async function zipEntries(file,into,depth=0){const zip=await JSZip.loadAsync(file);const names=Object.keys(zip.files);if(names.length>60000)throw new Error("too many files");
  for(const name of names){const f=zip.files[name];if(f.dir||/(^|\/)(__MACOSX|\.DS_Store|Thumbs\.db)/.test(name))continue;
    if(/\.zip$/i.test(name)&&depth<2&&/Export-|Part-\d+/i.test(name)){const blob=await f.async("blob");await zipEntries(blob,into,depth+1);continue}
    into.set(name.replace(/\\/g,"/").replace(/^\/+/,""),{text:()=>f.async("string"),blob:async()=>new Blob([await f.async("arraybuffer")],{type:MIME[extOf(name)]||"application/octet-stream"}),date:f.date instanceof Date&&!isNaN(f.date)?Math.min(f.date.getTime(),Date.now()):Date.now()})}
  return into}
async function importFiles(files){files=[...files];if(!files.length)return;const ents=new Map();const prog=progressDlg("Importing…");
  try{for(const f of files){if(/\.zip$/i.test(f.name)||f.type==="application/zip"||f.type==="application/x-zip-compressed"){prog.set(.02,L("Reading the zip…"));await zipEntries(f,ents)}
      else ents.set(f.webkitRelativePath||f.name,{text:()=>f.text(),blob:async()=>f,date:Math.min(f.lastModified||Date.now(),Date.now())})}
    if(ents.has("backup.json")){prog.close();await restoreBackup(files[0]);return}
    const res=await importEntries(ents,prog);prog.close();importSummary(res)}
  catch(e){prog.close();console.warn(e);modal({title:"Couldn't import this file",body:h("p",{style:{color:"var(--mut)"}},L("The file is damaged or is not a Notion export. Export again from Notion (Settings → Export all workspace content → Markdown & CSV) and drop the zip here.")),foot:[{label:"OK",pri:true}]})}}
function progressDlg(title){const bar=h("i");const msg=h("div",{style:{color:"var(--mut)",fontSize:"13px"}},"");const m=modal({title,sticky:true,body:h("div",h("div.prog",bar),msg)});
  return {set(f,t){bar.style.width=Math.round(clamp(f,0,1)*100)+"%";if(t!=null)msg.textContent=t},close(){m.close()}}}
const tick=()=>new Promise(r=>setTimeout(r,0));
async function importEntries(ents,prog){
  /* strip one shared top folder */
  let paths=[...ents.keys()];const firsts=new Set(paths.map(p=>p.includes("/")?p.slice(0,p.indexOf("/")):""));
  if(firsts.size===1&&!firsts.has("")){const pre=[...firsts][0]+"/";const hasPeer=paths.some(p=>p===pre.slice(0,-1)+".md"||p===pre.slice(0,-1)+".html");if(!hasPeer){const m=new Map();for(const [k,v] of ents)m.set(k.slice(pre.length),v);ents=m;paths=[...ents.keys()]}}
  let meta=null;if(ents.has("alt-notion.json")){try{meta=JSON.parse(await ents.get("alt-notion.json").text())}catch{}if(!meta||typeof meta!=="object")meta=null}
  const stats={pages:0,dbs:0,rows:0,images:0,files:0,links:0,skipped:0,warn:[]};
  const nodes=new Map();   // key (path without ext) -> node
  const byPath=new Map();  // file path -> node
  const csvAll=new Set(paths.filter(p=>/_all\.csv$/i.test(p)));
  for(const p of paths){const ext=extOf(p);if(!["md","html","htm","csv","markdown"].includes(ext))continue;if(p==="index.html"&&paths.some(x=>/\.html$/.test(x)&&x!==p))continue;
    let base=baseOf(p).replace(/\.[^.]+$/,"");let isAll=false;if(ext==="csv"&&/_all$/.test(base)){base=base.replace(/_all$/,"");isAll=true}
    const dir=dirOf(p);const key=(dir?dir+"/":"")+base;const m=base.match(/^(.*?)[ -]([0-9a-f]{32})$/);const kind=ext==="csv"?"csv":(ext==="md"||ext==="markdown"?"md":"html");
    let n=nodes.get(key);if(!n){n={key,dir,base,oid:m?m[2]:null,guess:(m?m[1]:base).trim(),files:{},children:[],parent:null,date:ents.get(p).date};nodes.set(key,n)}
    if(kind==="csv"){if(isAll||!n.files.csv)n.files.csv=p}else n.files[kind]=p;byPath.set(p,n)}
  if(!nodes.size)throw new Error("nothing to import");
  /* folders owned by nodes */
  const owner=new Map();for(const n of nodes.values()){owner.set(n.key,n);const alt=(n.dir?n.dir+"/":"")+n.guess;if(!owner.has(alt))owner.set(alt,n)}
  for(const n of nodes.values()){let d=n.dir;while(d){const o=owner.get(d);if(o&&o!==n){n.parent=o;o.children.push(n);break}d=dirOf(d)}}
  const used=new Set();for(const n of nodes.values()){n.id=n.oid&&!P.has(n.oid)&&!used.has(n.oid)?n.oid:uid();used.add(n.id)}
  const fileNode=p=>{if(p==null)return null;let n=byPath.get(p);if(n)return n;const k=p.replace(/\.(md|html?|csv|markdown)$/i,"").replace(/_all$/,"");return nodes.get(k)||null};
  const pages=new Map();const pendingAssets=[];const order=new Map();let seq=0;
  const mkCtx=(n)=>{const dir=n.dir;const link=url=>{const p=resolveRel(dir,url);const t=fileNode(p);if(t){stats.links++;return t}return null};
    const asset=(url,name,type)=>{const p=resolveRel(dir,url);if(p==null||!ents.has(p))return null;const b=mkBlock(type,{asset:null,name:name||baseOf(p),cap:""});pendingAssets.push({b,p});return b};
    return {res:url=>{const t=link(url);return t?t.id:null},href:url=>{const t=link(url);return t?t.id:null},
      image:(url,alt)=>{const b=asset(url,alt&&alt!=="Untitled"?alt:"", "image");if(b){if(!/^(png|jpe?g|gif|webp)$/.test(extOf(resolveRel(dir,url)))){b.type="file";delete b.w}return b}const u=safeUrl(url);return u&&/^https?:/.test(u)?mkBlock("text",{html:'<a href="'+esc(u)+'">'+esc(alt||u)+"</a>"}):null},
      img:(url,alt)=>{const b=asset(url,alt,"image");if(b&&!/^(png|jpe?g|gif|webp)$/.test(extOf(resolveRel(dir,url)))){b.type="file"}return b},
      file:(url,name)=>{const p=resolveRel(dir,url);if(p==null||fileNode(p))return null;return asset(url,name,"file")},
      linkBlock:(url,text)=>{const t=link(url);if(t){return mkBlock(t.parent===n?(t.files.csv||t.isDb?"db":"page"):"link",{page:t.id})}const p=resolveRel(dir,url);if(p!=null&&ents.has(p)&&!/\.(md|csv|html?)$/i.test(p)){return asset(url,text,"file")}return null},
      pageBlock:id=>{const t=[...nodes.values()].find(x=>x.id===id);return mkBlock(t&&t.parent===n?(t.files.csv||t.isDb?"db":"page"):"link",{page:id})}}};
  const all=[...nodes.values()];let done=0;
  const optColor=cls=>{const m=String(cls||"").match(/select-value-color-([a-z]+)/);return m&&COLORS.includes(m[1])?m[1]:(m&&m[1]==="default"?"gray":null)};
  const svgType=th=>{const s=th.querySelector("svg");const c=(s&&s.getAttribute("class")||"")+" "+(th.getAttribute("class")||"");const map={typesTitle:"title",typesText:"text",typesNumber:"number",typesSelect:"select",typesMultipleSelect:"multi_select",typesStatus:"status",typesDate:"date",typesPerson:"person",typesCheckbox:"checkbox",typesUrl:"url",typesEmail:"email",typesPhoneNumber:"phone",typesRelation:"relation",typesCreatedAt:"created_time",typesCreatedBy:"person",typesLastEditedAt:"last_edited_time",typesLastEditedBy:"person",typesFile:"text",typesFormula:"text",typesRollup:"text"};for(const k in map)if(new RegExp("\\b"+k+"\\b").test(c))return map[k];return null};
  const cellVal=(def,td)=>{if(!td)return undefined;const t=def.type;
    if(t==="checkbox")return !!td.querySelector(".checkbox-on")||/^(yes|true)$/i.test(td.textContent.trim());
    if(hasOpts(t)){const sp=[...td.querySelectorAll(".selected-value")];const names=sp.length?sp.map(s=>[s.textContent.trim(),optColor(s.getAttribute("class"))]):td.textContent.split(",").map(s=>[s.trim(),null]);const ids=[];for(const [nm,col] of names){if(!nm)continue;let o=def.options.find(x=>x.name.toLowerCase()===nm.toLowerCase());if(!o){o={id:uid(),name:nm.slice(0,200),color:col||COLORS[def.options.length%COLORS.length]};def.options.push(o)}ids.push(o.id)}return t==="multi_select"?[...new Set(ids)]:(ids[0]||null)}
    if(t==="date"){const tm=td.querySelector("time");return parseDateVal((tm?tm.textContent:td.textContent).trim())}
    if(t==="number"){const n=parseFloat(td.textContent.replace(/[,\s]/g,""));return isFinite(n)?n:null}
    if(t==="url"){const a=td.querySelector("a");return (a&&a.getAttribute("href"))||td.textContent.trim()}
    if(t==="created_time"||t==="last_edited_time"||t==="title")return undefined;
    return td.textContent.trim().replace(/\s+/g," ").slice(0,20000)};
  const metaSchema=id=>{const m=meta&&meta.dbs&&meta.dbs[id];return m&&Array.isArray(m.schema)?cleanSchema(m.schema):null};
  /* pass 1: databases from CSV */
  for(const n of all){if(!n.files.csv)continue;n.isDb=true;let rows;try{rows=parseCSV(await ents.get(n.files.csv).text())}catch{rows=[]}
    const header=(rows.shift()||["Name"]).map(x=>String(x).trim()||"Property");const rowNodes=n.children.filter(c=>c.files.md||c.files.html);
    const mdTitle=new Map();for(const c of rowNodes){if(c.files.md){const txt=await ents.get(c.files.md).text();c.md=txt;const m=txt.match(/^\s*#\s+(.+?)\s*$/m);c.title=m?mdInlineText(m[1]):c.guess}else c.title=c.guess}
    let ti=0,best=-1;if(rowNodes.length){const titles=new Set(rowNodes.map(c=>c.title));header.forEach((_,i)=>{let hit=0;for(const r of rows)if(titles.has((r[i]||"").trim()))hit++;if(hit>best){best=hit;ti=i}})}
    const ms=metaSchema(n.oid||n.id);const schema=[];
    header.forEach((name,i)=>{if(i===ti){schema.push({id:"title",name,type:"title"});return}const md=ms&&ms.find(d=>d.name===name&&d.type!=="title");if(md){schema.push(md);return}
      const vals=rows.map(r=>(r[i]||"").trim()).filter(Boolean);const type=inferType(name,vals,rows.length);const def={id:uid(),name:name.slice(0,200),type};if(hasOpts(type))def.options=[];schema.push(def)});
    const db=mkDb({id:n.id,title:n.guess,schema,created:n.date,updated:n.date});const mv=meta&&meta.dbs&&meta.dbs[n.oid||n.id];db.views=cleanViews(mv&&mv.views,schema);pages.set(n.id,db);n.page=db;stats.dbs++;
    const pool=new Map();for(const c of rowNodes){if(!pool.has(c.title))pool.set(c.title,[]);pool.get(c.title).push(c)}let ord=0;
    for(const r of rows){const title=(r[ti]||"").trim();const cands=pool.get(title);const c=cands&&cands.length?cands.shift():null;const id=c?c.id:uid();const row=mkPage({id,parent:n.id,title:title.slice(0,2000),props:{},order:++ord,created:c?c.date:n.date,updated:c?c.date:n.date});
      schema.forEach((def,i)=>{if(def.type==="title")return;let raw=(r[i]||"").trim();if(def.type==="relation")raw=cleanRelation(raw);const v=propParse(def,raw);if(v!==undefined)row.props[def.id]=v});
      pages.set(id,row);stats.rows++;if(c){c.page=row;c.isRow=true;c.dbNode=n}}
    for(const c of rowNodes){if(c.page)continue;const row=mkPage({id:c.id,parent:n.id,title:c.title,props:{},order:++ord,created:c.date,updated:c.date});pages.set(c.id,row);c.page=row;c.isRow=true;c.dbNode=n;c.propsFromMd=true;stats.rows++}
    if(++done%20===0){prog.set(.05+.25*done/all.length,Lf("Reading databases… {n}",{n:done}));await tick()}}
  /* pass 2: pages */
  done=0;const docs=all.filter(n=>n.files.md||n.files.html);
  for(const n of docs){const ctx=mkCtx(n);let page=n.page;
    if(n.files.html&&!n.files.md){const doc=DP.parseFromString(await ents.get(n.files.html).text(),"text/html");const art=doc.querySelector("article")||doc.body;const tEl=art.querySelector(".page-title");const title=(tEl?tEl.textContent:n.guess).trim();
      const iconEl=art.querySelector("header .page-header-icon .icon");const icon=iconEl&&!iconEl.querySelector("img")?iconEl.textContent.trim().slice(0,16):"";const coverEl=art.querySelector("header img.page-cover-image");
      const body=art.querySelector(".page-body")||art;const colls=[...body.querySelectorAll("table.collection-content")];const onlyColl=colls.length===1&&![...body.children].some(c=>!c.classList.contains("collection-content")&&c.textContent.trim());
      const buildDb=(tb,dbId,dbTitle,parentId)=>{const ths=[...tb.querySelectorAll("thead th")];const ms=metaSchema(dbId);const schema=[];let ti=ths.findIndex(th=>svgType(th)==="title");if(ti<0)ti=ths.findIndex((th,i)=>tb.querySelector("tbody td.cell-title")&&[...tb.querySelector("tbody tr").children].indexOf(tb.querySelector("tbody td.cell-title"))===i);if(ti<0)ti=0;
          const trs=[...tb.querySelectorAll("tbody tr")];
          ths.forEach((th,i)=>{const name=th.textContent.trim()||"Property";if(i===ti){schema.push({id:"title",name,type:"title"});return}const md=ms&&ms.find(d=>d.name===name&&d.type!=="title");if(md){schema.push(md);return}
            let type=svgType(th);if(!type){const vals=trs.map(tr=>tr.children[i]?tr.children[i].textContent.trim():"").filter(Boolean);type=trs.some(tr=>tr.children[i]&&tr.children[i].querySelector(".checkbox"))?"checkbox":trs.some(tr=>tr.children[i]&&tr.children[i].querySelector(".selected-value"))?(trs.some(tr=>tr.children[i]&&tr.children[i].querySelectorAll(".selected-value").length>1)?"multi_select":"select"):inferType(name,vals,trs.length)}
            const def={id:uid(),name:name.slice(0,200),type};if(hasOpts(type))def.options=[];schema.push(def)});
          const db=mkDb({id:dbId,parent:parentId,title:dbTitle,schema,created:n.date,updated:n.date});const mv=meta&&meta.dbs&&meta.dbs[dbId];db.views=cleanViews(mv&&mv.views,schema);pages.set(dbId,db);stats.dbs++;let ord=0;
          for(const tr of trs){const tds=[...tr.children];const a=tds[ti]&&tds[ti].querySelector("a[href]");const t=a?fileNode(resolveRel(n.dir,a.getAttribute("href"))):null;const title2=(tds[ti]?tds[ti].textContent:"").trim().replace(/\s+/g," ");
            let row;if(t&&!t.isDb){if(t.page&&!t.isRow)stats.pages--;row=t.page||mkPage({id:t.id,created:t.date,updated:t.date});t.page=row;t.isRow=true;t.htmlRow=true}else row=mkPage({id:uid(),created:n.date,updated:n.date});
            row.parent=dbId;row.title=title2.slice(0,2000);row.props={};row.order=++ord;schema.forEach((def,i)=>{if(def.type==="title")return;const v=cellVal(def,tds[i]);if(v!==undefined&&v!==null)row.props[def.id]=v});pages.set(row.id,row);stats.rows++}
          return db};
      if(onlyColl&&!n.isRow){const db=buildDb(colls[0],n.id,title,null);db.icon=icon;n.isDb=true;n.page=db;page=db}
      else{if(!page){page=mkPage({id:n.id,created:n.date,updated:n.date});n.page=page;if(!n.isRow)stats.pages++}
        page.title=page.title||title.slice(0,2000);page.icon=icon;
        if(coverEl){const cp=resolveRel(n.dir,coverEl.getAttribute("src"));if(cp&&ents.has(cp)&&/^(png|jpe?g|gif|webp)$/.test(extOf(cp)))pendingAssets.push({cover:page,p:cp})}
        ctx.collection=(tb,ttl)=>{const id=uid();const db=buildDb(tb,id,(ttl||"").trim()||L("Untitled"),page.id);return mkBlock("db",{page:db.id})};
        page.blocks=domBlocks(body,ctx)}}
    else{const txt=n.md!=null?n.md:await ents.get(n.files.md).text();const lines=txt.replace(/\r\n?/g,"\n").replace(/^﻿/,"").split("\n");let i=0;while(i<lines.length&&!lines[i].trim())i++;let title=n.guess;
      if(i<lines.length&&/^#\s+/.test(lines[i])){title=mdInlineText(lines[i].replace(/^#\s+/,"").trim());i++}
      if(!page){page=mkPage({id:n.id,created:n.date,updated:n.date});n.page=page;stats.pages++}page.title=page.title||title.slice(0,2000);
      if(n.isRow&&n.dbNode){const db=n.dbNode.page;while(i<lines.length&&!lines[i].trim())i++;const start=i;let any=false;
        while(i<lines.length&&lines[i].trim()){const m=lines[i].match(/^([^:\n]{1,200}):\s?(.*)$/);const def=m&&db.schema.find(d=>d.name===m[1].trim());if(!def)break;any=true;
          if(n.propsFromMd&&def.type!=="title"){let raw=m[2].trim();if(def.type==="relation")raw=cleanRelation(raw);const v=propParse(def,raw);if(v!==undefined)page.props[def.id]=v}i++}
        if(!any)i=start}
      page.blocks=mdBlocks(lines.slice(i).join("\n"),ctx)}
    if(++done%25===0){prog.set(.3+.45*done/docs.length,Lf("Reading pages… {n} of {t}",{n:done,t:docs.length}));await tick()}}
  /* hierarchy + missing sub-page links */
  for(const n of all)if(n.page)pages.set(n.page.id,n.page);
  for(const n of all){const p=n.page;if(!p)continue;order.set(p.id,++seq);if(n.isRow)continue;const par=n.parent&&n.parent.page;p.parent=par?par.id:null;
    if(par&&par.kind==="db"&&p.kind==="page"&&!n.isRow){p.props=p.props||{}}}
  for(const n of all){const p=n.page;if(!p||p.kind!=="page")continue;const have=new Set();walk(p.blocks,b=>{if(b.page)have.add(b.page)});
    for(const c of n.children){const cp=c.page;if(!cp||c.isRow||cp.parent!==p.id)continue;if(!have.has(cp.id))p.blocks.push(mkBlock(cp.kind==="db"?"db":"page",{page:cp.id}));else walk(p.blocks,b=>{if(b.page===cp.id&&b.type==="link")b.type=cp.kind==="db"?"db":"page"})}}
  for(const p of pages.values()){if(p.kind==="db"&&p.parent&&pages.has(p.parent)&&pages.get(p.parent).kind==="page"){/* inline db created from html */}}
  /* my own export: restore icons, covers, favorites, layout */
  if(meta&&meta.pages&&typeof meta.pages==="object"){for(const n of all){const p=n.page,m=p&&meta.pages[n.oid||n.id];if(!m||typeof m!=="object")continue;p.icon=str(m.icon,16);p.fav=!!m.fav;p.font=["serif","mono"].includes(m.font)?m.font:"";p.small=!!m.small;p.wide=!!m.wide;p.locked=!!m.locked;if(typeof m.created==="number")p.created=m.created;if(typeof m.updated==="number")p.updated=m.updated;
      if(m.cover&&(m.cover.t==="grad"||m.cover.t==="color"))p.cover=m.cover;else if(m.cover&&m.cover.t==="img"&&typeof m.cover.path==="string"&&ents.has(m.cover.path))pendingAssets.push({cover:p,p:m.cover.path})}}
  /* assets */
  let ai=0;const cache=new Map();
  for(const a of pendingAssets){let id=cache.get(a.p);if(!id){try{const blob=await ents.get(a.p).blob();if(blob.size>200e6){stats.skipped++;stats.warn.push(a.p);continue}id=await Assets.put(blob,baseOf(a.p));cache.set(a.p,id)}catch{stats.skipped++;continue}}
    if(a.cover)a.cover.cover={t:"img",v:id};else{a.b.asset=id;if(a.b.type==="image")stats.images++;else stats.files++}
    if(++ai%10===0){prog.set(.75+.2*ai/pendingAssets.length,Lf("Copying images and files… {n} of {t}",{n:ai,t:pendingAssets.length}));await tick()}}
  const other=paths.filter(p=>!byPath.has(p)&&!cache.has(p)&&p!=="alt-notion.json"&&!csvAll.has(p)&&!/index\.html$/.test(p));stats.unused=other.length;
  /* commit as one undo step */
  prog.set(.97,L("Saving…"));await tick();const base=nextOrder(null);const tops=[];
  tx("Import",()=>{for(const p0 of pages.values()){const p=cleanPage(p0);if(!p)continue;if(p.parent&&!pages.has(p.parent))p.parent=null;if(!p.parent){p.order=base+(order.get(p.id)||0);tops.push(p)}else if(!(pages.get(p.parent).kind==="db"))p.order=order.get(p.id)||0;addPage(p)}});
  await flush();return {stats,tops}}
function mdInlineText(s){return inlineText(mdInline(s))}
function importSummary(res){const s=res.stats;const cell=(n,l)=>h("div",h("b",String(n)),L(l));refresh(true);
  modal({title:"Import finished",body:h("div",h("div.sumgrid",cell(s.pages,"Pages"),cell(s.dbs,"Databases"),cell(s.rows,"Database rows"),cell(s.images,"Images"),cell(s.files,"Files"),cell(s.links,"Links between pages")),
    s.skipped?h("p",{style:{color:"var(--mut)"}},Lf("{n} files could not be read and were skipped.",{n:s.skipped})):null,
    s.unused?h("p",{style:{color:"var(--mut)"}},Lf("{n} other files in the export were not linked from any page and were left out.",{n:s.unused})):null,
    h("p",{style:{color:"var(--mut)"}},L("Everything is in the sidebar under Private. Undo removes the whole import."))),
    foot:[{label:"Undo import",on:m=>{m.close();undo()}},{label:"Done",pri:true,on:m=>{m.close();if(res.tops[0])go(res.tops[0].id)}}]})}
function openImport(first){const drop=h("div.drop",{role:"button",tabindex:"0"},h("div",{style:{fontSize:"28px"}},"📦"),h("div",{style:{fontWeight:"600",color:"var(--tx)",margin:"6px 0 2px"}},L("Drop your Notion export zip here")),h("div",L("or click to choose a file. Markdown, CSV and HTML files work too.")));
  const pick=async()=>{const fs=await pickFile(".zip,.md,.markdown,.csv,.html,.htm,application/zip",true);if(fs&&fs.length){m.close();importFiles(fs)}};
  drop.addEventListener("click",pick);drop.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();pick()}});
  drop.addEventListener("dragover",e=>{e.preventDefault();drop.classList.add("over")});drop.addEventListener("dragleave",()=>drop.classList.remove("over"));
  drop.addEventListener("drop",e=>{e.preventDefault();e.stopPropagation();drop.classList.remove("over");const fs=[...e.dataTransfer.files];if(fs.length){m.close();importFiles(fs)}});
  const m=modal({title:"Bring your Notion data",body:h("div",
    h("p",{style:{color:"var(--mut)",margin:"0 0 6px"}},L("Your pages, sub-pages, databases, images and links come in together, in one step.")),
    h("ol.steps",h("li",L("In Notion, open Settings → General → Export all workspace content.")),h("li",L("Choose Markdown & CSV (or HTML to keep page icons and colors), include subpages, and export.")),h("li",L("Drop the zip you get here. You don't need to unzip it."))),
    drop,h("p",{style:{color:"var(--mut)",fontSize:"12px"}},L("The file is read on this computer only. Nothing is uploaded."))),
    foot:first?[{label:"Skip for now"},{label:"Start with a sample workspace",pri:true,on:mm=>{mm.close();seedWorkspace()}}]:[{label:"Close"}],onclose:()=>{if(first){S.onboard=true;saveS()}}})}
/* ---------- export ---------- */
const hex32=id=>/^[0-9a-f]{32}$/.test(id)?id:[...id].reduce((a,c)=>{a=(a*33+c.charCodeAt(0))>>>0;return a},5381).toString(16).padStart(8,"0").repeat(4);
const safeName=t=>(String(t||"Untitled").replace(/[\\/:*?"<>|#%\u0000-\u001f]/g," ").replace(/\s+/g," ").trim().slice(0,50).trim().replace(/\.+$/,"")||"Untitled");
const encPath=p=>p.split("/").map(encodeURIComponent).join("/");
function relPath(fromDir,to){const a=fromDir?fromDir.split("/"):[],b=to.split("/");let i=0;while(i<a.length&&i<b.length-1&&a[i]===b[i])i++;return encPath([...Array(a.length-i).fill(".."),...b.slice(i)].join("/"))}
async function exportZip(rootId){commit();const zip=new JSZip();const fileOf=new Map(),folderOf=new Map();const meta={app:"alt-notion",v:1,pages:{},dbs:{}};const assetJobs=[];const usedNames=new Map();
  const plan=(p,dir)=>{const name=safeName(titleOf(p))+" "+hex32(p.id);fileOf.set(p.id,(dir?dir+"/":"")+name+(p.kind==="db"?".csv":".md"));folderOf.set(p.id,(dir?dir+"/":"")+name);for(const k of kidsOf(p.id))plan(k,(dir?dir+"/":"")+name)};
  const roots=rootId?[P.get(rootId)].filter(Boolean):kidsOf(null);if(!roots.length){toast(L("There is nothing to export yet."));return}roots.forEach(p=>plan(p,""));
  const assetPath=(p,b)=>{const folder=folderOf.get(p.id);const key=p.id+":"+b.asset;if(usedNames.has(key))return usedNames.get(key);let nm=safeName((b.name||"file").replace(/\.[^.]*$/,""));const ext=((b.name||"").match(/\.([A-Za-z0-9]{1,8})$/)||[])[1];let full=folder+"/"+nm+(ext?"."+ext:"");let i=1;while([...usedNames.values()].includes(full))full=folder+"/"+nm+" "+(++i)+(ext?"."+ext:"");usedNames.set(key,full);assetJobs.push({id:b.asset,path:full,fix:!ext});return full};
  const emit=p=>{const dir=dirOf(fileOf.get(p.id));meta.pages[hex32(p.id)]={icon:p.icon,fav:p.fav,font:p.font,small:p.small,wide:p.wide,locked:p.locked,created:p.created,updated:p.updated,cover:p.cover&&p.cover.t!=="img"?p.cover:null};
    if(p.cover&&p.cover.t==="img"){const path=folderOf.get(p.id)+"/cover-"+p.cover.v.slice(0,8);assetJobs.push({id:p.cover.v,path,fix:true,cover:hex32(p.id)})}
    const ctx={page:(id)=>fileOf.has(id)?relPath(dir,fileOf.get(id)):"#",asset:b=>b.asset?relPath(dir,assetPath(p,b)):"#"};
    if(p.kind==="db"){const rows=kidsOf(p.id);const csv=toCSV([p.schema.map(d=>d.name),...rows.map(r=>p.schema.map(d=>propText(p,r,d,true)))]);zip.file(fileOf.get(p.id),csv);zip.file(fileOf.get(p.id).replace(/\.csv$/,"_all.csv"),csv);meta.dbs[hex32(p.id)]={schema:p.schema,views:p.views}}
    else{let md="# "+titleOf(p)+"\n\n";const par=p.parent&&P.get(p.parent);if(par&&par.kind==="db"){const lines=par.schema.filter(d=>d.type!=="title").map(d=>[d.name,propText(par,p,d,true)]).filter(x=>x[1]!=="").map(x=>x[0]+": "+x[1].replace(/\n/g," "));if(lines.length)md+=lines.join("\n")+"\n\n"}
      md+=blocksMd(p.blocks,ctx)+"\n";zip.file(fileOf.get(p.id),md)}
    for(const k of kidsOf(p.id))emit(k)};
  roots.forEach(emit);
  for(const j of assetJobs){const a=await Assets.get(j.id);if(!a)continue;let path=j.path;if(j.fix){const ext=Object.keys(MIME).find(k=>MIME[k]===a.type);if(ext)path+="."+ext}if(j.cover&&meta.pages[j.cover])meta.pages[j.cover].cover={t:"img",path};zip.file(path,a.blob)}
  zip.file("alt-notion.json",JSON.stringify(meta));
  const blob=await zip.generateAsync({type:"blob",compression:"DEFLATE"});const name=rootId?safeName(titleOf(P.get(rootId))):(S.ws||"Workspace");return saveFile(name+" export.zip",blob)}
function loadScript(src){return new Promise((res,rej)=>{if(document.querySelector('script[src="'+src+'"]'))return res();const s=document.createElement("script");s.src=src;s.onload=()=>res();s.onerror=()=>{s.remove();rej(new Error("load"))};document.head.append(s)})}
async function exportPage(id,fmt){commit();const p=P.get(id);if(!p)return;const name=safeName(titleOf(p));
  if(fmt==="md"){let md;if(p.kind==="db")return saveFile(name+".csv",dbCSV(p,kidsOf(p.id)),"text/csv;charset=utf-8");md="# "+titleOf(p)+"\n\n";const par=p.parent&&P.get(p.parent);
    if(par&&par.kind==="db"){const lines=par.schema.filter(d=>d.type!=="title").map(d=>[d.name,propText(par,p,d,true)]).filter(x=>x[1]!=="").map(x=>x[0]+": "+x[1]);if(lines.length)md+=lines.join("\n")+"\n\n"}
    md+=blocksMd(p.blocks,{page:pid=>encodeURIComponent(safeName(titleOf(P.get(pid)))+".md"),asset:b=>encodeURIComponent(b.name||"image")})+"\n";let hasImg=false;walk(p.blocks,b=>{if(b.type==="image"||b.type==="file")hasImg=true});
    const ok=await saveFile(name+".md",md,"text/markdown;charset=utf-8");if(ok&&hasImg)toast(L("Images are not inside a .md file. Use “Markdown & CSV (with subpages)” to get them too."));return ok}
  if(fmt==="html")return saveFile(name+".html",await pageHtml(p),"text/html;charset=utf-8");
  if(fmt==="pdf"){const t=toast(L("Making the PDF…"),null,null,60000);
    try{await loadScript("https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js");await loadScript("https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js")}catch{t.remove();toast(L("Couldn't load the PDF tools. Check your connection and try again."));return false}
    const prevTheme=document.documentElement.getAttribute("data-theme");document.documentElement.setAttribute("data-theme","light");
    const host=h("div",{style:{position:"fixed",left:"-10000px",top:"0",width:"794px",background:"#fff",color:"#37352f",padding:"56px 60px",boxSizing:"border-box"}});
    const body=p.kind==="db"?(()=>{const d=h("div");const tb=h("table.stbl.hdr",{style:{width:"100%"}});tb.append(h("tr",p.schema.map(x=>h("td",x.name))));for(const r of kidsOf(p.id))tb.append(h("tr",p.schema.map(x=>h("td",propText(p,r,x)))));d.append(tb);return d})():renderStatic(p);
    body.querySelectorAll&&body.querySelectorAll(".pbody").forEach(x=>x.style.paddingLeft="0");host.append(h("div",{style:{fontSize:"36px",fontWeight:"700",lineHeight:"1.2",marginBottom:"14px"},"data-no-i18n":""},(p.icon?p.icon+" ":"")+titleOf(p)),body);document.body.append(host);
    try{await Promise.all([...host.querySelectorAll("img")].map(img=>img.complete&&img.naturalWidth?null:new Promise(r=>{img.onload=img.onerror=r;setTimeout(r,3000)})));
      const W=794,PH=Math.floor(W*297/210);const total=host.offsetHeight;const hr0=host.getBoundingClientRect().top;const cuts=[...host.querySelectorAll(".pbody>.blk,.pbody>.blk>.kids>.blk,tr")].map(e=>Math.round(e.getBoundingClientRect().bottom-hr0)).sort((a,b)=>a-b);
      const {jsPDF}=window.jspdf;const pdf=new jsPDF({unit:"px",format:[W,PH],hotfixes:["px_scaling"]});let y=0,page=0;
      while(y<total&&page<200){let end=Math.min(total,y+PH);if(end<total){const c=cuts.filter(v=>v>y+PH*.4&&v<=y+PH);if(c.length)end=c[c.length-1]}
        const canvas=await html2canvas(host,{scale:2,backgroundColor:"#ffffff",y,height:end-y,width:W,windowWidth:W,logging:false,useCORS:true});if(page)pdf.addPage([W,PH]);pdf.addImage(canvas.toDataURL("image/jpeg",.92),"JPEG",0,0,W,end-y);y=end;page++}
      const blob=pdf.output("blob");t.remove();return await saveFile(name+".pdf",blob)}
    catch(e){console.warn(e);t.remove();toast(L("Couldn't make the PDF. Try exporting HTML instead."));return false}
    finally{host.remove();if(prevTheme)document.documentElement.setAttribute("data-theme",prevTheme);else document.documentElement.removeAttribute("data-theme")}}}
/* ---------- backup / restore ---------- */
async function backupAll(){commit();await flush();const zip=new JSZip();const pages=[...P.values()];const assets=await Assets.all();
  zip.file("backup.json",JSON.stringify({app:"alt-notion",v:1,exported:new Date().toISOString(),settings:{ws:S.ws,weekStart:S.weekStart},pages,assets:assets.map(a=>({id:a.id,name:a.name,type:a.type}))}));
  for(const a of assets)zip.file("assets/"+a.id,a.blob);const blob=await zip.generateAsync({type:"blob",compression:"DEFLATE"});
  return saveFile("Notion AI Alt backup "+today()+".zip",blob)}
async function restoreBackup(file){if(!file)file=await pickFile(".zip,application/zip");if(!file)return;let data,zip;
  try{zip=await JSZip.loadAsync(file);const f=zip.file("backup.json");if(!f)throw 0;data=JSON.parse(await f.async("string"));if(!data||data.app!=="alt-notion"||!Array.isArray(data.pages))throw 0}
  catch{modal({title:"That's not a backup from this app",body:h("p",{style:{color:"var(--mut)"}},L("Choose a “Notion AI Alt backup” zip. To bring in a Notion export, use Import instead.")),foot:[{label:"OK",pri:true}]});return}
  const seen=new Set();const pages=data.pages.map(cleanPage).filter(p=>p&&!seen.has(p.id)&&seen.add(p.id));const ids=new Set(pages.map(p=>p.id));for(const p of pages)if(p.parent&&!ids.has(p.parent))p.parent=null;
  const mode=await new Promise(res=>{let done=false;const fin=v=>{if(!done){done=true;res(v)}};modal({title:"Restore from backup",body:h("div",h("p",{style:{color:"var(--mut)"}},Lf("This backup has {n} pages.",{n:pages.length})),h("p",{style:{color:"var(--mut)"}},L("Replace removes what is here now and puts the backup in its place. Merge keeps both and takes the newer copy of pages that exist in both."))),onclose:()=>fin(null),
    foot:[{label:"Cancel"},{label:"Merge",on:m=>{fin("merge");m.close()}},{label:"Replace everything",red:true,on:m=>{fin("replace");m.close()}}]})});
  if(!mode)return;commit();const prog=progressDlg("Restoring…");
  try{const metaA=Array.isArray(data.assets)?data.assets:[];let i=0;
    for(const a of metaA){if(!a||!okId(a.id))continue;const zf=zip.file("assets/"+a.id);if(!zf)continue;const type=typeof a.type==="string"&&/^[\w.+-]+\/[\w.+-]+$/.test(a.type)?a.type:"application/octet-stream";const blob=new Blob([await zf.async("arraybuffer")],{type});const rec={id:a.id,blob,name:str(a.name,300),type,size:blob.size};
      if(Store.ok){try{await Store.put("assets",rec)}catch{memAssets.set(a.id,rec)}}else memAssets.set(a.id,rec);urlCache.delete(a.id);if(++i%10===0){prog.set(.1+.6*i/metaA.length);await tick()}}
    const now=Date.now();
    if(mode==="replace"){for(const id of [...P.keys()]){if(!ids.has(id)){P.delete(id);dirty.add(id)}}for(const p of pages){p.updated=Math.max(p.updated,now-1);P.set(p.id,p);dirty.add(p.id);FORCE.add(p.id)}p_touch(pages,now)}
    else{for(const p of pages){const mine=P.get(p.id);if(mine&&mine.updated>=p.updated)continue;p.updated=now;P.set(p.id,p);dirty.add(p.id)}}
    KIDS=null;UNDO.length=0;REDO.length=0;if(data.settings&&typeof data.settings==="object"&&mode==="replace"){S.ws=str(data.settings.ws,80);S.weekStart=data.settings.weekStart===1?1:0;saveS()}
    prog.set(.9,L("Saving…"));await flush();prog.close();go("home");toast(Lf("Restored {n} pages",{n:pages.length}))}
  catch(e){console.warn(e);prog.close();toast(L("Couldn't restore the backup. Nothing was changed on disk."))}}
function p_touch(pages,now){for(const p of pages)p.updated=now}
