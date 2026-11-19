export const HOSTINGER_OFFICIAL_URL = 'https://www.hostinger.com/my';

export type HostingerReferralOverride = {
  enabled: boolean;
  url: string;
};

export function validatedHostingerUrl(value: unknown): string {
  if (typeof value !== 'string' || value.length > 1800) return '';
  const url = value.trim();
  try {
    const parsed = new URL(url);
    const eligibleHost = ['hostinger.com', 'www.hostinger.com'].includes(parsed.hostname);
    const codes = parsed.searchParams.getAll('REFERRALCODE');
    if (parsed.protocol !== 'https:' || !eligibleHost || parsed.port || parsed.username ||
        parsed.password || codes.length !== 1 || !/^[a-z0-9_-]{1,128}$/i.test(codes[0])) return '';
    return url;
  } catch {
    return '';
  }
}

export function resolveHostingerLink(override: HostingerReferralOverride | undefined, envUrl: unknown) {
  const adminUrl = override?.enabled === true ? validatedHostingerUrl(override.url) : '';
  const defaultUrl = !override || (override.enabled === true && override.url === '')
    ? validatedHostingerUrl(envUrl)
    : '';
  const url = adminUrl || defaultUrl;
  return {
    url: url || HOSTINGER_OFFICIAL_URL,
    ready: Boolean(url),
    source: adminUrl ? 'firestore' as const : defaultUrl ? 'environment' as const : 'none' as const,
    paused: override?.enabled === false,
  };
}
