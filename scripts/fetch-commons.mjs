#!/usr/bin/env node
// Fetch Wikimedia Commons photos with VERIFIED attribution, for the clouds /
// sky-optics content collections — one file, or a whole manifest in bulk.
//
// It pulls author, licence and source URL from the Commons API (never from
// memory), refuses non-free (NC/ND) licences, downloads with retry/backoff,
// downscales with sharp to keep the repo light, writes the image into each
// locale dir, and (in manifest mode) scaffolds the entry `.md` files.
//
// ── Single file ───────────────────────────────────────────────────────────
//   node scripts/fetch-commons.mjs "File:Name.jpg" <slug> [options]
//     --collection <name>              target collection (default: clouds);
//                                      see COLLECTIONS below for the full list
//     --locales pt,en                  locale dirs (default: pt,en)
//     --width 1600                     max width/height px (default: 1600)
//     --quality 80                     JPEG quality (default: 80)
//     --dry                            print attribution only; write nothing
//
// ── Bulk (manifest) ───────────────────────────────────────────────────────
//   node scripts/fetch-commons.mjs --manifest entries.json [--write-md] [--force] [--dry]
//
//   Each manifest item fetches + resizes its photo into both locales and, with
//   --write-md, scaffolds `src/content/<collection>/<locale>/<slug>.md` from the
//   item's `frontmatter` + the fetched attribution. Existing files are skipped
//   unless --force. Runs sequentially (Commons-friendly) and prints a summary;
//   one failed item never aborts the rest. See scripts/manifest.example.json.
//
// Requires: Node 18+ (global fetch) and sharp (already present via Astro).

import { mkdir, writeFile, readFile, access } from 'node:fs/promises';
import { constants as FS } from 'node:fs';
import path from 'node:path';
import process from 'node:process';

const API = 'https://commons.wikimedia.org/w/api.php';
const UA = 'LeituraDoCeu/0.1 (educational cloud field guide; +https://leitura-do-ceu.pages.dev)';
const COLLECTIONS = [
  'clouds',
  'sky-optics',
  'varieties',
  'supplementary-features',
  'accessory-clouds',
  'above-troposphere',
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const strip = (s) => String(s || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

/**
 * Many Commons `Artist` fields are a whole template, not a name: a gallery of
 * the photographer's other work, a licence notice, a mail address. Taking the
 * first words blindly produced credits like "Another one of my pictures: This
 * photograph was taken by Medium69…" — a wrong name is worse than no name, so
 * this pulls the attribution out of the phrasings those templates actually use,
 * and refuses anything that still looks like prose.
 */
function cleanAuthor(raw) {
  let a = strip(raw);

  // "…was taken by <name>", "Photo by <name>", "© <name>": the name follows.
  const attributed = a.match(
    /(?:photograph|picture|image|photo|file)?\s*(?:was\s+)?(?:taken|created|made|produced)\s+by\s+([^.,;|]+)/i,
  ) || a.match(/^\s*(?:photo|image|picture)\s+by\s+([^.,;|]+)/i);
  if (attributed) a = attributed[1];

  // Wiki autonumber footnotes ("Martin Koitmäe [1]") are link markers, not names.
  a = a.replace(/\s*\[\d+\]/g, '');

  // Leading gallery/boilerplate openers, which never precede a bare name.
  a = a.replace(/^(?:another one of my pictures|more of my work|see also|my other photos)\s*:?\s*/i, '');

  // Trailing boilerplate: everything from the first notice-like phrase on.
  a = a.split(
    /\s+(?:and\s+(?:released|licen[cs]ed|published)\b|At Commons\b|This\s+(?:image|file|photograph|picture)\b|Email\b|Also see\b|Please\b|If you\b|Attribution\b|Licen[cs]ed?\b|https?:\/\/)/i,
  )[0];

  a = a.replace(/^[\s:,-]+/, '').replace(/[\s.,;:-]+$/, '').trim();
  return a.length > 80 ? `${a.slice(0, 80).trim()}…` : a;
}

/** Only an ISO yyyy-mm-dd is a usable date; other `DateTimeOriginal` text is dropped. */
const isoDate = (raw) => (/^\d{4}-\d{2}-\d{2}/.test(raw) ? raw.slice(0, 10) : '');

function fail(msg) {
  console.error(`\n✖ ${msg}\n`);
  process.exit(1);
}

function parseArgs(argv) {
  const positional = [];
  const opts = {
    collection: 'clouds',
    locales: 'pt,en',
    width: 1600,
    quality: 80,
    dry: false,
    manifest: null,
    writeMd: false,
    force: false,
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--dry') opts.dry = true;
    else if (a === '--write-md') opts.writeMd = true;
    else if (a === '--force') opts.force = true;
    else if (a === '--manifest') opts.manifest = argv[++i];
    else if (a === '--collection') opts.collection = argv[++i];
    else if (a === '--locales') opts.locales = argv[++i];
    else if (a === '--width') opts.width = Number(argv[++i]);
    else if (a === '--quality') opts.quality = Number(argv[++i]);
    else positional.push(a);
  }
  return { positional, opts };
}

/** Map a Commons licence short name to an SPDX id, or null if not free/known. */
function toSpdx(short) {
  const s = String(short || '').trim();
  if (!s) return null;
  if (/\b(NC|ND)\b/i.test(s)) return null; // non-commercial / no-derivatives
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
  if (!res.ok) throw new Error(`Commons API returned ${res.status}`);
  const data = await res.json();
  const page = Object.values(data?.query?.pages ?? {})[0];
  if (!page || page.missing !== undefined || !page.imageinfo) {
    throw new Error(`File not found on Commons: ${title}`);
  }
  const ii = page.imageinfo[0];
  const em = ii.extmetadata || {};
  const g = (k) => strip(em[k]?.value);
  return {
    fileUrl: (ii.url || '').replace(/\?.*$/, ''),
    sourceUrl: ii.descriptionurl,
    width: ii.width,
    height: ii.height,
    author: cleanAuthor(g('Artist')),
    licenseShort: g('LicenseShortName'),
    description: g('ImageDescription'),
    date: isoDate(g('DateTimeOriginal')),
  };
}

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
  throw new Error(`Download failed after ${attempts} attempts: ${url}`);
}

const exists = (p) =>
  access(p, FS.F_OK).then(
    () => true,
    () => false,
  );

/** Resolve verified attribution, or throw with a clear reason (no fabrication). */
async function resolve(title) {
  const info = await imageInfo(title);
  const spdx = toSpdx(info.licenseShort);
  if (!info.author) throw new Error('no author on the Commons file — refusing to write without attribution');
  if (!spdx) throw new Error(`licence "${info.licenseShort}" is missing, unknown, or non-free (NC/ND)`);
  return { ...info, spdx };
}

async function resizeAndWrite(buf, collection, slug, locales, { width, quality }) {
  const { default: sharp } = await import('sharp');
  const out = await sharp(buf)
    .rotate()
    .resize({ width, height: width, fit: 'inside', withoutEnlargement: true })
    .jpeg({ quality, mozjpeg: true })
    .toBuffer();
  for (const locale of locales) {
    const dir = path.join('src', 'content', collection, locale);
    await mkdir(dir, { recursive: true });
    await writeFile(path.join(dir, `${slug}.jpg`), out);
  }
  return out.length;
}

// ── YAML scaffolding ────────────────────────────────────────────────────────
// Enum / identifier / URL fields emit plain; everything else is double-quoted,
// which safely handles the ": " gotcha, accents, and keeps date strings as
// strings. `npm run verify` is the backstop if a value still needs a hand-fix.
const PLAIN_KEYS = new Set([
  'genus', 'layer', 'cause', 'agent', 'weatherTheme', 'slug', 'translatedSlug',
  'specialKind', 'species', 'licenseSpdx', 'sourceUrl',
]);
const PLAIN_ARRAY_KEYS = new Set([
  'hostCloud', 'appliesTo', 'varieties', 'supplementaryFeatures', 'accessoryClouds', 'relatedPhenomena',
]);

const q = (s) => `"${String(s).replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;
const scalar = (key, v) => (typeof v !== 'string' ? String(v) : PLAIN_KEYS.has(key) ? v : q(v));

function yamlField(key, value) {
  if (Array.isArray(value)) {
    if (value.length === 0) return '';
    const plain = PLAIN_ARRAY_KEYS.has(key);
    const items = value
      .map((v) => {
        // A list of mappings, e.g. `forms: [{ name, blurb }]`. Without this
        // branch each item was written as the string "[object Object]".
        if (v && typeof v === 'object' && !Array.isArray(v)) {
          return Object.entries(v)
            .map(([k, vv], i) => `  ${i === 0 ? '- ' : '  '}${k}: ${scalar(k, vv)}`)
            .join('\n');
        }
        return `  - ${plain ? v : q(v)}`;
      })
      .join('\n');
    return `${key}:\n${items}\n`;
  }
  // A nested object becomes an indented block. Without this a manifest field
  // like `motherCloud: { genus, relation }` was written as "[object Object]"
  // and only failed later, in `astro check`, as a schema error.
  if (value && typeof value === 'object') {
    const lines = Object.entries(value)
      .map(([k, v]) => `  ${k}: ${scalar(k, v)}`)
      .join('\n');
    return `${key}:\n${lines}\n`;
  }
  return `${key}: ${scalar(key, value)}\n`;
}

/** Build the `photos:` block from the fetched attribution + per-entry overrides. */
function photosBlock(slug, info, { alt, caption, location }) {
  const lines = [
    'photos:',
    `  - src: ./${slug}.jpg`,
    `    alt: ${q(alt || 'TODO: describe what is visible in the image')}`,
    `    caption: ${q(caption || info.description || 'TODO: short caption')}`,
    `    author: ${q(info.author)}`,
    `    licenseSpdx: ${info.spdx}`,
    `    sourceUrl: ${info.sourceUrl}`,
  ];
  if (location) lines.push(`    location: ${q(location)}`);
  if (info.date) lines.push(`    dateTaken: ${q(info.date)}`);
  return lines.join('\n');
}

/** Serialize one locale's `.md`: frontmatter (shared + locale) + photos + body. */
function renderMd(slug, locale, item, info) {
  const fm = { ...(item.frontmatter?.shared ?? {}), ...(item.frontmatter?.[locale] ?? {}) };
  const front = Object.entries(fm)
    .map(([k, v]) => yamlField(k, v))
    .join('');
  const photos = photosBlock(slug, info, {
    alt: item.photoAlt?.[locale],
    caption: item.caption?.[locale],
    location: item.location,
  });
  const body = item.body?.[locale] ?? '<!-- TODO: write the article body. -->';
  return `---\n${front}${photos}\n---\n\n${body}\n`;
}

// ── Processing ───────────────────────────────────────────────────────────────
async function processOne(item, opts) {
  const collection = item.collection ?? opts.collection;
  const slug = item.slug;
  const title = (item.file ?? '').startsWith('File:') ? item.file : `File:${item.file}`;
  const locales = (item.locales ?? opts.locales.split(',')).map((s) => s.trim()).filter(Boolean);
  if (!slug || !item.file) throw new Error('manifest item needs `slug` and `file`');
  if (!COLLECTIONS.includes(collection)) throw new Error(`unknown collection "${collection}"`);

  const info = await resolve(title);

  let kb = 0;
  if (!opts.dry) {
    kb = Math.round((await resizeAndWrite(await download(info.fileUrl), collection, slug, locales, opts)) / 1024);
  }

  const written = [];
  if (opts.writeMd && item.frontmatter) {
    for (const locale of locales) {
      const dest = path.join('src', 'content', collection, locale, `${slug}.md`);
      if (!opts.force && (await exists(dest))) {
        written.push(`${dest} (skipped: exists)`);
        continue;
      }
      if (!opts.dry) {
        await mkdir(path.dirname(dest), { recursive: true });
        await writeFile(dest, renderMd(slug, locale, item, info));
      }
      written.push(dest);
    }
  }

  return { slug, collection, license: info.spdx, author: info.author, kb, written };
}

async function runManifest(opts) {
  let items;
  try {
    items = JSON.parse(await readFile(opts.manifest, 'utf8'));
  } catch (e) {
    fail(`Could not read manifest ${opts.manifest}: ${e.message}`);
  }
  if (!Array.isArray(items)) fail('Manifest must be a JSON array of entries.');

  console.log(`\nProcessing ${items.length} entr${items.length === 1 ? 'y' : 'ies'}${opts.dry ? ' (--dry)' : ''}…\n`);
  const ok = [];
  const failed = [];
  for (const [i, item] of items.entries()) {
    const tag = item.slug || item.file || `#${i}`;
    try {
      const r = await processOne(item, opts);
      ok.push(r);
      const md = r.written.length ? ` · md: ${r.written.map((w) => path.basename(path.dirname(w)) + '/' + path.basename(w)).join(', ')}` : '';
      console.log(`✓ ${r.slug}  [${r.license}, ${r.author.slice(0, 32)}]${r.kb ? ` · ${r.kb} KB` : ''}${md}`);
    } catch (e) {
      failed.push({ tag, reason: e.message });
      console.log(`✖ ${tag}  — ${e.message}`);
    }
    await sleep(800); // be gentle with upload.wikimedia.org
  }

  console.log(`\nDone: ${ok.length} ok, ${failed.length} failed.`);
  if (failed.length) {
    console.log('\nFailed items (fix the file/licence and re-run; existing ok items are skipped):');
    for (const f of failed) console.log(`  - ${f.tag}: ${f.reason}`);
    process.exitCode = 1;
  }
}

async function runSingle(positional, opts) {
  const [titleArg, slug] = positional;
  if (!titleArg || !slug) {
    fail('Usage: node scripts/fetch-commons.mjs "File:Name.jpg" <slug> [--collection clouds|sky-optics] [--dry]\n   or: node scripts/fetch-commons.mjs --manifest entries.json [--write-md] [--force] [--dry]');
  }
  const title = titleArg.startsWith('File:') ? titleArg : `File:${titleArg}`;
  if (!COLLECTIONS.includes(opts.collection)) fail(`--collection must be one of ${COLLECTIONS.join(', ')}`);
  const locales = opts.locales.split(',').map((s) => s.trim()).filter(Boolean);

  const info = await resolve(title).catch((e) => fail(e.message));

  console.log('\nAttribution (from the Commons API):');
  console.log(`  author:      ${info.author}`);
  console.log(`  license:     ${info.licenseShort}  →  ${info.spdx}`);
  console.log(`  sourceUrl:   ${info.sourceUrl}`);
  console.log(`  dimensions:  ${info.width}x${info.height}`);
  if (info.date) console.log(`  date:        ${info.date}`);

  if (!opts.dry) {
    const kb = Math.round((await resizeAndWrite(await download(info.fileUrl), opts.collection, slug, locales, opts)) / 1024);
    for (const locale of locales) console.log(`  wrote:       src/content/${opts.collection}/${locale}/${slug}.jpg  (${kb} KB)`);
  } else {
    console.log('\n(--dry: nothing downloaded or written)');
  }

  console.log('\nPaste into the entry frontmatter (edit alt + caption):\n');
  console.log(photosBlock(slug, info, {}));
  console.log('');
}

async function main() {
  const { positional, opts } = parseArgs(process.argv.slice(2));
  if (opts.manifest) await runManifest(opts);
  else await runSingle(positional, opts);
}

main().catch((e) => fail(e?.message ?? String(e)));
