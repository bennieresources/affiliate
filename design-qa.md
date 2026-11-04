# Design QA — Resources by Bennie Tay

## Direction and implementation

- Selected direction: design 1, revised to reduce tagline-like copy and keep one clear homepage headline.
- Brand system: warm paper backgrounds, dark ink, restrained violet actions, editorial serif headings, and clean sans-serif interface text.
- Local preview: http://127.0.0.1:3000/
- Main implementation: `src/resources-redesign.css`, `src/views/HomeView.tsx`, `src/components/layout/Footer.tsx`, and page-specific styles in the calculator, comparison, digital product, and free-kit views.
- No production deployment was made.

## Visual and funnel review

- Homepage mobile view: one primary action to the free calculator and one secondary action to free starter kits, with concise supporting explanation and disclosure. Hero image and navigation render without horizontal overflow.
- Free-kit mobile view: hero and kit selector are readable. Fixed an inherited contrast override that had rendered near-white hero copy on a light background. Signup distinguishes required delivery email from optional promotional consent; no form submission or personal data was used during review.
- Calculator mobile view: hero headline, kicker, and the order economics form are readable. Fixed a pale-on-paper kicker and restored the dark background on the pricing upgrade panel so its light text and link stay legible.
- Product catalog mobile view: changed the primary catalog action to white-on-violet and checked the hero heading and supporting copy against the warm background.
- Shared contrast: removed blanket gradient suppression that had stripped backgrounds from dark public CTA panels; dark surfaces now retain their intended fills. Fixed the light-background bottom CTA copy and selector numbers on the free-kit page.
- Tagline treatment: removed repeated promotional straplines from the free-kit route and kept the homepage focused on a single primary headline.
- Visual evidence was inspected live in both the Codex in-app browser (about 600 px wide) and Chrome desktop viewport (about 1900 × 1080); the browser does not provide a local screenshot artifact. The desktop free-kit route shows the selector above the three kit choices without collision or overflow.

## Functional and build checks

- `npm run lint` — passed.
- `git diff --check` — passed.
- `npm run build` — passed, including 128 production regression assertions, organic engine, affiliate registry and monetization integrity, lead delivery, tracking consent, calculator, free-kit and digital product checks, Vite production output, 39 prerendered routes, SEO release checks, 42 sitemap URL crawl, 35 internal link targets, HTTP route checks, and server bundling.
- The first sandboxed HTTP smoke-test bind was denied by the local sandbox. Re-running the build with permission to bind a temporary local server completed successfully.

## Result

**Passed for the selected direction and reviewed desktop/mobile funnel routes.** The local preview remains available; deployment is intentionally deferred until the user’s requested local fixes and review are complete.
