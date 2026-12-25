import { cp, mkdir } from "node:fs/promises";

const output = new URL("./dist/", import.meta.url);
await mkdir(output, { recursive: true });
for (const path of ["index.html", "favicon.svg", "assets", "css", "js", "pages"]) {
  await cp(new URL(path, import.meta.url), new URL(path, output), { recursive: true });
}
