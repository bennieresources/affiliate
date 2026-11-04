import type { User } from 'firebase/auth';

// Keep the authenticated user only in the admin route's in-memory session.
// Firebase refreshes the ID token when headers are requested, so APIs do not
// receive a stale token after a long admin session.
let adminUser: User | null = null;

export function setAdminUser(user: User | null): void {
  adminUser = user;
}

export async function getAdminAuthorizationHeaders(): Promise<Record<string, string>> {
  if (!adminUser) return {};
  const token = await adminUser.getIdToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}
