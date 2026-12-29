"use strict";
const translations = {
  ps: {
    title: "هیله لېبز · د ژبو پرانیستې څېړنه او ټکنالوژي",
    pashto: "پښتو", about: "زموږ په اړه", contribute: "ګډون",
    mission: "د ژبو پرانیستې څېړنه · پاکستان",
    headline: "هره ژبه <em>راتلونکی لري.</em>",
    intro: "موږ له خلکو سره مرسته کوو چې د پاکستان د ژبو لپاره د معلوماتو ټولګې، سافټویر او څېړنې ومومي. پیل مو له خپلې مورنۍ ژبې، پښتو، کړی دی.",
    explore: "زموږ کار وګورئ ↓",
    art: "د غرونو پر سر د هیله ټکی",
    flagship: "زموږ لومړنۍ او مخکښه پروژه",
    project: "د پښتو ژبې سرچینې",
    browse: "په خپلواک لړلیک کې په پښتو، اردو یا انګلیسي لټون وکړئ. اصلي سرچینې وګورئ، جوازونه پرتله کړئ او وګورئ چې هره سرچینه څنګه د پښتو ملاتړ کوي.",
    resources: "سرچینې وګورئ ↗", find: "مقالې ولټوئ ↗", source: "پر ګېټ‌هاب پروژه وګورئ ↗",
    total: "ټولې سرچینې", tech: "تخنیکي سرچینې", papers: "څېړنیزې مقالې",
    fallback: "شمېرې د پښتو سرچینو پر وېبپاڼه شته.",
    catalog: "د پښتو لړلیک", offline: "شمېرې اوس نه ښکاري. د تازه سرچینو لپاره د پښتو وېبپاڼې ته ورشئ.",
    health: "د لړلیک وضعیت وګورئ ↗",
    story: "زموږ کیسه", hope: "هیله، زموږ د نوم مانا",
    history: "هیله د امید په مانا ده. مصور حسین د پاکستان د اورکزیو دی او مورنۍ ژبه یې پښتو ده. ده لومړی د پښتو خورې ورې سرچینې په یوه لړلیک کې راټولې کړې او بیا یې هیله لېبز جوړ کړ.",
    independence: "د پښتو ژبې سرچینو پروژه خپلواکه ده او خپله اداره کېږي. موږ یې له عامه لړلیکونو شمېرې اخلو او لیدونکي نېغ اصلي پروژې ته لېږو.",
    affiliation: "د دواړو پروژو اړیکه ↗",
    check: "یوه سرچینه وڅېړئ",
    example: "د معلوماتو کومه ټولګه ښه پېژنئ؟ راته ووایئ چې څو ساعته پښتو وینا پکې ده، کوم لیکدودونه پکې کارول شوي یا خپروونکي یې جواز چېرته تشریح کړی دی.",
    instructions: "د عامه سرچینې پته او اړونده برخه راولېږئ. په پښتو، اردو یا انګلیسي لیکلی شئ.",
    correct: "تېروتنه سمه کړئ ↗", suggest: "سرچینه وړاندیز کړئ ↗",
    charter: "منشور", governance: "اداري تګلاره", roadmap: "راتلونکی پلان"
  },
  ur: {
    title: "ہیلہ لیبز · زبانوں کی کھلی تحقیق اور ٹیکنالوجی",
    pashto: "پشتو", about: "ہمارے بارے میں", contribute: "حصہ لیں",
    mission: "زبانوں کی کھلی تحقیق · پاکستان",
    headline: "ہر زبان کا <em>مستقبل ہے۔</em>",
    intro: "ہم پاکستان کی زبانوں کے لیے ڈیٹا سیٹ، سافٹ ویئر اور تحقیق تلاش کرنے میں لوگوں کی مدد کرتے ہیں۔ ہم نے اپنی مادری زبان پشتو سے آغاز کیا۔",
    explore: "ہمارا کام دیکھیں ↓",
    art: "پہاڑی سلسلوں کے اوپر پشتو لفظ ہیلہ",
    flagship: "ہمارا پہلا اور مرکزی منصوبہ",
    project: "پشتو زبان کے وسائل",
    browse: "اس آزاد فہرست میں پشتو، اردو یا انگریزی میں تلاش کریں۔ اصل ماخذ دیکھیں، لائسنس کا موازنہ کریں اور معلوم کریں کہ ہر وسیلے میں پشتو کی کیا سہولت ہے۔",
    resources: "وسائل دیکھیں ↗", find: "مقالے تلاش کریں ↗", source: "گٹ ہب پر منصوبہ دیکھیں ↗",
    total: "کل اندراجات", tech: "تکنیکی وسائل", papers: "تحقیقی مقالے",
    fallback: "اعداد و شمار پشتو وسائل کی ویب سائٹ پر دستیاب ہیں۔",
    catalog: "پشتو وسائل کی فہرست", offline: "فی الحال اعداد و شمار دستیاب نہیں ہیں۔ تازہ اندراجات کے لیے پشتو وسائل کی ویب سائٹ دیکھیں۔",
    health: "فہرست کی حالت دیکھیں ↗",
    story: "ہماری کہانی", hope: "پشتو میں امید",
    history: "پشتو میں ہیله کا مطلب امید ہے۔ مصور حسین کا تعلق پاکستان کے ضلع اورکزئی سے ہے اور ان کی مادری زبان پشتو ہے۔ انہوں نے پشتو کے بکھرے ہوئے وسائل ایک فہرست میں جمع کرنے کے بعد ہیلہ لیبز کی بنیاد رکھی۔",
    independence: "پشتو زبان کے وسائل ایک آزاد منصوبہ ہے۔ اس کی ملکیت اور دیکھ بھال اسی کی ٹیم کے پاس ہے۔ ہم اس کی عوامی فہرستوں سے اعداد و شمار لیتے ہیں اور قارئین کو براہ راست اصل منصوبے تک پہنچاتے ہیں۔",
    affiliation: "دونوں منصوبوں کا تعلق ↗",
    check: "ایک وسیلے کی جانچ کریں",
    example: "کسی ڈیٹا سیٹ کو اچھی طرح جانتے ہیں؟ ہمیں بتائیں کہ اس میں کتنے گھنٹے کی پشتو گفتگو ہے، کون سے رسم الخط شامل ہیں یا ناشر نے لائسنس کی وضاحت کہاں کی ہے۔",
    instructions: "عوامی ماخذ کا لنک اور متعلقہ حصہ شامل کریں۔ آپ پشتو، اردو یا انگریزی میں لکھ سکتے ہیں۔",
    correct: "اندراج درست کریں ↗", suggest: "وسیلہ تجویز کریں ↗",
    charter: "منشور", governance: "انتظامی اصول", roadmap: "آئندہ کا منصوبہ"
  }
};
const picker = document.getElementById("language");
const current = new URL(location.href);
let requested = current.searchParams.get("lang");
try { requested ??= localStorage.getItem("heela-lang"); } catch {}
const language = Object.hasOwn(translations, requested) ? requested : "en";
const copy = translations[language];
const locale = language === "en" ? "en-GB" : language + "-PK";
try { localStorage.setItem("heela-lang", language); } catch {}
document.documentElement.lang = language;
document.documentElement.dir = copy ? "rtl" : "ltr";
if (copy) {
  document.title = copy.title;
  document.querySelector(".hero svg").setAttribute("aria-label", copy.art);
  for (const node of document.querySelectorAll("[data-key]")) {
    const key = node.dataset.key;
    if (key === "headline") node.innerHTML = copy.headline;
    else node.textContent = copy[key];
  }
}
for (const link of document.querySelectorAll(".brand, a[href^='https://musawer1214.github.io/']")) {
  const url = new URL(link.href);
  url.searchParams.set("lang", language);
  link.href = url.href;
}
picker.value = language;
picker.hidden = false;
picker.onchange = () => {
  const url = new URL(location.href);
  url.searchParams.set("lang", picker.value);
  location.assign(url);
};
window.addEventListener("pageshow", () => { picker.value = language; });
