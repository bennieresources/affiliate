import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, BookOpen, Clock, Search, Tag, X } from 'lucide-react';
import { SeoHead } from '../components/common/SeoHead';
import { Breadcrumbs } from '../components/layout/Breadcrumbs';
import { ToolCard } from '../components/common/ToolCard';
import { toolsRegistry } from '../config/affiliateConfig';
import { allGuides } from '../data/guidesData';
import { adminDataService } from '../services/adminDataService';
import { categoriesList } from '../config/siteConfig';
import type { CategoryId, GuideArticle } from '../types';

interface CategoryViewProps {
  categoryId?: CategoryId | 'all';
  onNavigate: (path: string) => void;
}

const guideImage = (guide: GuideArticle) =>
  guide.coverImage || '/images/editorial/field-guide-hero.jpg';

export const CategoryView: React.FC<CategoryViewProps> = ({ categoryId = 'all', onNavigate }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<string>(categoryId === 'all' ? 'all' : categoryId);
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [cmsGuides, setCmsGuides] = useState<GuideArticle[]>(() => adminDataService.getGuides());

  useEffect(() => {
    const refreshGuides = () => setCmsGuides(adminDataService.getGuides());
    window.addEventListener('public-settings-ready', refreshGuides);
    refreshGuides();
    return () => window.removeEventListener('public-settings-ready', refreshGuides);
  }, []);

  const guides = useMemo(() => {
    const bySlug = new Map(allGuides.map((guide) => [guide.slug, guide]));
    cmsGuides.forEach((guide) => bySlug.set(guide.slug, guide));
    return Array.from(bySlug.values());
  }, [cmsGuides]);

  const categoryMeta = categoriesList.find((c) => c.id === categoryId);

  const allTags = useMemo(() => {
    const set = new Set<string>();
    guides.forEach((guide) => guide.tags?.forEach((tag) => set.add(tag)));
    return Array.from(set).slice(0, 8);
  }, [guides]);

  const filteredGuides = useMemo(() => {
    return guides.filter((guide) => {
      const matchesCategory = selectedFilter === 'all' || guide.category === selectedFilter;
      const matchesTag = !selectedTag || guide.tags.includes(selectedTag);
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        q === '' ||
        guide.title.toLowerCase().includes(q) ||
        guide.excerpt.toLowerCase().includes(q) ||
        guide.tags.some((tag) => tag.toLowerCase().includes(q));
      return matchesCategory && matchesTag && matchesSearch;
    });
  }, [guides, selectedFilter, selectedTag, searchQuery]);

  const leadGuide = filteredGuides[0];
  const secondaryGuides = filteredGuides.slice(1);

  const relevantTools = Object.values(toolsRegistry).filter((tool) => {
    if (selectedFilter === 'all') return true;
    return tool.category === selectedFilter;
  });

  const getPageTitle = () => {
    if (categoryId === 'ecommerce') return 'Ecommerce & Store Strategy';
    if (categoryId === 'creator-tools') return 'Creator & Design Software';
    if (categoryId === 'website-tools') return 'Website & Online Infrastructure';
    if (categoryId === 'print-on-demand') return 'Print on Demand Hub';
    return 'Guides for Building and Selling Online';
  };

  const getPageDescription = () => {
    if (categoryMeta) return categoryMeta.description;
    return 'Practical tutorials, reviews and working notes for print on demand, ecommerce, creator tools and independent websites.';
  };

  const getCategoryInsight = () => {
    if (selectedFilter === 'print-on-demand' || categoryId === 'print-on-demand') {
      return {
        label: 'Working note',
        title: 'Order one sample before you publish broadly.',
        text: 'Check print alignment, colour, packaging and delivery yourself before relying on a provider at scale.',
      };
    }
    if (selectedFilter === 'ecommerce' || categoryId === 'ecommerce') {
      return {
        label: 'Working note',
        title: 'Price from the real landed cost.',
        text: 'Include marketplace fees, payment processing, fulfilment and shipping before deciding whether a product has enough margin.',
      };
    }
    if (selectedFilter === 'creator-tools' || categoryId === 'creator-tools') {
      return {
        label: 'Working note',
        title: 'Keep the source file larger than the final output.',
        text: 'For print work, export at the provider’s required dimensions and inspect the file at full size before uploading.',
      };
    }
    return {
      label: 'Working note',
      title: 'Use the smallest stack that does the job.',
      text: 'A domain, reliable hosting and a clear publishing workflow are enough for many early-stage resource sites.',
    };
  };

  const currentInsight = getCategoryInsight();

  const openGuide = (guide: GuideArticle) => {
    onNavigate(`/${guide.slug}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="category-library-view max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24">
      <SeoHead
        title={getPageTitle()}
        description={getPageDescription()}
        canonicalPath={categoryId === 'all' ? '/guides' : `/${categoryId}`}
      />

      <Breadcrumbs
        items={[
          { label: 'Resources', path: '/guides' },
          { label: getPageTitle() },
        ]}
        onNavigate={onNavigate}
      />

      <header className="category-archive-header">
        <p className="category-kicker"><BookOpen className="w-4 h-4" /> Resource library</p>
        <h1>{getPageTitle()}</h1>
        <p>{getPageDescription()}</p>
      </header>

      <section className="category-filter-panel" aria-label="Guide filters">
        <div className="category-filter-row">
          <div className="category-topic-filters" role="group" aria-label="Filter by topic">
            <button
              onClick={() => setSelectedFilter('all')}
              className={`category-filter-button ${selectedFilter === 'all' ? 'is-active' : ''}`}
            >
              All topics <span>{guides.length}</span>
            </button>
            {categoriesList.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedFilter(cat.id)}
                className={`category-filter-button ${selectedFilter === cat.id ? 'is-active' : ''}`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          <div className="category-search">
            <Search className="w-4 h-4" />
            <input
              type="text"
              placeholder="Search guides"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              aria-label="Search guides"
            />
            {searchQuery && (
              <button onClick={() => setSearchQuery('')} aria-label="Clear search">
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        <div className="category-tag-row">
          <span className="category-tag-label"><Tag className="w-3.5 h-3.5" /> Topics</span>
          {allTags.map((tag) => (
            <button
              key={tag}
              onClick={() => setSelectedTag(selectedTag === tag ? null : tag)}
              className={`category-tag-button ${selectedTag === tag ? 'is-active' : ''}`}
            >
              {tag}
            </button>
          ))}
          {selectedTag && (
            <button onClick={() => setSelectedTag(null)} className="category-clear-filter">
              Clear
            </button>
          )}
        </div>
      </section>

      <section className="category-articles-section">
        <div className="category-section-heading">
          <h2>Articles & tutorials</h2>
          <span>{filteredGuides.length} {filteredGuides.length === 1 ? 'resource' : 'resources'}</span>
        </div>

        {filteredGuides.length > 0 ? (
          <>
            <div className="category-feature-layout">
              {leadGuide && (
                <article className="category-feature-story" onClick={() => openGuide(leadGuide)}>
                  <figure className="category-feature-media">
                    <img
                      src={guideImage(leadGuide)}
                      alt={leadGuide.coverAlt || leadGuide.title}
                      loading="eager"
                    />
                  </figure>

                  <div className="category-feature-copy">
                    <div className="category-meta-line">
                      <span>{leadGuide.category.replace('-', ' ')}</span>
                      <span><Clock className="w-3.5 h-3.5" /> {leadGuide.readTimeMinutes} min read</span>
                    </div>

                    <h3>{leadGuide.title}</h3>
                    <p>{leadGuide.excerpt}</p>

                    {leadGuide.tags.length > 0 && (
                      <div className="category-inline-tags" aria-label="Article topics">
                        {leadGuide.tags.slice(0, 4).map((tag) => <span key={tag}>{tag}</span>)}
                      </div>
                    )}

                    <div className="category-read-link">
                      <span>Read the guide</span>
                      <ArrowRight className="w-4 h-4" />
                    </div>
                  </div>
                </article>
              )}

              <aside className="category-insight">
                <span>{currentInsight.label}</span>
                <h4>{currentInsight.title}</h4>
                <p>{currentInsight.text}</p>
              </aside>
            </div>

            {secondaryGuides.length > 0 && (
              <div className="category-guide-list">
                {secondaryGuides.map((guide) => (
                  <article
                    key={guide.id}
                    className="category-guide-row"
                    onClick={() => openGuide(guide)}
                  >
                    <figure className="category-guide-media">
                      <img
                        src={guideImage(guide)}
                        alt={guide.coverAlt || guide.title}
                        loading="lazy"
                      />
                    </figure>

                    <div className="category-guide-copy">
                      <div className="category-meta-line">
                        <span>{guide.category.replace('-', ' ')}</span>
                        <span><Clock className="w-3.5 h-3.5" /> {guide.readTimeMinutes} min</span>
                      </div>
                      <h3>{guide.title}</h3>
                      <p>{guide.excerpt}</p>
                    </div>

                    <div className="category-row-link">
                      <span>Read</span>
                      <ArrowRight className="w-4 h-4" />
                    </div>
                  </article>
                ))}
              </div>
            )}
          </>
        ) : (
          <div className="category-empty-state">
            <h3>No matching guides</h3>
            <p>Try another search term or clear the active filters.</p>
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedFilter('all');
                setSelectedTag(null);
              }}
            >
              Reset filters
            </button>
          </div>
        )}
      </section>

      {relevantTools.length > 0 && (
        <section className="category-tools-section">
          <div className="category-section-heading category-tools-heading">
            <div>
              <span className="category-tools-kicker">Software worth comparing</span>
              <h2>Tools related to {getPageTitle()}</h2>
            </div>
            <p>Compare the options and check current pricing and terms with the provider before you buy.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {relevantTools.map((tool) => (
              <ToolCard
                key={tool.slug}
                tool={tool}
                trackingPlacement={`category-${categoryId}-${tool.slug}`}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
