---
name: roadmap-topic
description: Add, update or move a Go learning topic in roadmap/golang.md and roadmap/week_by_week.md with Persian descriptions and official learning links, keeping the roadmap and the 20-week plan in sync. Use when editing the roadmap or weekly schedule.
---

# Update the Go roadmap

## Before writing

1. Read `AGENTS.md` in the repo root for repo-wide conventions and the current lint baseline.
2. Read the relevant parts of both roadmap files:
   - `roadmap/golang.md` — topic-oriented guide, mirroring <https://roadmap.sh/golang>.
   - `roadmap/week_by_week.md` — the same topics mapped to 20 numbered weeks.
3. The two files mirror each other. Find the matching section and week before editing, and plan the change in both files.

## `roadmap/golang.md`

- Existing section shape:

  ```markdown
  ## <Topic>

  ### شامل
  - <English topic name>
  - ...

  ### شروع یادگیری از:
  - https://...
  ```

  Some intro sections use `### توضیح` with a Persian sentence instead of a bullet list. Match the section you edit.
- Prefer adding bullets to the matching section's `### شامل` list. Only create a new `## <Topic>` section when no existing section fits; use `### توضیح` for a Persian summary, `### شامل` for the English topic list, and `### شروع یادگیری از:` for links.
- Content language: Persian prose for explanations, English for topic names and identifiers.
- Links: bare URLs in a plain bullet list, one per line. Use official sources only:
  `go.dev/doc`, `go.dev/tour`, `gobyexample.com`, `pkg.go.dev`, `go.dev/blog`, `roadmap.sh`.
- If you add a new top-level `## <Topic>` section, also append it to the `## فهرست مطالب` numbered list at the top, with the matching GitHub anchor (e.g. `21. [Topic](#topic)`).

## `roadmap/week_by_week.md`

- Existing week shape:

  ```markdown
  ## Week N – <title>

  ### موضوعات
  - <topic>

  ### منابع
  - https://...
  ```

- Add matching topic bullets under the right week's `### موضوعات` and the links under `### منابع`.
- Keep the 20-week scheme. Don't renumber or reorder existing weeks; only add a new week when the user asks.

## Rules

- Every topic in `golang.md` should be represented in `week_by_week.md` and vice versa. Don't leave the two out of sync.
- Blocks in these Markdown files whose first strong character would resolve LTR (Latin text, code span, URL, digits only) must start with RLM (U+200F) right after the Markdown marker; the templates already include it and `make content-check` enforces it.
- Don't wrap URLs in `<>` to satisfy MD034; bare URLs are the repo's established style and MD034 is disabled in the config.
- Make focused edits. Don't reflow unrelated paragraphs or fix unrelated lint errors.

## Templates

- New roadmap section: `templates/topic-section.md`
- New weekly entry: `templates/week.md`

Templates use `<official-url-N>` placeholders to stay lint-clean; replace them with the real bare URLs.

## Verify

1. Re-read both edited regions and confirm the topic appears in both files with consistent naming.
2. Run markdownlint and ensure you introduced no new violations:

   ```sh
   npx --yes markdownlint-cli2 "**/*.md"
   ```

   Pre-existing failures (MD034, MD019) are expected; compare against a baseline run if needed.
