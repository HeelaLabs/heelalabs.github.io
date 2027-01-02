(() => {
 const siteToken = "e26ff94d58ce4b2a8ad038754bad5f81";
 const endpoint = "";
 if (location.origin !== "https://heelalabs.github.io" ||
     navigator.globalPrivacyControl || navigator.doNotTrack === "1") return;

 if (siteToken) {
   const beacon = document.createElement("script");
   beacon.type = "module";
   beacon.src = "https://static.cloudflareinsights.com/beacon.min.js";
   beacon.dataset.cfBeacon = JSON.stringify({token: siteToken});
   document.head.append(beacon);
 }
 if (!endpoint) return;

 function report(event, language, resource = "") {
   if (!language) return;
   navigator.sendBeacon(endpoint, JSON.stringify({event, language, resource}));
 }

 document.getElementById("collection").addEventListener("change", e => {
   report("filter", e.target.value);
 });
 function follow(e) {
   if (e.defaultPrevented || e.button > 1) return;
   const link = e.target.closest("a[href]");
   if (!link) return;
   if (link.dataset.lang) report("catalog", link.dataset.lang);
   if (link.dataset.resourceLanguage) {
     const url = new URL(link.href);
     report("resource", link.dataset.resourceLanguage, url.origin + url.pathname);
   }
 }
 document.addEventListener("click", follow);
 document.addEventListener("auxclick", follow);
})();
