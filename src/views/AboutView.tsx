import React from 'react';
import { SeoHead } from '../components/common/SeoHead';
import { Breadcrumbs } from '../components/layout/Breadcrumbs';
import { Compass, CheckCircle2, ShieldCheck, ExternalLink, Mail, Layers, Sparkles } from 'lucide-react';
import { siteConfig } from '../config/siteConfig';

interface AboutViewProps {
  onNavigate: (path: string) => void;
}

export const AboutView: React.FC<AboutViewProps> = ({ onNavigate }) => {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-20">
      <SeoHead
        title="About Bennie Tay | Practical Online Business Resources"
        description="Learn about Bennie Tay, the testing methodology behind resources.bennietay.com, and why this resource platform was built."
        canonicalPath="/about"
      />

      <Breadcrumbs
        items={[
          { label: 'About Bennie Tay' },
        ]}
        onNavigate={onNavigate}
      />

      {/* Header */}
      <header className="my-8 space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
          <Compass className="w-3.5 h-3.5 text-emerald-600" />
          <span>About the Platform & Author</span>
        </div>

        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 tracking-tight leading-tight">
          Practical Tools & Real Experiments for Building Online
        </h1>

        <p className="text-lg sm:text-xl text-slate-600 leading-relaxed">
          I document what actually works in print on demand, ecommerce, creator tools, and digital workflows—focusing on practical testing rather than marketing hype.
        </p>
      </header>

      {/* Content */}
      <div className="prose prose-slate max-w-none space-y-10 text-slate-700 leading-relaxed text-base sm:text-lg">
        
        {/* Section: Who I Am */}
        <section className="space-y-4">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
            Who I Am
          </h2>
          <p>
            Hello, I’m <strong>Bennie Tay</strong>. I am a digital builder, web specialist, and online business experimenter.
          </p>
          <p>
            I run this resource platform to share tested workflows for creating physical products without holding inventory, optimizing ecommerce stores, and using modern software to launch online assets efficiently.
          </p>
          <p>
            I do not claim to be the world's self-proclaimed "guru", nor do I make exaggerated income promises. Instead, I focus on the unglamorous, foundational work: calculating real profit margins, testing print provider print quality, understanding Etsy SEO mechanics, and configuring modern web infrastructure.
          </p>
        </section>

        {/* Section: Why I Built This Site */}
        <section className="space-y-4">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
            Why I Built This Site
          </h2>
          <p>
            The internet is flooded with generic software comparison blogs that list 50 random tools with shallow AI-spun descriptions and misleading "Make $10k/day passively" claims. Most of these sites have never uploaded an actual design file, ordered a physical sample, or handled a customer inquiry.
          </p>
          <p>
            I created <strong>resources.bennietay.com</strong> to provide:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 my-4">
            <div className="p-5 bg-white border border-slate-200 rounded-xl shadow-2xs">
              <h4 className="font-bold text-slate-900 text-base mb-1">🔍 Real Workflows & Tutorials</h4>
              <p className="text-xs text-slate-600">Step-by-step guides showing the exact canvas sizing, DPI settings, export rules, and API connections required to succeed.</p>
            </div>
            <div className="p-5 bg-white border border-slate-200 rounded-xl shadow-2xs">
              <h4 className="font-bold text-slate-900 text-base mb-1">📊 Honest Cost Math</h4>
              <p className="text-xs text-slate-600">Formulas and interactive calculators that account for transaction fees, payment processing, shipping rates, and taxes.</p>
            </div>
            <div className="p-5 bg-white border border-slate-200 rounded-xl shadow-2xs">
              <h4 className="font-bold text-slate-900 text-base mb-1">🧪 Documented Case Studies</h4>
              <p className="text-xs text-slate-600">Real experiment logs like our Desk Mat product launch, showing both what succeeded and what required revision.</p>
            </div>
            <div className="p-5 bg-white border border-slate-200 rounded-xl shadow-2xs">
              <h4 className="font-bold text-slate-900 text-base mb-1">🛡️ Commercial Transparency</h4>
              <p className="text-xs text-slate-600">Clear disclosures on affiliate links with zero hidden agendas. If a tool has limitations, we state them openly.</p>
            </div>
          </div>
        </section>

        {/* Section: Business Separation */}
        <section className="p-6 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
          <h3 className="text-lg font-bold text-slate-900">
            Looking for Custom Website Development?
          </h3>
          <p className="text-sm text-slate-600">
            This resources website operates separately from my main client website-service business. If you need bespoke website design, custom web applications, or digital strategy consulting for your business:
          </p>
          <div className="pt-1">
            <a
              href={siteConfig.mainBusinessUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800 transition-colors"
            >
              <span>Visit bennietay.com (Main Agency Website)</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </section>

        {/* Section: Get In Touch */}
        <section className="space-y-4">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
            Get in Touch
          </h2>
          <p>
            Have feedback on a tutorial, a question about a Printify workflow, or a suggestion for a tool we should test?
          </p>
          <p>
            Reach out directly via email at{' '}
            <a href={`mailto:${siteConfig.contactEmail}`} className="text-emerald-700 font-bold underline">
              {siteConfig.contactEmail}
            </a>{' '}
            or visit our{' '}
            <button onClick={() => onNavigate('/contact')} className="text-emerald-700 font-bold underline">
              Contact Page
            </button>.
          </p>
        </section>
      </div>
    </div>
  );
};
