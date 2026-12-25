export const apiPrefix = "/api/pexels/";
const apiRoute = /^v1\/(?:search|curated|photos\/\d+|videos\/(?:search|popular|videos\/\d+)|collections\/(?:featured|[a-zA-Z0-9_-]+))$/;

export function respond(response, status, error) {
  response.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  response.end(JSON.stringify({ error }));
}

export async function proxyPexels(url, response) {
  const route = url.pathname.slice(apiPrefix.length);
  if (!apiRoute.test(route)) return respond(response, 404, "Unknown Pexels endpoint.");

  const key = process.env.PEXELS_API_KEY;
  if (!key) return respond(response, 503, "Set PEXELS_API_KEY on the Pixstock server.");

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
