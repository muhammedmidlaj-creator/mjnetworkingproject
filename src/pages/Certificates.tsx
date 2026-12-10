import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Award, BadgeCheck, CheckCircle2, Copy, ExternalLink, GraduationCap, Lock, Search, ShieldCheck, XCircle,
} from 'lucide-react';
import { api, errorMessage } from '../lib/api';
import { useAuth } from '../lib/auth';
import { Badge, Callout, Card, EmptyState, ErrorState, PageHeader, Spinner, useToast } from '../components/ui';

interface Certificate {
  id: string;
  code: string;
  course_title: string;
  course_level?: number;
  learner_name: string;
  quiz_score?: number | null;
  issued_at?: string;
}

interface CourseRow {
  slug: string;
  title: string;
  level: number;
  percent: number;
  lessons: number;
  completed: number;
}

export function Certificates() {
  const { user } = useAuth();
  const toast = useToast();
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [courses, setCourses] = useState<CourseRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const [certData, dash] = await Promise.all([
        api.get<{ certificates: Certificate[] }>('/certificates'),
        api.get<{ courses: CourseRow[] }>('/dashboard'),
      ]);
      setCertificates(certData.certificates || []);
      setCourses(dash.courses || []);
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

  const claim = async (slug: string) => {
    setBusy(slug);
    try {
      const data = await api.post<{ certificate: Certificate; alreadyIssued?: boolean }>('/certificates', { courseSlug: slug });
      toast(data.alreadyIssued ? 'ഈ കോഴ്‌സിന്റെ സർട്ടിഫിക്കറ്റ് ഇതിനകം ലഭിച്ചു.' : 'സർട്ടിഫിക്കറ്റ് ലഭിച്ചു!', 'success');
      await load();
    } catch (err) {
      toast(errorMessage(err), 'error');
    } finally {
      setBusy('');
    }
  };

  if (!user) {
    return (
      <div className="mx-auto max-w-lg">
        <PageHeader eyebrow="സർട്ടിഫിക്കറ്റുകൾ" title="നിങ്ങളുടെ നേട്ടങ്ങൾ" />
        <Callout tone="info" title="ലോഗിൻ ചെയ്യുക">
          സർട്ടിഫിക്കറ്റുകൾ കാണാനും ഡൗൺലോഡ് ചെയ്യാനും അക്കൗണ്ട് ആവശ്യമാണ്.
        </Callout>
        <Link to="/login?next=/certificates" className="mj-btn-gold mt-3">ലോഗിൻ ചെയ്യുക</Link>
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        eyebrow="സർട്ടിഫിക്കറ്റുകൾ"
        title="പൂർത്തിയായ കോഴ്‌സുകളുടെ സർട്ടിഫിക്കറ്റ്"
        subtitle="ഒരു കോഴ്‌സിലെ എല്ലാ പാഠങ്ങളും പൂർത്തിയാക്കി ക്വിസിൽ പാസ് മാർക്ക് നേടിയാൽ സർട്ടിഫിക്കറ്റ് ലഭിക്കും. ഓരോ സർട്ടിഫിക്കറ്റിനും ഒരു അദ്വിതീയ വെരിഫിക്കേഷൻ കോഡ് ഉണ്ട്."
        actions={
          <Link to="/verify" className="mj-btn-ghost">
            <ShieldCheck size={14} /> കോഡ് വെരിഫൈ ചെയ്യുക
          </Link>
        }
      />

      {loading ? <Spinner label="സർട്ടിഫിക്കറ്റുകൾ ലോഡ് ചെയ്യുന്നു…" /> : null}
      {error ? <ErrorState message={error} onRetry={load} /> : null}

      {certificates.length ? (
        <div className="mb-6 grid gap-3 md:grid-cols-2">
          {certificates.map((certificate) => (
            <Card key={certificate.id} className="relative overflow-hidden border-gold-400/30 p-4">
              <div className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full bg-gold-400/10 blur-xl" />
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-gold-400/40 bg-gold-400/10 text-gold-300">
                  <Award size={18} />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-[13px] font-semibold text-slate-100">{certificate.course_title}</p>
                  <p className="mt-0.5 text-[11px] text-slate-400">{certificate.learner_name}</p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                    <Badge tone="gold">ലെവൽ {certificate.course_level ?? '—'}</Badge>
                    {typeof certificate.quiz_score === 'number' ? <Badge tone="mint">ക്വിസ് {certificate.quiz_score}%</Badge> : null}
                  </div>
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between gap-2 rounded-lg border border-ink-700 bg-ink-800/60 px-2.5 py-1.5">
                <code className="font-mono text-[11px] tracking-wider text-gold-200">{certificate.code}</code>
                <button
                  type="button"
                  className="inline-flex items-center gap-1 text-[10.5px] text-slate-400 hover:text-gold-300"
                  onClick={() => {
                    void navigator.clipboard?.writeText(certificate.code);
                    toast('കോഡ് കോപ്പി ചെയ്തു.', 'success');
                  }}
                >
                  <Copy size={11} /> കോപ്പി
                </button>
              </div>
              <p className="mt-2 text-[10.5px] text-slate-500">
                നൽകിയ തീയതി: {certificate.issued_at ? new Date(certificate.issued_at).toLocaleDateString('ml-IN') : '—'}
              </p>
              <Link to={`/verify?code=${encodeURIComponent(certificate.code)}`} className="mj-btn-ghost mt-2 w-full justify-center">
                <ExternalLink size={12} /> പൊതു വെരിഫിക്കേഷൻ പേജ്
              </Link>
            </Card>
          ))}
        </div>
      ) : loading ? null : (
        <EmptyState
          title="ഇനിയും സർട്ടിഫിക്കറ്റ് ഇല്ല"
          description="ഒരു കോഴ്‌സ് പൂർത്തിയാക്കി ക്വിസിൽ പാസ് ആയാൽ ഇവിടെ സർട്ടിഫിക്കറ്റ് ലഭിക്കും."
          icon={<GraduationCap size={20} />}
          action={<Link to="/courses" className="mj-btn-gold">കോഴ്‌സുകൾ കാണുക</Link>}
        />
      )}

      <h2 className="mb-2 mt-6 text-[13px] font-semibold text-slate-200">കോഴ്‌സ് പൂർത്തീകരണം</h2>
      <div className="space-y-2">
        {courses.map((course) => {
          const ready = course.percent >= 100;
          const earned = certificates.some((certificate) => certificate.course_title === course.title);
          return (
            <Card key={course.slug} className="flex flex-wrap items-center justify-between gap-3 p-3">
              <div className="min-w-0">
                <p className="truncate text-[12.5px] font-medium text-slate-100">
                  ലെവൽ {course.level} · {course.title}
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500">
                  {course.completed}/{course.lessons} പാഠം പൂർത്തിയായി · {course.percent}%
                </p>
              </div>
              {earned ? (
                <Badge tone="mint">
                  <BadgeCheck size={11} className="mr-1 inline" /> ലഭിച്ചു
                </Badge>
              ) : (
                <button
                  type="button"
                  className={ready ? 'mj-btn-gold' : 'mj-btn-ghost'}
                  onClick={() => claim(course.slug)}
                  disabled={busy === course.slug}
                >
                  {busy === course.slug ? 'പരിശോധിക്കുന്നു…' : ready ? 'സർട്ടിഫിക്കറ്റ് നേടുക' : <><Lock size={12} /> പൂർത്തിയാക്കുക</>}
                </button>
              )}
            </Card>
          );
        })}
      </div>

      <Callout tone="warn" title="പ്രധാനം">
        ഇത് MJ Tech Academy നൽകുന്ന പഠന പൂർത്തീകരണ സർട്ടിഫിക്കറ്റ് ആണ്. ഇത് ഒരു സർക്കാർ അല്ലെങ്കിൽ മൂന്നാം കക്ഷി അംഗീകൃത സർട്ടിഫിക്കറ്റ് അല്ല.
      </Callout>
    </div>
  );
}

interface VerifyPayload {
  valid: boolean;
  certificate?: {
    code: string;
    learnerName: string;
    courseTitle: string;
    courseLevel?: number;
    quizScore?: number | null;
    issuedAt?: string;
  };
}

export function VerifyCertificate() {
  const params = new URLSearchParams(window.location.search);
  const [code, setCode] = useState(params.get('code') || '');
  const [result, setResult] = useState<VerifyPayload | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const verify = async (value: string) => {
    const trimmed = value.trim().toUpperCase();
    if (!trimmed) return;
    setBusy(true);
    setError('');
    try {
      const data = await api.get<VerifyPayload>(`/certificates/verify/${encodeURIComponent(trimmed)}`);
      setResult(data);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    const initial = params.get('code');
    if (initial) void verify(initial);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="mx-auto max-w-xl">
      <PageHeader
        eyebrow="പൊതു വെരിഫിക്കേഷൻ"
        title="സർട്ടിഫിക്കറ്റ് കോഡ് പരിശോധിക്കുക"
        subtitle="സർട്ടിഫിക്കറ്റിലുള്ള MJTA- കോഡ് നൽകി അത് യഥാർത്ഥമാണോ എന്ന് പരിശോധിക്കാം."
      />
      <Card className="p-4">
        <label className="text-[11px] font-medium text-slate-400" htmlFor="code">
          സർട്ടിഫിക്കറ്റ് കോഡ്
        </label>
        <div className="mt-1 flex gap-2">
          <input
            id="code"
            className="mj-input font-mono uppercase"
            placeholder="MJTA-XXXXXXXX"
            value={code}
            onChange={(event) => setCode(event.target.value)}
            onKeyDown={(event) => event.key === 'Enter' && verify(code)}
          />
          <button type="button" className="mj-btn-gold" onClick={() => verify(code)} disabled={busy}>
            <Search size={14} /> {busy ? '…' : 'പരിശോധിക്കുക'}
          </button>
        </div>
      </Card>

      {error ? <ErrorState message={error} /> : null}

      {result ? (
        result.valid && result.certificate ? (
          <Card className="mt-3 border-mint-400/40 p-4">
            <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-mint-400">
              <CheckCircle2 size={15} /> യഥാർത്ഥ സർട്ടിഫിക്കറ്റ്
            </p>
            <dl className="mt-3 grid gap-2 text-[11.5px]">
              <div className="flex justify-between gap-3">
                <dt className="text-slate-500">പഠിതാവ്</dt>
                <dd className="text-slate-100">{result.certificate.learnerName}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-slate-500">കോഴ്‌സ്</dt>
                <dd className="text-right text-slate-100">{result.certificate.courseTitle}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-slate-500">ലെവൽ</dt>
                <dd className="text-slate-100">{result.certificate.courseLevel ?? '—'}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-slate-500">ക്വിസ് സ്കോർ</dt>
                <dd className="text-slate-100">{result.certificate.quizScore ?? '—'}%</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-slate-500">നൽകിയ തീയതി</dt>
                <dd className="text-slate-100">
                  {result.certificate.issuedAt ? new Date(result.certificate.issuedAt).toLocaleDateString('ml-IN') : '—'}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-slate-500">കോഡ്</dt>
                <dd className="font-mono text-gold-200">{result.certificate.code}</dd>
              </div>
            </dl>
          </Card>
        ) : (
          <Card className="mt-3 border-red-500/40 p-4">
            <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-red-300">
              <XCircle size={15} /> ഈ കോഡ് കണ്ടെത്തിയില്ല
            </p>
            <p className="mt-1 text-[11.5px] text-slate-400">
              കോഡ് കൃത്യമാണോ എന്ന് പരിശോധിക്കുക. സഹായം വേണ്ടെങ്കിൽ <Link to="/help" className="text-gold-300 underline">സപ്പോർട്ട്</Link> പേജ് കാണുക.
            </p>
          </Card>
        )
      ) : null}
    </div>
  );
}
