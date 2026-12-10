import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Binary, BookOpen, Bot, Compass, Download, FlaskConical, GraduationCap, HelpCircle, Home, LayoutDashboard,
  LogIn, LogOut, Menu, Network, Radar, Search, Server, Settings, ShieldCheck, Signal, Sparkles, Target, Trophy,
  User, Wifi, WifiOff, X, Activity, FileTerminal, Award, Library,
} from 'lucide-react';
import { useAuth } from '../lib/auth';
import { usePwa } from '../lib/pwa';
import { queueLength } from '../lib/offline';

const NAV_GROUPS = [
  {
    label: 'പഠനം',
    items: [
      { to: '/dashboard', label: 'ഡാഷ്ബോർഡ്', icon: LayoutDashboard },
      { to: '/courses', label: 'കോഴ്സ് ലൈബ്രറി', icon: BookOpen },
      { to: '/progress', label: 'പഠന പുരോഗതി', icon: Activity },
      { to: '/certificates', label: 'സർട്ടിഫിക്കറ്റുകൾ', icon: Award },
    ],
  },
  {
    label: 'പ്രായോഗിക ലാബുകൾ',
    items: [
      { to: '/labs', label: 'ലാബുകൾ', icon: FlaskConical },
      { to: '/simulator', label: 'നെറ്റ്‌വർക്ക് സിമുലേറ്റർ', icon: Network },
      { to: '/terminal', label: 'വിർച്വൽ ടെർമിനൽ', icon: FileTerminal },
      { to: '/packet-lab', label: 'പാക്കറ്റ് വിശകലനം', icon: Radar },
      { to: '/device-labs', label: 'ഉപകരണ പരിശീലനം', icon: Server },
    ],
  },
  {
    label: 'പരിശീലനം',
    items: [
      { to: '/missions', label: 'ദൈനംദിന മിഷനുകൾ', icon: Target },
      { to: '/quizzes', label: 'ക്വിസുകൾ', icon: Sparkles },
      { to: '/exam', label: 'പരീക്ഷാ കേന്ദ്രം', icon: GraduationCap },
    ],
  },
  {
    label: 'കൂടുതൽ',
    items: [
      { to: '/resources', label: 'പഠന വിഭവങ്ങൾ', icon: Library },
      { to: '/profile', label: 'പ്രൊഫൈൽ', icon: User },
      { to: '/settings', label: 'സജ്ജീകരണങ്ങൾ', icon: Settings },
      { to: '/help', label: 'സഹായം', icon: HelpCircle },
    ],
  },
];

const MOBILE_NAV = [
  { to: '/dashboard', label: 'ഡാഷ്ബോർഡ്', icon: LayoutDashboard },
  { to: '/courses', label: 'കോഴ്സുകൾ', icon: BookOpen },
  { to: '/labs', label: 'ലാബ്', icon: FlaskConical },
  { to: '/missions', label: 'മിഷൻ', icon: Target },
  { to: '/profile', label: 'പ്രൊഫൈൽ', icon: User },
];

export default function Shell() {
  const { user, logout } = useAuth();
  const { canInstall, promptInstall, updateReady, applyUpdate, online } = usePwa();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [pendingSync, setPendingSync] = useState(0);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    setSidebarOpen(false);
    setPendingSync(queueLength());
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [location.pathname]);

  const submitSearch = (event: React.FormEvent) => {
    event.preventDefault();
    const term = query.trim();
    navigate(term ? `/courses?q=${encodeURIComponent(term)}` : '/courses');
  };

  return (
    <div className="min-h-screen">
      {!online ? (
        <div className="flex items-center justify-center gap-2 bg-amber-500/15 px-4 py-1.5 text-[11px] font-medium text-amber-300">
          <WifiOff size={13} /> ഓഫ്‌ലൈൻ മോഡ് — ഡൗൺലോഡ് ചെയ്ത പാഠങ്ങൾ മാത്രം ലഭ്യമാണ്.
          {pendingSync > 0 ? ` ${pendingSync} പുരോഗതി സിങ്ക് ചെയ്യാൻ ബാക്കി.` : ''}
        </div>
      ) : null}
      {updateReady ? (
        <div className="flex items-center justify-center gap-2 bg-gold-400/15 px-4 py-1.5 text-[11px] font-medium text-gold-300">
          പുതിയ പതിപ്പ് ലഭ്യമാണ്.
          <button type="button" onClick={() => void applyUpdate()} className="underline underline-offset-2">
            ഇപ്പോൾ അപ്‌ഡേറ്റ് ചെയ്യുക
          </button>
        </div>
      ) : null}

      <div className="mx-auto flex w-full max-w-[1500px]">
        {/* Sidebar */}
        <aside
          className={`fixed inset-y-0 left-0 z-40 w-[268px] transform border-r border-ink-700/70 bg-ink-900/95 backdrop-blur-xl transition-transform duration-200 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div className="flex h-full flex-col">
            <div className="flex items-center justify-between gap-2 px-4 py-4">
              <Link to="/" className="flex items-center gap-2.5">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-gold-400 text-ink-950">
                  <Binary size={20} strokeWidth={2.4} />
                </span>
                <span>
                  <span className="block text-sm font-bold tracking-wide text-slate-100">MJ TECH ACADEMY</span>
                  <span className="block text-[10px] text-gold-400/90">നെറ്റ്‌വർക്കിംഗ് പഠന വേദി</span>
                </span>
              </Link>
              <button
                type="button"
                className="text-slate-500 hover:text-slate-200 lg:hidden"
                onClick={() => setSidebarOpen(false)}
                aria-label="മെനു അടയ്ക്കുക"
              >
                <X size={18} />
              </button>
            </div>

            <nav className="mj-scroll-x flex-1 overflow-y-auto px-3 pb-4">
              {NAV_GROUPS.map((group) => (
                <div key={group.label} className="mb-4">
                  <p className="mb-1.5 px-2.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">
                    {group.label}
                  </p>
                  <ul className="space-y-0.5">
                    {group.items.map((item) => (
                      <li key={item.to}>
                        <NavLink
                          to={item.to}
                          className={({ isActive }) =>
                            `flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] transition ${
                              isActive
                                ? 'bg-gold-400/12 font-semibold text-gold-300'
                                : 'text-slate-400 hover:bg-ink-800/80 hover:text-slate-100'
                            }`
                          }
                        >
                          <item.icon size={16} />
                          {item.label}
                        </NavLink>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}

              {user?.role === 'admin' ? (
                <div className="mb-3">
                  <p className="mb-1.5 px-2.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">
                    അഡ്മിൻ
                  </p>
                  <NavLink
                    to="/admin"
                    className={({ isActive }) =>
                      `flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] transition ${
                        isActive ? 'bg-mint-400/12 font-semibold text-mint-400' : 'text-slate-400 hover:bg-ink-800/80 hover:text-slate-100'
                      }`
                    }
                  >
                    <ShieldCheck size={16} /> അഡ്മിൻ ഡാഷ്ബോർഡ്
                  </NavLink>
                </div>
              ) : null}
            </nav>

            <div className="border-t border-ink-700/70 p-3">
              {canInstall ? (
                <button type="button" onClick={() => void promptInstall()} className="mj-btn-ghost mb-2 w-full text-xs">
                  <Download size={14} /> ആപ്പ് ഇൻസ്റ്റാൾ ചെയ്യുക
                </button>
              ) : null}
              {user ? (
                <div className="flex items-center gap-2 rounded-lg border border-ink-700 bg-ink-850/80 p-2">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-gold-400/15 text-xs font-bold text-gold-300">
                    {(user.full_name || user.email).slice(0, 2).toUpperCase()}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-semibold text-slate-200">{user.full_name || 'വിദ്യാർത്ഥി'}</p>
                    <p className="flex items-center gap-1 text-[10px] text-slate-500">
                      <Trophy size={10} className="text-gold-400" /> {user.xp || 0} XP
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void logout()}
                    className="text-slate-500 transition hover:text-red-300"
                    aria-label="ലോഗ് ഔട്ട്"
                    title="ലോഗ് ഔട്ട്"
                  >
                    <LogOut size={15} />
                  </button>
                </div>
              ) : (
                <Link to="/login" className="mj-btn-gold w-full text-xs">
                  <LogIn size={14} /> ലോഗിൻ / സൈൻ അപ്പ്
                </Link>
              )}
            </div>
          </div>
        </aside>

        {sidebarOpen ? (
          <button
            type="button"
            aria-label="മെനു അടയ്ക്കുക"
            className="fixed inset-0 z-30 bg-black/60 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        ) : null}

        {/* Main column */}
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-20 border-b border-ink-700/60 bg-ink-950/85 backdrop-blur-xl">
            <div className="flex items-center gap-2 px-3 py-2.5 sm:px-5">
              <button
                type="button"
                className="grid h-9 w-9 place-items-center rounded-lg border border-ink-700 text-slate-300 lg:hidden"
                onClick={() => setSidebarOpen(true)}
                aria-label="മെനു തുറക്കുക"
              >
                <Menu size={17} />
              </button>

              <form onSubmit={submitSearch} className="relative flex-1 max-w-md">
                <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="പാഠങ്ങൾ തിരയുക…"
                  aria-label="പാഠങ്ങൾ തിരയുക"
                  className="mj-input pl-9 text-[13px]"
                />
              </form>

              <div className="ml-auto flex items-center gap-1.5">
                <span
                  className={`hidden items-center gap-1 rounded-full border px-2 py-1 text-[10px] font-medium sm:inline-flex ${
                    online ? 'border-mint-400/30 bg-mint-400/10 text-mint-400' : 'border-amber-400/30 bg-amber-400/10 text-amber-300'
                  }`}
                  title={online ? 'ഓൺലൈൻ' : 'ഓഫ്‌ലൈൻ'}
                >
                  {online ? <Wifi size={11} /> : <WifiOff size={11} />}
                  {online ? 'ഓൺലൈൻ' : 'ഓഫ്‌ലൈൻ'}
                </span>
                {user ? (
                  <span className="mj-chip hidden sm:inline-flex">
                    <Signal size={11} className="text-mint-400" /> {user.streak || 0} ദിവസം
                  </span>
                ) : null}
                {user ? (
                  <Link to="/profile" className="grid h-9 w-9 place-items-center rounded-full bg-gold-400/15 text-xs font-bold text-gold-300">
                    {(user.full_name || user.email).slice(0, 2).toUpperCase()}
                  </Link>
                ) : (
                  <Link to="/login" className="mj-btn-ghost px-3 py-1.5 text-xs">
                    <LogIn size={13} /> ലോഗിൻ
                  </Link>
                )}
              </div>
            </div>
          </header>

          <main className="min-w-0 flex-1 px-3 pb-24 pt-4 sm:px-5 sm:pb-10 sm:pt-6">
            <Outlet />
          </main>

          <footer className="hidden border-t border-ink-800/80 px-5 py-5 text-[11px] text-slate-600 sm:block">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p>MJ Tech Academy — സൗജന്യം, എല്ലാവർക്കും. സർട്ടിഫിക്കറ്റുകൾ ഈ പ്ലാറ്റ്ഫോമിന്റേത് മാത്രമാണ്.</p>
              <div className="flex items-center gap-3">
                <Link to="/help" className="hover:text-slate-300">സഹായം</Link>
                <Link to="/settings" className="hover:text-slate-300">സജ്ജീകരണങ്ങൾ</Link>
                <Link to="/verify" className="hover:text-slate-300">സർട്ടിഫിക്കറ്റ് പരിശോധന</Link>
              </div>
            </div>
          </footer>
        </div>
      </div>

      {/* Mobile bottom navigation */}
      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-ink-700/70 bg-ink-900/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl sm:hidden">
        <ul className="flex items-stretch">
          {MOBILE_NAV.map((item) => (
            <li key={item.to} className="flex-1">
              <NavLink
                to={item.to}
                className={({ isActive }) =>
                  `flex flex-col items-center gap-1 py-2.5 text-[10px] font-medium transition ${
                    isActive ? 'text-gold-400' : 'text-slate-500'
                  }`
                }
              >
                <item.icon size={19} />
                {item.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      {/* Floating simulator shortcut */}
      <Link
        to="/simulator"
        className="fixed bottom-20 right-3 z-20 grid h-11 w-11 place-items-center rounded-full border border-gold-400/40 bg-ink-850/95 text-gold-300 shadow-xl backdrop-blur transition hover:bg-ink-800 sm:bottom-6"
        title="നെറ്റ്‌വർക്ക് സിമുലേറ്റർ"
        aria-label="നെറ്റ്‌വർക്ക് സിമുലേറ്റർ"
      >
        <Network size={18} />
      </Link>
    </div>
  );
}

export { Compass, Bot, Home, LayoutDashboard };
