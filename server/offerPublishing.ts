import { serverDataStore } from './dataStore.ts';
import { listPublicOffers } from './offerPages.ts';

const now = () => new Date().toISOString();
export const offerQueries = (name: string) => [
  { query: name + ' review and practical buying guide', contentType: 'review' },
  { query: name + ' pricing and total cost explained', contentType: 'pricing' },
  { query: name + ' alternatives and comparisons', contentType: 'alternatives' },
  { query: 'How to evaluate ' + name + ' for beginners', contentType: 'supporting' }
] as const;

/** Owner-triggered, idempotent editorial briefs. No AI requests, publishing or generated claims. */
export async function planContentForOffer(db: any, slug: string, actor: string) {
  if (!/^[a-z0-9-]{1,80}$/.test(slug)) throw new Error('Invalid offer slug.');
  const offers = await listPublicOffers(db);
  const offer = offers.find(o => o.slug === slug);
  if (!offer) throw new Error('Publish a valid, approved offer page before planning content.');
  const settings = await serverDataStore.getAdminSettings(db);
  const tool = settings.tools?.[slug];
  const rows: {id:string;query:string;created:boolean}[] = [];
  for (const item of offerQueries(offer.name)) {
    const id = 'manual_' + slug + '_' + item.contentType;
    const ref = db.collection('affiliate_os_content_queue').doc(id);
    if ((await ref.get()).exists) { rows.push({id,query:item.query,created:false}); continue; }
    await ref.create({
      id, status:'planned', source:'manual_offer', opportunityId:null, score:0,
      approvalRequired:true, createdAt:now(), createdBy:actor, qualityScore:0,
      brief: { query:item.query, suggestedTitle:item.query, contentType:item.contentType,
        primaryProgram:slug, outline:['Direct answer','Decision criteria','Evidence','Trade-offs','Alternatives','FAQs'],
        evidenceRequired:['Verify current official product information','Independent source for comparative claims','No fabricated personal testing or financial results'],
        monetization: { program:slug, placement:'decision-context' },
        internalLinkCandidates:[{title:offer.name,path:'/offers/'+slug,reason:'Approved merchant overview'}]
      },
      researchPack: {generatedAt:now(),query:item.query,
        programEvidence:{slug,name:offer.name,standardUrl:offer.standardUrl,pricingSummary:offer.pricingSummary,bestFor:offer.bestFor},
        sources: Array.isArray(tool?.editorialSources) ? tool.editorialSources : [],
        evidencePolicy:'Sources are review candidates; verify currency, claims and permitted usage before approval.'},
    });
    rows.push({id,query:item.query,created:true});
  }
  return { slug, created:rows.filter(row=>row.created).length, rows };
}
