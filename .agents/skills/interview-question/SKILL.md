---
name: interview-question
description: Add or edit a Go interview question and answer in interview/<Category>/<Topic>/main.md, following this repo's Persian RTL HTML format, numbering style, code-fence rules and markdownlint conventions. Use when adding a new interview question, improving an existing answer, or creating a new interview topic file.
---

# Add or edit an interview Q&A

## Before writing

1. Read `AGENTS.md` in the repo root for the repo-wide conventions.
2. Pick the target file `interview/<Category>/<Topic>/main.md`:
   - `interview/Concurrency/{Fundamentals,Channels,Synchronization,Context,Patterns,Problems,Challenges,Advanced}/main.md`
   - `interview/Types/{Fundamentals,Collections,Pointers,Interfaces,Memory,Advanced}/main.md`
3. If no existing topic fits, create a new directory `<Category>/<Topic>/` with a `main.md` file. Ask the user only if the category/topic choice is genuinely ambiguous.
4. Read the target file (at least its last 1–2 questions) to match its local style: numbering, separators, heading attributes, and how answers are structured.
5. Search the other `interview/**/main.md` files for the same question title before adding a new one; some topics overlap (notably `Concurrency/Problems` and `Concurrency/Challenges`).

## Format rules

- Write question headings and answers as raw RTL HTML, **not** Markdown:
  - Heading: `<h2 dir="rtl"> 🌱 <question></h2>`
  - Paragraph: `<p dir="rtl">...</p>`
  - Inline code: `<code>...</code>`
  - Bullet list: `<ul dir="rtl">\n<li>...</li>\n</ul>`
  - Shell command: `<pre dir="ltr"><code>...</code></pre>`
- Numbering:
  - `interview/Types/**` files prefix headings with `🌱 N:` (use the next number at the end of the file).
  - `interview/Concurrency/**` files are unnumbered (`🌱 <question>`).
  - Never renumber or reorder existing questions.
- Append the new question at the end of the file. Do not insert between existing questions unless the user asks.
- `---` separators are used in some files (`Types/Advanced`, parts of `Types/Interfaces`/`Types/Memory`, `Concurrency/Advanced`). Follow the file's existing habit; if unsure, omit.
- Write in Persian with English technical terms (Goroutine, Channel, Mutex, Escape Analysis, Interface, ...). Keep code and identifiers in English.
- Code examples go in fenced ` ```go ` blocks, closed with a bare ` ``` ` at column 0. Do not indent the fence, do not put text on the closing-fence line, and do not add invisible characters. ASCII diagrams follow the existing convention of using a ` ```go ` fence.
- Leave a blank line before an opening fence when the surrounding text is HTML on its own lines; keep the existing layout if the file packs HTML on one line.

## Content guidelines

- Answer as a senior Go engineer would in an interview: define the concept, explain why/how, then add a short code example or pitfall when it helps.
- Be accurate and version-agnostic. If behavior depends on Go version or architecture, say so.
- Prefer short focused `<p dir="rtl">` paragraphs over a single wall of text.
- Cover common misconceptions (e.g. "Pointers always live on the heap", "Buffered is always better", "Channels prevent all data races") when relevant.
- Keep terminology consistent with the rest of the repo.

## Templates

- Unnumbered (Concurrency): `templates/question.md`
- Numbered (Types): `templates/question-numbered.md`

## Verify

1. Confirm code fences are balanced: every opening fence has a matching bare closing fence at column 0, for example:

   ```sh
   grep -c '^```' interview/<Category>/<Topic>/main.md
   ```

   The count must be even.
2. Run markdownlint and fix only violations you introduced:

   ```sh
   npx --yes markdownlint-cli2 "**/*.md"
   ```

3. Re-read the edited section to confirm the RTL HTML renders correctly and the question numbering continues from the previous question.
