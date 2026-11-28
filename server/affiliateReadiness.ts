/** Link-based promotion eligibility; approval metadata does not restrict activation. */
export function affiliatePromotionReady(p:any):boolean {return p?.isConfigured===true&&p?.approvalStatus!=='paused'&&p?.approvalStatus!=='rejected';}
