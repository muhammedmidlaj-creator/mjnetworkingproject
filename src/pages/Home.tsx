import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight, Award, Binary, BookOpen, CheckCircle2, Download, FileTerminal, FlaskConical, GraduationCap,
  Layers, Network, Radar, ShieldCheck, Signal, Sparkles, Target, Users, Wifi,
} from 'lucide-react';
import { api } from '../lib/api';
import type { CourseSummary } from '../lib/types';
import { useAuth } from '../lib/auth';
import { usePwa } from '../lib/pwa';

interface Stats {
  courses: number;
  lessons: number;
  minutes: number;
  missions: number;
  quizzes: number;
  deviceLabs: number;
}

const FEATURES = [
  { icon: BookOpen, title: '12 തലങ്ങളിലായി ഘടനാപരമായ പാഠ്യപദ്ധതി', text: 'തുടക്കക്കാരിൽ നിന്ന് പ്രൊഫഷണൽ നിലവരെ വിശദമായ മലയാളം പാഠങ്ങൾ.' },
  { icon: Network, title: 'നെറ്റ്‌വർക്ക് സിമുലേറ്റർ', text: 'റൂട്ടർ, സ്വിച്ച്, പിസി ഉപകരണങ്ങൾ ചേർത്ത് ടോപ്പോളജി നിർമ്മിച്ച് പിംഗ് പരിശോധിക്കുക.' },
  { icon: FileTerminal, title: 'വിർച്വൽ ടെർമിനൽ', text: 'ipconfig, ping, traceroute തുടങ്ങിയ കമാൻഡുകൾ സുരക്ഷിതമായി പരിശീലിക്കുക.' },
  { icon: Radar, title: 'പാക്കറ്റ് വിശകലന ലാബ്', text: 'Ethernet, IP, TCP, DNS, HTTP ഹെഡറുകൾ വരി വരിയായി പഠിക്കുക.' },
  { icon: Target, title: 'മിഷൻ അടിസ്ഥാന പഠനം', text: 'യഥാർത്ഥ IT സപ്പോർട്ട് സാഹചര്യങ്ങൾ പരിഹരിച്ച് XP നേടുക.' },
  { icon: Award, title: 'സർട്ടിഫിക്കറ്റ് + പരിശോധന', text: 'ഓരോ സർട്ടിഫിക്കറ്റിനും അനന്യ കോഡ്; ആർക്കും പരിശോധിക്കാം.' },
];

export default function Home() {
  const [courses, setCourses] = useState<CourseSummary[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const { user } = useAuth();
  const { canInstall, promptInstall, installed } = usePwa();

  useEffect(() => {
    void api.get<{ courses: CourseSummary[] }>('/courses').then((data) => setCourses(data.courses.slice(0, 6))).catch(() => undefined);
    void api.get<Stats>('/curriculum/stats').then(setStats).catch(() => undefined);
  }, []);

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-30 border-b border-ink-700/60 bg-ink-950/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-gold-400 text-ink-950">
              <Binary size={18} strokeWidth={2.4} />
            </span>
            <span>
              <span className="block text-[13px] font-bold tracking-wide text-slate-100">MJ TECH ACADEMY</span>
              <span className="block text-[10px] text-gold-400/90">നെറ്റ്‌വർക്കിംഗ് പഠന വേദി</span>
            </span>
          </Link>
          <nav className="ml-auto flex items-center gap-1.5">
            <Link to="/courses" className="hidden rounded-lg px-3 py-2 text-xs text-slate-300 hover:text-white sm:block">
              കോഴ്സുകൾ
            </Link>
            <Link to="/labs" className="hidden rounded-lg px-3 py-2 text-xs text-slate-300 hover:text-white sm:block">
              ലാബുകൾ
            </Link>
            <Link to="/help" className="hidden rounded-lg px-3 py-2 text-xs text-slate-300 hover:text-white sm:block">
              സഹായം
            </Link>
            {user ? (
              <Link to="/dashboard" className="mj-btn-gold px-3.5 py-2 text-xs">
                ഡാഷ്ബോർഡ് <ArrowRight size={13} />
              </Link>
            ) : (
              <>
                <Link to="/login" className="mj-btn-ghost px-3 py-2 text-xs">ലോഗിൻ</Link>
                <Link to="/signup" className="mj-btn-gold px-3.5 py-2 text-xs">സൗജന്യമായി തുടങ്ങുക</Link>
              </>
            )}
          </nav>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-4 pb-10 pt-12 sm:pt-16">
        <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
          <div className="animate-fade-up">
            <span className="mj-chip mb-4 border-gold-400/40 bg-gold-400/10 text-gold-300">
              <Sparkles size={12} /> എല്ലാവർക്കും സൗജന്യം
            </span>
            <h1 className="text-[32px] font-bold leading-[1.25] sm:text-[44px]">
              പഠിക്കുക. പരിശീലിക്കുക.
              <span className="mt-1 block bg-gradient-to-r from-gold-300 via-gold-400 to-mint-400 bg-clip-text text-transparent">
                നെറ്റ്‌വർക്കിംഗ് വിദഗ്ധനാകുക.
              </span>
            </h1>
            <p className="mt-4 max-w-xl text-[15px] leading-[1.85] text-slate-400">
              കമ്പ്യൂട്ടർ നെറ്റ്‌വർക്കിംഗ് പൂർണ്ണമായും മലയാളത്തിൽ പഠിക്കാം — തുടക്കക്കാരിൽ നിന്ന്
              പ്രൊഫഷണൽ നിലവരെ. വിശദമായ പാഠങ്ങൾ, ഇന്ററാക്ടീവ് ലാബുകൾ, യഥാർത്ഥ ഉപകരണ പരിശീലനം,
              മിഷനുകൾ, ക്വിസുകൾ, സർട്ടിഫിക്കറ്റുകൾ — എല്ലാം ഒരിടത്ത്.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              <Link to={user ? '/dashboard' : '/signup'} className="mj-btn-gold">
                {user ? 'പഠനം തുടരുക' : 'സൗജന്യ അക്കൗണ്ട് തുടങ്ങുക'} <ArrowRight size={15} />
              </Link>
              <Link to="/courses" className="mj-btn-ghost">പാഠ്യപദ്ധതി കാണുക</Link>
              {canInstall ? (
                <button type="button" onClick={() => void promptInstall()} className="mj-btn-soft">
                  <Download size={15} /> ആപ്പ് ഇൻസ്റ്റാൾ
                </button>
              ) : installed ? (
                <span className="mj-chip"><CheckCircle2 size={12} className="text-mint-400" /> ഇൻസ്റ്റാൾ ചെയ്തു</span>
              ) : null}
            </div>
            <dl className="mt-8 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {[
                { label: 'ലെവലുകൾ', value: stats?.courses ?? 12 },
                { label: 'പാഠങ്ങൾ', value: stats?.lessons ?? '—' },
                { label: 'മിഷനുകൾ', value: stats?.missions ?? '—' },
                { label: 'പഠന മിനിറ്റുകൾ', value: stats?.minutes ?? '—' },
              ].map((item) => (
                <div key={item.label} className="mj-card px-3 py-2.5">
                  <dd className="mj-num text-lg font-bold text-gold-300">{item.value}</dd>
                  <dt className="text-[10px] uppercase tracking-wide text-slate-500">{item.label}</dt>
                </div>
              ))}
            </dl>
          </div>

          <div className="mj-card animate-fade-up p-5">
            <p className="mb-3 flex items-center gap-2 text-xs font-semibold text-slate-300">
              <Layers size={14} className="text-gold-400" /> OSI മാതൃക — ദൃശ്യ വിശദീകരണം
            </p>
            <div className="space-y-1.5">
              {[
                ['7', 'Application', 'ഉപയോക്തൃ ആപ്പുകൾ — HTTP, DNS'],
                ['6', 'Presentation', 'എൻക്രിപ്ഷൻ, എൻകോഡിംഗ്'],
                ['5', 'Session', 'സെഷൻ നിയന്ത്രണം'],
                ['4', 'Transport', 'TCP / UDP — പോർട്ടുകൾ'],
                ['3', 'Network', 'IP വിലാസം, റൂട്ടിംഗ്'],
                ['2', 'Data Link', 'MAC വിലാസം, Ethernet'],
                ['1', 'Physical', 'കേബിൾ, സിഗ്നൽ'],
              ].map(([num, name, desc]) => (
                <div key={num} className="flex items-center gap-3 rounded-lg border border-ink-700 bg-ink-900/60 px-3 py-1.5">
                  <span className="grid h-6 w-6 place-items-center rounded-md bg-gold-400/15 text-[11px] font-bold text-gold-300">
                    {num}
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11.5px] font-semibold text-slate-200">{name}</p>
                    <p className="truncate text-[10px] text-slate-500">{desc}</p>
                  </div>
                </div>
              ))}
            </div>
            <p className="mt-3 text-[11px] leading-relaxed text-slate-500">
              ഓരോ ലെവലിലും ഇത്തരം ദൃശ്യ വിശദീകരണങ്ങൾ, യഥാർത്ഥ ഉദാഹരണങ്ങൾ, പൊതുവായ തെറ്റുകൾ,
              പ്രായോഗിക വ്യായാമങ്ങൾ എന്നിവ ഉൾപ്പെടുന്നു.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-8">
        <div className="mb-5 flex items-end justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-gold-400">പാഠ്യപദ്ധതി</p>
            <h2 className="mt-1 text-xl font-bold sm:text-2xl">12 ലെവലുകൾ — തുടക്കം മുതൽ പ്രൊഫഷണൽ വരെ</h2>
          </div>
          <Link to="/courses" className="mj-btn-ghost shrink-0 px-3 py-2 text-xs">
            എല്ലാം കാണുക <ArrowRight size={13} />
          </Link>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {courses.map((course) => (
            <Link
              key={course.id}
              to={`/courses/${course.slug}`}
              className="mj-card mj-card-hover group flex flex-col p-4"
            >
              <div className="mb-2 flex items-center justify-between">
                <span className="grid h-8 w-8 place-items-center rounded-lg bg-gold-400/12 text-[11px] font-bold text-gold-300">
                  {course.level}
                </span>
                <span className="text-[10px] text-slate-500">{course.lessonCount} പാഠങ്ങൾ</span>
              </div>
              <p className="text-[13.5px] font-semibold leading-snug text-slate-100 group-hover:text-gold-300">
                {course.title}
              </p>
              <p className="mt-1 line-clamp-2 text-[11.5px] leading-relaxed text-slate-500">{course.tagline}</p>
            </Link>
          ))}
          {!courses.length ? (
            <div className="mj-card col-span-full px-4 py-8 text-center text-sm text-slate-400">
              പാഠ്യപദ്ധതി ലോഡ് ചെയ്യുന്നു…
            </div>
          ) : null}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-10">
        <h2 className="mb-5 text-xl font-bold sm:text-2xl">എന്തെല്ലാം ലഭിക്കും?</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feature) => (
            <div key={feature.title} className="mj-card mj-card-hover p-4">
              <feature.icon size={18} className="mb-2.5 text-gold-400" />
              <p className="text-[13px] font-semibold text-slate-100">{feature.title}</p>
              <p className="mt-1 text-[11.5px] leading-relaxed text-slate-500">{feature.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-12">
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="mj-card flex items-start gap-2.5 p-4">
            <ShieldCheck size={17} className="mt-0.5 shrink-0 text-mint-400" />
            <div>
              <p className="text-xs font-semibold text-slate-100">ധാർമ്മിക അതിർവരന്തങ്ങൾ</p>
              <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
                അനുമതിയില്ലാത്ത നെറ്റ്‌വർക്കുകളിൽ സ്കാനിംഗോ ആക്രമണങ്ങളോ ഉണ്ടാകരുത്. ലാബുകൾ പഠനാവശ്യത്തിന് മാത്രം.
              </p>
            </div>
          </div>
          <div className="mj-card flex items-start gap-2.5 p-4">
            <Wifi size={17} className="mt-0.5 shrink-0 text-gold-400" />
            <div>
              <p className="text-xs font-semibold text-slate-100">ഓഫ്‌ലൈൻ പഠനം</p>
              <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
                ഡൗൺലോഡ് ചെയ്ത പാഠങ്ങൾ ഇന്റർനെറ്റ് ഇല്ലാതെയും വായിക്കാം; പുരോഗതി തിരികെ ഓൺലൈനിൽ സിങ്ക് ചെയ്യും.
              </p>
            </div>
          </div>
          <div className="mj-card flex items-start gap-2.5 p-4">
            <Users size={17} className="mt-0.5 shrink-0 text-gold-400" />
            <div>
              <p className="text-xs font-semibold text-slate-100">സൗജന്യം, എപ്പോഴും</p>
              <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
                പണമടയ്ക്കൽ ആവശ്യമില്ല, കോഴ്‌സ് ലോക്കുകളില്ല. പ്ലാറ്റ്ഫോം സർട്ടിഫിക്കറ്റുകൾ അക്കാദമിയുടേതാണ്.
              </p>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-ink-800 px-4 py-6">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-2 text-center text-[11px] text-slate-600 sm:flex-row sm:justify-between sm:text-left">
          <p>© {new Date().getFullYear()} MJ Tech Academy — മലയാളം നെറ്റ്‌വർക്കിംഗ് പഠന വേദി.</p>
          <div className="flex items-center gap-3">
            <Link to="/verify" className="hover:text-slate-300">സർട്ടിഫിക്കറ്റ് പരിശോധന</Link>
            <Link to="/help" className="hover:text-slate-300">സഹായം</Link>
            <span className="flex items-center gap-1"><Signal size={10} className="text-mint-400" /> സൗജന്യം</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
