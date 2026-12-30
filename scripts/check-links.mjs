#!/usr/bin/env node
// Check that relative links in all Markdown files point to existing files.
// Used by `make links` / `make ci`.

import { readdirSync, readFileSync, existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");

function walk(dir, out = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === ".git" || entry.name === "node_modules") continue;
    const p = join(dir, entry.name);
    if (entry.isDirectory()) walk(p, out);
    else if (entry.isFile() && entry.name.endsWith(".md")) out.push(p);
  }
  return out;
}

const linkRe = /!?\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;
let files = 0;
let links = 0;
let failed = false;

for (const file of walk(root)) {
  files++;
  const rel = file.slice(root.length + 1);
  const lines = readFileSync(file, "utf8").split("\n");
  let inFence = false;

  lines.forEach((rawLine, idx) => {
    if (/^\s*```/.test(rawLine)) {
      inFence = !inFence;
      return;
    }
    if (inFence) return;

    const line = rawLine.replace(/`[^`]*`/g, "");
    for (const m of line.matchAll(linkRe)) {
      const target = m[1];
      if (/^(https?:|mailto:|#)/.test(target)) continue;
      const [pathPart] = target.split("#");
      if (!pathPart) continue;
      links++;
      const resolved = resolve(dirname(file), decodeURIComponent(pathPart));
      if (!existsSync(resolved)) {
        failed = true;
        console.error(`${rel}:${idx + 1}: missing link target ${target}`);
      }
    }
  });
}

if (failed) process.exit(1);
console.log(`check-links: OK (${links} relative links in ${files} Markdown files)`);
