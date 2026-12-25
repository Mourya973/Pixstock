import { apiPrefix, proxyPexels, respond } from "../pexels.mjs";

export default function handler(request, response) {
  if (request.method !== "GET") {
    return respond(response, 405, "Method not allowed.");
  }

  const url = new URL(request.url, "http://localhost");
  if (url.pathname === "/api/pexels") {
    url.pathname = apiPrefix + (url.searchParams.get("__pexels_route") ?? "");
    url.searchParams.delete("__pexels_route");
  }
  return proxyPexels(url, response);
}
