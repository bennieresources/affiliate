// Shared policy for the 20 long-form search guides.
export const MIN_SEARCH_ARTICLE_WORDS=2000;
export const LONG_FORM_SLUGS=new Set([
 'printify-order-routing-cost-quality','printful-embroidery-digitization-file-checklist',
 'shopify-pod-shipping-profiles-checkout','leadpages-ab-test-low-traffic',
 'hostinger-wordpress-staging-seo-checklist','bluehost-wordpress-migration-preserve-rankings',
 'everbee-etsy-sales-estimates-validation','erank-seasonal-etsy-keywords-calendar',
 'highlevel-missed-call-text-back-checklist','systeme-io-email-course-automation-tags',
 'mailerlite-vs-emailoctopus-newsletter-migration','thinkific-vs-teachable-course-presell',
 'make-webhook-duplicate-execution-prevention','getresponse-webinar-follow-up-automation',
 'activecampaign-tag-segment-naming-system','smtp2go-sender-domain-authentication-checklist',
 'kit-tags-segments-digital-product-buyers','beehiiv-custom-domain-newsletter-seo',
 'kdp-paperback-page-count-trim-size-royalties','digital-download-file-format-compatibility-checklist'
]);
export const countArticleWords=(body:string)=>((body.replace(/\[([^\]]+)\]\([^)]+\)/g,'$1').replace(/^#{1,6}\s+/gm,'').replace(/^-\s+/gm,'').trim()).match(/[\p{L}\p{N}]+(?:[’'-][\p{L}\p{N}]+)*/gu)||[]).length;
export function validateLongFormArticle(article:{slug:string;body:string;title:string;description:string;sources:unknown[];longFormRequired?:boolean}){
 if(article.longFormRequired!==true&&!LONG_FORM_SLUGS.has(article.slug))return;
 const words=countArticleWords(article.body);
 if(words<MIN_SEARCH_ARTICLE_WORDS)throw Error('Long-form SEO article requires at least '+MIN_SEARCH_ARTICLE_WORDS+' words; current count '+words+'.');
 if((article.body.match(/^## /gm)||[]).length<8||(article.body.match(/^### /gm)||[]).length<3)throw Error('Long-form SEO article requires at least eight H2 sections and three H3 subsections.');
 if(article.title.length>65||article.description.length>160||article.sources.length<2)throw Error('Long-form SEO article requires a title of at most 65 characters, description of at most 160 characters and at least two sources.');
}
