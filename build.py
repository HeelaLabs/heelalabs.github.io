"""Read-only aggregation. Run from the site root with Python 3.11+."""
import csv, json, os, re, time, hashlib
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
from pathlib import Path
from urllib.request import Request, urlopen
from urllib.error import HTTPError
from urllib.parse import urlsplit

OUT=Path("api/v1")
LANGS="pashto punjabi sindhi saraiki urdu balochi".split()
PS="https://musawer1214.github.io/pashto-language-resources/"
NOW=datetime.now(timezone.utc).isoformat(timespec="seconds")
ALLOWED={"github.com","huggingface.co","doi.org","www.kaggle.com","arxiv.org","aclanthology.org","zenodo.org","www.isca-archive.org","datacollective.mozillafoundation.org","catalog.ldc.upenn.edu"}

def get(url,raw=False):
    headers={"User-Agent":"HeelaLabs-Catalog/2 (+https://github.com/HeelaLabs)"}
    if url.startswith("https://api.github.com/") and os.getenv("GH_TOKEN"):
        headers["Authorization"]="Bearer "+os.environ["GH_TOKEN"]
    for i in range(3):
        try:
            with urlopen(Request(url,headers=headers),timeout=15) as r:
                return r.read(150000).decode(errors="replace") if raw else json.load(r)
        except (ValueError,OSError):
            if i==2: raise
            time.sleep(2**i)

def load(name,default):
    p=OUT/name
    return json.loads(p.read_text(encoding="utf8")) if p.exists() else default

def save(name,value):
    (OUT/name).write_text(json.dumps(value,ensure_ascii=False,separators=(",",":"))+"\n",encoding="utf8")

def collect(lang):
    ps=lang=="pashto"
    repo="Musawer1214/pashto-language-resources" if ps else "HeelaLabs/"+lang+"-language-resources"
    urls=[PS+k+"/resources.json" for k in ("search","papers")] if ps else ["https://heelalabs.github.io/"+lang+"-language-resources/resources.json"]
    data=[get(u) for u in urls]
    if ps and data[0]["generated_on"]!=data[1]["generated_on"]: raise ValueError("mixed Pashto versions")
    rows=[]
    for d in data:
        if d.get("language",lang).lower() not in (lang,"ps") or not d["resources"] or d["count"]!=len(d["resources"]):
            raise ValueError("invalid index")
        for r in d["resources"]:
            if urlsplit(r["url"]).scheme not in ("https","http") or not r["title"]:raise ValueError("invalid entry")
            m=r.get("metadata",{})
            typ=r.get("type") or r["category"]
            rows.append(dict(language=lang,type=typ,title=r["title"],url=r["url"],metadata=m,
                date=r.get("date") or m.get("published") or m.get("created"),license=r.get("license"),
                tasks=r.get("tasks",[]),scripts=r.get("scripts",[]),summary=r.get("summary") or m.get("description"),
                evidence=r.get("evidence") or r.get("evidence_text"),flags=r.get("quality_flags",[])))
    health={"repo":repo,"read":NOW,"count":len(rows)}
    try:
        runs=get("https://api.github.com/repos/"+repo+"/actions/runs?per_page=60")["workflow_runs"]
        runs=[r for r in runs if r["name"]==("Resource Sync" if ps else "Daily catalog") and r["status"]=="completed"]
        for key,items in [("latest",runs),("scheduled",[r for r in runs if r["event"]=="schedule"])]:
            if items:health[key]={k:items[0][k] for k in ("updated_at","event","conclusion","html_url")}
    except (OSError,KeyError,ValueError):health["history_error"]=True
    return rows,health

def check(url,method="HEAD"):
    status="unknown"
    try:
        with urlopen(Request(url,method=method,headers={"User-Agent":"HeelaLabs-Catalog/2"}),timeout=7):
            status="reachable"
    except HTTPError as e:
        if method=="HEAD" and e.code in (404,405,410,501):
            return check(url,"GET")
        status={404:"not found",410:"gone",401:"restricted",403:"restricted",429:"rate limited"}.get(e.code,"unconfirmed")
    except (ValueError,OSError):pass
    return url,dict(status=status,checked=NOW)

def github_license(url):
    try:
        result=get("https://api.github.com/repos/"+url.split("github.com/",1)[1])
        spdx=(result.get("license") or {}).get("spdx_id")
        if spdx and spdx not in ("NOASSERTION","NONE"):
            return url,{"checked":NOW,"license":spdx}
    except (ValueError,OSError):
        pass
    return url,{"checked":NOW}

def hydrate(url):
    result={"checked":NOW}
    try:
        text=get(url+"/raw/main/README.md",True)
        for line in text.splitlines():
            line=line.strip(" *#|-\t")
            if not 5<len(line)<240:continue
            if "|" not in line and re.search(r"\b(?:requires?|minimum|at least|recommended|needs?)\b",line,re.I) and re.search(r"\b(?:VRAM|GPU|RAM|CUDA)\b",line,re.I):
                result.setdefault("hardware",line)
            if re.search(r"\b(?:WER|CER|BLEU|F1|accuracy)\b.{0,24}\d+\.\d+",line,re.I):
                result.setdefault("performance",line)
            if re.fullmatch(r"license: [a-z0-9.-]+",line) and line.split()[1] not in ("other","unknown"):
                result.setdefault("license",line.split()[1])
    except OSError:result["failed"]=True
    return url,result

def gather():
    OUT.mkdir(parents=True,exist_ok=True)
    records=[]
    health={}
    old=load("resources.json",{}).get("resources",[])
    with ThreadPoolExecutor(5) as pool:
        jobs={l:pool.submit(collect,l) for l in LANGS}
        for lang,f in jobs.items():
            try:rows,h=f.result()
            except Exception as exc:
                print("::warning::",lang,exc)
                rows=[r for r in old if r["language"]==lang]
                if not rows:raise
                h=load("health.json",{})[lang]
                h["stale"]=True
            records.extend(rows)
            health[lang]=h
        urls=sorted({r["url"] for r in records if urlsplit(r["url"]).netloc in ALLOWED})
        checks=load("links.json",{})
        queue=sorted(urls,key=lambda u:(checks.get(u,{}).get("checked",""),hashlib.sha256(u.encode()).digest()))
        checks.update(pool.map(check,queue[:100]))
        save("links.json",{u:checks[u] for u in urls if u in checks})
        cards=load("cards.json",{})
        targets=[u for u in urls if re.fullmatch(r"https://huggingface.co/(?:datasets/)?[\w.-]+/[\w.-]+",u)]
        targets.sort(key=lambda u:(cards.get(u,{}).get("checked",""),"datasets/" in u))
        cards.update(pool.map(hydrate,targets[:48]))
        licenses=load("licenses.json",{})
        repos={r["url"] for r in records if not r.get("license") and re.fullmatch(
            r"https://github.com/[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+",r["url"])}
        missing=sorted(repos,key=lambda u:licenses.get(u,{}).get("checked",""))
        licenses.update(pool.map(github_license,missing[:12]))
        save("licenses.json",{u:licenses[u] for u in sorted(repos) if u in licenses})
        save("cards.json",{u:cards[u] for u in targets if u in cards})
    for l,h in health.items():
        if h.get("stale") or h.get("history_error") or h.get("latest",{}).get("conclusion")!="success":
            print("::warning::Check catalog health for "+l)
    save("health.json",health)
    save("resources.json",dict(generated=NOW,resources=records))
    try:
        save("studies.json",get(PS+"comparisons.json"))
    except (ValueError,OSError):
        if not (OUT/"studies.json").exists():raise
        print("::warning::Kept prior study results")


def key(r):
    return re.sub(r"[\W_]+"," ",r["title"].casefold()).strip()

def enrich():
    data=load("resources.json",{})
    rows=data["resources"]
    links=load("links.json",{})
    cards=load("cards.json",{})
    licenses=load("licenses.json",{})
    titles=Counter(key(r) for r in rows)
    urls=Counter(r["url"].lower().rstrip("/") for r in rows)
    for r in rows:
        m=r["metadata"]
        u=r["url"]
        card=cards.get(u,{})
        r["link"]=links.get(u,{"status":"pending"})
        license=r.get("license")
        if str(license).lower() in ("none","unknown","other","unspecified","noassertion",""):
            r["license"]=card.get("license") or licenses.get(u,{}).get("license")
            if r["license"]:r["license_source"]="GitHub SPDX" if u in licenses else "Publisher README"
        r["signals"]=[]
        if r["license"]:
            r["license"]=r["license"].strip().lower()
            r["signals"].append("License listed")
        if r.get("evidence"):r["signals"].append("Language evidence")
        if r["link"]["status"]=="reachable":r["signals"].append("Link responded")
        if urls[u.lower().rstrip("/")]>1:r["signals"].append("Shared URL")
        if titles[key(r)]>1:r["signals"].append("Similar title")
        if m.get("base_models"):r["signals"].append("Base model listed")
        if re.search(r"\b(subset|derived|preprocessed|fine.tuned|quantized|lora|gguf)\b",key(r)):
            r["signals"].append("Possible derivative")
        if r["type"]=="dataset":
            r["examples"]=m.get("examples") or m.get("rows")
            match=re.search(r"([\d,]+(?:\.\d+)?)\s*(?:hours?|hrs?)\b",r["title"]+" "+(r.get("summary") or ""),re.I)
            if match:r["collection_hours"]=float(match[1].replace(",",""))
        if r["type"]=="model":
            for field in ("hardware","performance"):
                if card.get(field) and "|" not in card[field] and (field!="hardware" or ("|" not in card[field] and re.search(r"\d",card[field]))):
                    r[field]=card[field]
                else:r.pop(field,None)
        r["year"]=str(r["date"])[:4] if r.get("date") else ""
    data["count"]=len(rows)
    save("resources.json",data)
    fields="language type title url date license tasks scripts examples collection_hours performance hardware signals".split()
    with (OUT/"resources.csv").open("w",encoding="utf-8-sig",newline="") as f:
        writer=csv.writer(f,lineterminator=chr(10))
        writer.writerow(fields)
        for r in rows:
            line=[]
            for field in fields:
                val=r.get(field)
                text=" | ".join(map(str,val)) if isinstance(val,list) else str(val or "")
                line.append("'"+text if text.lstrip().startswith(("=","+","-","@")) else text)
            writer.writerow(line)

if __name__=="__main__":
    gather()
    enrich()
