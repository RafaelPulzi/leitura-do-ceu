// Resolves a content entry's photo to its built asset URL, for the one place
// that cannot use a component: the <head> share image (ADR-0014).
//
// The browse and detail components each run their own collection-scoped eager
// glob, which is right for them — they render every card on the page. A page's
// <head> needs exactly one image, so this glob is **lazy**: only the photo
// actually asked for is loaded, and the other 177 are not pulled into every
// page in the site.

import type { ImageMetadata } from 'astro';

const images = import.meta.glob<{ default: ImageMetadata }>(
  '/src/content/**/*.{jpg,jpeg,png,webp,avif}',
);

/**
 * `entryId` is the collection-relative id (`pt/nacaradas`), `src` the photo's
 * frontmatter path (`./nacaradas.jpg`). Returns undefined rather than throwing
 * when the photo is missing: a page without a share image still renders, and
 * `astro check` plus the build already fail on a genuinely broken reference.
 */
export async function shareImage(
  collectionDir: string,
  entryId: string,
  src: string,
): Promise<ImageMetadata | undefined> {
  const dir = entryId.split('/').slice(0, -1).join('/');
  const key = `/src/content/${collectionDir}/${dir}/${src.replace(/^\.\//, '')}`;
  const loader = images[key];
  if (!loader) return undefined;
  return (await loader()).default;
}
