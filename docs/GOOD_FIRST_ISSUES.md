# Good first issues

Small, self-contained starter tasks grounded in the current code. Before opening a PR,
follow [`CONTRIBUTING.md`](../CONTRIBUTING.md) and run:

```bash
npm ci
npm run lint
npm run typecheck
npm run build
```

## 1. Use word-boundary matching in resume keyword extraction

**Files:** `src/lib/agents/resume.ts:3-32` (`KEYWORD_MAP`),
`src/lib/agents/resume.ts:34-60` (`parseResumeText`),
`src/lib/agents/resume.ts:62-66` (`resumeMatches`)

`parseResumeText` checks `lower.includes(keyword)` (line 39) and `resumeMatches` checks
`text.toLowerCase().includes(k)` (line 64). Raw substring matching makes short keywords
fire inside unrelated words: for example `api` matches “capital”, `rest` matches
“interest”, and `git` matches “digital”. `resumeMatches` also returns duplicate skill
IDs when multiple keywords map to the same skill (`postgres`, `mysql`, and `database`
all map to `sql`).

**Suggested fix:** match keywords on word boundaries (escaping regex metacharacters such
as `-` in `cross-validation`) and deduplicate skill IDs in `resumeMatches`, mirroring the
`found` map already used by `parseResumeText`.

**Done when:** “Interest in digital marketing” yields no `api`/`git` matches, “Python and
SQL” still yields `python` and `sql`, and `resumeMatches` returns unique skill IDs.

## 2. Guard theme `localStorage` access when storage is unavailable

**Files:** `src/components/theme.tsx:17-30`

`ThemeProvider` calls `window.localStorage.getItem("edupath:theme")` in its state
initializer (line 20) and `window.localStorage.setItem(...)` in its effect (line 29)
without error handling. Learner state and feedback already guard storage access
(`src/lib/store.tsx:48-58`, `src/lib/store.tsx:70-77`,
`src/app/(app)/feedback/page.tsx:33-49`), but the theme provider does not. When storage
is blocked or throws (private browsing or hardened browser settings), this can fail
rendering at the root layout.

**Suggested fix:** wrap the read and write in `try`/`catch`. On a failed read, fall back
to `prefers-color-scheme`; on a failed write, keep the in-memory theme state.

**Done when:** the app still renders and the light/dark toggle still works when
`localStorage.getItem`/`setItem` throw. Keep the existing `edupath:theme` key.

## 3. Add drag-and-drop handling and file checks to the resume upload

**Files:** `src/app/onboarding/page.tsx:197-211` (`handleResume`),
`src/app/onboarding/page.tsx:593-621` (hidden file input and dashed dropzone)

The onboarding copy says “Drop a text, Markdown, or pasted resume” (line 620) and the
panel is styled as a dropzone (dashed border, line 603), but no `onDrop`/`onDragOver`
handlers are attached — only the hidden file picker and paste textarea work. In
addition, `handleResume` reads the entire file with `await file.text()` before slicing
to 8000 characters for parsing (lines 198–201), and relies only on the picker's
`accept=".txt,.md"` attribute (line 596) with no size limit.

**Suggested fix:** wire minimal `onDragOver`/`onDrop` handlers to the dashed panel that
call `handleResume` with the dropped file, and reject unsupported extensions or
oversized files before reading them. If drag-and-drop is out of scope, change the copy
to match what the picker and textarea actually support.

**Done when:** dropping a `.txt` or `.md` resume parses it like the file picker (or the
copy no longer promises dropping), and unsupported/oversized files are rejected without
being read.

## 4. Declare `sharp` as a dev dependency for asset generation

**Files:** `scripts/generate-assets.mjs:1`, `package.json:27-44`

`scripts/generate-assets.mjs` imports `sharp` on line 1, and the README documents
`node scripts/generate-assets.mjs` for regenerating brand assets. However, `sharp` is
not listed in `package.json` `dependencies` or `devDependencies`; it currently resolves
only because `next` brings it in transitively. A clean install that omits that optional
transitive package breaks asset generation.

**Suggested fix:** add `sharp` to `devDependencies` in `package.json` and update
`package-lock.json` with `npm install`.

**Done when:** after a clean `npm ci`, `node scripts/generate-assets.mjs` runs
successfully, and `npm run lint`, `npm run typecheck`, and `npm run build` still pass.
