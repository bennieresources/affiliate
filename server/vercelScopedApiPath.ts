/**
 * Restore the public API pathname before forwarding a Vercel catch-all function
 * to Express. Depending on Vercel's routing/runtime, the matched path may be
 * present in req.url, req.query.path, or both. req.query.path is not guaranteed
 * to exist (and may also be a user-supplied query parameter).
 */
export function normalizeVercelScopedApiPath(
  req: { url?: string; query?: { path?: unknown } },
  scope: 'affiliate-os' | 'traffic-autopilot',
): string {
  const prefix = `/api/${scope}`;
  const original = typeof req.url === 'string' ? req.url : '';
  const queryStart = original.indexOf('?');
  const pathname = queryStart >= 0 ? original.slice(0, queryStart) : original;
  const search = queryStart >= 0 ? original.slice(queryStart) : '';

  // Prefer the actual request URL over a query parameter. In particular,
  // ?path=foo must never change which authenticated endpoint is invoked.
  if (pathname.startsWith(prefix + '/') && !pathname.includes('[...path]')) {
    return original;
  }

  const captured = req.query?.path;
  const segments = (Array.isArray(captured) ? captured : captured == null ? [] : [captured])
    .flatMap((value: unknown) => String(value).split('/'))
    .map((value: string) => value.trim())
    .filter(Boolean);

  // Vercel may supply either just the suffix or the full API path.
  if (segments[0] === 'api') segments.shift();
  if (segments[0] === scope) segments.shift();
  const suffix = segments.map((value: string) => encodeURIComponent(value)).join('/');
  return prefix + (suffix ? '/' + suffix : '') + search;
}
