"use strict";
const $=id=>document.getElementById(id);
const node=(tag,text="")=>Object.assign(document.createElement(tag),{textContent:text});
const num=n=>n.toLocaleString("en");
const cap=s=>s[0].toUpperCase()+s.slice(1);
const list=v=>Array.isArray(v)?v.join(", "):v||"";
const aliases={asr:"Speech recognition",tts:"Speech synthesis",mt:"Translation",ocr:"OCR",nlp:"Language processing"};
const controls=[...document.querySelectorAll(".filters input, .filters select, .grid input, .grid select, #sort")];
const value=id=>$(id).value.trim().toLowerCase();
const selected=new Set();
let records=[],limit=9;
function anchor(url,title){
 const a=node("a",title);
 if(/^https?:\/\//i.test(url))a.href=url;
 a.dir="auto";
 return a;
}
function resourceLink(r,title){
 const link=anchor(r.url,title);
 link.dataset.resourceLanguage=r.language;
 return link;
}
function options(id,values){
 for(const v of [...new Set(values.filter(Boolean))].sort((a,b)=>id==="year"?b.localeCompare(a):a.localeCompare(b))){
  $(id).add(new Option(cap(v),v));
 }
}
function fields(r){
 const m=r.metadata;
 return {Language:cap(r.language),Type:r.type,Date:r.date,License:r.license,"License source":r.license_source,
  Tasks:r.topics,Formats:m.formats,Examples:r.examples,"Collection hours":r.collection_hours,
  "Model card result":r.performance,"Hardware note":r.hardware,"Base models":m.base_models,
  "Link check":r.link.status+" · "+(r.link.checked?.slice(0,10)||"not yet checked"),
  Evidence:r.signals,Authors:m.authors,Publisher:m.owner||m.publisher,Venue:m.venue,
  Script:r.scripts,"Size range":m.size_ranges,"Language match":r.evidence,Notes:r.flags};
}
function syncSelection(){
 $("compare").hidden=!selected.size;
 $("compare").textContent="Compare ("+selected.size+"/3)";
 document.querySelectorAll("article input").forEach(box=>{
  const chosen=selected.has(records[box.value]);
  box.checked=chosen;box.disabled=!chosen&&selected.size>=3;
 });
}
function card(r){
 const el=node("article");
 const title=resourceLink(r,r.title+"\u00a0↗");
 const pick=node("label"," Compare");
 const box=node("input");
 box.type="checkbox";box.value=r.index;
 box.setAttribute("aria-label","Compare "+r.title);
 box.onchange=()=>{if(box.checked)selected.add(r);else selected.delete(r);syncSelection();};
 pick.prepend(box);
 const top=node("div");
 top.append(node("small",cap(r.language)+" · "+cap(r.type)),pick);
 const details=node("details");
 details.append(node("summary","Details"));
 if(r.summary)details.append(node("p",r.summary));
 for(const [k,v] of Object.entries(fields(r))){
  if(!list(v))continue;
  const line=node("div");line.append(node("strong",k+" "),document.createTextNode(list(v)));details.append(line);
 }
 el.append(top,title,node("small",[r.date||"Undated",r.license||"License unspecified"].join(" · ")),
  node("div",[...r.topics.slice(0,2),...(r.metadata.formats||[]).slice(0,2),r.examples&&num(r.examples)+" rows",r.collection_hours&&r.collection_hours+" h total"].filter(Boolean).join(" · ")),
  node("small",new URL(r.url).hostname),details);
 return el;
}
$("compare").onclick=()=>{
 const table=node("table"),tr=node("tr");
 tr.append(node("th","Resource"));
 for(const r of selected){
  const th=node("th");th.append(resourceLink(r,r.title));tr.append(th);
 }
 table.append(tr);
 for(const k of Object.keys(fields([...selected][0]))){
  const row=node("tr");row.append(node("th",k));
  for(const r of selected)row.append(node("td",list(fields(r)[k])||"Not reported"));
  table.append(row);
 }
 $("comparison").replaceChildren(table);
 document.querySelector("dialog").showModal();
};
$("close").onclick=()=>document.querySelector("dialog").close();
function render(){
 const terms=value("query").split(/\s+/);
 let rows=records.filter(r=>terms.every(t=>r.search.includes(t))&&
  (!value("collection")||r.language===value("collection"))&&
  (!value("kind")||r.type===value("kind"))&&
  (!value("license")||(value("license")==="listed"?r.license:r.license===value("license")))&&
  (!value("year")||r.year===value("year"))&&
  (!value("size")||r.examples>=Number(value("size")))&&
  (!value("hours")||r.collection_hours>=Number(value("hours")))&&
  (!value("format")||r.metadata.formats?.includes($("format").value))&&
  (!value("signal")||r.signals.includes($("signal").value))&&
  (!value("link")||r.link.status===value("link"))&&
  (!value("task")||r.topics.includes($("task").value)));
 const order=value("sort");
 const score=r=>terms.filter(t=>r.title.toLowerCase().includes(t)).length*10+Number(!!r.license)+Number(!!r.examples)+Number(!!r.summary);
 rows.sort((a,b)=>order==="az"?a.title.localeCompare(b.title):
  (!order&&score(b)-score(a))||Number(!a.date)-Number(!b.date)||
  (order==="old"?1:-1)*String(a.date).localeCompare(String(b.date))||a.title.localeCompare(b.title));
 if(!order&&!value("query")&&!value("collection")){
  const buckets=new Map();
  for(const r of rows){
   if(!buckets.has(r.language))buckets.set(r.language,[]);
   buckets.get(r.language).push(r);
  }
  const mixed=[];
  for(let i=0;mixed.length<rows.length;i++){
   for(const bucket of buckets.values())if(bucket[i])mixed.push(bucket[i]);
  }
  rows=mixed;
 }
 $("progress").textContent=num(rows.length)+" of "+num(records.length)+" entries";
 $("results").replaceChildren(...rows.slice(0,limit).map(card));
 if(!rows.length)$("results").append(node("p","No matches. Try fewer words or reset the filters."));
 $("more").hidden=rows.length<=limit;
 syncSelection();
 const counts={};
 for(const r of rows)counts[r.year||"Unknown"]=(counts[r.year||"Unknown"]||0)+1;
 const chart=$("timeline").querySelector("div");chart.replaceChildren();
 for(const y of Object.keys(counts).sort().reverse()){
  const line=node("div",y+" "),bar=node("meter");
  bar.max=Math.max(...Object.values(counts));bar.value=counts[y];bar.setAttribute("aria-label",y);
  line.append(bar,document.createTextNode(" "+counts[y]));chart.append(line);
 }
}
function monitor(data){
 for(const [lang,h] of Object.entries(data)){
  const el=node("article"),a=h.latest,group=records.filter(r=>r.language===lang);
  const checked=group.filter(r=>r.link.checked);
  const broken=checked.filter(r=>["gone","not found"].includes(r.link.status));
  const late=a && Date.now()-Date.parse(a.updated_at)>36*3600000;
  el.append(anchor(a?.html_url||"https://github.com/"+h.repo+"/actions",cap(lang)+" ↗"),
   node("div",h.stale?"Using previous snapshot":a?(late?"Overdue · ":"")+a.conclusion+" · "+a.updated_at.slice(0,16).replace("T"," "):"History unavailable"),
   node("small",h.scheduled?"Scheduled run · "+h.scheduled.conclusion+" "+h.scheduled.updated_at.slice(0,10):"No scheduled run observed"),
   node("small",checked.length+"/"+group.length+" links checked · "+broken.length+" missing"),
   node("small",checked.filter(r=>r.link.status==="restricted").length+" restricted · "+checked.filter(r=>r.link.status==="reachable").length+" reachable"),
   node("small",group.filter(r=>r.license).length+" licenses listed"));
  $("monitor").append(el);
 }
}
async function get(name){
 const response=await fetch("api/v1/"+name+".json");
 if(!response.ok)throw Error(name);
 return response.json();
}
async function start(){
 const data=await get("resources");
 records=data.resources;
 for(const [index,r] of records.entries()){
  r.index=index;
  r.license=r.license?.toLowerCase();
  if(r.performance)r.signals.push("Model result available");
  if(r.hardware)r.signals.push("Hardware note available");
  r.topics=[...new Set([...r.tasks,...(r.metadata.tasks||[])].map(t=>aliases[t.toLowerCase()]||t))];
  r.search=[r.title,r.language,r.type,r.url,r.tasks,r.topics,r.hardware,r.performance,r.scripts,r.license,r.summary,...Object.values(r.metadata),
   ...Object.keys(aliases).filter(k=>r.topics.includes(aliases[k]))].join(" ").toLowerCase().replaceAll(",", " ");
 }
 for(const [id,read] of Object.entries({collection:r=>r.language,kind:r=>r.type,task:r=>r.topics,
  format:r=>r.metadata.formats||[],license:r=>r.license,year:r=>r.year,signal:r=>r.signals,link:r=>r.link.status})){
  options(id,records.flatMap(read));
 }
 for(const c of controls)c.oninput=()=>{limit=9;render();};
 $("reset").onclick=()=>{for(const c of controls)c.value="";selected.clear();limit=9;render();$("query").focus();};
 $("more").onclick=()=>{limit+=12;render();};
 document.querySelectorAll("#quick button").forEach(b=>b.onclick=()=>{$("query").value=b.textContent;$("query").oninput();});
 for(const link of document.querySelectorAll("[data-lang]")){
  link.querySelector("span").textContent=records.filter(r=>r.language===link.dataset.lang).length+" entries";
 }
 const ps=records.filter(r=>r.language==="pashto");
 $("total").textContent=ps.length;
 $("papers").textContent=ps.filter(r=>r.type==="paper").length;
 $("tech").textContent=ps.length-Number($("papers").textContent);
 $("stats").hidden=false;
 $("status").textContent="Independent Pashto catalog";
 $("updated").textContent="Index refreshed "+data.generated.slice(0,16).replace("T"," ")+" UTC";
 render();
 get("health").then(monitor).catch(()=>$("monitor").textContent="Run history unavailable.");
 get("studies").then(studies=>{
  for(const study of Object.values(studies)){
   $("studies").append(anchor(study.url,study.dataset+" ↗"));
   for(const r of study.results)$("studies").append(node("div",r.model+" · WER "+r.wer+"% · CER "+r.cer+"%"));
  }
 }).catch(()=>$("studies").append("Study data unavailable."));
}
start().catch(e=>{console.error(e);$("progress").textContent="Index unavailable. Open a language catalog below.";});
