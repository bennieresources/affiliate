import React from 'react';
import { motion } from 'motion/react';
import { BookOpen, ArrowRight, Clock, ChevronRight } from 'lucide-react';
import { ProgramConfig, GuideArticle } from '../../types';
import { adminDataService } from '../../services/adminDataService';
import { trackingService } from '../../services/trackingService';

interface RelatedArticlesProps {
  program: ProgramConfig;
  onNavigate: (path: string) => void;
}

export const RelatedArticles: React.FC<RelatedArticlesProps> = ({ program, onNavigate }) => {
  if (!program.relatedArticles || program.relatedArticles.length === 0) return null;

  const allGuides = adminDataService.getGuides();
  
  // Match related articles
  const matchingGuides: GuideArticle[] = [];
  program.relatedArticles.forEach((slugOrCategory) => {
    const clean = slugOrCategory.toLowerCase().replace(/^\/+|\/+$/g, '');
    const found = allGuides.find(g => 
      g.slug.toLowerCase().includes(clean) || 
      g.id.toLowerCase() === clean ||
      g.category.toLowerCase().replace(/\s+/g, '-') === clean
    );
    if (found && !matchingGuides.some(m => m.id === found.id)) {
      matchingGuides.push(found);
    }
  });

  if (matchingGuides.length === 0) return null;

  const handleArticleClick = (guide: GuideArticle) => {
    trackingService.trackProgramToArticle({
      articleSlug: guide.slug,
      programSlug: program.slug,
      ctaPosition: 'related-articles-section',
    });
    onNavigate(`/${guide.slug}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <section className="py-12 sm:py-16 bg-white border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700">
              <BookOpen className="w-3.5 h-3.5 text-indigo-600" />
              <span>In-Depth Tutorials & Case Studies</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Learn More About Using {program.name}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 max-w-2xl">
              Step-by-step written tutorials, profit calculations, and technical implementation guides.
            </p>
          </div>
        </div>

        {/* Articles List / Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {matchingGuides.slice(0, 3).map((guide, index) => (
            <motion.div
              key={guide.id || index}
              whileHover={{ y: -4 }}
              transition={{ duration: 0.2 }}
              onClick={() => handleArticleClick(guide)}
              className="bg-slate-50 border border-slate-200/90 rounded-3xl p-6 shadow-2xs hover:shadow-md hover:border-indigo-200 hover:bg-white transition-all flex flex-col justify-between space-y-4 cursor-pointer group"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span className="font-semibold text-indigo-600 bg-indigo-50 px-2.5 py-0.5 rounded-full">
                    {guide.category}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {guide.readTimeMinutes || 6} min read
                  </span>
                </div>

                <h3 className="font-bold text-slate-900 text-base group-hover:text-indigo-600 transition-colors leading-snug">
                  {guide.title}
                </h3>

                <p className="text-xs sm:text-sm text-slate-600 line-clamp-2 leading-relaxed">
                  {guide.metaDescription || guide.excerpt}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-200/70 flex items-center justify-between text-xs font-bold text-indigo-600">
                <span>Read Full Guide</span>
                <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </motion.div>
          ))}
        </div>

      </div>
    </section>
  );
};
