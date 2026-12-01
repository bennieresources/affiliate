export const workbenchKits=[
  {
    "slug": "printify",
    "name": "Printify",
    "title": "Price and publish one POD product",
    "kit": "printify-first-product-kit",
    "guide": "/printify",
    "tool": "/pod-provider-cost-calculator",
    "steps": [
      [
        "Match the product",
        "Compare the same variant, print area and shipping destination across two suppliers. Record the quote date."
      ],
      [
        "Calculate contribution",
        "Enter production, shipping, selling fees and expected exceptions. Check the margin at your planned delivered price."
      ],
      [
        "Validate a sample",
        "Inspect size, artwork placement and packaging. Document the actual sample instead of assuming supplier quality."
      ],
      [
        "Prepare the listing",
        "Check variants, mockups, production partner disclosure, delivery estimates and final price before publication."
      ]
    ],
    "prompts": [
      [
        "Compare providers",
        "Using only these current quotes [paste product, destination, production, shipping, extras], compare delivered cost. State missing inputs and calculate contribution at [price] using [fee assumptions]. Do not invent provider prices."
      ],
      [
        "Listing quality review",
        "Review [listing text] against [actual sample specifications and photos described in words]. Identify claims that need evidence, confusing variant information, and missing delivery details. Suggest revised copy without inventing reviews."
      ],
      [
        "Sample acceptance criteria",
        "Create a QA checklist for [product, material, print design, expected measurements]. Specify observable acceptance criteria, evidence to collect, and next action if a sample fails. Do not claim a sample was tested."
      ]
    ]
  },
  {
    "slug": "printful",
    "name": "Printful",
    "title": "Run a sample-quality review",
    "kit": "printful-sample-qa-kit",
    "guide": "/reviews/printful",
    "tool": "/pod-profit-calculator",
    "steps": [
      [
        "Set the standard",
        "Write down the actual product specification and acceptable print placement before ordering."
      ],
      [
        "Document receipt",
        "Record arrival, package condition and product variant. Compare against your customer-facing promise."
      ],
      [
        "Inspect quality",
        "Measure, photograph and record defects or differences; separate observation from opinion."
      ],
      [
        "Decide and retest",
        "Approve, revise or reject. Check replacement terms and repeat the review if the supplier or design changes."
      ]
    ],
    "prompts": [
      [
        "Sample inspection",
        "Given [specification] and [observations], organise findings into pass, revise and unresolved. Distinguish verified defects from subjective preference. List missing evidence."
      ],
      [
        "Replacement workflow",
        "Using [current provider policy pasted here] and [customer issue], draft a neutral resolution checklist with owners and evidence. Do not promise reimbursement beyond the stated terms."
      ],
      [
        "Delivered cost review",
        "Compare [production and shipping quotes] and [fee schedule]. Model contribution and a replacement reserve separately. Label assumptions and identify the biggest uncertainty."
      ]
    ]
  },
  {
    "slug": "shopify",
    "name": "Shopify",
    "title": "Launch one store and verify checkout",
    "kit": "shopify-first-store-kit",
    "guide": "/shopify",
    "tool": "/etsy-vs-shopify-cost-calculator",
    "steps": [
      [
        "Define the offer",
        "Choose one product, target buyer, delivery method and honest evidence for the product page."
      ],
      [
        "Budget the store",
        "Record the current plan, domain, essential apps, payment charges and recurring commitments."
      ],
      [
        "Test the order",
        "Use the documented test payment method. Check failure, confirmation, tax, delivery and mobile experience."
      ],
      [
        "Launch a measured test",
        "Use a tagged campaign and track product views, checkout starts and paid orders. Review contribution before increasing spend."
      ]
    ],
    "prompts": [
      [
        "Product page audit",
        "Review [product page copy] for a [target buyer]. Check specifications, evidence, delivered price, returns, CTA and mobile clarity. Do not fabricate reviews, guarantees or scarcity."
      ],
      [
        "Store budget",
        "Using [plan quote, apps, domain, monthly order assumptions, fees], separate recurring costs and per-order costs. Calculate break-even orders if contribution is positive, otherwise flag the deficit."
      ],
      [
        "Checkout test plan",
        "Create a test matrix for [store region, payment methods, fulfilment type]. Include successful payment, declined payment, confirmation and mobile checkout. Use test mode only; note what requires official documentation."
      ]
    ]
  },
  {
    "slug": "hostinger",
    "name": "Hostinger",
    "title": "Plan a website launch and renewal budget",
    "kit": "hosting-three-year-budget-kit",
    "guide": "/hostinger",
    "tool": "/stack-calculator",
    "steps": [
      [
        "Define the workload",
        "List required website count, platform, storage, traffic and email. Check the actual plan limits."
      ],
      [
        "Price the full term",
        "Compare prepaid total and renewals over 36 months, including domain, tax and email."
      ],
      [
        "Confirm account ownership",
        "Record domain registrant, hosting owner, backup and migration arrangements; keep recovery credentials secure."
      ],
      [
        "Check launch readiness",
        "Verify HTTPS, forms, mobile display, email delivery and backups; schedule renewal review."
      ]
    ],
    "prompts": [
      [
        "Compare actual quotes",
        "Using [hosting quotes with durations, renewal rates, currency, taxes and add-ons], calculate 36-month cash payments. Do not assume promotional prices apply after the first term."
      ],
      [
        "Requirements checklist",
        "Given [website type, runtime, traffic estimate and email needs], create a hosting requirements checklist. Mark unknowns and avoid recommending a plan without documented support."
      ],
      [
        "Launch QA",
        "Create a safe launch test plan for [website stack]. Include DNS, TLS, forms, backups, privacy, accessibility and rollback. Do not request secrets or credentials."
      ]
    ]
  },
  {
    "slug": "highlevel",
    "name": "HighLevel",
    "title": "Set up one lead-assignment workflow",
    "kit": "highlevel-crm-readiness-kit",
    "guide": "/compare?pair=highlevel-systeme",
    "tool": "/stack-calculator",
    "steps": [
      [
        "Map the current enquiry",
        "Use anonymised examples. Identify the lead source, qualification, owner and required response."
      ],
      [
        "Define a small pipeline",
        "Choose stages, required fields, assignment and next action; check account and messaging costs."
      ],
      [
        "Test the workflow",
        "Submit synthetic leads and test duplicate handling, overdue tasks, replies and opt-outs."
      ],
      [
        "Evaluate the pilot",
        "Compare actual staff handling time and unassigned enquiries before deciding whether to migrate more work."
      ]
    ],
    "prompts": [
      [
        "Pipeline blueprint",
        "Given [anonymised lead sources, roles and stages], design a small CRM pipeline with owners, entry criteria and exit criteria. No fake customer data. Flag missing permissions and usage costs."
      ],
      [
        "Consent-safe test matrix",
        "Create synthetic tests for duplicate enquiries, owner absence, replies and marketing opt-out. Specify expected results and evidence, without sending messages to real contacts."
      ],
      [
        "Migration decision",
        "Compare [observed staff time, subscription costs, migration costs, current problems]. Estimate break-even and identify which assumptions require a real pilot. Do not claim predicted savings are realised."
      ]
    ]
  },
  {
    "slug": "systeme-io",
    "name": "Systeme.io",
    "title": "Build a one-offer funnel and delivery flow",
    "kit": "systeme-first-funnel-kit",
    "guide": "/compare?pair=highlevel-systeme",
    "tool": "/stack-calculator",
    "steps": [
      [
        "Define a clear offer",
        "Specify the buyer, useful outcome, format and what the recipient receives."
      ],
      [
        "Map the funnel",
        "Outline page, opt-in or purchase, confirmation and delivery. Separate transactional delivery from promotional consent."
      ],
      [
        "Test the handoffs",
        "Use synthetic submissions and provider test modes; verify emails, failure paths, downloads and unsubscribe."
      ],
      [
        "Track the first campaign",
        "Tag inbound links and measure visits, opt-ins and actual paid orders. Improve one stage at a time."
      ]
    ],
    "prompts": [
      [
        "Funnel copy",
        "Draft a landing page for [offer, audience, evidence and exact deliverables]. Use specific benefits and avoid invented results, scarcity or testimonials."
      ],
      [
        "Email sequence",
        "Write one transactional resource-delivery email and three separately consented educational follow-ups for [offer]. Include unsubscribe language and useful tasks, not unsupported urgency."
      ],
      [
        "Funnel review",
        "Given [tagged visits, opt-ins, checkout starts, confirmed orders and net contribution], calculate observed stage rates, flag small samples and suggest one measurable improvement. Do not infer missing data."
      ]
    ]
  }
];
