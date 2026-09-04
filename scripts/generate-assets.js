import * as XLSX from 'xlsx';
import fs from 'fs';
import path from 'path';
import zlib from 'zlib';

const publicDir = path.join(process.cwd(), 'public');
const downloadsDir = path.join(publicDir, 'downloads');

if (!fs.existsSync(downloadsDir)) {
  fs.mkdirSync(downloadsDir, { recursive: true });
}

// -------------------------------------------------------------
// 1. Binary PNG Generator for 1200x630 High-Resolution OG Images
// -------------------------------------------------------------
function generateValidPng(width, height, r, g, b, accentR = 99, accentG = 102, accentB = 241) {
  const rowSize = 1 + width * 3;
  const raw = Buffer.alloc(rowSize * height);

  for (let y = 0; y < height; y++) {
    const rowOffset = y * rowSize;
    raw[rowOffset] = 0; // Filter: None
    const isHeaderBand = y < 14 || (y > height - 14);
    const isLeftBar = y >= 14 && y <= height - 14 && (y % 40 < 2);

    for (let x = 0; x < width; x++) {
      const pxOffset = rowOffset + 1 + x * 3;
      if (isHeaderBand || (x < 14) || (x > width - 14)) {
        raw[pxOffset] = accentR;
        raw[pxOffset + 1] = accentG;
        raw[pxOffset + 2] = accentB;
      } else if (isLeftBar && x < 40) {
        raw[pxOffset] = accentR;
        raw[pxOffset + 1] = accentG;
        raw[pxOffset + 2] = accentB;
      } else {
        // Gradient background
        const gradFactor = Math.min(1, (x + y) / (width + height));
        raw[pxOffset] = Math.round(r + (accentR - r) * 0.15 * gradFactor);
        raw[pxOffset + 1] = Math.round(g + (accentG - g) * 0.15 * gradFactor);
        raw[pxOffset + 2] = Math.round(b + (accentB - b) * 0.15 * gradFactor);
      }
    }
  }

  const compressed = zlib.deflateSync(raw, { level: 9 });

  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    }
    table[i] = c >>> 0;
  }

  function crc32(buf) {
    let crc = 0xffffffff;
    for (let i = 0; i < buf.length; i++) {
      crc = (crc >>> 8) ^ table[(crc ^ buf[i]) & 0xff];
    }
    return (crc ^ 0xffffffff) >>> 0;
  }

  function makeChunk(type, data) {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length, 0);
    const typeAndData = Buffer.concat([Buffer.from(type, 'binary'), data]);
    const crcBuf = Buffer.alloc(4);
    crcBuf.writeUInt32BE(crc32(typeAndData), 0);
    return Buffer.concat([len, typeAndData, crcBuf]);
  }

  const header = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const ihdrData = Buffer.alloc(13);
  ihdrData.writeUInt32BE(width, 0);
  ihdrData.writeUInt32BE(height, 4);
  ihdrData[8] = 8; // Bit depth: 8
  ihdrData[9] = 2; // Color type: 2 (RGB Truecolor)
  ihdrData[10] = 0; // Compression
  ihdrData[11] = 0; // Filter
  ihdrData[12] = 0; // Interlace

  const ihdr = makeChunk('IHDR', ihdrData);
  const idat = makeChunk('IDAT', compressed);
  const iend = makeChunk('IEND', Buffer.alloc(0));

  return Buffer.concat([header, ihdr, idat, iend]);
}

// Generate brand & program specific 1200x630 OG images
const ogImagesConfig = [
  { file: 'og-image.png', r: 15, g: 23, b: 42, ar: 79, ag: 70, ab: 229 }, // Brand Dark Slate + Indigo
  { file: 'og-image-default.png', r: 15, g: 23, b: 42, ar: 79, ag: 70, ab: 229 },
  { file: 'og-printify.png', r: 10, g: 30, b: 35, ar: 16, ag: 185, ab: 129 }, // Emerald / POD
  { file: 'og-shopify.png', r: 20, g: 30, b: 20, ar: 149, ag: 191, ab: 71 }, // Shopify Green
  { file: 'og-leadpages.png', r: 25, g: 20, b: 45, ar: 139, ag: 92, ab: 246 }, // Leadpages Purple
  { file: 'og-printful.png', r: 35, g: 25, b: 25, ar: 239, ag: 68, ab: 68 }, // Printful Red
  { file: 'og-bluehost.png', r: 15, g: 25, b: 50, ar: 37, ag: 99, ab: 235 }, // Bluehost Blue
  { file: 'og-namecheap.png', r: 40, g: 25, b: 15, ar: 249, ag: 115, ab: 22 } // Namecheap Orange
];

for (const og of ogImagesConfig) {
  const pngBuffer = generateValidPng(1200, 630, og.r, og.g, og.b, og.ar, og.ag, og.ab);
  fs.writeFileSync(path.join(publicDir, og.file), pngBuffer);
  console.log(`✓ Generated 1200x630 OG image: public/${og.file} (${pngBuffer.length} bytes)`);
}

// -------------------------------------------------------------
// 2. Real dynamic binary XLSX with live formulas
// -------------------------------------------------------------
const workbook = XLSX.utils.book_new();

const rawItems = [
  { name: 'Desk Mat (36x18 in)', channel: 'Etsy / Printify', retail: 38.00, cogs: 14.20, shipping: 5.99, ad: 6.50 },
  { name: 'Heavy Blend Hoodie (Gildan 18500)', channel: 'Shopify / Printify', retail: 48.00, cogs: 19.85, shipping: 8.50, ad: 8.00 },
  { name: 'Bella+Canvas 3001 T-Shirt', channel: 'Etsy / Printify', retail: 28.00, cogs: 9.95, shipping: 4.80, ad: 5.50 },
  { name: 'Ceramic Coffee Mug (15oz)', channel: 'Etsy / Printify', retail: 22.00, cogs: 6.60, shipping: 6.20, ad: 3.80 },
  { name: 'Canvas Wall Art (18x24 in)', channel: 'Shopify / Printful', retail: 64.00, cogs: 24.50, shipping: 9.99, ad: 11.00 },
  { name: 'Stainless Steel Water Bottle', channel: 'Shopify / Printify', retail: 34.00, cogs: 12.40, shipping: 5.50, ad: 6.00 },
  { name: 'Embroidered Trucker Cap', channel: 'Etsy / Printful', retail: 29.00, cogs: 11.20, shipping: 4.90, ad: 5.00 },
  { name: 'Digital Design Asset Bundle', channel: 'Gumroad / Direct', retail: 29.00, cogs: 0.00, shipping: 0.00, ad: 5.00 }
];

const headers = ['Product / Category', 'Sales Channel', 'Retail Price ($)', 'Base Production Cost ($)', 'Estimated Shipping ($)', 'Platform & Merchant Fee (6.5% + $0.30)', 'Target Ad Spend / CAC ($)', 'Net Profit ($)', 'Profit Margin (%)', 'Break-Even ROAS'];

const wsData = [headers];
for (const item of rawItems) {
  wsData.push([item.name, item.channel, item.retail, item.cogs, item.shipping, 0, item.ad, 0, 0, 0]);
}

const worksheet = XLSX.utils.aoa_to_sheet(wsData);

rawItems.forEach((_, idx) => {
  const row = idx + 2;
  worksheet[`F${row}`] = { t: 'n', f: `ROUND((C${row}*0.065)+0.30, 2)` };
  worksheet[`H${row}`] = { t: 'n', f: `ROUND(C${row}-D${row}-E${row}-F${row}-G${row}, 2)` };
  worksheet[`I${row}`] = { t: 'n', f: `ROUND(H${row}/C${row}, 4)`, z: '0.0%' };
  worksheet[`J${row}`] = { t: 'n', f: `ROUND(C${row}/(C${row}-(D${row}+E${row}+F${row})), 2)` };
});

worksheet['!cols'] = [
  { wch: 34 },
  { wch: 22 },
  { wch: 16 },
  { wch: 24 },
  { wch: 22 },
  { wch: 36 },
  { wch: 24 },
  { wch: 16 },
  { wch: 18 },
  { wch: 18 }
];

XLSX.utils.book_append_sheet(workbook, worksheet, 'Margin Calculator');

const formulaGuide = [
  ['Metric', 'Formula', 'Description & Target Goal'],
  ['Net Profit', '= Retail Price - COGS - Shipping - Platform Fee - Ad Spend', 'Target > $8.00 per unit for physical POD products'],
  ['Profit Margin %', '= Net Profit / Retail Price', 'Healthy POD target is 20% - 35% net margin'],
  ['Break-Even ROAS', '= Retail Price / (Retail Price - Total Costs Before Ads)', 'Minimum ROAS required for paid acquisition'],
  ['Etsy Listing Fee', '$0.20 per listing (auto-renews every 4 months or on sale)', 'Fixed cost per listing active'],
  ['Etsy Transaction Fee', '6.5% of total order value (including item + shipping charge)', 'Taken from gross buyer payment'],
  ['Payment Processing', '3% + $0.25 (US domestic standard)', 'Stripe / Shopify Payments / Etsy Payments baseline']
];

const guideSheet = XLSX.utils.aoa_to_sheet(formulaGuide);
guideSheet['!cols'] = [{ wch: 24 }, { wch: 55 }, { wch: 55 }];
XLSX.utils.book_append_sheet(workbook, guideSheet, 'Fee Formulas & Guide');

const xlsxPath = path.join(downloadsDir, 'ecommerce-margin-calculator.xlsx');
XLSX.writeFile(workbook, xlsxPath);
console.log('✓ Generated ecommerce-margin-calculator.xlsx (' + fs.statSync(xlsxPath).size + ' bytes)');

// -------------------------------------------------------------
// 3. Clean CSV version
// -------------------------------------------------------------
const csvContent = [
  headers.join(','),
  ...rawItems.map(item => {
    const fee = Number(((item.retail * 0.065) + 0.30).toFixed(2));
    const profit = Number((item.retail - item.cogs - item.shipping - fee - item.ad).toFixed(2));
    const margin = Number(((profit / item.retail) * 100).toFixed(1));
    const roas = Number((item.retail / (item.retail - (item.cogs + item.shipping + fee))).toFixed(2));
    return `"${item.name}","${item.channel}",${item.retail},${item.cogs},${item.shipping},${fee},${item.ad},${profit},${margin}%,${roas}`;
  })
].join('\n');

fs.writeFileSync(path.join(downloadsDir, 'ecommerce-margin-calculator.csv'), csvContent);

// -------------------------------------------------------------
// 4. Branded multi-page PDF generator
// -------------------------------------------------------------
function createSimplePdf(title, subtitle, sections) {
  const clean = (value) => String(value).replace(/[^\x20-\x7E]/g, '-').replace(/([\\()])/g, '\\$1');
  const wrap = (value, width = 86) => {
    const words = clean(value).split(/\s+/);
    const lines = [];
    let line = '';
    words.forEach(word => {
      if ((line + ' ' + word).trim().length > width && line) { lines.push(line); line = word; }
      else line = (line + ' ' + word).trim();
    });
    if (line) lines.push(line);
    return lines;
  };

  const pageObjects = [];
  sections.forEach((section, pageIndex) => {
    let content = 'q\n0.96 0.97 1 rg\n0 0 612 792 re f\n';
    content += '0.28 0.25 0.82 rg\n0 730 612 62 re f\n';
    content += '1 1 1 rg\nBT /F1 22 Tf 48 755 Td (' + clean(title) + ') Tj ET\n';
    content += '0.75 0.74 1 rg\n48 709 516 1 re f\n';
    content += '0.15 0.16 0.25 rg\nBT /F2 10 Tf 48 688 Td (' + clean(subtitle) + ') Tj ET\n';
    content += '0.95 0.92 1 rg\n48 620 516 48 re f\n';
    content += '0.28 0.25 0.82 rg\nBT /F1 13 Tf 64 642 Td (' + clean(section.heading) + ') Tj ET\n';
    content += '0.15 0.16 0.25 rg\n';
    let y = 600;
    section.items.forEach((item, itemIndex) => {
      const lines = wrap(item);
      content += '0.28 0.25 0.82 rg\n' + (50) + ' ' + (y - 3) + ' 4 18 re f\n';
      content += '0.15 0.16 0.25 rg\nBT /F2 10 Tf ' + (66) + ' ' + y + ' Td (' + clean(lines[0] || '') + ') Tj ET\n';
      lines.slice(1).forEach((line, lineIndex) => {
        y -= 14;
        content += 'BT /F2 10 Tf 66 ' + y + ' Td (' + line + ') Tj ET\n';
      });
      y -= 31;
    });
    content += '0.28 0.25 0.82 rg\n48 92 516 1 re f\n';
    content += '0.35 0.36 0.48 rg\nBT /F2 9 Tf 48 70 Td (Bennie Tay Resources  |  Apply, measure, improve) Tj ET\n';
    content += 'BT /F2 9 Tf 510 70 Td (' + (pageIndex + 1) + ' / ' + sections.length + ') Tj ET\nQ';
    pageObjects.push(content);
  });

  const objects = [];
  const kids = pageObjects.map((_, index) => `${5 + index * 2} 0 R`).join(' ');
  objects.push('<< /Type /Catalog /Pages 2 0 R >>');
  objects.push(`<< /Type /Pages /Kids [${kids}] /Count ${pageObjects.length} >>`);
  objects.push('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>');
  objects.push('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>');
  pageObjects.forEach((content, index) => {
    const pageObject = 5 + index * 2;
    const contentObject = pageObject + 1;
    objects.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents ${contentObject} 0 R /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> >>`);
    objects.push(`<< /Length ${Buffer.byteLength(content, 'utf8')} >> stream\n${content}\nendstream`);
  });

  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  objects.forEach((object, index) => {
    offsets.push(Buffer.byteLength(pdf, 'utf8'));
    pdf += `${index + 1} 0 obj\n${object}\nendobj\n`;
  });
  const xref = Buffer.byteLength(pdf, 'utf8');
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  offsets.slice(1).forEach(offset => { pdf += String(offset).padStart(10, '0') + ' 00000 n \n'; });
  pdf += `trailer << /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  return pdf;
}

// PDF Checklist 1
const podPdf = createSimplePdf(
  'Print-on-Demand POD Launch & Profit Checklist',
  'Bennie Tay Resources - Transparent Step-by-Step Production & Scaling Guide',
  [
    {
      heading: 'Phase 1: Catalog & Provider Selection',
      items: [
        '[x] 1. Choose high-margin hero category (Desk mats: 55% margin, Heavy hoodies: 42%).',
        '[x] 2. Select top-rated Printify providers based on proximity & 9.4+ ratings.',
        '[x] 3. Order real physical sample to verify print alignment, color gamut, and fabric feel.'
      ]
    },
    {
      heading: 'Phase 2: High-Resolution Artwork & DPI Standards',
      items: [
        '[x] 4. Export designs at 300 DPI sRGB in PNG-24 with transparent backgrounds.',
        '[x] 5. Set artwork dimensions matching canvas template (e.g. 36x18 inch @ 10800x5400px).',
        '[x] 6. Check contrast ratio on dark and light garment colorways.'
      ]
    },
    {
      heading: 'Phase 3: Storefront Integration & Unit Economics',
      items: [
        '[x] 7. Connect Printify automated order routing to Etsy / Shopify via 1-click sync.',
        '[x] 8. Price for net profit: Retail $34.00 - COGS $14.50 - Shipping $5.50 - Fee $2.50 = $11.50 Net Profit (33.8% Margin).',
        '[x] 9. Turn on automated tracking synchronization and customer notification dispatches.'
      ]
    }
  ]
);
fs.writeFileSync(path.join(downloadsDir, 'pod-launch-checklist.pdf'), podPdf);
console.log('✓ Generated pod-launch-checklist.pdf (' + Buffer.byteLength(podPdf) + ' bytes)');

// PDF Checklist 2
const affiliatePdf = createSimplePdf(
  'High-Converting Affiliate Content & Disclosure Toolkit',
  'FTC Compliance Framework, High-CTR Call-to-Action Blueprint & Optimization Checklist',
  [
    {
      heading: 'Part 1: In-Line FTC Compliance Rules',
      items: [
        '[x] 1. Place clear & conspicuous disclosures BEFORE or IMMEDIATELY ADJACENT to affiliate links.',
        '[x] 2. Avoid vague terms like sponsor or partner without explaining financial commissions.',
        '[x] 3. State truthful first-hand testing experience and exact pricing parameters.'
      ]
    },
    {
      heading: 'Part 2: High-Converting Review Architecture',
      items: [
        '[x] 4. Lead with transparent bottom-line verdict and who the tool is NOT suited for.',
        '[x] 5. Include unit economics comparison tables with real quantitative measurements.',
        '[x] 6. Position sticky, high-contrast recommendation triggers with network-tracked subIDs.'
      ]
    },
    {
      heading: 'Part 3: EPC & Funnel Optimization',
      items: [
        '[x] 7. Route 100% of outbound clicks through cloaked /go/:slug endpoints for attribution.',
        '[x] 8. Trigger automated multi-step email nurture for lead magnet subscribers.',
        '[x] 9. Reconcile postback webhooks to measure exact Revenue Per Click (EPC).'
      ]
    }
  ]
);
fs.writeFileSync(path.join(downloadsDir, 'affiliate-conversion-toolkit.pdf'), affiliatePdf);
console.log('✓ Generated affiliate-conversion-toolkit.pdf (' + Buffer.byteLength(affiliatePdf) + ' bytes)');
