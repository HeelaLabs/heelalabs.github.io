"use strict";
const locale = "en-GB";
const hub = "https://musawer1214.github.io/pashto-language-resources/";
async function index(section) {
  const response = await fetch(hub + section + "/resources.json", {
    credentials: "omit", signal: AbortSignal.timeout(10000)
  });
  if (!response.ok) throw Error("Unavailable");
  const data = await response.json();
  if (!Array.isArray(data.resources) || data.resources.length !== data.count ||
      !/^\d{4}-\d{2}-\d{2}T/.test(data.generated_on)) throw Error("Invalid catalog");
  return data;
}
async function counts() {
  const [tech, papers] = await Promise.all([index("search"), index("papers")]);
  if (tech.generated_on !== papers.generated_on) throw Error("Update in progress");
  const total = tech.count + papers.count;
  if (new Set([...tech.resources,...papers.resources].map(r=>r.id)).size !== total) throw Error("Duplicate records");
  const date = new Intl.DateTimeFormat(locale,{dateStyle:"long",timeZone:"UTC"}).format(new Date(tech.generated_on));
  for (const [key,value] of Object.entries({total,tech:tech.count,papers:papers.count})) {
    document.getElementById(key).textContent = value.toLocaleString(locale);
  }
  document.getElementById("status").textContent = "Pashto catalog" + " Â· " + date;
  document.getElementById("stats").hidden = false;
  return [...tech.resources, ...papers.resources].map(r=>({
    ...r, type:r.category, date:r.metadata?.published || r.metadata?.created
  }));
}

const byId = id=>document.getElementById(id);
const links = [...document.querySelectorAll(".directory a")];
const types = ["Dataset","Model","Paper","Software","Tool","Benchmark","Project"];
const query = byId("query"), collection = byId("collection"), kind = byId("kind");
const results = byId("results"), more = byId("more");
const format = n=>n.toLocaleString(locale);
const rows = [], missing = [];
let limit = 12;
for (const type of types) kind.add(new Option(type,type.toLowerCase()));
function element(tag,text){
  const el = document.createElement(tag);
  el.textContent = text;
  return el;
}
function render(){
  const terms = query.value.trim().toLowerCase().split(/\s+/);
  const matches = rows.filter(r=>(!collection.value || r.language===collection.value) &&
    (!kind.value || r.type===kind.value) && terms.every(term=>r.search.includes(term)));
  const warning = missing.length ? " · Unavailable: "+missing.join(", ") : "";
  byId("progress").textContent = format(matches.length)+" of "+format(rows.length)+" entries"+warning;
  results.replaceChildren();
  for (const r of matches.slice(0,limit)){
    const card = document.createElement("article");
    const title = element("a",r.title);
    title.href = r.url;
    title.dir = "auto";
    card.append(element("small",r.language+" · "+r.type),title,
      element("small",[r.date,new URL(r.url).hostname,r.license].filter(Boolean).join(" · ")));
    results.append(card);
  }
  more.hidden = limit >= matches.length;
}
async function loadCatalog(link){
  const slug = link.dataset.lang;
  const language = slug[0].toUpperCase()+slug.slice(1);
  const label = link.querySelector("span");
  const option = new Option(language,language);
  collection.add(option);
  try {
    let records;
    if(slug==="pashto") records = await counts();
    else {
      const response = await fetch(link.href+"resources.json",{signal:AbortSignal.timeout(15000)});
      if(!response.ok) throw Error("Unavailable");
      const data = await response.json();
      if(data.language!==slug || !Array.isArray(data.resources) || data.resources.length!==data.count)
        throw Error("Invalid index");
      records = data.resources;
    }
    const valid = records.filter(r=>r?.title && URL.canParse(r.url) && /^https?:\/\//i.test(r.url));
    if(!valid.length) throw Error("No entries");
    for(const r of valid){
      rows.push({...r,language,search:[language,r.type,r.title,r.url,r.license].join(" ").toLowerCase()});
    }
    label.textContent = format(valid.length)+" entries";
  } catch {
    missing.push(language);
    label.textContent = "Open catalog · index unavailable";
    option.disabled = true;
    if(slug==="pashto") byId("status").textContent = "Live counts unavailable. Visit the Pashto hub for the latest records.";
  }
}
for(const field of [query,collection,kind]) field.oninput=()=>{limit=12;render();};
byId("reset").onclick=()=>{query.value=collection.value=kind.value="";limit=12;render();query.focus();};
more.onclick=()=>{limit+=12;render();};
Promise.all(links.map(loadCatalog)).then(()=>{
  rows.sort((a,b)=>String(b.date||"").localeCompare(String(a.date||"")) || a.title.localeCompare(b.title));
  render();
});
