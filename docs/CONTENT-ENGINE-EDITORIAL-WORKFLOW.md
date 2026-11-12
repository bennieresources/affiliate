# Organic content engine — operator workflow

This guide documents the content-management functions on Admin → Organic Traffic.

## Manually plan posts
Enter a unique slug, article title, target reader query, relevant resource and research notes. Select Save content plan. The plan is private and enters the manually planned backlog, not the public site. Use Start writing to open the full article editor.

## Import and publish your articles
The Write / upload article action accepts Markdown (.md/.markdown), TXT (.txt), and JSON (.json) article files up to 150 KB. JSON must contain one object and may include title, slug, keyword, description, body, program, coverImage, and sources (array of label/url pairs). All imports are forced to draft status and revision zero. Review the draft, edit the metadata, attach credible HTTPS sources, and choose a first-party cover image URL if available.

Choose Preview article for a private sandboxed preview. Save draft to preserve without publishing. Approve and schedule to enter the existing daily scheduler (configurable 1–5 reviewed articles per UTC day). Publish now is a separate administrator-initiated action which validates editorial confirmation, at least 300 words, at least three H2 sections, sources, and optimistic revision before publishing. A new public page is then eligible for the sitemap and RSS feed.

## Content ideas and AI
Sixteen distinct, curated research hypotheses are available across POD economics, Etsy research, ecommerce decisions and website conversion. Topics flagged already covered cannot be requeued; an existing page should be improved rather than duplicated.

Queue selected briefs writes only an Affiliate OS content brief. Generate AI draft uses the existing Gemini integration and obeys Affiliate OS feature modes, kill switches, and available API credentials. AI drafts require human evidence review. A brief or generated draft is never auto-published.

## Constraints and verification
- Search volume is never invented. Where GSC evidence is missing, the opportunity is labeled research required.
- Word documents (.docx), HTML documents and media binary uploads are not supported by this release. Convert copy to Markdown, TXT or JSON before import. Images must already be hosted in an approved first-party path.
- A selected affiliate resource does not imply network approval.
- The automated publication pause and daily cap remain separate from explicit manual Publish Now actions.
- Confirm live article HTTP 200, canonical, RSS and sitemap after publication.
- The public site does not show unpublished plans, briefs or drafts.
