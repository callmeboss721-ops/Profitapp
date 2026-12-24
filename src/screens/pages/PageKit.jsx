import { useMemo } from 'react';
import { useStore } from '../../lib/store';
import { fmtCurrency, HIDDEN, round2, TH_MONTHS_SHORT } from '../../lib/format';
import { scopeBalance, txTHB } from '../../lib/calc';
import { Menu26Icon, PngIcon } from '../../components/ui';

export const FALLBACK_FX = { THB: 1, USD: 34.5, USDT: 34.5, EUR: 37.5, GBP: 44, JPY: 0.23, CNY: 4.8 };

export const CURRENCY_OPTIONS = [
  { code: 'THB', symbol: '฿', label: 'บาทไทย' },
  { code: 'USD', symbol: '$', label: 'ดอลลาร์สหรัฐ' },
  { code: 'USDT', symbol: '₮', label: 'Tether USDT' },
  { code: 'EUR', symbol: '€', label: 'ยูโร' },
  { code: 'GBP', symbol: '£', label: 'ปอนด์อังกฤษ' },
  { code: 'JPY', symbol: '¥', label: 'เยนญี่ปุ่น' },
];

/** Formats THB-based amounts in the user's preferred display currency. */
export function useMoney() {
  const { settings, fxMap } = useStore();
  const code = settings?.baseCurrency || 'THB';
  const rate = code === 'THB' ? 1 : Number(fxMap?.[code] ?? FALLBACK_FX[code]) || 1;
  const hide = Boolean(settings?.hideBalance);
  const money = (thb, opts = {}) => {
    if (opts.hide ?? hide) return HIDDEN;
    return fmtCurrency((Number(thb) || 0) / rate, code);
  };
  const signed = (thb, opts = {}) => {
    const v = (Number(thb) || 0) / rate;
    if (opts.hide ?? hide) return HIDDEN;
    return `${v < 0 ? '−' : '+'}${fmtCurrency(Math.abs(v), code)}`;
  };
  return { code, rate, money, signed, hide };
}

export function compactNum(n) {
  const a = Math.abs(Number(n) || 0);
  if (a >= 1e6) return (a / 1e6).toFixed(a >= 1e7 ? 0 : 1).replace(/\.0$/, '') + 'M';
  if (a >= 1e3) return (a / 1e3).toFixed(a >= 1e4 ? 0 : 1).replace(/\.0$/, '') + 'k';
  return String(Math.round(a));
}

export function PageShell({ icon, eyebrow, title, subtitle, onBack, tone = 'gold', children }) {
  return (
    <main className="pg-screen">
      <header className="pg-top">
        <button type="button" className="pg-back" onClick={onBack} aria-label="กลับหน้าหลัก">
          <PngIcon name="chevron-left" size={20} />
        </button>
        <div className="pg-top-id">
          <span className="pg-eyebrow">{eyebrow}</span>
          <h1 className="pg-title">{title}</h1>
          {subtitle && <p className="pg-sub">{subtitle}</p>}
        </div>
        {icon && (
          <span className={`pg-medal v-${tone}`} aria-hidden="true">
            <Menu26Icon name={icon} size={46} />
          </span>
        )}
      </header>
      {children}
    </main>
  );
}

export function Seg({ options, value, onChange, ariaLabel }) {
  return (
    <div className="pg-seg" role="tablist" aria-label={ariaLabel}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="tab"
          aria-selected={value === o.value}
          className={`${value === o.value ? 'on' : ''} ${o.tone ? `t-${o.tone}` : ''}`.trim()}
          onClick={() => onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function SectionHead({ title, icon, count, action }) {
  return (
    <div className="pg-sec-head">
      <h2 className="pg-sec-title">
        {icon && <Menu26Icon name={icon} size={24} />}
        <span>{title}</span>
        {count != null && <span className="pg-count">{count}</span>}
      </h2>
      {action}
    </div>
  );
}

export function Kpi({ label, value, tone = '', hint, big = false }) {
  return (
    <div className={`pg-kpi ${big ? 'pg-kpi--big' : ''}`}>
      <span className="pg-kpi-label">{label}</span>
      <span className={`pg-kpi-val ${tone}`}>{value}</span>
      {hint && <span className="pg-kpi-hint">{hint}</span>}
    </div>
  );
}

export function ProgressBar({ pct, color, label }) {
  const w = Math.max(0, Math.min(100, Number(pct) || 0));
  return (
    <div className="pg-progress" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(w)} aria-label={label || 'ความคืบหน้า'}>
      <i style={{ width: `${w}%`, background: color || undefined }} />
    </div>
  );
}

export function EmptyBlock({ icon, title, body, children }) {
  return (
    <div className="pg-empty">
      <span className="pg-empty-orb">{icon && <Menu26Icon name={icon} size={52} />}</span>
      <h3>{title}</h3>
      {body && <p>{body}</p>}
      {children}
    </div>
  );
}

export function MonthStepper({ label, onPrev, onNext, disabledNext = false, caption }) {
  return (
    <div className="pg-stepper">
      <button type="button" className="pg-step-btn" onClick={onPrev} aria-label="ช่วงก่อนหน้า">
        <PngIcon name="chevron-left" size={18} />
      </button>
      <div className="pg-step-id">
        <strong>{label}</strong>
        {caption && <span>{caption}</span>}
      </div>
      <button type="button" className="pg-step-btn" onClick={onNext} disabled={disabledNext} aria-label="ช่วงถัดไป">
        <PngIcon name="chevron-right" size={18} />
      </button>
    </div>
  );
}

function smoothPath(pts) {
  if (pts.length < 2) return '';
  let d = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i];
    const p1 = pts[i + 1];
    const mx = (p0.x + p1.x) / 2;
    d += ` C ${mx} ${p0.y}, ${mx} ${p1.y}, ${p1.x} ${p1.y}`;
  }
  return d;
}

/** Gold area line for balance / net-worth trajectories. */
export function BalanceArea({ points, height = 96 }) {
  if (!points?.length) return null;
  const W = 340;
  const H = height;
  const P = { l: 6, r: 6, t: 12, b: 8 };
  const vals = points.map((p) => p.value);
  const min = Math.min(...vals);
  const max = Math.max(...vals);
  const span = max - min || Math.max(1, Math.abs(max) || 1);
  const x = (i) => P.l + (points.length === 1 ? (W - P.l - P.r) / 2 : (i * (W - P.l - P.r)) / (points.length - 1));
  const y = (v) => P.t + (1 - (v - min) / span) * (H - P.t - P.b);
  const pts = points.map((p, i) => ({ x: x(i), y: y(p.value) }));
  const line = smoothPath(pts);
  const area = `${line} L ${pts[pts.length - 1].x} ${H - P.b} L ${pts[0].x} ${H - P.b} Z`;
  const last = pts[pts.length - 1];
  return (
    <svg className="pg-chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="กราฟแนวโน้มยอดคงเหลือ">
      <defs>
        <linearGradient id="pgAreaGold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.34" />
          <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill="url(#pgAreaGold)" />
      <path d={line} fill="none" stroke="var(--accent-2)" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx={last.x} cy={last.y} r="4.5" fill="var(--accent-2)" stroke="var(--surface)" strokeWidth="2" />
      {points.map((p, i) => {
        if (points.length >= 5 && i === points.length - 2) return null;
        return (
        <text
          key={i}
          x={x(i)}
          y={H - 0.5}
          textAnchor={i === 0 ? 'start' : i === points.length - 1 ? 'end' : 'middle'}
          fontSize="10.5"
          fill={i === points.length - 1 ? 'var(--accent-2)' : 'var(--text-3)'}
          fontWeight={i === points.length - 1 ? 700 : 500}
        >
          {p.label}
        </text>
        );
      })}
    </svg>
  );
}

/** Grouped income/expense bars with a net cashflow line. */
export function TrendChart({ series, height = 208 }) {
  if (!series?.length) return null;
  const W = 340;
  const H = height;
  const P = { l: 34, r: 8, t: 18, b: 28 };
  const max = Math.max(1, ...series.flatMap((m) => [m.income || 0, m.expense || 0, m.net || 0]));
  const min = Math.min(0, ...series.map((m) => m.net || 0));
  const span = max - min || 1;
  const y = (v) => P.t + (1 - (v - min) / span) * (H - P.t - P.b);
  const slot = (W - P.l - P.r) / series.length;
  const bw = Math.min(11, Math.max(5, slot / 3.2));
  const linePts = series.map((m, i) => ({ x: P.l + slot * i + slot / 2, y: y(m.net || 0) }));
  const line = linePts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  const grid = [0, 0.5, 1].map((f) => min + span * f);

  return (
    <svg className="pg-chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="กราฟรายรับ รายจ่าย และกระแสเงินสดสุทธิ">
      <defs>
        <linearGradient id="pgBarIn" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--income)" stopOpacity="1" />
          <stop offset="100%" stopColor="var(--income)" stopOpacity="0.45" />
        </linearGradient>
        <linearGradient id="pgBarOut" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--expense)" stopOpacity="1" />
          <stop offset="100%" stopColor="var(--expense)" stopOpacity="0.45" />
        </linearGradient>
      </defs>
      {grid.map((g, i) => (
        <g key={i}>
          <line x1={P.l} x2={W - P.r} y1={y(g)} y2={y(g)} stroke="var(--line-2)" strokeDasharray={i === 0 ? undefined : '3 4'} />
          <text x={P.l - 6} y={y(g) + 3.5} textAnchor="end" fontSize="10" fill="var(--text-3)">
            {g < 0 ? `−${compactNum(g)}` : compactNum(g)}
          </text>
        </g>
      ))}
      <line x1={P.l} x2={W - P.r} y1={y(0)} y2={y(0)} stroke="var(--line)" />
      {series.map((m, i) => {
        const cx = P.l + slot * i + slot / 2;
        const yi = y(m.income || 0);
        const ye = y(m.expense || 0);
        const y0 = y(0);
        return (
          <g key={i}>
            <rect x={cx - bw - 1.5} y={yi} width={bw} height={Math.max(1, y0 - yi)} rx={bw / 2} fill="url(#pgBarIn)" />
            <rect x={cx + 1.5} y={ye} width={bw} height={Math.max(1, y0 - ye)} rx={bw / 2} fill="url(#pgBarOut)" />
            <text x={cx} y={H - 8} textAnchor="middle" fontSize="11" fill="var(--text-3)" fontWeight="500">
              {m.label}
            </text>
          </g>
        );
      })}
      <path d={line} fill="none" stroke="var(--accent-2)" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
      {linePts.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r="3" fill="var(--accent-2)" stroke="var(--surface)" strokeWidth="1.5" />
      ))}
    </svg>
  );
}

export function ChartLegend() {
  return (
    <div className="pg-legend">
      <span>
        <i style={{ background: 'var(--income)' }} />
        รายรับ
      </span>
      <span>
        <i style={{ background: 'var(--expense)' }} />
        รายจ่าย
      </span>
      <span>
        <i style={{ background: 'var(--accent-2)' }} />
        สุทธิ
      </span>
    </div>
  );
}

export function SelectField({ id, label, value, onChange, children }) {
  return (
    <div className="field">
      {label && (
        <label className="label" htmlFor={id}>
          {label}
        </label>
      )}
      <div className="pg-select-wrap">
        <select id={id} className="pg-select" value={value} onChange={(e) => onChange(e.target.value)}>
          {children}
        </select>
        <span className="pg-select-ic" aria-hidden="true">
          <PngIcon name="chevron-down" size={15} />
        </span>
      </div>
    </div>
  );
}

/** Glowing arc gauge — the "uu" ring. `pct` 0..100 fills the arc clockwise from 12 o'clock. */
export function RingGauge({ pct, size = 152, stroke = 12, tone = 'gold', children, label }) {
  const r = (size - stroke) / 2 - 2;
  const c = 2 * Math.PI * r;
  const frac = Math.max(0, Math.min(1, (Number(pct) || 0) / 100));
  const gid = `pgRing-${tone}`;
  const stops = {
    gold: ['var(--accent-2)', 'var(--accent-3)'],
    income: ['var(--income)', 'var(--accent-3)'],
    expense: ['var(--expense)', 'var(--accent-2)'],
  }[tone] || ['var(--accent-2)', 'var(--accent-3)'];
  return (
    <div className="pg-gauge" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={label || 'สัดส่วน'} style={{ display: 'block' }}>
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={stops[0]} />
            <stop offset="100%" stopColor={stops[1]} />
          </linearGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--bg-2)" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={`url(#${gid})`}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${c * frac} ${c}`}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>
      <div className="pg-gauge-center">{children}</div>
    </div>
  );
}

/** Shared read model for the routed pages: balances, monthly series and money formatting. */
export function useLedger() {
  const { activeTx, activeWallets, categories, fxMap, settings } = useStore();
  const moneyKit = useMoney();
  const cats = useMemo(() => (categories || []).filter((c) => !c.deletedAt), [categories]);
  const txs = useMemo(
    () => [...(activeTx || [])].sort((a, b) => String(b.date).localeCompare(String(a.date))),
    [activeTx],
  );
  const totalTHB = useMemo(() => scopeBalance(activeWallets || [], txs, null, fxMap), [activeWallets, txs, fxMap]);

  const months = useMemo(() => {
    const now = new Date();
    const out = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const y = d.getFullYear();
      const m = d.getMonth();
      let income = 0;
      let expense = 0;
      for (const t of txs) {
        const td = new Date(t.date);
        if (td.getFullYear() !== y || td.getMonth() !== m) continue;
        if (t.type === 'income') income += txTHB(t, fxMap);
        else if (t.type === 'expense') expense += txTHB(t, fxMap);
        else if (t.type === 'transfer' && t.fee > 0) {
          expense += Number(t.fee) * (t.currency && t.currency !== 'THB' ? Number(t.fxRate || fxMap[t.currency] || 1) : 1);
        }
      }
      out.push({
        y,
        m,
        label: TH_MONTHS_SHORT[m],
        income: round2(income),
        expense: round2(expense),
        net: round2(income - expense),
      });
    }
    return out;
  }, [txs, fxMap]);

  const balanceSeries = useMemo(
    () =>
      months.map((mm) => ({
        label: mm.label,
        value: scopeBalance(activeWallets || [], txs, new Date(mm.y, mm.m + 1, 1), fxMap),
      })),
    [months, activeWallets, txs, fxMap],
  );

  return { ...moneyKit, txs, wallets: activeWallets || [], cats, fxMap, settings, totalTHB, months, balanceSeries };
}

export { round2 };
