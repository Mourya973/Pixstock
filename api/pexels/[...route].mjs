import { proxyPexels, respond } from "../../pexels.mjs";

export default function handler(request, response) {
  if (request.method !== "GET") {
    return respond(response, 405, "Method not allowed.");
  }

  return proxyPexels(new URL(request.url, "http://localhost"), response);
}
