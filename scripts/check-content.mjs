#!/usr/bin/env node
// Structural checks for the repo's Markdown files.
// Used by `make content-check` / `make ci`.
//
// Checks:
//   - code fences are balanced and closing fences are bare
//   - opening fences declare a language (````go````, ````sh````, ...)
//   - no HTML tags or HTML entities inside fenced code blocks
//   - no invisible characters (ZWJ, BOM, directional marks)
//   - every Markdown file ends with a newline

import { readdirSync, readFileSync } from "node:fs";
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

const fenceRe = /^(\s*)```(.*)$/;
const htmlTagRe = /<\/?(?:code|pre|p|h[1-6]|ul|ol|li|b|i|span|div|br|a|strong|em)\b[^>]*>/i;
const entityRe = /&(?:lt|gt|amp|quot|apos|#\d+|#x[0-9a-f]+);/i;
// ZWNJ (U+200C) is legitimate in Persian; these are not.
const invisibleRe = /[\u200d\u200e\u200f\ufeff]/;

const problems = [];
let files = 0;

for (const file of walk(root)) {
  files++;
  const rel = file.slice(root.length + 1);
  const text = readFileSync(file, "utf8");
  const lines = text.split("\n");
  let inFence = false;
  let openLine = 0;

  lines.forEach((line, i) => {
    const n = i + 1;
    const fence = line.match(fenceRe);
    if (fence) {
      if (!inFence) {
        inFence = true;
        openLine = n;
        if (fence[2].trim() === "") {
          problems.push(`${rel}:${n}: opening code fence has no language`);
        }
      } else {
        if (fence[2].trim() !== "") {
          problems.push(`${rel}:${n}: closing code fence must be a bare \`\`\``);
        }
        inFence = false;
      }
      return;
    }

    if (inFence) {
      if (htmlTagRe.test(line)) {
        problems.push(`${rel}:${n}: HTML tag inside code block: ${line.trim()}`);
      }
      const ent = line.match(entityRe);
      if (ent) {
        problems.push(`${rel}:${n}: HTML entity ${ent[0]} inside code block: ${line.trim()}`);
      }
    }

    if (invisibleRe.test(line)) {
      problems.push(`${rel}:${n}: invisible character (ZWJ/BOM/directional mark)`);
    }
  });

  if (inFence) {
    problems.push(`${rel}:${openLine}: unclosed code fence`);
  }
  if (!text.endsWith("\n")) {
    problems.push(`${rel}: file does not end with a newline`);
  }
}

if (problems.length) {
  for (const p of problems) console.error(p);
  console.error(`check-content: ${problems.length} problem(s) in ${files} Markdown files`);
  process.exit(1);
}
console.log(`check-content: OK (${files} Markdown files)`);
