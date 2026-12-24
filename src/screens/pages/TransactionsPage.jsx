import { useMemo, useState } from 'react';
import { CategoryIcon, PngIcon } from '../../components/ui';
import { resolveTxMerchant } from '../../lib/merchants';
import { fmtCurrency, fullDate, dayKey } from '../../lib/format';
import { txTHB } from '../../lib/calc';
import { EmptyBlock, Kpi, PageShell, Seg, useLedger } from './PageKit';

function TxLine({ tx, cats, wallets, openTx, hideBalance }) {
  const isTransfer = tx.type === 'transfer';
  const cat = cats.find((c) => c.id === tx.categoryId) || null;
  const wallet = wallets.find((w) => w.id === tx.walletId) || null;
  const toWallet = tx.toWalletId ? wallets.find((w) => w.id === tx.toWalletId) || null : null;
  const merchant = resolveTxMerchant(tx);
  const title = isTransfer
    ? `${wallet?.name || 'ต้นทาง'} → ${toWallet?.name || 'ปลายทาง'}`
    : tx.note || merchant?.name || cat?.name || 'ไม่ระบุรายละเอียด';
  const sub = [
    isTransfer ? 'โอนระหว่างบัญชี' : cat?.name,
    isTransfer ? null : wallet?.name,
    tx.reference ? `#${tx.reference}` : null,
  ]
    .filter(Boolean)
    .join(' · ');
  const tone = tx.type === 'income' ? 'income' : tx.type === 'expense' ? 'expense' : '';
  return (
    <button type="button" className="pg-row pg-row--btn" onClick={() => openTx(tx)}>
      <CategoryIcon cat={cat} transfer={isTransfer} size={44} />
      <span className="pg-row-main">
        <span className="pg-row-title">{title}</span>
        <span className="pg-row-sub">{sub}</span>
      </span>
      <span className={`pg-row-val ${tone}`}>
        {hideBalance ? '••••' : `${tx.type === 'income' ? '+' : tx.type === 'expense' ? '−' : ''}${fmtCurrency(tx.amount, tx.currency)}`}
      </span>
    </button>
  );
}

const TYPE_OPTIONS = [
  { value: 'all', label: 'ทั้งหมด' },
  { value: 'income', label: 'รายรับ', tone: 'income' },
  { value: 'expense', label: 'รายจ่าย', tone: 'expense' },
  { value: 'transfer', label: 'โอน' },
];

const RANGE_OPTIONS = [
  { value: 'month', label: 'เดือนนี้' },
  { value: '3m', label: '3 เดือน' },
  { value: 'year', label: 'ปีนี้' },
  { value: 'all', label: 'ทั้งหมด' },
];

function rangeStart(range) {
  const now = new Date();
  if (range === 'month') return new Date(now.getFullYear(), now.getMonth(), 1);
  if (range === '3m') return new Date(now.getFullYear(), now.getMonth() - 2, 1);
  if (range === 'year') return new Date(now.getFullYear(), 0, 1);
  return null;
}

export default function TransactionsPage({ onBack, go, openTx }) {
  const { txs, cats, wallets, fxMap, money, settings } = useLedger();
  const [q, setQ] = useState('');
  const [type, setType] = useState('all');
  const [range, setRange] = useState('month');
  const [catId, setCatId] = useState('all');

  const inRange = useMemo(() => {
    const start = rangeStart(range);
    if (!start) return txs;
    return txs.filter((t) => new Date(t.date) >= start);
  }, [txs, range]);

  const catChips = useMemo(() => {
    const counts = new Map();
    for (const t of inRange) {
      if (!t.categoryId || t.type === 'transfer') continue;
      counts.set(t.categoryId, (counts.get(t.categoryId) || 0) + 1);
    }
    const list = [...counts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([id, n]) => ({ id, n, name: cats.find((c) => c.id === id)?.name || 'ไม่ระบุหมวด' }));
    return list;
  }, [inRange, cats]);

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return inRange.filter((t) => {
      if (type !== 'all' && t.type !== type) return false;
      if (catId !== 'all' && t.categoryId !== catId) return false;
      if (!needle) return true;
      const cat = cats.find((c) => c.id === t.categoryId);
      const w = wallets.find((x) => x.id === t.walletId);
      const merchant = resolveTxMerchant(t);
      return [
        t.note,
        t.reference,
        merchant?.name,
        cat?.name,
        w?.name,
        ...(t.tags || []),
        String(t.amount),
      ].some((v) => v != null && String(v).toLowerCase().includes(needle));
    });
  }, [inRange, type, catId, q, cats, wallets]);

  const totals = useMemo(() => {
    let income = 0;
    let expense = 0;
    for (const t of filtered) {
      if (t.type === 'income') income += txTHB(t, fxMap);
      else if (t.type === 'expense') expense += txTHB(t, fxMap);
    }
    return { income, expense, net: income - expense };
  }, [filtered, fxMap]);

  const groups = useMemo(() => {
    const map = new Map();
    for (const t of filtered) {
      const key = dayKey(t.date);
      if (!map.has(key)) map.set(key, { key, date: t.date, items: [], net: 0 });
      const g = map.get(key);
      g.items.push(t);
      if (t.type === 'income') g.net += txTHB(t, fxMap);
      else if (t.type === 'expense') g.net -= txTHB(t, fxMap);
    }
    return [...map.values()];
  }, [filtered, fxMap]);

  const hasAnyFilter = q.trim() || type !== 'all' || catId !== 'all';

  return (
    <PageShell
      onBack={onBack}
      eyebrow="Transaction Ledger"
      title="รายการธุรกรรม"
      subtitle="ค้นหาและกรองประวัติรายรับรายจ่ายทั้งหมดของคุณ"
      icon="nav-list-on"
      tone="cyan"
    >
      <div className="pg-search">
        <span className="pg-search-ic" aria-hidden="true">
          <PngIcon name="search" size={19} />
        </span>
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="ค้นหาโน้ต หมวด บัญชี เลขอ้างอิง หรือจำนวนเงิน"
          aria-label="ค้นหารายการธุรกรรม"
        />
        {q && (
          <button type="button" className="pg-search-clear" onClick={() => setQ('')} aria-label="ล้างคำค้นหา">
            <PngIcon name="x" size={16} />
          </button>
        )}
      </div>

      <Seg options={TYPE_OPTIONS} value={type} onChange={setType} ariaLabel="กรองตามประเภทรายการ" />
      <Seg options={RANGE_OPTIONS} value={range} onChange={(v) => { setRange(v); setCatId('all'); }} ariaLabel="กรองตามช่วงเวลา" />

      {catChips.length > 0 && (
        <div className="pg-chips" role="group" aria-label="กรองตามหมวดหมู่">
          <button type="button" className={`pg-chip pg-chip--sm ${catId === 'all' ? 'on' : ''}`} onClick={() => setCatId('all')}>
            ทุกหมวด
          </button>
          {catChips.map((c) => (
            <button
              key={c.id}
              type="button"
              className={`pg-chip pg-chip--sm ${catId === c.id ? 'on' : ''}`}
              onClick={() => setCatId(catId === c.id ? 'all' : c.id)}
            >
              {c.name}
              <span className="pg-count">{c.n}</span>
            </button>
          ))}
        </div>
      )}

      <section className="pg-kpis" aria-label="สรุปยอดตามตัวกรอง">
        <Kpi label="รายรับ" value={money(totals.income)} tone="income" hint={`${filtered.length} รายการที่กรองอยู่`} />
        <Kpi label="รายจ่าย" value={money(totals.expense)} tone="expense" />
        <Kpi label="สุทธิ" value={money(totals.net)} tone={totals.net >= 0 ? 'accent' : 'expense'} />
      </section>

      {groups.length === 0 ? (
        <EmptyBlock
          icon="empty-no-transactions"
          title={hasAnyFilter ? 'ไม่พบรายการที่ตรงเงื่อนไข' : 'ยังไม่มีรายการในช่วงนี้'}
          body={
            hasAnyFilter
              ? 'ลองล้างตัวกรองหรือค้นหาด้วยคำอื่น ระบบค้นหาจากโน้ต หมวด บัญชี และจำนวนเงิน'
              : 'เปลี่ยนช่วงเวลาเป็น “ทั้งหมด” เพื่อดูประวัติย้อนหลัง หรือกลับไปบันทึกรายการใหม่จากหน้าหลัก'
          }
        >
          <div className="pg-empty-actions">
            {hasAnyFilter ? (
              <button
                type="button"
                className="pg-action"
                onClick={() => { setQ(''); setType('all'); setCatId('all'); }}
              >
                ล้างตัวกรองทั้งหมด
              </button>
            ) : (
              <button type="button" className="pg-action" onClick={() => setRange('all')}>
                ดูประวัติทั้งหมด
              </button>
            )}
            <button type="button" className="pg-action primary" onClick={() => go('/summary')}>
              กลับไปแดชบอร์ดสรุป
            </button>
          </div>
        </EmptyBlock>
      ) : (
        groups.map((g) => (
          <section className="pg-section" key={g.key} aria-label={fullDate(g.date, settings.yearFormat)}>
            <div className="pg-day-head">
              <b>{fullDate(g.date, settings.yearFormat)}</b>
              <span className={g.net >= 0 ? 'income' : 'expense'}>
                {g.net >= 0 ? '+' : '−'}
                {money(Math.abs(g.net))}
              </span>
            </div>
            <div className="pg-card pg-card--tight">
              <div className="pg-list">
                {g.items.map((t) => (
                  <TxLine key={t.id} tx={t} cats={cats} wallets={wallets} openTx={openTx} hideBalance={settings.hideBalance} />
                ))}
              </div>
            </div>
          </section>
        ))
      )}
    </PageShell>
  );
}
