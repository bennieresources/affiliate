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
export const starterPreviews={
  "pod-margin-starter": {
    "sheet": "margin check",
    "headers": [
      "Product",
      "Revenue",
      "Production",
      "Shipping"
    ],
    "row": [
      "DEMO mug",
      "25",
      "9",
      "5"
    ]
  },
  "kdp-book-budget-starter": {
    "sheet": "royalty scenarios",
    "headers": [
      "Edition / market",
      "List price",
      "Royalty rate decimal",
      "Printing cost"
    ],
    "row": [
      "DEMO paperback",
      "14",
      "0.6",
      "4"
    ]
  },
  "digital-offer-starter": {
    "sheet": "buyer evidence",
    "headers": [
      "Buyer problem",
      "Current alternative",
      "Observed source / interview",
      "Date"
    ],
    "row": [
      "Hypothesis 1",
      "",
      "",
      ""
    ]
  }
};
