import { useCallback, useEffect, useState } from 'react';
import {
  Activity, BookOpen, FileText, KeyRound, Megaphone, RefreshCw, Save, ScrollText, ShieldCheck, Trash2, Users,
} from 'lucide-react';
import { api, errorMessage } from '../lib/api';
import { Badge, Callout, Card, EmptyState, ErrorState, PageHeader, Spinner, Stat, Tabs, useToast } from '../components/ui';

interface Overview {
  stats: {
    learners: number; admins: number; courses: number; lessons: number; submissions: number; attempts: number;
    certificates: number; notes: number; topologies: number; activeWeek: number; mode: string;
  };
  recentSubmissions: { id: string; learner: string; missionTitle: string; score: number; passed: boolean; created_at: string }[];
  logs: AuditLog[];
}

interface Learner {
  id: string; email: string; fullName: string; role: 'student' | 'admin'; xp: number; joinedAt: string; lessonsCompleted: number;
}

interface CourseRow {
  id: string; slug: string; level: number; title: string; tagline: string; description: string; published: boolean;
  lessonCount: number; moduleCount: number;
}

interface LessonRow { id: string; slug: string; title: string; minutes: number; position: number; published: boolean }

interface Announcement { id: string; title: string; body: string; published: boolean; author: string; created_at: string }

interface Submission {
  id: string; learner: string; missionTitle: string; score: number; passed: boolean; xp: number; created_at: string;
}

interface AuditLog { id: string; action: string; target: string; detail: string; created_at: string }

type TabKey = 'overview' | 'learners' | 'content' | 'announcements' | 'submissions' | 'audit';

const TABS: { key: TabKey; label: string }[] = [
  { key: 'overview', label: 'അവലോകനം' },
  { key: 'learners', label: 'വിദ്യാർത്ഥികൾ' },
  { key: 'content', label: 'ഉള്ളടക്കം' },
  { key: 'announcements', label: 'അറിയിപ്പുകൾ' },
  { key: 'submissions', label: 'മിഷൻ ഫലങ്ങൾ' },
  { key: 'audit', label: 'ഓഡിറ്റ് ലോഗ്' },
];

export default function Admin() {
  const { toast } = useToast();
  const [tab, setTab] = useState<TabKey>('overview');
  const [overview, setOverview] = useState<Overview | null>(null);
  const [learners, setLearners] = useState<Learner[] | null>(null);
  const [courses, setCourses] = useState<CourseRow[] | null>(null);
  const [lessons, setLessons] = useState<Record<string, LessonRow[]>>({});
  const [openCourse, setOpenCourse] = useState<string | null>(null);
  const [announcements, setAnnouncements] = useState<Announcement[] | null>(null);
  const [submissions, setSubmissions] = useState<Submission[] | null>(null);
  const [logs, setLogs] = useState<AuditLog[] | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [tempPassword, setTempPassword] = useState<{ email: string; password: string } | null>(null);

  const load = useCallback(async (target: TabKey) => {
    setError('');
    try {
      if (target === 'overview') {
        const data = await api.get<Overview>('/admin/overview');
        setOverview(data);
        setLogs(data.logs);
      } else if (target === 'learners') {
        const data = await api.get<{ learners: Learner[] }>('/admin/learners');
        setLearners(data.learners);
      } else if (target === 'content') {
        const data = await api.get<{ courses: CourseRow[] }>('/admin/content');
        setCourses(data.courses);
      } else if (target === 'announcements') {
        const data = await api.get<{ announcements: Announcement[] }>('/admin/announcements');
        setAnnouncements(data.announcements);
      } else if (target === 'submissions') {
        const data = await api.get<{ submissions: Submission[] }>('/admin/submissions');
        setSubmissions(data.submissions);
      } else if (target === 'audit') {
        const data = await api.get<{ logs: AuditLog[] }>('/admin/audit');
        setLogs(data.logs);
      }
    } catch (err) {
      setError(errorMessage(err));
    }
  }, []);

  useEffect(() => {
    void load(tab);
  }, [tab, load]);

  async function toggleRole(learner: Learner) {
    setBusy(true);
    try {
      const role = learner.role === 'admin' ? 'student' : 'admin';
      await api.patch(`/admin/learners/${learner.id}/role`, { role });
      setLearners((prev) => (prev || []).map((row) => (row.id === learner.id ? { ...row, role } : row)));
      toast(`${learner.fullName} → ${role === 'admin' ? 'അഡ്മിൻ' : 'വിദ്യാർത്ഥി'}`, 'success');
    } catch (err) {
      toast(errorMessage(err), 'error');
    } finally {
      setBusy(false);
    }
  }

  async function resetPassword(learner: Learner) {
    setBusy(true);
    try {
      const data = await api.post<{ temporaryPassword: string }>(`/admin/learners/${learner.id}/reset-password`, {});
      setTempPassword({ email: learner.email, password: data.temporaryPassword });
      toast('താൽക്കാലിക പാസ്‌വേഡ് സൃഷ്ടിച്ചു.', 'success');
    } catch (err) {
      toast(errorMessage(err), 'error');
    } finally {
      setBusy(false);
    }
  }

  async function toggleCourse(course: CourseRow) {
    try {
      await api.patch(`/admin/courses/${course.id}`, { published: !course.published });
      setCourses((prev) => (prev || []).map((row) => (row.id === course.id ? { ...row, published: !row.published } : row)));
      toast('കോഴ്‌സ് സ്റ്റാറ്റസ് മാറ്റി.', 'success');
    } catch (err) {
      toast(errorMessage(err), 'error');
    }
  }

  async function openLessons(course: CourseRow) {
    if (openCourse === course.id) {
      setOpenCourse(null);
      return;
    }
    setOpenCourse(course.id);
    if (lessons[course.id]) return;
    try {
      const data = await api.get<{ lessons: LessonRow[] }>(`/admin/lessons/${course.id}`);
      setLessons((prev) => ({ ...prev, [course.id]: data.lessons }));
    } catch (err) {
      toast(errorMessage(err), 'error');
    }
  }

  async function toggleLesson(courseId: string, lesson: LessonRow) {
    try {
      await api.patch(`/admin/lessons/${lesson.id}`, { published: !lesson.published });
      setLessons((prev) => ({
        ...prev,
        [courseId]: (prev[courseId] || []).map((row) => (row.id === lesson.id ? { ...row, published: !row.published } : row)),
      }));
      toast('പാഠം സ്റ്റാറ്റസ് മാറ്റി.', 'success');
    } catch (err) {
      toast(errorMessage(err), 'error');
    }
  }

  async function createAnnouncement(event: React.FormEvent) {
    event.preventDefault();
    if (!title.trim() || !body.trim()) return;
    try {
      const data = await api.post<{ announcement: Announcement }>('/admin/announcements', { title, body });
      setAnnouncements((prev) => [data.announcement, ...(prev || [])]);
      setTitle('');
      setBody('');
      toast('അറിയിപ്പ് പ്രസിദ്ധീകരിച്ചു.', 'success');
    } catch (err) {
      toast(errorMessage(err), 'error');
    }
  }

  async function toggleAnnouncement(row: Announcement) {
    try {
      await api.patch(`/admin/announcements/${row.id}`, { published: !row.published });
      setAnnouncements((prev) => (prev || []).map((item) => (item.id === row.id ? { ...item, published: !item.published } : item)));
    } catch (err) {
      toast(errorMessage(err), 'error');
    }
  }

  async function deleteAnnouncement(id: string) {
    try {
      await api.delete(`/admin/announcements/${id}`);
      setAnnouncements((prev) => (prev || []).filter((item) => item.id !== id));
      toast('അറിയിപ്പ് നീക്കി.', 'success');
    } catch (err) {
      toast(errorMessage(err), 'error');
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow="അഡ്മിൻ ഡാഷ്‌ബോർഡ്"
        title="പ്ലാറ്റ്ഫോം മാനേജ്മെന്റ്"
        subtitle="വിദ്യാർത്ഥികൾ, ഉള്ളടക്കം, അറിയിപ്പുകൾ, മിഷൻ ഫലങ്ങൾ — എല്ലാം സെർവർ-പരിശോധിത അനുമതിയോടെ."
        actions={
          <button type="button" className="mj-btn-ghost" onClick={() => void load(tab)} disabled={busy}>
            <RefreshCw size={13} /> പുതുക്കുക
          </button>
        }
      />

      <div className="mb-3">
        <Tabs tabs={TABS} active={tab} onChange={(key) => setTab(key as TabKey)} />
      </div>

      {tempPassword && (
        <Callout tone="warn" title="താൽക്കാലിക പാസ്‌വേഡ് — ഇപ്പോൾ കോപ്പി ചെയ്യുക">
          {tempPassword.email} → <code className="font-mono text-gold-200">{tempPassword.password}</code>
          <button type="button" className="ml-2 underline" onClick={() => setTempPassword(null)}>മറയ്ക്കുക</button>
        </Callout>
      )}

      {error && <ErrorState message={error} onRetry={() => void load(tab)} />}

      {tab === 'overview' && (
        overview ? (
          <>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <Stat label="വിദ്യാർത്ഥികൾ" value={overview.stats.learners} icon={<Users size={14} />} />
              <Stat label="ആഴ്ചയിൽ സജീവം" value={overview.stats.activeWeek} icon={<Activity size={14} />} />
              <Stat label="പാഠങ്ങൾ" value={overview.stats.lessons} icon={<BookOpen size={14} />} />
              <Stat label="സർട്ടിഫിക്കറ്റുകൾ" value={overview.stats.certificates} icon={<ShieldCheck size={14} />} />
              <Stat label="മിഷൻ സമർപ്പണങ്ങൾ" value={overview.stats.submissions} icon={<FileText size={14} />} />
              <Stat label="ക്വിസ് ശ്രമങ്ങൾ" value={overview.stats.attempts} icon={<Activity size={14} />} />
              <Stat label="ടോപ്പോളജികൾ" value={overview.stats.topologies} icon={<FileText size={14} />} />
              <Stat label="ഡാറ്റാ മോഡ്" value={overview.stats.mode === 'supabase' ? 'Supabase' : 'Local'} icon={<ShieldCheck size={14} />} />
            </div>
            <div className="mt-3 grid gap-3 lg:grid-cols-2">
              <Card className="p-4">
                <p className="text-[13px] font-semibold text-slate-100">സമീപകാല മിഷൻ സമർപ്പണങ്ങൾ</p>
                {overview.recentSubmissions.length === 0 ? (
                  <p className="mt-2 text-[11px] text-slate-500">ഇതുവരെ സമർപ്പണങ്ങൾ ഇല്ല.</p>
                ) : (
                  <ul className="mt-2 divide-y divide-ink-800">
                    {overview.recentSubmissions.map((row) => (
                      <li key={row.id} className="flex items-center justify-between py-1.5 text-[11px]">
                        <span className="text-slate-300">{row.learner} · {row.missionTitle}</span>
                        <Badge tone={row.passed ? 'mint' : 'rose'}>{row.score}%</Badge>
                      </li>
                    ))}
                  </ul>
                )}
              </Card>
              <Card className="p-4">
                <p className="text-[13px] font-semibold text-slate-100">സമീപകാല അഡ്മിൻ പ്രവർത്തനങ്ങൾ</p>
                <ul className="mt-2 space-y-1">
                  {(overview.logs || []).slice(0, 8).map((log) => (
                    <li key={log.id} className="text-[10.5px] text-slate-400">
                      <span className="font-mono text-gold-300/80">{log.action}</span> · {log.target}
                    </li>
                  ))}
                  {!overview.logs?.length && <li className="text-[11px] text-slate-500">ലോഗുകൾ ഇല്ല.</li>}
                </ul>
              </Card>
            </div>
          </>
        ) : (
          !error && <Spinner />
        )
      )}

      {tab === 'learners' && (
        learners ? (
          <Card className="overflow-hidden p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[11.5px]">
                <thead className="bg-ink-800/80 text-[10.5px] uppercase tracking-wide text-slate-400">
                  <tr>
                    <th className="px-3 py-2">പേര്</th>
                    <th className="px-3 py-2">ഇമെയിൽ</th>
                    <th className="px-3 py-2">XP</th>
                    <th className="px-3 py-2">പാഠങ്ങൾ</th>
                    <th className="px-3 py-2">റോൾ</th>
                    <th className="px-3 py-2">പ്രവർത്തനം</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink-800">
                  {learners.map((learner) => (
                    <tr key={learner.id}>
                      <td className="px-3 py-2 text-slate-200">{learner.fullName}</td>
                      <td className="px-3 py-2 text-slate-400">{learner.email}</td>
                      <td className="px-3 py-2 text-slate-300">{learner.xp}</td>
                      <td className="px-3 py-2 text-slate-300">{learner.lessonsCompleted}</td>
                      <td className="px-3 py-2">
                        <Badge tone={learner.role === 'admin' ? 'gold' : 'slate'}>{learner.role === 'admin' ? 'അഡ്മിൻ' : 'വിദ്യാർത്ഥി'}</Badge>
                      </td>
                      <td className="px-3 py-2">
                        <div className="flex flex-wrap gap-1.5">
                          <button type="button" className="mj-btn-ghost !px-2 !py-1 !text-[10.5px]" disabled={busy} onClick={() => void toggleRole(learner)}>
                            <ShieldCheck size={11} /> റോൾ മാറ്റുക
                          </button>
                          <button type="button" className="mj-btn-ghost !px-2 !py-1 !text-[10.5px]" disabled={busy} onClick={() => void resetPassword(learner)}>
                            <KeyRound size={11} /> പാസ്‌വേഡ്
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        ) : (
          !error && <Spinner />
        )
      )}

      {tab === 'content' && (
        courses ? (
          <div className="space-y-2">
            {courses.map((course) => (
              <Card key={course.id} className="p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[12.5px] font-semibold text-slate-100">
                      ലെവൽ {course.level} · {course.title}
                    </p>
                    <p className="text-[11px] text-slate-500">{course.tagline}</p>
                    <p className="mt-0.5 text-[10.5px] text-slate-500">
                      {course.moduleCount} മൊഡ്യൂൾ · {course.lessonCount} പാഠം
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge tone={course.published ? 'mint' : 'rose'}>{course.published ? 'പ്രസിദ്ധീകരിച്ചു' : 'ഡ്രാഫ്റ്റ്'}</Badge>
                    <button type="button" className="mj-btn-ghost !px-2 !py-1 !text-[10.5px]" onClick={() => void toggleCourse(course)}>
                      <Save size={11} /> {course.published ? 'അൺപബ്ലിഷ്' : 'പബ്ലിഷ്'}
                    </button>
                    <button type="button" className="mj-btn-ghost !px-2 !py-1 !text-[10.5px]" onClick={() => void openLessons(course)}>
                      <BookOpen size={11} /> പാഠങ്ങൾ
                    </button>
                  </div>
                </div>
                {openCourse === course.id && (
                  <div className="mt-2 space-y-1 border-t border-ink-800 pt-2">
                    {!lessons[course.id] && <p className="text-[11px] text-slate-500">ലോഡ് ചെയ്യുന്നു…</p>}
                    {(lessons[course.id] || []).map((lesson) => (
                      <div key={lesson.id} className="flex items-center justify-between gap-2 text-[11px]">
                        <span className="text-slate-300">{lesson.position}. {lesson.title}</span>
                        <span className="flex items-center gap-1.5">
                          <span className="text-[10px] text-slate-500">{lesson.minutes} മിനിറ്റ്</span>
                          <button type="button" className="mj-btn-ghost !px-2 !py-0.5 !text-[10px]" onClick={() => void toggleLesson(course.id, lesson)}>
                            {lesson.published ? 'അൺപബ്ലിഷ്' : 'പബ്ലിഷ്'}
                          </button>
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            ))}
          </div>
        ) : (
          !error && <Spinner />
        )
      )}

      {tab === 'announcements' && (
        <div className="grid gap-3 lg:grid-cols-[0.9fr_1.1fr]">
          <Card className="p-4">
            <p className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-slate-100">
              <Megaphone size={14} className="text-gold-300" /> പുതിയ അറിയിപ്പ്
            </p>
            <form className="mt-2 space-y-2" onSubmit={createAnnouncement}>
              <input className="mj-input" placeholder="തലക്കെട്ട്" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={160} required />
              <textarea className="mj-input min-h-[96px]" placeholder="ഉള്ളടക്കം" value={body} onChange={(e) => setBody(e.target.value)} maxLength={2000} required />
              <button type="submit" className="mj-btn-primary" disabled={!title.trim() || !body.trim()}>
                <Megaphone size={13} /> പ്രസിദ്ധീകരിക്കുക
              </button>
            </form>
          </Card>
          <Card className="p-4">
            <p className="text-[13px] font-semibold text-slate-100">നിലവിലുള്ള അറിയിപ്പുകൾ</p>
            {announcements === null && !error && <Spinner />}
            {announcements?.length === 0 && <EmptyState title="അറിയിപ്പുകൾ ഇല്ല" description="ആദ്യ അറിയിപ്പ് ചേർക്കുക." />}
            <div className="mt-2 space-y-2">
              {announcements?.map((row) => (
                <div key={row.id} className="rounded-lg border border-ink-700 bg-ink-900/50 p-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[11.5px] font-medium text-slate-200">{row.title}</p>
                    <Badge tone={row.published ? 'mint' : 'slate'}>{row.published ? 'ലൈവ്' : 'മറച്ചത്'}</Badge>
                  </div>
                  <p className="mt-1 line-clamp-3 text-[10.5px] leading-relaxed text-slate-400">{row.body}</p>
                  <div className="mt-1.5 flex items-center gap-2 text-[10px]">
                    <button type="button" className="hover:text-gold-200" onClick={() => void toggleAnnouncement(row)}>
                      {row.published ? 'മറയ്ക്കുക' : 'പ്രസിദ്ധീകരിക്കുക'}
                    </button>
                    <button type="button" className="inline-flex items-center gap-1 hover:text-rose-300" onClick={() => void deleteAnnouncement(row.id)}>
                      <Trash2 size={10} /> നീക്കുക
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {tab === 'submissions' && (
        submissions ? (
          submissions.length ? (
            <Card className="overflow-hidden p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-[11.5px]">
                  <thead className="bg-ink-800/80 text-[10.5px] uppercase tracking-wide text-slate-400">
                    <tr>
                      <th className="px-3 py-2">വിദ്യാർത്ഥി</th>
                      <th className="px-3 py-2">മിഷൻ</th>
                      <th className="px-3 py-2">സ്കോർ</th>
                      <th className="px-3 py-2">XP</th>
                      <th className="px-3 py-2">ഫലം</th>
                      <th className="px-3 py-2">സമയം</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-ink-800">
                    {submissions.map((row) => (
                      <tr key={row.id}>
                        <td className="px-3 py-1.5 text-slate-200">{row.learner}</td>
                        <td className="px-3 py-1.5 text-slate-400">{row.missionTitle}</td>
                        <td className="px-3 py-1.5 text-slate-300">{row.score}%</td>
                        <td className="px-3 py-1.5 text-slate-300">{row.xp}</td>
                        <td className="px-3 py-1.5"><Badge tone={row.passed ? 'mint' : 'rose'}>{row.passed ? 'വിജയം' : 'പരാജയം'}</Badge></td>
                        <td className="px-3 py-1.5 text-[10px] text-slate-500">{new Date(row.created_at).toLocaleString('ml-IN')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          ) : (
            <EmptyState title="സമർപ്പണങ്ങൾ ഇല്ല" description="വിദ്യാർത്ഥികൾ മിഷനുകൾ പൂർത്തിയാക്കുമ്പോൾ ഇവിടെ കാണാം." />
          )
        ) : (
          !error && <Spinner />
        )
      )}

      {tab === 'audit' && (
        logs ? (
          logs.length ? (
            <Card className="divide-y divide-ink-800 p-0">
              {logs.map((log) => (
                <div key={log.id} className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-[11px]">
                  <span className="inline-flex items-center gap-1.5">
                    <ScrollText size={11} className="text-gold-300/70" />
                    <span className="font-mono text-gold-300/90">{log.action}</span>
                    <span className="text-slate-300">{log.target}</span>
                  </span>
                  <span className="text-[10px] text-slate-500">{new Date(log.created_at).toLocaleString('ml-IN')}</span>
                </div>
              ))}
            </Card>
          ) : (
            <EmptyState title="ലോഗുകൾ ഇല്ല" description="അഡ്മിൻ പ്രവർത്തനങ്ങൾ ഇവിടെ രേഖപ്പെടുത്തും." />
          )
        ) : (
          !error && <Spinner />
        )
      )}
    </div>
  );
}
