import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bell, CheckCircle2, CloudOff, Download, HardDrive, KeyRound, LogOut, RefreshCw, ShieldCheck, Smartphone, Wifi, WifiOff,
} from 'lucide-react';
import { api, errorMessage } from '../lib/api';
import { useAuth } from '../lib/auth';
import { cachedLessonCount, clearLessonCache, queueLength } from '../lib/offline';
import { usePwa } from '../lib/pwa';
import { Badge, Callout, Card, PageHeader, useToast } from '../components/ui';

export default function Settings() {
  const { user, mode, logout } = useAuth();
  const { toast } = useToast();
  const pwa = usePwa();
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [saving, setSaving] = useState(false);
  const [cached, setCached] = useState(0);
  const [queued, setQueued] = useState(0);

  useEffect(() => {
    setCached(cachedLessonCount());
    setQueued(queueLength());
  }, []);

  async function changePassword(event: React.FormEvent) {
    event.preventDefault();
    if (next !== confirm) {
      toast('പുതിയ പാസ്‌വേഡുകൾ ഒരുപോലെയല്ല.', 'error');
      return;
    }
    setSaving(true);
    try {
      await api.post('/auth/change-password', { currentPassword: current, newPassword: next });
      setCurrent('');
      setNext('');
      setConfirm('');
      toast('പാസ്‌വേഡ് മാറ്റി.', 'success');
    } catch (err) {
      toast(errorMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow="സെറ്റിംഗ്സ്"
        title="അക്കൗണ്ട്, ആപ്പ്, ഓഫ്‌ലൈൻ"
        subtitle="ആപ്പ് ഇൻസ്റ്റാൾ ചെയ്യാം, ഓഫ്‌ലൈൻ കാഷെ നിയന്ത്രിക്കാം, പാസ്‌വേഡ് മാറ്റാം."
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="p-4">
          <p className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-slate-100">
            <Smartphone size={14} className="text-gold-300" /> ആപ്പ് ഇൻസ്റ്റാൾ (PWA)
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px]">
            <Badge tone={pwa.installed ? 'mint' : 'slate'}>{pwa.installed ? 'ഇൻസ്റ്റാൾ ചെയ്തു' : 'ബ്രൗസറിൽ ഓപ്പൺ'}</Badge>
            <Badge tone={pwa.offlineReady ? 'mint' : 'slate'}>{pwa.offlineReady ? 'ഓഫ്‌ലൈൻ ഷെൽ തയ്യാർ' : 'സർവീസ് വർക്കർ കാത്തിരിക്കുന്നു'}</Badge>
            <Badge tone={pwa.online ? 'mint' : 'rose'}>{pwa.online ? 'ഓൺലൈൻ' : 'ഓഫ്‌ലൈൻ'}</Badge>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              className="mj-btn-primary"
              disabled={!pwa.canInstall}
              onClick={async () => {
                const outcome = await pwa.promptInstall();
                toast(outcome === 'accepted' ? 'ഇൻസ്റ്റാൾ ആരംഭിച്ചു.' : 'ഇൻസ്റ്റാൾ റദ്ദാക്കി.', outcome === 'accepted' ? 'success' : 'info');
              }}
            >
              <Download size={13} /> ആപ്പ് ഇൻസ്റ്റാൾ ചെയ്യുക
            </button>
            {pwa.updateReady && (
              <button type="button" className="mj-btn-ghost" onClick={() => pwa.applyUpdate()}>
                <RefreshCw size={13} /> അപ്‌ഡേറ്റ് പ്രയോഗിക്കുക
              </button>
            )}
          </div>
          <p className="mt-2 text-[10.5px] leading-relaxed text-slate-500">
            Android Chrome-ൽ മെനു → “Add to Home screen”. ഡെസ്ക്ടോപ്പിൽ അഡ്രസ് ബാറിലെ ഇൻസ്റ്റാൾ ഐക്കൺ ഉപയോഗിക്കുക. ഇൻസ്റ്റാൾ
            ബട്ടൺ കാണുന്നില്ലെങ്കിൽ ബ്രൗസർ ആ പ്രവർത്തനം നൽകിയിട്ടില്ല എന്നാണ് അർത്ഥം.
          </p>
        </Card>

        <Card className="p-4">
          <p className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-slate-100">
            <HardDrive size={14} className="text-mint-400" /> ഓഫ്‌ലൈൻ ഡാറ്റ
          </p>
          <ul className="mt-2 space-y-1.5 text-[11px] text-slate-400">
            <li className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5"><Wifi size={11} /> ഡൗൺലോഡ് ചെയ്ത പാഠങ്ങൾ</span>
              <span className="text-slate-200">{cached}</span>
            </li>
            <li className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5"><CloudOff size={11} /> സിങ്ക് ബാക്കി</span>
              <span className="text-slate-200">{queued}</span>
            </li>
            <li className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5"><Bell size={11} /> ഡാറ്റാ മോഡ്</span>
              <span className="text-slate-200">{mode === 'supabase' ? 'Supabase Postgres' : 'സ്ഥലീയ സ്റ്റോർ'}</span>
            </li>
          </ul>
          <button
            type="button"
            className="mj-btn-ghost mt-3"
            onClick={() => {
              clearLessonCache();
              setCached(0);
              toast('ഓഫ്‌ലൈൻ പാഠ കാഷെ മായ്ച്ചു.', 'success');
            }}
          >
            <CloudOff size={12} /> കാഷെ മായ്ക്കുക
          </button>
          <p className="mt-2 text-[10.5px] text-slate-500">
            സ്വകാര്യ അക്കൗണ്ട് ഡാറ്റ ഓഫ്‌ലൈൻ കാഷെയിൽ സൂക്ഷിക്കുന്നില്ല — പാഠ ഉള്ളടക്കം മാത്രം.
          </p>
        </Card>

        <Card className="p-4">
          <p className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-slate-100">
            <KeyRound size={14} className="text-gold-300" /> പാസ്‌വേഡ് മാറ്റുക
          </p>
          <form className="mt-3 space-y-2.5" onSubmit={changePassword}>
            <div>
              <label className="mj-label" htmlFor="cur">നിലവിലെ പാസ്‌വേഡ്</label>
              <input id="cur" type="password" className="mj-input" value={current} onChange={(e) => setCurrent(e.target.value)} required autoComplete="current-password" />
            </div>
            <div>
              <label className="mj-label" htmlFor="new">പുതിയ പാസ്‌വേഡ്</label>
              <input id="new" type="password" className="mj-input" value={next} onChange={(e) => setNext(e.target.value)} minLength={8} required autoComplete="new-password" />
            </div>
            <div>
              <label className="mj-label" htmlFor="cnf">പുതിയ പാസ്‌വേഡ് (ആവർത്തിക്കുക)</label>
              <input id="cnf" type="password" className="mj-input" value={confirm} onChange={(e) => setConfirm(e.target.value)} minLength={8} required autoComplete="new-password" />
            </div>
            <button type="submit" className="mj-btn-primary" disabled={saving}>
              <ShieldCheck size={13} /> {saving ? 'മാറ്റുന്നു…' : 'പാസ്‌വേഡ് മാറ്റുക'}
            </button>
          </form>
          <Callout tone="info" title="പാസ്‌വേഡ് നിയമം">
            കുറഞ്ഞത് 8 അക്ഷരം, ഒരു അക്ഷരവും ഒരു അക്കവും ഉൾപ്പെടുത്തുക. പാസ്‌വേഡ് ആരുമായും പങ്കുവയ്ക്കരുത്.
          </Callout>
        </Card>

        <Card className="p-4">
          <p className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-slate-100">
            <ShieldCheck size={14} className="text-mint-400" /> അക്കൗണ്ട്
          </p>
          <div className="mt-2 space-y-1 text-[11.5px] text-slate-400">
            <p className="flex items-center gap-1.5"><CheckCircle2 size={11} className="text-mint-400" /> {user?.email}</p>
            <p>റോൾ: {user?.role === 'admin' ? 'അഡ്മിൻ' : 'വിദ്യാർത്ഥി'}</p>
            <p>പ്ലാറ്റ്ഫോം പൂർണ്ണമായും സൗജന്യമാണ് — പേയ്‌മെന്റ് ആവശ്യമില്ല.</p>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link to="/profile" className="mj-btn-ghost">പ്രൊഫൈൽ തുറക്കുക</Link>
            <button type="button" className="mj-btn-ghost" onClick={() => void logout()}>
              <LogOut size={12} /> ലോഗ് ഔട്ട്
            </button>
          </div>
          <p className="mt-2 inline-flex items-center gap-1.5 text-[10.5px] text-slate-500">
            {pwa.online ? <Wifi size={10} /> : <WifiOff size={10} />}
            {pwa.online ? 'ഇന്റർനെറ്റ് ലഭ്യമാണ് — പുരോഗതി സെർവറിലേക്ക് സിങ്ക് ചെയ്യും.' : 'ഓഫ്‌ലൈൻ: പുരോഗതി ഊരിൽ സൂക്ഷിച്ച് പിന്നീട് സിങ്ക് ചെയ്യും.'}
          </p>
        </Card>
      </div>
    </div>
  );
}
