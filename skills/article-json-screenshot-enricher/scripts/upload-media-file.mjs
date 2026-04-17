#!/usr/bin/env node

import { readFile } from "node:fs/promises";
import { basename, extname, resolve } from "node:path";

const DEFAULT_UPLOAD_URL =
  "https://aisong.metainnovation.site/aisong/portal/upload/upload-media-open";
const DEFAULT_FIELD_NAME = "file";

const MIME_BY_EXTENSION = {
  ".apng": "image/apng",
  ".avif": "image/avif",
  ".gif": "image/gif",
  ".jpeg": "image/jpeg",
  ".jpg": "image/jpeg",
  ".mov": "video/quicktime",
  ".mp4": "video/mp4",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".webm": "video/webm",
  ".webp": "image/webp"
};

const printUsage = () => {
  console.error(
    [
      "Usage:",
      "  upload-media-file.mjs <file-path> [--json] [--endpoint <url>] [--field <name>]",
      "",
      "Examples:",
      "  node .codex/skills/article-json-screenshot-enricher/scripts/upload-media-file.mjs ./tmp/screenshots/hero.png",
      "  node .codex/skills/article-json-screenshot-enricher/scripts/upload-media-file.mjs ./tmp/screenshots/hero.png --json"
    ].join("\n")
  );
};

const parseArgs = (argv) => {
  const options = {
    endpoint: process.env.AISONG_UPLOAD_URL?.trim() || DEFAULT_UPLOAD_URL,
    fieldName: DEFAULT_FIELD_NAME,
    json: false
  };
  const positional = [];

  for (let index = 0; index < argv.length; index += 1) {
    const value = argv[index];

    if (value === "--json") {
      options.json = true;
      continue;
    }

    if (value === "--endpoint") {
      options.endpoint = argv[index + 1]?.trim() || "";
      index += 1;
      continue;
    }

    if (value === "--field") {
      options.fieldName = argv[index + 1]?.trim() || "";
      index += 1;
      continue;
    }

    if (value === "--help" || value === "-h") {
      options.help = true;
      continue;
    }

    positional.push(value);
  }

  return {
    ...options,
    filePath: positional[0] || ""
  };
};

const inferContentType = (filePath) => {
  const extension = extname(filePath).toLowerCase();
  return MIME_BY_EXTENSION[extension] || "application/octet-stream";
};

const fail = (message, details) => {
  const error = new Error(message);

  if (details) {
    error.details = details;
  }

  throw error;
};

const main = async () => {
  const options = parseArgs(process.argv.slice(2));

  if (options.help) {
    printUsage();
    process.exit(0);
  }

  if (!options.filePath) {
    printUsage();
    fail("Missing file path.");
  }

  if (!options.endpoint) {
    fail("Missing upload endpoint.");
  }

  if (!options.fieldName) {
    fail("Missing form field name.");
  }

  const absoluteFilePath = resolve(process.cwd(), options.filePath);
  const fileBuffer = await readFile(absoluteFilePath);
  const contentType = inferContentType(absoluteFilePath);
  const fileName = basename(absoluteFilePath);

  const formData = new FormData();
  const blob = new Blob([fileBuffer], { type: contentType });
  formData.append(options.fieldName, blob, fileName);

  const response = await fetch(options.endpoint, {
    method: "POST",
    body: formData
  });

  if (!response.ok) {
    fail(`Upload failed with HTTP ${response.status}.`, await response.text());
  }

  const payload = await response.json();

  if (payload?.code !== "S000000") {
    fail(payload?.userMessage || payload?.message || "Upload failed.", payload);
  }

  const url = payload?.data?.url;

  if (typeof url !== "string" || !url.trim()) {
    fail("Upload succeeded but no public URL was returned.", payload);
  }

  if (options.json) {
    console.log(
      JSON.stringify(
        {
          filePath: absoluteFilePath,
          fileName,
          contentType,
          url
        },
        null,
        2
      )
    );
    return;
  }

  console.log(url);
};

main().catch((error) => {
  console.error(error instanceof Error ? error.message : String(error));

  if (error && typeof error === "object" && "details" in error && error.details) {
    console.error(JSON.stringify(error.details, null, 2));
  }

  process.exit(1);
});
