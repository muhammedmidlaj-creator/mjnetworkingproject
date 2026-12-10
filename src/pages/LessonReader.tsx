import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertTriangle, ArrowLeft, ArrowRight, BookOpen, CheckCircle2, ClipboardList, Clock, Download,
  Lightbulb, Target, WifiOff, XCircle,
} from 'lucide-react';
import { api, errorMessage } from '../lib/api';
import { useAuth } from '../lib/auth';
import { LessonBody } from '../components/LessonBlocks';
import { cacheLesson, enqueueProgress, getCachedLesson, isOnline } from '../lib/offline';
import { Badge, Callout, Card, ErrorState, PageHeader, Spinner, useToast } from '../components/ui';

interface LessonCheck {
  q: string;
  options: string[];
  answer: number;
  explain?: string;
}

interface Lesson {
  id: string;
  slug: string;
  title: string;
  minutes: number;
  objectives: string[];
  blocks: unknown[];
  mistakes: string[];
  exercises: string[];
  checks: LessonCheck[];
  summary: string[];
}

interface LessonPayload {
  lesson: Lesson;
  prev: { slug: string; title: string } | null;
  next: { slug: string; title: string } | null;
  completed: boolean;
  course?: { slug: string; title: string } | null;
}

export default function LessonReader() {
  const { slug = '' } = useParams();
  const { user } = useAuth();
  const toast = useToast();
  const [data, setData] = useState<LessonPayload | null>(null);
  const [cached, setCached] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [completed, setCompleted] = useState(false);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setError('');
    setCached(false);
    setAnswers({});
    api
      .get<LessonPayload>(`/lessons/${slug}`)
      .then((payload) => {
        if (!alive) return;
        setData(payload);
        setCompleted(Boolean(payload.completed));
        cacheLesson({
          slug: payload.lesson.slug,
          title: payload.lesson.title,
          courseTitle: payload.course?.title || '',
          content: {
            objectives: payload.lesson.objectives,
            blocks: payload.lesson.blocks,
            mistakes: payload.lesson.mistakes,
            exercises: payload.lesson.exercises,
            checks: payload.lesson.checks,
            summary: payload.lesson.summary,
          },
          savedAt: new Date().toISOString(),
        });
      })
      .catch((err) => {
        if (!alive) return;
        const local = getCachedLesson(slug);
        if (local) {
          const content = local.content as Omit<Lesson, 'id' | 'slug' | 'title' | 'minutes'>;
          setData({
            lesson: {
              id: local.slug,
              slug: local.slug,
              title: local.title,
              minutes: 10,
              objectives: content.objectives || [],
              blocks: content.blocks || [],
              mistakes: content.mistakes || [],
              exercises: content.exercises || [],
              checks: content.checks || [],
              summary: content.summary || [],
            },
            prev: null,
            next: null,
            completed: false,
            course: local.courseTitle ? { slug: '', title: local.courseTitle } : null,
          });
          setCached(true);
        } else {
          setError(errorMessage(err));
        }
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [slug]);

  async function markComplete() {
    if (!data) return;
    if (!user) {
      toast('പുരോഗതി സേവ് ചെയ്യാൻ ആദ്യം ലോഗിൻ ചെയ്യുക.', 'info');
      return;
    }
    setSaving(true);
    try {
      if (!isOnline()) {
        enqueueProgress({
          lessonId: data.lesson.id,
          completed: true,
          seconds: data.lesson.minutes * 60,
          at: new Date().toISOString(),
        });
        toast('ഓഫ്‌ലൈൻ ആണ് — പുരോഗതി സിങ്ക് ക്യൂവിൽ സേവ് ചെയ്തു.', 'info');
      } else {
        await api.post('/progress', {
          lessonId: data.lesson.id,
          completed: true,
          seconds: data.lesson.minutes * 60,
        });
        toast('പാഠം പൂർത്തിയായി! +20 XP', 'success');
      }
      setCompleted(true);
    } catch (err) {
      enqueueProgress({
        lessonId: data.lesson.id,
        completed: true,
        seconds: data.lesson.minutes * 60,
        at: new Date().toISOString(),
      });
      toast(`${errorMessage(err)} — ക്യൂവിൽ സേവ് ചെയ്തു.`, 'error');
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <Spinner label="പാഠം ലോഡ് ചെയ്യുന്നു…" />;
  if (error) return <ErrorState message={error} onRetry={() => window.location.reload()} />;
  if (!data) return null;

  const lesson = data.lesson;
  const answered = Object.keys(answers).length;
  const correctCount = lesson.checks.reduce(
    (total, check, index) => (answers[index] === check.answer ? total + 1 : total),
    0,
  );

  return (
    <article className="mx-auto max-w-3xl">
      <div className="mb-4 flex flex-wrap items-center gap-2 text-xs text-slate-400">
        <Link to="/courses" className="inline-flex items-center gap-1 transition hover:text-gold-300">
          <ArrowLeft size={13} /> കോഴ്‌സ് ലൈബ്രറി
        </Link>
        {data.course?.slug ? (
          <>
            <span>/</span>
            <Link to={`/courses/${data.course.slug}`} className="transition hover:text-gold-300">
              {data.course.title}
            </Link>
          </>
        ) : null}
      </div>

      {cached ? (
        <Callout tone="warn" title="ഓഫ്‌ലൈൻ പകർപ്പ്">
          <span className="inline-flex items-center gap-1.5">
            <WifiOff size={14} /> ഇന്റർനെറ്റ് ഇല്ല — ഈ പാഠത്തിന്റെ സേവ് ചെയ്ത പകർപ്പ് കാണിക്കുന്നു. പുരോഗതി
            ഓൺലൈൻ ആകുമ്പോൾ സിങ്ക് ചെയ്യും.
          </span>
        </Callout>
      ) : null}

      <header className="mt-3">
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <Badge tone="gold">
            <BookOpen size={11} /> പാഠം
          </Badge>
          <Badge>
            <Clock size={11} /> {lesson.minutes} മിനിറ്റ്
          </Badge>
          {completed ? (
            <Badge tone="mint">
              <CheckCircle2 size={11} /> പൂർത്തിയായി
            </Badge>
          ) : null}
        </div>
        <h1 className="text-2xl font-bold leading-snug sm:text-3xl">{lesson.title}</h1>
      </header>

      {lesson.objectives?.length ? (
        <Card className="mt-5 border-gold-400/20 bg-gold-400/[0.04]">
          <p className="mb-2 inline-flex items-center gap-1.5 text-sm font-semibold text-gold-300">
            <Target size={15} /> ഈ പാഠത്തിന്റെ ലക്ഷ്യങ്ങൾ
          </p>
          <ul className="space-y-1.5">
            {lesson.objectives.map((item) => (
              <li key={item} className="flex gap-2 text-sm leading-relaxed text-slate-300">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-gold-400" />
                {item}
              </li>
            ))}
          </ul>
        </Card>
      ) : null}

      <div className="mt-6">
        <LessonBody content={lesson.blocks} />
      </div>

      {lesson.mistakes?.length ? (
        <Card className="mt-6 border-red-500/25 bg-red-500/[0.04]">
          <p className="mb-2 inline-flex items-center gap-1.5 text-sm font-semibold text-red-300">
            <AlertTriangle size={15} /> സാധാരണ തെറ്റുകൾ
          </p>
          <ul className="space-y-2">
            {lesson.mistakes.map((item) => (
              <li key={item} className="flex gap-2 text-sm leading-relaxed text-slate-300">
                <XCircle size={14} className="mt-1 shrink-0 text-red-400/80" />
                {item}
              </li>
            ))}
          </ul>
        </Card>
      ) : null}

      {lesson.exercises?.length ? (
        <Card className="mt-4">
          <p className="mb-2 inline-flex items-center gap-1.5 text-sm font-semibold text-mint-400">
            <ClipboardList size={15} /> പ്രായോഗിക വ്യായാമങ്ങൾ
          </p>
          <ol className="space-y-2">
            {lesson.exercises.map((item, index) => (
              <li key={item} className="flex gap-2.5 text-sm leading-relaxed text-slate-300">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-mint-400/15 text-[11px] font-bold text-mint-400">
                  {index + 1}
                </span>
                {item}
              </li>
            ))}
          </ol>
        </Card>
      ) : null}

      {lesson.checks?.length ? (
        <section className="mt-6">
          <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold">
            <Lightbulb size={18} className="text-gold-400" /> അറിവ് പരിശോധന
          </h2>
          <div className="space-y-3">
            {lesson.checks.map((check, index) => {
              const chosen = answers[index];
              const isAnswered = typeof chosen === 'number';
              return (
                <Card key={`${check.q}-${index}`}>
                  <p className="text-sm font-medium leading-relaxed text-slate-100">
                    {index + 1}. {check.q}
                  </p>
                  <div className="mt-3 grid gap-2">
                    {check.options.map((option, optionIndex) => {
                      const correct = optionIndex === check.answer;
                      const picked = chosen === optionIndex;
                      const tone = !isAnswered
                        ? 'border-ink-600 hover:border-gold-400/60'
                        : correct
                          ? 'border-mint-400/60 bg-mint-400/10'
                          : picked
                            ? 'border-red-500/60 bg-red-500/10'
                            : 'border-ink-700 opacity-70';
                      return (
                        <button
                          key={option}
                          type="button"
                          disabled={isAnswered}
                          onClick={() => setAnswers((current) => ({ ...current, [index]: optionIndex }))}
                          className={`rounded-lg border px-3 py-2 text-left text-sm text-slate-300 transition ${tone}`}
                        >
                          {option}
                        </button>
                      );
                    })}
                  </div>
                  {isAnswered ? (
                    <p className="mt-2.5 rounded-lg bg-ink-800/70 px-3 py-2 text-xs leading-relaxed text-slate-400">
                      <span className={chosen === check.answer ? 'text-mint-400' : 'text-red-300'}>
                        {chosen === check.answer ? 'ശരി! ' : 'തെറ്റ്. '}
                      </span>
                      {check.explain || ''}
                    </p>
                  ) : null}
                </Card>
              );
            })}
          </div>
          {answered === lesson.checks.length ? (
            <p className="mt-3 text-xs text-slate-400">
              സ്കോർ: {correctCount}/{lesson.checks.length}
            </p>
          ) : null}
        </section>
      ) : null}

      {lesson.summary?.length ? (
        <Card className="mt-6 border-mint-400/20 bg-mint-400/[0.04]">
          <p className="mb-2 inline-flex items-center gap-1.5 text-sm font-semibold text-mint-400">
            <CheckCircle2 size={15} /> പാഠ സാരാംശം
          </p>
          <ul className="space-y-1.5">
            {lesson.summary.map((item) => (
              <li key={item} className="flex gap-2 text-sm leading-relaxed text-slate-300">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-mint-400" />
                {item}
              </li>
            ))}
          </ul>
        </Card>
      ) : null}

      <div className="mt-7 flex flex-col gap-3 rounded-xl border border-ink-700 bg-ink-900/60 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-medium text-slate-200">
            {completed ? 'ഈ പാഠം പൂർത്തിയായി കുറിച്ചിട്ടുണ്ട്.' : 'പാഠം വായിച്ചു കഴിഞ്ഞോ?'}
          </p>
          <p className="text-xs text-slate-500">
            പൂർത്തിയാക്കുമ്പോൾ +20 XP ലഭിക്കും, പുരോഗതി ഡാഷ്ബോർഡിൽ അപ്ഡേറ്റ് ആകും.
          </p>
        </div>
        <button
          type="button"
          onClick={markComplete}
          disabled={saving || completed}
          className={completed ? 'mj-btn-ghost' : 'mj-btn-gold'}
        >
          {completed ? (
            <>
              <CheckCircle2 size={15} /> പൂർത്തിയായി
            </>
          ) : (
            <>
              <Download size={15} /> {saving ? 'സേവ് ചെയ്യുന്നു…' : 'പൂർത്തിയാക്കുക'}
            </>
          )}
        </button>
      </div>

      <nav className="mt-5 grid gap-3 sm:grid-cols-2">
        {data.prev ? (
          <Link to={`/lessons/${data.prev.slug}`} className="mj-card mj-card-hover p-4">
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              <ArrowLeft size={12} /> മുൻപത്തെ പാഠം
            </span>
            <p className="mt-1 text-sm font-medium text-slate-200">{data.prev.title}</p>
          </Link>
        ) : (
          <span />
        )}
        {data.next ? (
          <Link to={`/lessons/${data.next.slug}`} className="mj-card mj-card-hover p-4 sm:text-right">
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              അടുത്ത പാഠം <ArrowRight size={12} />
            </span>
            <p className="mt-1 text-sm font-medium text-slate-200">{data.next.title}</p>
          </Link>
        ) : null}
      </nav>
    </article>
  );
}
