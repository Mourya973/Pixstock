import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { createServer } from "node:http";
import { extname } from "node:path";
import { pipeline } from "node:stream/promises";

const apiPrefix = "/api/pexels/";
const apiRoute = /^v1\/(?:search|curated|photos\/\d+|videos\/(?:search|popular|videos\/\d+)|collections\/(?:featured|[a-zA-Z0-9_-]+))$/;
const staticRoute = /^\/(?:index\.html|favicon\.svg|(?:assets|css|js|pages)\/(?:[\w-]+\/)*[\w-]+\.(?:html|css|js|svg|jpg|mp4))$/;
const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
  ".jpg": "image/jpeg",
  ".mp4": "video/mp4",
};

function respond(response, status, error) {
  response.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  response.end(JSON.stringify({ error }));
}

async function proxyPexels(url, response) {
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

async function serveFile(pathname, request, response) {
  const path = pathname === "/" ? "/index.html" : pathname;
  if (!staticRoute.test(path)) return respond(response, 404, "File not found.");

  const file = new URL(`.${path}`, import.meta.url);
  const info = await stat(file).catch(() => null);
  if (!info?.isFile()) return respond(response, 404, "File not found.");

  const contentType = mimeTypes[extname(path)];
  const range = contentType === "video/mp4"
    ? /^bytes=(\d*)-(\d*)$/.exec(request.headers?.range ?? "")
    : null;
  let streamOptions;
  if (range && (range[1] || range[2])) {
    const start = range[1] ? Number(range[1]) : Math.max(0, info.size - Number(range[2]));
    const end = range[1] && range[2]
      ? Math.min(Number(range[2]), info.size - 1)
      : info.size - 1;
    if (start > end) {
      response.writeHead(416, { "Content-Range": `bytes */${info.size}` });
      response.end();
      return;
    }
    streamOptions = { start, end };
  }

  const headers = {
    "Content-Type": contentType,
    "Content-Length": streamOptions ? streamOptions.end - streamOptions.start + 1 : info.size,
  };
  if (contentType === "video/mp4") headers["Accept-Ranges"] = "bytes";
  if (streamOptions) {
    headers["Content-Range"] = `bytes ${streamOptions.start}-${streamOptions.end}/${info.size}`;
  }
  response.writeHead(streamOptions ? 206 : 200, headers);
  if (request.method === "HEAD") {
    response.end();
    return;
  }

  await pipeline(createReadStream(file, streamOptions), response);
}

export const server = createServer(async (request, response) => {
  try {
    const url = new URL(request.url, "http://localhost");
    if (request.method === "GET" && url.pathname.startsWith(apiPrefix)) {
      await proxyPexels(url, response);
    } else if (request.method === "GET" || request.method === "HEAD") {
      await serveFile(url.pathname, request, response);
    } else {
      respond(response, 405, "Method not allowed.");
    }
  } catch {
    if (!response.headersSent && !response.destroyed) respond(response, 500, "Request failed.");
    else response.destroy();
  }
});

server.listen(Number(process.env.PORT ?? 3000), process.env.HOST ?? "127.0.0.1", () => {
  console.log(`Pixstock listening on port ${server.address().port}`);
});
