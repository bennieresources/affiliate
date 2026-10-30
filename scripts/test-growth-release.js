import fs from 'fs';
import path from 'path';
import assert from 'node:assert/strict';
for(const slug of ['', 'free-pod-resources','toolkit','print-on-demand','services','tools','printify','shopify']) {
  const html=fs.readFileSync(path.join('dist',slug,'index.html'),'utf8');
  assert.match(html,/<main><article>/,'Semantic main required');
  assert.match(html,/<h1>/,'H1 required');
  assert.match(html,/application\/ld\+json/,'Schema required');
  assert.match(html,/rel="canonical"/,'Canonical required');
  assert.match(html,/data-static-page="true"/,'Crawler-visible content must be in initial HTML');
}
for (const slug of ['', 'tools', 'printify', 'printful', 'shopify', 'leadpages', 'bluehost', 'namecheap']) {
  const html = fs.readFileSync(path.join('dist', slug, 'index.html'),'utf8');
  const article = html.match(/<article>[\s\S]*?<\/article>/)?.[0] || '';
  const plain = article.replace(/<[^>]+>/g, ' ').replace(/&[^;]+;/g, ' ');
  const words = plain.match(/[a-zA-Z]+(?:[-'][a-zA-Z]+)*/g) || [];
  assert.ok(words.length >= 350, 'Insufficient explanatory HTML content for /' + slug + ': ' + words.length);
}

console.log('Crawlable SEO release tests passed');
