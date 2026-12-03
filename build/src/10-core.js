"use strict";
/* Notion AI Alt — a local, single-user workspace with Claude built in. */
addEventListener("keydown",e=>{if(e.isComposing||e.keyCode===229)e.stopImmediatePropagation()},true);
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const ZH=!!window.__ZH;
const L=s=>window.__tr?window.__tr(s):s;
/* English singular after 1 ("1 row", "1 word"); Chinese has no plural */
const PLURALS=/\b(1) (rows|words|pages|changes|blocks|characters|databases|images|files|links|items|members|steps|columns|sub-pages|properties|views|tasks|chats|days|hours|minutes|more)\b/g;
const SING={rows:"row",words:"word",pages:"page",changes:"change",blocks:"block",characters:"character",databases:"database",images:"image",files:"file",links:"link",items:"item",members:"member",steps:"step",columns:"column","sub-pages":"sub-page",properties:"property",views:"view",tasks:"task",chats:"chat",days:"day",hours:"hour",minutes:"minute",more:"more"};
const Lf=(s,o)=>{const r=L(s).replace(/\{(\w+)\}/g,(_,k)=>o[k]);return /[\u3400-\u9fff]/.test(r)?r:r.replace(PLURALS,(_,n,w)=>n+" "+SING[w])};
const MAC=/Mac|iPhone|iPad/.test(navigator.platform||navigator.userAgent);
const MODK=MAC?"⌘":"Ctrl+";
const mod=e=>MAC?e.metaKey:e.ctrlKey;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const uid=()=>{const a=new Uint8Array(16);crypto.getRandomValues(a);return [...a].map(x=>x.toString(16).padStart(2,"0")).join("")};
const IDRE=/^[A-Za-z0-9_-]{1,64}$/;
const okId=x=>typeof x==="string"&&IDRE.test(x);
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const COLORS=["gray","brown","orange","yellow","green","blue","purple","pink","red"];
const COLORSET=new Set([...COLORS,...COLORS.map(c=>c+"_bg")]);
const BTYPES=["text","h1","h2","h3","bul","num","todo","toggle","quote","callout","div","code","table","image","file","page","link","db","columns","column"];
const TEXTY=new Set(["text","h1","h2","h3","bul","num","todo","toggle","quote","callout"]);
const PTYPES=["title","text","number","select","multi_select","status","date","checkbox","url","email","phone","person","relation","created_time","last_edited_time"];
const VTYPES=["table","board","list","calendar","gallery","timeline"];
const GRADS=["linear-gradient(120deg,#f6d365,#fda085)","linear-gradient(120deg,#a1c4fd,#c2e9fb)","linear-gradient(120deg,#d4fc79,#96e6a1)","linear-gradient(120deg,#fbc2eb,#a6c1ee)","linear-gradient(120deg,#84fab0,#8fd3f4)","linear-gradient(120deg,#ff9a9e,#fecfef)","linear-gradient(120deg,#30cfd0,#330867)","linear-gradient(120deg,#667eea,#764ba2)","linear-gradient(120deg,#fdfbfb,#ebedee)","linear-gradient(120deg,#434343,#000)","linear-gradient(120deg,#f093fb,#f5576c)","linear-gradient(120deg,#4facfe,#00f2fe)"];
const SOLID={gray:"#9b9a97",brown:"#937264",orange:"#ffa344",yellow:"#ffdc49",green:"#4dab9a",blue:"#529cca",purple:"#9a6dd7",pink:"#e255a1",red:"#ff7369"};

function h(sel,attrs,...kids){
  const m=sel.match(/^([a-z0-9]+)?(.*)$/i);const el=document.createElement(m[1]||"div");
  for(const part of (m[2]||"").match(/[.#][^.#]+/g)||[]){if(part[0]===".")el.classList.add(part.slice(1));else el.id=part.slice(1)}
  if(attrs&&(typeof attrs!=="object"||attrs.nodeType||Array.isArray(attrs))){kids.unshift(attrs);attrs=null}
  if(attrs)for(const k in attrs){const v=attrs[k];if(v==null||v===false)continue;
    if(k.startsWith("on")&&typeof v==="function")el.addEventListener(k.slice(2),v);
    else if(k==="style"&&typeof v==="object")Object.assign(el.style,v);
    else if(k==="class")String(v).split(/\s+/).forEach(c=>c&&el.classList.add(c));
    else if(k==="hidden"||k==="disabled"||k==="checked"||k==="value"||k==="spellcheck")el[k]=v;
    else el.setAttribute(k,v===true?"":v)}
  const add=k=>{if(k==null||k===false)return;if(Array.isArray(k))k.forEach(add);else el.append(k.nodeType?k:document.createTextNode(String(k)))};
  kids.forEach(add);return el}
/* user content: never translated */
const U=(text,cls)=>{const s=document.createElement("span");s.setAttribute("data-no-i18n","");if(cls)s.className=cls;s.textContent=text==null?"":String(text);return s};
const ICONS={
 chat:'<path d="M3 3.5h10a1 1 0 0 1 1 1V10a1 1 0 0 1-1 1H7l-3 2.5V11H3a1 1 0 0 1-1-1V4.5a1 1 0 0 1 1-1z"/>',book:'<path d="M3 2.5h3v11H3zM6.5 2.5h3v11h-3zM10.200 3l2.800-.7 2 10.800-2.800.6z"/>',edit:'<path d="M10.500 2.500 13.500 5.500 6 13H3v-3z"/><path d="M9 4l3 3"/>',help:'<circle cx="8" cy="8" r="6"/><path d="M6.300 6.300a1.800 1.800 0 1 1 2.400 1.700c-.5.200-.7.600-.7 1.100V9.500"/><circle cx="8" cy="11.600" r=".5" fill="currentColor"/>',globe:'<circle cx="8" cy="8" r="6"/><path d="M2 8h12M8 2c2 2 2 10 0 12M8 2c-2 2-2 10 0 12"/>',
 search:'<circle cx="7" cy="7" r="4.5"/><path d="M10.5 10.5 14 14"/>',home:'<path d="M2.5 7.5 8 3l5.5 4.5V13a.5.5 0 0 1-.5.5H3a.5.5 0 0 1-.5-.5z"/><path d="M6.5 13.5v-4h3v4"/>',
 plus:'<path d="M8 3v10M3 8h10"/>',chev:'<path d="m6 4 4 4-4 4"/>',down:'<path d="m4 6 4 4 4-4"/>',left:'<path d="m10 4-4 4 4 4"/>',
 trash:'<path d="M3 4.5h10M6.5 4.5V3h3v1.5M4.5 4.5l.5 8.5h6l.5-8.5M6.8 7v4M9.2 7v4"/>',gear:'<circle cx="8" cy="8" r="2"/><path d="M8 1.8v1.7M8 12.5v1.7M1.8 8h1.7M12.5 8h1.7M3.6 3.6l1.2 1.2M11.2 11.2l1.2 1.2M12.4 3.6l-1.2 1.2M4.8 11.2l-1.2 1.2"/>',
 star:'<path d="m8 2 1.8 3.8 4.2.6-3 2.9.7 4.2L8 11.500l-3.700 2 .700-4.200-3-2.900 4.200-.600z"/>',dots:'<circle cx="3.500" cy="8" r=".9" fill="currentColor"/><circle cx="8" cy="8" r=".9" fill="currentColor"/><circle cx="12.500" cy="8" r=".9" fill="currentColor"/>',
 page:'<path d="M4 2h5.500L12.500 5v8.500a.5.5 0 0 1-.5.5H4a.5.5 0 0 1-.5-.5v-11A.5.5 0 0 1 4 2z"/><path d="M9.300 2v3h3"/>',pagef:'<path d="M4 2h5.500L12.500 5v8.500a.5.5 0 0 1-.5.5H4a.5.5 0 0 1-.5-.5v-11A.5.5 0 0 1 4 2z"/><path d="M9.300 2v3h3M5.800 8h4.400M5.800 10.500h4.400"/>',
 table:'<rect x="2" y="3" width="12" height="10" rx="1.200"/><path d="M2 6.500h12M2 9.800h12M6.200 6.500V13"/>',board:'<rect x="2" y="3" width="3.200" height="10" rx=".8"/><rect x="6.400" y="3" width="3.200" height="6.500" rx=".8"/><rect x="10.800" y="3" width="3.200" height="8.500" rx=".8"/>',
 list:'<path d="M5.500 4.500H14M5.500 8H14M5.500 11.500H14"/><circle cx="2.800" cy="4.500" r=".7" fill="currentColor"/><circle cx="2.800" cy="8" r=".7" fill="currentColor"/><circle cx="2.800" cy="11.500" r=".7" fill="currentColor"/>',
 calendar:'<rect x="2" y="3" width="12" height="11" rx="1.200"/><path d="M2 6.500h12M5.200 1.800v2.400M10.800 1.800v2.400"/>',gallery:'<rect x="2" y="2.500" width="5" height="5" rx=".8"/><rect x="9" y="2.500" width="5" height="5" rx=".8"/><rect x="2" y="9" width="5" height="5" rx=".8"/><rect x="9" y="9" width="5" height="5" rx=".8"/>',
 spark:'<g transform="scale(.6667)"><path fill-rule="evenodd" clip-rule="evenodd" d="M5 4.5h14a3 3 0 0 1 3 3v7a3 3 0 0 1-3 3h-6.2L8 21.2V17.5H5a3 3 0 0 1-3-3v-7a3 3 0 0 1 3-3zM6.5 11a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0-3 0zM10.5 11a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0-3 0zM14.5 11a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0-3 0z" fill="currentColor" stroke="none"/></g>',
 undo:'<path d="M5.500 3 2.500 6l3 3"/><path d="M2.500 6h7a4 4 0 0 1 0 8H6"/>',redo:'<path d="m10.500 3 3 3-3 3"/><path d="M13.500 6h-7a4 4 0 0 0 0 8H10"/>',
 down2:'<path d="M8 2.500v8M4.500 7.500 8 11l3.500-3.500M3 13.500h10"/>',up2:'<path d="M8 11V3M4.500 6 8 2.500 11.500 6M3 13.500h10"/>',
 drag:'<circle cx="6" cy="4" r="1" fill="currentColor"/><circle cx="10" cy="4" r="1" fill="currentColor"/><circle cx="6" cy="8" r="1" fill="currentColor"/><circle cx="10" cy="8" r="1" fill="currentColor"/><circle cx="6" cy="12" r="1" fill="currentColor"/><circle cx="10" cy="12" r="1" fill="currentColor"/>',
 check:'<path d="m3.500 8.500 3 3 6-7"/>',x:'<path d="m4 4 8 8M12 4l-8 8"/>',bolt:'<path d="M9 1.800 3.800 9h3.700L6.800 14.200 12.200 7H8.500z"/>',lock:'<rect x="3.500" y="7" width="9" height="6.500" rx="1.200"/><path d="M5.500 7V5a2.500 2.500 0 0 1 5 0v2"/>',
 clock:'<circle cx="8" cy="8" r="5.800"/><path d="M8 4.800V8l2.200 1.500"/>',link:'<path d="M6.800 9.200a2.600 2.600 0 0 0 3.700 0l2-2a2.600 2.600 0 0 0-3.700-3.700l-.6.6"/><path d="M9.200 6.800a2.600 2.600 0 0 0-3.700 0l-2 2a2.600 2.600 0 0 0 3.700 3.700l.6-.6"/>',
 filter:'<path d="M2.500 4.500h11M4.500 8h7M6.500 11.500h3"/>',sort:'<path d="M5 3v10M2.500 10.500 5 13l2.500-2.500M11 13V3M8.500 5.500 11 3l2.500 2.500"/>',eye:'<path d="M1.500 8S4 3.500 8 3.500 14.500 8 14.500 8 12 12.500 8 12.500 1.500 8 1.500 8z"/><circle cx="8" cy="8" r="1.800"/>',
 copy:'<rect x="5.500" y="5.500" width="8" height="8" rx="1.200"/><path d="M10.500 5.500v-2a1 1 0 0 0-1-1h-6a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2"/>',move:'<path d="M2.500 8h10M9 4.500 12.500 8 9 11.500"/>',
 side:'<rect x="2" y="3" width="12" height="10" rx="1.500"/><path d="M6 3v10"/>',image:'<rect x="2" y="3" width="12" height="10" rx="1.200"/><circle cx="5.800" cy="6.500" r="1.100"/><path d="m2.500 12 3.500-3 2.500 2 2-1.500 3 2.500"/>',
 text:'<path d="M3.500 4V3h9v1M8 3v10M6.500 13h3"/>',turn:'<path d="M3 6.500h8.500a2 2 0 0 1 2 2V10M5.500 4 3 6.500 5.500 9M13 11.500 10.500 14M13 11.500H5"/>',paint:'<path d="M3 3h8v3.500H3zM11 4.500h2V8H8v2"/><rect x="7" y="10" width="2" height="4" rx=".5"/>',
 send:'<path d="M8 13V3.500M4 7.500l4-4 4 4"/>',stop:'<rect x="4.500" y="4.500" width="7" height="7" rx="1" fill="currentColor"/>',group:'<rect x="2" y="2.500" width="12" height="4" rx="1"/><rect x="2" y="9.500" width="12" height="4" rx="1"/>',
 tune:'<path d="M2.500 5h6M11.500 5h2M2.500 11h2M7.500 11h6"/><circle cx="10" cy="5" r="1.500"/><circle cx="6" cy="11" r="1.500"/>',inbox:'<path d="M2.500 9.500 4.200 3.500h7.600l1.700 6v3a.5.5 0 0 1-.5.5H3a.5.5 0 0 1-.5-.5z"/><path d="M2.500 9.500H6l.7 1.500h2.600l.7-1.500h3.500"/>',
 tpl:'<rect x="2" y="2.500" width="12" height="11" rx="1.200"/><path d="M2 6h12M6.500 6v7.500"/>',hash:'<path d="M6 2.500 5 13.500M11 2.500l-1 11M3 6h10.500M2.500 10H13"/>',chk:'<rect x="2.500" y="2.500" width="11" height="11" rx="2"/><path d="m5.300 8.200 2 2 3.500-4"/>',
 sel:'<circle cx="8" cy="8" r="5.800"/><path d="m5.800 7 2.200 2.200L10.200 7"/>',multi:'<path d="M5.500 4.500H14M5.500 8H14M5.500 11.500H14M2 4.500h.8M2 8h.8M2 11.500h.8"/>',person:'<circle cx="8" cy="5.500" r="2.500"/><path d="M3 13.500c.5-2.500 2.500-3.800 5-3.800s4.500 1.300 5 3.800"/>',
 at:'<circle cx="8" cy="8" r="2.300"/><path d="M10.300 5.700v3.300a1.600 1.600 0 0 0 3.200 0V8A5.500 5.500 0 1 0 11 12.600"/>',phone:'<path d="M3 3h2.500l1 3-1.500 1a7 7 0 0 0 4 4l1-1.500 3 1V13a1 1 0 0 1-1 1A10 10 0 0 1 2 4a1 1 0 0 1 1-1z"/>',
 quote:'<path d="M3 5v6M6.500 5.500H13M6.500 8H13M6.500 10.500h4"/>',code:'<path d="m5.500 4.500-3.500 3.500 3.500 3.500M10.500 4.500 14 8l-3.500 3.500"/>',minus:'<path d="M2.500 8h11"/>',cols:'<rect x="2" y="3" width="5" height="10" rx="1"/><rect x="9" y="3" width="5" height="10" rx="1"/>',
 bulb:'<path d="M5.500 10.500a4 4 0 1 1 5 0c-.5.500-.7 1-.7 1.700H6.200c0-.700-.200-1.200-.700-1.700zM6.500 14h3"/>',toggle:'<path d="m4 4.500 4 3.500-4 3.500z" fill="currentColor"/><path d="M10 8h4"/>',num:'<path d="M6.500 4.500H14M6.500 8H14M6.500 11.500H14M2.300 3.500l.9-.5v3M2.200 9.700h1.600L2.200 12h1.700"/>',
 arrow:'<path d="M4 12 12 4M6 4h6v6"/>',file:'<path d="M9.500 2.500 5 7a2.300 2.300 0 0 0 3.300 3.300l4.200-4.300a1.500 1.500 0 0 0-2.200-2.100L6.200 8"/>',info:'<circle cx="8" cy="8" r="5.800"/><path d="M8 7.300v3.500M8 5.200v.3"/>',
};
ICONS.expand='<path d="M9.5 2.5h4v4M13.5 2.5 8.5 7.5M6.5 13.5h-4v-4M2.5 13.5l5-5" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>';
ICONS.grid='<path d="M3 3h4v4H3zM9 3h4v4H9zM3 9h4v4H3zM9 9h4v4H9z" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/>';
function ic(name,cls){const s=document.createElementNS("http://www.w3.org/2000/svg","svg");s.setAttribute("viewBox","0 0 16 16");s.setAttribute("class","ic"+(cls?" "+cls:""));s.setAttribute("aria-hidden","true");s.innerHTML=ICONS[name]||ICONS.page;return s}

/* ---------- settings (small, localStorage) ---------- */
const LS={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch{return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
const S=Object.assign({ws:"",theme:"auto",side:true,ai:false,exp:{},recent:[],last:null,onboard:false,view:{},weekStart:0},(o=>o&&typeof o==="object"&&!Array.isArray(o)?o:{})(LS.get("altnotion.ui",{})));
(function fixS(){S.ws=typeof S.ws==="string"?S.ws.slice(0,80):"";if(!["auto","light","dark"].includes(S.theme))S.theme="auto";S.side=S.side!==false;S.ai=!!S.ai;
  if(!S.exp||typeof S.exp!=="object")S.exp={};if(!Array.isArray(S.recent))S.recent=[];S.recent=S.recent.filter(okId).slice(0,30);
  if(!S.view||typeof S.view!=="object")S.view={};S.weekStart=S.weekStart===1?1:0;S.onboard=!!S.onboard;
  const okKey=k=>okId(k)||k==="home"||k==="library"||k==="chat";if(!okKey(S.last))S.last=null;if(!Array.isArray(S.tabs))S.tabs=[];S.tabs=S.tabs.filter(okKey).slice(0,12);if(!S.tabs.length)S.tabs=[S.last||"home"];S.tab=Number.isInteger(S.tab)&&S.tab>=0&&S.tab<S.tabs.length?S.tab:0})();
const saveS=()=>LS.set("altnotion.ui",S);
function applyTheme(){if(S.theme==="auto")document.documentElement.removeAttribute("data-theme");else document.documentElement.setAttribute("data-theme",S.theme)}
applyTheme();

/* ---------- sanitizers ---------- */
function safeUrl(u){if(typeof u!=="string")return null;u=u.trim();if(!u||u.length>2000)return null;
  if(/^(https?:|mailto:|tel:)/i.test(u))return u;if(/^[a-z][a-z0-9+.-]*:/i.test(u))return null;
  if(/^[\w-]+(\.[\w-]+)+([/?#].*)?$/.test(u))return "https://"+u;return null}
const DATERE=/^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2})?$/;
function okDate(s){if(typeof s!=="string"||!DATERE.test(s))return false;const [y,m,d]=s.slice(0,10).split("-").map(Number);if(m<1||m>12||d<1)return false;if(d>new Date(y,m,0).getDate())return false;
  if(s.length>10){const hh=+s.slice(11,13),mm=+s.slice(14,16);if(hh>23||mm>59)return false}return true}
const pad2=n=>String(n).padStart(2,"0");
const ymd=d=>d.getFullYear()+"-"+pad2(d.getMonth()+1)+"-"+pad2(d.getDate());
const today=()=>ymd(new Date());
function dateObj(s){const [y,m,d]=s.slice(0,10).split("-").map(Number);return new Date(y,m-1,d,s.length>10?+s.slice(11,13):0,s.length>10?+s.slice(14,16):0)}
function addDays(s,n){const d=dateObj(s.slice(0,10));d.setDate(d.getDate()+n);return ymd(d)+s.slice(10)}
const MONTHS=["January","February","March","April","May","June","July","August","September","October","November","December"];
function fmtDate(s,forceEn){if(!okDate(s))return "";const y=+s.slice(0,4),m=+s.slice(5,7),d=+s.slice(8,10);let t="";
  if(s.length>10){const hh=+s.slice(11,13),mm=s.slice(14,16);t=(ZH&&!forceEn)?" "+pad2(hh)+":"+mm:" "+((hh%12)||12)+":"+mm+" "+(hh<12?"AM":"PM")}
  /* Settings → Preferences → Date format (Notion: Relative, Full date, Month/Day/Year, Day/Month/Year, Year/Month/Day) */
  const df=!forceEn&&typeof S!=="undefined"?S.dateFmt:null;
  if(df==="relative"){const td=ymd(new Date()),dd=s.slice(0,10);const rel=dd===td?"Today":dd===addDays(td,1)?"Tomorrow":dd===addDays(td,-1)?"Yesterday":null;if(rel)return L(rel)+t}
  if(df==="mdy")return pad2(m)+"/"+pad2(d)+"/"+y+t;if(df==="dmy")return pad2(d)+"/"+pad2(m)+"/"+y+t;if(df==="ymd")return y+"/"+pad2(m)+"/"+pad2(d)+t;
  return (ZH&&!forceEn)?y+"年"+m+"月"+d+"日"+t:MONTHS[m-1]+" "+d+", "+y+t}
function fmtDateVal(v,forceEn){if(!v||!v.s)return "";return fmtDate(v.s,forceEn)+(v.e?" → "+fmtDate(v.e,forceEn):"")}
function ago(ts){const s=(Date.now()-ts)/1000;if(s<60)return L("just now");if(s<3600)return Lf("{n}m ago",{n:Math.floor(s/60)});if(s<86400)return Lf("{n}h ago",{n:Math.floor(s/3600)});
  const d=new Date(ts);return fmtDate(ymd(d))}
const INL={B:"b",STRONG:"b",I:"i",EM:"i",U:"u",S:"s",DEL:"s",STRIKE:"s",CODE:"code"};
const DROPTAG=new Set(["SCRIPT","STYLE","IFRAME","OBJECT","EMBED","TEMPLATE","SVG","MATH","NOSCRIPT","HEAD","TITLE","META","LINK","TEXTAREA","SELECT","BUTTON","INPUT","VIDEO","AUDIO","FORM"]);
function serInline(node){let o="";for(const n of node.childNodes){
  if(n.nodeType===3){o+=esc(n.nodeValue);continue}if(n.nodeType!==1)continue;const t=n.tagName.toUpperCase();
  if(t==="BR"){o+="<br>";continue}if(DROPTAG.has(t))continue;
  if(t==="A"){const pg=n.getAttribute("data-page");
    if(okId(pg)){o+='<a data-page="'+pg+'" contenteditable="false">'+esc(n.textContent)+"</a>";continue}
    const inner=serInline(n),u=safeUrl(n.getAttribute("href"));o+=u&&inner?'<a href="'+esc(u)+'" rel="noopener noreferrer" target="_blank">'+inner+"</a>":inner;continue}
  if(t==="TIME"){const d=n.getAttribute("data-d");o+=okDate(d)?'<time data-d="'+d+'" contenteditable="false">'+esc(fmtDate(d))+"</time>":esc(n.textContent);continue}
  const inner=serInline(n);
  if(INL[t])o+=inner?"<"+INL[t]+">"+inner+"</"+INL[t]+">":"";
  else if(t==="SPAN"||t==="MARK"||t==="FONT"){const c=n.getAttribute("data-c");o+=COLORSET.has(c)&&inner?'<span data-c="'+c+'">'+inner+"</span>":inner}
  else if(t==="DIV"||t==="P"||t==="LI"||t==="TR"){o+=(o&&!o.endsWith("<br>")?"<br>":"")+inner}
  else o+=inner}
  return o}
const DP=new DOMParser();
function cleanInline(html){if(html==null)return "";html=String(html);if(html.length>200000)html=html.slice(0,200000);if(!/[<&]/.test(html))return html;
  let o=serInline(DP.parseFromString("<body>"+html,"text/html").body);if(o==="<br>")o="";return o}
function inlineText(html){if(!html)return "";html=String(html);if(!/[<&]/.test(html))return html;const b=DP.parseFromString("<body>"+html.replace(/<br\s*\/?>/gi,"\n"),"text/html").body;return b.textContent}
function setInline(el,html){el.innerHTML=cleanInline(html);for(const a of el.querySelectorAll("a[data-page]")){const p=P.get(a.getAttribute("data-page"));a.textContent=p?(p.icon?p.icon+" ":"")+(p.title||L("Untitled")):a.textContent||L("Untitled")}}

const str=(v,n=2000)=>typeof v==="string"?v.slice(0,n):(typeof v==="number"&&isFinite(v)?String(v):"");
const num=(v,d=0)=>typeof v==="number"&&isFinite(v)?v:d;
function cleanBlocks(arr,depth=0){const out=[];if(!Array.isArray(arr)||depth>14)return out;
  for(const r of arr){if(!r||typeof r!=="object")continue;const type=BTYPES.includes(r.type)?r.type:"text";const b={id:okId(r.id)?r.id:uid(),type};
    if(TEXTY.has(type))b.html=str(r.html,200000);
    if(type==="todo")b.checked=!!r.checked;if(type==="toggle")b.open=!!r.open;
    if(type==="callout")b.icon=str(r.icon,16)||"💡";
    if(type==="code"){b.text=str(r.text,500000);b.lang=str(r.lang,30).replace(/[^\w+#. \/-]/g,"")}
    if(type==="table"){b.header=!!r.header;b.rows=(Array.isArray(r.rows)?r.rows:[]).slice(0,2000).map(row=>(Array.isArray(row)?row:[]).slice(0,60).map(c=>str(c,20000)));
      const w=Math.max(1,...b.rows.map(x=>x.length));if(!b.rows.length)b.rows=[["",""],["",""]];b.rows.forEach(x=>{while(x.length<w)x.push("")})}
    if(type==="image"||type==="file"){b.asset=okId(r.asset)?r.asset:null;b.name=str(r.name,300);b.cap=str(r.cap,5000);if(type==="image")b.w=clamp(num(r.w,0),0,2000)}
    if(type==="page"||type==="link"||type==="db")b.page=okId(r.page)?r.page:null;
    if(COLORSET.has(r.color))b.color=r.color;
    const kids=cleanBlocks(r.children,depth+1);
    if(type==="columns"){b.children=kids.filter(k=>k.type==="column");if(b.children.length<2)continue}
    else if(type==="column"){b.children=kids.length?kids:[{id:uid(),type:"text",html:""}]}
    else if(kids.length&&type!=="div"&&type!=="table"&&type!=="code"&&type!=="image")b.children=kids;
    out.push(b)}
  return out}
function cleanDateVal(v){if(typeof v==="string")v={s:v};if(!v||typeof v!=="object"||!okDate(v.s))return null;const o={s:v.s};if(okDate(v.e)&&v.e>=v.s)o.e=v.e;return o}
function cleanProp(def,v){switch(def.type){
  case "number":return typeof v==="number"&&isFinite(v)?v:null;
  case "checkbox":return v===true;
  case "select":case "status":return okId(v)&&def.options.some(o=>o.id===v)?v:null;
  case "multi_select":return Array.isArray(v)?[...new Set(v.filter(x=>okId(x)&&def.options.some(o=>o.id===x)))]:[];
  case "date":return cleanDateVal(v);
  case "created_time":case "last_edited_time":case "title":return undefined;
  default:return str(v,20000)}}
function cleanSchema(arr){const out=[];const seen=new Set();
  for(const r of Array.isArray(arr)?arr.slice(0,200):[]){if(!r||typeof r!=="object")continue;let id=okId(r.id)?r.id:uid();if(seen.has(id))id=uid();seen.add(id);
    const type=PTYPES.includes(r.type)?r.type:"text";const d={id,name:str(r.name,200)||"Property",type};
    if(type==="select"||type==="multi_select"||type==="status"){const os=new Set();d.options=(Array.isArray(r.options)?r.options:[]).slice(0,500).map(o=>o&&typeof o==="object"?{id:okId(o.id)?o.id:uid(),name:str(o.name,200),color:COLORS.includes(o.color)?o.color:"gray"}:null).filter(o=>o&&o.name&&!os.has(o.id)&&os.add(o.id))}
    out.push(d)}
  const ti=out.findIndex(d=>d.type==="title");if(ti<0)out.unshift({id:"title",name:"Name",type:"title"});else out.forEach((d,i)=>{if(d.type==="title"&&i!==ti)d.type="text"});
  return out}
function cleanViews(arr,schema){const ids=new Set(schema.map(d=>d.id));const out=[];
  for(const r of Array.isArray(arr)?arr.slice(0,50):[]){if(!r||typeof r!=="object")continue;const v={id:okId(r.id)?r.id:uid(),name:str(r.name,100)||"View",type:VTYPES.includes(r.type)?r.type:"table"};
    v.filters=(Array.isArray(r.filters)?r.filters:[]).filter(f=>f&&ids.has(f.prop)).slice(0,30).map(f=>({prop:f.prop,op:str(f.op,20),val:typeof f.val==="number"&&isFinite(f.val)?f.val:(typeof f.val==="boolean"?f.val:str(f.val,500))}));
    v.sorts=(Array.isArray(r.sorts)?r.sorts:[]).filter(f=>f&&ids.has(f.prop)).slice(0,10).map(f=>({prop:f.prop,dir:f.dir==="desc"?"desc":"asc"}));
    v.group=ids.has(r.group)?r.group:null;v.hidden=(Array.isArray(r.hidden)?r.hidden:[]).filter(x=>ids.has(x));v.date=ids.has(r.date)?r.date:null;
    /* display options (Notion's Layout panel and column menu) */
    if(r.noTitle===true)v.noTitle=true;if(r.vlines===true)v.vlines=true;if(r.noIcon===true)v.noIcon=true;if(r.wrapAll===true)v.wrapAll=true;
    if(["side","center","full"].includes(r.openIn))v.openIn=r.openIn;if([10,25,50,100].includes(r.limit))v.limit=r.limit;if(ids.has(r.freeze))v.freeze=r.freeze;
    v.wrapCols=(Array.isArray(r.wrapCols)?r.wrapCols:[]).filter(x=>ids.has(x)||x==="title").slice(0,60);
    v.widths={};if(r.widths&&typeof r.widths==="object")for(const k in r.widths)if(ids.has(k))v.widths[k]=clamp(num(r.widths[k],180),60,900);
    out.push(v)}
  if(!out.length)out.push({id:uid(),name:"Table",type:"table",filters:[],sorts:[],group:null,hidden:[],date:null,widths:{}});
  return out}
function cleanPage(r){if(!r||typeof r!=="object"||!okId(r.id))return null;
  const p={id:r.id,parent:okId(r.parent)&&r.parent!==r.id?r.parent:null,kind:r.kind==="db"?"db":"page",title:str(r.title,2000),icon:str(r.icon,16),
    created:Math.min(num(r.created,Date.now()),Date.now()),updated:Math.min(num(r.updated,Date.now()),Date.now()),order:num(r.order,0),fav:!!r.fav,trashed:num(r.trashed,0),
    font:["serif","mono"].includes(r.font)?r.font:"",small:!!r.small,wide:!!r.wide,locked:!!r.locked,cover:null,blocks:cleanBlocks(r.blocks)};
  const c=r.cover;if(c&&typeof c==="object"){if(c.t==="grad"&&Number.isInteger(c.v)&&c.v>=0&&c.v<GRADS.length)p.cover={t:"grad",v:c.v};else if(c.t==="color"&&COLORS.includes(c.v))p.cover={t:"color",v:c.v};else if(c.t==="img"&&okId(c.v))p.cover={t:"img",v:c.v}}
  if(p.kind==="db"){p.schema=cleanSchema(r.schema);p.views=cleanViews(r.views,p.schema);p.blocks=[]}
  if(r.props&&typeof r.props==="object"&&!Array.isArray(r.props)){p.props={};let n=0;for(const k in r.props){if(!okId(k)||n++>300)continue;const v=r.props[k];
    p.props[k]=Array.isArray(v)?v.filter(okId).slice(0,200):(v&&typeof v==="object"?cleanDateVal(v):(typeof v==="string"?v.slice(0,20000):(typeof v==="number"&&isFinite(v)?v:(typeof v==="boolean"?v:null))))}}
  return p}

/* ---------- storage: IndexedDB with in-memory fallback ---------- */
const P=new Map();           // every page, in memory
const dirty=new Set();
let KIDS=null;
const Store={db:null,ok:false,
  async open(){try{this.db=await new Promise((res,rej)=>{const r=indexedDB.open("alt-notion",1);
      r.onupgradeneeded=()=>{const d=r.result;d.createObjectStore("pages",{keyPath:"id"});d.createObjectStore("assets",{keyPath:"id"});d.createObjectStore("dead",{keyPath:"id"});const hs=d.createObjectStore("hist",{keyPath:"k"});hs.createIndex("page","page")};
      r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error);r.onblocked=()=>rej(new Error("blocked"));setTimeout(()=>rej(new Error("timeout")),5000)});this.ok=true}catch{this.ok=false}
    return this.ok},
  req(store,mode,fn){return new Promise((res,rej)=>{if(!this.ok)return rej(new Error("no storage"));let out;try{const t=this.db.transaction(store,mode);const r=fn(Array.isArray(store)?store.map(s=>t.objectStore(s)):t.objectStore(store));
      if(r&&"onsuccess" in r)r.onsuccess=()=>{out=r.result};t.oncomplete=()=>res(out);t.onerror=t.onabort=()=>rej(t.error||new Error("tx"))}catch(e){rej(e)}})},
  all(store){return this.req(store,"readonly",s=>s.getAll())},
  get(store,k){return this.req(store,"readonly",s=>s.get(k))},
  put(store,v){return this.req(store,"readwrite",s=>s.put(v))},
  del(store,k){return this.req(store,"readwrite",s=>s.delete(k))}};
const BC=(()=>{try{return new BroadcastChannel("alt-notion-sync")}catch{return null}})();
const memAssets=new Map(),urlCache=new Map();
const Assets={
  async put(blob,name){const id=uid();const rec={id,blob,name:str(name,300),type:blob.type||"application/octet-stream",size:blob.size};memAssets.set(id,rec);if(Store.ok){try{await Store.put("assets",rec);memAssets.delete(id)}catch(e){storageFail(e)}}return id},
  async get(id){if(!okId(id))return null;if(memAssets.has(id))return memAssets.get(id);if(!Store.ok)return null;try{const r=await Store.get("assets",id);return r&&r.blob instanceof Blob?r:null}catch{return null}},
  async url(id){if(urlCache.has(id))return urlCache.get(id);const r=await this.get(id);if(!r)return null;const ok=/^image\/(png|jpe?g|gif|webp|bmp|avif)$/i.test(r.type);const b=ok?r.blob:new Blob([r.blob],{type:"application/octet-stream"});const u=URL.createObjectURL(b);urlCache.set(id,u);return u},
  async all(){const out=[...memAssets.values()];if(Store.ok){try{out.push(...(await Store.all("assets")).filter(r=>r&&okId(r.id)&&r.blob instanceof Blob))}catch{}}return out}};
let failed=false;
function storageFail(e){const full=e&&/quota/i.test(String(e.name||e.message||e));if(failed&&!full)return;if(failed===2)return;failed=full?2:true;const b=$("#banner");b.hidden=false;b.replaceChildren(ic("info"),h("span",L(full?"Your disk or browser storage is full, so recent changes were not saved. Free some space or download a backup now.":"This browser is not saving your workspace. Changes stay only while this window is open. Download a backup to keep them.")),h("button.btn",{onclick:()=>backupAll()},L("Download backup")))}
let saveT=0;
function scheduleSave(){clearTimeout(saveT);saveT=setTimeout(flush,350)}
/* two-window safety: BASE is the stored copy this window last read or wrote. When another window wrote the
   same page in between, the two versions are merged block by block (three-way against BASE); when both
   changed the same block, both texts are kept, and the pre-merge copy goes to version history. */
const BASE=new Map();const INFL=new Set();const FORCE=new Set();
const TABID=uid().slice(0,10);
const J=x=>JSON.stringify(x);
const MTEXT=new Set(["html","text","rows","cap","caption","title"]);
function reidBlock(b){b.id=uid();if(Array.isArray(b.children))b.children.forEach(reidBlock);return b}
function mergeBlockList(base,theirs,mine){base=Array.isArray(base)?base:[];theirs=Array.isArray(theirs)?theirs:[];mine=Array.isArray(mine)?mine:[];
  const bI=new Map(base.map(b=>[b&&b.id,b])),tI=new Map(theirs.map(b=>[b&&b.id,b])),mI=new Map(mine.map(b=>[b&&b.id,b]));
  const pick=id=>{const b=bI.get(id),t=tI.get(id),m=mI.get(id);
    if(t&&m)return mergeOneBlock(b,t,m);
    if(t)return !b||J(t)!==J(b)?[t]:[];
    if(m)return !b||J(m)!==J(b)?[m]:[];return []};
  const out=[],used=new Set();
  for(const t of theirs){if(!t||used.has(t.id))continue;used.add(t.id);out.push(...pick(t.id))}
  for(let i=0;i<mine.length;i++){const m=mine[i];if(!m||used.has(m.id))continue;used.add(m.id);const r=pick(m.id);if(!r.length)continue;
    let at=-1;for(let j=i-1;j>=0&&at<0;j--){const pid=mine[j]&&mine[j].id;for(let k=out.length-1;k>=0;k--)if(out[k].id===pid){at=k;break}}
    out.splice(at+1,0,...r)}
  return out}
function mergeOneBlock(b,t,m){const jt=J(t),jm=J(m);if(jt===jm)return [m];if(b){const jb=J(b);if(jt===jb)return [m];if(jm===jb)return [t]}
  const r={};let clash=false;
  for(const k of new Set([...Object.keys(t),...Object.keys(m)])){if(k==="children")continue;const vb=b?J(b[k]):undefined,vt=J(t[k]),vm=J(m[k]);
    if(vt===vm||vt===vb){if(m[k]!==undefined)r[k]=m[k]}else if(vm===vb){if(t[k]!==undefined)r[k]=t[k]}else{if(m[k]!==undefined)r[k]=m[k];if(MTEXT.has(k)&&t[k]!==undefined)clash=true}}
  if(t.children||m.children)r.children=mergeBlockList(b&&b.children,t.children,m.children);
  if(!clash)return [r];
  const copy=JSON.parse(jt);delete copy.children;reidBlock(copy);return [r,copy]}
function mergeObj(b,t,m,skip){const r={};for(const k of new Set([...Object.keys(t||{}),...Object.keys(m||{})])){if(skip&&skip.has(k))continue;
    const vb=b?J(b[k]):undefined,vt=J(t[k]),vm=J(m[k]);const v=(vt===vm||vt===vb)?m[k]:(vm===vb?t[k]:m[k]);if(v!==undefined)r[k]=v}return r}
const PSKIP=new Set(["blocks","updated","props"]);
function mergePages(b,t,m){if(!t)return m;if(!m)return t;
  const r=mergeObj(b,t,m,PSKIP);
  if(t.props||m.props)r.props=mergeObj(b&&b.props,t.props||{},m.props||{});
  r.blocks=mergeBlockList(b&&b.blocks,t.blocks,m.blocks);
  r.updated=Math.max(num(t.updated),num(m.updated),Date.now())+1;
  return cleanPage(r)||m}
function setBase(p){if(p&&okId(p.id))BASE.set(p.id,{u:num(p.updated),j:J(p)})}
function baseObj(id){const b=BASE.get(id);try{return b?cleanPage(JSON.parse(b.j)):null}catch{return null}}
function dropUndoFor(id,merged){for(const s of [UNDO,REDO])for(let i=s.length-1;i>=0;i--)if(s[i].before.has(id))s.splice(i,1);if(TX&&TX.before.has(id))TX.before.set(id,J(merged))}
let flushing=null;
async function flush(){clearTimeout(saveT);if(flushing)await flushing;if(!dirty.size)return;const ids=[...dirty];dirty.clear();ids.forEach(i=>INFL.add(i));
  flushing=(async()=>{if(!Store.ok){ids.forEach(i=>{INFL.delete(i);dirty.add(i)});storageFail();return}
    const merged=[],wrote=[];
    try{await Store.req(["pages","dead"],"readwrite",([ps,dd])=>{for(const id of ids){const p=P.get(id);
        if(!p){ps.delete(id);dd.put({id,ts:Date.now()});continue}
        const g=ps.get(id);g.onsuccess=()=>{const o=g.result,q=P.get(id)||p,bs=BASE.get(id);
          if(o&&!FORCE.has(id)&&(!bs||J(o)!==bs.j)&&J(o)!==J(q)){const t=cleanPage(o);
            if(t){const m=mergePages(baseObj(id),t,cleanPage(JSON.parse(J(q)))||q);merged.push({id,mine:q,theirs:t});P.set(id,m);ps.put(m);wrote.push([id,num(m.updated),J(m)]);dd.delete(id);return}}
          /* BASE must be the exact JSON written now: the live object keeps changing while the write is in flight (typing), and a later
             BASE would make the next save see a phantom "other window" edit and duplicate the block (QA r2) */
          ps.put(q);wrote.push([id,num(q.updated),J(q)]);dd.delete(id)}}})}
    catch(e){ids.forEach(i=>{INFL.delete(i);dirty.add(i)});storageFail(e);return}
    FORCE.clear();for(const [id,u,j] of wrote)BASE.set(id,{u,j});ids.forEach(i=>INFL.delete(i));
    for(const id of ids){const p=P.get(id);if(p)Hist.maybe(p)}
    if(merged.length){KIDS=null;for(const x of merged){dropUndoFor(x.id,P.get(x.id));Hist.snapshot(x.theirs,true);Hist.snapshot(Object.assign({},x.mine,{updated:x.mine.updated}),true)}if(merged.some(x=>x.id===cur||pathOf(cur).some(y=>y.id===x.id)))refresh(true);else refresh();toast(L("This page was also changed in another window. Both sets of changes were kept."))}
    if(!dirty.size)clearJournal();
    announce(ids)})();
  await flushing;flushing=null}
function announce(ids){try{BC&&BC.postMessage({ids})}catch{}try{localStorage.setItem("altnotion.ping",JSON.stringify({t:Date.now(),ids:ids.slice(0,500)}))}catch{}}
const localEdit=id=>dirty.has(id)||INFL.has(id)||!!(TX&&TX.before.has(id));
async function mergeIds(ids){if(!Store.ok||!Array.isArray(ids))return;let changed=false,curHit=false;
  for(const id of ids.slice(0,5000)){if(!okId(id))continue;let r,dead;try{r=await Store.get("pages",id);if(!r)dead=await Store.get("dead",id)}catch{return}
    const mine=P.get(id),bs=BASE.get(id);
    if(r){const t=cleanPage(r);if(!t)continue;if(bs&&J(r)===bs.j)continue;
      if(mine&&J(mine)===J(r)){setBase(r);continue}
      if(mine&&localEdit(id)){const m=mergePages(baseObj(id),t,cleanPage(JSON.parse(J(mine)))||mine);setBase(r);P.set(id,m);dirty.add(id);dropUndoFor(id,m);scheduleSave()}
      else{setBase(r);P.set(id,t);dirty.delete(id);dropUndoFor(id,t)}
      changed=true;if(id===cur)curHit=true}
    else if(dead&&mine&&!localEdit(id)&&num(mine.updated)<=num(dead.ts)){P.delete(id);BASE.delete(id);dirty.delete(id);changed=true;if(id===cur)curHit=true}}
  if(changed){KIDS=null;if(cur!=="home"&&!P.has(cur))cur="home";refresh(true)}}
if(BC)BC.onmessage=e=>{const d=e.data;if(d&&Array.isArray(d.ids))mergeIds(d.ids);else if(d&&d.reload)location.reload()};
addEventListener("storage",e=>{if(e.key==="altnotion.ping"&&e.newValue&&!BC){try{const d=JSON.parse(e.newValue);if(d&&Array.isArray(d.ids))mergeIds(d.ids)}catch{}}});
/* closing or reloading right after typing: IndexedDB may not finish, so the unsaved pages also go to
   localStorage synchronously and are put back on the next start. */
const JKEY="altnotion.j."+TABID;
function writeJournal(){const ids=[...new Set([...dirty,...INFL])].filter(id=>P.has(id));if(!ids.length)return;
  try{localStorage.setItem(JKEY,J({t:Date.now(),pages:ids.slice(0,200).map(id=>({b:BASE.has(id)?BASE.get(id).u:null,p:P.get(id)}))}))}catch{}}
function clearJournal(){try{localStorage.removeItem(JKEY)}catch{}}
function replayJournals(){let keys=[];try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith("altnotion.j."))keys.push(k)}}catch{return}
  for(const k of keys){let d;try{d=JSON.parse(localStorage.getItem(k))}catch{d=null}
    if(d&&Array.isArray(d.pages))for(const e of d.pages){const jp=e&&cleanPage(e.p);if(!jp)continue;const st=P.get(jp.id);
      if(st&&num(st.updated)>=num(jp.updated))continue;
      const m=!st||num(st.updated)===e.b?jp:mergePages(null,st,jp);P.set(m.id,m);dirty.add(m.id)}
    try{localStorage.removeItem(k)}catch{}}
  if(dirty.size){KIDS=null;scheduleSave()}}
addEventListener("pagehide",()=>{commit();writeJournal();flush()});
document.addEventListener("visibilitychange",()=>{if(document.hidden){commit();writeJournal();flush()}});
/* local version history */
const Hist={last:new Map(),
  async maybe(p){if(!Store.ok||p.kind==="db")return;const now=Date.now(),l=this.last.get(p.id)||0;if(now-l<10*60*1000)return;this.last.set(p.id,now);
    try{await Store.put("hist",{k:p.id+":"+now+(keep?":"+uid().slice(0,6):""),page:p.id,ts:now,title:p.title,json:JSON.stringify(p)});const all=await this.list(p.id);for(const o of all.slice(40))await Store.del("hist",o.k)}catch{}},
  async list(id){if(!Store.ok)return [];try{const rows=await Store.req("hist","readonly",s=>s.index("page").getAll(id));return (rows||[]).filter(r=>r&&typeof r.json==="string").sort((a,b)=>b.ts-a.ts)}catch{return []}},
  async snapshot(p,keep){if(!Store.ok||!p)return;const now=Date.now();if(!keep)this.last.set(p.id,now);try{await Store.put("hist",{k:p.id+":"+now+(keep?":"+uid().slice(0,6):""),page:p.id,ts:now,title:p.title,json:JSON.stringify(p)})}catch{}}};

/* ---------- undo: page-level snapshots ---------- */
let TX=null;const UNDO=[],REDO=[];
function begin(label){if(TX)commit();TX={label,before:new Map()}}
function M(id){const p=P.get(id);if(!TX){begin("Edit");queueMicrotask(()=>{if(TX&&TX.label==="Edit")commit()})}
  if(!TX.before.has(id))TX.before.set(id,p?JSON.stringify(p):null);if(p){p.updated=Math.max(Date.now(),num(p.updated,0)+1);dirty.add(id)}KIDS=null;return p}
function addPage(p){M(p.id);P.set(p.id,p);dirty.add(p.id);KIDS=null;return p}
function removePage(id){M(id);P.delete(id);dirty.add(id);KIDS=null}
function commit(){if(!TX)return null;const t=TX;TX=null;clearTimeout(typeT);if(!t.before.size)return null;const after=new Map();let diff=false;
  for(const [id,b] of t.before){const a=P.has(id)?JSON.stringify(P.get(id)):null;after.set(id,a);if(a!==b)diff=true}
  if(!diff)return null;const step={label:t.label,before:t.before,after};let sz=0;for(const m of [t.before,after])for(const v of m.values())sz+=v?v.length:0;step.sz=sz;UNDO.push(step);
  /* deep history like Notion: up to 1,000 steps, bounded by memory (64 MB of snapshots) instead of a flat 120 */
  if(UNDO.length>1000)UNDO.splice(0,UNDO.length-1000);{let tot=0;for(const x of UNDO)tot+=x.sz||0;while(UNDO.length>1&&tot>64e6)tot-=UNDO.shift().sz||0}REDO.length=0;scheduleSave();return step}
function tx(label,fn){begin(label);let r;try{r=fn()}finally{commit()}return r}
/* fold the last n undo steps into one (a control that needs two edits is still one ⌘Z) */
function mergeLast(n){if(UNDO.length<n)return;const s=UNDO.splice(-n);const before=new Map(),after=new Map();for(const x of s){for(const [k,v] of x.before)if(!before.has(k))before.set(k,v);for(const [k,v] of x.after)after.set(k,v)}UNDO.push({label:s[0].label,before,after})}
function applyState(map){const now=Date.now();for(const [id,json] of map){if(json==null){if(P.has(id)){P.delete(id)}}else{const p=JSON.parse(json);p.updated=now;P.set(id,p)}dirty.add(id)}KIDS=null;scheduleSave()}
function undoStep(step){const i=UNDO.indexOf(step);if(i<0)return false;commit();UNDO.splice(i,1);applyState(step.before);REDO.push(step);afterUndo();return true}
/* an undo/redo that changes the body of a page you are not looking at first opens that page, so the change is never invisible (QA r2) */
function stepPage(step){let hit=null;for(const [id,b] of step.before){const a=step.after&&step.after.get(id);if(!a||!b)continue;if(id===cur)return null;
    if(!hit&&a.length<4e6&&b.length<4e6){try{const pa=JSON.parse(a),pb=JSON.parse(b);if(pa.kind==="page"&&J(pa.blocks)!==J(pb.blocks))hit=id}catch{}}}return hit}
function showStep(s){const g=stepPage(s);if(g&&P.has(g)&&!inTrash(P.get(g))&&typeof go==="function")go(g)}
function undo(){commit();const s=UNDO.pop();if(!s){toast(L("Nothing to undo"));return}showStep(s);applyState(s.before);REDO.push(s);afterUndo();toast(L("Undone")+": "+L(s.label))}
function redo(){commit();const s=REDO.pop();if(!s){toast(L("Nothing to redo"));return}showStep(s);applyState(s.after);UNDO.push(s);afterUndo();toast(L("Redone")+": "+L(s.label))}
function afterUndo(){if(cur!=="home"&&!P.has(cur))cur="home";selBlocks.clear();refresh(true)}
let typeT=0;

/* ---------- model helpers ---------- */
let cur="home";
function kidsIndex(){if(KIDS)return KIDS;KIDS=new Map();for(const p of P.values()){const k=p.parent||"";let a=KIDS.get(k);if(!a)KIDS.set(k,a=[]);a.push(p)}for(const a of KIDS.values())a.sort((x,y)=>x.order-y.order||x.created-y.created);return KIDS}
const kidsOf=(id,all)=>(kidsIndex().get(id||"")||[]).filter(p=>all||!p.trashed);
function isRow(p){const d=p&&p.parent&&P.get(p.parent);return !!(d&&d.kind==="db")}
function inTrash(p){let n=0;while(p&&n++<60){if(p.trashed)return true;p=p.parent?P.get(p.parent):null}return false}
function pathOf(id){const out=[];let p=P.get(id),n=0;while(p&&n++<60){out.unshift(p);p=p.parent?P.get(p.parent):null}return out}
function descendants(id,out=[]){for(const k of kidsOf(id,true)){out.push(k);if(out.length<50000)descendants(k.id,out)}return out}
function nextOrder(parent){const k=kidsOf(parent,true);return k.length?k[k.length-1].order+1:1}
function mkPage(o={}){const now=Date.now();return Object.assign({id:uid(),parent:null,kind:"page",title:"",icon:"",created:now,updated:now,order:0,fav:false,trashed:0,font:"",small:false,wide:false,locked:false,cover:null,blocks:[]},o)}
const mkBlock=(type="text",o={})=>Object.assign({id:uid(),type},TEXTY.has(type)?{html:""}:{},type==="todo"?{checked:false}:{},type==="toggle"?{open:true}:{},type==="callout"?{icon:"💡"}:{},type==="code"?{text:"",lang:""}:{},type==="table"?{header:true,rows:[["",""],["",""],["",""]]}:{},o);
function mkDb(o={}){const s=[{id:"title",name:L("Name"),type:"title"}];return mkPage(Object.assign({kind:"db",schema:s,views:[{id:uid(),name:L("Table"),type:"table",filters:[],sorts:[],group:null,hidden:[],date:null,widths:{}}]},o))}
function walk(blocks,fn,parent=null){for(let i=0;i<blocks.length;i++){const b=blocks[i];if(fn(b,blocks,i,parent)===false)return false;if(b.children&&walk(b.children,fn,b)===false)return false}return true}
function findBlock(page,id){let r=null;if(!page)return null;walk(page.blocks,(b,arr,i,parent)=>{if(b.id===id){r={b,arr,i,parent};return false}});return r}
function cloneBlocks(arr){return cleanBlocks(JSON.parse(JSON.stringify(arr))).map(function re(b){b.id=uid();if(b.children)b.children.forEach(re);return b})}
function pageText(p,max=4000){let o="";walk(p.blocks,b=>{if(o.length>max)return false;if(b.html)o+=inlineText(b.html)+"\n";else if(b.type==="code")o+=b.text+"\n";else if(b.type==="table")o+=b.rows.map(r=>r.map(inlineText).join(" | ")).join("\n")+"\n"});return o}
/* Notion labels an untitled page "New page" (sidebar, tabs, breadcrumb); untitled databases "New database"; untitled rows stay "Untitled" */
const titleOf=p=>p?(p.title||(p.kind==="db"?L("New database"):p.parent&&P.get(p.parent)&&P.get(p.parent).kind==="db"?L("Untitled"):L("New page"))):L("Untitled");
function createPage(o={},label="New page"){let p;tx(label,()=>{p=mkPage(o);p.order=nextOrder(p.parent);addPage(p);
    const par=p.parent&&P.get(p.parent);if(par&&par.kind==="page"&&o.block!==false){M(par.id).blocks.push(mkBlock("page",{page:p.id}))}delete p.block});return p}
function trashPage(id){const p=P.get(id);if(!p)return;tx("Move to Trash",()=>{M(id).trashed=Date.now();P.get(id).fav=false;const par=p.parent&&P.get(p.parent);
    if(par&&par.kind==="page"){const pp=M(par.id);(function rm(arr){for(let i=arr.length-1;i>=0;i--){const b=arr[i];if((b.type==="page"||b.type==="db")&&b.page===id)arr.splice(i,1);else if(b.children)rm(b.children)}})(pp.blocks)}});
  if(cur===id||pathOf(cur).some(x=>x.id===id))cur=p.parent&&P.has(p.parent)&&!inTrash(P.get(p.parent))?p.parent:"home";
  refresh(true);toast(L("Moved to Trash"),L("Undo"),undo)}
function restorePage(id){const p=P.get(id);if(!p)return;tx("Restore page",()=>{const q=M(id);q.trashed=0;const par=q.parent&&P.get(q.parent);
    if(!par||inTrash(par)){q.parent=null;q.order=nextOrder(null);delete q.props}
    else if(par.kind==="page"){M(par.id).blocks.push(mkBlock(q.kind==="db"?"db":"page",{page:id}))}});refresh(true)}
function purgePage(id){const all=[P.get(id),...descendants(id)].filter(Boolean);for(const p of all){P.delete(p.id);dirty.add(p.id)}KIDS=null;
  for(const s of [UNDO,REDO])for(let i=s.length-1;i>=0;i--)if(all.some(p=>s[i].before.has(p.id)))s.splice(i,1);scheduleSave()}
function duplicatePage(id){const src=P.get(id);if(!src)return null;let top;tx("Duplicate",()=>{const map=new Map();
    (function dup(p,parent,first){const c=cleanPage(JSON.parse(JSON.stringify(p)));c.id=uid();map.set(p.id,c.id);c.parent=parent;c.created=c.updated=Date.now();c.fav=false;
      if(first){c.title=titleOf(p)+" "+L("(copy)");c.order=p.order+.5;top=c}c.blocks=cloneBlocks(c.blocks);addPage(c);for(const k of kidsOf(p.id))dup(k,c.id,false)})(src,src.parent,true);
    for(const nid of map.values()){const c=P.get(nid);walk(c.blocks,b=>{if(b.page&&map.has(b.page))b.page=map.get(b.page)})}
    const par=src.parent&&P.get(src.parent);if(par&&par.kind==="page"){const f=(function find(arr){for(let i=0;i<arr.length;i++){if(arr[i].page===id&&arr[i].type!=="link")return {arr,i};if(arr[i].children){const r=find(arr[i].children);if(r)return r}}})(M(par.id).blocks);
      const nb=mkBlock(top.kind==="db"?"db":"page",{page:top.id});if(f)f.arr.splice(f.i+1,0,nb);else P.get(par.id).blocks.push(nb)}});
  return top}
function movePage(id,newParent){const p=P.get(id);if(!p||id===newParent)return false;if(newParent&&(pathOf(newParent).some(x=>x.id===id)||!P.has(newParent)))return false;
  const np=newParent?P.get(newParent):null;if(np&&np.kind==="db"&&p.kind==="db")return false;
  tx("Move page",()=>{const old=p.parent&&P.get(p.parent);if(old&&old.kind==="page"){(function rm(arr){for(let i=arr.length-1;i>=0;i--){const b=arr[i];if((b.type==="page"||b.type==="db")&&b.page===id)arr.splice(i,1);else if(b.children)rm(b.children)}})(M(old.id).blocks)}
    const q=M(id);q.parent=newParent||null;q.order=nextOrder(newParent||null);if(!np||np.kind!=="db")delete q.props;else q.props=q.props||{};
    if(np&&np.kind==="page")M(np.id).blocks.push(mkBlock(q.kind==="db"?"db":"page",{page:id}))});
  return true}
