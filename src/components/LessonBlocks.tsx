import type { ReactNode } from 'react';
import { ArrowRight, Cable, Laptop, Router, Server, Shield, Wifi, MonitorSmartphone } from 'lucide-react';

export interface Block {
  t?: string;
  type?: string;
  text?: string;
  items?: string[];
  title?: string;
  headers?: string[];
  rows?: string[][];
  tone?: 'info' | 'warn' | 'success' | 'danger';
  lang?: string;
  code?: string;
  caption?: string;
  data?: unknown;
}

const DIAGRAM_ICONS: Record<string, typeof Laptop> = {
  pc: MonitorSmartphone,
  laptop: Laptop,
  router: Router,
  switch: Cable,
  server: Server,
  firewall: Shield,
  ap: Wifi,
};

function Diagram({ block }: { block: Block }) {
  const data = (block.data || {}) as {
    kind?: string;
    steps?: { label: string; sub?: string }[];
    items?: { label: string; sub?: string }[];
    nodes?: { id: string; label: string; type?: string; x: number; y: number }[];
    links?: [string, string][];
  };
  const kind = data.kind || (block as { kind?: string }).kind || 'flow';

  if (kind === 'topology' && data.nodes?.length) {
    const byId = new Map(data.nodes.map((node) => [node.id, node]));
    return (
      <figure className="mj-card overflow-hidden p-0">
        <div className="border-b border-ink-700/70 px-4 py-2.5 text-xs font-semibold text-slate-300">
          {block.title || 'നെറ്റ്‌വർക്ക് ഡയഗ്രം'}
        </div>
        <div className="relative h-[260px] w-full overflow-hidden bg-ink-950">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
            {(data.links || []).map(([a, b], index) => {
              const from = byId.get(a);
              const to = byId.get(b);
              if (!from || !to) return null;
              return (
                <line
                  key={index}
                  x1={from.x}
                  y1={from.y}
                  x2={to.x}
                  y2={to.y}
                  stroke="#d4af37"
                  strokeOpacity="0.45"
                  strokeWidth="0.5"
                  strokeDasharray="2 1.6"
                  vectorEffect="non-scaling-stroke"
                />
              );
            })}
          </svg>
          {data.nodes.map((node) => {
            const Icon = DIAGRAM_ICONS[node.type || 'pc'] || MonitorSmartphone;
            return (
              <div
                key={node.id}
                className="absolute -translate-x-1/2 -translate-y-1/2 text-center"
                style={{ left: `${node.x}%`, top: `${node.y}%` }}
              >
                <span className="mx-auto grid h-8 w-8 place-items-center rounded-lg border border-gold-400/40 bg-ink-850 text-gold-300">
                  <Icon size={15} />
                </span>
                <span className="mt-1 block text-[10px] text-slate-300">{node.label}</span>
              </div>
            );
          })}
        </div>
        {block.caption ? <figcaption className="px-4 py-2 text-[11px] text-slate-500">{block.caption}</figcaption> : null}
      </figure>
    );
  }

  if (kind === 'layers' && data.items?.length) {
    return (
      <figure className="mj-card p-4">
        <p className="mb-3 text-xs font-semibold text-slate-300">{block.title || 'പാളികൾ'}</p>
        <div className="space-y-1.5">
          {data.items.map((item, index) => (
            <div
              key={item.label}
              className="flex items-center gap-3 rounded-lg border border-ink-700 bg-ink-900/60 px-3 py-2"
              style={{ marginLeft: `${index * 8}px` }}
            >
              <span className="grid h-6 w-6 shrink-0 place-items-center rounded-md bg-gold-400/15 text-[11px] font-bold text-gold-300">
                {data.items!.length - index}
              </span>
              <span className="text-xs font-semibold text-slate-200">{item.label}</span>
              {item.sub ? <span className="text-[11px] text-slate-500">{item.sub}</span> : null}
            </div>
          ))}
        </div>
        {block.caption ? <figcaption className="mt-3 text-[11px] text-slate-500">{block.caption}</figcaption> : null}
      </figure>
    );
  }

  return (
    <figure className="mj-card p-4">
      <p className="mb-3 text-xs font-semibold text-slate-300">{block.title || 'പ്രവാഹം'}</p>
      <div className="flex flex-wrap items-center gap-2">
        {(data.steps || data.items || []).map((step, index, all) => (
          <span key={step.label} className="flex items-center gap-2">
            <span className="rounded-lg border border-ink-600 bg-ink-900/70 px-2.5 py-1.5 text-center">
              <span className="block text-[11px] font-semibold text-slate-200">{step.label}</span>
              {step.sub ? <span className="block text-[10px] text-slate-500">{step.sub}</span> : null}
            </span>
            {index < all.length - 1 ? <ArrowRight size={13} className="text-gold-400/70" /> : null}
          </span>
        ))}
      </div>
      {block.caption ? <figcaption className="mt-3 text-[11px] text-slate-500">{block.caption}</figcaption> : null}
    </figure>
  );
}

export function renderBlock(block: Block, index: number): ReactNode {
  const type = block.t || block.type || 'p';
  switch (type) {
    case 'h':
      return (
        <h3 key={index} className="mt-8 mb-2 border-l-2 border-gold-400 pl-3 text-lg font-bold text-slate-100">
          {block.text}
        </h3>
      );
    case 'list':
      return (
        <ul key={index} className="my-3 space-y-1.5">
          {(block.items || []).map((item, itemIndex) => (
            <li key={itemIndex} className="flex gap-2.5 text-[14.5px] leading-relaxed text-slate-300">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gold-400/80" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      );
    case 'code':
      return (
        <div key={index} className="my-4 overflow-hidden rounded-xl border border-ink-700 bg-ink-950">
          <div className="flex items-center justify-between border-b border-ink-700/70 px-3 py-1.5">
            <span className="text-[10px] uppercase tracking-wider text-slate-500">{block.lang || 'terminal'}</span>
          </div>
          <pre className="mj-scroll-x overflow-x-auto p-3.5 text-[12.5px] leading-relaxed text-mint-400">
            <code>{block.code || block.text}</code>
          </pre>
        </div>
      );
    case 'table':
      return (
        <div key={index} className="mj-scroll-x my-4 overflow-x-auto rounded-xl border border-ink-700">
          <table className="w-full min-w-[420px] text-left text-[13px]">
            <thead className="bg-ink-850">
              <tr>
                {(block.headers || []).map((header) => (
                  <th key={header} className="px-3 py-2 font-semibold text-gold-300">
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {(block.rows || []).map((row, rowIndex) => (
                <tr key={rowIndex} className="border-t border-ink-700/70">
                  {row.map((cell, cellIndex) => (
                    <td key={cellIndex} className="px-3 py-2 align-top text-slate-300">
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case 'callout': {
      const tones: Record<string, string> = {
        info: 'border-gold-400/30 bg-gold-400/[0.06]',
        warn: 'border-amber-400/30 bg-amber-400/[0.06]',
        success: 'border-mint-400/30 bg-mint-400/[0.06]',
        danger: 'border-red-500/30 bg-red-500/[0.06]',
      };
      return (
        <div key={index} className={`my-4 rounded-xl border px-4 py-3 ${tones[block.tone || 'info']}`}>
          {block.title ? <p className="mb-1 text-sm font-semibold text-slate-100">{block.title}</p> : null}
          <p className="text-[13.5px] leading-relaxed text-slate-300">{block.text}</p>
        </div>
      );
    }
    case 'steps':
      return (
        <div key={index} className="my-4 rounded-xl border border-ink-700 bg-ink-900/40 p-4">
          {block.title ? <p className="mb-2.5 text-sm font-semibold text-slate-100">{block.title}</p> : null}
          <ol className="space-y-2">
            {(block.items || []).map((item, itemIndex) => (
              <li key={itemIndex} className="flex gap-2.5 text-[13.5px] leading-relaxed text-slate-300">
                <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-gold-400/15 text-[10px] font-bold text-gold-300">
                  {itemIndex + 1}
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ol>
        </div>
      );
    case 'diagram':
      return <div key={index} className="my-5"><Diagram block={block} /></div>;
    default:
      return (
        <p key={index} className="my-3 text-[14.5px] leading-[1.85] text-slate-300">
          {block.text}
        </p>
      );
  }
}

export function LessonBody({ content }: { content: unknown }) {
  const blocks = Array.isArray(content) ? (content as Block[]) : [];
  if (!blocks.length) {
    return <p className="text-sm text-slate-400">ഈ പാഠത്തിന്റെ ഉള്ളടക്കം ലഭ്യമല്ല.</p>;
  }
  return <div className="mj-prose">{blocks.map((block, index) => renderBlock(block, index))}</div>;
}
