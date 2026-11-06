import React, { useCallback, useEffect, useState } from 'react';
import { Mail, RefreshCw, ShieldAlert } from 'lucide-react';
import { getAuthHeaders } from '../../services/adminDataService';

type ContactMessage = {
  id: string; name?: string; email: string; topic?: string;
  message: string; status?: string; createdAt?: string | null;
};

async function callApi(path: string, init: RequestInit = {}) {
  const response = await fetch(path, {
    ...init, cache:'no-store',
    headers:{'Content-Type':'application/json',...(await getAuthHeaders()),...(init.headers || {})},
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || 'Unable to load contact messages.');
  return data;
}

export const ContactInboxPanel: React.FC = () => {
  const [messages,setMessages] = useState<ContactMessage[]>([]);
  const [loading,setLoading] = useState(false);
  const [busyId,setBusyId] = useState('');
  const [error,setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);setError('');
    try {
      const response = await callApi('/api/admin/contacts');
      setMessages(Array.isArray(response.contacts)?response.contacts:[]);
    } catch (err: any) {setError(err?.message || 'Contact inbox unavailable.');}
    finally {setLoading(false);}
  },[]);
  useEffect(() => {void load();},[load]);

  const updateStatus = async (item: ContactMessage,status: string) => {
    setBusyId(item.id);setError('');
    try {
      await callApi('/api/admin/contacts/'+encodeURIComponent(item.id),{method:'PATCH',body:JSON.stringify({status})});
      setMessages(current=>current.map(message=>message.id===item.id?{...message,status}:message));
    } catch (err: any) {setError(err?.message || 'Update failed.');}
    finally {setBusyId('');}
  };
  const unread = messages.filter(item=>!item.status||item.status==='unread').length;
  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div><h2 className="flex items-center gap-2 font-black text-xl text-white"><Mail size={21}/> Contact Inbox</h2>
          <p className="text-slate-400 text-xs mt-2">Saved contact enquiries remain accessible here even if SMTP notifications fail. Latest 100 messages.</p></div>
        <button type="button" onClick={()=>void load()} disabled={loading} className="rounded-lg bg-indigo-700 px-4 py-2.5 text-white text-sm font-bold disabled:opacity-50 flex gap-2 items-center"><RefreshCw size={16}/>Refresh</button>
      </div>
      <div className="grid grid-cols-2 gap-3 max-w-sm">
        <div className="rounded-xl bg-slate-900 border border-slate-800 p-4"><p className="text-xs text-slate-400">Recent enquiries</p><p className="text-2xl font-black text-white mt-1">{messages.length}</p></div>
        <div className="rounded-xl bg-slate-900 border border-slate-800 p-4"><p className="text-xs text-slate-400">Unread</p><p className="text-2xl font-black text-white mt-1">{unread}</p></div>
      </div>
      {error && <p role="alert" className="text-sm text-amber-300 flex gap-2"><ShieldAlert size={17}/>{error}</p>}
      {!loading && !error && messages.length===0 && <p className="rounded-xl border border-slate-800 bg-slate-900 p-6 text-sm text-slate-400">No recorded contact messages yet.</p>}
      {loading && <p role="status" className="text-sm text-slate-300">Loading contact inbox…</p>}
      <div className="space-y-3">
        {messages.map(item=><article key={item.id} className="rounded-xl border border-slate-800 bg-slate-900 p-5">
          <div className="flex flex-wrap gap-3 justify-between items-start">
            <div><p className="font-bold text-white text-sm">{item.name || 'Visitor'} · {item.topic || 'General question'}</p>
              <a className="text-indigo-300 text-xs underline" href={'mailto:'+item.email}>{item.email}</a></div>
            <select aria-label={'Status for '+item.email} disabled={busyId===item.id} value={item.status || 'unread'} onChange={event=>void updateStatus(item,event.target.value)}
              className="rounded-lg bg-slate-800 border border-slate-700 px-3 py-2 text-xs text-white">
              {['unread','read','replied','archived'].map(status=><option key={status} value={status}>{status}</option>)}
            </select>
          </div>
          <p className="text-slate-200 text-sm whitespace-pre-wrap mt-4">{item.message}</p>
        </article>)}
      </div>
      <p className="text-xs text-slate-500">Changing a status does not send a reply. Use your email client to respond; set “replied” only after sending.</p>
    </section>
  );
};
