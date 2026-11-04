import React from 'react';
import { signInWithPopup, GoogleAuthProvider, onAuthStateChanged } from 'firebase/auth';
import { Shield } from 'lucide-react';
import { AdminView } from './AdminView';
import { auth } from '../services/firebaseAuth';
import { setAdminUser } from '../services/adminSession';

const AdminAuth = ({ children }: { children: React.ReactNode }) => {
  const [isAuthenticated, setIsAuthenticated] = React.useState(false);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState('');

  React.useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setAdminUser(null);
      if (user) {
        // The server is the source of truth for admin authorization. Do not
        // trust a client-side email allowlist, even as a convenience check.
        try {
          const token = await user.getIdToken();
          // Authorization should not wait for the full admin dataset or hang indefinitely.
          const controller = new AbortController();
          const timeout = setTimeout(() => controller.abort(), 15000);
          let res: Response;
          try {
            res = await fetch('/api/admin/verify', {
              headers: { 'Authorization': 'Bearer ' + token },
              signal: controller.signal,
              cache: 'no-store',
            });
          } finally {
            clearTimeout(timeout);
          }
          const body = await res.json().catch(() => ({}));
          if (res.ok) {
            setAdminUser(user);
            setIsAuthenticated(true);
            setError('');
          } else {
            setIsAuthenticated(false);
            if (res.status === 401) {
              await auth.signOut();
              setError('Your admin session expired or is invalid. Sign in again.');
            } else if (res.status === 403) {
              await auth.signOut();
              setError('This Google account is not authorized for the admin portal.');
            } else if (res.status === 503) {
              setError(body?.error || 'The backend database/authentication service is unavailable. Check Firebase Admin configuration.');
            } else {
              setError(body?.error || `Admin verification failed with server status ${res.status}.`);
            }
          }
        } catch (e: any) {
          setIsAuthenticated(false);
          setError(e?.message || 'Unable to verify admin access. Please retry.');
        }
      } else {
        setIsAuthenticated(false);
      }
      setLoading(false);
    });
    return () => { setAdminUser(null); unsubscribe(); };
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
    } catch (err: any) {
      setError(err.message || 'Invalid credentials');
      setLoading(false);
    }
  };

  if (loading) return <div className="min-h-screen bg-slate-900 flex items-center justify-center"><div className="animate-spin w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full" /></div>;

  if (isAuthenticated) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-900 text-slate-900 p-4">
      <form onSubmit={handleLogin} className="bg-white p-8 rounded-3xl shadow-xl max-w-sm w-full space-y-6">
        <div className="text-center space-y-2">
          <Shield className="w-10 h-10 text-indigo-600 mx-auto" />
          <h2 className="text-2xl font-bold text-slate-900">Admin Access Required</h2>
          <p className="text-xs text-slate-500">Authorized Google account required</p>
        </div>
        <div className="space-y-4">
          
          {error && <p className="text-xs text-red-500 font-medium text-center">{error}</p>}
          <button type="submit" disabled={loading} className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-xl font-bold text-sm transition-colors cursor-pointer">
            {loading ? 'Authenticating...' : 'Secure Login'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default function AdminPortal({ onNavigate }: { onNavigate: (path: string) => void }) {
  return <AdminAuth><AdminView onNavigate={onNavigate} /></AdminAuth>;
}
