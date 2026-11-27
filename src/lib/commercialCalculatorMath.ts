// All monetary inputs must share a currency. Rates are editable assumptions, not vendor quotes.
export const nonnegative = (n:number) => Number.isFinite(n) ? Math.max(0,n) : 0;
export function premiumBreakEven(monthlyFee:number, standardCost:number, premiumCost:number, orders:number) {
 const saving=nonnegative(standardCost)-nonnegative(premiumCost), fee=nonnegative(monthlyFee);
 const net=saving*nonnegative(orders)-fee;
 return {saving,net,breakEven:fee===0?0:saving>0?Math.ceil(fee/saving):null};
}
export function providerCost(base:number,shipping:number,extras:number,subscription:number,orders:number) {
 const count=nonnegative(orders);
 const variable=nonnegative(base)+nonnegative(shipping)+nonnegative(extras);
 const total=variable*count+nonnegative(subscription);
 return {variable,total,perOrder:count>0?total/count:null};
}
export function bookRoyalty(price:number,rate:number,printing:number,other:number,units:number) {
 const gross=nonnegative(price)*Math.min(100,nonnegative(rate))/100;
 const royalty=gross-nonnegative(printing);
 const contribution=royalty-nonnegative(other);
 return {gross,royalty,contribution,total:contribution*nonnegative(units)};
}
export function digitalPrice(fixed:number, variable:number, feePct:number, target:number, units:number) {
 const count=nonnegative(units), rate=Math.min(100,nonnegative(feePct))/100;
 return count>0&&rate<1?(nonnegative(variable)+(nonnegative(fixed)+nonnegative(target))/count)/(1-rate):null;
}

export function marketplaceCost(revenue:number,orders:number,feePct:number,fixedPerOrder:number,monthly:number){
 const sales=nonnegative(revenue), count=nonnegative(orders);
 return sales*Math.min(100,nonnegative(feePct))/100+count*nonnegative(fixedPerOrder)+nonnegative(monthly);
}
export function adBreakEven(revenue:number,cost:number,conversionPct:number,clickCost:number){
 const sales=nonnegative(revenue), contribution=sales-nonnegative(cost);
 const rate=Math.min(100,nonnegative(conversionPct))/100;
 const cpa=rate>0?nonnegative(clickCost)/rate:null;
 return {contribution,maxCpa:Math.max(0,contribution),maxCpc:Math.max(0,contribution)*rate,
  breakEvenRoas:contribution>0?sales/contribution:null,estimatedCpa:cpa,afterAds:cpa===null?null:contribution-cpa};
}
