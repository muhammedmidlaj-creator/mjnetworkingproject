import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle, ArrowRight, BookMarked, Calculator, Download, FileText, HelpCircle, Layers, ListOrdered,
  Network, Search, ShieldCheck, Terminal, Wrench,
} from 'lucide-react';
import {
  glossary, interviewQuestions, labSafety, osiLayers, ports, studyNotes, tcpUdp, troubleshootingFlow, worksheets,
} from '../../shared/data/practice.js';
import { Badge, Callout, Card, PageHeader, Tabs } from '../components/ui';

type TabKey = 'glossary' | 'ports' | 'osi' | 'tcpudp' | 'troubleshoot' | 'interview' | 'worksheets' | 'notes' | 'safety';

const TABS: { key: TabKey; label: string }[] = [
  { key: 'glossary', label: 'ഗ്ലോസറി' },
  { key: 'ports', label: 'പോർട്ടുകൾ' },
  { key: 'osi', label: 'OSI ലെയറുകൾ' },
  { key: 'tcpudp', label: 'TCP vs UDP' },
  { key: 'troubleshoot', label: 'ട്രബിൾഷൂട്ടിംഗ്' },
  { key: 'interview', label: 'ഇന്റർവ്യൂ' },
  { key: 'worksheets', label: 'വർക്ക്ഷീറ്റ്' },
  { key: 'notes', label: 'റിവിഷൻ നോട്ട്സ്' },
  { key: 'safety', label: 'ലാബ് സുരക്ഷ' },
];

function downloadText(name: string, content: string) {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = name;
  anchor.click();
  URL.revokeObjectURL(url);
}

export default function Resources() {
  const [tab, setTab] = useState<TabKey>('glossary');
  const [query, setQuery] = useState('');

  const filteredGlossary = useMemo(
    () =>
      (glossary as string[][])
        .filter(([term, meaning]) =>
          query.trim() ? `${term} ${meaning}`.toLowerCase().includes(query.trim().toLowerCase()) : true,
        )
        .sort((a, b) => a[0].localeCompare(b[0])),
    [query],
  );

  const filteredPorts = useMemo(
    () =>
      (ports as string[][]).filter((row) =>
        query.trim() ? row.join(' ').toLowerCase().includes(query.trim().toLowerCase()) : true,
      ),
    [query],
  );

  return (
    <div>
      <PageHeader
        eyebrow="സ്റ്റഡി റിസോഴ്സസ്"
        title="റഫറൻസ്, ചീറ്റ് ഷീറ്റ്, പ്രാക്ടീസ് മെറ്റീരിയൽ"
        subtitle="പരീക്ഷയ്ക്കും ഇന്റർവ്യൂവിനും ഉപയോഗിക്കാവുന്ന റഫറൻസുകൾ. എല്ലാം ഓഫ്‌ലൈനിൽ വായിക്കാം, ടെക്സ്റ്റ് ഫയലായി ഡൗൺലോഡ് ചെയ്യാം."
        actions={
          <Link to="/subnet" className="mj-btn-ghost">
            <Calculator size={14} /> സബ്‌നെറ്റ് കാൽക്കുലേറ്റർ
          </Link>
        }
      />

      <div className="mb-3">
        <Tabs
          tabs={TABS.map((item) => ({ key: item.key, label: item.label }))}
          active={tab}
          onChange={(key) => setTab(key as TabKey)}
        />
      </div>

      {(tab === 'glossary' || tab === 'ports') && (
        <div className="relative mb-3">
          <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            className="mj-input pl-8"
            placeholder={tab === 'glossary' ? 'പദം അല്ലെങ്കിൽ അർത്ഥം തിരയുക…' : 'പോർട്ട്, സേവനം തിരയുക…'}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>
      )}

      {tab === 'glossary' && (
        <Card className="divide-y divide-ink-800 p-0">
          {filteredGlossary.map(([term, meaning]) => (
            <div key={term} className="flex flex-col gap-0.5 px-4 py-2.5 sm:flex-row sm:items-baseline sm:gap-4">
              <span className="w-40 shrink-0 font-mono text-[11.5px] text-gold-300">{term}</span>
              <span className="text-[11.5px] leading-relaxed text-slate-300">{meaning}</span>
            </div>
          ))}
          {!filteredGlossary.length && <p className="px-4 py-6 text-center text-[11.5px] text-slate-500">ഫലമില്ല.</p>}
        </Card>
      )}

      {tab === 'ports' && (
        <Card className="overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[11.5px]">
              <thead className="bg-ink-800/80 text-[10.5px] uppercase tracking-wide text-slate-400">
                <tr>
                  <th className="px-3 py-2">പോർട്ട്</th>
                  <th className="px-3 py-2">സേവനം</th>
                  <th className="px-3 py-2">പ്രോട്ടോക്കോൾ</th>
                  <th className="px-3 py-2">ഉപയോഗം</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-800">
                {filteredPorts.map((row) => (
                  <tr key={row[0] + row[1]} className="hover:bg-ink-800/40">
                    <td className="whitespace-nowrap px-3 py-1.5 font-mono text-gold-300">{row[0]}</td>
                    <td className="px-3 py-1.5 text-slate-200">{row[1]}</td>
                    <td className="px-3 py-1.5 text-slate-400">{row[2]}</td>
                    <td className="px-3 py-1.5 text-slate-400">{row[3]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {tab === 'osi' && (
        <div className="space-y-2">
          {(osiLayers as string[][]).map(([layer, name, role, protocols, pdu]) => (
            <Card key={layer} className="flex items-start gap-3 p-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-gold-400/40 bg-gold-400/10 text-[12px] font-bold text-gold-300">
                {layer}
              </span>
              <div className="min-w-0">
                <p className="text-[12.5px] font-semibold text-slate-100">{name}</p>
                <p className="text-[11px] text-slate-400">{role}</p>
                <p className="mt-0.5 font-mono text-[10.5px] text-slate-500">{protocols}</p>
              </div>
              <Badge tone="slate">{pdu}</Badge>
            </Card>
          ))}
          <Callout tone="info" title="PDU ഓർക്കുക">
            Application → Data, Transport → Segment, Network → Packet, Data Link → Frame, Physical → Bit.
          </Callout>
        </div>
      )}

      {tab === 'tcpudp' && (
        <Card className="overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[11.5px]">
              <thead className="bg-ink-800/80 text-[10.5px] uppercase tracking-wide text-slate-400">
                <tr>
                  <th className="px-3 py-2">സവിശേഷത</th>
                  <th className="px-3 py-2">TCP</th>
                  <th className="px-3 py-2">UDP</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-800">
                {(tcpUdp as string[][]).map((row) => (
                  <tr key={row[0]}>
                    <td className="px-3 py-1.5 text-slate-300">{row[0]}</td>
                    <td className="px-3 py-1.5 text-slate-100">{row[1]}</td>
                    <td className="px-3 py-1.5 text-slate-400">{row[2]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {tab === 'troubleshoot' && (
        <div className="space-y-2">
          {(troubleshootingFlow as { step: string; title: string; detail: string }[]).map((entry) => (
            <Card key={entry.step} className="flex items-start gap-3 p-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-ink-600 bg-ink-800 text-[11px] text-gold-300">
                {entry.step}
              </span>
              <div>
                <p className="text-[12.5px] font-medium text-slate-100">{entry.title}</p>
                <p className="text-[11px] leading-relaxed text-slate-400">{entry.detail}</p>
              </div>
            </Card>
          ))}
          <div className="flex flex-wrap gap-2">
            <Link to="/terminal" className="mj-btn-ghost">
              <Terminal size={13} /> ടെർമിനലിൽ പരിശീലിക്കുക
            </Link>
            <Link to="/device-labs" className="mj-btn-ghost">
              <Wrench size={13} /> യഥാർത്ഥ ഉപകരണ ലാബുകൾ
            </Link>
          </div>
        </div>
      )}

      {tab === 'interview' && (
        <div className="space-y-2">
          {(interviewQuestions as string[][]).map(([question, answer], index) => (
            <details key={question} className="group rounded-xl border border-ink-700 bg-ink-900/60 p-3">
              <summary className="flex cursor-pointer items-start gap-2 text-[12px] font-medium text-slate-100">
                <span className="text-slate-500">{index + 1}.</span>
                {question}
              </summary>
              <p className="mt-2 border-l-2 border-gold-400/40 pl-2.5 text-[11.5px] leading-relaxed text-slate-400">{answer}</p>
            </details>
          ))}
        </div>
      )}

      {tab === 'worksheets' && (
        <div className="grid gap-3 md:grid-cols-2">
          {(worksheets as { title: string; items: string[] }[]).map((sheet) => (
            <Card key={sheet.title} className="p-4">
              <p className="text-[12.5px] font-semibold text-slate-100">{sheet.title}</p>
              <ul className="mt-2 space-y-1.5">
                {sheet.items.map((item) => (
                  <li key={item} className="flex gap-1.5 text-[11px] leading-relaxed text-slate-400">
                    <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-gold-400/60" />
                    {item}
                  </li>
                ))}
              </ul>
              <button
                type="button"
                className="mj-btn-ghost mt-3"
                onClick={() => downloadText(`${sheet.title.replace(/[^\w\u0d00-\u0d7f]+/g, '-')}.txt`, `${sheet.title}\n\n${sheet.items.map((item, index) => `${index + 1}. ${item}`).join('\n')}`)}
              >
                <Download size={12} /> ഡൗൺലോഡ്
              </button>
            </Card>
          ))}
        </div>
      )}

      {tab === 'notes' && (
        <div className="grid gap-3 md:grid-cols-2">
          {(studyNotes as { title: string; body: string }[]).map((note) => (
            <Card key={note.title} className="p-4">
              <p className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-slate-100">
                <BookMarked size={13} className="text-gold-300" /> {note.title}
              </p>
              <p className="mt-1.5 text-[11.5px] leading-relaxed text-slate-400">{note.body}</p>
            </Card>
          ))}
        </div>
      )}

      {tab === 'safety' && (
        <Card className="p-4">
          <p className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-amber-200">
            <ShieldCheck size={15} /> ലാബ് സുരക്ഷയും നിയമപരമായ അതിർത്തികളും
          </p>
          <ul className="mt-2 space-y-1.5">
            {(labSafety as string[]).map((rule) => (
              <li key={rule} className="flex gap-2 text-[11.5px] leading-relaxed text-slate-300">
                <AlertTriangle size={12} className="mt-0.5 shrink-0 text-amber-300/80" />
                {rule}
              </li>
            ))}
          </ul>
        </Card>
      )}

      <div className="mt-5 grid gap-3 md:grid-cols-3">
        <Card className="p-3">
          <p className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-slate-200">
            <Network size={13} className="text-gold-300" /> സിമുലേറ്റർ
          </p>
          <p className="mt-1 text-[10.5px] text-slate-500">ടോപ്പോളജി നിർമ്മിച്ച് ping പരിശോധിക്കുക.</p>
          <Link to="/simulator" className="mt-2 inline-flex items-center gap-1 text-[11px] text-gold-300 hover:underline">
            തുറക്കുക <ArrowRight size={11} />
          </Link>
        </Card>
        <Card className="p-3">
          <p className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-slate-200">
            <Layers size={13} className="text-mint-400" /> പാക്കറ്റ് ലാബ്
          </p>
          <p className="mt-1 text-[10.5px] text-slate-500">ഹെഡർ ഘടന പഠിക്കുക, ഫിൽട്ടർ പ്രാക്ടീസ് ചെയ്യുക.</p>
          <Link to="/packet-lab" className="mt-2 inline-flex items-center gap-1 text-[11px] text-mint-400 hover:underline">
            തുറക്കുക <ArrowRight size={11} />
          </Link>
        </Card>
        <Card className="p-3">
          <p className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-slate-200">
            <ListOrdered size={13} className="text-gold-300" /> മിഷനുകൾ
          </p>
          <p className="mt-1 text-[10.5px] text-slate-500">യഥാർത്ഥ സാഹചര്യങ്ങളിൽ തീരുമാനം എടുക്കുക.</p>
          <Link to="/missions" className="mt-2 inline-flex items-center gap-1 text-[11px] text-gold-300 hover:underline">
            തുറക്കുക <ArrowRight size={11} />
          </Link>
        </Card>
      </div>
    </div>
  );
}
