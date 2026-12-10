import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity, ArrowRight, Award, BarChart3, BookOpen, CalendarClock, CheckCircle2, Clock, Flame, Target,
  TrendingUp, Trophy, Zap,
} from 'lucide-react';
import { api, errorMessage } from '../lib/api';
import { useAuth } from '../lib/auth';
import type { DashboardData } from '../lib/types';
import { Badge, Card, EmptyState, ErrorState, PageHeader, Progress, Spinner, Stat } from '../components/ui';

export default function ProgressPage() {
  const { user } = useAuth();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const result = await api.get<DashboardData>('/dashboard');
      setData(result);
      setError('');
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  if (!user) {
    return (
      <div className="mx-auto max-w-lg">
        <PageHeader eyebrow="പഠന പുരോഗതി" title="നിങ്ങളുടെ പുരോഗതി" />
        <Card className="p-4">
          <p className="text-xs text-slate-400">പുരോഗതി കാണാൻ ലോഗിൻ ചെയ്യുക. നിങ്ങളുടെ പാഠ പുരോഗതി, XP, സ്ട്രീക്ക്, ക്വിസ് ഫലങ്ങൾ എന്നിവ ഇവിടെ കാണാം.</p>
          <Link to="/login?next=/progress" className="mj-btn-gold mt-3">ലോഗിൻ ചെയ്യുക</Link>
        </Card>
      </div>
    );
  }

  if (loading) return <Spinner label="പുരോഗതി ലോഡ് ചെയ്യുന്നു…" />;
  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!data) return null;

  const { stats, courses, recent, certificates } = data;
  const started = courses.filter((course) => course.started);
  const completedCourses = courses.filter((course) => course.percent >= 100);

  return (
    <div>
      <PageHeader
        eyebrow="പഠന പുരോഗതി"
        title="നിങ്ങളുടെ പഠന യാത്ര"
        subtitle="ഓരോ പാഠം പൂർത്തിയാക്കുമ്പോഴും പുരോഗതി സ്വയമേവ സേവ് ചെയ്യപ്പെടും. ഓഫ്‌ലൈനിൽ പഠിച്ചാലും കണക്ഷൻ തിരികെ വരുമ്പോൾ സിങ്ക് ചെയ്യും."
        actions={<Link to="/dashboard" className="mj-btn-ghost">ഡാഷ്ബോർഡ് <ArrowRight size={13} /></Link>}
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="ആകെ XP" value={stats.xp} tone="gold" icon={<Zap size={15} />} />
        <Stat label="പഠന സ്ട്രീക്ക്" value={`${stats.streak} ദിവസം`} tone="mint" icon={<Flame size={15} />} />
        <Stat label="പൂർത്തിയായ പാഠങ്ങൾ" value={`${stats.lessonsCompleted}/${stats.lessonsTotal}`} icon={<BookOpen size={15} />} />
        <Stat label="പഠന സമയം" value={`${stats.studyMinutes} മിനിറ്റ്`} icon={<Clock size={15} />} />
      </div>

      <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="പാസ് ചെയ്ത മിഷനുകൾ" value={`${stats.missionsPassed}/${stats.missionsTotal}`} tone="mint" icon={<Target size={15} />} />
        <Stat label="എഴുതിയ ക്വിസുകൾ" value={stats.quizzesTaken} icon={<BarChart3 size={15} />} />
        <Stat label="മികച്ച പരീക്ഷ സ്കോർ" value={`${stats.bestExamScore}%`} tone="gold" icon={<Trophy size={15} />} />
        <Stat label="സർട്ടിഫിക്കറ്റുകൾ" value={stats.certificates} icon={<Award size={15} />} />
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-3">
        <Card className="p-4 lg:col-span-2">
          <h2 className="text-[13px] font-semibold text-slate-100">കോഴ്‌സ് അനുസരിച്ചുള്ള പുരോഗതി</h2>
          <p className="mt-0.5 text-[11px] text-slate-500">ആരംഭിച്ചതും പൂർത്തിയാക്കിയതുമായ കോഴ്‌സുകൾ</p>
          <div className="mt-3 space-y-3">
            {started.length ? (
              started.map((course) => (
                <div key={course.id}>
                  <div className="flex items-center justify-between gap-2">
                    <Link to={`/courses/${course.slug}`} className="truncate text-[12px] font-medium text-slate-200 hover:text-gold-300">
                      ലെവൽ {course.level} · {course.title}
                    </Link>
                    <span className="shrink-0 text-[11px] text-slate-400">{course.completed}/{course.total}</span>
                  </div>
                  <div className="mt-1">
                    <Progress value={course.percent} tone={course.percent >= 100 ? 'mint' : 'gold'} />
                  </div>
                </div>
              ))
            ) : (
              <EmptyState
                title="ഇനിയും ഒരു കോഴ്‌സും ആരംഭിച്ചിട്ടില്ല"
                description="ആദ്യ ലെവൽ തുടങ്ങി പഠനം ആരംഭിക്കുക."
                action={<Link to="/courses" className="mj-btn-gold">കോഴ്‌സ് ലൈബ്രറി</Link>}
              />
            )}
          </div>
          {completedCourses.length ? (
            <p className="mt-3 rounded-lg border border-mint-400/25 bg-mint-400/5 px-3 py-2 text-[11px] text-mint-400">
              <CheckCircle2 size={11} className="mr-1 inline" />
              {completedCourses.length} കോഴ്‌സ് പൂർത്തിയാക്കി — സർട്ടിഫിക്കറ്റ് നേടാൻ <Link to="/certificates" className="underline">ഇവിടെ ക്ലിക്ക് ചെയ്യുക</Link>.
            </p>
          ) : null}
        </Card>

        <Card className="p-4">
          <h2 className="text-[13px] font-semibold text-slate-100">സമീപകാല പ്രവർത്തനം</h2>
          <p className="mt-0.5 text-[11px] text-slate-500">ഏറ്റവും ഒടുവിൽ പൂർത്തിയാക്കിയ പാഠങ്ങൾ</p>
          <ul className="mt-3 space-y-2">
            {recent.length ? (
              recent.slice(0, 8).map((entry, index) => (
                <li key={`${entry.lessonSlug || entry.lessonTitle}-${index}`} className="flex items-start gap-2">
                  <span className={`mt-1 h-1.5 w-1.5 shrink-0 rounded-full ${entry.completed ? 'bg-mint-400' : 'bg-gold-400'}`} />
                  <div className="min-w-0">
                    {entry.lessonSlug ? (
                      <Link to={`/lessons/${entry.lessonSlug}`} className="block truncate text-[11.5px] text-slate-200 hover:text-gold-300">
                        {entry.lessonTitle}
                      </Link>
                    ) : (
                      <p className="truncate text-[11.5px] text-slate-200">{entry.lessonTitle}</p>
                    )}
                    <p className="text-[10px] text-slate-500">
                      {entry.courseTitle} · {entry.at ? new Date(entry.at).toLocaleDateString('ml-IN') : ''}
                    </p>
                  </div>
                </li>
              ))
            ) : (
              <li className="text-[11px] text-slate-500">പ്രവർത്തനം ഇനിയും ഇല്ല.</li>
            )}
          </ul>
        </Card>
      </div>

      <div className="mt-4 grid gap-3 md:grid-cols-2">
        <Card className="p-4">
          <h2 className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-slate-100">
            <TrendingUp size={14} className="text-gold-300" /> അടുത്ത ശുപാർശ
          </h2>
          {data.nextLesson ? (
            <>
              <p className="mt-1 text-[11px] text-slate-400">{data.nextLesson.courseTitle}</p>
              <p className="mt-0.5 text-[12.5px] font-medium text-slate-100">{data.nextLesson.title}</p>
              <Link to={`/lessons/${data.nextLesson.slug}`} className="mj-btn-gold mt-2">
                തുടരുക <ArrowRight size={13} />
              </Link>
            </>
          ) : (
            <p className="mt-1 text-[11px] text-slate-500">എല്ലാ പാഠങ്ങളും പൂർത്തിയായി. മിഷനുകളും ലാബുകളും പരിശീലിക്കുക.</p>
          )}
        </Card>
        <Card className="p-4">
          <h2 className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-slate-100">
            <CalendarClock size={14} className="text-mint-400" /> സർട്ടിഫിക്കറ്റുകൾ
          </h2>
          {certificates.length ? (
            <div className="mt-2 space-y-1.5">
              {certificates.map((certificate) => (
                <div key={certificate.id} className="flex items-center justify-between gap-2 rounded-lg border border-ink-700 px-2.5 py-1.5">
                  <span className="truncate text-[11px] text-slate-300">{certificate.course_title}</span>
                  <Badge tone="gold">{certificate.code}</Badge>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-1 text-[11px] text-slate-500">ഇനിയും സർട്ടിഫിക്കറ്റ് ഇല്ല.</p>
          )}
          <Link to="/certificates" className="mj-btn-ghost mt-2">എല്ലാം കാണുക <ArrowRight size={12} /></Link>
        </Card>
      </div>

      <p className="mt-4 inline-flex items-center gap-1.5 text-[10.5px] text-slate-500">
        <Activity size={11} /> പുരോഗതി ഓഫ്‌ലൈനിൽ സൂക്ഷിച്ച് കണക്ഷൻ വരുമ്പോൾ സിങ്ക് ചെയ്യുന്നു.
      </p>
    </div>
  );
}
