#!/usr/bin/env node
// Structural checks for the repo's Markdown files.
// Used by `make content-check` / `make ci`.
//
// Checks:
//   - code fences are balanced and closing fences are bare
//   - opening fences declare a language (````go````, ````sh````, ...)
//   - no HTML tags or HTML entities inside fenced code blocks
//   - no unwanted invisible characters (ZWJ, LRM, BOM); RLM (U+200F) is allowed
//   - Persian Markdown blocks in roadmap/ and history/release/ must begin with RLM
//     (U+200F) after the Markdown marker when they would otherwise resolve LTR
//     (plain Markdown has no dir="rtl")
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

const RLM = "\u200f";
const RTL_RE = /[\u0590-\u05FF\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFC]/u;
const fenceRe = /^(\s*)```(.*)$/;
const htmlTagRe = /<\/?(?:code|pre|p|h[1-6]|ul|ol|li|b|i|span|div|br|a|strong|em)\b[^>]*>/i;
const entityRe = /&(?:lt|gt|amp|quot|apos|#\d+|#x[0-9a-f]+);/i;
// ZWNJ (U+200C) is legitimate in Persian, and RLM (U+200F) is used intentionally
// for RTL direction in plain Markdown. ZWJ, LRM and BOM are not expected here.
const invisibleRe = /[\u200d\u200e\ufeff]/;

const HEAD_RE = /^(#{1,6}\s+)(.*)$/;
const LIST_RE = /^(\s*(?:[-*+]|\d+\.)\s+)(.*)$/;
const QUOTE_RE = /^((?:>\s?)+)(.*)$/;

function blockResolvesLtr(s) {
  for (const ch of s) {
    if (/\p{L}/u.test(ch)) return !RTL_RE.test(ch);
  }
  return true;
}

function isPlainPersianMarkdown(rel) {
  return (
    rel.startsWith("roadmap/") ||
    rel.startsWith("history/release/") ||
    rel.startsWith("tools/") ||
    rel.startsWith("go-command-handbook/") ||
    rel.startsWith("guides/") ||
    (rel.startsWith("go-project-templates/") && rel.endsWith("/README.md"))
  );
}

function checkRtlBlocks(rel, lines) {
  let inFence = false;
  let block = "blank";

  lines.forEach((line, i) => {
    const n = i + 1;
    if (fenceRe.test(line)) {
      inFence = !inFence;
      block = "fence";
      return;
    }
    if (inFence) return;

    if (!line.trim()) {
      block = "blank";
      return;
    }
    if (["---", "***", "___"].includes(line.trim())) {
      block = "hr";
      return;
    }
    if (line.trimStart().startsWith("<")) {
      block = "html";
      return;
    }
    if (line.trimStart().startsWith("|")) {
      block = "table";
      return;
    }

    let prefix = null;
    let body = null;
    let kind = null;
    for (const [k, re] of [["heading", HEAD_RE], ["list", LIST_RE], ["quote", QUOTE_RE]]) {
      const m = line.match(re);
      if (m) {
        prefix = m[1];
        body = m[2];
        kind = k;
        break;
      }
    }

    if (kind === null) {
      if (["blank", "heading", "hr", "html", "fence", "table"].includes(block)) {
        prefix = "";
        body = line;
        kind = "paragraph";
      } else {
        return; // continuation line of the previous block
      }
    }

    if (body && !body.startsWith(RLM) && blockResolvesLtr(body)) {
      problems.push(
        `${rel}:${n}: RTL block must begin with RLM (U+200F) after the Markdown marker`,
      );
    }
    block = kind;
  });
}

const problems = [];
let files = 0;

for (const file of walk(root)) {
  files++;
  const rel = file.slice(root.length + 1);
  const text = readFileSync(file, "utf8");
  const lines = text.split(/\r?\n/);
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
      problems.push(`${rel}:${n}: unexpected invisible character (ZWJ/LRM/BOM)`);
    }
  });

  if (inFence) {
    problems.push(`${rel}:${openLine}: unclosed code fence`);
  }
  if (!text.endsWith("\n")) {
    problems.push(`${rel}: file does not end with a newline`);
  }
  if (isPlainPersianMarkdown(rel)) {
    checkRtlBlocks(rel, lines);
  }
}

if (problems.length) {
  for (const p of problems) console.error(p);
  console.error(`check-content: ${problems.length} problem(s) in ${files} Markdown files`);
  process.exit(1);
}
console.log(`check-content: OK (${files} Markdown files)`);
