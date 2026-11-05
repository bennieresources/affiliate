import { SeoHead } from '../components/common/SeoHead';
import { getEffectiveToolUrl } from '../config/affiliateConfig';
import { usePartnerAvailability } from '../hooks/usePartnerAvailability';
import { trackingService } from '../services/trackingService';

const sources = [
  ['Printify pricing', 'https://printify.com/pricing/'],
  ['Printify Premium terms', 'https://help.printify.com/hc/en-us/articles/4483625875601-How-does-Printify-s-Premium-plan-work'],
  ['Printify production estimates', 'https://help.printify.com/hc/en-us/articles/4483629751825-What-are-Printify-s-production-times-like'],
  ['Printify branding options', 'https://help.printify.com/hc/en-us/articles/4483609248401-How-can-I-brand-my-products'],
  ['Printful plans', 'https://www.printful.com/plans'],
  ['Printful fulfillment estimates', 'https://help.printful.com/hc/en-us/articles/50265132916241-What-s-the-estimated-delivery-time-and-how-is-it-calculated'],
  ['Printful fulfillment locations', 'https://help.printful.com/hc/en-us/articles/50265275089041-Where-are-the-Printful-fulfillment-centers-located'],
  ['Printful pack-ins', 'https://help.printful.com/hc/en-us/articles/50265462662929-How-do-I-set-up-my-branded-pack-ins'],
];

function ProviderOutboundAction({slug, name, description}: {slug: 'printify' | 'printful'; name: string; description: string}) {
  const { active } = usePartnerAvailability(slug);
  const href = active
    ? getEffectiveToolUrl(slug, { placement: 'provider-comparison-decision', article: '/printify-vs-printful' })
    : slug === 'printify' ? 'https://printify.com/' : 'https://www.printful.com/';
  return <div className="rounded-2xl border border-slate-200 bg-white p-5">
    <h3 className="text-lg font-bold text-slate-950">{name}</h3>
    <p className="mt-2 text-sm leading-6 text-slate-700">{description}</p>
    <a
      href={href}
      target="_blank"
      rel={active ? 'sponsored nofollow noopener noreferrer' : 'noopener noreferrer'}
      onClick={() => { if (active) trackingService.trackMeasurementEvent('affiliate_click', { provider: slug, placement: 'provider-comparison-decision', source_page: '/printify-vs-printful' }); }}
      className="mt-4 inline-flex min-h-11 items-center justify-center rounded-lg bg-slate-950 px-5 py-3 text-sm font-semibold text-white hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
    >
      {active ? 'Explore ' + name + ' (affiliate link)' : 'Visit ' + name + ' official website'}
    </a>
  </div>;
}

export function ProviderComparisonView() {
  return <>
    <SeoHead title="Printify vs Printful: Compare POD Costs, Fulfillment & Branding" description="Compare Printify and Printful by provider model, plans, production estimates, branding eligibility, and the total quote for your product and destination." canonicalPath="/printify-vs-printful" />
    <main className="provider-comparison-page mx-auto max-w-6xl px-5 py-12 text-slate-800">
      <p className="text-xs font-bold uppercase tracking-widest text-sky-700">Provider comparison · Reviewed November 4, 2026</p>
      <h1 className="mt-3 text-4xl font-black tracking-tight text-slate-950 md:text-5xl">Printify vs Printful: compare the order you plan to sell</h1>
      <p className="mt-5 max-w-3xl text-lg leading-8 text-slate-600">There is no universal lowest-cost or best-quality provider. Compare the same product, variant, print placement, destination, and shipping speed, then include platform fees and branding requirements.</p>
      <div className="mt-8 overflow-x-auto rounded-xl border border-slate-200">
        <table className="w-full min-w-[720px] border-collapse text-left text-sm">
          <thead className="bg-slate-900 text-white"><tr><th className="p-4">Decision point</th><th className="p-4">Printify</th><th className="p-4">Printful</th></tr></thead>
          <tbody className="divide-y divide-slate-200">
            <tr><th className="p-4 align-top">Fulfillment model</th><td className="p-4 align-top">Marketplace/network of third-party print providers. Product and provider availability vary.</td><td className="p-4 align-top">Printful fulfills through its own facilities and selected partners; location and routing depend on product and availability.</td></tr>
            <tr><th className="p-4 align-top">Plans</th><td className="p-4 align-top">Free plan; optional Premium plan can provide product discounts and other features. Check current region, billing, and eligibility terms.</td><td className="p-4 align-top">Free plan and optional paid Growth plan. Check current price, eligibility, and included benefits.</td></tr>
            <tr><th className="p-4 align-top">Production estimate</th><td className="p-4 align-top">Printify says most orders ship from production within 2–7 business days; timing varies by provider and product. This is not a delivery estimate.</td><td className="p-4 align-top">Printful says most orders are fulfilled within 2–5 business days; timing varies. Delivery estimate also includes shipping.</td></tr>
            <tr><th className="p-4 align-top">Branding</th><td className="p-4 align-top">Options depend on the chosen provider and product. Verify insert, label, and packaging availability in the current listing.</td><td className="p-4 align-top">Pack-ins and inside labels have product/facility eligibility and setup requirements; pack-ins may require approval and stocked materials.</td></tr>
            <tr><th className="p-4 align-top">What to compare</th><td className="p-4 align-top">Product cost, provider, shipping, production estimate, destination, and any split shipment.</td><td className="p-4 align-top">Product cost, fulfillment route, shipping, production estimate, destination, and eligible branding fees.</td></tr>
          </tbody>
        </table>
      </div>
      <section className="mt-10 rounded-xl bg-sky-50 p-6">
        <h2 className="text-2xl font-bold text-slate-950">A practical way to choose</h2>
        <ol className="mt-4 list-decimal space-y-2 pl-5 leading-7"><li>Choose one exact product and variant, then compare the print area and materials.</li><li>Get current production and shipping quotes to the same buyer destination.</li><li>Check sample costs, branding eligibility, stock, and refund/reprint terms.</li><li>Model fees and advertising using the <a className="font-semibold underline" href="/pod-profit-calculator">editable POD profit calculator</a>.</li><li>Order and inspect a sample before making claims about print quality or delivery.</li></ol>
      </section>
      <p className="mt-6 text-sm text-slate-600">This is a source-based comparison, not a firsthand test. Provider plans, estimates, catalog data, and policies can change; confirm terms before purchase. Some links on this site may be affiliate links, as explained in our <a className="underline" href="/affiliate-disclosure">affiliate disclosure</a>.</p>
      <section className="mt-10" aria-labelledby="provider-next-step">
        <h2 id="provider-next-step" className="text-2xl font-bold text-slate-950">Choose based on the specific order, not a brand promise</h2>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-700">
          If you need to compare quotes from several independent print providers for the same SKU and region, start by researching Printify. If you prioritize evaluating one fulfillment operation together with its eligible branding and packaging options, research Printful. Neither choice establishes that one has better print quality or lower total costs for your order.
        </p>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <ProviderOutboundAction slug="printify" name="Printify" description="Check which print providers offer your exact product and destination, request current production and shipping prices, and inspect sample quality before listing."/>
          <ProviderOutboundAction slug="printful" name="Printful" description="Check fulfillment regions, product availability, customization and branding eligibility, then compare a real landed-cost quote for the same buyer destination."/>
        </div>
        <p className="mt-4 text-xs leading-6 text-slate-600">Some buttons may use affiliate tracking and could earn this site a commission on qualifying activity, at no additional cost to you. If no affiliate destination is configured, the button opens the official provider directly. The recommendations do not imply firsthand supplier testing.</p>
      </section>
      <section className="mt-10 rounded-2xl border border-slate-200 bg-slate-50 p-6" aria-labelledby="pricing-decision">
        <h2 id="pricing-decision" className="text-xl font-bold text-slate-950">Check whether the quote leaves room for profit</h2>
        <p className="mt-2 text-sm leading-7 text-slate-700">Write down the quoted product cost, actual destination-specific shipping, any optional branding or subscription charge, marketplace transaction and payment fees, and a realistic allowance for defects, returns and advertising. Compare total contribution per order rather than a headline supplier discount. A paid plan is only useful when the incremental savings for your actual order volume exceed its incremental cost.</p>
        <nav aria-label="Pricing next steps" className="mt-4 flex flex-wrap gap-4">
          <a href="/pod-profit-calculator" className="font-semibold text-sky-800 underline">Run the free order calculator</a>
          <a href="/products/etsy-pod-pricing" className="font-semibold text-sky-800 underline">Compare several products in the optional pricing workbook</a>
        </nav>
      </section>
      <section className="mt-10"><h2 className="text-xl font-bold text-slate-950">Official sources checked</h2><ul className="mt-3 grid gap-2 sm:grid-cols-2">{sources.map(([label, url]) => <li key={url}><a className="text-sky-800 underline" href={url} target="_blank" rel="noopener noreferrer">{label}</a></li>)}</ul></section>
      <nav className="mt-10 flex flex-wrap gap-4 border-t border-slate-200 pt-6"><a className="font-semibold text-sky-800 underline" href="/printify">Printify guide</a><a className="font-semibold text-sky-800 underline" href="/printful">Printful guide</a><a className="font-semibold text-sky-800 underline" href="/pod-profit-calculator">Calculate order contribution</a></nav>
    </main>
  </>;
}
