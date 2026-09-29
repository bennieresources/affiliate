export interface AffiliateOSPublicExperimentVariant {
  id: string;
  name?: string;
  content?: {
    buttonText?: string;
    title?: string;
    description?: string;
  };
}

export interface AffiliateOSPublicExperiment {
  id: string;
  key: string;
  page?: string;
  slot?: string;
  status: string;
  winner?: string | null;
  variants: AffiliateOSPublicExperimentVariant[];
}

export interface AffiliateOSPublicConfig {
  adaptiveMerchandising: {
    enabled: boolean;
    recommendedProgram: string | null;
  };
  experiments: AffiliateOSPublicExperiment[];
  generatedAt?: string;
}

const fallback: AffiliateOSPublicConfig = {
  adaptiveMerchandising: { enabled: false, recommendedProgram: null },
  experiments: [],
};

class AffiliateOSPublicService {
  private config: AffiliateOSPublicConfig = fallback;
  private loaded = false;

  async init() {
    if (this.loaded) return;
    try {
      const response = await fetch('/api/affiliate-os/public-config', { headers: { Accept: 'application/json' } });
      if (response.ok) {
        const body = await response.json();
        this.config = {
          adaptiveMerchandising: {
            enabled: !!body?.adaptiveMerchandising?.enabled,
            recommendedProgram: body?.adaptiveMerchandising?.recommendedProgram || null,
          },
          experiments: Array.isArray(body?.experiments) ? body.experiments : [],
          generatedAt: body?.generatedAt,
        };
      }
    } catch {
      this.config = fallback;
    }
    this.loaded = true;
  }

  getConfig() {
    return this.config;
  }

  orderPrograms<T extends { slug: string }>(programs: T[]): T[] {
    const preferred = this.config.adaptiveMerchandising.enabled
      ? this.config.adaptiveMerchandising.recommendedProgram
      : null;
    if (!preferred) return programs;
    return [...programs].sort((a, b) => {
      if (a.slug === preferred && b.slug !== preferred) return -1;
      if (b.slug === preferred && a.slug !== preferred) return 1;
      return 0;
    });
  }

  private visitorId() {
    if (typeof window === 'undefined') return 'server';
    try {
      let value = localStorage.getItem('affiliate_os_visitor_id') || '';
      if (!value) {
        value = 'aos_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 10);
        localStorage.setItem('affiliate_os_visitor_id', value);
      }
      return value;
    } catch {
      return 'browser';
    }
  }

  private hash(value: string) {
    let hash = 2166136261;
    for (let i = 0; i < value.length; i++) {
      hash ^= value.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return hash >>> 0;
  }

  pickExperiment(page: string, slot: string) {
    const experiment = this.config.experiments.find((item) =>
      (!item.page || item.page === page) && item.slot === slot
    );
    if (!experiment || !experiment.variants?.length) return null;
    const winner = experiment.winner
      ? experiment.variants.find((variant) => variant.id === experiment.winner)
      : null;
    const variant = winner || experiment.variants[
      this.hash(this.visitorId() + '|' + experiment.id) % experiment.variants.length
    ];
    return { experiment, variant, visitorId: this.visitorId() };
  }

  async trackExperiment(experimentId: string, variantId: string, event: 'exposure' | 'conversion', page: string) {
    try {
      const key = 'affiliate_os_exp_' + event + '_' + experimentId + '_' + variantId + '_' + page;
      if (event === 'exposure' && typeof window !== 'undefined') {
        try {
          if (sessionStorage.getItem(key)) return;
          sessionStorage.setItem(key, '1');
        } catch {}
      }
      await fetch('/api/experiment-event', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          experimentId,
          variantId,
          event,
          visitorId: this.visitorId(),
          page,
        }),
      });
    } catch {
      // Experiment telemetry must never block a public CTA.
    }
  }
}

export const affiliateOSPublicService = new AffiliateOSPublicService();
