/**
 * Vercel's Vite function router only dispatches the first segment of the
 * generic /api/[...path].ts function. The fallback rewrite in vercel.json
 * forwards unmatched nested routes to /api/__dispatch?__api_route=...
 *
 * Restore the requested URL for Express, without letting a request's unrelated
 * ?path= parameter override an otherwise valid route.
 */
export function normalizeVercelGenericApiPath(req: {
  url?: string;
  query?: { path?: unknown; __api_route?: unknown };
}): string | null {
  const original = typeof req.url === 'string' ? req.url : '';
  const queryIndex = original.indexOf('?');
  const pathname = queryIndex >= 0 ? original.slice(0, queryIndex) : original;
  const search = queryIndex >= 0 ? original.slice(queryIndex + 1) : '';
  const params = new URLSearchParams(search);

  // Vercel can preserve the PUBLIC source URL in req.url after rewriting it
  // to an API function. The API route itself works, but blindly rejecting the
  // original /sitemap.xml, /learn, or feed URL returns "Unknown API route".
  // Resolve only explicit, known public aliases; do not turn arbitrary public
  // URLs into API calls or allow query parameters to choose a handler.
  const publicAliases: Record<string, string> = {
    '/sitemap.xml': '/api/organic-sitemap',
    '/learn': '/api/organic-hub',
    '/feed.xml': '/api/organic-feed',
    '/pinterest-feed.xml': '/api/pinterest-feed',
    '/indexnow-key.txt': '/api/indexnow-key',
  };
  const aliasTarget = publicAliases[pathname];
  if (aliasTarget) {
    params.delete('__api_route');
    const preservedQuery = params.toString();
    return aliasTarget + (preservedQuery ? '?' + preservedQuery : '');
  }

  // The article and lead download rewrites also preserve their original
  // path on some Vercel runtimes. Validate path segments and do not trust an
  // unrelated incoming ?slug= to replace the intended article.
  const article = pathname.match(/^\/learn\/([a-z0-9]+(?:-[a-z0-9]+)*)$/);
  if (article && article[1].length <= 100) {
    params.delete('__api_route');
    params.set('slug', article[1]);
    return '/api/organic-page?' + params.toString();
  }
  const download = pathname.match(/^\/download\/([a-z0-9_-]+)$/i);
  if (download && download[1].length <= 100) {
    params.delete('__api_route');
    const preservedQuery = params.toString();
    return '/api/download/' + encodeURIComponent(download[1]) +
      (preservedQuery ? '?' + preservedQuery : '');
  }

  const dispatch = pathname === '/api/__dispatch' ||
    (pathname === '/api/[...path]' && params.has('__api_route'));
  if (dispatch) {
    const fromVercelQuery = req.query?.__api_route;
    const route = typeof fromVercelQuery === 'string'
      ? fromVercelQuery
      : params.get('__api_route');
    if (!route || route.length > 2048) return null;

    try {
      const encodedSegments = route.split('/').map((part) => {
        const decoded = decodeURIComponent(part);
        if (!decoded || decoded === '.' || decoded === '..' ||
          decoded.includes('/') || decoded.includes('\\') ||
          /[\u0000-\u001f\u007f]/.test(decoded)) {
          throw new Error('Invalid nested API route segment');
        }
        return encodeURIComponent(decoded);
      });
      if (encodedSegments[0] === '__dispatch') return null;
      params.delete('__api_route');
      const remaining = params.toString();
      return '/api/' + encodedSegments.join('/') + (remaining ? '?' + remaining : '');
    } catch {
      return null;
    }
  }

  // The incoming URL is authoritative whenever it is a real API pathname.
  if ((pathname === '/api' || pathname.startsWith('/api/')) &&
      !pathname.includes('[...path]')) {
    return original;
  }

  // Older Vercel runtime representations expose only req.query.path.
  const capture = req.query?.path;
  const segments = (Array.isArray(capture) ? capture : capture == null ? [] : [capture])
    .flatMap((value: unknown) => String(value).split('/'))
    .map((part: string) => part.trim())
    .filter(Boolean);
  if (segments[0] === 'api') segments.shift();
  if (!segments.length) return null;
  const suffix = segments.map((part: string) => encodeURIComponent(part)).join('/');
  return '/api/' + suffix + (search ? '?' + search : '');
}
