export const commercialV2Products=[
  {
    "id": "pod-margin-starter",
    "slug": "pod-margin-starter",
    "name": "POD Margin Check Workbook",
    "priceCents": 999,
    "tagline": "Check ten product prices before you publish.",
    "description": "Three worksheets for order contribution, discount limits and a dated fee-and-cost register. Enter your own costs and compare ten product rows.",
    "audience": "POD sellers who need a focused pricing review.",
    "sheets": 3,
    "bullets": [
      "10 editable product rows with contribution formulas",
      "Discount ceiling and price-floor calculations",
      "Supplier and marketplace evidence register"
    ],
    "next": "etsy-pod-pricing",
    "category": "POD",
    "freePath": "/launch-kits/print-on-demand"
  },
  {
    "id": "kdp-book-budget-starter",
    "slug": "kdp-book-budget-starter",
    "name": "Book Budget & Royalty Workbook",
    "priceCents": 999,
    "tagline": "Work out the cost of one book release.",
    "description": "Three worksheets for royalty scenarios, fixed release costs and cost recovery. Compare six edition/marketplace scenarios and record actual quotations.",
    "audience": "Independent authors planning their first release.",
    "sheets": 3,
    "bullets": [
      "Six editable royalty scenarios",
      "Fixed-cost budget with planned and actual amounts",
      "Break-even copies with nonpositive-margin warning"
    ],
    "next": "kdp-publishing-planner",
    "category": "Publishing",
    "freePath": "/launch-kits/kdp"
  },
  {
    "id": "digital-offer-starter",
    "slug": "digital-offer-starter",
    "name": "Digital Offer Validation Workbook",
    "priceCents": 999,
    "tagline": "Decide whether a downloadable offer deserves a launch.",
    "description": "Three worksheets for customer evidence, pricing scenarios and a first campaign review. Compare six price and order scenarios; record evidence instead of guessing demand.",
    "audience": "Creators validating one downloadable product.",
    "sheets": 3,
    "bullets": [
      "Ten buyer-evidence records",
      "Six price and order scenarios with contribution formulas",
      "Four-week campaign decision log"
    ],
    "next": "digital-product-launch-planner",
    "category": "Digital products",
    "freePath": "/launch-kits/ecommerce"
  },
  {
    "id": "creator-launch-bundle",
    "slug": "creator-launch-bundle",
    "name": "Author & Digital Creator Planning Bundle",
    "priceCents": 3200,
    "tagline": "Plan a book and a related digital product together.",
    "description": "The complete KDP Publishing Economics Planner and Digital Product Launch Planner combined into one 12-sheet workbook, with individual CSVs and a combined operating guide. Buy only if you need both workflows.",
    "audience": "Authors and creators preparing both a book and downloadable products.",
    "sheets": 12,
    "bullets": [
      "All six publishing worksheets",
      "All six digital-product worksheets",
      "One combined Excel workbook, CSVs and operating guide"
    ],
    "category": "Publishing & digital products",
    "freePath": "/launch-kits/kdp",
    "components": [
      "kdp-publishing-planner",
      "digital-product-launch-planner"
    ]
  }
];
export const starterSheets={
  "pod-margin-starter": {
    "01-margin-check.csv": [
      [
        "Product",
        "Revenue",
        "Production",
        "Shipping",
        "Selling fees",
        "Advertising",
        "Return reserve",
        "Contribution",
        "Contribution %"
      ],
      [
        "DEMO mug",
        "25",
        "9",
        "5",
        "3",
        "2",
        "1",
        "=IF(COUNT(B2:G2)=6,B2-SUM(C2:G2),\"\")",
        "=IFERROR(H2/B2,\"\")"
      ],
      [
        "Product 2",
        "",
        "",
        "",
        "",
        "",
        "",
        "=IF(COUNT(B3:G3)=6,B3-SUM(C3:G3),\"\")",
        "=IFERROR(H3/B3,\"\")"
      ],
      [
        "Product 3",
        "",
        "",
        "",
        "",
        "",
        "",
        "=IF(COUNT(B4:G4)=6,B4-SUM(C4:G4),\"\")",
        "=IFERROR(H4/B4,\"\")"
      ],
      [
        "Product 4",
        "",
        "",
        "",
        "",
        "",
        "",
        "=IF(COUNT(B5:G5)=6,B5-SUM(C5:G5),\"\")",
        "=IFERROR(H5/B5,\"\")"
      ],
      [
        "Product 5",
        "",
        "",
        "",
        "",
        "",
        "",
        "=IF(COUNT(B6:G6)=6,B6-SUM(C6:G6),\"\")",
        "=IFERROR(H6/B6,\"\")"
      ],
      [
        "Product 6",
        "",
        "",
        "",
        "",
        "",
        "",
        "=IF(COUNT(B7:G7)=6,B7-SUM(C7:G7),\"\")",
        "=IFERROR(H7/B7,\"\")"
      ],
      [
        "Product 7",
        "",
        "",
        "",
        "",
        "",
        "",
        "=IF(COUNT(B8:G8)=6,B8-SUM(C8:G8),\"\")",
        "=IFERROR(H8/B8,\"\")"
      ],
      [
        "Product 8",
        "",
        "",
        "",
        "",
        "",
        "",
        "=IF(COUNT(B9:G9)=6,B9-SUM(C9:G9),\"\")",
        "=IFERROR(H9/B9,\"\")"
      ],
      [
        "Product 9",
        "",
        "",
        "",
        "",
        "",
        "",
        "=IF(COUNT(B10:G10)=6,B10-SUM(C10:G10),\"\")",
        "=IFERROR(H10/B10,\"\")"
      ],
      [
        "Product 10",
        "",
        "",
        "",
        "",
        "",
        "",
        "=IF(COUNT(B11:G11)=6,B11-SUM(C11:G11),\"\")",
        "=IFERROR(H11/B11,\"\")"
      ]
    ],
    "02-discount-limits.csv": [
      [
        "Product",
        "List price",
        "Fixed variable costs",
        "Revenue fee rate decimal",
        "Retained contribution target",
        "Minimum selling price",
        "Maximum discount decimal"
      ],
      [
        "DEMO mug",
        "30",
        "17",
        "0.1",
        "5",
        "=IF(AND(COUNT(B2:E2)=4,D2>=0,D2<1),(C2+E2)/(1-D2),\"\")",
        "=IFERROR(MAX(0,1-F2/B2),\"\")"
      ],
      [
        "Product 2",
        "",
        "",
        "",
        "",
        "=IF(AND(COUNT(B3:E3)=4,D3>=0,D3<1),(C3+E3)/(1-D3),\"\")",
        "=IFERROR(MAX(0,1-F3/B3),\"\")"
      ],
      [
        "Product 3",
        "",
        "",
        "",
        "",
        "=IF(AND(COUNT(B4:E4)=4,D4>=0,D4<1),(C4+E4)/(1-D4),\"\")",
        "=IFERROR(MAX(0,1-F4/B4),\"\")"
      ],
      [
        "Product 4",
        "",
        "",
        "",
        "",
        "=IF(AND(COUNT(B5:E5)=4,D5>=0,D5<1),(C5+E5)/(1-D5),\"\")",
        "=IFERROR(MAX(0,1-F5/B5),\"\")"
      ],
      [
        "Product 5",
        "",
        "",
        "",
        "",
        "=IF(AND(COUNT(B6:E6)=4,D6>=0,D6<1),(C6+E6)/(1-D6),\"\")",
        "=IFERROR(MAX(0,1-F6/B6),\"\")"
      ],
      [
        "Product 6",
        "",
        "",
        "",
        "",
        "=IF(AND(COUNT(B7:E7)=4,D7>=0,D7<1),(C7+E7)/(1-D7),\"\")",
        "=IFERROR(MAX(0,1-F7/B7),\"\")"
      ],
      [
        "Product 7",
        "",
        "",
        "",
        "",
        "=IF(AND(COUNT(B8:E8)=4,D8>=0,D8<1),(C8+E8)/(1-D8),\"\")",
        "=IFERROR(MAX(0,1-F8/B8),\"\")"
      ],
      [
        "Product 8",
        "",
        "",
        "",
        "",
        "=IF(AND(COUNT(B9:E9)=4,D9>=0,D9<1),(C9+E9)/(1-D9),\"\")",
        "=IFERROR(MAX(0,1-F9/B9),\"\")"
      ],
      [
        "Product 9",
        "",
        "",
        "",
        "",
        "=IF(AND(COUNT(B10:E10)=4,D10>=0,D10<1),(C10+E10)/(1-D10),\"\")",
        "=IFERROR(MAX(0,1-F10/B10),\"\")"
      ],
      [
        "Product 10",
        "",
        "",
        "",
        "",
        "=IF(AND(COUNT(B11:E11)=4,D11>=0,D11<1),(C11+E11)/(1-D11),\"\")",
        "=IFERROR(MAX(0,1-F11/B11),\"\")"
      ]
    ],
    "03-cost-evidence.csv": [
      [
        "Input",
        "Current amount",
        "Currency",
        "Region",
        "Official source / quote",
        "Checked date",
        "Action if changed"
      ],
      [
        "Production quote",
        "",
        "USD",
        "",
        "",
        "",
        "Update margin model"
      ],
      [
        "Shipping quote",
        "",
        "USD",
        "",
        "",
        "",
        "Check seller-paid shipping"
      ],
      [
        "Marketplace fee",
        "",
        "USD",
        "",
        "https://www.etsy.com/legal/fees/",
        "",
        "Verify fee base"
      ],
      [
        "Payment fee",
        "",
        "USD",
        "",
        "",
        "",
        "Verify applicable market"
      ],
      [
        "Advertising and reserve",
        "",
        "USD",
        "",
        "",
        "",
        "Use actual records"
      ]
    ]
  },
  "kdp-book-budget-starter": {
    "01-royalty-scenarios.csv": [
      [
        "Edition / market",
        "List price",
        "Royalty rate decimal",
        "Printing cost",
        "Other per-copy expense",
        "Contribution per copy"
      ],
      [
        "DEMO paperback",
        "14",
        "0.6",
        "4",
        "0.4",
        "=IF(COUNT(B2:E2)=4,B2*C2-D2-E2,\"\")"
      ],
      [
        "Edition 2",
        "",
        "",
        "",
        "",
        "=IF(COUNT(B3:E3)=4,B3*C3-D3-E3,\"\")"
      ],
      [
        "Edition 3",
        "",
        "",
        "",
        "",
        "=IF(COUNT(B4:E4)=4,B4*C4-D4-E4,\"\")"
      ],
      [
        "Edition 4",
        "",
        "",
        "",
        "",
        "=IF(COUNT(B5:E5)=4,B5*C5-D5-E5,\"\")"
      ],
      [
        "Edition 5",
        "",
        "",
        "",
        "",
        "=IF(COUNT(B6:E6)=4,B6*C6-D6-E6,\"\")"
      ],
      [
        "Edition 6",
        "",
        "",
        "",
        "",
        "=IF(COUNT(B7:E7)=4,B7*C7-D7-E7,\"\")"
      ]
    ],
    "02-release-budget.csv": [
      [
        "Expense",
        "Planned",
        "Actual",
        "Variance actual less planned",
        "Quote / evidence"
      ],
      [
        "Editing",
        "",
        "",
        "=IF(COUNT(B2:C2)=2,C2-B2,\"\")",
        ""
      ],
      [
        "Cover design",
        "",
        "",
        "=IF(COUNT(B3:C3)=2,C3-B3,\"\")",
        ""
      ],
      [
        "Layout",
        "",
        "",
        "=IF(COUNT(B4:C4)=2,C4-B4,\"\")",
        ""
      ],
      [
        "Proof copies and delivery",
        "",
        "",
        "=IF(COUNT(B5:C5)=2,C5-B5,\"\")",
        ""
      ],
      [
        "Rights and licences",
        "",
        "",
        "=IF(COUNT(B6:C6)=2,C6-B6,\"\")",
        ""
      ],
      [
        "Launch advertising",
        "",
        "",
        "=IF(COUNT(B7:C7)=2,C7-B7,\"\")",
        ""
      ],
      [
        "Other",
        "",
        "",
        "=IF(COUNT(B8:C8)=2,C8-B8,\"\")",
        ""
      ],
      [
        "Total",
        "=SUM(B2:B8)",
        "=SUM(C2:C8)",
        "=C9-B9",
        "Use one currency"
      ]
    ],
    "03-cost-recovery.csv": [
      [
        "Scenario",
        "Fixed release cost",
        "Contribution per copy",
        "Break-even copies",
        "Target additional contribution",
        "Required copies"
      ],
      [
        "DEMO paperback",
        "280",
        "4",
        "=IF(C2>0,ROUNDUP(B2/C2,0),\"Not attainable\")",
        "120",
        "=IF(C2>0,ROUNDUP((B2+E2)/C2,0),\"Not attainable\")"
      ],
      [
        "Your edition",
        "",
        "",
        "=IF(AND(COUNT(B3:C3)=2,C3>0),ROUNDUP(B3/C3,0),\"Not attainable\")",
        "",
        "=IF(AND(COUNT(B3:C3,E3)=3,C3>0),ROUNDUP((B3+E3)/C3,0),\"Not attainable\")"
      ]
    ]
  },
  "digital-offer-starter": {
    "01-buyer-evidence.csv": [
      [
        "Buyer problem",
        "Current alternative",
        "Observed source / interview",
        "Date",
        "Evidence strength",
        "What would disprove demand?",
        "Next test"
      ],
      [
        "Hypothesis 1",
        "",
        "",
        "",
        "Unverified",
        "",
        ""
      ],
      [
        "Hypothesis 2",
        "",
        "",
        "",
        "Unverified",
        "",
        ""
      ],
      [
        "Hypothesis 3",
        "",
        "",
        "",
        "Unverified",
        "",
        ""
      ],
      [
        "Hypothesis 4",
        "",
        "",
        "",
        "Unverified",
        "",
        ""
      ],
      [
        "Hypothesis 5",
        "",
        "",
        "",
        "Unverified",
        "",
        ""
      ],
      [
        "Hypothesis 6",
        "",
        "",
        "",
        "Unverified",
        "",
        ""
      ],
      [
        "Hypothesis 7",
        "",
        "",
        "",
        "Unverified",
        "",
        ""
      ],
      [
        "Hypothesis 8",
        "",
        "",
        "",
        "Unverified",
        "",
        ""
      ],
      [
        "Hypothesis 9",
        "",
        "",
        "",
        "Unverified",
        "",
        ""
      ],
      [
        "Hypothesis 10",
        "",
        "",
        "",
        "Unverified",
        "",
        ""
      ]
    ],
    "02-offer-scenarios.csv": [
      [
        "Scenario",
        "Price",
        "Orders",
        "Variable cost per order",
        "Revenue fee rate decimal",
        "Fixed launch cost",
        "Gross revenue",
        "Contribution"
      ],
      [
        "DEMO only",
        "9.99",
        "30",
        "0.5",
        "0.1",
        "50",
        "=IF(COUNT(B2:F2)=5,B2*C2,\"\")",
        "=IF(COUNT(B2:F2)=5,G2-C2*D2-G2*E2-F2,\"\")"
      ],
      [
        "Scenario 2",
        "",
        "",
        "",
        "",
        "",
        "=IF(COUNT(B3:F3)=5,B3*C3,\"\")",
        "=IF(COUNT(B3:F3)=5,G3-C3*D3-G3*E3-F3,\"\")"
      ],
      [
        "Scenario 3",
        "",
        "",
        "",
        "",
        "",
        "=IF(COUNT(B4:F4)=5,B4*C4,\"\")",
        "=IF(COUNT(B4:F4)=5,G4-C4*D4-G4*E4-F4,\"\")"
      ],
      [
        "Scenario 4",
        "",
        "",
        "",
        "",
        "",
        "=IF(COUNT(B5:F5)=5,B5*C5,\"\")",
        "=IF(COUNT(B5:F5)=5,G5-C5*D5-G5*E5-F5,\"\")"
      ],
      [
        "Scenario 5",
        "",
        "",
        "",
        "",
        "",
        "=IF(COUNT(B6:F6)=5,B6*C6,\"\")",
        "=IF(COUNT(B6:F6)=5,G6-C6*D6-G6*E6-F6,\"\")"
      ],
      [
        "Scenario 6",
        "",
        "",
        "",
        "",
        "",
        "=IF(COUNT(B7:F7)=5,B7*C7,\"\")",
        "=IF(COUNT(B7:F7)=5,G7-C7*D7-G7*E7-F7,\"\")"
      ]
    ],
    "03-campaign-review.csv": [
      [
        "Week",
        "Qualified visits",
        "Paid orders",
        "Refunded orders",
        "Gross",
        "Refunds amount",
        "Variable costs",
        "Ad spend",
        "Contribution before fixed costs",
        "Order rate",
        "Next decision"
      ],
      [
        "Week 1",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "=IF(COUNT(E2:H2)=4,E2-SUM(F2:H2),\"\")",
        "=IFERROR(C2/B2,\"\")",
        "Collect comparable data"
      ],
      [
        "Week 2",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "=IF(COUNT(E3:H3)=4,E3-SUM(F3:H3),\"\")",
        "=IFERROR(C3/B3,\"\")",
        "Collect comparable data"
      ],
      [
        "Week 3",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "=IF(COUNT(E4:H4)=4,E4-SUM(F4:H4),\"\")",
        "=IFERROR(C4/B4,\"\")",
        "Collect comparable data"
      ],
      [
        "Week 4",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "=IF(COUNT(E5:H5)=4,E5-SUM(F5:H5),\"\")",
        "=IFERROR(C5/B5,\"\")",
        "Collect comparable data"
      ]
    ]
  }
};
export const starterGuides={
  "pod-margin-starter": {
    "title": "POD Margin Check Operating Guide",
    "intro": "Use ten product rows in a single currency. Examples are hypothetical; replace every cost and fee with actual records.",
    "sections": [
      [
        "Contribution",
        "Enter every variable cost, including zero where no expense applies. Contribution excludes fixed overhead and tax."
      ],
      [
        "Discount limit",
        "Use the applicable revenue fee rate as a decimal and retain a desired amount. If the price floor exceeds the list price, a discount is not supported."
      ],
      [
        "Evidence",
        "Record provider, location, date and actual fee basis. Recheck the source before changing the price."
      ]
    ]
  },
  "kdp-book-budget-starter": {
    "title": "Book Budget & Royalty Operating Guide",
    "intro": "Use exact edition and marketplace terms. The demo is not a current KDP quotation.",
    "sections": [
      [
        "Royalty",
        "Enter the applicable rate as a decimal and printing cost for the exact edition. Check any price tier at the intended list price."
      ],
      [
        "Budget",
        "Keep fixed preparation costs separate from per-copy costs and preserve quotes. Enter zero where a cost does not apply."
      ],
      [
        "Recovery",
        "Divide the fixed cost and desired retained contribution by positive per-copy contribution; round up. Negative or zero contribution cannot recover the budget."
      ]
    ]
  },
  "digital-offer-starter": {
    "title": "Digital Offer Validation Operating Guide",
    "intro": "Record observations rather than invented demand; example numbers are planning assumptions.",
    "sections": [
      [
        "Buyer evidence",
        "Specify a customer problem, existing alternatives and what would disprove demand."
      ],
      [
        "Price",
        "Compare six scenarios using variable costs, fees and fixed launch expense. Use one currency and enter zero when not applicable."
      ],
      [
        "Campaign review",
        "Record actual paid orders, refunds and cost for matched periods. Gross is not profit and small samples cannot establish repeatable demand."
      ]
    ]
  },
  "creator-launch-bundle": {
    "title": "Author & Digital Creator Bundle Operating Guide",
    "intro": "Includes the complete six-sheet publishing planner and six-sheet digital product planner, not a claim of sales or earnings.",
    "sections": [
      [
        "Book planning",
        "Use the six Book worksheets for royalty, budget, cost recovery, source evidence, release checks and performance. Check marketplace and format before setting the price."
      ],
      [
        "Digital offer",
        "Use the six Digital worksheets to capture buyer evidence, price model, price scenarios, launch checks, funnel metrics and decision review."
      ],
      [
        "Review",
        "Keep book royalty and digital product revenue separate; record actual costs, refunds and receipts. Avoid double-counting shared expenses."
      ]
    ]
  }
};
