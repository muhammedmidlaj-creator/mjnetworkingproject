import { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft, ArrowRight, BookOpen, CheckCircle2, ChevronRight, Clock, Filter, Layers, Search, Sparkles,
} from 'lucide-react';
import { api, errorMessage } from '../lib/api';
import type { CourseModule, CourseSummary } from '../lib/types';
import { Badge, Card, EmptyState, ErrorState, PageHeader, Progress, Spinner } from '../components/ui';

export function Library() {
  const [courses, setCourses] = useState<CourseSummary[] | null>(null);
  const [error, setError] = useState('');
  const [params, setParams] = useSearchParams();
  const query = params.get('q') || '';
  const [search, setSearch] = useState(query);
  const [levelFilter, setLevelFilter] = useState<'all' | 'beginner' | 'intermediate' | 'advanced'>('all');

  const load = () => {
    setError('');
    api.get<{ courses: CourseSummary[] }>('/courses')
      .then((data) => setCourses(data.courses))
      .catch((err) => setError(errorMessage(err)));
  };

  useEffect(load, []);

  useEffect(() => {
    setSearch(query);
  }, [query]);

  const filtered = useMemo(() => {
    const list = courses || [];
    const term = query.trim().toLowerCase();
    return list.filter((course) => {
      const matchesTerm = !term
        || course.title.toLowerCase().includes(term)
        || course.tagline.toLowerCase().includes(term)
        || course.description.toLowerCase().includes(term);
      const matchesLevel = levelFilter === 'all'
        || (levelFilter === 'beginner' && course.level <= 4)
        || (levelFilter === 'intermediate' && course.level >= 5 && course.level <= 8)
        || (levelFilter === 'advanced' && course.level >= 9);
      return matchesTerm && matchesLevel;
    });
  }, [courses, query, levelFilter]);

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const term = search.trim();
    setParams(term ? { q: term } : {});
  };

  if (error) return <ErrorState message={error} onRetry={load} />;

  return (
    <div className="animate-fade-up">
      <PageHeader
        eyebrow="കോഴ്സ് ലൈബ്രറി"
        title="പാഠ്യപദ്ധതി"
        subtitle="12 ലെവലുകൾ — അടിസ്ഥാനങ്ങളിൽ നിന്ന് പ്രൊഫഷണൽ നെറ്റ്‌വർക്കിംഗിലേക്ക്. ഓരോ ലെവലിലും വിശദമായ മലയാളം പാഠങ്ങൾ."
      />

      <form onSubmit={submit} className="mb-4 flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="പാഠങ്ങൾ, വിഷയങ്ങൾ തിരയുക…"
            className="mj-input pl-9"
            aria-label="തിരയുക"
          />
        </div>
        <div className="flex items-center gap-1.5">
          <Filter size={14} className="shrink-0 text-slate-500" />
          {([
            ['all', 'എല്ലാം'],
            ['beginner', 'തുടക്കം'],
            ['intermediate', 'മധ്യനിര'],
            ['advanced', 'വിദഗ്ധ'],
          ] as const).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setLevelFilter(id)}
              className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-medium transition ${
                levelFilter === id
                  ? 'border-gold-400/60 bg-gold-400/15 text-gold-300'
                  : 'border-ink-600 bg-ink-800/60 text-slate-400 hover:text-slate-200'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </form>

      {!courses ? <Spinner /> : filtered.length === 0 ? (
        <EmptyState
          icon={<BookOpen size={24} />}
          title="ഫലങ്ങൾ കണ്ടെത്തിയില്ല"
          description="തിരയൽ പദം മാറ്റി വീണ്ടും ശ്രമിക്കുക അല്ലെങ്കിൽ എല്ലാ ലെവലുകളും കാണുക."
          action={<button type="button" className="mj-btn-ghost" onClick={() => { setSearch(''); setParams({}); setLevelFilter('all'); }}>എല്ലാം കാണുക</button>}
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((course) => (
            <Link key={course.id} to={`/courses/${course.slug}`} className="mj-card mj-card-hover group flex flex-col p-4">
              <div className="mb-2 flex items-center justify-between gap-2">
                <Badge tone="gold">ലെവൽ {course.level}</Badge>
                <span className="flex items-center gap-1 text-[10.5px] text-slate-500">
                  <BookOpen size={11} /> {course.lessonCount} പാഠം
                </span>
              </div>
              <h2 className="text-[14px] font-semibold leading-snug text-slate-100 group-hover:text-gold-300">{course.title}</h2>
              <p className="mt-1.5 line-clamp-3 flex-1 text-[11.5px] leading-relaxed text-slate-500">{course.tagline}</p>
              <div className="mt-3 flex items-center justify-between border-t border-ink-700/70 pt-2.5">
                <span className="flex items-center gap-1 text-[10.5px] text-slate-500"><Clock size={11} /> {course.minutes} മിനിറ്റ്</span>
                <span className="flex items-center gap-1 text-[11px] font-medium text-gold-400">
                  കാണുക <ChevronRight size={12} />
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

interface CourseDetailData {
  course: CourseSummary;
  modules: CourseModule[];
  quizId: string | null;
  progress: { completed: number; total: number };
}

export function CourseDetail() {
  const { slug = '' } = useParams();
  const [data, setData] = useState<CourseDetailData | null>(null);
  const [error, setError] = useState('');

  const load = () => {
    setError('');
    setData(null);
    api.get<CourseDetailData>(`/courses/${slug}`)
      .then(setData)
      .catch((err) => setError(errorMessage(err)));
  };

  useEffect(load, [slug]);

  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!data) return <Spinner label="കോഴ്‌സ് ലോഡ് ചെയ്യുന്നു…" />;

  const { course, modules, progress, quizId } = data;
  const percent = progress.total ? Math.round((progress.completed / progress.total) * 100) : 0;
  const firstIncomplete = modules.flatMap((module) => module.lessons).find((lesson) => !lesson.completed);

  return (
    <div className="animate-fade-up">
      <Link to="/courses" className="mb-4 inline-flex items-center gap-1.5 text-[11.5px] text-slate-400 hover:text-gold-300">
        <ArrowLeft size={13} /> കോഴ്സ് ലൈബ്രറി
      </Link>

      <div className="mj-card mb-4 p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <Badge tone="gold">ലെവൽ {course.level}</Badge>
            <h1 className="mt-2 text-xl font-bold sm:text-2xl">{course.title}</h1>
            <p className="mt-1.5 max-w-2xl text-[13px] leading-relaxed text-slate-400">{course.description}</p>
            <div className="mt-3 flex flex-wrap items-center gap-3 text-[11px] text-slate-500">
              <span className="flex items-center gap-1"><BookOpen size={12} /> {progress.total} പാഠങ്ങൾ</span>
              <span className="flex items-center gap-1"><Layers size={12} /> {modules.length} മൊഡ്യൂളുകൾ</span>
              <span className="flex items-center gap-1"><Clock size={12} /> {course.minutes} മിനിറ്റ്</span>
            </div>
          </div>
          <div className="w-full max-w-[190px] shrink-0">
            <div className="mb-1.5 flex items-center justify-between text-[11px]">
              <span className="text-slate-500">പുരോഗതി</span>
              <span className="mj-num font-semibold text-gold-300">{percent}%</span>
            </div>
            <Progress value={percent} tone={percent === 100 ? 'mint' : 'gold'} />
            <div className="mt-3 flex flex-col gap-1.5">
              {firstIncomplete ? (
                <Link to={`/lessons/${firstIncomplete.slug}`} className="mj-btn-gold w-full text-xs">
                  {progress.completed ? 'തുടരുക' : 'ആരംഭിക്കുക'} <ArrowRight size={13} />
                </Link>
              ) : (
                <Link to="/certificates" className="mj-btn-gold w-full text-xs">സർട്ടിഫിക്കറ്റ് നേടുക</Link>
              )}
              {quizId ? (
                <Link to={`/quizzes/${quizId}`} className="mj-btn-ghost w-full text-xs">
                  <Sparkles size={13} /> ലെവൽ ക്വിസ്
                </Link>
              ) : null}
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        {modules.map((module) => {
          const done = module.lessons.filter((lesson) => lesson.completed).length;
          return (
            <Card key={module.id}>
              <div className="mb-2.5 flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-[13.5px] font-semibold text-slate-100">{module.title}</h2>
                  <p className="mt-0.5 text-[11px] leading-relaxed text-slate-500">{module.description}</p>
                </div>
                <span className="mj-num shrink-0 text-[11px] text-slate-500">{done}/{module.lessons.length}</span>
              </div>
              <ul className="divide-y divide-ink-800">
                {module.lessons.map((lesson) => (
                  <li key={lesson.id}>
                    <Link
                      to={`/lessons/${lesson.slug}`}
                      className="flex items-center gap-2.5 py-2.5 transition hover:text-gold-300"
                    >
                      <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full border text-[10px] ${
                        lesson.completed
                          ? 'border-mint-400/50 bg-mint-400/15 text-mint-400'
                          : 'border-ink-600 bg-ink-900 text-slate-500'
                      }`}>
                        {lesson.completed ? <CheckCircle2 size={12} /> : lesson.position}
                      </span>
                      <span className={`flex-1 text-[12.5px] ${lesson.completed ? 'text-slate-500' : 'text-slate-300'}`}>
                        {lesson.title}
                      </span>
                      <span className="flex shrink-0 items-center gap-1 text-[10.5px] text-slate-600">
                        <Clock size={10} /> {lesson.minutes} മിനിറ്റ്
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
