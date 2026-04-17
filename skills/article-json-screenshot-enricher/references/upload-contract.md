# Upload Contract

This project has an existing browser-side media upload flow for blog assets.

Behavior summary:

- The upload input accepts `image/*,video/*`.
- Files above `MAX_FILE_SIZE` are rejected.
- Images may be compressed before upload.
- The request uses `FormData` with a single `file` field.
- The endpoint is:
  `https://aisong.metainnovation.site/aisong/portal/upload/upload-media-open`
- The method is `POST`.
- Success requires HTTP success plus `data.code === "S000000"`.
- On success, the public asset URL is returned from `data.data.url`.

Reference implementation shape:

```ts
const formData = new FormData()
formData.append('file', file)
const res = await fetch('https://aisong.metainnovation.site/aisong/portal/upload/upload-media-open', {
  method: 'POST',
  body: formData,
})
const data = await res.json()
const publicUrl = data.data.url
```

Usage guidance for this skill:

- Prefer returning `data.data.url` in article JSON.
- If capture produced a local PNG and the environment can upload files directly, upload it immediately.
- If the environment cannot upload local files directly but can guide a human through a browser picker, tell the operator that the screenshot file must be chosen for upload.
- Do not assume `import.meta.env.VITE_AISONG_API_URL` is needed here if the deployed uploader already uses the absolute URL above.
- A ready-to-use uploader script lives at `scripts/upload-media-file.mjs`.
