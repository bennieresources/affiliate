import {validateCandidate,type Candidate} from './commercialOpportunityModel.ts';
export const campaignPrograms = {
  'systeme-io':'Systeme.io','highlevel':'HighLevel','hostinger':'Hostinger',
  'clickfunnels':'ClickFunnels','shopify':'Shopify','printify':'Printify','make':'Make','mailerlite':'MailerLite',
} as const;
export function buildCampaignCandidates(program:string):Candidate[]{
  if(!Object.prototype.hasOwnProperty.call(campaignPrograms,program)) throw new Error('Select a supported campaign; merchant onboarding must be completed for new programs.');
  const name=campaignPrograms[program as keyof typeof campaignPrograms];
  const plans=[
    ['review',name+' review: buyer fit, limitations and decision criteria',name+' review','commercial','review'],
    ['pricing',name+' pricing: total cost and plan selection',name+' pricing','transactional','pricing guide'],
    ['alternatives',name+' alternatives: compare business requirements',name+' alternatives','commercial','comparison'],
    ['setup-checklist',name+' setup checklist before committing to a paid plan',name+' setup checklist','informational','implementation guide'],
    ['small-business',name+' for small business: suitability and cost',name+' for small business','commercial','use case'],
  ];
  return plans.map(([suffix,title,query,intent,format])=>validateCandidate({slug:program+'-'+suffix,title,query,program,intent,format,effort:2}));
}
