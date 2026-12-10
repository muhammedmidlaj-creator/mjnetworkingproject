import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { AlertTriangle, CheckCircle2, Info, Loader2, X } from 'lucide-react';

/* --------------------------------- toasts -------------------------------- */

type ToastTone = 'success' | 'error' | 'info';
interface Toast {
  id: number;
  message: string;
  tone: ToastTone;
}

const ToastContext = createContext<{ push: (message: string, tone?: ToastTone) => void } | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const push = useCallback((message: string, tone: ToastTone = 'info') => {
    const id = Date.now() + Math.random();
    setToasts((current) => [...current, { id, message, tone }]);
    window.setTimeout(() => {
      setToasts((current) => current.filter((toast) => toast.id !== id));
    }, 4200);
  }, []);

  const value = useMemo(() => ({ push }), [push]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-20 z-[60] flex flex-col items-center gap-2 px-4 sm:bottom-6 sm:right-6 sm:left-auto sm:items-end">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            role="status"
            className={`pointer-events-auto flex w-full max-w-sm items-start gap-2.5 rounded-xl border px-3.5 py-3 text-sm shadow-2xl backdrop-blur ${
              toast.tone === 'success'
                ? 'border-mint-400/40 bg-ink-800/95 text-mint-400'
                : toast.tone === 'error'
                  ? 'border-red-500/40 bg-ink-800/95 text-red-300'
                  : 'border-gold-400/40 bg-ink-800/95 text-gold-300'
            }`}
          >
            {toast.tone === 'success' ? (
              <CheckCircle2 size={17} className="mt-0.5 shrink-0" />
            ) : toast.tone === 'error' ? (
              <AlertTriangle size={17} className="mt-0.5 shrink-0" />
            ) : (
              <Info size={17} className="mt-0.5 shrink-0" />
            )}
            <span className="flex-1 leading-relaxed text-slate-200">{toast.message}</span>
            <button
              type="button"
              onClick={() => setToasts((current) => current.filter((item) => item.id !== toast.id))}
              className="text-slate-500 transition hover:text-slate-200"
              aria-label="അടയ്ക്കുക"
            >
              <X size={15} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast must be used inside ToastProvider');
  return context.push;
}

/* --------------------------------- layout -------------------------------- */

export function PageHeader({
  eyebrow,
  title,
  subtitle,
  actions,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow ? (
          <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-gold-400">{eyebrow}</p>
        ) : null}
        <h1 className="text-2xl font-bold sm:text-[28px]">{title}</h1>
        {subtitle ? <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-400">{subtitle}</p> : null}
      </div>
      {actions ? <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  );
}

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`mj-card p-5 ${className}`}>{children}</div>;
}

export function Stat({
  label,
  value,
  hint,
  icon,
  tone = 'gold',
}: {
  label: string;
  value: ReactNode;
  hint?: string;
  icon?: ReactNode;
  tone?: 'gold' | 'mint' | 'plain';
}) {
  return (
    <div className="mj-card mj-card-hover p-4">
      <div className="flex items-start justify-between gap-2">
        <p className="text-xs font-medium text-slate-400">{label}</p>
        {icon ? (
          <span
            className={
              tone === 'mint' ? 'text-mint-400' : tone === 'gold' ? 'text-gold-400' : 'text-slate-400'
            }
          >
            {icon}
          </span>
        ) : null}
      </div>
      <p className="mj-num mt-2 text-2xl font-bold text-slate-100">{value}</p>
      {hint ? <p className="mt-1 text-[11px] text-slate-500">{hint}</p> : null}
    </div>
  );
}

export function Progress({ value, tone = 'gold' }: { value: number; tone?: 'gold' | 'mint' }) {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <div
      className="h-1.5 w-full overflow-hidden rounded-full bg-ink-700"
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className={`h-full rounded-full transition-all duration-500 ${tone === 'mint' ? 'bg-mint-400' : 'bg-gold-400'}`}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}

export function Badge({
  children,
  tone = 'plain',
}: {
  children: ReactNode;
  tone?: 'gold' | 'mint' | 'plain' | 'danger' | 'rose' | 'slate' | 'red';
}) {
  const tones: Record<string, string> = {
    gold: 'border-gold-400/40 bg-gold-400/10 text-gold-300',
    mint: 'border-mint-400/40 bg-mint-400/10 text-mint-400',
    danger: 'border-red-500/40 bg-red-500/10 text-red-300',
    red: 'border-red-500/40 bg-red-500/10 text-red-300',
    rose: 'border-rose-500/40 bg-rose-500/10 text-rose-300',
    slate: 'border-ink-600 bg-ink-800/70 text-slate-300',
    plain: 'border-ink-600 bg-ink-800/70 text-slate-300',
  };
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${tones[tone]}`}>
      {children}
    </span>
  );
}

export function Spinner({ label = 'ലോഡ് ചെയ്യുന്നു…' }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-2.5 py-14 text-sm text-slate-400">
      <Loader2 size={18} className="animate-spin text-gold-400" />
      {label}
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
  icon,
}: {
  title: string;
  description: string;
  action?: ReactNode;
  icon?: ReactNode;
}) {
  return (
    <div className="mj-card flex flex-col items-center gap-2 px-6 py-12 text-center">
      <div className="mb-1 text-gold-400/80">{icon}</div>
      <p className="text-base font-semibold text-slate-100">{title}</p>
      <p className="max-w-md text-sm leading-relaxed text-slate-400">{description}</p>
      {action ? <div className="mt-3">{action}</div> : null}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="mj-card flex flex-col items-center gap-2 px-6 py-10 text-center">
      <AlertTriangle className="text-red-400" size={22} />
      <p className="text-sm text-slate-300">{message}</p>
      {onRetry ? (
        <button type="button" className="mj-btn-ghost mt-2" onClick={onRetry}>
          വീണ്ടും ശ്രമിക്കുക
        </button>
      ) : null}
    </div>
  );
}

export function Tabs<T extends string>({
  tabs,
  active,
  onChange,
}: {
  tabs: { id?: T; key?: T; label: string; count?: number }[];
  active: T;
  onChange: (id: T) => void;
}) {
  return (
    <div className="mj-scroll-x mb-5 flex gap-1.5 overflow-x-auto rounded-xl border border-ink-700 bg-ink-900/60 p-1.5">
      {tabs.map((tab) => {
        const id = (tab.id ?? tab.key) as T;
        return (
        <button
          key={id}
          type="button"
          onClick={() => onChange(id)}
          className={`shrink-0 rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
            active === id ? 'bg-gold-400 text-ink-950' : 'text-slate-400 hover:bg-ink-800 hover:text-slate-200'
          }`}
        >
          {tab.label}
          {typeof tab.count === 'number' ? <span className="ml-1.5 opacity-70">({tab.count})</span> : null}
        </button>
        );
      })}
    </div>
  );
}

export function Callout({
  tone = 'info',
  title,
  children,
}: {
  tone?: 'info' | 'warn' | 'success' | 'danger';
  title?: string;
  children: ReactNode;
}) {
  const styles: Record<string, string> = {
    info: 'border-gold-400/30 bg-gold-400/[0.06] text-slate-200',
    warn: 'border-amber-400/30 bg-amber-400/[0.06] text-slate-200',
    success: 'border-mint-400/30 bg-mint-400/[0.06] text-slate-200',
    danger: 'border-red-500/30 bg-red-500/[0.06] text-slate-200',
  };
  return (
    <div className={`rounded-xl border px-4 py-3 text-sm leading-relaxed ${styles[tone]}`}>
      {title ? <p className="mb-1 font-semibold text-slate-100">{title}</p> : null}
      {children}
    </div>
  );
}

export function Modal({
  open,
  title,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-0 backdrop-blur-sm sm:items-center sm:p-4">
      <div className="w-full max-w-lg rounded-t-2xl border border-ink-700 bg-ink-850 p-5 sm:rounded-2xl">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h3 className="text-base font-semibold">{title}</h3>
          <button type="button" onClick={onClose} className="text-slate-500 hover:text-slate-200" aria-label="അടയ്ക്കുക">
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
