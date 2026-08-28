import React from 'react';
import { SeoHead } from '../components/common/SeoHead';
import { FileText } from 'lucide-react';
import { motion } from 'motion/react';

export const TermsOfServiceView: React.FC<{ onNavigate: (path: string) => void }> = ({ onNavigate }) => {
  return (
    <>
      <SeoHead title="Terms of Service | Bennie Tay Resources" description="Terms of Service for resources.bennietay.com" canonicalPath="/terms" />
      <div className="w-full max-w-4xl mx-auto px-6 py-12 md:py-24">
      <div className="mb-12">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-100 text-slate-700 text-sm font-semibold mb-6">
          <FileText className="w-4 h-4 text-indigo-500" />
          <span>Legal & Compliance</span>
        </motion.div>
        <h1 className="text-4xl md:text-5xl font-black text-slate-900 mb-6 font-display tracking-tight">
          Terms of Service
        </h1>
        <p className="text-lg text-slate-600">Last updated: {new Date().toLocaleDateString()}</p>
      </div>

      <div className="prose prose-slate prose-lg max-w-none prose-headings:font-display prose-headings:font-bold prose-a:text-indigo-600">
        <h2>1. Terms</h2>
        <p>
          By accessing this Website, accessible from resources.bennietay.com, you are agreeing to be bound by these Website Terms and Conditions of Use and agree that you are responsible for the agreement with any applicable local laws. If you disagree with any of these terms, you are prohibited from accessing this site. The materials contained in this Website are protected by copyright and trade mark law.
        </p>

        <h2>2. Use License</h2>
        <p>
          Permission is granted to temporarily download one copy of the materials on Bennie Tay Resources's Website for personal, non-commercial transitory viewing only. This is the grant of a license, not a transfer of title, and under this license you may not:
        </p>
        <ul>
          <li>modify or copy the materials;</li>
          <li>use the materials for any commercial purpose or for any public display;</li>
          <li>attempt to reverse engineer any software contained on Bennie Tay Resources's Website;</li>
          <li>remove any copyright or other proprietary notations from the materials; or</li>
          <li>transfer the materials to another person or "mirror" the materials on any other server.</li>
        </ul>
        <p>
          This will let Bennie Tay Resources to terminate upon violations of any of these restrictions. Upon termination, your viewing right will also be terminated and you should destroy any downloaded materials in your possession whether it is printed or electronic format.
        </p>

        <h2>3. Disclaimer</h2>
        <p>
          All the materials on Bennie Tay Resources's Website are provided "as is". Bennie Tay Resources makes no warranties, may it be expressed or implied, therefore negates all other warranties. Furthermore, Bennie Tay Resources does not make any representations concerning the accuracy or reliability of the use of the materials on its Website or otherwise relating to such materials or any sites linked to this Website.
        </p>

        <h2>4. Limitations</h2>
        <p>
          Bennie Tay Resources or its suppliers will not be hold accountable for any damages that will arise with the use or inability to use the materials on Bennie Tay Resources's Website, even if Bennie Tay Resources or an authorize representative of this Website has been notified, orally or written, of the possibility of such damage. Some jurisdiction does not allow limitations on implied warranties or limitations of liability for incidental damages, these limitations may not apply to you.
        </p>

        <h2>5. Revisions and Errata</h2>
        <p>
          The materials appearing on Bennie Tay Resources's Website may include technical, typographical, or photographic errors. Bennie Tay Resources will not promise that any of the materials in this Website are accurate, complete, or current. Bennie Tay Resources may change the materials contained on its Website at any time without notice. Bennie Tay Resources does not make any commitment to update the materials.
        </p>

        <h2>6. Links</h2>
        <p>
          Bennie Tay Resources has not reviewed all of the sites linked to its Website and is not responsible for the contents of any such linked site. The presence of any link does not imply endorsement by Bennie Tay Resources of the site. The use of any linked website is at the user's own risk.
        </p>

        <h2>7. Site Terms of Use Modifications</h2>
        <p>
          Bennie Tay Resources may revise these Terms of Use for its Website at any time without prior notice. By using this Website, you are agreeing to be bound by the current version of these Terms and Conditions of Use.
        </p>
      </div>
    </div>
    </>

  );
};
