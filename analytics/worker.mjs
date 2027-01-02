const languages = new Set(["pashto", "punjabi", "sindhi", "saraiki", "urdu", "balochi"]);

export default {
  async fetch(request, env) {
    if (request.method !== "POST" || request.headers.get("Origin") !== "https://heelalabs.github.io") {
      return new Response(null, {status: 403});
    }
    const body = await request.text();
    if (body.length > 2048) return new Response(null, {status: 413});
    let data;
    try {
      data = JSON.parse(body);
    } catch {
      return new Response(null, {status: 400});
    }
    const {event, language, resource} = data || {};
    const valid = event === "resource"
      ? typeof resource === "string" && /^https?:\/\/[^/?#@\s]+\/[^?#\s]*$/.test(resource)
      : ["filter", "catalog"].includes(event) && resource === "";
    if (!languages.has(language) || !valid) return new Response(null, {status: 400});
    env.EVENTS.writeDataPoint({blobs: [event, language, resource]});
    return new Response(null, {status: 204});
  }
};
