/* ---------- Markdown <-> blocks ---------- */
function mdInline(s,res){if(!s)return "";const stash=[];const put=x=>{stash.push(x);return "\u0001"+(stash.length-1)+"\u0001"};
  s=String(s).replace(/\u0001/g,"");
  s=s.replace(/\\([\\`*_{}\[\]()#+\-.!~>|])/g,(_,c)=>put(esc(c)));
  s=s.replace(/(`+)([^`\n]|[^`\n][\s\S]*?[^`\n])\1(?!`)/g,(_,t,c)=>put("<code>"+esc(c)+"</code>"));
  s=s.replace(/(!?)\[((?:[^\[\]\\\u0001]|\u0001\d+\u0001|\[[^\[\]]*\])*)\]\(\s*<?((?:[^()\s<>]|\([^()\s]*\))+)>?(?:\s+"[^"]*")?\s*\)/g,(m,bang,t,u)=>{
    if(bang)return put(esc(t));
    const pm=u.match(/^page:([A-Za-z0-9_-]{1,64})$/);const pid=pm?pm[1]:(res?res(u):null);
    const inner=fin(fmt(esc(t)));
    if(pid)return put('<a data-page="'+pid+'">'+esc(inlineText(inner))+"</a>");
    const su=safeUrl(u);return put(su?'<a href="'+esc(su)+'">'+inner+"</a>":inner)});
  s=s.replace(/<(https?:\/\/[^\s<>]+)>/g,(_,u)=>put('<a href="'+esc(u)+'">'+esc(u)+"</a>"));
  s=s.replace(/<time data-d="(\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2})?)">[^<]*<\/time>/g,(m,d)=>okDate(d)?put('<time data-d="'+d+'"></time>'):m);
  s=s.replace(/<span data-c="([a-z_]+)">/g,(m,c)=>COLORSET.has(c)?put('<span data-c="'+c+'">'):m).replace(/<\/span>/g,()=>put("</span>"));
  function fmt(x){
    x=x.replace(/&lt;br\s*\/?&gt;/gi,"<br>").replace(/&lt;u&gt;([\s\S]+?)&lt;\/u&gt;/gi,"<u>$1</u>");
    x=x.replace(/\*\*\*(?!\s)([\s\S]+?)\*\*\*/g,"<b><i>$1</i></b>").replace(/\*\*(?!\s)([\s\S]+?)\*\*/g,"<b>$1</b>").replace(/(^|[^\w_])__(?!\s)([\s\S]+?)__(?![\w_])/g,"$1<b>$2</b>");
    x=x.replace(/(^|[^*\w])\*(?![\s*])([^*]+?)\*(?![*\w])/g,"$1<i>$2</i>").replace(/(^|[^\w_])_(?![\s_])([^_]+?)_(?![\w_])/g,"$1<i>$2</i>");
    return x.replace(/~~(?!\s)([\s\S]+?)~~/g,"<s>$1</s>")}
  function fin(x){let guard=0;while(/\u0001(\d+)\u0001/.test(x)&&guard++<8)x=x.replace(/\u0001(\d+)\u0001/g,(_,i)=>stash[+i]||"");return x}
  return fin(fmt(esc(s)))}
function inlineMd(html,link){html=cleanInline(html);const escT=t=>t.replace(/([\\`*_\[\]~])/g,"\\$1");if(!/[<&]/.test(html))return escT(html);
  return (function ser(node){let o="";for(const n of node.childNodes){if(n.nodeType===3){o+=escT(n.nodeValue);continue}if(n.nodeType!==1)continue;const t=n.tagName;
      if(t==="BR"){o+="<br>";continue}
      if(t==="CODE"){const c=n.textContent;const f=c.includes("`")?"``":"`";o+=f+c+f;continue}
      if(t==="TIME"){o+=link&&link.rich?'<time data-d="'+n.getAttribute("data-d")+'">'+esc(n.textContent)+"</time>":"@"+fmtDate(n.getAttribute("data-d"),true);continue}
      if(t==="A"){const pg=n.getAttribute("data-page");if(pg){const p=P.get(pg);o+="["+escT(p?titleOf(p):n.textContent)+"]("+(link&&link.page?link.page(pg):"page:"+pg)+")";continue}
        o+="["+ser(n)+"]("+(n.getAttribute("href")||"").replace(/[()\s]/g,encodeURIComponent)+")";continue}
      const inner=ser(n);if(!inner)continue;const lead=inner.match(/^\s*/)[0],tail=inner.match(/\s*$/)[0],core=inner.slice(lead.length,inner.length-tail.length);if(!core){o+=inner;continue}
      if(t==="B")o+=lead+"**"+core+"**"+tail;else if(t==="I")o+=lead+"*"+core+"*"+tail;else if(t==="S")o+=lead+"~~"+core+"~~"+tail;else if(t==="U")o+=lead+"<u>"+core+"</u>"+tail;
      else if(t==="SPAN"&&link&&link.rich)o+='<span data-c="'+n.getAttribute("data-c")+'">'+inner+"</span>";else o+=inner}
    return o})(DP.parseFromString("<body>"+html,"text/html").body)}
/* ctx: {page(id,type)->href, asset(block)->href, rich:true keeps colors/dates, ids:true prefixes block ids} */
const escLead=t=>t.split("\n").map(l=>{const m=l.match(/^(\s*)([\s\S]*)$/);let s=m[2];
  if(/^(#{1,6}(\s|$)|[-+](\s|$)|>|\||!\[)/.test(s))s="\\"+s;else if(/^\d+[.)](\s|$)/.test(s))s=s.replace(/^(\d+)([.)])/,"$1\\$2");else if(/^(-{3,}|\*{3,}|_{3,})\s*$/.test(s))s="\\"+s;return m[1]+s}).join("\n");
function blocksMd(blocks,ctx={},ind=""){const out=[];const kids=(b,i2)=>b.children&&b.children.length?"\n"+blocksMd(b.children,ctx,i2):"";
  const tag=b=>ctx.ids?"{#"+b.id+"} ":"";
  for(const b of blocks){const t=TEXTY.has(b.type)?escLead(inlineMd(b.html,ctx)):"";const in4=ind+"    ";
    switch(b.type){
      case "text":if(!t&&!(b.children&&b.children.length)){if(ctx.ids)out.push(ind+tag(b));break}out.push(ind+tag(b)+t+kids(b,in4));break;
      case "h1":case "h2":case "h3":out.push(ind+"#".repeat(+b.type[1])+" "+tag(b)+t);break;
      case "bul":out.push(ind+"- "+tag(b)+t+kids(b,in4));break;
      case "num":out.push(ind+"1. "+tag(b)+t+kids(b,in4));break;
      case "todo":out.push(ind+"- ["+(b.checked?"x":" ")+"] "+tag(b)+t+kids(b,in4));break;
      case "quote":out.push(ind+"> "+tag(b)+t+kids(b,in4));break;
      case "toggle":out.push(ind+"<details>\n"+ind+"<summary>"+tag(b)+t+"</summary>\n\n"+(b.children&&b.children.length?blocksMd(b.children,ctx,ind)+"\n\n":"")+ind+"</details>");break;
      case "callout":out.push(ind+"<aside>\n"+ind+(b.icon||"💡")+" "+tag(b)+t+"\n"+(b.children&&b.children.length?"\n"+blocksMd(b.children,ctx,ind)+"\n":"")+"\n"+ind+"</aside>");break;
      case "div":out.push(ind+tag(b)+"---");break;
      case "code":{let f="```";while(b.text.includes(f))f+="`";out.push(ind+tag(b)+f+(b.lang||"")+"\n"+b.text.split("\n").map(l=>ind+l).join("\n")+"\n"+ind+f);break}
      case "table":{const cell=c=>inlineMd(c,ctx).replace(/\|/g,"\\|").replace(/\n/g,"<br>")||" ";const rows=b.rows.map(r=>ind+"| "+r.map(cell).join(" | ")+" |");
        const sep=ind+"| "+b.rows[0].map(()=>"---").join(" | ")+" |";if(b.header)rows.splice(1,0,sep);else rows.unshift(ind+"| "+b.rows[0].map(()=>" ").join(" | ")+" |",sep);out.push((ctx.ids?ind+tag(b)+"\n":"")+rows.join("\n"));break}
      case "image":out.push(ind+tag(b)+"!["+(b.name||"image").replace(/[\[\]]/g,"")+"]("+(ctx.asset?ctx.asset(b):"asset:"+b.asset)+")"+(b.cap?"\n\n"+ind+inlineMd(b.cap,ctx):""));break;
      case "file":out.push(ind+tag(b)+"["+(b.name||"file").replace(/[\[\]]/g,"")+"]("+(ctx.asset?ctx.asset(b):"asset:"+b.asset)+")");break;
      case "page":case "link":case "db":{const p=P.get(b.page);if(!p)break;out.push(ind+tag(b)+"["+titleOf(p).replace(/([\[\]\\])/g,"\\$1")+"]("+(ctx.page?ctx.page(b.page,b.type):"page:"+b.page)+")");break}
      case "columns":for(const c of b.children||[])out.push(blocksMd(c.children||[],ctx,ind));break;
    }}
  return out.filter(x=>x!=="").join("\n\n")}
/* ctx: {res(url)->pageId|null, image(url,alt)->block|null, linkBlock(url,text)->block|null} */
function mdBlocks(md,ctx={}){const lines=String(md||"").replace(/\r\n?/g,"\n").split("\n");const root={children:[]};const stack=[{indent:-1,node:root}];
  let i=0,blank=true;const inl=s=>mdInline(s,ctx.res);
  const indOf=s=>{let n=0;for(const ch of s){if(ch===" ")n++;else if(ch==="\t")n+=4;else break}return n};
  const place=(b,indent,canNest)=>{while(stack.length>1&&indent<=stack[stack.length-1].indent)stack.pop();const par=stack[stack.length-1].node;(par.children=par.children||[]).push(b);if(canNest)stack.push({indent,node:b});return b};
  const grab=(open,close)=>{let depth=1;const buf=[];let first=true;for(;i<lines.length;i++){const t=lines[i].trim();if(!first&&open.test(t))depth++;first=false;if(close.test(t)){depth--;if(depth<=0){const pre=lines[i].replace(close,"");if(pre.trim())buf.push(pre);i++;break}}buf.push(lines[i])}return buf};
  while(i<lines.length){const raw=lines[i];if(!raw.trim()){i++;blank=true;continue}
    const indent=indOf(raw);let line=raw.trim();let fixId=null;const idm=line.match(/^((?:#{1,6}\s+|[-*+]\s+(?:\[[ xX]\]\s+)?|\d+[.)]\s+|>\s?)?)\{#([A-Za-z0-9_-]{1,64})\}\s?(.*)$/);if(idm){fixId=idm[2];line=idm[1]+idm[3]}
    const mk=(type,o)=>{const b=mkBlock(type,o);if(fixId)b.id=fixId;return b};let m;
    if(fixId&&!line){place(mk("text"),indent,true);i++;blank=true;continue}
    /* Notion exports a block equation as $$ … $$: keep it as the equation stand-in (LaTeX code block) */
    if(line==="$$"&&lines.slice(i+1).some(l=>l.trim()==="$$")){i++;const buf=[];while(i<lines.length&&lines[i].trim()!=="$$"){buf.push(lines[i].trim());i++}i++;place(mk("code",{text:buf.join("\n"),lang:"LaTeX"}),indent,false);blank=true;continue}
    if(/^\$\$[^$]+\$\$$/.test(line)){place(mk("code",{text:line.slice(2,-2).trim(),lang:"LaTeX"}),indent,false);i++;blank=true;continue}
    if((m=line.match(/^(`{3,}|~{3,})\s*([^`]{0,40}?)\s*$/))&&!/[<>]/.test(m[2])){const f=m[1];i++;const buf=[];while(i<lines.length&&!lines[i].trim().startsWith(f)){let l=lines[i];let k=0;while(k<indent&&l[k]===" ")k++;buf.push(l.slice(k));i++}i++;place(mk("code",{text:buf.join("\n"),lang:/^plain ?text$/i.test(m[2])?"":(CODELANGS.find(l=>l&&l.toLowerCase()===m[2].toLowerCase())||m[2]||"")}),indent,false);blank=true;continue}
    if(/^<aside>/i.test(line)){lines[i]=lines[i].replace(/<aside>/i,"");const buf=grab(/^<aside>/i,/<\/aside>\s*$/i);const inner=mdBlocks(buf.join("\n"),ctx);
      let icon="💡",html="",rest=inner,cid=null;if(inner.length&&inner[0].type==="text"){html=inner[0].html;cid=inner[0].id;rest=[...(inner[0].children||[]),...inner.slice(1)];const em=html.match(/^(\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic})*|[\u2190-\u2BFF]\uFE0F?)\s*(?:<br>)?/u);if(em){icon=em[1];html=html.slice(em[0].length)}
        const im=html.match(/^\{#([A-Za-z0-9_-]{1,64})\}\s?/);if(im){cid=im[1];html=html.slice(im[0].length)}}
      const b=mk("callout",{icon,html});if(cid&&ctx.keepIds)b.id=cid;if(rest.length)b.children=rest;place(b,indent,false);blank=true;continue}
    if(/^<details>/i.test(line)){lines[i]=lines[i].replace(/<details>/i,"");const buf=grab(/^<details>/i,/<\/details>\s*$/i);let txt=buf.join("\n");let sum="";txt=txt.replace(/<summary>([\s\S]*?)<\/summary>/i,(_,s)=>{sum=s.trim();return ""});
      let sid=null;const sm=sum.match(/^\{#([A-Za-z0-9_-]{1,64})\}\s?/);if(sm){sid=sm[1];sum=sum.slice(sm[0].length)}
      const b=mk("toggle",{html:inl(sum),open:false});if(sid)b.id=sid;const inner=mdBlocks(txt,ctx);if(inner.length)b.children=inner;place(b,indent,false);blank=true;continue}
    if(line[0]==="|"&&i+1<lines.length&&/^\|?\s*:?-{1,}:?\s*(\|\s*:?-{1,}:?\s*)*\|?$/.test(lines[i+1].trim())){const rows=[];const cells=l=>{l=l.trim().replace(/^\|/,"").replace(/\|$/,"");return l.split(/(?<!\\)\|/).map(c=>inl(c.trim().replace(/\\\|/g,"|")))};
      const head=cells(lines[i]);i+=2;const hasHead=head.some(c=>c.trim());if(hasHead)rows.push(head);while(i<lines.length&&lines[i].trim()[0]==="|"){rows.push(cells(lines[i]));i++}
      const w=Math.max(...rows.map(r=>r.length),1);rows.forEach(r=>{while(r.length<w)r.push("")});if(!rows.length)rows.push(head);place(mk("table",{rows,header:hasHead}),indent,false);blank=true;continue}
    if(/^(-{3,}|\*{3,}|_{3,})$/.test(line)){place(mk("div"),indent,false);i++;blank=true;continue}
    if((m=line.match(/^(#{1,6})\s+(.*?)\s*#*$/))){place(mk("h"+Math.min(3,m[1].length),{html:inl(m[2])}),indent,false);i++;blank=true;continue}
    if((m=line.match(/^(?:[-*+]\s+)?\[([ xX])\]\s+(.*)$/))){place(mk("todo",{html:inl(m[2]),checked:m[1]!==" "}),indent,true);i++;blank=false;continue}
    if((m=line.match(/^[-*+]\s+(.*)$/))||line==="-"){place(mk("bul",{html:inl(m?m[1]:"")}),indent,true);i++;blank=false;continue}
    if((m=line.match(/^\d+[.)]\s+(.*)$/))){place(mk("num",{html:inl(m[1])}),indent,true);i++;blank=false;continue}
    if((m=line.match(/^>\s?(.*)$/))){const buf=[m[1]];i++;while(i<lines.length&&(m=lines[i].trim().match(/^>\s?(.*)$/))&&indOf(lines[i])===indent){buf.push(m[1]);i++}place(mk("quote",{html:buf.map(inl).join("<br>")}),indent,true);blank=false;continue}
    if((m=line.match(/^!\[([^\]]*)\]\(\s*<?([^)]+?)>?\s*\)$/))){const b=ctx.image?ctx.image(m[2],m[1]):null;if(b){if(fixId)b.id=fixId;place(b,indent,false);i++;blank=true;continue}
      if(!ctx.image){place(mk("text",{html:esc(m[1])}),indent,true);i++;continue}}
    if((m=line.match(/^\[((?:[^\[\]\\]|\\.)+)\]\(\s*<?([^)\s]+?)>?\s*\)$/))){let b=ctx.linkBlock?ctx.linkBlock(m[2],m[1].replace(/\\(.)/g,"$1")):null;
      const pm=m[2].match(/^page:([A-Za-z0-9_-]{1,64})$/);if(!b&&pm&&P.has(pm[1]))b=mkBlock("link",{page:pm[1]});
      if(b){if(fixId)b.id=fixId;place(b,indent,false);i++;blank=true;continue}}
    const top=stack[stack.length-1];
    if(!ctx.lines&&!blank&&top.node!==root&&(top.node.type==="text"||top.node.type==="quote")&&top.indent===indent&&!fixId){top.node.html+="<br>"+inl(line);i++;continue}
    place(mk("text",{html:inl(line)}),indent,true);i++;blank=false}
  (function tidy(arr){for(let k=0;k<arr.length;k++){const b=arr[k];if(!b.children)continue;
      if(!b.children.length){delete b.children;continue}
      if(["div","code","table","image","file","page","link","db","h1","h2","h3"].includes(b.type)){const ex=b.children;delete b.children;arr.splice(k+1,0,...ex);continue}
      tidy(b.children)}})(root.children);
  return root.children}
/* ---------- CSV ---------- */
function parseCSV(text){text=String(text).replace(/^\uFEFF/,"");const rows=[];let row=[],cur="",q=false,wasQ=false;
  for(let i=0;i<text.length;i++){const c=text[i];
    if(q){if(c==='"'){if(text[i+1]==='"'){cur+='"';i++}else q=false}else cur+=c}
    else if(c==='"'&&cur===""&&!wasQ){q=true;wasQ=true}else if(c===","){row.push(cur);cur="";wasQ=false}
    else if(c==="\n"||c==="\r"){if(c==="\r"&&text[i+1]==="\n")i++;row.push(cur);cur="";wasQ=false;rows.push(row);row=[]}
    else cur+=c}
  if(cur!==""||row.length||wasQ){row.push(cur);rows.push(row)}
  return rows.filter(r=>r.length>1||r[0]!=="")}
const csvCell=v=>{v=v==null?"":String(v);return /[",\n\r]/.test(v)||/^\s|\s$/.test(v)?'"'+v.replace(/"/g,'""')+'"':v};
const toCSV=rows=>"\uFEFF"+rows.map(r=>r.map(csvCell).join(",")).join("\n")+"\n";
function parseOneDate(s){s=s.trim().replace(/\s*\((GMT|UTC)[^)]*\)\s*$/i,"");let m;
  const time=t=>{if(!t)return "";const x=t.trim().match(/^(\d{1,2}):(\d{2})(?::\d{2})?\s*(AM|PM)?$/i);if(!x)return null;let hh=+x[1];if(x[3]){hh=hh%12+(/pm/i.test(x[3])?12:0)}return "T"+pad2(hh)+":"+x[2]};
  const fin=(y,mo,d,t)=>{const tt=time(t);if(tt===null)return null;const r=y+"-"+pad2(mo)+"-"+pad2(d)+tt;return okDate(r)?r:null};
  if((m=s.match(/^([A-Za-z]{3,9})\.? (\d{1,2}), (\d{4})(?:,? +(.+))?$/))){const mi=MONTHS.findIndex(x=>x.toLowerCase().startsWith(m[1].toLowerCase().slice(0,3)));if(mi<0)return null;return fin(m[3],mi+1,m[2],m[4])}
  if((m=s.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})(?:[T ]+(.+))?$/)))return fin(m[1],m[2],m[3],m[4]);
  if((m=s.match(/^(\d{4})年(\d{1,2})月(\d{1,2})日(?: +(.+))?$/)))return fin(m[1],m[2],m[3],m[4]);
  if((m=s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})(?: +(.+))?$/)))return fin(m[3],m[1],m[2],m[4])||fin(m[3],m[2],m[1],m[4]);
  return null}
function parseDateVal(s){if(typeof s!=="string"||!s.trim()||s.length>90)return null;const parts=s.replace(/^@/,"").split(/\s*(?:→|->|–>)\s*/);if(parts.length>2)return null;const a=parseOneDate(parts[0]);if(!a)return null;
  if(parts.length===2){const b=parseOneDate(parts[1]);if(!b)return null;return b>=a?{s:a,e:b}:{s:a}}return {s:a}}
/* ---------- property values <-> text (CSV, Claude, display) ---------- */
function optByName(def,name,create){name=String(name).trim();if(!name)return null;let o=def.options.find(x=>x.name.toLowerCase()===name.toLowerCase());
  if(!o&&create){o={id:uid(),name:name.slice(0,200),color:COLORS[def.options.length%COLORS.length]};def.options.push(o)}return o?o.id:null}
function propText(db,row,def,forceEn){if(def.type==="title")return row.title||"";if(def.type==="created_time")return fmtDate(ymd(new Date(row.created)),forceEn);if(def.type==="last_edited_time")return fmtDate(ymd(new Date(row.updated)),forceEn);
  const v=row.props?row.props[def.id]:undefined;if(v==null)return def.type==="checkbox"?(forceEn?"No":L("No")):"";
  switch(def.type){case "checkbox":return v===true?(forceEn?"Yes":L("Yes")):(forceEn?"No":L("No"));case "number":return typeof v==="number"?String(v):"";
    case "select":case "status":{const o=def.options.find(x=>x.id===v);return o?o.name:""}
    case "multi_select":return (Array.isArray(v)?v:[]).map(id=>def.options.find(x=>x.id===id)).filter(Boolean).map(o=>o.name).join(", ");
    case "date":return fmtDateVal(v,forceEn);default:return typeof v==="string"?v:""}}
/* parse loose input (CSV text, Claude, typed text) into a stored value; may add select options to def */
function propParse(def,x){if(x==null||x==="")return def.type==="checkbox"?false:(def.type==="multi_select"?[]:(["number","select","status","date"].includes(def.type)?null:""));
  switch(def.type){
    case "number":{if(typeof x==="number")return isFinite(x)?x:null;const n=parseFloat(String(x).replace(/[,$€£¥%\s]/g,""));return isFinite(n)?n:null}
    case "checkbox":return x===true||/^(yes|true|1|x|checked|done|是|✓|✔)$/i.test(String(x).trim());
    case "select":case "status":return optByName(def,Array.isArray(x)?x[0]||"":x,true);
    case "multi_select":return [...new Set((Array.isArray(x)?x:String(x).split(",")).map(s=>optByName(def,s,true)).filter(Boolean))];
    case "date":if(typeof x==="object"&&x)return cleanDateVal({s:x.s||x.start,e:x.e||x.end})||parseDateVal(String(x.start||x.s||""));return parseDateVal(String(x))||cleanDateVal(String(x).trim());
    case "title":case "created_time":case "last_edited_time":return undefined;
    default:return str(typeof x==="object"?JSON.stringify(x):String(x),20000)}}
/* ---------- single page -> standalone HTML ---------- */
function blobDataUrl(blob){return new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=()=>rej(r.error);r.readAsDataURL(blob)})}
async function pageHtml(p){const imgs=new Map();const need=[];walk(p.blocks,b=>{if(b.type==="image"&&b.asset)need.push(b.asset)});
  for(const id of need){const a=await Assets.get(id);if(a&&/^image\/(png|jpe?g|gif|webp)$/i.test(a.type))imgs.set(id,await blobDataUrl(a.blob))}
  const inl=html=>{const d=h("div");setInline(d,html);d.querySelectorAll("[contenteditable]").forEach(e=>e.removeAttribute("contenteditable"));d.querySelectorAll("a[data-page]").forEach(a=>{const s=document.createElement("b");s.textContent=a.textContent;a.replaceWith(s)});return d.innerHTML};
  const ser=arr=>{let o="",i=0;while(i<arr.length){const b=arr[i];const kids=b.children&&b.children.length?ser(b.children):"";
      if(b.type==="bul"||b.type==="num"||b.type==="todo"){const tag=b.type==="num"?"ol":"ul";let items="";const t=b.type;while(i<arr.length&&arr[i].type===t){const c=arr[i];const k=c.children&&c.children.length?ser(c.children):"";items+="<li"+(t==="todo"?' class="todo'+(c.checked?" done":"")+'"':"")+">"+(t==="todo"?'<input type="checkbox" disabled'+(c.checked?" checked":"")+"> ":"")+inl(c.html)+k+"</li>";i++}o+="<"+tag+(t==="todo"?' class="todos"':"")+">"+items+"</"+tag+">";continue}
      switch(b.type){case "text":o+="<p>"+(inl(b.html)||"<br>")+"</p>"+(kids?'<div class="ind">'+kids+"</div>":"");break;
        case "h1":case "h2":case "h3":o+="<h"+(+b.type[1]+1)+">"+inl(b.html)+"</h"+(+b.type[1]+1)+">";break;
        case "quote":o+="<blockquote>"+inl(b.html)+kids+"</blockquote>";break;
        case "toggle":o+="<details"+(b.open?" open":"")+"><summary>"+inl(b.html)+"</summary>"+kids+"</details>";break;
        case "callout":o+='<aside><span class="ci">'+esc(b.icon||"💡")+"</span><div>"+inl(b.html)+kids+"</div></aside>";break;
        case "div":o+="<hr>";break;case "code":o+="<pre><code>"+esc(b.text)+"</code></pre>";break;
        case "table":o+="<table>"+b.rows.map((r,ri)=>"<tr>"+r.map(c=>(b.header&&!ri?"<th>":"<td>")+inl(c)+(b.header&&!ri?"</th>":"</td>")).join("")+"</tr>").join("")+"</table>";break;
        case "image":if(imgs.has(b.asset))o+='<figure><img src="'+imgs.get(b.asset)+'" alt="'+esc(b.name||"")+'">'+(b.cap?"<figcaption>"+inl(b.cap)+"</figcaption>":"")+"</figure>";break;
        case "file":o+="<p>📎 "+esc(b.name||"file")+"</p>";break;
        case "page":case "link":case "db":{const q=P.get(b.page);if(q)o+='<p class="pl">'+esc((q.icon||(q.kind==="db"?"▦":"📄"))+" "+titleOf(q))+"</p>";break}
        case "columns":o+='<div class="cols">'+(b.children||[]).map(c=>"<div>"+ser(c.children||[])+"</div>").join("")+"</div>";break}
      i++}return o};
  let body="";
  if(p.kind==="db"){const defs=p.schema;const rows=kidsOf(p.id);body="<table><tr>"+defs.map(d=>"<th>"+esc(d.name)+"</th>").join("")+"</tr>"+rows.map(r=>"<tr>"+defs.map(d=>"<td>"+esc(propText(p,r,d))+"</td>").join("")+"</tr>").join("")+"</table>"}
  else{const par=p.parent&&P.get(p.parent);if(par&&par.kind==="db"){body+='<table class="props">'+par.schema.filter(d=>d.type!=="title").map(d=>"<tr><th>"+esc(d.name)+"</th><td>"+esc(propText(par,p,d))+"</td></tr>").join("")+"</table>"}body+=ser(p.blocks)}
  const css="body{font:16px/1.6 -apple-system,BlinkMacSystemFont,'Segoe UI',system-ui,'PingFang SC',sans-serif;color:#37352f;max-width:760px;margin:48px auto;padding:0 24px}h1{font-size:40px;line-height:1.2}h2{font-size:30px;margin-top:1.4em}h3{font-size:24px}h4{font-size:20px}.icon{font-size:64px}blockquote{border-left:3px solid #37352f;margin:8px 0;padding-left:14px}aside{display:flex;gap:10px;background:#f1f1ef;border-radius:6px;padding:14px}pre{background:#f7f6f3;border-radius:6px;padding:18px;overflow:auto;font-size:14px}code{font-family:ui-monospace,Menlo,Consolas,monospace}p code,li code{background:rgba(135,131,120,.15);color:#eb5757;border-radius:4px;padding:.15em .35em;font-size:85%}table{border-collapse:collapse;margin:8px 0}td,th{border:1px solid #e9e9e7;padding:7px 9px;text-align:left;vertical-align:top}th{background:#f7f6f3}hr{border:0;border-top:1px solid #e9e9e7;margin:14px 0}img{max-width:100%}figure{margin:10px 0}figcaption{color:#787774;font-size:14px}ul.todos{list-style:none;padding-left:4px}li.done{color:#787774;text-decoration:line-through}.ind{padding-left:26px}.cols{display:flex;gap:24px}.cols>div{flex:1;min-width:0}.pl{font-weight:500}table.props th{background:none;border:0;color:#787774;font-weight:400}table.props td{border:0}time{color:#787774}"+COLORS.map(c=>"[data-c="+c+"]{color:"+SOLID[c]+"}[data-c="+c+"_bg]{background:"+SOLID[c]+"33}").join("");
  return '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(titleOf(p))+"</title><style>"+css+"</style></head><body>"+(p.icon?'<div class="icon">'+esc(p.icon)+"</div>":"")+"<h1>"+esc(titleOf(p))+"</h1>"+body+"</body></html>"}
