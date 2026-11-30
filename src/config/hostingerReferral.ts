import { useEffect, useState } from 'react';
import { HOSTINGER_OFFICIAL_URL, validatedHostingerUrl } from './hostingerLink';

type HostingerLink = { url: string; ready: boolean; source: 'firestore' | 'environment' | 'none'; paused: boolean };
const official: HostingerLink = { url: HOSTINGER_OFFICIAL_URL, ready: false, source: 'none', paused: false };
let pending: Promise<HostingerLink> | undefined;
let cached: { link: HostingerLink; expiresAt: number } | undefined;

export async function loadHostingerLink(fresh = false): Promise<HostingerLink> {
  if (fresh) {
    await pending?.catch(() => undefined);
    cached = undefined;
  }
  if (cached && cached.expiresAt > Date.now()) return cached.link;
  pending ??= fetch('/api/public/primary-partners', { cache: 'no-store' })
    .then(async response => {
      if (!response.ok) throw new Error('Hostinger referral settings unavailable.');
      const { hostinger } = await response.json();
      if (!hostinger) throw new Error('Hostinger referral settings unavailable.');
      const validUrl = hostinger.ready === true ? validatedHostingerUrl(hostinger.url) : '';
      const link: HostingerLink = {
        url: validUrl || HOSTINGER_OFFICIAL_URL,
        ready: Boolean(validUrl),
        source: validUrl && (hostinger.source === 'firestore' || hostinger.source === 'environment') ? hostinger.source : 'none',
        paused: hostinger.paused === true,
      };
      cached = { link, expiresAt: Date.now() + 30_000 };
      return link;
    }).finally(() => { pending = undefined; });
  return pending;
}

export function useHostingerLink(): HostingerLink {
  const [link, setLink] = useState<HostingerLink>(official);
  useEffect(() => {
    let active = true;
    const refresh=()=>void loadHostingerLink().then(value=>{if(active)setLink(value);}).catch(()=>{if(active)setLink(official);});
    refresh();
    const timer=window.setInterval(refresh,30000);
    return () => { active = false; window.clearInterval(timer); };
  }, []);
  return link;
}
