export type PodInputs={price:number;buyerShipping:number;production:number;sellerShipping:number;transactionPct:number;processingPct:number;processingFixed:number;listingFee:number;offsitePct:number;ads:number;returns:number;other:number};
export const example:PodInputs={price:34.99,buyerShipping:0,production:12.5,sellerShipping:5.25,transactionPct:6.5,processingPct:3,processingFixed:.30,listingFee:.20,offsitePct:0,ads:2.50,returns:1,other:0};
export function calculate(input:PodInputs){
 const amt=(n:number)=>Number.isFinite(n)?Math.max(0,Math.min(n,1e6)):0;
 const rate=(n:number)=>Math.min(100,amt(n))/100;
 const revenue=amt(input.price)+amt(input.buyerShipping);
 const feeRate=rate(input.transactionPct)+rate(input.processingPct)+rate(input.offsitePct);
 const percentageFees=revenue*feeRate;
 const fixedCosts=amt(input.production)+amt(input.sellerShipping)+amt(input.processingFixed)+amt(input.listingFee)+amt(input.ads)+amt(input.returns)+amt(input.other);
 const costs=percentageFees+fixedCosts,contribution=revenue-costs;
 return{revenue,percentageFees,fixedCosts,costs,contribution,margin:revenue?contribution/revenue*100:0,breakEvenAds:Math.max(0,contribution+amt(input.ads)),breakEvenPrice:feeRate<1?Math.max(0,fixedCosts/(1-feeRate)-amt(input.buyerShipping)):null};
}
