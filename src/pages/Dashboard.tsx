import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight, Award, BookOpen, CalendarClock, CheckCircle2, Clock, Flame, Megaphone, PlayCircle,
  Target, Trophy, TrendingUp, Zap,
} from 'lucide-react';
import { api, errorMessage } from '../lib/api';
import type { DashboardData } from '../lib/types';
import { Badge, Card, ErrorState, PageHeader, Progress, Spinner, Stat } from '../components/ui';

interface Announcement {
  id: string;
  title: string;
  body: string;
  author: string;
  created_at: string;
}

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const minutes = Math.round(diff / 60000);
  if (minutes < 60) return `${Math.max(1, minutes)} മിനിറ്റ് മുൻപ്`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} മണിക്കൂർ മുൻപ്`;
  const days = Math.round(hours / 24);
  return `${days} ദിവസം മുൻപ്`;
}

export default function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [error, setError] = useState('');

  const load = () => {
    setError('');
    api.get<DashboardData>('/dashboard')
      .then(setData)
      .catch((err) => setError(errorMessage(err)));
  };

  useEffect(() => {
    load();
    void api.get<{ announcements: Announcement[] }>('/announcements')
      .then((result) => setAnnouncements(result.announcements))
      .catch(() => undefined);
  }, []);

  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!data) return <Spinner label="ഡാഷ്ബോർഡ് ലോഡ് ചെയ്യുന്നു…" />;

  const { stats, courses, nextLesson, recent } = data;
  const overall = stats.lessonsTotal ? (stats.lessonsCompleted / stats.lessonsTotal) * 100 : 0;
  const activeCourses = courses.filter((course) => course.started && course.percent < 100);
  const nextCourses = courses.filter((course) => !course.started).slice(0, 3);

  return (
    <div className="animate-fade-up">
      <PageHeader
        eyebrow="വിദ്യാർത്ഥി ഡാഷ്ബോർഡ്"
        title={`സ്വാഗതം, ${data.user.full_name || 'വിദ്യാർത്ഥി'}!`}
        subtitle="നിങ്ങളുടെ പഠന പുരോഗതി, മിഷനുകൾ, ക്വിസ് ഫലങ്ങൾ, അടുത്ത പാഠം — എല്ലാം ഒരിടത്ത്."
        actions={
          nextLesson ? (
            <Link to={`/lessons/${nextLesson.slug}`} className="mj-btn-gold text-xs">
              <PlayCircle size={14} /> പഠനം തുടരുക
            </Link>
          ) : (
            <Link to="/courses" className="mj-btn-gold text-xs"><BookOpen size={14} /> കോഴ്സുകൾ</Link>
          )
        }
      />

      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="മൊത്തം XP" value={stats.xp} hint="പാഠങ്ങളും മിഷനുകളും പൂർത്തിയാക്കി നേടുക" icon={<Zap size={15} />} />
        <Stat label="പഠന സ്ട്രീക്ക്" value={`${stats.streak} ദിവസം`} hint="ദിവസവും ഒരു പാഠം പഠിക്കുക" icon={<Flame size={15} />} tone="mint" />
        <Stat label="പൂർത്തിയായ പാഠങ്ങൾ" value={`${stats.lessonsCompleted}/${stats.lessonsTotal}`} hint={`${Math.round(overall)}% പൂർത്തിയായി`} icon={<CheckCircle2 size={15} />} />
        <Stat label="സർട്ടിഫിക്കറ്റുകൾ" value={stats.certificates} hint={`മിഷൻ: ${stats.missionsPassed}/${stats.missionsTotal}`} icon={<Award size={15} />} />
      </div>

      <div className="mt-3 grid gap-3 lg:grid-cols-[1.55fr_1fr]">
        <div className="space-y-3">
          {nextLesson ? (
            <Card className="border-gold-400/30 bg-gradient-to-br from-ink-850/90 to-ink-900/60">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-gold-400">അടുത്ത പാഠം</p>
                  <h2 className="mt-1 text-lg font-bold leading-snug">{nextLesson.title}</h2>
                  <p className="mt-1 flex flex-wrap items-center gap-2 text-[11.5px] text-slate-500">
                    <span>{nextLesson.courseTitle}</span>
                    <span className="flex items-center gap-1"><Clock size={11} /> {nextLesson.minutes} മിനിറ്റ്</span>
                  </p>
                </div>
                <Link to={`/lessons/${nextLesson.slug}`} className="mj-btn-gold shrink-0 text-xs">
                  വായിക്കുക <ArrowRight size={13} />
                </Link>
              </div>
              <div className="mt-4">
                <div className="mb-1.5 flex items-center justify-between text-[11px] text-slate-500">
                  <span>മൊത്തം പാഠ്യപദ്ധതി പുരോഗതി</span>
                  <span className="mj-num text-gold-300">{Math.round(overall)}%</span>
                </div>
                <Progress value={overall} />
              </div>
            </Card>
          ) : (
            <Card>
              <div className="flex items-center gap-2.5">
                <Trophy size={18} className="text-gold-400" />
                <div>
                  <p className="text-sm font-semibold">എല്ലാ പാഠങ്ങളും പൂർത്തിയായി!</p>
                  <p className="text-[11.5px] text-slate-500">ഇനി പരീക്ഷയും മിഷനുകളും പൂർത്തിയാക്കി സർട്ടിഫിക്കറ്റ് നേടുക.</p>
                </div>
              </div>
              <div className="mt-3 flex gap-2">
                <Link to="/exam" className="mj-btn-gold text-xs">പരീക്ഷ എഴുതുക</Link>
                <Link to="/certificates" className="mj-btn-ghost text-xs">സർട്ടിഫിക്കറ്റ്</Link>
              </div>
            </Card>
          )}

          <Card>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-sm font-semibold"><TrendingUp size={15} className="text-gold-400" /> പഠനത്തിൽ ഉള്ള കോഴ്സുകൾ</h2>
              <Link to="/courses" className="text-[11px] text-gold-400 hover:underline">എല്ലാം</Link>
            </div>
            {activeCourses.length ? (
              <ul className="space-y-2.5">
                {activeCourses.map((course) => (
                  <li key={course.id}>
                    <Link to={`/courses/${course.slug}`} className="block rounded-xl border border-ink-700 bg-ink-900/50 p-3 transition hover:border-gold-400/40">
                      <div className="flex items-center justify-between gap-2">
                        <p className="min-w-0 truncate text-[12.5px] font-semibold text-slate-200">
                          <span className="mr-1.5 text-gold-400">L{course.level}</span>{course.title}
                        </p>
                        <span className="mj-num shrink-0 text-[11px] text-slate-500">{course.completed}/{course.total}</span>
                      </div>
                      <div className="mt-2"><Progress value={course.percent} tone={course.percent === 100 ? 'mint' : 'gold'} /></div>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-[12.5px] text-slate-500">
                ഇതുവരെ ഒരു പാഠവും പൂർത്തിയാക്കിയിട്ടില്ല. താഴെ നിന്ന് ഒരു ലെവൽ തിരഞ്ഞെടുക്കുക.
              </p>
            )}

            {nextCourses.length ? (
              <div className="mt-4 border-t border-ink-700/70 pt-3">
                <p className="mb-2 text-[10.5px] font-semibold uppercase tracking-wider text-slate-500">തുടങ്ങാൻ ബാക്കിയുള്ളവ</p>
                <div className="flex flex-wrap gap-1.5">
                  {nextCourses.map((course) => (
                    <Link key={course.id} to={`/courses/${course.slug}`} className="mj-chip hover:border-gold-400/50 hover:text-gold-300">
                      L{course.level} · {course.title}
                    </Link>
                  ))}
                </div>
              </div>
            ) : null}
          </Card>

          <Card>
            <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold"><CalendarClock size={15} className="text-gold-400" /> സമീപകാല പ്രവർത്തനങ്ങൾ</h2>
            {recent.length ? (
              <ul className="space-y-2">
                {recent.map((item, index) => (
                  <li key={`${item.lessonSlug}-${index}`} className="flex items-start gap-2.5">
                    <span className={`mt-1 h-1.5 w-1.5 shrink-0 rounded-full ${item.completed ? 'bg-mint-400' : 'bg-gold-400/60'}`} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[12.5px] text-slate-300">
                        {item.lessonSlug ? (
                          <Link to={`/lessons/${item.lessonSlug}`} className="hover:text-gold-300">{item.lessonTitle}</Link>
                        ) : item.lessonTitle}
                        {item.completed ? <span className="ml-1.5 text-[10px] text-mint-400">പൂർത്തിയായി</span> : null}
                      </p>
                      <p className="text-[10.5px] text-slate-600">{item.courseTitle} · {timeAgo(item.at)}</p>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-[12.5px] text-slate-500">പ്രവർത്തനങ്ങൾ ഇതുവരെ രേഖപ്പെടുത്തിയിട്ടില്ല.</p>
            )}
          </Card>
        </div>

        <div className="space-y-3">
          <Card>
            <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold"><Target size={15} className="text-mint-400" /> പരിശീലന സ്ഥിതി</h2>
            <dl className="space-y-2.5 text-[12px]">
              {[
                { label: 'മിഷനുകൾ വിജയിച്ചത്', value: `${stats.missionsPassed}/${stats.missionsTotal}` },
                { label: 'ക്വിസ് ശ്രമങ്ങൾ', value: stats.quizzesTaken },
                { label: 'ഉയർന്ന പരീക്ഷാ സ്കോർ', value: `${stats.bestExamScore}%` },
                { label: 'പഠന സമയം', value: `${stats.studyMinutes} മിനിറ്റ്` },
              ].map((row) => (
                <div key={row.label} className="flex items-center justify-between gap-2 border-b border-ink-800 pb-2 last:border-0 last:pb-0">
                  <dt className="text-slate-400">{row.label}</dt>
                  <dd className="mj-num font-semibold text-slate-200">{row.value}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-3 flex flex-wrap gap-1.5">
              <Link to="/missions" className="mj-btn-ghost px-3 py-1.5 text-[11px]">മിഷനുകൾ</Link>
              <Link to="/exam" className="mj-btn-ghost px-3 py-1.5 text-[11px]">പരീക്ഷ</Link>
            </div>
          </Card>

          <Card>
            <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold"><Award size={15} className="text-gold-400" /> സർട്ടിഫിക്കറ്റുകൾ</h2>
            {data.certificates.length ? (
              <ul className="space-y-2">
                {data.certificates.slice(0, 4).map((certificate) => (
                  <li key={certificate.id} className="rounded-lg border border-ink-700 bg-ink-900/50 p-2.5">
                    <p className="truncate text-[12px] font-semibold text-slate-200">{certificate.course_title}</p>
                    <p className="mt-0.5 flex items-center gap-1.5 text-[10px] text-slate-500">
                      <Badge tone="mint">{certificate.code}</Badge>
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-[12px] leading-relaxed text-slate-500">
                കോഴ്സ് പൂർത്തിയാക്കി ക്വിസിൽ വിജയിച്ചാൽ സർട്ടിഫിക്കറ്റ് ലഭിക്കും.
              </p>
            )}
            <Link to="/certificates" className="mj-btn-ghost mt-3 w-full px-3 py-1.5 text-[11px]">എല്ലാം കാണുക</Link>
          </Card>

          {announcements.length ? (
            <Card>
              <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold"><Megaphone size={15} className="text-gold-400" /> അറിയിപ്പുകൾ</h2>
              <ul className="space-y-2.5">
                {announcements.slice(0, 3).map((item) => (
                  <li key={item.id} className="rounded-lg border border-ink-700 bg-ink-900/50 p-2.5">
                    <p className="text-[12px] font-semibold text-slate-200">{item.title}</p>
                    <p className="mt-0.5 line-clamp-3 text-[11px] leading-relaxed text-slate-500">{item.body}</p>
                  </li>
                ))}
              </ul>
            </Card>
          ) : null}
        </div>
      </div>
    </div>
  );
}
