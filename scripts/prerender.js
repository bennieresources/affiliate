import fs from 'fs';
import path from 'path';

const distDir = path.join(process.cwd(), 'dist');
const indexHtmlPath = path.join(distDir, 'index.html');

if (!fs.existsSync(indexHtmlPath)) {
  console.error("Cannot prerender: dist/index.html does not exist. Run 'vite build' first.");
  process.exit(1);
}

const baseHtml = fs.readFileSync(indexHtmlPath, 'utf8');

const pages = [
  // 1. Program Pages
  {
    path: 'printify',
    title: 'Printify Review, Pricing & Etsy Setup Guide (2026) | Bennie Tay Resources',
    description: 'A practical, transparent breakdown of Printify: provider network reliability, Etsy integration, product base pricing, realistic profit margins, and honest testing verdict.',
    ogImage: 'https://resources.bennietay.com/og-printify.png',
    canonical: 'https://resources.bennietay.com/printify'
  },
  {
    path: 'shopify',
    title: 'Shopify for Print on Demand: Setup, Pricing & Integration Guide (2026)',
    description: 'How to build and scale an independent print-on-demand storefront with Shopify, connect Printify automated order routing, and build your direct creator brand.',
    ogImage: 'https://resources.bennietay.com/og-shopify.png',
    canonical: 'https://resources.bennietay.com/shopify'
  },
  {
    path: 'leadpages',
    title: 'Leadpages Review & Conversion System Guide (2026) | Bennie Tay Resources',
    description: 'In-depth review of Leadpages for creator lead capture, digital resource downloads, conversion rates, pricing tiers, and direct comparison with website builders.',
    ogImage: 'https://resources.bennietay.com/og-leadpages.png',
    canonical: 'https://resources.bennietay.com/leadpages'
  },
  {
    path: 'printful',
    title: 'Printful Review: Print Quality, Embroidery & Printify Comparison (2026)',
    description: 'Detailed analysis of Printful in-house fulfillment, embroidery quality, pricing structure, and when to choose Printful vs Printify for apparel and wall art.',
    ogImage: 'https://resources.bennietay.com/og-printful.png',
    canonical: 'https://resources.bennietay.com/printful'
  },
  {
    path: 'bluehost',
    title: 'Bluehost WordPress Hosting Guide & Resource Site Setup (2026)',
    description: 'How to launch a fast, cost-effective WordPress resource site or creator blog with 1-click installation, SSL certificates, and clean content architecture.',
    ogImage: 'https://resources.bennietay.com/og-bluehost.png',
    canonical: 'https://resources.bennietay.com/bluehost'
  },
  {
    path: 'namecheap',
    title: 'Namecheap Domain Registration & DNS Setup Guide (2026)',
    description: 'Clean domain registration, free lifetime WhoisGuard privacy protection, DNS configuration, and custom email forwarding for independent creator brands.',
    ogImage: 'https://resources.bennietay.com/og-namecheap.png',
    canonical: 'https://resources.bennietay.com/namecheap'
  },

  // 2. Main Directory & Hub Pages
  {
    path: 'tools',
    title: 'Curated Tools & Software Directory | Bennie Tay Resources',
    description: 'Tested tools, platforms, and services for print on demand, ecommerce, lead generation, and website infrastructure.',
    ogImage: 'https://resources.bennietay.com/og-image.png',
    canonical: 'https://resources.bennietay.com/tools'
  },
  {
    path: 'services',
    title: 'Done-for-You Website, Funnel & SEO Services | Bennie Tay Resources',
    description: 'Fixed-scope website, ecommerce, landing page, and SEO implementation services for creators and small businesses.',
    ogImage: 'https://resources.bennietay.com/og-image.png',
    canonical: 'https://resources.bennietay.com/services'
  },
  {
    path: 'guides',
    title: 'Guides & Tested Tutorials | Bennie Tay Resources',
    description: 'Comprehensive, step-by-step guides on print on demand, Etsy store operations, creator business models, and margin optimization.',
    ogImage: 'https://resources.bennietay.com/og-image.png',
    canonical: 'https://resources.bennietay.com/guides'
  },
  {
    path: 'case-studies',
    title: 'Real-World Case Studies & Experiments | Bennie Tay Resources',
    description: 'Transparent documentation of real business experiments, desk mat product launches, Etsy listing tests, and unit economics.',
    ogImage: 'https://resources.bennietay.com/og-image.png',
    canonical: 'https://resources.bennietay.com/case-studies'
  },

  // 3. Key Guides & Case Studies
  {
    path: 'print-on-demand',
    title: 'Print on Demand: The Complete Beginner’s Guide (2026) | Bennie Tay Resources',
    description: 'Learn how print on demand works, how to choose products, connect Printify with Etsy, calculate realistic profit margins, and avoid beginner pitfalls.',
    ogImage: 'https://resources.bennietay.com/og-printify.png',
    canonical: 'https://resources.bennietay.com/print-on-demand'
  },
  {
    path: 'print-on-demand/printify-review',
    title: 'Printify Review: Is It Worth Using for Print on Demand? (2026)',
    description: 'An honest, practical review of Printify: product catalogue, print network reliability, Etsy integration, pricing structure, and alternatives.',
    ogImage: 'https://resources.bennietay.com/og-printify.png',
    canonical: 'https://resources.bennietay.com/print-on-demand/printify-review'
  },
  {
    path: 'case-studies/printify-desk-mat',
    title: 'Case Study: Creating a Print-on-Demand Desk Mat | Bennie Tay Resources',
    description: 'A transparent breakdown of product selection, Canva artwork, Printify provider vetting, Etsy listing setup, and real testing lessons.',
    ogImage: 'https://resources.bennietay.com/og-printify.png',
    canonical: 'https://resources.bennietay.com/case-studies/printify-desk-mat'
  },

  // 4. Information & Compliance Pages
  {
    path: 'affiliate-disclosure',
    title: 'Affiliate Disclosure & Editorial Integrity Policy | Bennie Tay Resources',
    description: 'Transparent disclosure of affiliate relationships, editorial standards, testing methodologies, and how we earn compensation.',
    ogImage: 'https://resources.bennietay.com/og-image.png',
    canonical: 'https://resources.bennietay.com/affiliate-disclosure'
  },
  {
    path: 'privacy',
    title: 'Privacy Policy | Bennie Tay Resources',
    description: 'Our data privacy standards, analytics usage, cookie policy, and GDPR/CCPA compliance protections.',
    ogImage: 'https://resources.bennietay.com/og-image.png',
    canonical: 'https://resources.bennietay.com/privacy'
  },
  {
    path: 'terms',
    title: 'Terms of Service | Bennie Tay Resources',
    description: 'Terms and conditions governing the use of Bennie Tay Resources educational guides, calculators, and tools.',
    ogImage: 'https://resources.bennietay.com/og-image.png',
    canonical: 'https://resources.bennietay.com/terms'
  },
  {
    path: 'cookie-policy',
    title: 'Cookie Policy | Bennie Tay Resources',
    description: 'How we use essential cookies and anonymous analytics to improve user experience and deliver educational content.',
    ogImage: 'https://resources.bennietay.com/og-image.png',
    canonical: 'https://resources.bennietay.com/cookie-policy'
  },
  {
    path: 'about',
    title: 'About Bennie Tay & Editorial Mission | Bennie Tay Resources',
    description: 'The story behind Bennie Tay Resources, transparent testing philosophy, and commitment to clear online business guides.',
    ogImage: 'https://resources.bennietay.com/og-image.png',
    canonical: 'https://resources.bennietay.com/about'
  },
  {
    path: 'admin',
    title: 'Admin Portal | Bennie Tay Resources',
    description: 'Private administration portal for managing tools, guides, lead magnets, email sequences, experiments, and affiliate performance.',
    ogImage: 'https://resources.bennietay.com/og-image.png',
    canonical: 'https://resources.bennietay.com/admin',
    noindex: true
  }
];

function injectMetadata(template, page) {
  let html = template;

  // Replace Title
  html = html.replace(/<title>.*?<\/title>/i, `<title>${page.title}</title>`);

  // Replace Meta Description
  if (html.includes('<meta name="description"')) {
    html = html.replace(/<meta name="description" content=".*?"/i, `<meta name="description" content="${page.description}"`);
  } else {
    html = html.replace('</head>', `  <meta name="description" content="${page.description}">\n</head>`);
  }

  // Replace Canonical Link
  if (html.includes('<link rel="canonical"')) {
    html = html.replace(/<link rel="canonical" href=".*?"/i, `<link rel="canonical" href="${page.canonical}"`);
  } else {
    html = html.replace('</head>', `  <link rel="canonical" href="${page.canonical}">\n</head>`);
  }

  // Replace Open Graph Tags
  const ogTags = [
    `<meta property="og:title" content="${page.title}">`,
    `<meta property="og:description" content="${page.description}">`,
    `<meta property="og:url" content="${page.canonical}">`,
    `<meta property="og:image" content="${page.ogImage}">`,
    `<meta property="og:type" content="website">`,
    `<meta property="og:site_name" content="Bennie Tay Resources">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    `<meta name="twitter:title" content="${page.title}">`,
    `<meta name="twitter:description" content="${page.description}">`,
    `<meta name="twitter:image" content="${page.ogImage}">`
  ].join('\n  ');

  // Clean old og tags
  html = html.replace(/<meta property="og:[^>]+>/g, '');
  html = html.replace(/<meta name="twitter:[^>]+>/g, '');

  html = html.replace('</head>', `  ${ogTags}\n</head>`);

  if (page.noindex) {
    html = html.replace('</head>', '  <meta name="robots" content="noindex,nofollow">\n</head>');
  }

  return html;
}

let generatedCount = 0;

for (const page of pages) {
  const targetDir = path.join(distDir, page.path);
  if (!fs.existsSync(targetDir)) {
    fs.mkdirSync(targetDir, { recursive: true });
  }

  const customizedHtml = injectMetadata(baseHtml, page);
  const outFilePath = path.join(targetDir, 'index.html');
  fs.writeFileSync(outFilePath, customizedHtml, 'utf8');
  generatedCount++;
  console.log(`✓ Prerendered route: /${page.path} -> dist/${page.path}/index.html`);
}

console.log(`Successfully generated ${generatedCount} prerendered route HTML files with custom SEO & OG metadata.`);
