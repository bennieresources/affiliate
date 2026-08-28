import { programsRegistry } from '../config/programsConfig';
import { ProgramConfig } from '../types';
import { adminDataService } from './adminDataService';
import { getEffectiveToolUrl } from '../config/affiliateConfig';

/**
 * Helper to get program config safely with dynamic admin/local overrides
 */
export function getProgramConfig(slug: string): ProgramConfig | undefined {
  const cleanSlug = slug.toLowerCase().replace(/^\/+|\/+$/g, '');
  const staticProg = programsRegistry[cleanSlug as keyof typeof programsRegistry];

  if (!staticProg) return undefined;

  try {
    const adminTool = adminDataService.getTool(cleanSlug);
    if (adminTool && adminTool.affiliateUrl !== undefined) {
      return { ...staticProg, affiliateUrl: adminTool.affiliateUrl };
    }
  } catch (e) {
    // Ignore hydration errors
  }
  
  return staticProg;
}

/**
 * Get all available programs
 */
export function getAllPrograms(): Record<string, ProgramConfig> {
  const programs: Record<string, ProgramConfig> = {};
  for (const slug of Object.keys(programsRegistry)) {
    const prog = getProgramConfig(slug);
    if (prog) programs[slug] = prog;
  }
  return programs;
}

/**
 * Get programs by category slug
 */
export function getProgramsByCategory(categorySlug: string): ProgramConfig[] {
  return Object.values(getAllPrograms()).filter((p) => p.categorySlug === categorySlug || categorySlug === 'all');
}

/**
 * Check if affiliate is active (URL is defined and non-empty)
 */
export function isProgramAffiliateActive(slug: string): boolean {
  const prog = getProgramConfig(slug);
  return Boolean(prog && prog.affiliateUrl && prog.affiliateUrl.trim().length > 0);
}

/**
 * Get the effective outbound URL for a program.
 * Always routes through cloaked attribution redirect /go/:slug.
 * Public pages NEVER access affiliate URLs directly.
 */
export function getEffectiveProgramUrl(slug: string, trackingPlacement?: string): string {
  const cleanSlug = slug.toLowerCase().replace(/^\/+|\/+$/g, '');
  return getEffectiveToolUrl(cleanSlug, trackingPlacement);
}
