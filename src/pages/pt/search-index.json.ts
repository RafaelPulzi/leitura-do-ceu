// The pt search index as a static JSON file (ADR-0006: pure-static output). The
// search dialog fetches it on first open, so no page pays for it up front.
import type { APIRoute } from 'astro';
import { buildSearchIndex } from '../../lib/search-index';

export const GET: APIRoute = async () => {
  const docs = await buildSearchIndex('pt');
  return new Response(JSON.stringify(docs), {
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'public, max-age=0, must-revalidate',
    },
  });
};
