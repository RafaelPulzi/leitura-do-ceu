#!/usr/bin/env node
// Fetch a Wikimedia Commons photo with VERIFIED attribution, for the clouds /
// sky-optics content collections.
//
// It pulls author, licence and source URL from the Commons API (never from
// memory), refuses non-free (NC/ND) licences, downloads with retry/backoff,
// downscales with sharp to keep the repo light, writes the image into each
// locale dir, and prints a ready-to-paste frontmatter `photos:` block.
//
// Usage:
//   node scripts/fetch-commons.mjs "File:Name.jpg" <slug> [options]
//
// Options:
//   --collection clouds|sky-optics   target collection (default: clouds)
//   --locales pt,en                  locale dirs to write into (default: pt,en)
//   --width 1600                     max width/height in px (default: 1600)
//   --quality 80                     JPEG quality (default: 80)
//   --dry                            print attribution only; do not download/write
//
// Example:
//   node scripts/fetch-commons.mjs "File:Lunar Corona.jpg" corona \
//     --collection sky-optics
//
// Requires: Node 18+ (global fetch) and sharp (already present via Astro).

import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';

const API = 'https://commons.wikimedia.org/w/api.php';
const UA = 'LeituraDoCeu/0.1 (educational cloud field guide; +https://leitura-do-ceu.pages.dev)';

function fail(msg) {
  console.error(`\n✖ ${msg}\n`);
  process.exit(1);
}

function parseArgs(argv) {
  const positional = [];
  const opts = { collection: 'clouds', locales: 'pt,en', width: 1600, quality: 80, dry: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--dry') opts.dry = true;
    else if (a === '--collection') opts.collection = argv[++i];
    else if (a === '--locales') opts.locales = argv[++i];
    else if (a === '--width') opts.width = Number(argv[++i]);
    else if (a === '--quality') opts.quality = Number(argv[++i]);
    else positional.push(a);
  }
  return { positional, opts };
}

const strip = (s) => String(s || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

/** Map a Commons licence short name to an SPDX id, or null if not free/known. */
function toSpdx(short) {
  const s = String(short || '').trim();
  if (!s) return null;
  if (/\b(NC|ND)\b/i.test(s)) return null; // non-commercial / no-derivatives: not reusable here
  if (/^CC0/i.test(s)) return 'CC0-1.0';
  if (/public domain/i.test(s)) return 'CC-PDDC';
  const m = s.match(/^CC\s+(BY(?:-[A-Z]+)*)\s+([\d.]+)/i);
  if (m) return `CC-${m[1].toUpperCase()}-${m[2]}`;
  return null;
}

async function imageInfo(title) {
  const params = new URLSearchParams({
    action: 'query',
    titles: title,
    prop: 'imageinfo',
    iiprop: 'url|size|extmetadata',
    iiextmetadatafilter: 'Artist|LicenseShortName|ImageDescription|DateTimeOriginal',
    format: 'json',
  });
  const res = await fetch(`${API}?${params}`, { headers: { 'User-Agent': UA } });
  if (!res.ok) fail(`Commons API returned ${res.status}`);
  const data = await res.json();
  const pages = data?.query?.pages ?? {};
  const page = Object.values(pages)[0];
  if (!page || page.missing !== undefined || !page.imageinfo) fail(`File not found on Commons: ${title}`);
  const ii = page.imageinfo[0];
  const em = ii.extmetadata || {};
  const g = (k) => strip(em[k]?.value);
  return {
    fileUrl: (ii.url || '').replace(/\?.*$/, ''),
    sourceUrl: ii.descriptionurl,
    width: ii.width,
    height: ii.height,
    author: g('Artist'),
    licenseShort: g('LicenseShortName'),
    description: g('ImageDescription'),
    date: g('DateTimeOriginal').slice(0, 10),
  };
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** Download with retry/backoff; guards against Wikimedia HTML error pages. */
async function download(url, attempts = 4) {
  for (let i = 0; i < attempts; i++) {
    try {
      const res = await fetch(url, {
        headers: { 'User-Agent': UA, Referer: 'https://commons.wikimedia.org/' },
      });
      if (res.ok) {
        const buf = Buffer.from(await res.arrayBuffer());
        if (buf.length > 1024 && buf[0] !== 0x3c /* '<' = HTML error */) return buf;
      }
    } catch {
      // fall through to backoff
    }
    await sleep(3000 * (i + 1));
  }
  fail(`Download failed after ${attempts} attempts: ${url}`);
}

async function main() {
  const { positional, opts } = parseArgs(process.argv.slice(2));
  const [titleArg, slug] = positional;
  if (!titleArg || !slug) {
    fail('Usage: node scripts/fetch-commons.mjs "File:Name.jpg" <slug> [--collection clouds|sky-optics] [--dry]');
  }
  const title = titleArg.startsWith('File:') ? titleArg : `File:${titleArg}`;
  if (!['clouds', 'sky-optics'].includes(opts.collection)) fail(`--collection must be clouds or sky-optics`);
  const locales = opts.locales.split(',').map((s) => s.trim()).filter(Boolean);

  const info = await imageInfo(title);
  const spdx = toSpdx(info.licenseShort);
  if (!info.author) fail(`No author on the Commons file — refusing to write without attribution.`);
  if (!spdx) fail(`Licence "${info.licenseShort}" is missing, unknown, or non-free (NC/ND). Pick another file.`);

  console.log('\nAttribution (from the Commons API):');
  console.log(`  author:      ${info.author}`);
  console.log(`  license:     ${info.licenseShort}  →  ${spdx}`);
  console.log(`  sourceUrl:   ${info.sourceUrl}`);
  console.log(`  dimensions:  ${info.width}x${info.height}`);
  if (info.date) console.log(`  date:        ${info.date}`);

  if (!opts.dry) {
    const { default: sharp } = await import('sharp');
    const raw = await download(info.fileUrl);
    const out = await sharp(raw)
      .rotate()
      .resize({ width: opts.width, height: opts.width, fit: 'inside', withoutEnlargement: true })
      .jpeg({ quality: opts.quality, mozjpeg: true })
      .toBuffer();
    for (const locale of locales) {
      const dir = path.join('src', 'content', opts.collection, locale);
      await mkdir(dir, { recursive: true });
      const dest = path.join(dir, `${slug}.jpg`);
      await writeFile(dest, out);
      console.log(`  wrote:       ${dest}  (${(out.length / 1024).toFixed(0)} KB)`);
    }
  } else {
    console.log('\n(--dry: nothing downloaded or written)');
  }

  // Ready-to-paste frontmatter. Fill in `alt` (and review `caption`) by hand —
  // the description is a hint, not a substitute for a real alt text.
  const caption = info.description ? info.description.slice(0, 160) : 'TODO: short caption';
  console.log('\nPaste into the entry frontmatter (edit alt + caption):\n');
  console.log('photos:');
  console.log(`  - src: ./${slug}.jpg`);
  console.log(`    alt: "TODO: describe what is visible in the image"`);
  console.log(`    caption: "${caption.replace(/"/g, "'")}"`);
  console.log(`    author: ${info.author}`);
  console.log(`    licenseSpdx: ${spdx}`);
  console.log(`    sourceUrl: ${info.sourceUrl}`);
  if (info.date) console.log(`    dateTaken: "${info.date}"`);
  console.log('');
}

main().catch((e) => fail(e?.message ?? String(e)));
