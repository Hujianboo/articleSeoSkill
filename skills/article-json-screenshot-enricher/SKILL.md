---
name: article-json-screenshot-enricher
description: Enrich exported article JSON with relevant webpage screenshots while preserving the original schema. Use when operations already have a final CMS article JSON and want Codex, Claude Code, or OpenClaw to inspect the content, capture official product or documentation screenshots for missing sections, upload those screenshots to an accessible media endpoint, and return valid JSON in the same format.
---

# Article JSON Screenshot Enricher

## Overview

Use this skill when the article already exists as JSON and the job is to add or refresh screenshot-driven image material without rewriting the article itself.

The goal is to return the same JSON schema, with only the minimum safe changes needed to fill `cover_image` and/or `image` blocks.

## Use This Skill When

- The input is a finished article JSON export rather than an outline or Markdown draft.
- The article contains product UI, dashboard, workflow, pricing, settings, docs, or other screenshot-friendly sections.
- The user wants real webpage screenshots, not stock photos or invented placeholders.
- The final deliverable must remain valid JSON in the original structure.
- The downstream JSON expects accessible image URLs rather than local desktop file paths.

Do not use this skill to rewrite article prose, redesign the schema, or generate a new article from scratch.

## Inputs To Gather

- The JSON source: a file path or raw JSON content.
- The official site, docs, or deployed URLs that are allowed as screenshot targets.
- Whether existing image blocks may be replaced, or only empty spots should be filled.
- Whether only `cover_image` should be updated, or inline `image` blocks may also be inserted.
- The available upload path for turning captured local screenshot files into public URLs.

If a required target site is missing and the section cannot be inferred safely, ask only that blocking question. Otherwise keep moving.

## Workflow

1. Inspect the JSON shape first.
   - Preserve the root object, locale nesting, and unknown fields.
   - Work with the existing article structure instead of rebuilding it from scratch.
   - Read [references/article-json-schema.md](references/article-json-schema.md) if you need the block shape used in this repo.

2. Decide which sections deserve screenshots.
   - Favor UI-heavy, step-by-step, feature-proof, pricing, comparison, docs, template, or workflow sections.
   - Skip abstract or text-only sections unless the user explicitly wants images everywhere.
   - Do not force one image per heading. For a normal long article, a smaller set of strong screenshots is better.

3. Build a screenshot plan before capture.
   - For each chosen section, note the section heading, purpose, likely official URL, and whether a full-page or element capture is better.
   - Prefer official product pages, official docs, or the user's own deployed site.
   - Avoid random third-party pages unless the user explicitly asks for them.

4. Capture real screenshots with the tools available in the current environment.
   - Use deployed and reachable URLs.
   - Wait for the relevant UI state before capturing.
   - Prefer element screenshots when the section discusses a specific panel, feature, or step.
   - Reuse a screenshot only when it genuinely fits more than one section.

5. Upload screenshots before patching JSON.
   - If screenshot capture returns only a local file path, upload the file and wait for an accessible URL.
   - In browser environments, a file picker based uploader may require a human to choose the screenshot file manually.
   - In environments that can call HTTP directly, use the same upload contract documented in [references/upload-contract.md](references/upload-contract.md).
   - Never write a local disk path into a URL field when the consumer expects a public image URL.

6. Patch the JSON, not the article writing.
   - Preserve existing prose, headings, CTA blocks, and unrelated metadata.
   - Fill `cover_image` with the best hero-level screenshot when it is empty, null, or explicitly marked for refresh.
   - Insert or update `image` blocks only where the schema already supports them.
   - If an existing image is present, do not replace it unless the user asked for a refresh or the current image is clearly invalid.

7. Validate before returning.
   - Output only valid JSON.
   - Keep the same overall schema and nesting.
   - Ensure every new block `id` is unique and follows the dominant style already present in the file.
   - Never invent remote image URLs.
   - If capture or upload fails for one section, leave that section untouched and continue with the others.

## Automation Helpers

- Use `scripts/upload-media-file.mjs` when you already have a local screenshot file path and need a public URL.
- Default command:
  `node .codex/skills/article-json-screenshot-enricher/scripts/upload-media-file.mjs ./tmp/screenshots/example.png`
- JSON output mode:
  `node .codex/skills/article-json-screenshot-enricher/scripts/upload-media-file.mjs ./tmp/screenshots/example.png --json`
- Override endpoint only if the upload target changes:
  `node .codex/skills/article-json-screenshot-enricher/scripts/upload-media-file.mjs ./tmp/screenshots/example.png --endpoint https://example.com/upload`

## Placement Rules

- Insert a new `image` block after the paragraph, list, note, or table that the screenshot supports.
- If section boundaries are clearer than paragraph boundaries, place the screenshot near the end of that section before the next same-level or higher-level heading.
- Keep `caption` short; an empty string is acceptable.
- `alt` should describe the visible UI and section context. Avoid filler like `image of` or repeating the heading verbatim.
- Do not reuse the same image URL in multiple blocks unless the user explicitly wants that.

## Output Contract

Return the same JSON object shape as the input.

- Preserve existing fields and conventions.
- Update only `cover_image` and/or `blocks` image entries unless the user asked for broader edits.
- If no screenshot can be added safely, return the unchanged JSON rather than fabricating data.

## Failure Handling

- If the current environment has no browser or screenshot capability, stop and explain that blocker instead of faking screenshots.
- If screenshot capture works but upload fails, do not write the local path into URL fields unless the user explicitly says local paths are accepted.
- If the article already contains enough valid images, prefer leaving it unchanged over making cosmetic swaps.

## References

- Read [references/article-json-schema.md](references/article-json-schema.md) for the current JSON and `image` block shape used in this repo.
- Read [references/screenshot-selection.md](references/screenshot-selection.md) when you need help deciding which sections should get screenshots.
- Read [references/upload-contract.md](references/upload-contract.md) for the current public media upload behavior.
