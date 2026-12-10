import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, CornerDownLeft, Lightbulb, RotateCcw, Terminal as TerminalIcon, Trash2 } from 'lucide-react';
import { DEFAULT_HOST, TERMINAL_COMMANDS, runCommand, terminalChallenges } from '../../shared/labs.js';
import { api } from '../lib/api';
import { useAuth } from '../lib/auth';
import { Badge, Callout, Card, PageHeader, useToast } from '../components/ui';

interface Line {
  text: string;
  color?: string;
}

interface RunResult {
  lines: Line[];
  state: typeof DEFAULT_HOST;
  explain?: string;
  clear?: boolean;
}

const PROMPT = 'student@mj-lab-pc:~$';

export default function TerminalPage() {
  const { user } = useAuth();
  const toast = useToast();
  const [host, setHost] = useState(() => JSON.parse(JSON.stringify(DEFAULT_HOST)));
  const [lines, setLines] = useState<Line[]>([
    { text: 'MJ Tech Academy വിർച്വൽ നെറ്റ്‌വർക്ക് ടെർമിനൽ', color: '#e8c468' },
    { text: 'ഇത് ഒരു സിമുലേറ്റഡ് പരിസരമാണ്. യഥാർത്ഥ കമ്പ്യൂട്ടറിൽ കമാൻഡുകൾ പ്രവർത്തിക്കുന്നില്ല.', color: '#7f8fa6' },
    { text: 'ആരംഭിക്കാൻ "help" എന്ന് ടൈപ്പ് ചെയ്യുക.', color: '#7f8fa6' },
    { text: '', color: '#dbe4f0' },
  ]);
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [explain, setExplain] = useState<string>('');
  const [solved, setSolved] = useState<string[]>([]);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const node = scrollRef.current;
    if (node) node.scrollTop = node.scrollHeight;
  }, [lines]);

  async function submit(raw: string) {
    const command = raw.trim();
    if (!command) return;
    setHistory((current) => [command, ...current].slice(0, 60));
    setHistoryIndex(-1);
    setInput('');

    const echo: Line = { text: `${PROMPT} ${command}`, color: '#4ade80' };
    if (command === 'clear') {
      setLines([]);
      return;
    }

    const result = runCommand(command, host) as RunResult;
    setHost(result.state);
    setLines((current) => [...current, echo, ...result.lines, { text: '', color: '#dbe4f0' }]);
    setExplain(result.explain || '');

    const matched = terminalChallenges.find(
      (challenge: { id: string; commands: string[] }) =>
        !solved.includes(challenge.id) &&
        challenge.commands.some((candidate) => candidate.toLowerCase() === command.toLowerCase()),
    );
    if (matched) {
      setSolved((current) => [...current, matched.id]);
      toast(`ചലഞ്ച് പൂർത്തിയായി: ${matched.prompt}`, 'success');
      if (user) {
        api.post('/lab-sessions', { kind: 'terminal', detail: { challenge: matched.id, command } }).catch(() => undefined);
      }
    }
  }

  function reset() {
    setHost(JSON.parse(JSON.stringify(DEFAULT_HOST)));
    setLines([{ text: 'ടെർമിനൽ പുനഃസജ്ജമാക്കി. "help" എന്ന് ടൈപ്പ് ചെയ്യുക.', color: '#7f8fa6' }, { text: '' }]);
    setExplain('');
    toast('ടെർമിനൽ റീസെറ്റ് ചെയ്തു.', 'success');
  }

  return (
    <div>
      <PageHeader
        eyebrow="ഇന്ററാക്ടീവ് ലാബ്"
        title="വിർച്വൽ നെറ്റ്‌വർക്ക് ടെർമിനൽ"
        subtitle="ipconfig, ip addr, ping, traceroute, nslookup, ss, arp തുടങ്ങിയ കമാൻഡുകൾ സുരക്ഷിതമായ സിമുലേഷനിൽ പരിശീലിക്കുക. ഓരോ ഫലത്തിനും മലയാളം വിശദീകരണം ലഭിക്കും."
        actions={
          <button type="button" className="mj-btn-ghost" onClick={reset}>
            <RotateCcw size={14} /> റീസെറ്റ്
          </button>
        }
      />

      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <div>
          <div className="overflow-hidden rounded-xl border border-ink-700 bg-[#05080d]">
            <div className="flex items-center gap-2 border-b border-ink-700 bg-ink-900/80 px-3 py-2">
              <TerminalIcon size={14} className="text-mint-400" />
              <span className="text-[11px] font-medium text-slate-400">mj-lab-pc — simulated shell</span>
              <button
                type="button"
                className="ml-auto text-slate-500 transition hover:text-red-300"
                aria-label="ടെർമിനൽ മായ്ക്കുക"
                onClick={() => setLines([])}
              >
                <Trash2 size={13} />
              </button>
            </div>
            <div
              ref={scrollRef}
              className="mj-scroll h-[420px] overflow-y-auto px-3 py-3 font-mono text-[12.5px] leading-relaxed"
              onClick={() => inputRef.current?.focus()}
            >
              {lines.map((line, index) => (
                <div key={index} style={{ color: line.color || '#dbe4f0' }} className="whitespace-pre-wrap break-words">
                  {line.text || '\u00a0'}
                </div>
              ))}
              <div className="flex items-center gap-2 text-mint-400">
                <span className="shrink-0">{PROMPT}</span>
                <input
                  ref={inputRef}
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter') {
                      event.preventDefault();
                      submit(input);
                    } else if (event.key === 'ArrowUp') {
                      event.preventDefault();
                      const next = Math.min(historyIndex + 1, history.length - 1);
                      if (next >= 0) {
                        setHistoryIndex(next);
                        setInput(history[next]);
                      }
                    } else if (event.key === 'ArrowDown') {
                      event.preventDefault();
                      const next = historyIndex - 1;
                      if (next < 0) {
                        setHistoryIndex(-1);
                        setInput('');
                      } else {
                        setHistoryIndex(next);
                        setInput(history[next]);
                      }
                    }
                  }}
                  className="w-full bg-transparent font-mono text-[12.5px] text-slate-100 outline-none placeholder:text-slate-600"
                  placeholder="കമാൻഡ് ഇവിടെ ടൈപ്പ് ചെയ്യുക…"
                  autoComplete="off"
                  spellCheck={false}
                  aria-label="കമാൻഡ് ഇൻപുട്ട്"
                />
              </div>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {['help', 'ipconfig', 'ip addr', 'ip route', 'ping 192.168.1.1', 'traceroute example.com', 'nslookup example.com', 'ss -tuln', 'arp -a', 'hostname'].map((command) => (
              <button
                key={command}
                type="button"
                onClick={() => submit(command)}
                className="mj-chip font-mono"
              >
                {command}
              </button>
            ))}
          </div>

          {explain ? (
            <Callout tone="info" title="വിശദീകരണം">
              {explain}
            </Callout>
          ) : null}
        </div>

        <div className="space-y-3">
          <Card className="p-4">
            <p className="mb-2 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-200">
              <CheckCircle2 size={14} className="text-mint-400" /> പ്രാക്ടീസ് ചലഞ്ചുകൾ
            </p>
            <div className="space-y-2">
              {terminalChallenges.map((challenge: { id: string; prompt: string; answer: string; explain: string }) => {
                const done = solved.includes(challenge.id);
                return (
                  <div
                    key={challenge.id}
                    className={`rounded-lg border px-2.5 py-2 text-[11px] leading-relaxed ${
                      done ? 'border-mint-400/40 bg-mint-400/10' : 'border-ink-700 bg-ink-800/60'
                    }`}
                  >
                    <p className={done ? 'text-mint-400' : 'text-slate-300'}>
                      {done ? <CheckCircle2 size={11} className="mr-1 inline" /> : null}
                      {challenge.prompt}
                    </p>
                    {done ? <p className="mt-1 text-slate-500">{challenge.explain}</p> : null}
                  </div>
                );
              })}
            </div>
            <p className="mt-2 text-[11px] text-slate-500">
              പൂർത്തിയായത്: {solved.length}/{terminalChallenges.length}
            </p>
          </Card>

          <Card className="p-4">
            <p className="mb-2 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-200">
              <Lightbulb size={14} className="text-gold-400" /> കമാൻഡ് റഫറൻസ്
            </p>
            <ul className="max-h-64 space-y-1 overflow-y-auto pr-1 text-[11px] text-slate-400">
              {TERMINAL_COMMANDS.map((command: { name: string; usage: string; desc: string }) => (
                <li key={command.name} className="border-b border-ink-800 pb-1">
                  <span className="font-mono text-gold-300">{command.usage}</span>
                  <span className="block text-slate-500">{command.desc}</span>
                </li>
              ))}
            </ul>
          </Card>

          <Card className="p-4">
            <p className="text-sm font-semibold text-slate-200">സിമുലേറ്റഡ് ഹോസ്റ്റ്</p>
            <dl className="mt-2 space-y-1 text-[11px]">
              {[
                ['hostname', host.hostname],
                ['interface', host.iface],
                ['IP', `${host.ip}/${host.mask}`],
                ['gateway', host.gateway],
                ['DNS', host.dns],
                ['MAC', host.mac],
              ].map(([label, value]) => (
                <div key={label} className="flex justify-between gap-2">
                  <dt className="text-slate-500">{label}</dt>
                  <dd className="font-mono text-slate-300">{value}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-3 flex flex-wrap gap-1.5">
              <Badge tone="gold">
                <CornerDownLeft size={10} className="mr-1 inline" /> Enter = റൺ
              </Badge>
              <Badge tone="slate">↑↓ ഹിസ്റ്ററി</Badge>
            </div>
          </Card>

          <Link to="/packet-lab" className="flex items-center justify-between rounded-xl border border-ink-700 bg-ink-900/60 px-4 py-3 text-xs text-slate-300 transition hover:border-gold-400/40 hover:text-gold-300">
            അടുത്തത്: പാക്കറ്റ് അനാലിസിസ് ലാബ് <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </div>
  );
}
