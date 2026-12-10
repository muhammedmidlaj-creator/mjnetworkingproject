import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft, ArrowRight, CheckCircle2, ChevronRight, Clock, Lightbulb, Target, Trophy, XCircle, Zap,
} from 'lucide-react';
import { api, errorMessage } from '../lib/api';
import { useAuth } from '../lib/auth';
import type { MissionDetail, MissionSummary } from '../lib/types';
import { Badge, Callout, Card, ErrorState, PageHeader, Progress, Spinner, Stat, useToast } from '../components/ui';

const DIFFICULTY: Record<string, { label: string; tone: 'mint' | 'gold' | 'red' }> = {
  beginner: { label: 'ബിഗിനർ', tone: 'mint' },
  intermediate: { label: 'ഇന്റർമീഡിയറ്റ്', tone: 'gold' },
  advanced: { label: 'അഡ്വാൻസ്ഡ്', tone: 'red' },
};

export function Missions() {
  const { user } = useAuth();
  const [missions, setMissions] = useState<MissionSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let alive = true;
    setLoading(true);
    api
      .get<{ missions: MissionSummary[] }>('/missions')
      .then((data) => {
        if (!alive) return;
        setMissions(data.missions || []);
        setError('');
      })
      .catch((err) => alive && setError(errorMessage(err)))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [user?.id]);

  const passed = missions.filter((mission) => mission.best?.passed).length;

  return (
    <div>
      <PageHeader
        eyebrow="മിഷൻ അധിഷ്ഠിത പഠനം"
        title="യഥാർത്ഥ IT സപ്പോർട്ട് മിഷനുകൾ"
        subtitle="ഓരോ മിഷനും ഒരു യഥാർത്ഥ ജോലി സാഹചര്യമാണ്. ഘട്ടം ഘട്ടമായി തീരുമാനങ്ങൾ എടുത്ത് പ്രശ്നം പരിഹരിക്കുക. ഓരോ ശരിയായ തീരുമാനത്തിനും സ്കോർ, XP, വിശദീകരണം ലഭിക്കും."
        actions={
          <Link to="/labs" className="mj-btn-ghost">
            <Zap size={14} /> ലാബുകൾ
          </Link>
        }
      />

      <div className="mb-4 grid gap-3 sm:grid-cols-3">
        <Stat label="ആകെ മിഷനുകൾ" value={missions.length} icon={<Target size={15} />} />
        <Stat label="പൂർത്തിയായത്" value={passed} hint={missions.length ? `${Math.round((passed / missions.length) * 100)}%` : '0%'} tone="mint" icon={<CheckCircle2 size={15} />} />
        <Stat label="നിങ്ങളുടെ XP" value={user?.xp ?? 0} tone="gold" icon={<Trophy size={15} />} />
      </div>

      {loading ? <Spinner label="മിഷനുകൾ ലോഡ് ചെയ്യുന്നു…" /> : null}
      {error ? <ErrorState message={error} onRetry={() => window.location.reload()} /> : null}

      <div className="grid gap-3 lg:grid-cols-2">
        {missions.map((mission) => {
          const meta = DIFFICULTY[mission.difficulty] || DIFFICULTY.beginner;
          return (
            <Card key={mission.id} className="flex flex-col p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-slate-100">{mission.title}</p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                    <Badge tone={meta.tone}>{meta.label}</Badge>
                    <Badge tone="slate">
                      <Clock size={10} className="mr-1 inline" /> {mission.stepCount} ഘട്ടം
                    </Badge>
                    <Badge tone="gold">{mission.xp} XP</Badge>
                    {mission.best?.passed ? <Badge tone="mint">പാസ്</Badge> : null}
                  </div>
                </div>
                {mission.best ? (
                  <div className="text-right">
                    <p className="text-lg font-bold text-gold-300">{mission.best.score}%</p>
                    <p className="text-[10px] text-slate-500">മികച്ച സ്കോർ</p>
                  </div>
                ) : null}
              </div>
              <p className="mt-2 flex-1 text-xs leading-relaxed text-slate-400">{mission.scenario}</p>
              <Link to={`/missions/${mission.id}`} className="mj-btn-gold mt-3 justify-center">
                മിഷൻ ആരംഭിക്കുക <ChevronRight size={14} />
              </Link>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

interface StepResult {
  stepId?: string;
  id?: string;
  correct: boolean;
  explain?: string;
}

interface MissionResult {
  score: number;
  correct: number;
  total: number;
  xp: number;
  passed: boolean;
  results?: StepResult[];
  solution?: string[];
}

export function MissionDetail() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const toast = useToast();
  const [mission, setMission] = useState<MissionDetail | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [hints, setHints] = useState<string[]>([]);
  const [result, setResult] = useState<MissionResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let alive = true;
    setLoading(true);
    api
      .get<{ mission: MissionDetail }>(`/missions/${id}`)
      .then((data) => {
        if (!alive) return;
        setMission(data.mission);
        setError('');
      })
      .catch((err) => alive && setError(errorMessage(err)))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [id]);

  const answered = useMemo(
    () => (mission ? mission.steps.filter((step) => answers[step.id] !== undefined).length : 0),
    [answers, mission],
  );

  async function submit() {
    if (!mission) return;
    if (!user) {
      toast('മിഷൻ സമർപ്പിക്കാൻ ലോഗിൻ ചെയ്യുക.', 'info');
      navigate(`/login?next=/missions/${mission.id}`);
      return;
    }
    if (answered < mission.steps.length) {
      toast('എല്ലാ ഘട്ടങ്ങൾക്കും ഉത്തരം നൽകുക.', 'info');
      return;
    }
    setBusy(true);
    try {
      const data = await api.post<{ result: MissionResult }>(`/missions/${mission.id}/submit`, { answers });
      setResult(data.result);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      if (data.result.passed) toast(`മിഷൻ വിജയിച്ചു! +${data.result.xp} XP`, 'success');
      else toast('ഇപ്പോൾ പാസ് ആയില്ല — വിശദീകരണം നോക്കി വീണ്ടും ശ്രമിക്കുക.', 'error');
    } catch (err) {
      toast(errorMessage(err), 'error');
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <Spinner label="മിഷൻ ലോഡ് ചെയ്യുന്നു…" />;
  if (error) return <ErrorState message={error} onRetry={() => window.location.reload()} />;
  if (!mission) return null;

  const resultFor = (stepId: string) =>
    result?.results?.find((entry) => entry.stepId === stepId || entry.id === stepId) || null;

  return (
    <div className="mx-auto max-w-4xl">
      <Link to="/missions" className="mb-3 inline-flex items-center gap-1 text-xs text-slate-500 hover:text-gold-300">
        <ArrowLeft size={13} /> എല്ലാ മിഷനുകളും
      </Link>

      <PageHeader
        eyebrow={`മിഷൻ ${mission.order}`}
        title={mission.title}
        subtitle={mission.objective}
        actions={
          <Badge tone="gold">
            <Trophy size={11} className="mr-1 inline" /> {mission.xp} XP
          </Badge>
        }
      />

      <Card className="p-4">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-gold-400/80">സാഹചര്യം</p>
        <p className="mt-1 text-xs leading-relaxed text-slate-300">{mission.scenario}</p>
        {mission.background ? (
          <>
            <p className="mt-3 text-[11px] font-semibold uppercase tracking-wide text-gold-400/80">പശ്ചാത്തലം</p>
            <p className="mt-1 text-xs leading-relaxed text-slate-400">{mission.background}</p>
          </>
        ) : null}
        {mission.tools?.length ? (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {mission.tools.map((tool) => (
              <span key={tool} className="mj-chip font-mono">{tool}</span>
            ))}
          </div>
        ) : null}
      </Card>

      {result ? (
        <Card className={`mt-3 p-4 ${result.passed ? 'border-mint-400/40' : 'border-red-500/40'}`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className={`inline-flex items-center gap-1.5 text-sm font-semibold ${result.passed ? 'text-mint-400' : 'text-red-300'}`}>
              {result.passed ? <CheckCircle2 size={15} /> : <XCircle size={15} />}
              {result.passed ? 'മിഷൻ വിജയിച്ചു' : 'മിഷൻ പൂർത്തിയായില്ല'}
            </p>
            <div className="flex items-center gap-3 text-xs">
              <span className="text-slate-400">സ്കോർ: <strong className="text-slate-100">{result.score}%</strong></span>
              <span className="text-slate-400">ശരി: <strong className="text-slate-100">{result.correct}/{result.total}</strong></span>
              <span className="text-slate-400">XP: <strong className="text-gold-300">{result.xp}</strong></span>
            </div>
          </div>
          <div className="mt-2">
            <Progress value={result.score} tone={result.passed ? 'mint' : 'gold'} />
          </div>
          {result.solution?.length ? (
            <div className="mt-3">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-gold-400/80">ശരിയായ സമീപനം</p>
              <ol className="mt-1 space-y-1">
                {result.solution.map((line, index) => (
                  <li key={index} className="text-[11.5px] leading-relaxed text-slate-400">
                    {index + 1}. {line}
                  </li>
                ))}
              </ol>
            </div>
          ) : null}
          <button
            type="button"
            className="mj-btn-ghost mt-3"
            onClick={() => {
              setResult(null);
              setAnswers({});
              setHints([]);
            }}
          >
            വീണ്ടും ശ്രമിക്കുക
          </button>
        </Card>
      ) : null}

      <div className="mt-4 space-y-3">
        {mission.steps.map((step, index) => {
          const picked = answers[step.id];
          const graded = resultFor(step.id);
          const locked = Boolean(result);
          return (
            <Card key={step.id} className="p-4">
              <div className="flex items-start gap-2">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-ink-600 bg-ink-800 text-[11px] font-semibold text-gold-300">
                  {index + 1}
                </span>
                <p className="text-xs font-medium leading-relaxed text-slate-200">{step.prompt}</p>
              </div>
              <div className="mt-2 grid gap-1.5">
                {step.options.map((option, optionIndex) => {
                  const chosen = picked === optionIndex;
                  const isCorrectAnswer = graded ? graded.correct && chosen : false;
                  const isWrong = graded ? !graded.correct && chosen : false;
                  return (
                    <button
                      key={option}
                      type="button"
                      disabled={locked}
                      onClick={() => setAnswers((current) => ({ ...current, [step.id]: optionIndex }))}
                      className={`rounded-lg border px-2.5 py-2 text-left text-[11.5px] leading-relaxed transition ${
                        isCorrectAnswer
                          ? 'border-mint-400/60 bg-mint-400/10 text-mint-400'
                          : isWrong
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
              {!locked && step.hint ? (
                hints.includes(step.id) ? (
                  <p className="mt-2 rounded-lg border border-amber-400/25 bg-amber-400/5 px-2.5 py-1.5 text-[11px] text-amber-100/90">
                    💡 {step.hint}
                  </p>
                ) : (
                  <button
                    type="button"
                    onClick={() => setHints((current) => [...current, step.id])}
                    className="mt-2 inline-flex items-center gap-1 text-[11px] text-slate-500 hover:text-gold-300"
                  >
                    <Lightbulb size={11} /> ഹിന്റ് കാണിക്കുക
                  </button>
                )
              ) : null}
              {graded ? (
                <p className="mt-2 text-[11px] leading-relaxed text-slate-400">{graded.explain}</p>
              ) : null}
            </Card>
          );
        })}
      </div>

      {!result ? (
        <div className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-ink-700 bg-ink-900/60 px-4 py-3">
          <p className="text-[11px] text-slate-500">
            {answered}/{mission.steps.length} ഘട്ടങ്ങൾ ഉത്തരം നൽകി
          </p>
          <button type="button" className="mj-btn-gold" onClick={submit} disabled={busy}>
            {busy ? 'സമർപ്പിക്കുന്നു…' : 'മിഷൻ സമർപ്പിക്കുക'} <ArrowRight size={14} />
          </button>
        </div>
      ) : null}

      <Callout tone="info" title="ഓർക്കുക">
        ഈ മിഷൻ സ്കോർ നിങ്ങളുടെ പ്രൊഫൈലിൽ സേവ് ചെയ്യപ്പെടും. പാസ് ആയാൽ XP ലഭിക്കും; വീണ്ടും ശ്രമിച്ച് മികച്ച സ്കോർ നേടാം.
      </Callout>
    </div>
  );
}
