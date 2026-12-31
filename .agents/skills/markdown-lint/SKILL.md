---
name: markdown-lint
description: Run markdownlint-cli2 on this repo's Markdown files and fix violations safely, respecting the Persian RTL HTML content and the rules intentionally disabled in .markdownlint-cli2.jsonc. Use when asked to lint Markdown, fix CI markdown-check failures, or validate content edits.
---

# Run and fix markdownlint

## Run the linter

```sh
npx --yes markdownlint-cli2 "**/*.md"
```

- Requires Node 22+, same as CI (`.github/workflows/markdown-check.yml`).
- The config is auto-discovered from `.markdownlint-cli2.jsonc` in the repo root.
- For a before/after comparison while editing, save the output:

  ```sh
  npx --yes markdownlint-cli2 "**/*.md" > /tmp/lint-before.txt 2>&1
  ```

  and diff it against a run after your edits.

## Understand the config

`.markdownlint-cli2.jsonc` intentionally disables: `MD009`, `MD012`, `MD013`, `MD022`, `MD031`, `MD032`, `MD033`, `MD034`, `MD041`.
It also sets `MD024` to `siblings_only: true`, `MD026` to a custom punctuation set, and `MD010` to ignore tabs inside code blocks (`code_blocks: false`) so Makefile examples can use real tabs.
Do not re-enable, "fix" or change these settings unless the user asks.

In particular `MD033` (inline HTML) is off because the interview Q&A relies on raw RTL HTML, and `MD034` (bare URLs) is off because roadmap source lists use bare URLs by convention.

## Lint status

The repo is lint-clean on `main`: the command exits 0. If it reports violations, they were introduced by the change you are validating.

## Safe fixing rules

- Fix only violations in lines/files you changed for the current task.
- Never convert RTL HTML (`<h2 dir="rtl">`, `<p dir="rtl">`, `<ul dir="rtl">`) to Markdown headings, paragraphs or lists.
- Never translate, reword or reflow Persian content just to quiet a rule.
- Never remove RLM (U+200F) from the start of a block in `roadmap/*.md`, `history/release/*.md`, `tools/lint/*.md`, `go-command-handbook/*.md`, `guides/**/*.md`, `go-project-templates/README.md` or `go-project-templates/*/README.md`; it is intentional and keeps those blocks right-to-left (`make content-check` enforces it).
- Code fences must be closed by a bare ` ``` ` at column 0 — no indentation, trailing text or invisible characters.

## Common enabled rules and safe fixes

| Rule | Safe fix |
| --- | --- |
| MD040/fenced-code-language | Add a language after the opening fence: `go` for Go code and ASCII diagrams (repo convention), `sh` for shell commands. |
| MD047/single-trailing-newline | End the file with exactly one newline. |
| MD001/heading-increment | Don't skip heading levels in the roadmap files. |
| MD004/ul-style | Use `-` bullets consistently within a file. |
| MD029/ordered-list-prefix | Keep sequential numbering in the `roadmap/golang.md` table of contents. |
| MD038/no-space-in-code | Remove stray spaces inside backtick code spans. |

After fixing, re-run the linter and confirm you introduced no new violations.
