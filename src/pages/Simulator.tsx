import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity, AlertTriangle, Cable, CheckCircle2, Copy, Laptop, Link2, MonitorSmartphone, Play,
  Plus, RotateCcw, Router, Save, Server, Shield, Trash2, Unplug, Wifi, Zap,
} from 'lucide-react';
import { DEVICE_TYPES, deviceMeta, isValidIPv4, makeNode, parsePrefix, simulatePing, validateTopology } from '../../shared/net.js';
import { api, errorMessage } from '../lib/api';
import { useAuth } from '../lib/auth';
import { Badge, Callout, Card, EmptyState, PageHeader, useToast } from '../components/ui';
import type { TopologyRow } from '../lib/types';

interface SimNode {
  id: string;
  name: string;
  type: string;
  ip: string;
  prefix: number;
  gateway: string;
  vlan: number;
  x: number;
  y: number;
  policy?: string;
}

interface SimLink {
  id: string;
  a: string;
  b: string;
}

interface Topology {
  nodes: SimNode[];
  links: SimLink[];
}

interface Issue {
  nodeId?: string;
  linkId?: string;
  code: string;
  message: string;
}

interface PingResult {
  ok: boolean;
  reason: string;
  detail: string;
  hops?: { from: string; to: string; via: string; note: string }[];
}

const CANVAS = { width: 960, height: 560 };

const TYPE_ICON: Record<string, typeof Router> = {
  pc: MonitorSmartphone,
  laptop: Laptop,
  server: Server,
  switch: Cable,
  router: Router,
  firewall: Shield,
  ap: Wifi,
};

function nodeColor(type: string) {
  switch (type) {
    case 'router':
      return '#e8c468';
    case 'switch':
      return '#4ade80';
    case 'firewall':
      return '#f87171';
    case 'server':
      return '#93c5fd';
    case 'ap':
      return '#c4b5fd';
    default:
      return '#94a3b8';
  }
}

function findPath(topology: Topology, from: string, to: string): string[] | null {
  const adj = new Map<string, string[]>();
  for (const node of topology.nodes) adj.set(node.id, []);
  for (const link of topology.links) {
    adj.get(link.a)?.push(link.b);
    adj.get(link.b)?.push(link.a);
  }
  const prev = new Map<string, string | null>([[from, null]]);
  const queue = [from];
  while (queue.length) {
    const current = queue.shift() as string;
    if (current === to) break;
    for (const next of adj.get(current) || []) {
      if (!prev.has(next)) {
        prev.set(next, current);
        queue.push(next);
      }
    }
  }
  if (!prev.has(to)) return null;
  const path: string[] = [];
  let cursor: string | null = to;
  while (cursor) {
    path.unshift(cursor);
    cursor = prev.get(cursor) ?? null;
  }
  return path;
}

export default function Simulator() {
  const { user } = useAuth();
  const toast = useToast();
  const svgRef = useRef<SVGSVGElement | null>(null);
  const dragRef = useRef<{ id: string; dx: number; dy: number } | null>(null);

  const [topology, setTopology] = useState<Topology>({ nodes: [], links: [] });
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [linkMode, setLinkMode] = useState(false);
  const [linkFrom, setLinkFrom] = useState<string | null>(null);
  const [issues, setIssues] = useState<Issue[]>([]);
  const [checked, setChecked] = useState(false);
  const [pingSrc, setPingSrc] = useState('');
  const [pingDst, setPingDst] = useState('');
  const [ping, setPing] = useState<PingResult | null>(null);
  const [anim, setAnim] = useState<{ path: string[]; step: number } | null>(null);
  const [saved, setSaved] = useState<TopologyRow[]>([]);
  const [saveName, setSaveName] = useState('എന്റെ ടോപ്പോളജി');
  const [busy, setBusy] = useState(false);

  const selected = topology.nodes.find((node) => node.id === selectedId) || null;

  useEffect(() => {
    if (!user) return;
    api
      .get<{ topologies: TopologyRow[] }>('/topologies')
      .then((data) => setSaved(data.topologies || []))
      .catch(() => setSaved([]));
  }, [user]);

  useEffect(() => {
    if (!anim) return;
    if (anim.step >= anim.path.length - 1) {
      const done = window.setTimeout(() => setAnim(null), 800);
      return () => window.clearTimeout(done);
    }
    const timer = window.setTimeout(
      () => setAnim((current) => (current ? { ...current, step: current.step + 1 } : current)),
      420,
    );
    return () => window.clearTimeout(timer);
  }, [anim]);

  function updateNode(id: string, patch: Partial<SimNode>) {
    setTopology((current) => ({
      ...current,
      nodes: current.nodes.map((node) => (node.id === id ? { ...node, ...patch } : node)),
    }));
  }

  function addDevice(type: string) {
    setTopology((current) => {
      const node = makeNode(type, current.nodes.length) as SimNode;
      node.x = Math.min(CANVAS.width - 90, 90 + ((current.nodes.length * 130) % 780));
      node.y = 90 + Math.floor(current.nodes.length / 6) * 130;
      if (type === 'switch') node.ip = '';
      return { ...current, nodes: [...current.nodes, node] };
    });
    toast(`${deviceMeta(type).label} ചേർത്തു.`, 'success');
  }

  function removeNode(id: string) {
    setTopology((current) => ({
      nodes: current.nodes.filter((node) => node.id !== id),
      links: current.links.filter((link) => link.a !== id && link.b !== id),
    }));
    if (selectedId === id) setSelectedId(null);
    if (pingSrc === id) setPingSrc('');
    if (pingDst === id) setPingDst('');
    setLinkFrom(null);
  }

  function connect(a: string, b: string) {
    if (a === b) return;
    setTopology((current) => {
      const exists = current.links.some(
        (link) => (link.a === a && link.b === b) || (link.a === b && link.b === a),
      );
      if (exists) return current;
      return { ...current, links: [...current.links, { id: `l${Date.now().toString(36)}`, a, b }] };
    });
  }

  function handleNodeClick(node: SimNode) {
    if (linkMode) {
      if (!linkFrom) {
        setLinkFrom(node.id);
        toast(`${node.name} തിരഞ്ഞെടുത്തു — ഇനി രണ്ടാമത്തെ ഉപകരണം ക്ലിക്ക് ചെയ്യുക.`, 'info');
      } else if (linkFrom === node.id) {
        setLinkFrom(null);
      } else {
        connect(linkFrom, node.id);
        toast('ലിങ്ക് ബന്ധിപ്പിച്ചു.', 'success');
        setLinkFrom(null);
        setLinkMode(false);
      }
      return;
    }
    setSelectedId(node.id);
  }

  function pointerPos(event: React.PointerEvent<SVGSVGElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * CANVAS.width,
      y: ((event.clientY - rect.top) / rect.height) * CANVAS.height,
    };
  }

  function runValidation() {
    const result = validateTopology(topology) as { issues: Issue[]; ok: boolean };
    setIssues(result.issues || []);
    setChecked(true);
    if (result.ok) toast('കോൺഫിഗറേഷൻ പ്രശ്നങ്ങളൊന്നും കണ്ടെത്തിയില്ല.', 'success');
  }

  function runPing() {
    if (!pingSrc || !pingDst) {
      toast('ഉറവിടവും ലക്ഷ്യവും തിരഞ്ഞെടുക്കുക.', 'info');
      return;
    }
    const result = simulatePing(topology, pingSrc, pingDst) as PingResult;
    setPing(result);
    const path = findPath(topology, pingSrc, pingDst);
    if (result.ok && path) {
      setAnim({ path, step: 0 });
    } else {
      setAnim(null);
    }
  }

  async function saveTopology() {
    if (!user) {
      toast('ടോപ്പോളജി സേവ് ചെയ്യാൻ ലോഗിൻ ചെയ്യുക.', 'info');
      return;
    }
    if (!topology.nodes.length) {
      toast('ആദ്യം ഉപകരണങ്ങൾ ചേർക്കുക.', 'info');
      return;
    }
    setBusy(true);
    try {
      const { topology: row } = await api.post<{ topology: TopologyRow }>('/topologies', {
        name: saveName,
        topology,
      });
      setSaved((current) => [row, ...current.filter((item) => item.id !== row.id)]);
      toast('ടോപ്പോളജി സേവ് ചെയ്തു.', 'success');
    } catch (err) {
      toast(errorMessage(err), 'error');
    } finally {
      setBusy(false);
    }
  }

  function loadTopology(row: TopologyRow) {
    const data = row.data as Topology;
    if (!data || !Array.isArray(data.nodes)) {
      toast('സേവ് ചെയ്ത ടോപ്പോളജി വായിക്കാനായില്ല.', 'error');
      return;
    }
    setTopology({ nodes: data.nodes, links: data.links || [] });
    setSelectedId(null);
    setPing(null);
    setIssues([]);
    setChecked(false);
    toast(`"${row.name}" ലോഡ് ചെയ്തു.`, 'success');
  }

  async function deleteTopology(row: TopologyRow) {
    try {
      await api.del(`/topologies/${row.id}`);
      setSaved((current) => current.filter((item) => item.id !== row.id));
      toast('ടോപ്പോളജി നീക്കി.', 'success');
    } catch (err) {
      toast(errorMessage(err), 'error');
    }
  }

  function reset() {
    setTopology({ nodes: [], links: [] });
    setSelectedId(null);
    setPing(null);
    setIssues([]);
    setChecked(false);
    setAnim(null);
    setLinkFrom(null);
  }

  const animNode = anim ? topology.nodes.find((node) => node.id === anim.path[anim.step]) : null;
  const animPath = anim ? anim.path.slice(0, anim.step + 1) : [];

  return (
    <div>
      <PageHeader
        eyebrow="ഇന്ററാക്ടീവ് ലാബ്"
        title="നെറ്റ്‌വർക്ക് സിമുലേറ്റർ"
        subtitle="ഉപകരണങ്ങൾ ചേർത്ത് ടോപ്പോളജി നിർമ്മിക്കുക, IP കോൺഫിഗർ ചെയ്യുക, ലിങ്കുകൾ ബന്ധിപ്പിച്ച് സിമുലേറ്റഡ് ping പരീക്ഷിക്കുക. ഇത് പൂർണ്ണമായും ബ്രൗസറിലെ വിദ്യാഭ്യാസ സിമുലേഷനാണ് — യഥാർത്ഥ പാക്കറ്റുകൾ അയക്കുന്നില്ല."
        actions={
          <>
            <button type="button" className="mj-btn-ghost" onClick={reset}>
              <RotateCcw size={14} /> റീസെറ്റ്
            </button>
            <button type="button" className="mj-btn-gold" onClick={saveTopology} disabled={busy}>
              <Save size={14} /> {busy ? 'സേവ് ചെയ്യുന്നു…' : 'സേവ് ചെയ്യുക'}
            </button>
          </>
        }
      />

      <Callout tone="warn" title="സിമുലേഷൻ മാത്രം">
        ഈ ലാബ് ഒരു വിദ്യാഭ്യാസ മാതൃകയാണ്. ഇവിടെ കാണിക്കുന്ന ping/hop ഫലങ്ങൾ കണക്കുകൂട്ടിയുണ്ടാക്കുന്നതാണ്; യഥാർത്ഥ
        നെറ്റ്‌വർക്ക് ട്രാഫിക് സൃഷ്ടിക്കപ്പെടുന്നില്ല.
      </Callout>

      <div className="mt-5 grid gap-4 lg:grid-cols-[1fr_340px]">
        <div className="space-y-3">
          <div className="mj-scroll-x flex gap-1.5 overflow-x-auto rounded-xl border border-ink-700 bg-ink-900/60 p-2">
            {DEVICE_TYPES.map((device: { type: string; label: string }) => {
              const Icon = TYPE_ICON[device.type] || MonitorSmartphone;
              return (
                <button
                  key={device.type}
                  type="button"
                  onClick={() => addDevice(device.type)}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-ink-600 bg-ink-800/70 px-2.5 py-1.5 text-[11px] font-medium text-slate-300 transition hover:border-gold-400/60 hover:text-gold-300"
                >
                  <Icon size={13} /> {device.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => {
                setLinkMode((current) => !current);
                setLinkFrom(null);
              }}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-medium transition ${
                linkMode
                  ? 'border-mint-400/60 bg-mint-400/15 text-mint-400'
                  : 'border-ink-600 bg-ink-800/70 text-slate-300 hover:text-mint-400'
              }`}
            >
              <Link2 size={13} /> {linkMode ? 'ലിങ്ക് മോഡ് ഓൺ' : 'ബന്ധിപ്പിക്കുക'}
            </button>
          </div>

          <div className="relative overflow-hidden rounded-xl border border-ink-700 bg-[#080d15]">
            <svg
              ref={svgRef}
              viewBox={`0 0 ${CANVAS.width} ${CANVAS.height}`}
              className="block w-full touch-none"
              onPointerMove={(event) => {
                if (!dragRef.current) return;
                const pos = pointerPos(event);
                updateNode(dragRef.current.id, {
                  x: Math.max(40, Math.min(CANVAS.width - 40, pos.x - dragRef.current.dx)),
                  y: Math.max(40, Math.min(CANVAS.height - 40, pos.y - dragRef.current.dy)),
                });
              }}
              onPointerUp={() => {
                dragRef.current = null;
              }}
              onPointerLeave={() => {
                dragRef.current = null;
              }}
            >
              <defs>
                <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                  <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#12202f" strokeWidth="1" />
                </pattern>
              </defs>
              <rect width={CANVAS.width} height={CANVAS.height} fill="url(#grid)" />

              {topology.links.map((link) => {
                const a = topology.nodes.find((node) => node.id === link.a);
                const b = topology.nodes.find((node) => node.id === link.b);
                if (!a || !b) return null;
                const active =
                  animPath.includes(link.a) &&
                  animPath.includes(link.b) &&
                  Math.abs(animPath.indexOf(link.a) - animPath.indexOf(link.b)) === 1;
                return (
                  <line
                    key={link.id}
                    x1={a.x}
                    y1={a.y}
                    x2={b.x}
                    y2={b.y}
                    stroke={active ? '#4ade80' : '#2c3d52'}
                    strokeWidth={active ? 3 : 2}
                    strokeDasharray={active ? undefined : '6 4'}
                  />
                );
              })}

              {topology.nodes.map((node) => {
                const Icon = TYPE_ICON[node.type] || MonitorSmartphone;
                const color = nodeColor(node.type);
                const isSelected = node.id === selectedId;
                const isLinkFrom = node.id === linkFrom;
                const hasIssue = issues.some((issue) => issue.nodeId === node.id);
                return (
                  <g
                    key={node.id}
                    transform={`translate(${node.x}, ${node.y})`}
                    className="cursor-grab"
                    onPointerDown={(event) => {
                      event.stopPropagation();
                      const pos = pointerPos(event as unknown as React.PointerEvent<SVGSVGElement>);
                      dragRef.current = { id: node.id, dx: pos.x - node.x, dy: pos.y - node.y };
                      handleNodeClick(node);
                    }}
                  >
                    <circle
                      r={26}
                      fill="#0d1621"
                      stroke={hasIssue ? '#f87171' : isSelected || isLinkFrom ? '#e8c468' : color}
                      strokeWidth={isSelected || isLinkFrom ? 3 : 2}
                    />
                    <foreignObject x={-11} y={-11} width={22} height={22}>
                      <div style={{ color }} className="flex h-full w-full items-center justify-center">
                        <Icon size={16} />
                      </div>
                    </foreignObject>
                    <text y={44} textAnchor="middle" fontSize="12" fill="#dbe4f0">
                      {node.name}
                    </text>
                    <text y={58} textAnchor="middle" fontSize="10" fill="#7f8fa6">
                      {node.ip ? `${node.ip}/${node.prefix}` : 'IP ഇല്ല'}
                    </text>
                  </g>
                );
              })}

              {animNode ? (
                <g transform={`translate(${animNode.x}, ${animNode.y})`}>
                  <circle r={10} fill="#4ade80" opacity={0.9} />
                  <circle r={16} fill="none" stroke="#4ade80" strokeWidth={2} opacity={0.5} />
                </g>
              ) : null}
            </svg>

            {!topology.nodes.length ? (
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-2 text-center">
                <Router size={26} className="text-gold-400/70" />
                <p className="text-sm text-slate-400">മുകളിലെ ബട്ടണുകളിൽ നിന്ന് ഉപകരണം ചേർത്ത് തുടങ്ങുക.</p>
              </div>
            ) : null}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <Card className="p-4">
              <p className="mb-2 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-200">
                <Play size={14} className="text-mint-400" /> സിമുലേറ്റഡ് ping
              </p>
              <div className="grid gap-2">
                <select
                  className="mj-input"
                  value={pingSrc}
                  onChange={(event) => setPingSrc(event.target.value)}
                >
                  <option value="">ഉറവിട ഉപകരണം</option>
                  {topology.nodes.map((node) => (
                    <option key={node.id} value={node.id}>
                      {node.name}
                    </option>
                  ))}
                </select>
                <select
                  className="mj-input"
                  value={pingDst}
                  onChange={(event) => setPingDst(event.target.value)}
                >
                  <option value="">ലക്ഷ്യ ഉപകരണം</option>
                  {topology.nodes.map((node) => (
                    <option key={node.id} value={node.id}>
                      {node.name}
                    </option>
                  ))}
                </select>
                <button type="button" className="mj-btn-mint" onClick={runPing}>
                  <Zap size={14} /> പിങ് പ്രവർത്തിപ്പിക്കുക
                </button>
              </div>
              {ping ? (
                <div
                  className={`mt-3 rounded-lg border px-3 py-2 text-xs leading-relaxed ${
                    ping.ok ? 'border-mint-400/40 bg-mint-400/10 text-mint-400' : 'border-red-500/40 bg-red-500/10 text-red-300'
                  }`}
                >
                  <p className="inline-flex items-center gap-1.5 font-semibold">
                    {ping.ok ? <CheckCircle2 size={13} /> : <AlertTriangle size={13} />}
                    {ping.ok ? 'കണക്ഷൻ വിജയം' : 'കണക്ഷൻ പരാജയം'}
                  </p>
                  <p className="mt-1 text-slate-300">{ping.detail}</p>
                  {ping.hops?.length ? (
                    <ol className="mt-2 space-y-1 text-slate-400">
                      {ping.hops.map((hop, index) => (
                        <li key={`${hop.from}-${hop.to}-${index}`}>
                          {index + 1}. {hop.from} → {hop.to} <span className="text-slate-500">({hop.via})</span>
                        </li>
                      ))}
                    </ol>
                  ) : null}
                </div>
              ) : null}
            </Card>

            <Card className="p-4">
              <div className="mb-2 flex items-center justify-between">
                <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-200">
                  <Activity size={14} className="text-gold-400" /> വാലിഡേഷൻ
                </p>
                <button type="button" className="mj-btn-ghost px-2.5 py-1 text-[11px]" onClick={runValidation}>
                  പരിശോധിക്കുക
                </button>
              </div>
              {!checked ? (
                <p className="text-xs text-slate-500">
                  IP, mask, gateway, duplicate വിലാസങ്ങൾ, ഒറ്റപ്പെട്ട ഉപകരണങ്ങൾ എന്നിവ പരിശോധിക്കാൻ ബട്ടൺ ക്ലിക്ക് ചെയ്യുക.
                </p>
              ) : issues.length === 0 ? (
                <p className="text-xs text-mint-400">പ്രശ്നങ്ങളൊന്നും കണ്ടെത്തിയില്ല.</p>
              ) : (
                <ul className="max-h-52 space-y-1.5 overflow-y-auto pr-1">
                  {issues.map((issue, index) => (
                    <li
                      key={`${issue.code}-${index}`}
                      className={`rounded-lg border px-2.5 py-1.5 text-[11px] leading-relaxed ${
                        issue.code === 'isolated'
                          ? 'border-amber-400/30 bg-amber-400/10 text-amber-200'
                          : 'border-red-500/30 bg-red-500/10 text-red-200'
                      }`}
                    >
                      {issue.message}
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </div>
        </div>

        <div className="space-y-3">
          <Card className="p-4">
            <p className="mb-3 text-sm font-semibold text-slate-200">ഉപകരണ കോൺഫിഗറേഷൻ</p>
            {!selected ? (
              <p className="text-xs text-slate-500">
                ഒരു ഉപകരണം ക്ലിക്ക് ചെയ്ത് അതിന്റെ പേര്, IP, mask, gateway, VLAN എന്നിവ എഡിറ്റ് ചെയ്യുക.
              </p>
            ) : (
              <div className="space-y-2.5">
                <label className="block text-[11px] font-medium text-slate-400">
                  പേര്
                  <input
                    className="mj-input mt-1"
                    value={selected.name}
                    onChange={(event) => updateNode(selected.id, { name: event.target.value })}
                  />
                </label>
                <label className="block text-[11px] font-medium text-slate-400">
                  തരം
                  <select
                    className="mj-input mt-1"
                    value={selected.type}
                    onChange={(event) => updateNode(selected.id, { type: event.target.value })}
                  >
                    {DEVICE_TYPES.map((device: { type: string; label: string }) => (
                      <option key={device.type} value={device.type}>
                        {device.label}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block text-[11px] font-medium text-slate-400">
                  IP വിലാസം
                  <input
                    className={`mj-input mt-1 ${selected.ip && !isValidIPv4(selected.ip) ? 'border-red-500/60' : ''}`}
                    placeholder="192.168.1.10"
                    value={selected.ip}
                    onChange={(event) => updateNode(selected.id, { ip: event.target.value })}
                  />
                </label>
                <label className="block text-[11px] font-medium text-slate-400">
                  Subnet mask / prefix
                  <select
                    className="mj-input mt-1"
                    value={String(selected.prefix)}
                    onChange={(event) => updateNode(selected.id, { prefix: Number(event.target.value) })}
                  >
                    {[30, 29, 28, 27, 26, 25, 24, 23, 22, 16, 8].map((prefix) => (
                      <option key={prefix} value={prefix}>
                        /{prefix} (255.255.255.{256 - Math.pow(2, 32 - prefix) >= 0 ? '' : ''}
                        {parsePrefix(prefix) === 24 ? '0' : '0'})
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block text-[11px] font-medium text-slate-400">
                  Default gateway
                  <input
                    className="mj-input mt-1"
                    placeholder="192.168.1.1"
                    value={selected.gateway}
                    onChange={(event) => updateNode(selected.id, { gateway: event.target.value })}
                  />
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <label className="block text-[11px] font-medium text-slate-400">
                    VLAN
                    <input
                      className="mj-input mt-1"
                      type="number"
                      min={1}
                      max={4094}
                      value={selected.vlan}
                      onChange={(event) => updateNode(selected.id, { vlan: Number(event.target.value) || 1 })}
                    />
                  </label>
                  {selected.type === 'firewall' ? (
                    <label className="block text-[11px] font-medium text-slate-400">
                      Policy
                      <select
                        className="mj-input mt-1"
                        value={selected.policy || 'allow'}
                        onChange={(event) => updateNode(selected.id, { policy: event.target.value })}
                      >
                        <option value="allow">allow</option>
                        <option value="deny">deny</option>
                      </select>
                    </label>
                  ) : null}
                </div>
                <div className="flex gap-2 pt-1">
                  <button
                    type="button"
                    className="mj-btn-ghost flex-1 px-2 py-1.5 text-[11px]"
                    onClick={() => {
                      const copy = { ...selected, id: `${selected.id}-copy-${Date.now().toString(36)}`, x: selected.x + 60, y: selected.y + 60, name: `${selected.name}-2` };
                      setTopology((current) => ({ ...current, nodes: [...current.nodes, copy] }));
                    }}
                  >
                    <Copy size={12} /> പകർപ്പ്
                  </button>
                  <button
                    type="button"
                    className="flex-1 rounded-lg border border-red-500/40 bg-red-500/10 px-2 py-1.5 text-[11px] font-semibold text-red-300 transition hover:bg-red-500/20"
                    onClick={() => removeNode(selected.id)}
                  >
                    <Trash2 size={12} className="mr-1 inline" /> നീക്കുക
                  </button>
                </div>
              </div>
            )}
          </Card>

          <Card className="p-4">
            <p className="mb-2 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-200">
              <Save size={14} className="text-gold-400" /> ടോപ്പോളജി സേവ് / ലോഡ്
            </p>
            <input
              className="mj-input"
              value={saveName}
              onChange={(event) => setSaveName(event.target.value)}
              placeholder="ടോപ്പോളജിയുടെ പേര്"
            />
            <p className="mt-1.5 text-[11px] text-slate-500">
              {user ? 'സേവ് ചെയ്ത ടോപ്പോളജികൾ നിങ്ങളുടെ അക്കൗണ്ടിൽ മാത്രം ദൃശ്യമാകും.' : 'സേവ് ചെയ്യാൻ ലോഗിൻ ചെയ്യുക.'}
            </p>
            <div className="mt-3 space-y-2">
              {saved.length === 0 ? (
                <p className="text-[11px] text-slate-500">സേവ് ചെയ്ത ടോപ്പോളജികൾ ഇല്ല.</p>
              ) : (
                saved.map((row) => (
                  <div key={row.id} className="flex items-center justify-between gap-2 rounded-lg border border-ink-700 bg-ink-800/60 px-2.5 py-1.5">
                    <button
                      type="button"
                      className="flex-1 truncate text-left text-xs text-slate-300 hover:text-gold-300"
                      onClick={() => loadTopology(row)}
                    >
                      {row.name}
                    </button>
                    <button
                      type="button"
                      aria-label="നീക്കുക"
                      className="text-slate-500 transition hover:text-red-300"
                      onClick={() => deleteTopology(row)}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                ))
              )}
            </div>
          </Card>

          <Card className="p-4">
            <p className="mb-2 text-sm font-semibold text-slate-200">അടുത്ത ലാബുകൾ</p>
            <div className="space-y-1.5 text-xs">
              <Link to="/terminal" className="flex items-center gap-1.5 text-slate-400 hover:text-gold-300">
                <Unplug size={12} /> വിർച്വൽ ടെർമിനൽ
              </Link>
              <Link to="/packet-lab" className="flex items-center gap-1.5 text-slate-400 hover:text-gold-300">
                <Activity size={12} /> പാക്കറ്റ് അനാലിസിസ്
              </Link>
              <Link to="/device-labs" className="flex items-center gap-1.5 text-slate-400 hover:text-gold-300">
                <Plus size={12} /> യഥാർത്ഥ ഉപകരണ പരിശീലനം
              </Link>
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5">
              <Badge tone="gold">{topology.nodes.length} ഉപകരണം</Badge>
              <Badge tone="mint">{topology.links.length} ലിങ്ക്</Badge>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
