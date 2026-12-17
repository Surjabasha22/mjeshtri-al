import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import AdminDashboard from '../components/AdminDashboard';
import { Hammer, Lock, Mail, AlertCircle, Loader2 } from 'lucide-react';

export default function Admin() {
  const { user, token, isAdmin, loading, login, logout } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0b3b34]"><Loader2 className="w-8 h-8 text-white animate-spin" /></div>
    );
  }

  if (isAdmin && token) {
    return <AdminDashboard token={token} onLogout={logout} />;
  }

  const handleLogin = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const { isAdmin } = await login(email, password);
      if (!isAdmin) setError('Ky llogari nuk ka qasje administratori.');
    } catch (err) {
      setError('Email ose fjalëkalim i gabuar.');
    } finally {
      setBusy(false);
    }
  };

  if (user && !isAdmin) {
    return (
      <div className="min-h-screen bg-[#0b3b34] flex items-center justify-center p-6">
        <div className="bg-white rounded-3xl p-8 max-w-md text-center">
          <AlertCircle className="w-10 h-10 text-red-500 mx-auto mb-3" />
          <h1 className="text-xl font-bold text-[#17201e]">Nuk keni qasje</h1>
          <p className="text-[#687572] mt-2 text-sm">Ky llogari nuk është administrator i platformës.</p>
          <div className="mt-5 flex gap-3 justify-center">
            <button onClick={logout} className="px-6 h-11 bg-[#0b3b34] text-white font-bold rounded-2xl">Dil</button>
            <Link to="/" className="px-6 h-11 border border-[#dfe7e4] font-bold rounded-2xl flex items-center text-[#17201e]">Faqja</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0b3b34] flex items-center justify-center p-6">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-14 h-14 bg-white/10 rounded-2xl flex items-center justify-center mx-auto mb-4"><Hammer className="w-7 h-7 text-white" /></div>
          <h1 className="text-2xl font-black text-white">Paneli i administratorit</h1>
          <p className="text-white/60 text-sm mt-1">Mjeshtri.al</p>
        </div>
        <form onSubmit={handleLogin} className="bg-white rounded-3xl p-7 space-y-4">
          {error && <div className="bg-red-50 text-red-700 text-sm rounded-2xl p-3 flex items-center gap-2"><AlertCircle className="w-4 h-4" /> {error}</div>}
          <div>
            <label className="text-sm font-semibold block mb-1 text-[#17201e]">Email</label>
            <div className="relative"><Mail className="absolute left-3 top-3 w-4 h-4 text-[#82908d]" /><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="w-full pl-9 pr-4 py-2.5 border border-[#dfe7e4] rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-[#ff7a1a]/30" /></div>
          </div>
          <div>
            <label className="text-sm font-semibold block mb-1 text-[#17201e]">Fjalëkalimi</label>
            <div className="relative"><Lock className="absolute left-3 top-3 w-4 h-4 text-[#82908d]" /><input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required className="w-full pl-9 pr-4 py-2.5 border border-[#dfe7e4] rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-[#ff7a1a]/30" /></div>
          </div>
          <button type="submit" disabled={busy} className="w-full h-12 bg-[#ff7a1a] hover:bg-[#df5e00] text-white font-bold rounded-2xl flex items-center justify-center gap-2 disabled:opacity-60">
            {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Lock className="w-4 h-4" /> Hyr</>}
          </button>
          <Link to="/" className="block text-center text-sm text-[#687572] hover:text-[#0b3b34]">← Kthehu në faqe</Link>
        </form>
      </div>
    </div>
  );
}
