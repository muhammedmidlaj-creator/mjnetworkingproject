import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ArrowLeft, Binary, CheckCircle2, KeyRound, LogIn, Mail, ShieldCheck, UserPlus } from 'lucide-react';
import { api, errorMessage } from '../lib/api';
import { useAuth } from '../lib/auth';
import { useToast } from '../components/ui';

function AuthFrame({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <Link to="/" className="mb-6 flex items-center justify-center gap-2.5">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-gold-400 text-ink-950">
            <Binary size={20} strokeWidth={2.4} />
          </span>
          <span>
            <span className="block text-sm font-bold tracking-wide text-slate-100">MJ TECH ACADEMY</span>
            <span className="block text-[10px] text-gold-400/90">നെറ്റ്‌വർക്കിംഗ് പഠന വേദി</span>
          </span>
        </Link>
        <div className="mj-card p-6">
          <h1 className="text-xl font-bold">{title}</h1>
          <p className="mt-1.5 text-[13px] leading-relaxed text-slate-400">{subtitle}</p>
          <div className="mt-5">{children}</div>
        </div>
        <p className="mt-4 text-center text-[11px] text-slate-500">
          സൗജന്യ പ്രവേശനം — പണമടയ്ക്കൽ ആവശ്യമില്ല. <Link to="/courses" className="text-gold-400 hover:underline">പാഠ്യപദ്ധതി കാണുക</Link>
        </p>
      </div>
    </div>
  );
}

export function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to="/dashboard" replace />;

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      const profile = await login(email.trim(), password);
      toast(`സ്വാഗതം, ${profile.full_name || 'വിദ്യാർത്ഥി'}!`, 'success');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthFrame title="ലോഗിൻ" subtitle="നിങ്ങളുടെ അക്കൗണ്ടിൽ പ്രവേശിച്ച് പഠനം തുടരുക.">
      <form onSubmit={submit} className="space-y-3.5">
        <div>
          <label className="mj-label" htmlFor="email">ഇമെയിൽ</label>
          <input
            id="email" type="email" required autoComplete="email" value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="mj-input" placeholder="you@example.com"
          />
        </div>
        <div>
          <label className="mj-label" htmlFor="password">പാസ്‌വേഡ്</label>
          <input
            id="password" type="password" required autoComplete="current-password" value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="mj-input" placeholder="••••••••"
          />
        </div>
        {error ? <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">{error}</p> : null}
        <button type="submit" disabled={busy} className="mj-btn-gold w-full">
          <LogIn size={15} /> {busy ? 'പരിശോധിക്കുന്നു…' : 'ലോഗിൻ ചെയ്യുക'}
        </button>
      </form>
      <div className="mt-4 flex items-center justify-between text-[11.5px]">
        <Link to="/forgot-password" className="text-slate-400 hover:text-gold-300">പാസ്‌വേഡ് മറന്നോ?</Link>
        <Link to="/signup" className="text-gold-400 hover:underline">പുതിയ അക്കൗണ്ട്</Link>
      </div>
    </AuthFrame>
  );
}

export function Signup() {
  const { user, signup } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const [form, setForm] = useState({ fullName: '', email: '', password: '', confirm: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to="/dashboard" replace />;

  const update = (key: keyof typeof form) => (event: React.ChangeEvent<HTMLInputElement>) =>
    setForm((current) => ({ ...current, [key]: event.target.value }));

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    if (form.password !== form.confirm) {
      setError('രണ്ട് പാസ്‌വേഡുകളും ഒരുപോലെയാകണം.');
      return;
    }
    setBusy(true);
    try {
      await signup({ fullName: form.fullName.trim(), email: form.email.trim(), password: form.password });
      toast('അക്കൗണ്ട് തയ്യാറായി. പഠനം തുടങ്ങാം!', 'success');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthFrame title="സൗജന്യ അക്കൗണ്ട്" subtitle="രജിസ്റ്റർ ചെയ്ത് പുരോഗതി സേവ് ചെയ്യുക, സർട്ടിഫിക്കറ്റ് നേടുക.">
      <form onSubmit={submit} className="space-y-3.5">
        <div>
          <label className="mj-label" htmlFor="name">പൂർണ്ണ നാമം</label>
          <input id="name" required minLength={3} value={form.fullName} onChange={update('fullName')} className="mj-input" placeholder="നിങ്ങളുടെ പേര്" />
        </div>
        <div>
          <label className="mj-label" htmlFor="signup-email">ഇമെയിൽ</label>
          <input id="signup-email" type="email" required value={form.email} onChange={update('email')} className="mj-input" placeholder="you@example.com" />
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className="mj-label" htmlFor="new-password">പാസ്‌വേഡ്</label>
            <input id="new-password" type="password" required minLength={8} value={form.password} onChange={update('password')} className="mj-input" placeholder="8+ അക്ഷരം" />
          </div>
          <div>
            <label className="mj-label" htmlFor="confirm-password">വീണ്ടും</label>
            <input id="confirm-password" type="password" required value={form.confirm} onChange={update('confirm')} className="mj-input" placeholder="••••••••" />
          </div>
        </div>
        <p className="flex items-start gap-1.5 text-[11px] leading-relaxed text-slate-500">
          <ShieldCheck size={12} className="mt-0.5 shrink-0 text-mint-400" />
          പാസ്‌വേഡ് സുരക്ഷിതമായി ഹാഷ് ചെയ്താണ് സൂക്ഷിക്കുന്നത്. പ്ലാറ്റ്ഫോം സൗജന്യമാണ്.
        </p>
        {error ? <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">{error}</p> : null}
        <button type="submit" disabled={busy} className="mj-btn-gold w-full">
          <UserPlus size={15} /> {busy ? 'അക്കൗണ്ട് ഉണ്ടാക്കുന്നു…' : 'രജിസ്റ്റർ ചെയ്യുക'}
        </button>
      </form>
      <p className="mt-4 text-center text-[11.5px] text-slate-400">
        അക്കൗണ്ട് ഉണ്ടോ? <Link to="/login" className="text-gold-400 hover:underline">ലോഗിൻ</Link>
      </p>
    </AuthFrame>
  );
}

export function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      const data = await api.post<{ ok: boolean; emailSent: boolean; message: string }>('/auth/forgot-password', {
        email: email.trim(),
      });
      setMessage(data.message);
      setSent(true);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthFrame title="പാസ്‌വേഡ് വീണ്ടെടുക്കൽ" subtitle="ഇമെയിൽ നൽകുക — റീസെറ്റ് സംവിധാനം ലഭ്യമാണെങ്കിൽ ലിങ്ക് അയയ്ക്കും.">
      {sent ? (
        <div className="space-y-4">
          <div className="flex items-start gap-2 rounded-xl border border-mint-400/30 bg-mint-400/[0.07] px-3.5 py-3">
            <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-mint-400" />
            <p className="text-[12.5px] leading-relaxed text-slate-200">{message}</p>
          </div>
          <p className="text-[11.5px] leading-relaxed text-slate-500">
            അഡ്മിൻ സഹായം വേണമെങ്കിൽ <Link to="/help" className="text-gold-400 hover:underline">സഹായ പേജ്</Link> കാണുക.
          </p>
          <Link to="/login" className="mj-btn-ghost w-full"><ArrowLeft size={14} /> ലോഗിൻ പേജിലേക്ക്</Link>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-3.5">
          <div>
            <label className="mj-label" htmlFor="forgot-email">അക്കൗണ്ട് ഇമെയിൽ</label>
            <input id="forgot-email" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} className="mj-input" placeholder="you@example.com" />
          </div>
          {error ? <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">{error}</p> : null}
          <button type="submit" disabled={busy} className="mj-btn-gold w-full">
            <KeyRound size={15} /> {busy ? 'അയയ്ക്കുന്നു…' : 'റീസെറ്റ് അഭ്യർത്ഥിക്കുക'}
          </button>
          <Link to="/login" className="mj-btn-ghost w-full"><Mail size={14} /> ലോഗിൻ പേജിലേക്ക് മടങ്ങുക</Link>
        </form>
      )}
    </AuthFrame>
  );
}
