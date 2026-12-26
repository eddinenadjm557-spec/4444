import { readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const excluded = new Set(["node_modules", "dist", ".git", "android"]);
const files = [];

function walk(directory) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (!excluded.has(entry.name)) walk(join(directory, entry.name));
    } else if (entry.isFile() && /\.(?:js|mjs|cjs)$/.test(entry.name)) {
      files.push(join(directory, entry.name));
    }
  }
}

walk(root);
files.sort();
const failures = [];
for (const file of files) {
  const result = spawnSync(process.execPath, ["--check", file], { stdio: "inherit" });
  if (result.error || result.status !== 0) failures.push(file);
}
if (failures.length) {
  console.error("JavaScript syntax check failed:", failures.map(file => file.replace(root + "/", "")).join(", "));
  process.exit(1);
}
console.log(`JavaScript syntax check passed for ${files.length} JavaScript/ES module files.`);
