import { Link } from 'react-router-dom';
import { AlertTriangle, BookOpen, ChevronRight, HelpCircle, Mail, MessageCircle, ShieldCheck, Smartphone, Terminal } from 'lucide-react';
import { Card, Callout, PageHeader } from '../components/ui';

const FAQ: { q: string; a: string }[] = [
  {
    q: 'ഈ പ്ലാറ്റ്ഫോം പൂർണ്ണമായും സൗജന്യമാണോ?',
    a: 'അതെ. എല്ലാ പാഠങ്ങളും ലാബുകളും മിഷനുകളും സർട്ടിഫിക്കറ്റുകളും സൗജന്യമാണ്. പേയ്‌മെന്റോ സബ്‌സ്ക്രിപ്ഷനോ ഇല്ല, പാഠങ്ങൾക്ക് ലോക്ക് ഇല്ല.',
  },
  {
    q: 'പഠനം തുടരാൻ അക്കൗണ്ട് വേണമോ?',
    a: 'കോഴ്‌സ് ലൈബ്രറിയും ലാബുകളും അതിഥിയായി ഉപയോഗിക്കാം. പുരോഗതി സേവ് ചെയ്യാനും സർട്ടിഫിക്കറ്റ് നേടാനും ലോഗിൻ ചെയ്യണം.',
  },
  {
    q: 'ഓഫ്‌ലൈനിൽ പാഠങ്ങൾ വായിക്കാമോ?',
    a: 'അതെ. പാഠ പേജിലെ “ഓഫ്‌ലൈനിനായി സേവ്” ഉപയോഗിച്ച് ഡൗൺലോഡ് ചെയ്ത പാഠങ്ങൾ ഇന്റർനെറ്റ് ഇല്ലാതെ വായിക്കാം. പുരോഗതി ഊരിൽ സൂക്ഷിച്ച് ഓൺലൈൻ ആകുമ്പോൾ സിങ്ക് ചെയ്യുന്നു.',
  },
  {
    q: 'സർട്ടിഫിക്കറ്റ് ഔദ്യോഗിക അംഗീകാരമാണോ?',
    a: 'ഇത് MJ Tech Academy-യുടെ പഠന പൂർത്തീകരണ സർട്ടിഫിക്കറ്റാണ്, സ്വതന്ത്ര അക്രഡിറ്റേഷൻ അല്ല. ഓരോ സർട്ടിഫിക്കറ്റിനും വെരിഫിക്കേഷൻ ഐഡി ഉണ്ട്.',
  },
  {
    q: 'പാസ്‌വേഡ് മറന്നു, എന്ത് ചെയ്യണം?',
    a: 'ലോഗിൻ പേജിലെ “പാസ്‌വേഡ് മറന്നോ?” ഉപയോഗിക്കുക. ഇമെയിൽ സേവനം കോൺഫിഗർ ചെയ്തിട്ടില്ലെങ്കിൽ അഭ്യർത്ഥന രേഖപ്പെടുത്തുകയും അഡ്മിനെ ബന്ധപ്പെടാൻ നിർദ്ദേശിക്കുകയും ചെയ്യും.',
  },
  {
    q: 'ആൻഡ്രോയിഡിൽ ആപ്പ് ആയി ഇൻസ്റ്റാൾ ചെയ്യുന്നത് എങ്ങനെ?',
    a: 'Chrome-ൽ സൈറ്റ് തുറന്ന് മെനു → “Add to Home screen” തിരഞ്ഞെടുക്കുക. ഇൻസ്റ്റാൾ ചെയ്താൽ ഫുൾ-സ്ക്രീൻ ആപ്പായി തുറക്കും.',
  },
  {
    q: 'സിമുലേറ്റർ യഥാർത്ഥ നെറ്റ്‌വർക്കിലേക്ക് പാക്കറ്റ് അയക്കുന്നുണ്ടോ?',
    a: 'ഇല്ല. സിമുലേറ്ററും ടെർമിനലും പൂർണ്ണമായും ബ്രൗസറിൽ പ്രവർത്തിക്കുന്ന പഠന ഉപകരണങ്ങളാണ് — യഥാർത്ഥ ട്രാഫിക് സൃഷ്ടിക്കുന്നില്ല.',
  },
  {
    q: 'മറ്റുള്ളവരുടെ നെറ്റ്‌വർക്കിൽ പരീക്ഷണം നടത്താമോ?',
    a: 'ഇല്ല. സ്വന്തം നെറ്റ്‌വർക്കിലോ എഴുത്തുപരമായി അനുമതി ലഭിച്ച ലാബിലോ മാത്രം പരീക്ഷിക്കുക. അനധികൃത സ്കാനിംഗ് നിയമവിരുദ്ധമാണ്.',
  },
];

const TOPICS = [
  { to: '/courses', label: 'കോഴ്‌സ് ലൈബ്രറി', hint: '12 ലെവൽ പാഠ്യപദ്ധതി', icon: <BookOpen size={14} /> },
  { to: '/terminal', label: 'വെർച്വൽ ടെർമിനൽ', hint: 'കമാൻഡ് പ്രാക്ടീസ്', icon: <Terminal size={14} /> },
  { to: '/device-labs', label: 'യഥാർത്ഥ ഉപകരണ ലാബുകൾ', hint: 'Windows, Linux, Android', icon: <Smartphone size={14} /> },
  { to: '/resources', label: 'സ്റ്റഡി റിസോഴ്സസ്', hint: 'ഗ്ലോസറി, ചീറ്റ് ഷീറ്റ്', icon: <ShieldCheck size={14} /> },
];

export default function Help() {
  return (
    <div>
      <PageHeader
        eyebrow="സഹായം & സപ്പോർട്ട്"
        title="സംശയങ്ങൾക്ക് ഉത്തരം ഇവിടെ"
        subtitle="പ്ലാറ്റ്ഫോം ഉപയോഗം, ഓഫ്‌ലൈൻ, സർട്ടിഫിക്കറ്റ്, സുരക്ഷ — സാധാരണ ചോദ്യങ്ങൾ."
      />

      <div className="grid gap-3 md:grid-cols-2">
        <Card className="p-4">
          <p className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-slate-100">
            <HelpCircle size={14} className="text-gold-300" /> സാധാരണ ചോദ്യങ്ങൾ
          </p>
          <div className="mt-2 space-y-1.5">
            {FAQ.map((item) => (
              <details key={item.q} className="rounded-lg border border-ink-700 bg-ink-900/50 px-3 py-2">
                <summary className="cursor-pointer text-[11.5px] font-medium text-slate-200">{item.q}</summary>
                <p className="mt-1.5 text-[11px] leading-relaxed text-slate-400">{item.a}</p>
              </details>
            ))}
          </div>
        </Card>

        <div className="space-y-3">
          <Card className="p-4">
            <p className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-slate-100">
              <MessageCircle size={14} className="text-mint-400" /> അക്കൗണ്ട് സഹായം
            </p>
            <p className="mt-1.5 text-[11.5px] leading-relaxed text-slate-400">
              പാസ്‌വേഡ് പുനഃസജ്ജീകരണം, റോൾ മാറ്റം, ഇമെയിൽ മാറ്റം എന്നിവയ്ക്ക് അക്കാദമി അഡ്മിനെ ബന്ധപ്പെടുക. അഡ്മിൻ
              ഡാഷ്‌ബോർഡിൽ നിന്ന് താൽക്കാലിക പാസ്‌വേഡ് നൽകാൻ കഴിയും; ആദ്യ ലോഗിനിൽ അത് മാറ്റണം.
            </p>
            <Link to="/settings" className="mj-btn-ghost mt-2 inline-flex">
              <Mail size={12} /> സെറ്റിംഗ്സിലേക്ക്
            </Link>
          </Card>

          <Card className="p-4">
            <p className="text-[13px] font-semibold text-slate-100">വേഗത്തിലുള്ള ലിങ്കുകൾ</p>
            <div className="mt-2 space-y-1.5">
              {TOPICS.map((topic) => (
                <Link
                  key={topic.to}
                  to={topic.to}
                  className="flex items-center justify-between rounded-lg border border-ink-700 bg-ink-900/50 px-3 py-2 text-[11.5px] text-slate-300 hover:border-gold-400/40 hover:text-gold-200"
                >
                  <span className="inline-flex items-center gap-2">
                    <span className="text-gold-300">{topic.icon}</span>
                    {topic.label}
                    <span className="text-[10px] text-slate-500">· {topic.hint}</span>
                  </span>
                  <ChevronRight size={12} />
                </Link>
              ))}
            </div>
          </Card>

          <Callout tone="warn" title="സുരക്ഷാ ഓർമ്മപ്പെടുത്തൽ">
            <span className="inline-flex items-start gap-1.5">
              <AlertTriangle size={12} className="mt-0.5 shrink-0" />
              മറ്റുള്ളവരുടെ നെറ്റ്‌വർക്കിൽ സ്കാനിംഗോ ആക്രമണമോ നടത്തരുത്. എല്ലാ പ്രായോഗിക പരിശീലനവും സ്വന്തം ഉപകരണങ്ങളിലോ
              അനുമതി ലഭിച്ച ലാബിലോ മാത്രം.
            </span>
          </Callout>
        </div>
      </div>
    </div>
  );
}
