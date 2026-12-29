"use strict";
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
  document.getElementById("status").textContent = (copy?.catalog ?? "Pashto catalog") + " · " + date;
  document.getElementById("stats").hidden = false;
}
counts().catch(() => {
  document.getElementById("status").textContent = copy?.offline ?? "Live counts unavailable. Visit the Pashto hub for the latest records.";
});
