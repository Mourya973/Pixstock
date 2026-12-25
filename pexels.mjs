import { readSampleCatalog } from "./sample-catalog.mjs";

export const apiPrefix = "/api/pexels/";
const apiRoute = /^v1\/(?:search|curated|photos\/(?:\d+|sample-[a-z0-9-]+)|videos\/(?:search|popular|videos\/(?:\d+|sample-[a-z0-9-]+))|collections\/(?:featured|[a-zA-Z0-9_-]+))$/;

export function respond(response, status, error) {
  response.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  response.end(JSON.stringify({ error }));
}

export async function proxyPexels(url, response) {
  const route = url.pathname.slice(apiPrefix.length);
  if (!apiRoute.test(route)) return respond(response, 404, "Unknown Pexels endpoint.");

  const key = process.env.PEXELS_API_KEY;
  if (!key || route.split("/").at(-1).startsWith("sample-")) {
    const data = readSampleCatalog(route, url.searchParams);
    if (!data) return respond(response, 404, "Item not found in the sample library.");
    response.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
    response.end(JSON.stringify(data));
    return;
  }

  try {
    const upstream = await fetch(`https://api.pexels.com/${route}${url.search}`, {
      headers: { Authorization: key },
      redirect: "error",
      signal: AbortSignal.timeout(10_000),
    });

    if (!upstream.ok) {
      await upstream.body?.cancel();
      return respond(response, upstream.status, "Pexels rejected the request.");
    }

    const data = await upstream.json();
    response.writeHead(upstream.status, { "Content-Type": "application/json; charset=utf-8" });
    response.end(JSON.stringify(data));
  } catch {
    respond(response, 502, "Could not reach Pexels.");
  }
}
