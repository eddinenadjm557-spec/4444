import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");
const htmlPath = join(root, "index.html");

if (!existsSync(htmlPath)) {
  throw new Error("index.html is missing; cannot build the SOVARION web bundle.");
}

const html = readFileSync(htmlPath, "utf8");
const localAssets = new Set();

for (const match of html.matchAll(/(?:src|href)=["']([^"']+)["']/g)) {
  const asset = match[1];
  if (/^(?:https?:|data:|#|\/\/)/i.test(asset)) continue;
  if (asset.startsWith("mailto:") || asset.startsWith("tel:")) continue;
  localAssets.add(asset.split(/[?#]/, 1)[0]);
}

rmSync(dist, { recursive: true, force: true });
mkdirSync(dist, { recursive: true });
copyFileSync(htmlPath, join(dist, "index.html"));

for (const asset of localAssets) {
  const source = join(root, asset);
  const destination = join(dist, asset);
  if (!existsSync(source)) {
    throw new Error(`Referenced local asset is missing: ${asset}`);
  }
  mkdirSync(dirname(destination), { recursive: true });
  copyFileSync(source, destination);
}

console.log(`Built SOVARION web bundle in dist/ with ${localAssets.size} local assets.`);
