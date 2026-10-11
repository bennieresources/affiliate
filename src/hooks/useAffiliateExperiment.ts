import { useEffect, useMemo } from 'react';
import { affiliateOSPublicService } from '../services/affiliateOSPublicService';

export function useAffiliateExperiment(slot: string) {
  const page = typeof window !== 'undefined' ? window.location.pathname : '/';
  const assignment = useMemo(() => affiliateOSPublicService.pickExperiment(page, slot), [page, slot]);

  useEffect(() => {
    if (!assignment) return;
    affiliateOSPublicService.trackExperiment(
      assignment.experiment.id,
      assignment.variant.id,
      'exposure',
      page
    );
  }, [assignment?.experiment.id, assignment?.variant.id, page]);

  const trackCtaClick = () => {
    if (!assignment) return;
    affiliateOSPublicService.trackExperiment(
      assignment.experiment.id,
      assignment.variant.id,
      'cta_click',
      page
    );
  };

  return {
    assignment,
    content: assignment?.variant?.content || {},
    trackCtaClick,
  };
}
