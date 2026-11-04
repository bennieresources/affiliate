import React from 'react';
import { ArrowUpRight, Mail, ShieldCheck } from 'lucide-react';
import { siteConfig } from '../../config/siteConfig';

interface FooterProps { onNavigate: (path: string) => void; }

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const handleNav = (path: string) => {
    onNavigate(path);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const groups = [
    { title: 'Seller tools', links: [['Free profit calculator', '/pod-profit-calculator'], ['Free POD starter kits', '/free-pod-resources'], ['Printify vs Printful', '/printify-vs-printful'], ['Software directory', '/tools']] },
    { title: 'Guides', links: [['Print on demand', '/print-on-demand'], ['Etsy pricing', '/ecommerce/etsy-pricing-strategy'], ['Case studies', '/case-studies'], ['All guides', '/guides']] },
    { title: 'About & policies', links: [['About Bennie Tay', '/about'], ['Contact', '/contact'], ['Affiliate disclosure', '/affiliate-disclosure'], ['Privacy policy', '/privacy'], ['Terms', '/terms']] },
  ];

  return (
    <footer className="resource-footer">
      <div className="resource-footer-main">
        <div className="resource-footer-brand">
          <div className="resource-footer-lockup"><span>B</span><strong>Bennie Tay <i>Resources</i></strong></div>
          <p>Practical pricing tools and guides for Etsy and print-on-demand sellers.</p>
          <a href={`mailto:${siteConfig.contactEmail}`}><Mail size={15} />{siteConfig.contactEmail}</a>
        </div>
        {groups.map((group) => <nav key={group.title} aria-label={group.title} className="resource-footer-links"><h2>{group.title}</h2><ul>{group.links.map(([label, path]) => <li key={path}><button onClick={() => handleNav(path)}>{label}</button></li>)}</ul></nav>)}
      </div>
      <div className="resource-footer-disclosure"><ShieldCheck size={17} /><p><strong>Affiliate disclosure:</strong> {siteConfig.disclaimer.short} Provider terms and pricing can change; verify current details before making a decision.</p><button onClick={() => window.dispatchEvent(new Event('cookie-preferences-open'))}>Cookie preferences</button></div>
      <div className="resource-footer-bottom"><span>© {new Date().getFullYear()} Bennie Tay · Resources for Etsy and POD sellers</span><a href={siteConfig.mainBusinessUrl} target="_blank" rel="noopener noreferrer">BennieTay.com <ArrowUpRight size={14} /></a></div>
    </footer>
  );
};
