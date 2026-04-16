import { cp, mkdir, rm } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const scriptDir = dirname(fileURLToPath(import.meta.url));
const rootDir = resolve(scriptDir, "..");
const generatedPublicDir = resolve(rootDir, "public", "src");

const copies = [
  {
    from: resolve(rootDir, "src", "assets"),
    to: resolve(generatedPublicDir, "assets"),
  },
  {
    from: resolve(rootDir, "src", "products.json"),
    to: resolve(generatedPublicDir, "products.json"),
  },
];

await rm(generatedPublicDir, { recursive: true, force: true });

for (const { from, to } of copies) {
  await mkdir(dirname(to), { recursive: true });
  await cp(from, to, { recursive: true, force: true });
}

console.log("Prepared public/src deployment assets.");
