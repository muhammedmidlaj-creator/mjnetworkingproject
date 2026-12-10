import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Activity, ArrowLeftRight, CheckCircle2, Filter, Layers, ListFilter, Search, XCircle } from 'lucide-react';
import { packetExercises, packetSamples } from '../../shared/labs.js';
import { Badge, Callout, Card, EmptyState, PageHeader, Tabs, useToast } from '../components/ui';

interface Packet {
  id: string;
  no: number;
  time: string;
  protocol: string;
  length: number;
  src: string;
  dst: string;
  info: string;
  ethernet?: Record<string, string | number>;
  ip?: Record<string, string | number>;
  tcp?: Record<string, string | number>;
  udp?: Record<string, string | number>;
  dns?: Record<string, string | number>;
  tls?: Record<string, string | number>;
  http?: Record<string, string | number>;
  icmp?: Record<string, string | number>;
  arp?: Record<string, string | number>;
  explain: string;
}

const HEADER_TABS = [
  { id: 'ethernet', label: 'Ethernet' },
  { id: 'ip', label: 'IP' },
  { id: 'tcp', label: 'TCP' },
  { id: 'udp', label: 'UDP' },
  { id: 'dns', label: 'DNS' },
  { id: 'tls', label: 'TLS' },
  { id: 'http', label: 'HTTP' },
  { id: 'icmp', label: 'ICMP' },
  { id: 'arp', label: 'ARP' },
];

const LABELS: Record<string, string> = {
  dstMac: 'Destination MAC',
  srcMac: 'Source MAC',
  type: 'EtherType',
  version: 'Version',
  ihl: 'Header length (IHL)',
  ttl: 'TTL',
  protocol: 'Protocol',
  src: 'Source',
  dst: 'Destination',
  totalLength: 'Total length',
  srcPort: 'Source port',
  dstPort: 'Destination port',
  length: 'Length',
  flags: 'Flags',
  seq: 'Sequence number',
  ack: 'Acknowledgment',
  window: 'Window',
  id: 'Identifier',
  questions: 'Questions',
  qname: 'Query name',
  qtype: 'Query type',
  qclass: 'Class',
  answers: 'Answers',
  record: 'Record',
  value: 'Value',
  handshake: 'Handshake step',
  cipher: 'Cipher suite',
  sni: 'SNI / host',
  method: 'Method',
  path: 'Path',
  host: 'Host',
  userAgent: 'User-Agent',
  status: 'Status',
  opcode: 'Opcode',
  ip: 'Address',
  mac: 'MAC',
};

function headerRows(packet: Packet, key: string): [string, string][] {
  const data = (packet as unknown as Record<string, Record<string, unknown>>)[key];
  if (!data) return [];
  return Object.entries(data).map(([field, value]) => [
    LABELS[field] || field,
    typeof value === 'object' ? JSON.stringify(value) : String(value),
  ]);
}

export default function PacketLab() {
  const toast = useToast();
  const samples = packetSamples as Packet[];
  const [filter, setFilter] = useState('');
  const [selectedId, setSelectedId] = useState<string>(samples[0]?.id || '');
  const [tab, setTab] = useState('ethernet');
  const [answers, setAnswers] = useState<Record<string, number>>({});

  const visible = useMemo(() => {
    const term = filter.trim().toLowerCase();
    if (!term) return samples;
    return samples.filter((packet) =>
      [packet.protocol, packet.src, packet.dst, packet.info, String(packet.no)]
        .join(' ')
        .toLowerCase()
        .includes(term),
    );
  }, [filter, samples]);

  const selected = samples.find((packet) => packet.id === selectedId) || visible[0] || samples[0];
  const availableTabs = HEADER_TABS.filter((item) => headerRows(selected, item.id).length > 0);
  const activeTab = availableTabs.some((item) => item.id === tab) ? tab : availableTabs[0]?.id || 'ethernet';

  function answer(exercise: { id: string; answer: number; explain: string }, index: number) {
    setAnswers((current) => ({ ...current, [exercise.id]: index }));
    if (index === exercise.answer) {
      toast('ശരിയായ ഉത്തരം!', 'success');
    } else {
      toast('അല്ല — വീണ്ടും ശ്രമിക്കുക.', 'error');
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow="ഇന്ററാക്ടീവ് ലാബ്"
        title="പാക്കറ്റ് അനാലിസിസ് ലാബ്"
        subtitle="ഒരു യഥാർത്ഥ Wireshark capture-ന്റെ ഘടന പിന്തുടരുന്ന സാമ്പിൾ ട്രാഫിക് പരിശോധിക്കുക: Ethernet, IP, TCP, UDP, DNS, TLS, HTTP ഹെഡറുകൾ വരി വരിയായി മനസ്സിലാക്കുക."
        actions={
          <Link to="/terminal" className="mj-btn-ghost">
            <Activity size={14} /> ടെർമിനലിലേക്ക്
          </Link>
        }
      />

      <Callout tone="info" title="എങ്ങനെ ഉപയോഗിക്കാം">
        ഇടത് ലിസ്റ്റിൽ നിന്ന് ഒരു പാക്കറ്റ് തിരഞ്ഞെടുക്കുക, വലതുവശത്ത് ഹെഡർ ഫീൽഡുകൾ പരിശോധിക്കുക. താഴെയുള്ള ചോദ്യങ്ങൾ
        ഉത്തരം നൽകി പരിശീലിക്കുക. ഇത് സാമ്പിൾ ഡാറ്റയാണ് — നിങ്ങളുടെ നെറ്റ്‌വർക്കിൽ നിന്ന് യഥാർത്ഥ ക്യാപ്ചർ എടുക്കുന്നില്ല.
      </Callout>

      <div className="mt-5 grid gap-4 lg:grid-cols-[1.15fr_1fr]">
        <Card className="overflow-hidden p-0">
          <div className="flex items-center gap-2 border-b border-ink-700 px-3 py-2">
            <Search size={13} className="text-slate-500" />
            <input
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
              placeholder="ഫിൽട്രർ: dns, 443, 192.168.1.50 …"
              className="w-full bg-transparent text-xs text-slate-200 outline-none placeholder:text-slate-600"
              aria-label="പാക്കറ്റ് ഫിൽട്ടർ"
            />
            <Badge tone="slate">
              <ListFilter size={10} className="mr-1 inline" />
              {visible.length}
            </Badge>
          </div>
          <div className="mj-scroll max-h-[520px] overflow-y-auto">
            <table className="w-full border-collapse text-left text-[11.5px]">
              <thead className="sticky top-0 bg-ink-900/95 text-[10px] uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-2 py-2">No</th>
                  <th className="px-2 py-2">Time</th>
                  <th className="px-2 py-2">Protocol</th>
                  <th className="px-2 py-2">Source</th>
                  <th className="px-2 py-2">Destination</th>
                  <th className="px-2 py-2">Info</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((packet) => (
                  <tr
                    key={packet.id}
                    onClick={() => setSelectedId(packet.id)}
                    className={`cursor-pointer border-b border-ink-800/70 transition hover:bg-ink-800/50 ${
                      selected?.id === packet.id ? 'bg-gold-400/10' : ''
                    }`}
                  >
                    <td className="px-2 py-1.5 text-slate-500">{packet.no}</td>
                    <td className="px-2 py-1.5 font-mono text-slate-500">{packet.time}</td>
                    <td className="px-2 py-1.5">
                      <span className="rounded bg-ink-700/70 px-1.5 py-0.5 text-[10px] font-semibold text-mint-400">
                        {packet.protocol}
                      </span>
                    </td>
                    <td className="px-2 py-1.5 font-mono text-slate-300">{packet.src}</td>
                    <td className="px-2 py-1.5 font-mono text-slate-300">{packet.dst}</td>
                    <td className="px-2 py-1.5 text-slate-400">{packet.info}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!visible.length ? <EmptyState title="ഫിൽട്ടറിന് ഫലമില്ല" description="മറ്റൊരു പ്രോട്ടോക്കോൾ അല്ലെങ്കിൽ പോർട്ട് പരീക്ഷിക്കുക." /> : null}
          </div>
        </Card>

        <div className="space-y-3">
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-200">
                <Layers size={14} className="text-gold-400" /> പാക്കറ്റ് #{selected?.no} — {selected?.protocol}
              </p>
              <Badge tone="gold">{selected?.length} bytes</Badge>
            </div>
            <p className="mt-2 flex items-center gap-2 font-mono text-[11px] text-slate-400">
              <span>{selected?.src}</span>
              <ArrowLeftRight size={11} className="text-slate-600" />
              <span>{selected?.dst}</span>
            </p>

            <div className="mt-3">
              <Tabs tabs={availableTabs.map((item) => ({ id: item.id, label: item.label }))} active={activeTab} onChange={setTab} />
            </div>

            <dl className="mt-3 divide-y divide-ink-800 text-[11.5px]">
              {headerRows(selected, activeTab).map(([label, value]) => (
                <div key={label} className="flex items-start justify-between gap-3 py-1.5">
                  <dt className="text-slate-500">{label}</dt>
                  <dd className="max-w-[60%] break-words text-right font-mono text-slate-200">{value}</dd>
                </div>
              ))}
            </dl>

            <div className="mt-3 rounded-lg border border-mint-400/25 bg-mint-400/5 px-3 py-2 text-[11.5px] leading-relaxed text-slate-300">
              {selected?.explain}
            </div>
          </Card>

          <Card className="p-4">
            <p className="mb-2 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-200">
              <Filter size={14} className="text-gold-400" /> പ്രോട്ടോക്കോൾ തിരിച്ചറിയൽ ചോദ്യങ്ങൾ
            </p>
            <div className="space-y-3">
              {packetExercises.map((exercise: { id: string; prompt: string; options: string[]; answer: number; explain: string }) => {
                const picked = answers[exercise.id];
                const correct = picked === exercise.answer;
                return (
                  <div key={exercise.id} className="rounded-lg border border-ink-700 bg-ink-800/40 p-2.5">
                    <p className="text-[11.5px] text-slate-300">{exercise.prompt}</p>
                    <div className="mt-1.5 grid gap-1">
                      {exercise.options.map((option, index) => (
                        <button
                          key={option}
                          type="button"
                          onClick={() => answer(exercise, index)}
                          className={`rounded-md border px-2 py-1 text-left font-mono text-[11px] transition ${
                            picked === undefined
                              ? 'border-ink-600 text-slate-300 hover:border-gold-400/50 hover:text-gold-300'
                              : index === exercise.answer
                                ? 'border-mint-400/60 bg-mint-400/10 text-mint-400'
                                : picked === index
                                  ? 'border-red-500/50 bg-red-500/10 text-red-300'
                                  : 'border-ink-700 text-slate-500'
                          }`}
                        >
                          {option}
                        </button>
                      ))}
                    </div>
                    {picked !== undefined ? (
                      <p className={`mt-1.5 inline-flex items-start gap-1 text-[11px] ${correct ? 'text-mint-400' : 'text-red-300'}`}>
                        {correct ? <CheckCircle2 size={11} className="mt-0.5 shrink-0" /> : <XCircle size={11} className="mt-0.5 shrink-0" />}
                        <span className="text-slate-400">{exercise.explain}</span>
                      </p>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
