import { auth } from './firebaseAuth';

// Deliberately isolated from the public AdminDataService bundle.
export const getAdminAuthHeaders = async (): Promise<Record<string, string>> => {
  if (!auth.currentUser) return {};
  const token = await auth.currentUser.getIdToken();
  return { Authorization: `Bearer ${token}` };
};
