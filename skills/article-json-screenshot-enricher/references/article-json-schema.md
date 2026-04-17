# Article JSON Schema

This repo's article JSON is a single root object with metadata plus a `contents` array.

Typical top-level fields:

- `slug`
- `category`
- `author_name`
- `author_avatar`
- `reading_time`
- `contents`

Typical content entry fields:

- `locale`
- `title`
- `description`
- `cover_image`
- `seo_title`
- `seo_description`
- `seo_keywords`
- `blocks`

Common block types already used in the repo:

- `tldr`
- `heading`
- `paragraph`
- `note`
- `table`
- `cta`
- `cta-banner`
- `image`

Use this shape for inserted screenshot blocks:

```json
{
  "id": "image-1712000000000-8",
  "type": "image",
  "data": {
    "url": "https://example.com/screenshot.png",
    "alt": "Pricing page plan cards",
    "caption": "",
    "displayWidth": 70,
    "captionAlign": "center",
    "link": "",
    "linkOpenIn": "new"
  }
}
```

Practical rules:

- Preserve existing fields exactly when you do not need to change them.
- Keep `cover_image` aligned with the best hero-worthy screenshot when a valid public URL exists.
- Preserve the input convention for empty values. If the file uses `null`, keep `null`. If it uses `""`, keep `""`.
- Do not rebuild paragraph HTML or unrelated blocks unless the task requires it.
- When adding new block IDs, follow the prevailing pattern in the file. In this repo the default pattern is `{type}-{timestamp}-{counter}`.
- If multiple locales exist, only modify the locale the user asked for. Do not assume all locales should share the same screenshots.
- If the JSON already contains valid image URLs for a section, avoid replacing them unless the task explicitly says to refresh stale images.
