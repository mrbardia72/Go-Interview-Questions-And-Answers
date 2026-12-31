# AGENTS.md

Instructions for coding agents working in this repository.

## Repository overview

- Documentation-only repo (no Go module, no build step): Persian (Farsi) Go learning and interview prep content.
- Main parts: structured learning guides (`guides/`), a learning roadmap (`roadmap/`), topic-wise interview Q&A (`interview/`), a command handbook (`go-command-handbook/`), Go linting tool guides (`tools/lint/`) and release history (`history/release/`).
- Content language is **Persian, right-to-left**. Technical terms, identifiers and code stay in English/LTR.
- Root `README.md` and commit messages are in English.

## Layout

| Path | Purpose |
| --- | --- |
| `README.md` | Entry point (English). |
| `roadmap/golang.md` | Full Go roadmap aligned with <https://roadmap.sh/golang>. |
| `roadmap/week_by_week.md` | 20-week study plan mirroring the roadmap. |
| `guides/` | Structured learning guides (beginner → advanced): `basics/`, `advanced/`, `stdlib/`, `practices/`, `ecosystem/`, `exercises/` with index `guides/README.md`. |
| `interview/Concurrency/<Topic>/main.md` | Concurrency Q&A: `Fundamentals`, `Channels`, `Synchronization`, `Context`, `Patterns`, `Problems`, `Challenges`, `Advanced`. |
| `interview/Types/<Topic>/main.md` | Types Q&A: `Fundamentals`, `Collections`, `Pointers`, `Interfaces`, `Memory`, `Advanced`. |
| `.markdownlint-cli2.jsonc` | markdownlint config. |
| `.github/workflows/markdown-check.yml` | CI: runs markdownlint on push/PR to `main` (Node 22). |
| `Makefile` | Local tasks: lint, link/content checks, CI simulation, act wrapper, git hook installer. |
| `scripts/` | Node scripts used by the Makefile (`check-links.mjs`, `check-content.mjs`). |
| `history/release/` | Persian summaries of recent Go release notes (`go1.26.md`, `go1.27.md`, `go1.28.md`) plus an index `README.md`. |
| `tools/lint/` | Persian guides for Go linting/quality tools (gofmt, go vet, staticcheck, golangci-lint, gosec, ...) with install and usage. |
| `go-command-handbook/` | Persian reference for main Go commands: `go mod`, `go test`, `go build`, `go run` (index `README.md` + one file per command). |
| `go-project-templates/` | Copy-ready Makefile, GitHub Actions, Pull Request and Issue templates for Go projects (`makefiles/`, `github-actions/`, `pull-request-templates/`, `issue-templates/`). |
| `.agents/skills/` | Project-local agent skills (see "Skills" below). |

## Content conventions

### Interview Q&A (`interview/**/main.md`)

- Raw HTML is used for RTL layout; keep it that way. Do not convert to plain Markdown headings.
- Question heading: `<h2 dir="rtl"> 🌱 <question></h2>`.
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

### Release history (`history/release/`)

- One file per Go release, e.g. `go1.26.md`, with a Persian summary of the official release notes.
- Keep each file's source link to `https://go.dev/doc/go1.N` and follow the section structure: `خلاصه سریع`, `تغییرات زبان`, `ابزارها`, `Runtime`, `کتابخانه استاندارد`, `Ports`.
- Mark unreleased versions clearly as draft/پیش‌نویس and note the expected release date; do not present draft notes as final.
- Update the `README.md` index in the folder (and the root `README.md` TOC) when adding a version.

### RTL direction in Markdown

- `interview/**/main.md` uses raw HTML with explicit `dir="rtl"` on every block; no extra marks are needed there.
- `roadmap/*.md`, `history/release/*.md`, `tools/lint/*.md`, `go-command-handbook/*.md`, `guides/**/*.md`, `go-project-templates/README.md` and `go-project-templates/*/README.md` are plain Persian Markdown. Any heading, paragraph, list item or blockquote whose first strong character would resolve left-to-right (Latin text, code span, URL, digits only) must start with RLM (U+200F) right after the Markdown marker, so renderers don't auto-flip it to LTR:

  ```markdown
  ## ‏Week 1 – آشنایی و محیط توسعه
  - ‏`go fix` بازنویسی شد.
  - ‏Why Go
  ```

- Never add RLM inside fenced code blocks.
- Template files under `go-project-templates/` that are not READMEs (e.g. `Makefile.*`, `*.yml`, `pull-request-templates/*.md`) are English/code and are intentionally excluded from the RLM check.
- `make content-check` enforces this: any such block without RLM is reported. RLM is allowed; ZWJ, LRM and BOM are rejected.

### Tool docs (`tools/lint/`)

- One file per tool or closely related tool family (formatters together in `gofmt.md`), plus `README.md` as the index.
- Each file covers: why to use it, installation (`go install ...@latest` or built-in), usage (`sh` fences), important flags, and pitfalls/notes.
- Keep commands and flags accurate against the tool's official documentation; mention when a tool is deprecated (e.g. `golint`) and name its replacement.

### Command handbook (`go-command-handbook/`)

- One file per Go command (`go-mod.md`, `go-test.md`, `go-build.md`, `go-run.md`, `go-install.md`, `go-env.md`, `go-doc.md`, `go-generate.md`) plus an index `README.md`.
- Each file covers syntax, important flags/subcommands, practical examples in `sh` fences, and common pitfalls.
- Keep flags and behavior accurate against `go help <command>` / `go help <command> <subcommand>` for a current Go release.

### Learning guides (`guides/`)

- `guides/README.md` is the learning-path index; `basics/`, `advanced/`, `stdlib/`, `practices/`, `ecosystem/` and `exercises/` each have their own `README.md`.
- Each topic file explains the concept, gives runnable `go`/`sh` examples, Best Practices/pitfalls, a `## تمرین` section and `## منابع رسمی` links.
- Do not duplicate deep interview Q&A (`interview/`), command flags (`go-command-handbook/`), lint tools (`tools/lint/`) or release notes (`history/release/`); link to them instead.
- Prefer standard-library-first examples; mention the Go version when using newer features.

### Project templates (`go-project-templates/`)

- `README.md` is the overview; `makefiles/README.md`, `github-actions/README.md`, `pull-request-templates/README.md` and `issue-templates/README.md` document every template (purpose, when to use, prerequisites, customization).
- Templates must stay copy-ready and tested: run a Makefile against a sample Go project and parse/validate the YAML before committing changes.
- `pull-request-templates/` contains English PR templates (a generic default plus one file per PR type) and a Persian `README.md`. The repository default also lives at `.github/PULL_REQUEST_TEMPLATE.md`.
- Keep PR templates focused: Description, Changes, Testing, Checklist and Related Issues as appropriate; avoid duplicate fields and unnecessary sections.
- Explain GitHub locations and selection (`.github/PULL_REQUEST_TEMPLATE.md` for the default; `.github/PULL_REQUEST_TEMPLATE/` for multiple templates or `?template=file.md`) in the README.
- `issue-templates/` contains GitHub Issue Forms in YAML plus `config.yml` and a Persian `README.md`; they are copied to `.github/ISSUE_TEMPLATE/`.
- Keep issue forms safe and focused: validate YAML structure (required `name`, `description`, `body`, unique field `id`s, valid field types), avoid duplicate/unnecessary fields, and never request sensitive vulnerability details in public forms; use `contact_links` and Private Vulnerability Reporting instead. Replace the `OWNER/REPO` placeholders in the docs and templates.
- Keep workflow permissions minimal (`contents: read` by default; `contents: write` only for release jobs), use `GITHUB_TOKEN` instead of hardcoded secrets, and keep action versions current.
- Document customization points (main package path, binary name, platforms, tool versions) in the READMEs.

## Rules for agents

- Make focused changes. Do not reformat, translate or reorganize unrelated content.
- Preserve RTL HTML structure and `dir="rtl"` attributes.
- Validate Markdown before finishing (same checks as CI):

  ```sh
  make ci
  ```

  This runs markdownlint plus the relative-link and code-fence/content checks. `make lint` runs only markdownlint.
  Fix violations introduced by your change; the repo is lint-clean on `main`, so any reported issue comes from your change.
- Rules disabled in `.markdownlint-cli2.jsonc` (do not "fix" unless asked): MD009, MD012, MD013, MD022, MD031, MD032, MD033, MD034, MD041; MD024 is `siblings_only: true`; MD026 uses a custom punctuation set; MD010 ignores tabs inside code blocks (`code_blocks: false`) so Makefile examples can use real tabs. MD034 is off because source lists use bare URLs by convention.
- Do not commit or create branches unless the user asks.
- Commit messages: short imperative English (e.g. `Add Goroutine leak question to Channels`); `chore:`/`docs:` prefixes appear in history and are fine.

## Local checks

Run `make help` for the full target list. Common ones:

- `make ci` (alias `make pre-push`) — markdownlint + relative-link check + code-content check; run before pushing.
- `make lint` / `make lint-fix` — markdownlint only / auto-fix.
- `make links`, `make content-check` — the custom Node checks in `scripts/`.
- `make workflows` — run GitHub Actions locally with `act` (requires Docker + `act`).
- `make hooks` — install a git `pre-push` hook that runs `make pre-push`.

## Skills

Project-local skills live in `.agents/skills/`:

- `interview-question` — add or edit a Q&A in `interview/<Category>/<Topic>/main.md`.
- `roadmap-topic` — add/update roadmap topics and weekly schedule entries.
- `markdown-lint` — run markdownlint and fix violations safely.

## Known style inconsistencies

These are existing stylistic differences (not bugs). Don't mass-reformat unrelated files, but keep them in mind:

- Question numbering: `interview/Types/**` use `🌱 N:`; `interview/Concurrency/**` are unnumbered.
- `---` separators between questions are optional and inconsistent.
- Paragraph layout: `interview/Concurrency/**` puts paragraph text on its own lines (`<p dir="rtl">` / text / `</p>`), while `interview/Types/**` keeps it on one line (`<p dir="rtl">...` `</p>`).
- `interview/Concurrency/Problems` and `interview/Concurrency/Challenges` each contain questions with the same titles (`چرا این کد Deadlock می‌شود؟`, `این Worker چه مشکلی دارد؟`) but different answers.
- `roadmap/golang.md` uses CRLF line endings; all other files use LF.
