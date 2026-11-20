import React from 'react';
import { ArrowRight, ArrowUpRight, CheckCircle2, BookOpen } from 'lucide-react';
import { SeoHead } from '../components/common/SeoHead';
import { LeadMagnetCTA } from '../components/common/LeadMagnetCTA';
import { trackingService } from '../services/trackingService';
import { buyingGuides } from '../data/buyingGuides.js';

export const BuyingGuidesView: React.FC<{ slug?: string }> = ({ slug }) => {
  const primaryGuides = buyingGuides.filter(g => g.slug !== 'kit-vs-beehiiv');
  const guide = buyingGuides.find(g => g.slug === slug);

  if (!guide) {
    return (
      <main className="affiliate-workspace">
        <SeoHead
          title="Business Software Buying Guides | Bennie Tay Resources"
          description="Research-led comparisons of HighLevel, Systeme.io, CRM, lead management and business automation."
          canonicalPath="/decisions"
        />
        <div className="affiliate-intro">
          <p className="field-eyebrow">Software decision library</p>
          <h1>Buy software for the work you actually do.</h1>
          <p>Practical research guides with operational examples, official references and the questions to ask before purchasing.</p>
        </div>
        <div className="affiliate-feature-grid">
          {primaryGuides.map(g => (
            <a key={g.slug} className="affiliate-feature-card" href={'/decisions/' + g.slug}>
              <span className="affiliate-kicker">{g.category}</span>
              <h3>{g.title}</h3>
              <p>{g.description}</p>
              <span className="affiliate-card-link">Read the guide <ArrowRight size={15} /></span>
            </a>
          ))}
        </div>
      </main>
    );
  }

  const isMigrationGuide = guide.slug === 'agency-crm-migration-checklist';
  const seoTitle = isMigrationGuide
    ? 'Agency CRM Migration Checklist | Bennie Tay Resources'
    : guide.title + ' | Bennie Tay Resources';
  const seoDescription = isMigrationGuide
    ? 'Use this agency CRM migration checklist to map customer data, permissions, integrations, consent, testing and rollback before changing systems.'
    : guide.description;
  const comparisonUrl = '/compare?pair=' + guide.pair;
  const trackComparison = () => trackingService.trackComparisonOpen(guide.slug, comparisonUrl);
  const relatedGuides = isMigrationGuide
    ? [
        buyingGuides.find(g => g.slug === 'crm-for-service-business'),
        buyingGuides.find(g => g.slug === 'highlevel-pricing-total-cost'),
        buyingGuides.find(g => g.slug === 'automate-website-enquiries'),
      ].filter(Boolean)
    : primaryGuides.filter(g => g.slug !== guide.slug).slice(0, 3);

  return (
    <main className="affiliate-workspace buyer-article">
      <SeoHead
        title={seoTitle}
        description={seoDescription}
        canonicalPath={'/decisions/' + guide.slug}
        noindex={guide.slug === 'kit-vs-beehiiv'}
      />
      <nav className="buyer-breadcrumb">
        <a href="/">Home</a> / <a href="/decisions">Buying guides</a> / {guide.category}
      </nav>
      <header className="affiliate-intro">
        <p className="field-eyebrow">{guide.category} · Research-led</p>
        <h1>{guide.title}</h1>
        <p>{guide.lead}</p>
        <p className="buyer-credit"><BookOpen size={15} /> Bennie Tay Resources · Reviewed November 2026 · Official-source analysis, not hands-on testing</p>
      </header>
      <div className="buyer-content">
        <article>
          {isMigrationGuide && (
            <section className="buyer-exercise">
              <h2>Still choosing a CRM?</h2>
              <p>Compare lead assignment, client account access, and annual costs before you move any data.</p>
              <a className="field-button" href={comparisonUrl} onClick={trackComparison}>
                Compare CRM options before you migrate <ArrowRight size={15} />
              </a>
            </section>
          )}
          {guide.sections.map((s, i) => (
            <section key={i} className="buyer-text-section">
              <span className="field-path-number">{String(i + 1).padStart(2, '0')}</span>
              <h2>{s[0]}</h2>
              <p>{s[1]}</p>
            </section>
          ))}
          {(guide as any).exercise && (
            <section className="buyer-exercise">
              <p className="field-eyebrow">Worked decision example</p>
              <h2>Apply the framework</h2>
              <p>{(guide as any).exercise}</p>
              <p className="buyer-exercise-note">Illustrative only; not a customer case study or observed conversion result.</p>
            </section>
          )}
          <section className="buyer-checklist">
            <h2>Before you subscribe</h2>
            <ul>{guide.checks.map(s => <li key={s}><CheckCircle2 size={16} />{s}</li>)}</ul>
          </section>
          <section className="buyer-sources">
            <h2>Official sources</h2>
            <p>Features, pricing and eligibility can change. Use these primary sources to confirm the current position. Content is a research-led decision framework and does not claim first-hand testing.</p>
            {guide.sources.map(([name, url]) => (
              <p key={url}><a href={url} target="_blank" rel="noopener noreferrer">{name} <ArrowUpRight size={14} /></a></p>
            ))}
          </section>
          {isMigrationGuide && (
            <section className="buyer-bottom">
              <h2>Related agency CRM guides</h2>
              <p>Continue with selection, cost planning and the lead-response workflow before choosing a migration date.</p>
              <div className="affiliate-feature-grid">
                {relatedGuides.map((g: any) => (
                  <a key={g.slug} className="affiliate-feature-card" href={'/decisions/' + g.slug}>
                    <span className="affiliate-kicker">{g.category}</span>
                    <h3>{g.title}</h3>
                    <p>{g.description}</p>
                    <span className="affiliate-card-link">Read the guide <ArrowRight size={15} /></span>
                  </a>
                ))}
              </div>
            </section>
          )}
          {guide.slug !== 'kit-vs-beehiiv' && (
            guide.slug === 'agency-crm-migration-checklist'
              ? <LeadMagnetCTA resourceId="crm-decision-scorecard" resourceTitle="Free CRM Migration Readiness Scorecard" resourceSubtitle="Use the editable scorecard to compare data, permissions, consent, rollback and lead ownership before committing to a migration. Marketing emails are optional." sourceArticle={guide.slug} />
              : <LeadMagnetCTA resourceId="crm-decision-scorecard" resourceTitle="Free Software Decision Scorecard" resourceSubtitle="Get the editable weighted CRM selection worksheet and compare real alternatives on ownership, automation, usability and total cost. Marketing emails are optional." sourceArticle={guide.slug} />
          )}
        </article>
        <aside className="buyer-sidebar">
          <div>
            <p className="field-eyebrow">Decision tools</p>
            <h3>Compare, then budget.</h3>
            <p>Check the relevant alternatives and the annual impact before adding recurring expenses.</p>
            <a className="field-button" href={comparisonUrl} onClick={trackComparison}>Open comparison <ArrowRight size={15} /></a>
            <a className="field-text-button" href="/stack-calculator">Estimate software costs <ArrowRight size={15} /></a>
          </div>
        </aside>
      </div>
      <div className="buyer-bottom">
        <h2>More buying guides</h2>
        <div className="affiliate-feature-grid">
          {(isMigrationGuide ? relatedGuides : relatedGuides).map((g: any) => (
            <a key={g.slug} className="affiliate-feature-card" href={'/decisions/' + g.slug}>
              <span className="affiliate-kicker">{g.category}</span>
              <h3>{g.title}</h3>
              <span className="affiliate-card-link">Read <ArrowRight size={15} /></span>
            </a>
          ))}
        </div>
      </div>
    </main>
  );
};
