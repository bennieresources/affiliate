// Public offer research, not account acceptance or keyword demand. UTC observation: 2026-11-28.
export const expansionPrograms=[
  {slug:'clickfunnels',name:'ClickFunnels',category:'Sales funnels',standardUrl:'https://www.clickfunnels.com/',source:'https://affiliates-app.clickfunnels.com/affiliate-agreement',publicTerms:'Commission model, tier, duration and eligible offers require verification against the owner account agreement.',pricingUrl:'https://www.clickfunnels.com/pricing',topicSlug:'clickfunnels-pricing',topicTitle:'ClickFunnels pricing: total cost and plan selection',query:'ClickFunnels pricing',brief:'Compare funnel costs, checkout requirements, email workflows, alternatives and merchant-approved promotional terms.'},
  {
    "slug": "mailerlite",
    "name": "MailerLite",
    "category": "Email and newsletter",
    "standardUrl": "https://www.mailerlite.com/",
    "source": "https://www.mailerlite.com/become-a-partner",
    "publicTerms": "30% lifetime recurring on eligible paid referrals.",
    "pricingUrl": "https://www.mailerlite.com/pricing",
    "topicSlug": "mailerlite-subscriber-budget",
    "topicTitle": "MailerLite subscriber growth budget",
    "query": "mailerlite pricing subscriber limits",
    "brief": "Calculate cost at three subscriber counts; verify welcome automation, consent and export."
  },
  {
    "slug": "thinkific",
    "name": "Thinkific",
    "category": "Course platforms",
    "standardUrl": "https://www.thinkific.com/",
    "source": "https://www.thinkific.com/affiliates",
    "publicTerms": "30% lifetime on standard eligible plans; Plus has separate terms.",
    "pricingUrl": "https://www.thinkific.com/pricing/",
    "topicSlug": "thinkific-course-break-even",
    "topicTitle": "Thinkific course platform break-even",
    "query": "thinkific course platform fees",
    "brief": "Compare enrolment contribution, monthly fixed cost, refunds and student access."
  },
  {
    "slug": "make",
    "name": "Make",
    "category": "Workflow automation",
    "standardUrl": "https://www.make.com/",
    "source": "https://www.make.com/en/affiliate",
    "publicTerms": "35% of qualifying subscription payments for 12 months from registration.",
    "pricingUrl": "https://www.make.com/en/pricing",
    "topicSlug": "make-workflow-credit-budget",
    "topicTitle": "Make workflow credit and cost budget",
    "query": "make automation pricing credits",
    "brief": "Model workflow runs, credit consumption, retries and integration maintenance."
  },
  {
    "slug": "getresponse",
    "name": "GetResponse",
    "category": "Email and newsletter",
    "standardUrl": "https://www.getresponse.com/",
    "source": "https://www.getresponse.com/affiliate-programs",
    "publicTerms": "40% base for 12 months; higher tiers require qualifying performance.",
    "pricingUrl": "https://www.getresponse.com/pricing",
    "topicSlug": "getresponse-launch-budget",
    "topicTitle": "GetResponse email launch budget",
    "query": "getresponse pricing automation",
    "brief": "Compare contact tiers, funnel requirements and consent-aware launch workflows."
  },
  {
    "slug": "activecampaign",
    "name": "ActiveCampaign",
    "category": "Email and newsletter",
    "standardUrl": "https://www.activecampaign.com/",
    "source": "https://www.activecampaign.com/partners/affiliate",
    "publicTerms": "30% recurring for up to 12 months on eligible referrals.",
    "pricingUrl": "https://www.activecampaign.com/pricing",
    "topicSlug": "activecampaign-automation-cost",
    "topicTitle": "ActiveCampaign automation cost checklist",
    "query": "activecampaign pricing automation costs",
    "brief": "Evaluate contact tiers, segmentation, user roles and maintenance against a simpler workflow."
  },
  {
    "slug": "emailoctopus",
    "name": "EmailOctopus",
    "category": "Email and newsletter",
    "standardUrl": "https://emailoctopus.com/",
    "source": "https://emailoctopus.com/affiliates",
    "publicTerms": "30% recurring on eligible referrals; confirm duration.",
    "pricingUrl": "https://emailoctopus.com/pricing",
    "topicSlug": "emailoctopus-newsletter-budget",
    "topicTitle": "EmailOctopus newsletter operating budget",
    "query": "emailoctopus pricing newsletter",
    "brief": "Compare list size, send limits, domain authentication and export."
  },
  {
    "slug": "teachable",
    "name": "Teachable",
    "category": "Course platforms",
    "standardUrl": "https://www.teachable.com/",
    "source": "https://www.teachable.com/partners",
    "publicTerms": "30% recurring for one year on qualifying subscriptions.",
    "pricingUrl": "https://www.teachable.com/pricing",
    "topicSlug": "teachable-course-fee-budget",
    "topicTitle": "Teachable course fee and pricing checklist",
    "query": "teachable transaction fees course pricing",
    "brief": "Compare per-enrolment expenses, fixed cost, checkout, refunds and student access."
  },
  {
    "slug": "smtp2go",
    "name": "SMTP2GO",
    "category": "Workflow automation",
    "standardUrl": "https://www.smtp2go.com/",
    "source": "https://market.partnerstack.com/program/smtp2go",
    "publicTerms": "20% recurring on eligible transactions; confirm contract duration.",
    "pricingUrl": "https://www.smtp2go.com/pricing/",
    "topicSlug": "smtp2go-delivery-budget",
    "topicTitle": "SMTP2GO transactional email budget",
    "query": "smtp2go pricing email volume",
    "brief": "Model transactional messages, volume tiers, sender authentication and bounce handling."
  },
  {
    "slug": "kit",
    "name": "Kit",
    "category": "Email and newsletter",
    "standardUrl": "https://kit.com/",
    "source": "https://kit.com/affiliate",
    "publicTerms": "50% first 12 months; ongoing tier conditions apply.",
    "pricingUrl": "https://kit.com/pricing",
    "topicSlug": "kit-creator-email-budget",
    "topicTitle": "Kit creator email budget",
    "query": "kit pricing subscribers",
    "brief": "Compare creator email subscription tiers and a complete consent-based welcome journey."
  },
  {
    "slug": "beehiiv",
    "name": "beehiiv",
    "category": "Email and newsletter",
    "standardUrl": "https://www.beehiiv.com/",
    "source": "https://www.beehiiv.com/partners/affiliate",
    "publicTerms": "Recurring offer; verify rate and duration.",
    "pricingUrl": "https://www.beehiiv.com/pricing",
    "topicSlug": "beehiiv-publication-budget",
    "topicTitle": "beehiiv newsletter publication budget",
    "query": "beehiiv pricing newsletter",
    "brief": "Compare publication needs, subscriber costs, export and monetisation eligibility."
  }
] as const;
export type ExpansionSlug=typeof expansionPrograms[number]['slug'];
export const expansionSlugs:readonly string[]=expansionPrograms.map(p=>p.slug);
export function expansionProgram(slug:string){return expansionPrograms.find(p=>p.slug===slug);}
export function expandedReferralValid(slug:string,value:string){
 const p=expansionProgram(slug);if(!p||typeof value!=='string'||value.length>2000)return false;
 try{const u=new URL(value);const merchant=new URL(p.standardUrl).hostname.replace(/^www\./,'');
 // Owner may use recognised affiliate-network tracking hosts, but never arbitrary open redirect destinations.
 const network=['partnerstack.com','grsm.io','getrewardful.com','tolt.io','sjv.io','pxf.io','prf.hn','impact.com','impactradius.com','shareasale.com','anrdoezrs.net','jdoqocy.com','tkqlhce.com','dpbolvw.net','kqzyfj.com'];
 const host=(d:string)=>u.hostname===d||u.hostname.endsWith('.'+d);
 return u.protocol==='https:'&&!u.username&&!u.password&&!u.port&&!u.hash&&(host(merchant)||network.some(host))&&(u.pathname!=='/'||u.search.length>1)&&!/(?:^|\/)(?:affiliate|affiliates|partners|partner)(?:\/|$)/i.test(u.pathname);
 }catch{return false;}
}
