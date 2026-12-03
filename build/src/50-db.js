/* ---------- databases ---------- */
const PT={title:["Title","text"],text:["Text","text"],number:["Number","hash"],select:["Select","sel"],multi_select:["Multi-select","multi"],status:["Status","spark"],date:["Date","calendar"],checkbox:["Checkbox","chk"],url:["URL","link"],email:["Email","at"],phone:["Phone","phone"],person:["Person","person"],relation:["Relation","arrow"],created_time:["Created time","clock"],last_edited_time:["Last edited time","clock"]};
const VT={table:["Table","table"],board:["Board","board"],list:["List","list"],calendar:["Calendar","calendar"],gallery:["Gallery","gallery"],timeline:["Timeline","clock"]};
const hasOpts=t=>t==="select"||t==="multi_select"||t==="status";
const isDateT=t=>t==="date"||t==="created_time"||t==="last_edited_time";
const FOPS={text:[["contains","Contains"],["not_contains","Does not contain"],["is","Is"],["is_not","Is not"],["empty","Is empty"],["not_empty","Is not empty"]],
  number:[["eq","="],["ne","≠"],["gt",">"],["lt","<"],["ge","≥"],["le","≤"],["empty","Is empty"],["not_empty","Is not empty"]],
  select:[["is","Is"],["is_not","Is not"],["empty","Is empty"],["not_empty","Is not empty"]],
  multi_select:[["contains","Contains"],["not_contains","Does not contain"],["empty","Is empty"],["not_empty","Is not empty"]],
  date:[["is","Is"],["before","Is before"],["after","Is after"],["on_or_before","Is on or before"],["on_or_after","Is on or after"],["empty","Is empty"],["not_empty","Is not empty"]],
  checkbox:[["is","Is"]]};
const fkind=t=>t==="number"?"number":t==="select"||t==="status"?"select":t==="multi_select"?"multi_select":isDateT(t)?"date":t==="checkbox"?"checkbox":"text";
const RELD=[["today","Today"],["tomorrow","Tomorrow"],["yesterday","Yesterday"],["week_ago","One week ago"],["week_ahead","One week from now"],["month_ago","One month ago"],["month_ahead","One month from now"]];
function relDate(v){const t=today();switch(v){case "today":return t;case "tomorrow":return addDays(t,1);case "yesterday":return addDays(t,-1);case "week_ago":return addDays(t,-7);case "week_ahead":return addDays(t,7);case "month_ago":return addDays(t,-30);case "month_ahead":return addDays(t,30)}return okDate(v)?v.slice(0,10):null}
function rawVal(row,def){if(def.type==="title")return row.title||"";if(def.type==="created_time")return {s:ymd(new Date(row.created))};if(def.type==="last_edited_time")return {s:ymd(new Date(row.updated))};return row.props?row.props[def.id]:undefined}
function passFilter(db,row,f){const def=db.schema.find(d=>d.id===f.prop);if(!def)return true;const k=fkind(def.type);const v=rawVal(row,def);
  const isEmpty=v==null||v===""||(Array.isArray(v)&&!v.length);if(f.op==="empty")return k==="checkbox"?v!==true:isEmpty;if(f.op==="not_empty")return k==="checkbox"?v===true:!isEmpty;
  if(k==="text"){const a=String(v||"").toLowerCase(),b=String(f.val||"").toLowerCase();if(!b)return true;return f.op==="contains"?a.includes(b):f.op==="not_contains"?!a.includes(b):f.op==="is"?a===b:f.op==="is_not"?a!==b:true}
  if(k==="number"){const b=typeof f.val==="number"?f.val:parseFloat(f.val);if(!isFinite(b))return true;if(typeof v!=="number")return f.op==="ne";return f.op==="eq"?v===b:f.op==="ne"?v!==b:f.op==="gt"?v>b:f.op==="lt"?v<b:f.op==="ge"?v>=b:f.op==="le"?v<=b:true}
  if(k==="select"){if(!f.val)return true;return f.op==="is"?v===f.val:f.op==="is_not"?v!==f.val:true}
  if(k==="multi_select"){if(!f.val)return true;const has=Array.isArray(v)&&v.includes(f.val);return f.op==="contains"?has:f.op==="not_contains"?!has:true}
  if(k==="checkbox")return (v===true)===(f.val===true||f.val==="true");
  if(k==="date"){const b=relDate(f.val);if(!b)return true;if(!v||!v.s)return false;const a=v.s.slice(0,10),ae=(v.e||v.s).slice(0,10);return f.op==="is"?(a<=b&&b<=ae):f.op==="before"?a<b:f.op==="after"?ae>b:f.op==="on_or_before"?a<=b:f.op==="on_or_after"?ae>=b:true}
  return true}
function sortKey(db,row,def){const v=rawVal(row,def);if(def.type==="number")return typeof v==="number"?v:null;if(def.type==="checkbox")return v===true?1:0;if(isDateT(def.type))return v&&v.s?v.s:null;
  if(def.type==="select"||def.type==="status"){const i=def.options.findIndex(o=>o.id===v);return i<0?null:i}const t=propText(db,row,def);return t?t.toLowerCase():null}
function getRows(db,view,q){let rows=kidsOf(db.id);if(view){for(const f of view.filters)rows=rows.filter(r=>passFilter(db,r,f));
    if(view.sorts.length){const ss=view.sorts.map(s=>[db.schema.find(d=>d.id===s.prop),s.dir==="desc"?-1:1]).filter(x=>x[0]);rows=rows.slice().sort((a,b)=>{for(const [def,dir] of ss){const x=sortKey(db,a,def),y=sortKey(db,b,def);if(x===y)continue;if(x==null)return 1;if(y==null)return -1;return (x<y?-1:1)*dir}return a.order-b.order})}}
  if(q){q=q.toLowerCase();rows=rows.filter(r=>db.schema.some(d=>propText(db,r,d).toLowerCase().includes(q)))}return rows}
function makeDb(parent,vtype,title){const d=mkDb({parent:parent||null,title:title||""});d.order=nextOrder(parent||null);const v=d.views[0];v.type=VTYPES.includes(vtype)?vtype:"table";v.name=L(VT[v.type][0]);
  if(v.type==="board"){const o=[{id:uid(),name:L("Not started"),color:"gray"},{id:uid(),name:L("In progress"),color:"blue"},{id:uid(),name:L("Done"),color:"green"}];d.schema.push({id:uid(),name:L("Status"),type:"status",options:o});v.group=d.schema[1].id}
  else if(v.type==="calendar"||v.type==="timeline"){d.schema.push({id:uid(),name:L("Date"),type:"date"});v.date=d.schema[1].id}
  else d.schema.push({id:uid(),name:L("Tags"),type:"multi_select",options:[]});
  addPage(d);return d}
function newDatabase(parent){let d;tx("New database",()=>{d=makeDb(parent,"table");const par=parent&&P.get(parent);if(par&&par.kind==="page")M(par.id).blocks.push(mkBlock("db",{page:d.id}))});return d}
const curView=db=>db.views.find(v=>v.id===S.view[db.id])||db.views[0];
const dbTx=(label,db,fn)=>{tx(label,()=>fn(M(db.id)));renderView()};
const viewTx=(label,db,view,fn)=>dbTx(label,db,d=>{const v=d.views.find(x=>x.id===view.id);v&&fn(v,d)});
function addRow(db,view,preset){let r;tx("New row",()=>{r=mkPage({parent:db.id,props:{}});r.order=nextOrder(db.id);const d=M(db.id);
    if(view)for(const f of view.filters){const def=d.schema.find(x=>x.id===f.prop);if(!def)continue;const k=fkind(def.type);if(k==="select"&&f.op==="is"&&f.val)r.props[def.id]=f.val;else if(k==="multi_select"&&f.op==="contains"&&f.val)r.props[def.id]=[f.val];else if(k==="checkbox"&&def.type==="checkbox")r.props[def.id]=f.val===true||f.val==="true";else if(k==="text"&&f.op==="is"&&def.type!=="title")r.props[def.id]=String(f.val||"")}
    Object.assign(r.props,preset||{});addPage(r)});return r}
function setProp(db,row,def,val){tx("Edit property",()=>{const r=M(row.id);if(def.type==="title")r.title=str(val,2000);else{r.props=r.props||{};r.props[def.id]=val}})}
function uniqueName(db,base){let n=base,i=1;while(db.schema.some(d=>d.name.toLowerCase()===n.toLowerCase()))n=base+" "+(++i);return n}
function addProp(db,type,name){const def={id:uid(),name:uniqueName(db,name||L(PT[type][0])),type};if(hasOpts(type))def.options=type==="status"?[{id:uid(),name:L("Not started"),color:"gray"},{id:uid(),name:L("In progress"),color:"blue"},{id:uid(),name:L("Done"),color:"green"}]:[];
  dbTx("Add property",db,d=>{d.schema.push(def)});return def}
function changeType(db,defId,type){tx("Change property type",()=>{const d=M(db.id);const def=d.schema.find(x=>x.id===defId);if(!def||def.type==="title"||type==="title"||def.type===type)return;const rows=kidsOf(db.id,true);const texts=rows.map(r=>propText(d,r,def,true));
    def.type=type;if(hasOpts(type)){def.options=def.options||[]}else delete def.options;
    rows.forEach((r,i)=>{const rr=M(r.id);rr.props=rr.props||{};const v=propParse(def,texts[i]);if(v===undefined)delete rr.props[def.id];else rr.props[def.id]=v});
    for(const v of d.views){v.filters=v.filters.filter(f=>f.prop!==defId);if(v.group===defId&&!hasOpts(type))v.group=null;if(v.date===defId&&type!=="date")v.date=null}});renderView()}
function tagEl(def,id){const o=def.options.find(x=>x.id===id);if(!o)return null;return h("span.tag.tg-"+o.color+(def.type==="status"?".st":""),{"data-no-i18n":""},o.name)}
function cellView(db,row,def){const c=h("div.cell");const v=rawVal(row,def);
  switch(def.type){
    case "title":c.append(h("span.tpi",{style:{marginRight:"2px",display:"inline-grid"}},pageIcon(row)),U(row.title||"",row.title?"":"empty"));break;
    case "checkbox":c.append(h("span.ckb"+(v===true?".on":""),{role:"checkbox","aria-checked":v===true?"true":"false"},ic("check")));break;
    case "select":case "status":{const t=tagEl(def,v);t&&c.append(t);break}
    case "multi_select":c.classList.add("wrapc");for(const id of Array.isArray(v)?v:[]){const t=tagEl(def,id);t&&c.append(t)}break;
    case "url":{const u=safeUrl(v);if(v)c.append(u?h("a",{href:u,target:"_blank",rel:"noopener noreferrer","data-no-i18n":"",style:{color:"inherit",textDecoration:"underline",textDecorationColor:"var(--faint)"},onclick:e=>e.stopPropagation()},v):U(v));break}
    default:c.append(U(propText(db,row,def)))}
  return c}
function editCell(db,row,def,host,ro){if(ro||def.type==="created_time"||def.type==="last_edited_time")return;const done=()=>renderView();
  if(def.type==="checkbox"){setProp(db,row,def,rawVal(row,def)!==true);done();return}
  if(hasOpts(def.type)){optionPicker(db,row,def,host);return}
  if(def.type==="date"){datePicker(db,row,def,host);return}
  const cur0=def.type==="title"?row.title:propText(db,row,def,true);const inp=h("input.ce",{type:"text",value:cur0,inputmode:def.type==="number"?"decimal":null,"aria-label":def.name});let fin=false;
  const save=(next)=>{if(fin)return;fin=true;const v=inp.value;if(v!==cur0){const pv=def.type==="title"?v:propParse(def,v);setProp(db,row,def,pv)}done();if(next)next()};
  inp.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();save()}else if(e.key==="Escape"){e.preventDefault();e.stopPropagation();fin=true;done()}
    else if(e.key==="Tab"){const td=host.closest("td");if(td){e.preventDefault();const tr=td.parentNode;const n=e.shiftKey?td.previousElementSibling:td.nextElementSibling;const key=n&&n.dataset.key;save(()=>{if(key){const c=document.querySelector('td[data-key="'+key+'"] .cell');c&&c.click()}})}}if(mod(e)&&/^j$/i.test(e.key)){save();return}e.stopPropagation()});
  inp.addEventListener("blur",()=>save());host.append(inp);inp.focus();inp.select()}
function optionPicker(db,row,def,host){const multi=def.type==="multi_select";const inp=h("input.pin",{type:"text",placeholder:L("Search for an option…")});const list=h("div");const el=h("div",{style:{width:"260px"}},inp,list);
  const draw=()=>{const d=P.get(db.id).schema.find(x=>x.id===def.id);const r=P.get(row.id);const v=r.props?r.props[def.id]:null;const q=inp.value.trim().toLowerCase();list.replaceChildren();if(!q)list.append(h("div.mh",L("Select an option or create one")));
    const has=id=>multi?(Array.isArray(v)&&v.includes(id)):v===id;
    for(const o of d.options){if(q&&!o.name.toLowerCase().includes(q))continue;const b=h("div.mi",{role:"option",onclick:()=>pick(o.id)},h("span.tag.tg-"+o.color+(def.type==="status"?".st":""),{"data-no-i18n":""},o.name),has(o.id)?h("span.mk2",ic("check")):null,
        h("button.ib",{style:{marginLeft:has(o.id)?"0":"auto",width:"22px",height:"22px"},title:L("Edit option"),"aria-label":L("Edit option"),onclick:e=>{e.stopPropagation();optionMenu(e.currentTarget,db,def,o,draw)}},ic("dots")));list.append(b)}
    if(q&&!d.options.some(o=>o.name.toLowerCase()===q))list.append(h("button.mi",{onclick:()=>create()},L("Create")+" ",h("span.tag",{"data-no-i18n":""},inp.value.trim())));
    if(!multi&&v)list.append(h("button.mi",{onclick:()=>{setProp(db,row,def,null);closePops(0)}},ic("x"),L("Clear")))};
  const pick=id=>{const r=P.get(row.id);const v=r.props?r.props[def.id]:null;if(multi){const a=Array.isArray(v)?v.slice():[];const i=a.indexOf(id);if(i>=0)a.splice(i,1);else a.push(id);setProp(db,row,def,a);inp.value="";draw();inp.focus()}else{setProp(db,row,def,v===id?null:id);closePops(0)}};
  const create=()=>{const name=inp.value.trim();if(!name)return;let id;tx("Edit property",()=>{const d=M(db.id).schema.find(x=>x.id===def.id);id=optByName(d,name,true)});pick(id)};
  inp.addEventListener("input",draw);inp.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();const q=inp.value.trim().toLowerCase();const d=P.get(db.id).schema.find(x=>x.id===def.id);const m=d.options.filter(o=>o.name.toLowerCase().includes(q));if(q&&m.length)pick((m.find(o=>o.name.toLowerCase()===q)||m[0]).id);else if(q)create()}else if(e.key==="Escape"){e.preventDefault();closePops(0)}e.stopPropagation()});
  popover(host,el,{onclose:()=>renderView()});draw();inp.focus()}
function optionMenu(at,db,def,o,redraw){const name=h("input.pin",{type:"text",value:o.name,maxlength:200,"aria-label":L("Option name")});
  const save=()=>{const v=name.value.trim();if(v&&v!==o.name){tx("Edit option",()=>{const d=M(db.id).schema.find(x=>x.id===def.id);const oo=d.options.find(x=>x.id===o.id);if(oo)oo.name=v})}};
  name.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();save();closePops(1);redraw()}else if(e.key==="Escape"){e.preventDefault();save();closePops(1);redraw()}e.stopPropagation()});name.addEventListener("blur",save);
  menu(at,[{custom:name},{label:"Delete",icon:"trash",danger:true,keep:true,on:()=>{tx("Delete option",()=>{const d=M(db.id).schema.find(x=>x.id===def.id);d.options=d.options.filter(x=>x.id!==o.id);for(const r of kidsOf(db.id,true)){const v=r.props&&r.props[def.id];if(v===o.id)M(r.id).props[def.id]=null;else if(Array.isArray(v)&&v.includes(o.id))M(r.id).props[def.id]=v.filter(x=>x!==o.id)}});closePops(1);redraw()}},
    {sep:1},{head:L("Colors")},...COLORS.map(c=>({label:cap(c),swatch:h("span.swatch.tg-"+c),checked:o.color===c,keep:true,on:()=>{tx("Edit option",()=>{const d=M(db.id).schema.find(x=>x.id===def.id);const oo=d.options.find(x=>x.id===o.id);if(oo)oo.color=c});closePops(1);redraw()}}))],{level:1,keep:true,side:"right",nofocus:true});name.focus()}
function datePicker(db,row,def,host){const v0=rawVal(row,def)||null;let v=v0?{...v0}:{s:today()};let withTime=v.s.length>10,hasEnd=!!v.e;const box=h("div",{style:{padding:"8px",width:"260px"}});
  const apply=()=>{setProp(db,row,def,cleanDateVal(v))};
  const draw=()=>{const ty=withTime?"datetime-local":"date";const fix=s=>withTime?(s.length>10?s:s+"T09:00"):s.slice(0,10);v.s=fix(v.s);if(hasEnd)v.e=fix(v.e||v.s);else delete v.e;
    const a=h("input.pin",{type:ty,value:v.s,"aria-label":L("Start date"),onchange:()=>{if(a.value){v.s=a.value.slice(0,16);if(v.e&&v.e<v.s)v.e=v.s;apply()}}});
    const b=hasEnd?h("input.pin",{type:ty,value:v.e,"aria-label":L("End date"),onchange:()=>{if(b.value){v.e=b.value.slice(0,16);if(v.e<v.s)v.s=v.e;apply();draw()}}}):null;
    box.replaceChildren(a,b,h("div.msep"),
      h("button.mi",{onclick:()=>{hasEnd=!hasEnd;draw();apply()}},L("End date"),h("span.sw"+(hasEnd?".on":""))),
      h("button.mi",{onclick:()=>{withTime=!withTime;draw();apply()}},L("Include time"),h("span.sw"+(withTime?".on":""))),
      h("div.msep"),h("button.mi",{onclick:()=>{setProp(db,row,def,null);closePops(0)}},ic("x"),L("Clear")))};
  box.tabIndex=-1;box.addEventListener("keydown",e=>{if(e.key==="Escape"||e.key==="Enter"){e.preventDefault();e.stopPropagation();closePops(0)}e.stopPropagation()});
  draw();if(!v0)apply();popover(host,box,{onclose:()=>renderView()});box.querySelector("input").focus()}
function propMenu(at,db,def,view,ro){if(ro)return;const name=h("input.pin",{type:"text",value:def.name,maxlength:200,"aria-label":L("Property name")});
  const save=()=>{const v=name.value.trim();if(v&&v!==def.name){tx("Rename property",()=>{const d=M(db.id).schema.find(x=>x.id===def.id);if(d)d.name=v});return true}return false};
  name.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key==="Escape"){e.preventDefault();save();closePops(0);renderView()}e.stopPropagation()});let closed=false;
  const ck=def.type==="title"?"title":def.id;
  menu(at,[{custom:name},
    def.type==="title"&&view?{label:"Show page icon",icon:"page",toggle:!view.noIcon,keep:true,on:()=>{viewTx("Show page icon",db,view,v=>{v.noIcon=!v.noIcon})}}:null,
    def.type==="title"?null:{label:"Type",icon:PT[def.type][1],sub:PTYPES.filter(t=>t!=="title").map(t=>({label:PT[t][0],icon:PT[t][1],checked:def.type===t,on:()=>{save();changeType(db,def.id,t)}}))},
    hasOpts(def.type)?{label:"Edit options",icon:"sel",on:()=>{save();optionsDlg(db,def)}}:null,
    sample&&def.type!=="created_time"&&def.type!=="last_edited_time"?{label:"Claude autofill",icon:"spark",on:()=>{save();aiFill(db,def,view)}}:null,
    {sep:1},
    view?{label:"Filter",icon:"filter",on:()=>{save();addFilter(db,view,def)}}:null,
    view?{label:"Sort",icon:"sort",sub:()=>[{label:"Sort ascending",icon:"sort",on:()=>{save();viewTx("Sort",db,view,v=>{v.sorts=[{prop:def.id,dir:"asc"}]})}},{label:"Sort descending",icon:"sort",on:()=>{save();viewTx("Sort",db,view,v=>{v.sorts=[{prop:def.id,dir:"desc"}]})}}]}:null,
    view?{label:"Group",icon:"group",disabled:!["select","status","checkbox","multi_select","person"].includes(def.type),why:"Group by a Select, Status, Checkbox or Person property.",on:()=>{save();viewTx("Group",db,view,v=>{v.group=def.id;if(v.type==="calendar"||v.type==="gallery")v.type="board"})}}:null,
    {label:"Calculate",icon:"num",sub:()=>["Count all","Count empty","Count not empty","Sum","Average","Min","Max"].map(k=>({label:k,on:()=>aiRun("For the database “"+titleOf(db)+"” (id "+db.id+"), compute “"+k+"” of the property “"+def.name+"” over the rows in the current view and tell me the number. Do not change anything.")}))},
    view?{label:"Freeze",icon:"cols",hint:"Keeps columns up to this one in place while you scroll sideways.",toggle:view.freeze===ck,keep:true,on:()=>{viewTx("Freeze",db,view,v=>{if(v.freeze===ck)delete v.freeze;else v.freeze=ck})}}:null,
    view?{label:"Unwrap content",icon:"text",hint:"Switch off to wrap long text in this column.",toggle:!(view.wrapCols||[]).includes(ck),keep:true,on:()=>{viewTx("Wrap column",db,view,v=>{v.wrapCols=v.wrapCols||[];const i=v.wrapCols.indexOf(ck);if(i>=0)v.wrapCols.splice(i,1);else v.wrapCols.push(ck)})}}:null,
    {sep:1},
    {label:"Insert left",icon:"plus",on:()=>{save();const nd=addProp(db,"text");if(nd)dbTx("Move property",db,d=>{const a=d.schema.findIndex(x=>x.id===nd.id),b=d.schema.findIndex(x=>x.id===def.id);const [x]=d.schema.splice(a,1);d.schema.splice(b,0,x)});renderView()}},
    {label:"Insert right",icon:"plus",on:()=>{save();const nd=addProp(db,"text");if(nd)dbTx("Move property",db,d=>{const a=d.schema.findIndex(x=>x.id===nd.id);const [x]=d.schema.splice(a,1);const b=d.schema.findIndex(x=>x.id===def.id);d.schema.splice(b+1,0,x)});renderView()}},
    view&&def.type!=="title"?{label:"Hide in view",icon:"eye",on:()=>{save();viewTx("Hide property",db,view,v=>{if(!v.hidden.includes(def.id))v.hidden.push(def.id)})}}:null,
    def.type==="title"?null:{label:"Duplicate property",icon:"copy",on:()=>{save();dbTx("Duplicate property",db,d=>{const s=d.schema.find(x=>x.id===def.id);const c=JSON.parse(JSON.stringify(s));c.id=uid();c.name=uniqueName(d,s.name);d.schema.splice(d.schema.indexOf(s)+1,0,c);for(const r of kidsOf(db.id,true)){const v=r.props&&r.props[def.id];if(v!=null){M(r.id).props[c.id]=JSON.parse(JSON.stringify(v))}}})}},
    def.type==="title"?null:{label:"Delete property",icon:"trash",danger:true,on:()=>{dbTx("Delete property",db,d=>{d.schema=d.schema.filter(x=>x.id!==def.id);for(const v of d.views){v.filters=v.filters.filter(f=>f.prop!==def.id);v.sorts=v.sorts.filter(f=>f.prop!==def.id);v.hidden=v.hidden.filter(x=>x!==def.id);if(v.group===def.id)v.group=null;if(v.date===def.id)v.date=null}for(const r of kidsOf(db.id,true)){if(r.props&&def.id in r.props)delete M(r.id).props[def.id]}});toast(L("Property deleted"),L("Undo"),undo)}}],
    {onclose:()=>{if(!closed){closed=true;if(save())renderView()}}});name.focus();name.select()}
function optionsDlg(db,def){const body=h("div");const draw=()=>{const d=P.get(db.id).schema.find(x=>x.id===def.id);body.replaceChildren();if(!d)return;
    d.options.forEach(o=>{const inp=h("input",{type:"text",value:o.name,maxlength:200,style:{flex:"1",padding:"6px 8px",border:"1px solid var(--bd)",borderRadius:"6px",background:"var(--bg)"},"aria-label":L("Option name"),onchange:()=>{const v=inp.value.trim();if(v)tx("Edit option",()=>{const oo=M(db.id).schema.find(x=>x.id===def.id).options.find(x=>x.id===o.id);if(oo)oo.name=v})}});
      body.append(h("div",{style:{display:"flex",gap:"8px",alignItems:"center",margin:"6px 0"}},h("button.swatch.tg-"+o.color,{title:L("Color"),"aria-label":L("Color"),onclick:e=>menu(e.currentTarget,COLORS.map(c=>({label:cap(c),swatch:h("span.swatch.tg-"+c),checked:o.color===c,on:()=>{tx("Edit option",()=>{const oo=M(db.id).schema.find(x=>x.id===def.id).options.find(x=>x.id===o.id);if(oo)oo.color=c});draw()}})))}),inp,
        h("button.ib",{title:L("Delete"),"aria-label":L("Delete"),onclick:()=>{tx("Delete option",()=>{const dd=M(db.id).schema.find(x=>x.id===def.id);dd.options=dd.options.filter(x=>x.id!==o.id);for(const r of kidsOf(db.id,true)){const v=r.props&&r.props[def.id];if(v===o.id)M(r.id).props[def.id]=null;else if(Array.isArray(v)&&v.includes(o.id))M(r.id).props[def.id]=v.filter(x=>x!==o.id)}});draw()}},ic("trash"))))});
    const add=h("input",{type:"text",placeholder:L("Add an option and press Enter"),maxlength:200,style:{width:"100%",padding:"6px 8px",border:"1px solid var(--bd)",borderRadius:"6px",background:"var(--bg)",marginTop:"6px"}});
    add.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();e.stopPropagation();const v=add.value.trim();if(v){tx("Edit option",()=>{optByName(M(db.id).schema.find(x=>x.id===def.id),v,true)});draw();body.querySelector("input[placeholder]").focus()}}});body.append(add)};
  draw();modal({title:"Edit options",body,foot:[{label:"Done",pri:true}],onclose:()=>renderView()})}
function addPropMenu(at,db){const nameInp=h("input.pin",{type:"text",maxlength:200,placeholder:L("Type property name…"),"aria-label":L("Property name")});nameInp.addEventListener("keydown",e=>{if(e.isComposing||e.keyCode===229)return;if(e.key!=="Escape")e.stopPropagation()});
  const nm=()=>nameInp.value.trim()||undefined;
  /* Notion: "Select type" has its own search box under the name field */
  let rec=null;const typeQ=h("input.pin",{type:"text",maxlength:60,placeholder:L("Search for a property type…"),"aria-label":L("Search for a property type…")});
  typeQ.addEventListener("keydown",e=>{if(e.isComposing||e.keyCode===229){e.stopPropagation();return}if(!["Escape","ArrowDown","ArrowUp","Enter"].includes(e.key))e.stopPropagation()});
  typeQ.addEventListener("input",()=>{if(!rec)return;const q=typeQ.value.trim().toLowerCase();rec.rebuild(q||null);if(document.activeElement!==typeQ)typeQ.focus()});
  /* after picking a type, Notion opens the new property's menu with its name field ready to rename */
  const openNew=d=>{if(!d)return;renderView();requestAnimationFrame(()=>{const dd=P.get(db.id);const v=curView(dd);const defs=visibleDefs(dd,v);const ix=defs.findIndex(x=>x.id===d.id);const box=document.querySelector('[data-db="'+db.id+'"]');const th=box&&ix>=0?box.querySelectorAll(".dtbl thead th")[ix]:null;const def=dd.schema.find(x=>x.id===d.id);if(def)propMenu(th?th.querySelector(".hb")||th:at,dd,def,v,false);const fx=()=>{let k=POPS.length-1;while(k>=0&&!POPS[k].el.querySelector("input.pin"))k--;if(k<0)return;if(POPS.length>k+1)closePops(k+1);const i=POPS[k].el.querySelector("input.pin");if(i&&document.activeElement!==i){i.focus();i.select()}};setTimeout(fx,60);setTimeout(fx,250)})};const fillWith=(name,instr)=>()=>{const d=addProp(db,"text",L(name));if(!d)return;renderView();if(!sample){toast(NOAI());return}aiFill(P.get(db.id),P.get(db.id).schema.find(x=>x.id===d.id),null,instr)};
  const viaAI=(name,ask)=>()=>{const d=addProp(db,"text",L(name));renderView();if(!sample){toast(NOAI());return}openAI(true);const t=$("#aiin textarea");if(t){t.value=Lf(ask,{name:d?d.name:name,db:titleOf(db)});t.focus()}};
  const fillConst=(name,type,fn)=>()=>{const d=addProp(db,type,L(name));if(!d)return;dbTx("Fill property",db,dd=>{kidsOf(db.id,true).forEach((r,i)=>{const rr=M(r.id);rr.props=rr.props||{};rr.props[d.id]=fn(r,i)})});renderView()};
  rec=menu(at,[{custom:nameInp},{head:L("Claude Autofill")},{label:"Summarize",icon:"spark",hint:"Basic",on:fillWith("Summary","Write a one-sentence summary of the page.")},{label:"Translate",icon:"globe",hint:"Basic",on:fillWith("Translation","Translate the page title into English (or into Chinese if it is already English).")},
    {head:L("Select type")},{custom:typeQ},...["text","number","select","multi_select","status","date","person","files","checkbox","url","phone","email","relation"].filter(t=>t==="files"||PTYPES.includes(t)).map(t=>t==="files"?{label:"Files & media",icon:"file",hint:"Kept as text (file names or links) here.",on:()=>{addProp(db,"text",L("Files & media"))}}:{label:PT[t][0],icon:PT[t][1],on:()=>{openNew(addProp(db,t,nm()))}}),
    ...PTYPES.filter(t=>!["title","created_time","last_edited_time","text","number","select","multi_select","status","date","person","checkbox","url","phone","email","relation"].includes(t)).map(t=>({label:PT[t][0],icon:PT[t][1],on:()=>{openNew(addProp(db,t,nm()))}})),
    {label:"Rollup",icon:"num",hint:"Ask Claude fills the values from related rows.",on:viaAI("Rollup","Fill the property “{name}” in the database “{db}” with: ")},
    {label:"Formula",icon:"code",hint:"Ask Claude fills the values once from your formula.",on:viaAI("Formula","Fill the property “{name}” in the database “{db}” using this formula: ")},
    {label:"Button",icon:"spark",hint:"Ask Claude does the action when you ask.",on:viaAI("Button","For each row of the database “{db}”, do this: ")},
    {label:"ID",icon:"hash",hint:"Numbers 1, 2, 3… in the current order.",on:fillConst("ID","number",(r,i)=>i+1)},
    {label:"Place",icon:"globe",hint:"Kept as text here (maps need a server).",on:()=>{addProp(db,"text",L("Place"))}},
    {label:"Created time",icon:"clock",on:()=>{openNew(addProp(db,"created_time",nm()))}},{label:"Last edited time",icon:"clock",on:()=>{openNew(addProp(db,"last_edited_time",nm()))}},
    {label:"Created by",icon:"person",hint:"Your profile name: one author here.",on:fillConst("Created by","text",()=>S.who||L("You"))},{label:"Last edited by",icon:"person",hint:"Your profile name: one author here.",on:fillConst("Last edited by","text",()=>S.who||L("You"))}],{nofocus:true});setTimeout(()=>nameInp.focus(),0)}
function addFilter(db,view,def){const k=fkind(def.type);viewTx("Filter",db,view,v=>{v.filters.push({prop:def.id,op:FOPS[k][0][0],val:k==="checkbox"?true:""})});
  /* like Notion, open the new filter right away so a value can be picked */
  if(k!=="checkbox")setTimeout(()=>{const c=[...document.querySelectorAll(".fchip")].filter(x=>x.textContent.includes(def.name)).pop();c&&c.click()},30)}
function filterChip(db,view,f,i,ro){const def=db.schema.find(d=>d.id===f.prop);if(!def)return null;const k=fkind(def.type);const opl=(FOPS[k].find(o=>o[0]===f.op)||FOPS[k][0])[1];let vt="";
  if(f.op!=="empty"&&f.op!=="not_empty"){if(k==="select"||k==="multi_select"){const o=def.options.find(x=>x.id===f.val);vt=o?o.name:""}else if(k==="checkbox")vt=L(f.val===true||f.val==="true"?"Checked":"Unchecked");else if(k==="date"){const r=RELD.find(x=>x[0]===f.val);vt=r?L(r[1]):fmtDate(String(f.val))}else vt=String(f.val??"")}
  const chip=h("button.fchip.act",{disabled:ro,onclick:e=>{const box=h("div",{style:{padding:"8px",width:"250px"}});const set=fn=>{viewTx("Filter",db,view,v=>{v.filters[i]&&fn(v.filters[i])})};
      const ops=h("select.pin",{onchange:()=>{set(x=>{x.op=ops.value});closePops(0)}},FOPS[k].map(o=>h("option",{value:o[0]},L(o[1]))));ops.value=f.op;box.append(h("div.mh",{"data-no-i18n":""},def.name),ops);
      if(f.op!=="empty"&&f.op!=="not_empty"){
        if(k==="select"||k==="multi_select"){const s=h("select.pin",{onchange:()=>{set(x=>{x.val=s.value});closePops(0)}},h("option",{value:""},L("Select an option")),def.options.map(o=>h("option",{value:o.id,"data-no-i18n":""},o.name)));s.value=f.val||"";box.append(s)}
        else if(k==="checkbox"){const s=h("select.pin",{onchange:()=>{set(x=>{x.val=s.value==="true"});closePops(0)}},h("option",{value:"true"},L("Checked")),h("option",{value:"false"},L("Unchecked")));s.value=String(f.val===true||f.val==="true");box.append(s)}
        else if(k==="date"){const s=h("select.pin",{onchange:()=>{if(s.value!=="custom"){set(x=>{x.val=s.value});closePops(0)}else d.hidden=false}},RELD.map(r=>h("option",{value:r[0]},L(r[1]))),h("option",{value:"custom"},L("Custom date")));const rel=RELD.some(r=>r[0]===f.val);s.value=rel?f.val:(f.val?"custom":"today");
          const d=h("input.pin",{type:"date",hidden:rel||!f.val,value:okDate(String(f.val))?String(f.val).slice(0,10):"",onchange:()=>{if(d.value){set(x=>{x.val=d.value});closePops(0)}}});box.append(s,d);if(!f.val)set(x=>{x.val="today"})}
        else{const inp=h("input.pin",{type:"text",value:String(f.val??""),placeholder:L("Type a value…"),inputmode:k==="number"?"decimal":null});const commitV=()=>{const nv=k==="number"?(isFinite(parseFloat(inp.value))?parseFloat(inp.value):""):inp.value;if(nv!==f.val)set(x=>{x.val=nv})};
          inp.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key==="Escape"){e.preventDefault();commitV();closePops(0)}e.stopPropagation()});inp.addEventListener("blur",()=>{if(inp.isConnected||true)commitV()});box.append(inp);setTimeout(()=>inp.focus(),0)}}
      box.append(h("div.msep"),h("button.mi.danger",{onclick:()=>{closePops(0);viewTx("Filter",db,view,v=>{v.filters.splice(i,1)})}},ic("trash"),L("Delete filter")));box.addEventListener("keydown",e=>{if(e.key==="Escape"){closePops(0)}e.stopPropagation()});popover(e.currentTarget,box)}},
    ic(PT[def.type][1]),U(def.name),h("span",": "+L(opl)+(vt?" ":"")),vt?U(vt):null,ic("down"));return chip}
function sortChip(db,view,ro){if(!view.sorts.length)return null;const label=view.sorts.length===1?(()=>{const d=db.schema.find(x=>x.id===view.sorts[0].prop);return d?d.name:""})():"";
  return h("button.fchip.act",{disabled:ro,onclick:e=>{const box=h("div",{style:{padding:"8px",width:"290px"}});
      view.sorts.forEach((s,i)=>{const ps=h("select.pin",{style:{flex:"1",margin:"0"},onchange:()=>{viewTx("Sort",db,view,v=>{v.sorts[i].prop=ps.value});closePops(0)}},db.schema.map(d=>h("option",{value:d.id,"data-no-i18n":""},d.name)));ps.value=s.prop;
        const ds=h("select.pin",{style:{width:"110px",margin:"0"},onchange:()=>{viewTx("Sort",db,view,v=>{v.sorts[i].dir=ds.value});closePops(0)}},h("option",{value:"asc"},L("Ascending")),h("option",{value:"desc"},L("Descending")));ds.value=s.dir;
        box.append(h("div",{style:{display:"flex",gap:"4px",margin:"3px",alignItems:"center"}},ps,ds,h("button.ib",{title:L("Remove sort"),"aria-label":L("Remove sort"),onclick:()=>{closePops(0);viewTx("Sort",db,view,v=>{v.sorts.splice(i,1)})}},ic("x"))))});
      box.append(h("button.mi",{onclick:ev=>{menu(ev.currentTarget,db.schema.filter(d=>!view.sorts.some(s=>s.prop===d.id)).map(d=>({label:d.name,user:true,icon:PT[d.type][1],on:()=>viewTx("Sort",db,view,v=>{v.sorts.push({prop:d.id,dir:"asc"})})})),{level:1,keep:true})}},ic("plus"),L("Add sort")),
        h("button.mi.danger",{onclick:()=>{closePops(0);viewTx("Sort",db,view,v=>{v.sorts=[]})}},ic("trash"),L("Delete sort")));popover(e.currentTarget,box)}},
    ic("sort"),view.sorts.length===1?U(label):h("span",Lf("{n} sorts",{n:view.sorts.length})),h("span"," "+(view.sorts.length===1?(view.sorts[0].dir==="desc"?"↓":"↑"):"")),ic("down"))}
const dbSearch=new Map(),calMonth=new Map();
function rowMenu(at,db,row){menu(at,[{label:"Open",icon:"arrow",on:()=>go(row.id)},{label:"Duplicate",icon:"copy",on:()=>{duplicatePage(row.id);renderView()}},{sep:1},{label:"Delete",icon:"trash",danger:true,on:()=>{tx("Delete row",()=>{M(row.id).trashed=Date.now()});renderView();refresh();toast(L("Moved to Trash"),L("Undo"),undo)}}])}
function peekRow(db,row){const vv=curView(P.get(db.id)||db);if(vv&&vv.openIn==="full"){go(row.id);return}const peekCls=vv&&vv.openIn==="center"?null:"speek";const title=h("input",{type:"text",value:row.title,placeholder:L("Untitled"),maxlength:2000,style:{width:"100%",fontSize:"26px",fontWeight:"700",border:"0",outline:"0",background:"none",padding:"8px 0"},"aria-label":L("Page title")});
  const props=h("div");const draw=()=>{const r=P.get(row.id);if(!r)return;const el=renderRowProps(P.get(db.id),r,false,draw);el.style.marginLeft="0";props.replaceChildren(el)};
  const saveT=()=>{if(P.has(row.id)&&title.value!==P.get(row.id).title)tx("Rename",()=>{M(row.id).title=title.value})};title.addEventListener("change",saveT);
  const m=modal({cls:peekCls,peek:true,body:h("div",title,props),focus:title,enter:mm=>{saveT();mm.close()},onclose:()=>{saveT();peekDraw=null;renderView();refresh()},foot:[{label:"Open as full page",on:mm=>{saveT();mm.close();go(row.id)}},{label:"Done",pri:true,on:mm=>{saveT();mm.close()}}]});peekDraw=draw;draw()}
let peekDraw=null;
function renderRowProps(db,row,ro,redraw){const box=h("div.props");
  for(const def of db.schema){if(def.type==="title")continue;const pv=h("div.pv");const cell=cellView(db,row,def);cell.classList.add("wrapc");if(!cell.textContent&&def.type!=="checkbox")cell.append(h("span.empty",L("Empty")));
    pv.append(cell);cell.addEventListener("click",()=>editCell(db,row,def,pv,ro));
    box.append(h("div.prow",h("button.pn",{disabled:ro,onclick:e=>propMenu(e.currentTarget,db,def,null,ro)},ic(PT[def.type][1]),U(def.name)),pv))}
  if(!ro)box.append(h("button.dbadd",{style:{width:"auto",borderRadius:"5px"},onclick:e=>addPropMenu(e.currentTarget,db)},ic("plus"),L("Add a property")));return box}
function visibleDefs(db,view){return db.schema.filter(d=>!view.hidden.includes(d.id))}
function cardProps(db,view,row){const out=h("div.cp");for(const def of visibleDefs(db,view)){if(def.type==="title"||def.id===view.group&&view.type==="board")continue;const v=rawVal(row,def);if(v==null||v===""||v===false||(Array.isArray(v)&&!v.length))continue;const c=cellView(db,row,def);c.style.padding="0";c.style.minHeight="0";c.classList.add("wrapc");out.append(c)}return out.childNodes.length?out:null}
function renderDb(db,box,o={}){const ro=!!o.ro;let view=curView(db);const q=dbSearch.get(db.id)||"";const rows=getRows(db,view,q);
  const tabs=h("div.dbtabs",{role:"tablist"});
  for(const v of db.views)tabs.append(h("button.dbtab"+(v.id===view.id?".on":""),{role:"tab","data-vid":v.id,"aria-selected":v.id===view.id?"true":"false",onclick:e=>{if(v.id!==view.id){S.view[db.id]=v.id;saveS();renderView()}else if(innerWidth<=760&&db.views.length>1)viewList(e.currentTarget,db,view,ro);else if(!ro)viewMenu(e.currentTarget,db,v)},oncontextmenu:e=>{e.preventDefault();if(!ro)viewMenu(e.currentTarget,db,v)}},ic(VT[v.type][1]),U(v.name),v.id===view.id?h("span.dbcv",ic("down")):null));
  /* Notion: views that do not fit go into "N more…" after the last visible tab (no scroll box) */
  tabs.append(h("button.dbtab.dbmore",{hidden:true,onclick:e=>viewList(e.currentTarget,db,view,ro,[...tabs.querySelectorAll(".dbtab[data-vid]")].filter(x=>x.hidden).map(x=>x.dataset.vid))}));
  if(!ro)tabs.append(h("button.ib.dbaddv",{title:L("Add a view"),"aria-label":L("Add a view"),onclick:e=>menu(e.currentTarget,[{head:L("New view")},...VTYPES.map(t=>({label:VT[t][0],icon:VT[t][1],on:()=>{const nv={id:uid(),name:L(VT[t][0]),type:t,filters:[],sorts:[],group:null,hidden:[],date:null,widths:{}};dbTx("Add view",db,d=>{d.views.push(nv)});S.view[db.id]=nv.id;saveS();renderView()}}))])},ic("plus")));
  const sInp=h("input.pin",{type:"text",placeholder:L("Type to search…"),value:q,hidden:!q&&!o.searchOpen,style:{width:"150px",margin:"0 4px"},"aria-label":L("Search")});
  sInp.addEventListener("input",()=>{dbSearch.set(db.id,sInp.value);clearTimeout(sInp._t);sInp._t=setTimeout(()=>{const pos=sInp.selectionStart;renderDb(P.get(db.id),box,{...o,searchOpen:true});const n=box.querySelector(".dbtools input.pin");if(n){n.focus();n.setSelectionRange(pos,pos)}},200)});
  sInp.addEventListener("keydown",e=>{if(e.key==="Escape"){e.stopPropagation();dbSearch.delete(db.id);renderDb(P.get(db.id),box,o)}});
  const tools=h("div.dbtools",
    h("button.ib.dbopt"+(view.filters.length?".act":""),{title:L("Filter"),"aria-label":L("Filter"),disabled:ro,onclick:e=>menu(e.currentTarget,db.schema.map(d=>({label:d.name,user:true,icon:PT[d.type][1],on:()=>addFilter(db,view,d)})),{search:"Filter by…"})},ic("filter")),
    h("button.ib.dbopt"+(view.sorts.length?".act":""),{title:L("Sort"),"aria-label":L("Sort"),disabled:ro,onclick:e=>menu(e.currentTarget,db.schema.map(d=>({label:d.name,user:true,icon:PT[d.type][1],on:()=>viewTx("Sort",db,view,v=>{v.sorts.push({prop:d.id,dir:"asc"})})})),{search:"Sort by…"})},ic("sort")),
    !ro?h("button.ib.dbopt",{title:L("Automations"),"aria-label":L("Automations"),onclick:()=>{if(!sample){toast(NOAI());return}openAI(true);const t=$("#aiin textarea");if(t){t.value=L("For this database, do this now: ");t.focus()}}},ic("bolt")):null,
    sample&&!ro?h("button.ib.dbopt",{title:L("Claude autofill"),"aria-label":L("Claude autofill"),onclick:e=>menu(e.currentTarget,[{head:L("Claude autofill a property")},...db.schema.filter(d=>d.type!=="created_time"&&d.type!=="last_edited_time").map(d=>({label:d.name,user:true,icon:PT[d.type][1],on:()=>aiFill(db,d,view)})),{sep:1},{label:"Ask Claude about this database",icon:"chat",on:()=>openAI(true)}])},ic("spark")):null,
    h("button.ib.dbopt"+(q?".act":""),{title:L("Search"),"aria-label":L("Search"),onclick:()=>{sInp.hidden=!sInp.hidden;if(!sInp.hidden)sInp.focus();else if(q){dbSearch.delete(db.id);renderDb(P.get(db.id),box,o)}}},ic("search")),sInp,
    o.inline?h("button.ib",{title:L("Open as full page"),"aria-label":L("Open as full page"),onclick:()=>go(db.id)},ic("expand")):null,
    h("button.ib",{title:L("View settings"),"aria-label":L("View settings"),disabled:ro,onclick:e=>viewSettings(e.currentTarget,db,view)},ic("tune")),
    ro?null:h("span.dbnew2",h("button.dbnew",{onclick:()=>{const r=addRow(db,view);if(view.type==="table"){renderView();const c=document.querySelector('td[data-key="'+r.id+":title"+'"] .cell');if(c)c.click();else peekRow(db,r)}else{renderView();peekRow(db,r)}}},L("New")),
      h("button.dbcaret",{title:L("More ways to add"),"aria-label":L("More ways to add"),onclick:e=>menu(e.currentTarget,[{label:"New page",icon:"page",hint:"Add a row and open it as a full page.",on:()=>{const r=addRow(db,view);go(r.id,{focusTitle:true})}},{label:"Add rows with Claude",icon:"spark",on:()=>{openAI(true);const t=$("#aiin textarea");if(t){t.value=L("Add rows to this database for: ");t.focus()}}},{label:"Import CSV",icon:"up2",on:()=>openImport()},{sep:1},{head:Lf("Templates for {name}",{name:titleOf(db)})},{label:"New template",icon:"plus",hint:"A row you duplicate for new pages.",on:()=>{const r=addRow(db,view);tx("New template",()=>{M(r.id).title=L("Template")+" — "+titleOf(db)});go(r.id,{focusTitle:true})}},{label:"Add shortcut to sidebar",icon:"star",hint:"Adds the database to Favorites.",on:()=>{tx("Favorite",()=>{M(db.id).fav=true});refresh()}}],{side:"end"})},ic("down"))));
  box.setAttribute("data-db",db.id);const dbh=h("div.dbh"+(db.views.length<2?".one":""),tabs,tools);const kids=[dbh];requestAnimationFrame(()=>fitTabs(dbh));
  if(view.filters.length||view.sorts.length){const bar=h("div.fbar");const sc=sortChip(db,view,ro);sc&&bar.append(sc);view.filters.forEach((f,i)=>{const c=filterChip(db,view,f,i,ro);c&&bar.append(c)});
    if(!ro)bar.append(h("button.fchip",{onclick:e=>menu(e.currentTarget,db.schema.map(d=>({label:d.name,user:true,icon:PT[d.type][1],on:()=>addFilter(db,view,d)})),{search:"Filter by…"})},ic("plus"),L("Add filter")));kids.push(bar)}
  const lim=view.limit||0;const more=dbMore.get(db.id+view.id)||0;let shown=rows;if(lim&&rows.length>lim+more)shown=rows.slice(0,lim+more);
  const bodyEl=view.type==="table"?dbTable(db,view,shown,ro):view.type==="board"?dbBoard(db,view,shown,ro):view.type==="list"?dbList(db,view,shown,ro):view.type==="calendar"?dbCalendar(db,view,rows,ro):view.type==="timeline"?dbTimeline(db,view,rows,ro):dbGallery(db,view,shown,ro);
  kids.push(bodyEl);if(shown.length<rows.length&&view.type!=="calendar"&&view.type!=="timeline")kids.push(h("button.dbadd.loadmore",{onclick:()=>{dbMore.set(db.id+view.id,more+lim);renderDb(P.get(db.id),box,o)}},ic("down"),Lf("Load {n} more",{n:Math.min(lim,rows.length-shown.length)})));
  box.classList.toggle("vlines",!!view.vlines);box.classList.toggle("noicon",!!view.noIcon);box.classList.toggle("wrapall",!!view.wrapAll);box.classList.toggle("notitle",!!view.noTitle);
  box.replaceChildren(...kids);if(view.type==="table")requestAnimationFrame(()=>applyColumnOpts(box,db,view))}
const dbMore=new Map();
/* Freeze up to a column, and per-column wrap (Notion's column menu) */
function applyColumnOpts(box,db,view){const t=box.querySelector(".dtbl");if(!t)return;const ths=[...t.querySelectorAll("thead th")];const defs=visibleDefs(db,view);
  const fi=view.freeze?defs.findIndex(d=>(d.type==="title"?"title":d.id)===view.freeze):-1;
  if(fi>=0){let left=0;for(let c=0;c<=fi;c++){const w=ths[c]?ths[c].offsetWidth:0;for(const row of t.rows){const cell=row.cells[c];if(cell){cell.style.position="sticky";cell.style.left=left+"px";cell.style.zIndex="2";cell.style.background="var(--bg)"}}left+=w}}
  const wc=new Set(view.wrapCols||[]);if(wc.size)defs.forEach((d,c)=>{if(wc.has(d.type==="title"?"title":d.id))for(const row of t.rows){const cell=row.cells[c];cell&&cell.classList.add("wrapc")}})}
/* Notion's 9 layouts; the ones not hand-built map to the closest view here */
function layoutItems(db,view,pre){const L9=[["table","Table"],["board","Board"],["timeline","Timeline"],["calendar","Calendar"],["list","List"],["gallery","Gallery"],["board","Chart","Charts aren't drawn here: Board shows counts per group."],["list","Feed","Shown as List here."]];
  const sw=(k,label)=>({label,toggle:k==="noTitle"||k==="noIcon"?!view[k]:!!view[k],keep:true,on:()=>{viewTx(label,db,view,v=>{v[k]=!v[k]});view=P.get(db.id).views.find(x=>x.id===view.id)||view}});
  return [...L9.map(([t,l,hint])=>t?{label:l,icon:VT[t][1],hint,checked:!hint&&view.type===t,on:()=>{pre&&pre();viewTx("Change layout",db,view,v=>{const def=[L(VT[v.type][0]),VT[v.type][0],L(VT[v.type][0]+" view"),VT[v.type][0]+" view"];if(def.includes(v.name))v.name=hint?L(l):L(VT[t][0]);v.type=t})}}:null),
    {sep:1},sw("noTitle","Show data source title"),sw("vlines","Show vertical lines"),sw("noIcon","Show page icon"),sw("wrapAll","Wrap all content"),
    {label:"Open pages in",icon:"side",sub:[["side","Side peek"],["center","Center peek"],["full","Full page"]].map(([k,l])=>({label:l,checked:(view.openIn||"side")===k,on:()=>viewTx("Open pages in",db,view,v=>{v.openIn=k})}))},
    {label:"Load limit",icon:"list",sub:[[10,"10 pages"],[25,"25 pages"],[50,"50 pages"],[100,"100 pages"],[0,"All pages"]].map(([n,l])=>({label:l,checked:(view.limit||0)===n,on:()=>viewTx("Load limit",db,view,v=>{if(n)v.limit=n;else delete v.limit})}))}]}
function viewMenu(at,db,view){const name=h("input.pin",{type:"text",value:view.name,maxlength:100,"aria-label":L("View name")});const save=()=>{const v=name.value.trim();if(v&&v!==view.name){tx("Rename view",()=>{const x=M(db.id).views.find(y=>y.id===view.id);if(x)x.name=v});return true}};
  name.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key==="Escape"){e.preventDefault();save();closePops(0);renderView()}e.stopPropagation()});
  menu(at,[{custom:name},{label:"Layout",icon:VT[view.type][1],sub:()=>layoutItems(db,view,save)},
    {label:"Duplicate view",icon:"copy",on:()=>{save();const c=JSON.parse(JSON.stringify(view));c.id=uid();c.name=view.name+" "+L("(copy)");dbTx("Duplicate view",db,d=>{d.views.push(c)});S.view[db.id]=c.id;saveS();renderView()}},
    db.views.length>1?{label:"Delete view",icon:"trash",danger:true,on:()=>{dbTx("Delete view",db,d=>{d.views=d.views.filter(v=>v.id!==view.id)});toast(L("View deleted"),L("Undo"),undo)}}:null],{onclose:()=>{if(save())renderView()}});name.focus();name.select()}
function viewSettings(at,db,view){const groupable=db.schema.filter(d=>d.type==="select"||d.type==="status"||d.type==="checkbox"||d.type==="multi_select"||d.type==="person");
  const vname=h("input.pin",{type:"text",value:view.name,maxlength:100,"aria-label":L("View name")});vname.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();closePops(0)}e.stopPropagation()});
  const saveName=()=>{const v=vname.value.trim();if(v&&v!==view.name)tx("Rename view",()=>{const x=M(db.id).views.find(y=>y.id===view.id);if(x)x.name=v})};
  const selects=db.schema.filter(d=>hasOpts(d.type));
  menu(at,[{custom:vname},{label:"Layout",icon:VT[view.type][1],sub:()=>layoutItems(db,view)},
    {label:"Property visibility",icon:"eye",sub:()=>db.schema.filter(d=>d.type!=="title").map(d=>({label:d.name,user:true,icon:PT[d.type][1],toggle:!view.hidden.includes(d.id),on:()=>{tx("Property visibility",()=>{const v=M(db.id).views.find(x=>x.id===view.id);const i=v.hidden.indexOf(d.id);if(i>=0)v.hidden.splice(i,1);else v.hidden.push(d.id)});view=P.get(db.id).views.find(x=>x.id===view.id)}})).concat([{sep:1},{label:"New property",icon:"plus",sub:PTYPES.filter(t=>t!=="title").map(t=>({label:PT[t][0],icon:PT[t][1],on:()=>addProp(db,t)}))}])},
    {label:"Filter",icon:"filter",sub:db.schema.map(d=>({label:d.name,user:true,icon:PT[d.type][1],on:()=>addFilter(db,view,d)}))},
    {label:"Sort",icon:"sort",sub:db.schema.map(d=>({label:d.name,user:true,icon:PT[d.type][1],on:()=>viewTx("Sort",db,view,v=>{v.sorts.push({prop:d.id,dir:"asc"})})}))},
    view.type!=="calendar"&&view.type!=="gallery"?{label:"Group",icon:"group",sub:[{label:"None",checked:!view.group,on:()=>viewTx("Group",db,view,v=>{v.group=null})},...groupable.map(d=>({label:d.name,user:true,icon:PT[d.type][1],checked:view.group===d.id,on:()=>viewTx("Group",db,view,v=>{v.group=d.id})}))]}:null,
    view.type==="calendar"||view.type==="timeline"?{label:view.type==="timeline"?"Show timeline by":"Show calendar by",icon:"calendar",sub:db.schema.filter(d=>d.type==="date").map(d=>({label:d.name,user:true,checked:view.date===d.id,on:()=>viewTx("Calendar by",db,view,v=>{v.date=d.id})}))}:null,
    {label:"Conditional color",icon:"paint",hint:"Colours come from Select and Status options here.",sub:selects.length?selects.map(d=>({label:d.name,user:true,icon:PT[d.type][1],on:()=>optionsDlg(db,d)})):[{label:"Add a Select or Status property first",disabled:true,why:"Colours come from options."}]},
    {label:"Copy link to view",icon:"link",on:()=>copyLink(db)},
    {sep:1},{head:L("Data source settings")},
    {label:"Edit properties",icon:"list",sub:()=>db.schema.map(d=>({label:d.name,user:true,icon:PT[d.type][1],on:()=>{const th=document.querySelector('.dtbl th[data-prop="'+d.id+'"]');propMenu(th||at,db,d,view,false)}}))},
    {label:"Automations",icon:"spark",hint:"Ask Claude makes the change when you ask.",on:()=>{if(!sample){toast(NOAI());return}openAI(true);const t=$("#aiin textarea");if(t){t.value=L("For this database, do this now: ");t.focus()}}},
    sample?{label:"Claude Autofill",icon:"spark",sub:()=>db.schema.filter(d=>d.type!=="created_time"&&d.type!=="last_edited_time").map(d=>({label:d.name,user:true,icon:PT[d.type][1],on:()=>aiFill(db,d,view)}))}:{label:"Claude Autofill",icon:"spark",disabled:true,why:"Open the app from Claude to use this."},
    {label:"Turn into",icon:"turn",sub:[{label:"Page",icon:"page",hint:"Ask Claude turns the rows into a page with a table.",on:()=>aiRun("Create a new page next to the database “"+titleOf(db)+"” (id "+db.id+") that contains the same data as a simple Markdown table (one row per database row, one column per property). Do not delete the database.")}]},
    {label:"More settings",icon:"dots",sub:[{label:"Export CSV",icon:"down2",on:()=>saveFile(titleOf(db)+".csv",dbCSV(db,getRows(db,view)),"text/csv;charset=utf-8")},{label:"Open as full page",icon:"arrow",on:()=>go(db.id)}]},
    {sep:1},{label:"Manage data sources",icon:"table",hint:"Opens the database as a full page.",on:()=>go(db.id)},
    {label:"Lock database",icon:"lock",toggle:!!db.locked,on:()=>{tx("Lock page",()=>{M(db.id).locked=!P.get(db.id).locked});refresh(true)}}],{onclose:()=>{saveName();renderView()},side:"end"})}
function groupRows(db,view,rows){const def=db.schema.find(d=>d.id===view.group);if(!def)return null;const groups=[];const none={key:"",label:Lf("No {name}",{name:def.name}),rows:[],opt:null};
  if(def.type==="select"||def.type==="status"||def.type==="multi_select"){const m=new Map(def.options.map(o=>[o.id,{key:o.id,label:o.name,rows:[],opt:o}]));for(const r of rows){const v=r.props&&r.props[def.id];const ids=Array.isArray(v)?v:(v?[v]:[]);if(!ids.length||!ids.some(i=>m.has(i)))none.rows.push(r);else for(const i of ids)m.get(i)&&m.get(i).rows.push(r)}groups.push(none,...m.values())}
  else if(def.type==="checkbox"){const a={key:"true",label:L("Checked"),rows:[],val:true},b={key:"false",label:L("Unchecked"),rows:[],val:false};for(const r of rows)(r.props&&r.props[def.id]===true?a:b).rows.push(r);groups.push(b,a)}
  else{const m=new Map();for(const r of rows){const t=propText(db,r,def);if(!t){none.rows.push(r);continue}if(!m.has(t))m.set(t,{key:t,label:t,rows:[],text:t});m.get(t).rows.push(r)}groups.push(none,...m.values())}
  return {def,groups}}
const groupPreset=(def,g)=>{if(!def)return {};if(g.opt)return {[def.id]:def.type==="multi_select"?[g.opt.id]:g.opt.id};if(g.val!=null)return {[def.id]:g.val};if(g.text)return {[def.id]:g.text};return {}};
function dbTable(db,view,rows,ro){const defs=visibleDefs(db,view);const wrap=h("div.dbwrap");const t=h("table.dtbl");const cg=h("colgroup");let total=0;for(const d of defs){const w=view.widths[d.id]||(d.type==="title"?280:d.type==="checkbox"?110:180);total+=w;cg.append(h("col",{style:{width:w+"px"}}))}cg.append(h("col",{style:{width:"46px"}}));t.style.width=(total+46)+"px";t.append(cg);
  const hr=h("tr");for(const d of defs){const th=h("th",h("button.hb",{disabled:ro,onclick:e=>propMenu(e.currentTarget,db,d,view,ro)},ic(d.type==="title"?"text":PT[d.type][1]),U(d.name)));
    if(!ro){const rz=h("div.rz");rz.addEventListener("mousedown",e=>{e.preventDefault();e.stopPropagation();const x0=e.clientX,w0=th.offsetWidth;const col=cg.children[defs.indexOf(d)];const mv=ev=>{const w=clamp(w0+ev.clientX-x0,60,900);col.style.width=w+"px"};const up=ev=>{removeEventListener("mousemove",mv);removeEventListener("mouseup",up);const w=clamp(w0+ev.clientX-x0,60,900);viewTx("Resize column",db,view,v=>{v.widths[d.id]=w})};addEventListener("mousemove",mv);addEventListener("mouseup",up)});th.append(rz)}hr.append(th)}
  hr.append(h("th",ro?null:h("button.hb",{title:L("Add a property"),"aria-label":L("Add a property"),onclick:e=>addPropMenu(e.currentTarget,db)},ic("plus"))));t.append(h("thead",hr));const tb=h("tbody");
  const addRows=(list)=>{for(const r of list){const tr=h("tr",{"data-row":r.id});tr.addEventListener("contextmenu",e=>{if(ro)return;e.preventDefault();rowMenu({x:e.clientX,y:e.clientY},db,r)});
      for(const d of defs){const td=h("td"+(d.type==="title"?".t":""),{"data-key":r.id+":"+(d.type==="title"?"title":d.id)});const c=cellView(db,r,d);c.addEventListener("click",()=>editCell(db,r,d,td,ro));td.append(c);if(d.type==="title")td.append(h("button.open",{title:L("Open in side peek"),onclick:e=>{e.stopPropagation();peekRow(db,r)}},ic("side"),L("OPEN")));tr.append(td)}
      tr.append(h("td"));tb.append(tr)}};
  const g=view.group?groupRows(db,view,rows):null;
  if(g){for(const gr of g.groups){if(!gr.rows.length&&!gr.opt)continue;tb.append(h("tr.grp",h("td",{colspan:defs.length+1},gr.opt?h("span.tag.tg-"+gr.opt.color,{"data-no-i18n":""},gr.label):U(gr.label),h("span",{style:{color:"var(--mut)",fontWeight:"400",marginLeft:"8px"}},String(gr.rows.length)))));addRows(gr.rows);
      if(!ro)tb.append(h("tr",h("td",{colspan:defs.length+1},h("button.dbadd",{onclick:()=>{const r=addRow(db,view,groupPreset(g.def,gr));renderView();const c=document.querySelector('td[data-key="'+r.id+":title"+'"] .cell');c&&c.click()}},ic("plus"),L("New page")))))}}
  else{addRows(rows.slice(0,o_limit(db)));if(rows.length>o_limit(db))tb.append(h("tr",h("td",{colspan:defs.length+1},h("button.dbadd",{onclick:()=>{rowLimit.set(db.id,o_limit(db)+500);renderView()}},Lf("Show {n} more",{n:Math.min(500,rows.length-o_limit(db))})))));
    if(!ro)tb.append(h("tr",h("td",{colspan:defs.length+1},h("button.dbadd",{onclick:()=>{const r=addRow(db,view);rowLimit.set(db.id,1e9);renderView();const c=document.querySelector('td[data-key="'+r.id+":title"+'"] .cell');c&&c.click()}},ic("plus"),L("New page")))))}
  t.append(tb);wrap.append(t,h("div.dbcount",Lf("{n} rows",{n:rows.length})));return wrap}
const rowLimit=new Map();const o_limit=db=>rowLimit.get(db.id)||300;
function cardEl(db,view,r,ro,cls){const c=h("button."+(cls||"bcard"),{draggable:ro?null:"true","data-row":r.id,onclick:()=>peekRow(db,r)},h("div.ct",r.icon?h("span",{"data-no-i18n":""},r.icon):null,U(r.title||L("Untitled"),r.title?"":"empty")));const cp=cardProps(db,view,r);cp&&c.append(cp);
  c.addEventListener("dragstart",e=>{e.dataTransfer.setData("text/x-row",r.id);e.dataTransfer.effectAllowed="move";c.classList.add("drag")});c.addEventListener("dragend",()=>c.classList.remove("drag"));
  c.addEventListener("contextmenu",e=>{if(ro)return;e.preventDefault();rowMenu({x:e.clientX,y:e.clientY},db,r)});return c}
function dropZone(el,ro,onDrop){if(ro)return;el.addEventListener("dragover",e=>{if([...e.dataTransfer.types].includes("text/x-row")){e.preventDefault();el.classList.add("over")}});el.addEventListener("dragleave",e=>{if(!el.contains(e.relatedTarget))el.classList.remove("over")});
  el.addEventListener("drop",e=>{el.classList.remove("over");const id=e.dataTransfer.getData("text/x-row");if(!okId(id)||!P.has(id)||P.get(id).parent!==el.closest('[data-db]').dataset.db)return;e.preventDefault();e.stopPropagation();onDrop(P.get(id),e)})}
function dbBoard(db,view,rows,ro){let g=groupRows(db,view,rows);
  if(!g||!(g.def.type==="select"||g.def.type==="status")){/* Notion groups a new board by Status first */const cand=db.schema.find(d=>d.type==="status")||db.schema.find(d=>d.type==="select");
    if(cand){g=groupRows(db,{...view,group:cand.id},rows)}
    else return h("div",{style:{padding:"24px 0",color:"var(--mut)"}},L("A board groups pages by a Select or Status property."),ro?null:h("div",{style:{marginTop:"10px"}},h("button.btn",{onclick:()=>{const def=addProp(db,"status");viewTx("Group",db,view,v=>{v.group=def.id})}},ic("plus"),L("Add a Status property"))))}
  const board=h("div.board");const def=g.def;const fake={...view,group:def.id,type:"board"};
  for(const gr of g.groups){const col=h("div.bcol",{"data-col":gr.key},h("div.bcolh",gr.opt?h("span.tag.tg-"+gr.opt.color+(def.type==="status"?".st":""),{"data-no-i18n":""},gr.label):h("span",{"data-no-i18n":"",style:{color:"var(--mut)"}},gr.label),h("span.n",String(gr.rows.length)),
      ro?null:h("button.ib",{style:{marginLeft:"auto",width:"22px",height:"22px"},title:L("New page"),"aria-label":L("New page"),onclick:()=>{const r=addRow(db,view,groupPreset(def,gr));renderView();peekRow(db,r)}},ic("plus"))));
    for(const r of gr.rows)col.append(cardEl(db,fake,r,ro));
    if(!ro)col.append(h("button.dbadd",{style:{borderRadius:"6px"},onclick:()=>{const r=addRow(db,view,groupPreset(def,gr));renderView();peekRow(db,r)}},ic("plus"),L("New page")));
    dropZone(col,ro,(row,e)=>{const after=[...col.querySelectorAll(".bcard")].filter(c=>c.dataset.row!==row.id).find(c=>{const b=c.getBoundingClientRect();return e.clientY<b.top+b.height/2});
      tx("Move card",()=>{const r=M(row.id);r.props=r.props||{};r.props[def.id]=gr.opt?gr.opt.id:null;const sib=kidsOf(db.id).filter(x=>x.id!==row.id);const at=after?sib.findIndex(x=>x.id===after.dataset.row):-1;
        if(at>=0){sib.splice(at,0,r)}else{const lastInCol=gr.rows.filter(x=>x.id!==row.id).pop();const li=lastInCol?sib.findIndex(x=>x.id===lastInCol.id):sib.length-1;sib.splice(li+1,0,r)}sib.forEach((x,i)=>{if(x.order!==i+1)M(x.id).order=i+1})});renderView()});
    board.append(col)}
  return board}
function dbList(db,view,rows,ro){const box=h("div",{style:{padding:"6px 0"}});const item=r=>{const b=h("button.lrow",{"data-row":r.id,onclick:()=>peekRow(db,r)},h("span",{style:{display:"inline-grid"}},pageIcon(r)),U(r.title||L("Untitled"),"lt"));const cp=cardProps(db,view,r);if(cp){cp.className="lp";b.append(cp)}b.addEventListener("contextmenu",e=>{if(ro)return;e.preventDefault();rowMenu({x:e.clientX,y:e.clientY},db,r)});return b};
  const g=view.group?groupRows(db,view,rows):null;
  if(g){for(const gr of g.groups){if(!gr.rows.length)continue;box.append(h("div",{style:{fontWeight:"600",padding:"12px 4px 4px"}},gr.opt?h("span.tag.tg-"+gr.opt.color,{"data-no-i18n":""},gr.label):U(gr.label),h("span",{style:{color:"var(--mut)",fontWeight:"400",marginLeft:"8px"}},String(gr.rows.length))));gr.rows.forEach(r=>box.append(item(r)))}}
  else rows.slice(0,1000).forEach(r=>box.append(item(r)));
  if(!rows.length)box.append(h("div",{style:{color:"var(--mut)",padding:"10px 6px"}},L("No pages yet.")));
  if(!ro)box.append(h("button.dbadd",{style:{borderRadius:"5px"},onclick:()=>{const r=addRow(db,view);renderView();peekRow(db,r)}},ic("plus"),L("New page")));return box}
function dbGallery(db,view,rows,ro){const g=h("div.gal");for(const r of rows.slice(0,600)){const cov=h("div.gc",{"data-no-i18n":""});if(r.cover)coverStyle(cov,r.cover);else{let img=null;walk(r.blocks,b=>{if(b.type==="image"&&b.asset){img=b.asset;return false}});if(img)Assets.url(img).then(u=>{if(u)cov.style.backgroundImage='url("'+u+'")'});else cov.textContent=pageText(r,260)}
    const c=h("button.gcard",{"data-row":r.id,onclick:()=>peekRow(db,r)},cov,h("div.gb",h("div.ct",{style:{fontWeight:"500",display:"flex",gap:"6px"}},r.icon?h("span",{"data-no-i18n":""},r.icon):null,U(r.title||L("Untitled"))),cardProps(db,view,r)));c.addEventListener("contextmenu",e=>{if(ro)return;e.preventDefault();rowMenu({x:e.clientX,y:e.clientY},db,r)});g.append(c)}
  if(!ro)g.append(h("button.gcard",{style:{display:"grid",placeItems:"center",minHeight:"120px",color:"var(--mut)"},onclick:()=>{const r=addRow(db,view);renderView();peekRow(db,r)}},h("span",{style:{display:"flex",gap:"6px",alignItems:"center"}},ic("plus"),L("New page"))));return g}
function dbCalendar(db,view,rows,ro){const def=db.schema.find(d=>d.id===view.date)||db.schema.find(d=>d.type==="date");
  if(!def)return h("div",{style:{padding:"24px 0",color:"var(--mut)"}},L("A calendar shows pages by a Date property."),ro?null:h("div",{style:{marginTop:"10px"}},h("button.btn",{onclick:()=>{const d=addProp(db,"date");viewTx("Calendar by",db,view,v=>{v.date=d.id})}},ic("plus"),L("Add a Date property"))));
  const t=today();let ym=calMonth.get(view.id)||t.slice(0,7);const y=+ym.slice(0,4),m=+ym.slice(5,7);const first=new Date(y,m-1,1);const lead=(first.getDay()-S.weekStart+7)%7;const start=new Date(y,m-1,1-lead);
  const nav=d=>{const n=new Date(y,m-1+d,1);calMonth.set(view.id,n.getFullYear()+"-"+pad2(n.getMonth()+1));renderView()};
  const nodate=rows.filter(r=>!(r.props&&r.props[def.id]&&r.props[def.id].s));
  const head=h("div.calh",h("b",ZH?y+"年"+m+"月":L(MONTHS[m-1])+" "+y),nodate.length?h("button.tb",{style:{color:"var(--mut)"},onclick:e=>menu(e.currentTarget,nodate.slice(0,80).map(r=>({label:r.title||L("Untitled"),user:true,em:r.icon||"📄",on:()=>go(r.id)})))},Lf("No date ({n})",{n:nodate.length})):null,
    h("button.ib",{title:L("Previous month"),"aria-label":L("Previous month"),onclick:()=>nav(-1)},ic("left")),h("button.tb",{onclick:()=>{calMonth.set(view.id,t.slice(0,7));renderView()}},L("Today")),h("button.ib",{title:L("Next month"),"aria-label":L("Next month"),onclick:()=>nav(1)},ic("chev")));
  const cal=h("div.cal");const DOW=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];for(let i=0;i<7;i++)cal.append(h("div.dow",L(DOW[(i+S.weekStart)%7])));
  const by=new Map();for(const r of rows){const v=r.props&&r.props[def.id];if(!v||!v.s)continue;let d=v.s.slice(0,10);const e=(v.e||v.s).slice(0,10);let n=0;while(d<=e&&n++<62){if(!by.has(d))by.set(d,[]);by.get(d).push(r);d=addDays(d,1)}}
  const weeks=Math.ceil((lead+new Date(y,m,0).getDate())/7);const fake={...view,type:"calendar",hidden:[...view.hidden,def.id]};
  for(let i=0;i<weeks*7;i++){const d=new Date(start.getFullYear(),start.getMonth(),start.getDate()+i);const ds=ymd(d);const cell=h("div.day"+(d.getMonth()!==m-1?".out":"")+(ds===t?".today":""),{"data-date":ds},h("div.dn",ro?null:h("button",{title:L("New page"),"aria-label":L("New page"),onclick:()=>{const r=addRow(db,view,{[def.id]:{s:ds}});renderView();peekRow(db,r)}},ic("plus")),h("span",d.getDate()===1&&i?(ZH?(d.getMonth()+1)+"月1日":L(MONTHS[d.getMonth()]).slice(0,3)+" 1"):String(d.getDate()))));
    for(const r of (by.get(ds)||[]).slice(0,6))cell.append(cardEl(db,fake,r,ro));if((by.get(ds)||[]).length>6)cell.append(h("div",{style:{fontSize:"12px",color:"var(--mut)",padding:"0 4px"}},Lf("{n} more…",{n:by.get(ds).length-6})));
    dropZone(cell,ro,row=>{tx("Change date",()=>{const r=M(row.id);r.props=r.props||{};const old=r.props[def.id];if(old&&old.s){const delta=Math.round((dateObj(ds)-dateObj(old.s.slice(0,10)))/864e5);const nv={s:addDays(old.s,delta)};if(old.e)nv.e=addDays(old.e,delta);r.props[def.id]=nv}else r.props[def.id]={s:ds}});renderView()});
    cal.append(cell)}
  return h("div",head,cal)}
/* Timeline: one bar per page from its date (to its end date) on a day grid; scrolls sideways inside the view only */
function dbTimeline(db,view,rows,ro){const def=db.schema.find(d=>d.id===view.date)||db.schema.find(d=>d.type==="date");
  if(!def)return h("div",{style:{padding:"24px 0",color:"var(--mut)"}},L("A timeline shows pages by a Date property."),ro?null:h("div",{style:{marginTop:"10px"}},h("button.btn",{onclick:()=>{const d=addProp(db,"date");viewTx("Timeline by",db,view,v=>{v.date=d.id})}},ic("plus"),L("Add a Date property"))));
  const t=today();const DW=36,DAYS=56;let start=calMonth.get("tl"+view.id)||addDays(t,-14);
  const nav=n=>{calMonth.set("tl"+view.id,addDays(start,n));renderView()};const sd=dateObj(start);
  const nodate=rows.filter(r=>!(r.props&&r.props[def.id]&&r.props[def.id].s));
  const head=h("div.calh",h("b",ZH?sd.getFullYear()+"年"+(sd.getMonth()+1)+"月":L(MONTHS[sd.getMonth()])+" "+sd.getFullYear()),nodate.length?h("button.tb",{style:{color:"var(--mut)"},onclick:e=>menu(e.currentTarget,nodate.slice(0,80).map(r=>({label:r.title||L("Untitled"),user:true,em:r.icon||"📄",on:()=>peekRow(db,r)})))},Lf("No date ({n})",{n:nodate.length})):null,
    h("button.ib",{title:L("Previous"),"aria-label":L("Previous"),onclick:()=>nav(-7)},ic("left")),h("button.tb",{onclick:()=>{calMonth.delete("tl"+view.id);renderView()}},L("Today")),h("button.ib",{title:L("Next"),"aria-label":L("Next"),onclick:()=>nav(7)},ic("chev")));
  const grid=h("div.tlgrid",{style:{width:(DW*DAYS)+"px"}});const days=h("div.tldays");
  for(let i=0;i<DAYS;i++){const ds=addDays(start,i);const d=dateObj(ds);days.append(h("div.tld"+(ds===t?".today":"")+(d.getDay()===0||d.getDay()===6?".we":""),{style:{left:(i*DW)+"px",width:DW+"px"}},d.getDate()===1?(ZH?(d.getMonth()+1)+"月":L(MONTHS[d.getMonth()]).slice(0,3)):String(d.getDate())))}
  grid.append(days);const ti=Math.round((dateObj(t)-sd)/864e5);if(ti>=0&&ti<DAYS)grid.append(h("div.tlnow",{style:{left:(ti*DW+DW/2)+"px"}}));
  let y=0;for(const r of rows){const v=r.props&&r.props[def.id];if(!v||!v.s)continue;const a=Math.round((dateObj(v.s.slice(0,10))-sd)/864e5),b=Math.round((dateObj((v.e||v.s).slice(0,10))-sd)/864e5);if(b<0||a>=DAYS)continue;
    const x0=Math.max(0,a),x1=Math.min(DAYS-1,b);const bw=(x1-x0+1)*DW-4;grid.append(h("button.tlbar"+(bw<120?".short":""),{style:{left:(x0*DW+2)+"px",width:bw+"px",top:(34+y*36)+"px"},title:r.title||L("Untitled"),onclick:e=>{if(e.currentTarget._moved){e.currentTarget._moved=false;return}peekRow(db,r)}},h("span",{"data-no-i18n":""},(r.icon?r.icon+" ":"")+(r.title||L("Untitled")))));if(!ro)tlDrag(grid.lastChild,db,r,def,DW);y++}
  grid.style.height=(46+Math.max(3,y+1)*36)+"px";
  if(!ro)grid.addEventListener("dblclick",e=>{if(e.target.closest(".tlbar"))return;const i=Math.floor((e.clientX-grid.getBoundingClientRect().left)/DW);const r=addRow(db,view,{[def.id]:{s:addDays(start,i)}});renderView();peekRow(db,r)});
  const wrap=h("div.tlwrap",grid);requestAnimationFrame(()=>{if(wrap.isConnected&&!calMonth.get("tl"+view.id))wrap.scrollLeft=Math.max(0,(ti-3)*DW)});
  return h("div",head,wrap)}
/* Timeline: drag a bar to move it, drag its left or right edge to change the start or end date (Notion) */
function tlDrag(bar,db,r,def,DW){bar.addEventListener("mousedown",e=>{if(e.button!==0)return;e.preventDefault();const r0=bar.getBoundingClientRect();const edge=e.clientX-r0.left<8?"s":r0.right-e.clientX<8?"e":"m";const sx=e.clientX,l0=parseFloat(bar.style.left),w0=parseFloat(bar.style.width);let dd=0;
  const mv=ev=>{dd=Math.round((ev.clientX-sx)/DW);if(edge==="m")bar.style.left=(l0+dd*DW)+"px";else if(edge==="s"){const k=Math.min(dd,Math.round((w0+4)/DW)-1);bar.style.left=(l0+k*DW)+"px";bar.style.width=(w0-k*DW)+"px"}else bar.style.width=Math.max(DW-4,w0+dd*DW)+"px"};
  const up=()=>{removeEventListener("mousemove",mv);removeEventListener("mouseup",up);if(!dd)return;bar._moved=true;setTimeout(()=>{bar._moved=false},0);
    tx("Change date",()=>{const rr=M(r.id);rr.props=rr.props||{};const v=rr.props[def.id];if(!v||!v.s)return;let st=v.s,en=v.e||v.s;
      if(edge!=="e")st=addDays(st,dd);if(edge!=="s")en=addDays(en,dd);if(en.slice(0,10)<st.slice(0,10)){if(edge==="s")st=en.slice(0,10)+st.slice(10);else en=st}
      rr.props[def.id]=v.e||en.slice(0,10)!==st.slice(0,10)?{s:st,e:en}:{s:st}});renderView()};
  addEventListener("mousemove",mv);addEventListener("mouseup",up)})}
function dbCSV(db,rows){const defs=db.schema;return toCSV([defs.map(d=>d.name),...rows.map(r=>defs.map(d=>propText(db,r,d,true)))])}

/* views list: Notion's "N more…" overflow menu and, below 760px, the single "Table ▾" dropdown */
function viewList(at,db,view,ro,only){const vs=db.views.filter(v=>!only||only.includes(v.id));
  menu(at,[...vs.map(v=>({label:v.name,user:true,icon:VT[v.type][1],checked:v.id===view.id,on:()=>{S.view[db.id]=v.id;saveS();renderView()}})),
    ro?null:{sep:1},ro?null:{label:"New view",icon:"plus",on:()=>{const b=at.closest(".dbh")&&at.closest(".dbh").querySelector(".dbaddv");if(b)setTimeout(()=>b.click(),0)}},
    ro||only?null:{label:"Edit view",icon:"tune",on:()=>setTimeout(()=>viewMenu(at,db,view),0)}].filter(Boolean))}
function fitTabs(dbh){const tabs=dbh.querySelector(".dbtabs");if(!tabs||!dbh.isConnected)return;const all=[...tabs.querySelectorAll(".dbtab[data-vid]")];const more=tabs.querySelector(".dbmore");
  all.forEach(t=>t.hidden=false);more.hidden=true;if(innerWidth<=760||all.length<2)return;
  const fits=()=>tabs.scrollWidth<=tabs.clientWidth+1;if(fits())return;more.hidden=false;
  for(let i=all.length-1;i>=0&&!fits();i--){if(all[i].classList.contains("on"))continue;all[i].hidden=true;more.textContent=Lf("{n} more…",{n:all.filter(t=>t.hidden).length})}}
addEventListener("resize",()=>{clearTimeout(fitTabs._t);fitTabs._t=setTimeout(()=>document.querySelectorAll(".dbh").forEach(fitTabs),80)});
