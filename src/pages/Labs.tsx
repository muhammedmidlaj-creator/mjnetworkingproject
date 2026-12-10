import { Link } from 'react-router-dom';
import { Activity, ArrowRight, Cable, CheckCircle2, FileTerminal, FlaskConical, MonitorSmartphone, Network, Radar, ShieldCheck, Target } from 'lucide-react';
import { Card, PageHeader } from '../components/ui';

const LABS = [
  {
    to: '/simulator',
    icon: Network,
    title: 'നെറ്റ്‌വർക്ക് സിമുലേറ്റർ',
    desc: 'PC, റൗട്ടർ, സ്വിച്ച്, ഫയർവാൾ എന്നിവ ചേർത്ത് ടോപ്പോളജി നിർമ്മിച്ച് IP കോൺഫിഗർ ചെയ്ത് സിമുലേറ്റഡ് ping പരീക്ഷിക്കുക.',
    points: ['ഡ്രാഗ് ആൻഡ് ഡ്രോപ്പ് ടോപ്പോളജി', 'ഡ്യൂപ്ലിക്കേറ്റ IP / സബ്നെറ്റ് പരിശോധന', 'ടോപ്പോളജി സേവ് ചെയ്യുകയും ലോഡ് ചെയ്യുകയും'],
  },
  {
    to: '/terminal',
    icon: FileTerminal,
    title: 'വിർച്വൽ ടെർമിനൽ',
    desc: 'ipconfig, ip addr, ping, traceroute, nslookup, ss, arp തുടങ്ങിയ കമാൻഡുകൾ സുരക്ഷിത സിമുലേഷനിൽ പരിശീലിക്കുക.',
    points: ['കമാൻഡ് ഹിസ്റ്ററി', 'ഓരോ ഫലത്തിനും മലയാളം വിശദീകരണം', 'പ്രാക്ടീസ് ചലഞ്ചുകൾ'],
  },
  {
    to: '/packet-lab',
    icon: Activity,
    title: 'പാക്കറ്റ് അനാലിസിസ്',
    desc: 'Ethernet, IP, TCP, UDP, DNS, TLS, HTTP ഹെഡറുകൾ സാമ്പിൾ ക്യാപ്ചറിൽ പരിശോധിച്ച് പ്രോട്ടോക്കോൾ വിശകലനം പഠിക്കുക.',
    points: ['ഹെഡർ ഫീൽഡ് വിശദീകരണം', 'ഫിൽട്രർ പരിശീലനം', 'പ്രോട്ടോക്കോൾ ക്വിസ്'],
  },
  {
    to: '/device-labs',
    icon: MonitorSmartphone,
    title: 'യഥാർത്ഥ ഉപകരണ പരിശീലനം',
    desc: 'Windows, Linux, Android, Termux, ഹോം റൗട്ടർ എന്നിവയിൽ ചെയ്യാവുന്ന ഘട്ടം ഘട്ടമായുള്ള പ്രായോഗിക ടാസ്ക്കുകൾ.',
    points: ['ഓരോ ടാസ്ക്കിനും കമാൻഡുകളും പ്രതീക്ഷിത ഫലവും', 'സുരക്ഷാ മുന്നറിയിപ്പുകൾ', 'പൂർത്തീകരണ ചെക്ക്ലിസ്റ്റ്'],
  },
  {
    to: '/missions',
    icon: Target,
    title: 'മിഷനുകൾ',
    desc: 'യഥാർത്ഥ IT സപ്പോർട്ട് സാഹചര്യങ്ങൾ പരിഹരിച്ച് XP നേടുക: തകർന്ന PC, DNS പ്രശ്നം, ഓഫീസ് ഡിസൈൻ തുടങ്ങിയവ.',
    points: ['ബിഗിനർ മുതൽ അഡ്വാൻസ്ഡ് വരെ', 'സ്കോർ, XP, വിശദീകരണം', 'ഹിന്റുകളും ഘട്ടങ്ങളും'],
  },
  {
    to: '/quizzes',
    icon: FlaskConical,
    title: 'ക്വിസുകളും പരീക്ഷയും',
    desc: 'ഓരോ ലെവലിനും ക്വിസ്, കൂടാതെ സമയപരിധിയുള്ള ഫൈനൽ പരീക്ഷ. ഉത്തരങ്ങൾക്ക് വിശദീകരണം ലഭിക്കും.',
    points: ['റാൻഡം ചോദ്യങ്ങൾ', 'സബ്നെറ്റിംഗ് കണക്കുകൂട്ടൽ', 'സ്കോർ ഹിസ്റ്ററി'],
  },
];

export default function Labs() {
  return (
    <div>
      <PageHeader
        eyebrow="പ്രായോഗിക പഠനം"
        title="ഇന്ററാക്ടീവ് ലാബുകൾ"
        subtitle="വായിച്ചു പഠിക്കുന്നത് മാത്രം പോരാ — ഓരോ ലാബിലും നിങ്ങൾ തന്നെ ഉപകരണങ്ങൾ കോൺഫിഗർ ചെയ്യുകയും പ്രശ്നങ്ങൾ പരിഹരിക്കുകയും ചെയ്യും. എല്ലാ സിമുലേഷനുകളും ബ്രൗസറിൽ മാത്രം പ്രവർത്തിക്കുന്നു."
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {LABS.map((lab) => {
          const Icon = lab.icon;
          return (
            <Card key={lab.to} className="flex flex-col p-5">
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl border border-gold-400/30 bg-gold-400/10 text-gold-300">
                <Icon size={18} />
              </div>
              <h2 className="text-[15px] font-semibold text-slate-100">{lab.title}</h2>
              <p className="mt-1.5 flex-1 text-xs leading-relaxed text-slate-400">{lab.desc}</p>
              <ul className="mt-3 space-y-1">
                {lab.points.map((point) => (
                  <li key={point} className="flex items-start gap-1.5 text-[11px] text-slate-500">
                    <CheckCircle2 size={11} className="mt-0.5 shrink-0 text-mint-400/80" />
                    {point}
                  </li>
                ))}
              </ul>
              <Link to={lab.to} className="mj-btn-gold mt-4 w-full justify-center">
                ലാബ് തുറക്കുക <ArrowRight size={14} />
              </Link>
            </Card>
          );
        })}
      </div>

      <Card className="mt-4 p-5">
        <p className="inline-flex items-center gap-2 text-sm font-semibold text-slate-200">
          <ShieldCheck size={15} className="text-mint-400" /> സുരക്ഷയും ധാർമ്മികതയും
        </p>
        <p className="mt-2 text-xs leading-relaxed text-slate-400">
          ഈ അക്കാദമിയിലെ എല്ലാ ലാബുകളും അനുകരണങ്ങളാണ്. യഥാർത്ഥ ഉപകരണ പരിശീലനം സ്വന്തം ഉപകരണങ്ങളിലും അനുമതിയുള്ള ലാബ്
          ഉപകരണങ്ങളിലും മാത്രം ചെയ്യുക. മറ്റുള്ളവരുടെ നെറ്റ്‌വർക്കുകളിൽ സ്കാൻ ചെയ്യുകയോ ആക്രമണം നടത്തുകയോ ചെയ്യുന്നത്
          നിയമവിരുദ്ധമാണ്. ഞങ്ങൾ ഒരിക്കലും അത് പഠിപ്പിക്കുന്നില്ല.
        </p>
        <div className="mt-3 flex flex-wrap gap-1.5 text-[11px] text-slate-500">
          <span className="inline-flex items-center gap-1 rounded-md border border-ink-700 px-2 py-1">
            <Cable size={11} /> കേബിൾ / കണക്ടർ
          </span>
          <span className="inline-flex items-center gap-1 rounded-md border border-ink-700 px-2 py-1">
            <Radar size={11} /> പാക്കറ്റ് ഫ്ലോ
          </span>
          <span className="inline-flex items-center gap-1 rounded-md border border-ink-700 px-2 py-1">
            <Network size={11} /> ടോപ്പോളജി
          </span>
        </div>
      </Card>
    </div>
  );
}
