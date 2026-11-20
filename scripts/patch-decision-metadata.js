import fs from 'node:fs';
import path from 'node:path';

const filePath = path.join(process.cwd(), 'dist', 'decisions', 'agency-crm-migration-checklist', 'index.html');

if (!fs.existsSync(filePath)) {
  throw new Error('Missing prerendered agency CRM migration checklist page.');
}

let html = fs.readFileSync(filePath, 'utf8');

function escapeHtml(value) {
  return String(value).replace(/[&<>"]/g, character => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
  })[character]);
}

function replaceMeta(attribute, key, content) {
  const escapedKey = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const pattern = new RegExp(
    `<meta\\s+${attribute}=["']${escapedKey}["']\\s+content=["'][^"']*["']\\s*\\/?\\s*>`,
    'i',
  );
  if (!pattern.test(html)) {
    throw new Error(`Missing prerendered metadata: ${attribute}=${key}`);
  }
  html = html.replace(pattern, `<meta ${attribute}="${key}" content="${escapeHtml(content)}">`);
}

const title = 'Agency CRM Migration Checklist | Bennie Tay Resources';
const description = 'Use this agency CRM migration checklist to map customer data, permissions, integrations, consent, testing and rollback before changing systems.';

html = html.replace(new RegExp('<title>[^<]*</title>', 'i'), `<title>${escapeHtml(title)}</title>`);
replaceMeta('name', 'description', description);
replaceMeta('property', 'og:title', title);
replaceMeta('property', 'og:description', description);
replaceMeta('name', 'twitter:title', title);
replaceMeta('name', 'twitter:description', description);

const schemaPattern = new RegExp('<script type="application/ld\\+json">([\\s\\S]*?)</script>', 'i');
const schemaMatch = html.match(schemaPattern);
if (!schemaMatch) {
  throw new Error('Missing structured data in prerendered agency CRM checklist.');
}
const schema = JSON.parse(schemaMatch[1]);
const schemaItems = Array.isArray(schema) ? schema : [schema];
for (const item of schemaItems) {
  const types = Array.isArray(item?.['@type']) ? item['@type'] : [item?.['@type']];
  if (types.includes('Article')) item.description = description;
}
html = html.replace(schemaPattern, `<script type="application/ld+json">${JSON.stringify(schema)}</script>`);

const relatedGuides = `
<section aria-labelledby="related-agency-crm-guides">
  <h2 id="related-agency-crm-guides">Related agency CRM guides</h2>
  <p>Continue with CRM selection, cost planning and lead-response workflows before choosing a migration date.</p>
  <ul>
    <li><a href="/decisions/crm-for-service-business">Choosing a CRM for a small service business</a></li>
    <li><a href="/decisions/highlevel-pricing-total-cost">Estimate total CRM costs before migrating</a></li>
    <li><a href="/decisions/automate-website-enquiries">Plan a reliable website enquiry workflow</a></li>
  </ul>
</section>`;

const articleEnd = '</article></main></div>';
if (!html.includes(articleEnd)) {
  throw new Error('Could not locate the static article body for related guide links.');
}
html = html.replace(articleEnd, relatedGuides + articleEnd);

fs.writeFileSync(filePath, html);
console.log('Updated agency CRM checklist metadata, structured data and static related links.');
