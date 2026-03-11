import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { StickyNote, Mail, Lock, User, Loader2, Eye, EyeOff } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Register() {
  const { registerUser } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const handleSubmit = async (e) => {
  e.preventDefault();
  if (form.password !== form.confirm) { toast.error('Passwords do not match'); return; }
  setLoading(true);
  try {
    await registerUser(form.name, form.email, form.password);
    toast.success('Account created!');
    navigate('/dashboard');
  } catch (err) {
    toast.error(err.response?.data?.message || 'Registration failed');
  } finally { setLoading(false); }
};
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-indigo-100 rounded-full blur-3xl opacity-60" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-purple-100 rounded-full blur-3xl opacity-60" />
      </div>
      <div className="relative w-full max-w-md">
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-3 mb-4">
            <div className="bg-indigo-600 p-3 rounded-2xl text-white shadow-xl shadow-indigo-200">
              <StickyNote size={28} strokeWidth={2.5} />
            </div>
            <h1 className="font-black text-3xl tracking-tight text-slate-800 italic">CloudNote</h1>
          </div>
          <p className="text-slate-400 font-medium text-sm">Create your private workspace</p>
        </div>
        <div className="bg-white rounded-[2.5rem] shadow-2xl shadow-slate-200/80 p-10 border border-slate-100">
          <h2 className="text-2xl font-black text-slate-800 tracking-tight mb-8">Create account</h2>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2">Full Name</label>
              <div className="relative">
                <User className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                <input type="text" required placeholder="John Doe" value={form.name}
                  onChange={e => setForm({ ...form, name: e.target.value })}
                  className="w-full pl-12 pr-5 py-4 bg-slate-50 border-2 border-transparent rounded-2xl text-sm font-medium focus:ring-0 focus:border-indigo-500 focus:bg-white transition-all outline-none" />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                <input type="email" required placeholder="you@example.com" value={form.email}
                  onChange={e => setForm({ ...form, email: e.target.value })}
                  className="w-full pl-12 pr-5 py-4 bg-slate-50 border-2 border-transparent rounded-2xl text-sm font-medium focus:ring-0 focus:border-indigo-500 focus:bg-white transition-all outline-none" />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2">Password</label>
              <div className="relative">
                <Lock className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                <input type={showPass ? 'text' : 'password'} required minLength={6}
                  placeholder="Min. 6 characters" value={form.password}
                  onChange={e => setForm({ ...form, password: e.target.value })}
                  className="w-full pl-12 pr-12 py-4 bg-slate-50 border-2 border-transparent rounded-2xl text-sm font-medium focus:ring-0 focus:border-indigo-500 focus:bg-white transition-all outline-none" />
                <button type="button" onClick={() => setShowPass(!showPass)}
                  className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-300 hover:text-slate-500 transition-colors">
                  {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2">Confirm Password</label>
              <div className="relative">
                <Lock className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                <input type="password" required placeholder="Repeat password" value={form.confirm}
                  onChange={e => setForm({ ...form, confirm: e.target.value })}
                  className="w-full pl-12 pr-5 py-4 bg-slate-50 border-2 border-transparent rounded-2xl text-sm font-medium focus:ring-0 focus:border-indigo-500 focus:bg-white transition-all outline-none" />
              </div>
            </div>
            <button type="submit" disabled={loading}
              className="w-full py-4 rounded-2xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-black text-sm shadow-xl shadow-indigo-200 flex items-center justify-center gap-3 transition-all active:scale-95">
              {loading && <Loader2 className="animate-spin" size={20} />}
              {loading ? 'Creating account...' : 'Get Started'}
            </button>
          </form>
          <p className="text-center text-sm font-medium text-slate-400 mt-8">
            Already have an account?{' '}
            <Link to="/login" className="text-indigo-600 font-black hover:text-indigo-700">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}