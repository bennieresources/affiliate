/** Owner-supplied Hostinger link is configured in Vercel, not source control.
 * Outbound links stay direct (not /go or /r) to preserve merchant attribution.
 */
const configured = (import.meta.env.VITE_HOSTINGER_REFERRAL_URL || '').trim();
const valid = (() => {
  try {
    const u = new URL(configured);
    return u.protocol === 'https:' && (u.hostname === 'hostinger.com' || u.hostname === 'www.hostinger.com') && Boolean(u.searchParams.get('REFERRALCODE'));
  } catch { return false; }
})();
export const HOSTINGER_REFERRAL_ACTIVE = valid;
export const HOSTINGER_DESTINATION = valid ? configured : 'https://www.hostinger.com/my';
export const HOSTINGER_LINK_REL = valid ? 'sponsored nofollow noopener noreferrer' : 'noopener noreferrer';
