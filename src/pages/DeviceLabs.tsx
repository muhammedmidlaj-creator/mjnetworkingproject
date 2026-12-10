import { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, ChevronDown, ChevronUp, Laptop, ListChecks, MonitorSmartphone, Smartphone, Terminal, Wrench } from 'lucide-react';
import { deviceLabs } from '../../shared/data/practice.js';
import { useAuth } from '../lib/auth';
import { api } from '../lib/api';
import { Badge, Callout, Card, PageHeader, useToast } from '../components/ui';

interface Step {
  platform: string;
  text: string;
  command?: string;
}

interface DeviceLab {
  id: string;
  order: number;
  title: string;
  platforms: string[];
  objective: string;
  requirements: string[];
  safety: string;
  steps: Step[];
  expected: string;
  explain: string;
  troubleshooting: string[];
  checklist: string[];
}

const PLATFORM_ICON: Record<string, typeof Laptop> = {
  Windows: MonitorSmartphone,
  Linux: Terminal,
  Android: Smartphone,
  Termux: Terminal,
};

export default function DeviceLabs() {
  const labs = deviceLabs as DeviceLab[];
  const { user } = useAuth();
  const toast = useToast();
  const [platform, setPlatform] = useState('all');
  const [openId, setOpenId] = useState<string | null>(labs[0]?.id || null);
  const [done, setDone] = useState<Record<string, string[]>>({});

  const platforms = useMemo(() => {
    const set = new Set<string>();
    labs.forEach((lab) => lab.platforms.forEach((item) => set.add(item)));
    return Array.from(set);
  }, [labs]);

  const visible = platform === 'all' ? labs : labs.filter((lab) => lab.platforms.includes(platform));

  function toggleItem(labId: string, item: string) {
    setDone((current) => {
      const list = current[labId] || [];
      const next = list.includes(item) ? list.filter((entry) => entry !== item) : [...list, item];
      const updated = { ...current, [labId]: next };
      const lab = labs.find((entry) => entry.id === labId);
      if (lab && next.length === lab.checklist.length && list.length !== next.length) {
        toast('ഈ പ്രായോഗിക ടാസ്ക് പൂർത്തിയായി! 🎉', 'success');
        if (user) {
          api.post('/lab-sessions', { kind: 'device', detail: { labId } }).catch(() => undefined);
        }
      }
      return updated;
    });
  }

  return (
    <div>
      <PageHeader
        eyebrow="പ്രായോഗിക പരിശീലനം"
        title="യഥാർത്ഥ ഉപകരണ പരിശീലനം"
        subtitle="നിങ്ങളുടെ സ്വന്തം ഫോണിലും കമ്പ്യൂട്ടറിലും ചെയ്യാവുന്ന 12 പ്രായോഗിക ടാസ്ക്കുകൾ. ഓരോ ടാസ്ക്കിനും ലക്ഷ്യം, കമാൻഡുകൾ, പ്രതീക്ഷിത ഫലം, പരിഹാര മാർഗ്ഗങ്ങൾ, ചെക്ക്ലിസ്റ്റ് എന്നിവ ഉണ്ട്."
      />

      <Callout tone="warn" title="സുരക്ഷ മുൻഗണന">
        ഈ ടാസ്ക്കുകൾ നിങ്ങളുടെ സ്വന്തം ഉപകരണത്തിലോ അനുമതിയുള്ള ലാബ് ഉപകരണത്തിലോ മാത്രം ചെയ്യുക. മറ്റൊരാളുടെ
        നെറ്റ്‌വർക്കിൽ അനുമതിയില്ലാതെ സ്കാൻ, ക്യാപ്ചർ, കോൺഫിഗറേഷൻ മാറ്റം എന്നിവ നടത്തരുത്.
      </Callout>

      <div className="mj-scroll-x mt-4 flex gap-1.5 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setPlatform('all')}
          className={`mj-chip shrink-0 ${platform === 'all' ? 'border-gold-400/60 text-gold-300' : ''}`}
        >
          എല്ലാം ({labs.length})
        </button>
        {platforms.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setPlatform(item)}
            className={`mj-chip shrink-0 ${platform === item ? 'border-gold-400/60 text-gold-300' : ''}`}
          >
            {item}
          </button>
        ))}
      </div>

      <div className="mt-4 space-y-3">
        {visible.map((lab) => {
          const open = openId === lab.id;
          const checked = done[lab.id] || [];
          const pct = lab.checklist.length ? Math.round((checked.length / lab.checklist.length) * 100) : 0;
          return (
            <Card key={lab.id} className="p-0">
              <button
                type="button"
                onClick={() => setOpenId(open ? null : lab.id)}
                className="flex w-full items-start gap-3 px-4 py-3 text-left"
              >
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-ink-600 bg-ink-800 text-[11px] font-semibold text-gold-300">
                  {lab.order}
                </span>
                <span className="flex-1">
                  <span className="block text-sm font-semibold text-slate-100">{lab.title}</span>
                  <span className="mt-1 flex flex-wrap gap-1">
                    {lab.platforms.map((item) => {
                      const Icon = PLATFORM_ICON[item] || Laptop;
                      return (
                        <span key={item} className="inline-flex items-center gap-1 rounded border border-ink-700 px-1.5 py-0.5 text-[10px] text-slate-400">
                          <Icon size={10} /> {item}
                        </span>
                      );
                    })}
                    {pct === 100 ? <Badge tone="mint">പൂർത്തിയായി</Badge> : pct > 0 ? <Badge tone="gold">{pct}%</Badge> : null}
                  </span>
                </span>
                {open ? <ChevronUp size={16} className="text-slate-500" /> : <ChevronDown size={16} className="text-slate-500" />}
              </button>

              {open ? (
                <div className="border-t border-ink-700 px-4 py-4">
                  <div className="grid gap-4 md:grid-cols-[1.4fr_1fr]">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-gold-400/80">ലക്ഷ്യം</p>
                      <p className="mt-1 text-xs leading-relaxed text-slate-300">{lab.objective}</p>

                      <p className="mt-3 text-[11px] font-semibold uppercase tracking-wide text-gold-400/80">ആവശ്യകതകൾ</p>
                      <ul className="mt-1 space-y-0.5">
                        {lab.requirements.map((item) => (
                          <li key={item} className="text-[11.5px] text-slate-400">• {item}</li>
                        ))}
                      </ul>

                      <p className="mt-3 inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-red-300/80">
                        <AlertTriangle size={11} /> സുരക്ഷ
                      </p>
                      <p className="mt-1 rounded-lg border border-amber-400/25 bg-amber-400/5 px-2.5 py-2 text-[11.5px] leading-relaxed text-amber-100/90">
                        {lab.safety}
                      </p>

                      <p className="mt-4 text-[11px] font-semibold uppercase tracking-wide text-gold-400/80">ഘട്ടങ്ങൾ</p>
                      <ol className="mt-1.5 space-y-2">
                        {lab.steps.map((step, index) => (
                          <li key={`${lab.id}-step-${index}`} className="rounded-lg border border-ink-700 bg-ink-800/40 px-2.5 py-2">
                            <p className="text-[11.5px] text-slate-300">
                              <span className="mr-1 font-semibold text-slate-500">{index + 1}.</span>
                              <span className="mr-1 rounded bg-ink-700 px-1 text-[10px] text-slate-400">{step.platform}</span>
                              {step.text}
                            </p>
                            {step.command ? (
                              <pre className="mt-1 overflow-x-auto rounded bg-[#05080d] px-2 py-1 font-mono text-[11px] text-mint-400">
                                {step.command}
                              </pre>
                            ) : null}
                          </li>
                        ))}
                      </ol>
                    </div>

                    <div>
                      <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-gold-400/80">
                        <CheckCircle2 size={11} /> പ്രതീക്ഷിത ഫലം
                      </p>
                      <p className="mt-1 rounded-lg border border-mint-400/25 bg-mint-400/5 px-2.5 py-2 text-[11.5px] leading-relaxed text-mint-100/90">
                        {lab.expected}
                      </p>

                      <p className="mt-3 text-[11px] font-semibold uppercase tracking-wide text-gold-400/80">വിശദീകരണം</p>
                      <p className="mt-1 text-[11.5px] leading-relaxed text-slate-400">{lab.explain}</p>

                      <p className="mt-3 inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-gold-400/80">
                        <Wrench size={11} /> പ്രശ്നപരിഹാരം
                      </p>
                      <ul className="mt-1 space-y-1">
                        {lab.troubleshooting.map((item) => (
                          <li key={item} className="text-[11.5px] leading-relaxed text-slate-400">• {item}</li>
                        ))}
                      </ul>

                      <p className="mt-3 inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-gold-400/80">
                        <ListChecks size={11} /> പൂർത്തീകരണ ചെക്ക്ലിസ്റ്റ്
                      </p>
                      <div className="mt-1.5 space-y-1">
                        {lab.checklist.map((item) => {
                          const isDone = checked.includes(item);
                          return (
                            <label
                              key={item}
                              className={`flex cursor-pointer items-start gap-1.5 rounded-lg border px-2 py-1.5 text-[11px] leading-relaxed transition ${
                                isDone ? 'border-mint-400/40 bg-mint-400/10 text-mint-400' : 'border-ink-700 text-slate-400 hover:border-ink-600'
                              }`}
                            >
                              <input
                                type="checkbox"
                                className="mt-0.5 accent-emerald-400"
                                checked={isDone}
                                onChange={() => toggleItem(lab.id, item)}
                              />
                              {item}
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              ) : null}
            </Card>
          );
        })}
      </div>
    </div>
  );
}
