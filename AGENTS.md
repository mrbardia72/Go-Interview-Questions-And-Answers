# AGENTS.md

Instructions for coding agents working in this repository.

## Repository overview

- Documentation-only repo (no Go module, no build step): Persian (Farsi) Go interview prep content.
- Two parts: a learning roadmap (`roadmap/`) and topic-wise interview Q&A (`interview/`).
- Content language is **Persian, right-to-left**. Technical terms, identifiers and code stay in English/LTR.
- Root `README.md` and commit messages are in English.

## Layout

| Path | Purpose |
| --- | --- |
| `README.md` | Entry point (English). |
| `roadmap/golang.md` | Full Go roadmap aligned with <https://roadmap.sh/golang>. |
| `roadmap/week_by_week.md` | 20-week study plan mirroring the roadmap. |
| `interview/Concurrency/<Topic>/main.md` | Concurrency Q&A: `Fundamentals`, `Channels`, `Synchronization`, `Context`, `Patterns`, `Problems`, `Challenges`, `Advanced`. |
| `interview/Types/<Topic>/main.md` | Types Q&A: `Fundamentals`, `Collections`, `Pointers`, `Interfaces`, `Memory`, `Advanced`. |
| `.markdownlint-cli2.jsonc` | markdownlint config. |
| `.github/workflows/markdown-check.yml` | CI: runs markdownlint on push/PR to `main` (Node 22). |
| `.agents/skills/` | Project-local agent skills (see "Skills" below). |

## Content conventions

### Interview Q&A (`interview/**/main.md`)

- Raw HTML is used for RTL layout; keep it that way. Do not convert to plain Markdown headings.
- Question heading: `<h2 dir="rtl"> 🌱 <question></h2>` (some legacy headings add `align="right"` — follow the file you edit).
- Answer paragraphs: `<p dir="rtl">...</p>` — one idea per paragraph, short and focused.
- Inline code: `<code>...</code>`. Lists: `<ul dir="rtl"><li>...</li></ul>`.
- Code samples: fenced ` ```go ` blocks. Shell commands use `<pre dir="ltr"><code>...</code></pre>`.
- ASCII diagrams (worker pool, fan-in, pipeline) are kept inside ` ```go ` fences by existing convention.
- Numbering: `interview/Types/**` prefix headings with `🌱 N:`; `interview/Concurrency/**` are unnumbered. Match the file being edited and never renumber existing questions.
- `---` separators between questions are optional and inconsistent; match the file.
- Answers should be interview-accurate and version-agnostic: explain the concept, cover pitfalls/common misconceptions, and add a code example when it helps.
- Closing code fences must be a bare ` ``` ` at column 0 — no extra text on the line, no indentation, no invisible characters.

### Roadmap (`roadmap/`)

- Persian prose with English topic names.
- `golang.md` sections follow this pattern: `## <Topic>` → `### توضیح` (or `### شامل` with a bullet list) → `### شروع یادگیری از:` with canonical links.
- `week_by_week.md` follows: `## Week N – <title>` → `### موضوعات` (bullet list) → `### منابع` (links).
- Prefer official sources: `go.dev/doc`, `go.dev/tour`, `gobyexample.com`, `pkg.go.dev`, `go.dev/blog`, `roadmap.sh`.
- Keep both roadmap files in sync: a topic added/removed in `golang.md` must be reflected in the matching week of `week_by_week.md` and vice versa.

## Rules for agents

- Make focused changes. Do not reformat, translate or reorganize unrelated content.
- Preserve RTL HTML structure and `dir="rtl"` attributes.
- Validate Markdown before finishing:

  ```sh
  npx --yes markdownlint-cli2 "**/*.md"
  ```

  Fix violations introduced by your change; leave pre-existing ones alone. The baseline on `main` already fails (see "Known pre-existing issues" below), so a non-zero exit does not necessarily mean your change caused it — diff against a baseline run when in doubt.
- Rules disabled in `.markdownlint-cli2.jsonc` (do not "fix" unless asked): MD009, MD012, MD013, MD022, MD031, MD032, MD033, MD041; MD024 is `siblings_only: true`; MD026 uses a custom punctuation set.
- Do not commit or create branches unless the user asks.
- Commit messages: short imperative English (e.g. `Add Goroutine leak question to Channels`); `chore:`/`docs:` prefixes appear in history and are fine.

## Skills

Project-local skills live in `.agents/skills/`:

- `interview-question` — add or edit a Q&A in `interview/<Category>/<Topic>/main.md`.
- `roadmap-topic` — add/update roadmap topics and weekly schedule entries.
- `markdown-lint` — run markdownlint and fix violations safely.

## Known pre-existing issues

These are real problems in the repo. Report them if relevant, but do not silently rewrite files unrelated to the task:

- `README.md`: the `## 📋 Table of Contents` section is empty and does not link to `roadmap/` or `interview/`.
- `markdownlint` currently fails on `main`:
  - **MD034/no-bare-urls** — 67 hits, all in `roadmap/golang.md` and `roadmap/week_by_week.md` (source lists use bare URLs by existing convention). Don't rewrite them or add `MD034: false` to the config unless the user asks.
  - **MD019/no-multiple-space-atx** — `roadmap/golang.md:265` (`###  DB` has two spaces after the hashes).
- `interview/Types/Advanced/main.md` line 24: the closing code fence is prefixed with two ZWJ (U+200D) characters (`\u200d\u200d``` `), so the fence never closes.
- `interview/Types/Memory/main.md` line 50: a stray ` ``` ` sits at the end of a text line.
- `interview/Concurrency/Patterns/main.md` line 14: a closing fence is indented by two spaces.
- `interview/Concurrency/Advanced/main.md`: headings use `align="right"` and irregular attribute spacing, unlike the other Concurrency files.
- Question numbering (Types vs Concurrency), `---` separators, and single-line HTML Q&A blocks are inconsistent across files.
