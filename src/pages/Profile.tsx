import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, BookOpen, Flame, Mail, NotebookPen, Save, Shield, Sparkles, Trash2, UserRound, Zap } from 'lucide-react';
import { api, errorMessage } from '../lib/api';
import { useAuth } from '../lib/auth';
import { Badge, Callout, Card, EmptyState, PageHeader, Spinner, Stat, useToast } from '../components/ui';
import type { DashboardData, Note, User } from '../lib/types';

export default function Profile() {
  const { user, setUser, mode } = useAuth();
  const { toast } = useToast();
  const [fullName, setFullName] = useState(user?.full_name || '');
  const [goal, setGoal] = useState(user?.bio || '');
  const [saving, setSaving] = useState(false);
  const [notes, setNotes] = useState<Note[] | null>(null);
  const [draft, setDraft] = useState('');
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user) {
      setFullName(user.full_name);
      setGoal(user.bio || '');
    }
  }, [user]);

  useEffect(() => {
    let active = true;
    api
      .get<{ notes: Note[] }>('/notes')
      .then((data) => active && setNotes(data.notes))
      .catch((err) => active && setError(errorMessage(err)));
    api
      .get<DashboardData>('/dashboard')
      .then((data) => active && setDashboard(data))
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  async function saveProfile(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    try {
      const data = await api.patch<{ user: User }>('/auth/profile', { fullName, goal });
      setUser(data.user);
      toast('പ്രൊഫൈൽ അപ്‌ഡേറ്റ് ചെയ്തു.', 'success');
    } catch (err) {
      toast(errorMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  }

  async function addNote(event: React.FormEvent) {
    event.preventDefault();
    if (!draft.trim()) return;
    try {
      const data = await api.post<{ note: Note }>('/notes', { body: draft });
      setNotes((prev) => [data.note, ...(prev || [])]);
      setDraft('');
      toast('കുറിപ്പ് സേവ് ചെയ്തു.', 'success');
    } catch (err) {
      toast(errorMessage(err), 'error');
    }
  }

  async function removeNote(id: string) {
    try {
      await api.delete(`/notes/${id}`);
      setNotes((prev) => (prev || []).filter((note) => note.id !== id));
      toast('കുറിപ്പ് നീക്കി.', 'success');
    } catch (err) {
      toast(errorMessage(err), 'error');
    }
  }

  if (!user) return <Spinner />;

  return (
    <div>
      <PageHeader
        eyebrow="സ്റ്റുഡന്റ് പ്രൊഫൈൽ"
        title={user.full_name}
        subtitle="നിങ്ങളുടെ വിവരങ്ങൾ, ലേണിംഗ് ലക്ഷ്യം, സ്വന്തം കുറിപ്പുകൾ എന്നിവ ഇവിടെ കൈകാര്യം ചെയ്യാം."
        actions={
          <Link to="/settings" className="mj-btn-ghost">
            <Shield size={13} /> സെറ്റിംഗ്സ്
          </Link>
        }
      />

      <div className="grid gap-3 md:grid-cols-4">
        <Stat label="മൊത്തം XP" value={dashboard?.xp ?? user.xp ?? 0} icon={<Zap size={14} />} />
        <Stat label="സ്ട്രീക്ക്" value={`${dashboard?.streak ?? user.streak ?? 0} ദിവസം`} icon={<Flame size={14} />} />
        <Stat label="പൂർത്തിയായ പാഠങ്ങൾ" value={dashboard?.completedLessons ?? 0} icon={<BookOpen size={14} />} />
        <Stat label="സർട്ടിഫിക്കറ്റുകൾ" value={dashboard?.certificates?.length ?? 0} icon={<Award size={14} />} />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
        <Card className="p-4">
          <p className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-slate-100">
            <UserRound size={14} className="text-gold-300" /> അക്കൗണ്ട് വിവരങ്ങൾ
          </p>
          <form className="mt-3 space-y-3" onSubmit={saveProfile}>
            <div>
              <label className="mj-label" htmlFor="fullName">പൂർണ്ണ നാമം</label>
              <input id="fullName" className="mj-input" value={fullName} onChange={(e) => setFullName(e.target.value)} minLength={3} required />
            </div>
            <div>
              <label className="mj-label" htmlFor="email">ഇമെയിൽ</label>
              <input id="email" className="mj-input" value={user.email} readOnly disabled />
              <p className="mt-1 text-[10.5px] text-slate-500">ഇമെയിൽ മാറ്റാൻ പ്ലാറ്റ്ഫോം അഡ്മിനെ ബന്ധപ്പെടുക.</p>
            </div>
            <div>
              <label className="mj-label" htmlFor="goal">ലേണിംഗ് ലക്ഷ്യം</label>
              <textarea id="goal" className="mj-input min-h-[76px]" maxLength={200} value={goal} onChange={(e) => setGoal(e.target.value)} placeholder="ഉദാ: 3 മാസത്തിനുള്ളിൽ CCNA അടിസ്ഥാനം പൂർത്തിയാക്കുക." />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button type="submit" className="mj-btn-primary" disabled={saving}>
                <Save size={13} /> {saving ? 'സേവ് ചെയ്യുന്നു…' : 'സേവ് ചെയ്യുക'}
              </button>
              <Badge tone={user.role === 'admin' ? 'gold' : 'slate'}>{user.role === 'admin' ? 'അഡ്മിൻ' : 'വിദ്യാർത്ഥി'}</Badge>
              <Badge tone="mint">{mode === 'supabase' ? 'Supabase' : 'സ്ഥലീയ സ്റ്റോർ'}</Badge>
            </div>
          </form>
          <div className="mt-3 flex items-center gap-1.5 text-[10.5px] text-slate-500">
            <Mail size={11} /> {user.email}
            {user.created_at && <span>· അംഗത്വം {new Date(user.created_at).toLocaleDateString('ml-IN')}</span>}
          </div>
        </Card>

        <Card className="p-4">
          <p className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-slate-100">
            <NotebookPen size={14} className="text-mint-400" /> എന്റെ കുറിപ്പുകൾ
          </p>
          <form className="mt-3" onSubmit={addNote}>
            <textarea
              className="mj-input min-h-[70px]"
              maxLength={5000}
              placeholder="പാഠത്തിൽ നിന്നുള്ള പോയിന്റുകൾ ഇവിടെ എഴുതാം…"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
            />
            <button type="submit" className="mj-btn-ghost mt-2" disabled={!draft.trim()}>
              <Sparkles size={12} /> കുറിപ്പ് ചേർക്കുക
            </button>
          </form>

          <div className="mt-3 space-y-2">
            {notes === null && !error && <p className="text-[11px] text-slate-500">കുറിപ്പുകൾ ലോഡ് ചെയ്യുന്നു…</p>}
            {error && <Callout tone="warn" title="കുറിപ്പുകൾ ലഭ്യമായില്ല">{error}</Callout>}
            {notes?.length === 0 && <EmptyState title="കുറിപ്പുകൾ ഇല്ല" description="ആദ്യ കുറിപ്പ് ചേർത്ത് പഠനം ക്രമീകരിക്കുക." />}
            {notes?.map((note) => (
              <div key={note.id} className="rounded-lg border border-ink-700 bg-ink-900/60 p-2.5">
                <p className="whitespace-pre-wrap text-[11.5px] leading-relaxed text-slate-300">{note.body}</p>
                <div className="mt-1.5 flex items-center justify-between text-[10px] text-slate-500">
                  <span>{new Date(note.updated_at || note.created_at || Date.now()).toLocaleString('ml-IN')}</span>
                  <button type="button" className="inline-flex items-center gap-1 hover:text-rose-300" onClick={() => removeNote(note.id)}>
                    <Trash2 size={11} /> നീക്കുക
                  </button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
