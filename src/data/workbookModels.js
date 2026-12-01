export const workbookModels = [
  {
    "slug": "printify",
    "title": "POD Product Pricing Workbook",
    "result": "Contribution per order",
    "period": "per order",
    "inputs": [
      [
        "Order revenue",
        25,
        0,
        100000
      ],
      [
        "Production cost",
        10,
        0,
        100000
      ],
      [
        "Seller-paid shipping",
        5,
        0,
        100000
      ],
      [
        "Selling and payment fees",
        3,
        0,
        100000
      ],
      [
        "Ads and replacement allowance",
        1,
        0,
        100000
      ]
    ],
    "formula": "B2-B3-B4-B5-B6",
    "note": "Enter total order revenue and all variable costs in one currency. Contribution excludes fixed overhead and income tax.",
    "sources": [
      "https://printify.com/pricing/",
      "https://www.etsy.com/legal/fees/"
    ]
  },
  {
    "slug": "printful",
    "title": "Sample Quality & Fulfilment Workbook",
    "result": "Contribution after reserve",
    "period": "per order",
    "inputs": [
      [
        "Order revenue",
        30,
        0,
        100000
      ],
      [
        "Production cost",
        13,
        0,
        100000
      ],
      [
        "Shipping",
        5,
        0,
        100000
      ],
      [
        "Selling and payment fees",
        3,
        0,
        100000
      ],
      [
        "Expected replacement allowance",
        2,
        0,
        100000
      ]
    ],
    "formula": "B2-B3-B4-B5-B6",
    "note": "Use actual comparable quotes. The reserve is an assumption, not a guarantee of refunds or defect rates.",
    "sources": [
      "https://www.printful.com/shipping",
      "https://help.printful.com/hc/en-us"
    ]
  },
  {
    "slug": "shopify",
    "title": "Store Launch & Break-Even Workbook",
    "result": "Monthly contribution after fixed costs",
    "period": "per month",
    "inputs": [
      [
        "Expected orders per month",
        40,
        0,
        100000
      ],
      [
        "Contribution per order before fixed costs",
        8,
        -100000,
        100000
      ],
      [
        "Store subscription per month",
        39,
        0,
        100000
      ],
      [
        "Apps and domain monthly equivalent",
        15,
        0,
        100000
      ],
      [
        "Other monthly overhead",
        20,
        0,
        100000
      ]
    ],
    "formula": "B2*B3-B4-B5-B6",
    "note": "Contribution per order already deducts variable fees, fulfilment and acquisition cost. Order count is an assumption; this is not a sales forecast.",
    "sources": [
      "https://www.shopify.com/pricing",
      "https://help.shopify.com/en/manual/intro-to-shopify"
    ]
  },
  {
    "slug": "hostinger",
    "title": "Website Launch & 36-Month Budget Workbook",
    "result": "Total 36-month cash cost",
    "period": "over 36 months",
    "inputs": [
      [
        "Initial prepaid amount",
        36,
        0,
        100000
      ],
      [
        "Renewals within 36 months",
        216,
        0,
        100000
      ],
      [
        "Domain and email costs",
        45,
        0,
        100000
      ],
      [
        "Backup and security add-ons",
        0,
        0,
        100000
      ],
      [
        "Other costs including taxes",
        15,
        0,
        100000
      ]
    ],
    "formula": "SUM(B2:B6)",
    "note": "Record actual payments due within a 36-month horizon in one currency. Do not treat a promotional monthly equivalent as a monthly bill.",
    "sources": [
      "https://www.hostinger.com/pricing",
      "https://wordpress.org/about/requirements/"
    ]
  },
  {
    "slug": "highlevel",
    "title": "CRM Workflow & Cost Justification Workbook",
    "result": "Modeled monthly capacity value less costs",
    "period": "per month",
    "inputs": [
      [
        "Staff hours saved per month",
        5,
        0,
        100000
      ],
      [
        "Loaded hourly cost",
        20,
        0,
        100000
      ],
      [
        "New monthly software cost",
        100,
        0,
        100000
      ],
      [
        "Existing monthly cost eliminated",
        20,
        0,
        100000
      ],
      [
        "Additional monthly operating cost",
        0,
        0,
        100000
      ]
    ],
    "formula": "B2*B3-B4+B5-B6",
    "note": "Time saved is capacity value, not cash savings unless actually redeployed or removed. Excludes one-time migration unless allocated to operating cost.",
    "sources": [
      "https://www.gohighlevel.com/pricing",
      "https://help.gohighlevel.com/support/home"
    ]
  },
  {
    "slug": "systeme-io",
    "title": "Funnel Launch & Conversion Workbook",
    "result": "Modeled monthly contribution",
    "period": "per month",
    "inputs": [
      [
        "Monthly qualified visits",
        1000,
        0,
        1000000
      ],
      [
        "Opt-in rate (%)",
        10,
        0,
        100
      ],
      [
        "Lead-to-order rate (%)",
        5,
        0,
        100
      ],
      [
        "Contribution per order",
        12,
        -100000,
        100000
      ],
      [
        "Monthly fixed costs",
        27,
        0,
        100000
      ]
    ],
    "formula": "B2*B3/100*B4/100*B5-B6",
    "note": "Use measured rates when available; fractional expected orders are a planning scenario, not actual sales. Contribution per order already deducts variable costs.",
    "sources": [
      "https://systeme.io/pricing",
      "https://help.systeme.io/"
    ]
  }
];
export function calculateWorkbookScenario(slug,values){const [a,b,c,d,e]=values;if(values.length!==5||values.some(v=>!Number.isFinite(v)))return null;const model=workbookModels.find(m=>m.slug===slug);if(!model||values.some((v,i)=>v<model.inputs[i][2]||v>model.inputs[i][3]))return null;switch(slug){case 'printify':case 'printful':return a-b-c-d-e;case 'shopify':return a*b-c-d-e;case 'hostinger':return a+b+c+d+e;case 'highlevel':return a*b-c+d-e;case 'systeme-io':return a*b/100*c/100*d-e;default:return null;}}
