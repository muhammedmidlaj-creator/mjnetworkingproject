import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle, ArrowLeft, ArrowRight, CheckCircle2, Clock, FileCheck2, GraduationCap, RotateCcw,
  Timer, Trophy, XCircle,
} from 'lucide-react';
import { api, errorMessage } from '../lib/api';
import { useAuth } from '../lib/auth';
import { Badge, Callout, Card, EmptyState, ErrorState, PageHeader, Progress, Spinner, Stat, useToast } from '../components/ui';

interface Question {
  id: string;
  type: string;
  prompt: string;
  options: string[];
  points: number;
}

interface QuizMeta {
  id: string;
  courseId?: string;
  level?: number;
  title: string;
  description?: string;
  questionCount: number;
  minutes: number;
  passScore: number;
  bestScore?: number | null;
  attempts?: number;
}

interface AttemptResult {
  score: number;
  earned?: number;
  total?: number;
  passed: boolean;
  results?: { id?: string; questionId?: string; correct: boolean; explain?: string; answer?: number; given?: number }[];
}

function Runner({
  title,
  subtitle,
  questions,
  minutes,
  passScore,
  onSubmit,
  onExit,
}: {
  title: string;
  subtitle: string;
  questions: Question[];
  minutes: number;
  passScore: number;
  onSubmit: (answers: Record<string, number>) => Promise<AttemptResult>;
  onExit: () => void;
}) {
  const toast = useToast();
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [result, setResult] = useState<AttemptResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [seconds, setSeconds] = useState(minutes * 60);
  const submittedRef = useRef(false);

  const answered = Object.keys(answers).length;

  useEffect(() => {
    if (result) return;
    const timer = window.setInterval(() => {
      setSeconds((current) => {
        if (current <= 1) {
          window.clearInterval(timer);
          return 0;
        }
        return current - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [result]);

  const submit = async (auto = false) => {
    if (busy || submittedRef.current) return;
    if (!auto && answered < questions.length) {
      const remaining = questions.length - answered;
      toast(`ഇനിയും ${remaining} ചോദ്യങ്ങൾക്ക് ഉത്തരം നൽകിയിട്ടില്ല.`, 'info');
      return;
    }
    submittedRef.current = true;
    setBusy(true);
    try {
      const graded = await onSubmit(answers);
      setResult(graded);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      toast(graded.passed ? `വിജയിച്ചു! സ്കോർ ${graded.score}%` : `സ്കോർ ${graded.score}% — വീണ്ടും ശ്രമിക്കാം.`, graded.passed ? 'success' : 'error');
    } catch (err) {
      submittedRef.current = false;
      toast(errorMessage(err), 'error');
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    if (seconds === 0 && !result && !submittedRef.current) {
      void submit(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seconds, result]);

  const resultFor = (id: string) =>
    result?.results?.find((entry) => entry.id === id || entry.questionId === id) || null;

  const mm = String(Math.floor(seconds / 60)).padStart(2, '0');
  const ss = String(seconds % 60).padStart(2, '0');

  return (
    <div className="mx-auto max-w-3xl">
      <button type="button" onClick={onExit} className="mb-3 inline-flex items-center gap-1 text-xs text-slate-500 hover:text-gold-300">
        <ArrowLeft size={13} /> പിന്നോട്ട്
      </button>
      <PageHeader
        eyebrow="ക്വിസ്"
        title={title}
        subtitle={subtitle}
        actions={
          <div className="flex items-center gap-2">
            <Badge tone={seconds < 60 ? 'red' : 'gold'}>
              <Timer size={11} className="mr-1 inline" /> {mm}:{ss}
            </Badge>
            <Badge tone="slate">പാസ്: {passScore}%</Badge>
          </div>
        }
      />

      {result ? (
        <Card className={`mb-4 p-4 ${result.passed ? 'border-mint-400/40' : 'border-red-500/40'}`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className={`inline-flex items-center gap-1.5 text-sm font-semibold ${result.passed ? 'text-mint-400' : 'text-red-300'}`}>
              {result.passed ? <CheckCircle2 size={15} /> : <XCircle size={15} />}
              {result.passed ? 'ക്വിസ് വിജയിച്ചു' : 'ഇപ്പോൾ പാസ് ആയില്ല'}
            </p>
            <div className="flex gap-3 text-xs text-slate-400">
              <span>സ്കോർ: <strong className="text-slate-100">{result.score}%</strong></span>
              {typeof result.earned === 'number' && typeof result.total === 'number' ? (
                <span>മാർക്ക്: <strong className="text-slate-100">{result.earned}/{result.total}</strong></span>
              ) : null}
            </div>
          </div>
          <div className="mt-2">
            <Progress value={result.score} tone={result.passed ? 'mint' : 'gold'} />
          </div>
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              className="mj-btn-ghost"
              onClick={() => {
                setResult(null);
                setAnswers({});
                submittedRef.current = false;
                setSeconds(minutes * 60);
              }}
            >
              <RotateCcw size={13} /> വീണ്ടും ശ്രമിക്കുക
            </button>
            <Link to="/quizzes" className="mj-btn-gold">
              ക്വിസ് ലിസ്റ്റിലേക്ക് <ArrowRight size={13} />
            </Link>
          </div>
        </Card>
      ) : null}

      <div className="mb-3 rounded-xl border border-ink-700 bg-ink-900/60 px-4 py-2">
        <div className="flex items-center justify-between text-[11px] text-slate-500">
          <span>{answered}/{questions.length} ഉത്തരം നൽകി</span>
          <span>{Math.round((answered / Math.max(1, questions.length)) * 100)}%</span>
        </div>
        <div className="mt-1.5">
          <Progress value={(answered / Math.max(1, questions.length)) * 100} />
        </div>
      </div>

      <div className="space-y-3">
        {questions.map((question, index) => {
          const picked = answers[question.id];
          const graded = resultFor(question.id);
          return (
            <Card key={question.id} className="p-4">
              <p className="text-xs font-medium leading-relaxed text-slate-200">
                <span className="mr-1.5 text-slate-500">{index + 1}.</span>
                {question.prompt}
              </p>
              <div className="mt-2 grid gap-1.5">
                {question.options.map((option, optionIndex) => {
                  const chosen = picked === optionIndex;
                  const showCorrect = graded && graded.correct && chosen;
                  const showWrong = graded && !graded.correct && chosen;
                  return (
                    <button
                      key={option}
                      type="button"
                      disabled={Boolean(result)}
                      onClick={() => setAnswers((current) => ({ ...current, [question.id]: optionIndex }))}
                      className={`rounded-lg border px-2.5 py-2 text-left text-[11.5px] leading-relaxed transition ${
                        showCorrect
                          ? 'border-mint-400/60 bg-mint-400/10 text-mint-400'
                          : showWrong
                            ? 'border-red-500/50 bg-red-500/10 text-red-300'
                            : chosen
                              ? 'border-gold-400/60 bg-gold-400/10 text-gold-200'
                              : 'border-ink-700 text-slate-300 hover:border-ink-600 hover:text-slate-100'
                      }`}
                    >
                      {option}
                    </button>
                  );
                })}
              </div>
              {graded?.explain ? (
                <p className="mt-2 rounded-lg border border-ink-700 bg-ink-800/50 px-2.5 py-1.5 text-[11px] leading-relaxed text-slate-400">
                  {graded.explain}
                </p>
              ) : null}
            </Card>
          );
        })}
      </div>

      {!result ? (
        <div className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-ink-700 bg-ink-900/60 px-4 py-3">
          <p className="text-[11px] text-slate-500">സമയം തീരുമ്പോൾ ഓട്ടോമാറ്റിക് ആയി സമർപ്പിക്കും.</p>
          <button type="button" className="mj-btn-gold" onClick={() => submit(false)} disabled={busy}>
            {busy ? 'സമർപ്പിക്കുന്നു…' : 'സമർപ്പിക്കുക'} <ArrowRight size={14} />
          </button>
        </div>
      ) : null}
    </div>
  );
}

export function Quizzes() {
  const { user } = useAuth();
  const [quizzes, setQuizzes] = useState<QuizMeta[]>([]);
  const [exam, setExam] = useState<QuizMeta | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let alive = true;
    api
      .get<{ quizzes: QuizMeta[]; exam: QuizMeta }>('/quizzes')
      .then((data) => {
        if (!alive) return;
        setQuizzes(data.quizzes || []);
        setExam(data.exam || null);
        setError('');
      })
      .catch((err) => alive && setError(errorMessage(err)))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [user?.id]);

  const passedCount = quizzes.filter((quiz) => (quiz.bestScore ?? 0) >= quiz.passScore).length;

  return (
    <div>
      <PageHeader
        eyebrow="മൂല്യനിർണ്ണയം"
        title="ക്വിസുകളും എക്സാം സെന്ററും"
        subtitle="ഓരോ ലെവലിനും ഒരു ക്വിസ്, ഒടുവിൽ സമയപരിധിയുള്ള ഫൈനൽ പരീക്ഷ. ഓരോ ഉത്തരത്തിനും വിശദീകരണം ലഭിക്കും, സ്കോർ ഹിസ്റ്ററി സേവ് ചെയ്യപ്പെടും."
      />

      <div className="mb-4 grid gap-3 sm:grid-cols-3">
        <Stat label="ആകെ ക്വിസുകൾ" value={quizzes.length} icon={<FileCheck2 size={15} />} />
        <Stat label="പാസ് ചെയ്തത്" value={passedCount} tone="mint" icon={<CheckCircle2 size={15} />} />
        <Stat label="ഫൈനൽ പരീക്ഷ" value={exam ? `${exam.questionCount} ചോദ്യം` : '—'} tone="gold" icon={<GraduationCap size={15} />} />
      </div>

      {loading ? <Spinner label="ക്വിസുകൾ ലോഡ് ചെയ്യുന്നു…" /> : null}
      {error ? <ErrorState message={error} onRetry={() => window.location.reload()} /> : null}

      {exam ? (
        <Card className="mb-4 border-gold-400/30 bg-gradient-to-br from-gold-400/10 to-transparent p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-slate-100">{exam.title}</p>
              <p className="mt-1 text-[11px] text-slate-400">
                {exam.questionCount} ചോദ്യങ്ങൾ · {exam.minutes} മിനിറ്റ് · പാസ് {exam.passScore}% · ഓരോ തവണയും ചോദ്യങ്ങൾ മാറും
              </p>
            </div>
            <Link to="/exam" className="mj-btn-gold">
              പരീക്ഷ ആരംഭിക്കുക <ArrowRight size={14} />
            </Link>
          </div>
        </Card>
      ) : null}

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {quizzes.map((quiz) => {
          const best = quiz.bestScore ?? 0;
          const passed = best >= quiz.passScore;
          return (
            <Card key={quiz.id} className="flex flex-col p-4">
              <div className="flex items-start justify-between gap-2">
                <p className="text-[13px] font-semibold text-slate-100">{quiz.title}</p>
                {quiz.level ? <Badge tone="slate">ലെവൽ {quiz.level}</Badge> : null}
              </div>
              <p className="mt-1 flex-1 text-[11px] leading-relaxed text-slate-400">{quiz.description}</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                <Badge tone="slate">
                  <Clock size={10} className="mr-1 inline" /> {quiz.minutes} മിനിറ്റ്
                </Badge>
                <Badge tone="slate">{quiz.questionCount} ചോദ്യം</Badge>
                <Badge tone={passed ? 'mint' : 'gold'}>
                  <Trophy size={10} className="mr-1 inline" />
                  {quiz.attempts ? `മികച്ചത് ${best}%` : 'ഇനിയും എഴുതിയിട്ടില്ല'}
                </Badge>
              </div>
              <Link to={`/quizzes/${quiz.id}`} className="mj-btn-gold mt-3 justify-center">
                {quiz.attempts ? 'വീണ്ടും എഴുതുക' : 'ക്വിസ് ആരംഭിക്കുക'}
              </Link>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

export function QuizRunner() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [quiz, setQuiz] = useState<(QuizMeta & { questions: Question[]; isExam: boolean }) | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let alive = true;
    api
      .get<{ quiz: QuizMeta & { questions: Question[]; isExam: boolean } }>(`/quizzes/${id}`)
      .then((data) => {
        if (!alive) return;
        setQuiz(data.quiz);
        setError('');
      })
      .catch((err) => alive && setError(errorMessage(err)))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [id]);

  if (loading) return <Spinner label="ക്വിസ് ലോഡ് ചെയ്യുന്നു…" />;
  if (error) return <ErrorState message={error} onRetry={() => window.location.reload()} />;
  if (!quiz) return <EmptyState title="ക്വിസ് കണ്ടെത്തിയില്ല" description="ക്വിസ് ലിസ്റ്റിലേക്ക് മടങ്ങുക." action={<Link to="/quizzes" className="mj-btn-gold">ക്വിസ് ലിസ്റ്റ്</Link>} />;

  if (!user) {
    return (
      <div className="mx-auto max-w-lg">
        <Callout tone="info" title="ലോഗിൻ ആവശ്യമാണ്">
          ക്വിസ് എഴുതി സ്കോർ സേവ് ചെയ്യാൻ അക്കൗണ്ട് ആവശ്യമാണ്. അത് സൗജന്യമാണ്.
        </Callout>
        <Link to={`/login?next=/quizzes/${quiz.id}`} className="mj-btn-gold mt-3">
          ലോഗിൻ ചെയ്യുക
        </Link>
      </div>
    );
  }

  return (
    <Runner
      title={quiz.title}
      subtitle={quiz.description || ''}
      questions={quiz.questions}
      minutes={quiz.minutes}
      passScore={quiz.passScore}
      onExit={() => navigate('/quizzes')}
      onSubmit={async (answers) => {
        const data = await api.post<{ result: AttemptResult }>(`/quizzes/${quiz.id}/attempt`, { answers });
        return data.result;
      }}
    />
  );
}

export function ExamCenter() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [exam, setExam] = useState<(QuizMeta & { questions: Question[] }) | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let alive = true;
    api
      .get<{ exam: QuizMeta & { questions: Question[] } }>('/exam')
      .then((data) => {
        if (!alive) return;
        setExam(data.exam);
        setError('');
      })
      .catch((err) => alive && setError(errorMessage(err)))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, []);

  const subtitle = useMemo(
    () => (exam ? `${exam.questionCount} ചോദ്യങ്ങൾ · ${exam.minutes} മിനിറ്റ് · പാസ് ${exam.passScore}%` : ''),
    [exam],
  );

  if (loading) return <Spinner label="പരീക്ഷ തയ്യാറാക്കുന്നു…" />;
  if (error) return <ErrorState message={error} onRetry={() => window.location.reload()} />;
  if (!exam) return <EmptyState title="പരീക്ഷ ലഭ്യമല്ല" description="പിന്നീട് വീണ്ടും ശ്രമിക്കുക." />;

  if (!user) {
    return (
      <div className="mx-auto max-w-lg">
        <Callout tone="warn" title="ലോഗിൻ ആവശ്യമാണ്">
          ഫൈനൽ പരീക്ഷ എഴുതാൻ അക്കൗണ്ട് ആവശ്യമാണ്. സ്കോർ നിങ്ങളുടെ പ്രൊഫൈലിൽ സേവ് ചെയ്യപ്പെടും.
        </Callout>
        <Link to="/login?next=/exam" className="mj-btn-gold mt-3">ലോഗിൻ ചെയ്യുക</Link>
      </div>
    );
  }

  return (
    <Runner
      title={exam.title}
      subtitle={subtitle}
      questions={exam.questions}
      minutes={exam.minutes}
      passScore={exam.passScore}
      onExit={() => navigate('/quizzes')}
      onSubmit={async (answers) => {
        const data = await api.post<{ result: AttemptResult }>('/exam/submit', { answers });
        return data.result;
      }}
    />
  );
}
