import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";
import worker from "./worker.mjs";

const origin = "https://heelalabs.github.io";
const endpoint = "https://example.invalid";
const script = readFileSync(new URL("../analytics.js", import.meta.url), "utf8")
  .replace(/siteToken = ".*"/, 'siteToken = "test"')
  .replace(/endpoint = ".*"/, 'endpoint = "' + endpoint + '"');
const events = [];
const listeners = {};
const document = {
  createElement: () => ({dataset: {}}),
  head: {append: tag => assert.equal(JSON.parse(tag.dataset.cfBeacon).token, "test")},
  getElementById: () => document,
  addEventListener: (name, fn) => { listeners[name] = fn; }
};
const navigator = {sendBeacon: (url, body) => {
  assert.equal(url, endpoint);
  events.push(body);
}};
vm.runInNewContext(script, {document, navigator, location: {origin}, URL});
listeners.change({target: {value: "urdu"}});
listeners.change({target: {value: ""}});
const click = dataset => ({
  button: 0,
  target: {closest: () => ({dataset, href: "https://example.org/paper?q=private#part"})}
});
listeners.click(click({lang: "sindhi"}));
listeners.click(click({}));
listeners.auxclick({...click({resourceLanguage: "pashto"}), button: 1});
const saved = [];
const env = {EVENTS: {writeDataPoint: point => saved.push(point.blobs)}};
async function post(body, source = origin) {
  return (await worker.fetch(new Request(endpoint, {
    method: "POST", headers: {Origin: source}, body
  }), env)).status;
}
for (const body of events) assert.equal(await post(body), 204);
assert.equal(await post(events[0], endpoint), 403);
assert.equal(await post("bad"), 400);
assert.equal(await post('{"event":"filter","language":"unknown","resource":""}'), 400);
assert.deepEqual(saved, [
  ["filter", "urdu", ""], ["catalog", "sindhi", ""],
  ["resource", "pashto", "https://example.org/paper"]
]);
for (const privacy of [{globalPrivacyControl: true}, {doNotTrack: "1"}]) {
  vm.runInNewContext(script, {navigator: privacy, location: {origin}});
}
