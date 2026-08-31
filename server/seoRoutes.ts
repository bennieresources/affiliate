import fs from 'node:fs';
import path from 'node:path';

// A CMS/metadata entry alone is not evidence that Vercel serves a public page.
// Keep unfinished legacy routes out of discovery until their static route exists.
export function builtGuideRoutes(guides: {slug:string}[], exists = (slug:string) => fs.existsSync(path.join(process.cwd(),'dist',slug,'index.html'))) {
  return guides.map(g => g.slug.replace(/^\/+/,''))
    .filter(slug => /^[a-z0-9-]+(?:\/[a-z0-9-]+)*$/.test(slug) && exists(slug))
    .map(slug => `/${slug}`);
}
