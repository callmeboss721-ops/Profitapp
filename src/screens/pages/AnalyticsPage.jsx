import { useMemo, useState } from 'react';
import { CategoryIcon } from '../../components/ui';
import { TH_MONTHS, monthLabel, round2 } from '../../lib/format';
import { txTHB } from '../../lib/calc';
import {
  ChartLegend,
  EmptyBlock,
  Kpi,
  MonthStepper,
  PageShell,
  ProgressBar,
  RingGauge,
  SectionHead,
  Seg,
  TrendChart,
  useLedger,
} from './PageKit';

const RANGE_OPTIONS = [
  { value: '1', label: 'เดือนนี้' },
  { value: '3', label: '3 เดือน' },
  { value: '6', label: '6 เดือน' },
  { value: '12', label: 'ปีนี้' },
];

const SLICE_COLORS = ['#F0D77B', '#3FE0FF', '#44D895', '#9B6BFF', '#F06E86', '#6B7E9E'];

export default function AnalyticsPage({ onBack }) {
  const { txs, cats, money, fxMap, settings, months } = useLedger();
  const [range, setRange] = useState('6');
  const [anchor, setAnchor] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  const span = Number(range);
  const now = new Date();
  const isCurrentMonth = anchor.getFullYear() === now.getFullYear() && anchor.getMonth() === now.getMonth();

  const bounds = useMemo(() => {
    const start = new Date(anchor.getFullYear(), anchor.getMonth() - (span - 1), 1);
    const end = new Date(anchor.getFullYear(), anchor.getMonth() + 1, 1);
    const prevStart = new Date(anchor.getFullYear(), anchor.getMonth() - (span * 2 - 1), 1);
    return { start, end, prevStart };
  }, [anchor, span]);

  const { buckets, totalExpense, totalIncome, prevExpense, byCat, dayCount } = useMemo(() => {
    let expense = 0;
    let income = 0;
    let prev = 0;
    const catMap = new Map();
    for (const t of txs) {
      const d = new Date(t.date);
      if (d >= bounds.start && d < bounds.end) {
        if (t.type === 'expense') {
          const amt = txTHB(t, fxMap);
          expense += amt;
          const row = catMap.get(t.categoryId) || { id: t.categoryId, total: 0, count: 0 };
          row.total += amt;
          row.count += 1;
          catMap.set(t.categoryId, row);
        } else if (t.type === 'income') {
          income += txTHB(t, fxMap);
        }
      } else if (d >= bounds.prevStart && d < bounds.start && t.type === 'expense') {
        prev += txTHB(t, fxMap);
      }
    }
    const days = Math.max(1, Math.round((Math.min(bounds.end, new Date()) - bounds.start) / 86400000));
    return {
      buckets: [...catMap.values()]
        .map((r) => ({ ...r, cat: cats.find((c) => c.id === r.id) || null }))
        .sort((a, b) => b.total - a.total),
      totalExpense: round2(expense),
      totalIncome: round2(income),
      prevExpense: round2(prev),
      byCat: catMap,
      dayCount: days,
    };
  }, [txs, bounds, cats, fxMap]);

  const delta = prevExpense > 0 ? ((totalExpense - prevExpense) / prevExpense) * 100 : null;
  const avgPerDay = totalExpense / dayCount;
  const topSlice = buckets.slice(0, 5);
  const restTotal = buckets.slice(5).reduce((s, b) => s + b.total, 0);
  const slices = restTotal > 0 ? [...topSlice, { id: '__rest', total: restTotal, count: 0, cat: { name: 'อื่นๆ', color: '#6B7E9E' } }] : topSlice;

  let acc = 0;
  const gradient = slices
    .map((s, i) => {
      const from = totalExpense > 0 ? (acc / totalExpense) * 100 : 0;
      acc += s.total;
      const to = totalExpense > 0 ? (acc / totalExpense) * 100 : 0;
      return `${s.cat?.color || SLICE_COLORS[i % SLICE_COLORS.length]} ${from}% ${to}%`;
    })
    .join(', ');

  const periodLabel =
    span === 1
      ? monthLabel(anchor.getFullYear(), anchor.getMonth(), settings.yearFormat)
      : `${monthLabel(bounds.start.getFullYear(), bounds.start.getMonth(), settings.yearFormat, true)} – ${monthLabel(anchor.getFullYear(), anchor.getMonth(), settings.yearFormat, true)}`;

  return (
    <PageShell
      onBack={onBack}
      eyebrow="Analytics & Reports"
      title="รายงานวิเคราะห์"
      subtitle="ดูว่าเงินไหลออกไปหมวดไหน ช่วงไหน และแนวโน้มเป็นอย่างไร"
      icon="stat-cashflow-bars"
      tone="mint"
    >
      <Seg options={RANGE_OPTIONS} value={range} onChange={setRange} ariaLabel="เลือกช่วงเวลาของรายงาน" />

      <MonthStepper
        label={periodLabel}
        caption={span === 1 ? monthLabel(anchor.getFullYear(), anchor.getMonth(), settings.yearFormat) : `${TH_MONTHS[bounds.start.getMonth()]} – ${TH_MONTHS[anchor.getMonth()]}`}
        onPrev={() => setAnchor((a) => new Date(a.getFullYear(), a.getMonth() - 1, 1))}
        onNext={() => setAnchor((a) => new Date(a.getFullYear(), a.getMonth() + 1, 1))}
        disabledNext={isCurrentMonth}
      />

      {totalExpense === 0 && totalIncome === 0 ? (
        <EmptyBlock
          icon="empty-no-transactions"
          title="ไม่มีความเคลื่อนไหวในช่วงนี้"
          body={`ยังไม่มีรายการในช่วง ${periodLabel} ลองเลื่อนไปช่วงก่อนหน้าด้วยปุ่มลูกศร หรือเลือกช่วงเวลาที่กว้างขึ้น`}
        />
      ) : (
        <>
          <section className="pg-hero" aria-label="รายจ่ายรวมในช่วงที่เลือก">
            <div className="pg-hero-split">
              <div className="pg-hero-split-main">
                <span className="pg-hero-label">รายจ่ายรวม · {periodLabel}</span>
                <span className="pg-hero-num">{money(totalExpense)}</span>
                <span className="pg-hero-foot">
                  {delta == null ? (
                    <span className="pg-hero-cap">ยังไม่มีข้อมูลช่วงก่อนหน้าให้เทียบ</span>
                  ) : (
                    <span className={`pg-delta ${delta <= 0 ? 'up' : 'down'}`}>
                      {delta <= 0 ? '▼' : '▲'} {Math.abs(delta).toFixed(1)}%
                    </span>
                  )}
                  {delta != null && <span className="pg-hero-cap">เทียบช่วงก่อนหน้า</span>}
                </span>
              </div>
              <RingGauge pct={totalIncome > 0 ? Math.min(100, (totalExpense / totalIncome) * 100) : 0} size={108} stroke={10} tone="expense" label="สัดส่วนรายจ่ายต่อรายรับ">
                <strong>{totalIncome > 0 ? `${Math.round((totalExpense / totalIncome) * 100)}%` : '—'}</strong>
                <span>ของรายรับ</span>
              </RingGauge>
            </div>
          </section>

          <section className="pg-kpis" aria-label="ตัวชี้วัดสำคัญ">
            <Kpi label="รายรับในช่วงนี้" value={money(totalIncome)} tone="income" />
            <Kpi label="รายจ่ายเฉลี่ย/วัน" value={money(avgPerDay)} hint={`${dayCount} วัน`} />
            <Kpi label="สุทธิในช่วงนี้" value={money(totalIncome - totalExpense)} tone={totalIncome - totalExpense >= 0 ? 'accent' : 'expense'} />
          </section>

          {slices.length > 0 && (
            <section className="pg-section" aria-label="สัดส่วนรายจ่ายตามหมวดหมู่">
              <SectionHead title="รายจ่ายแยกตามหมวดหมู่" icon="stat-budget-ring" count={buckets.length} />
              <div className="pg-card">
                <div className="pg-donut-wrap">
                  <div
                    className="pg-donut"
                    style={{ background: `conic-gradient(${gradient || 'var(--bg-2) 0% 100%'})` }}
                    role="img"
                    aria-label={`สัดส่วนรายจ่าย ${buckets.length} หมวด`}
                  >
                    <div className="pg-donut-center">
                      <strong>{buckets.length}</strong>
                      <span>หมวด</span>
                    </div>
                  </div>
                  <ul className="pg-donut-legend" style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                    {slices.map((s, i) => (
                      <li key={s.id}>
                        <i style={{ background: s.cat?.color || SLICE_COLORS[i % SLICE_COLORS.length] }} />
                        <span className="truncate">{s.cat?.name || 'ไม่ระบุหมวด'}</span>
                        <b>{Math.round(totalExpense > 0 ? (s.total / totalExpense) * 100 : 0)}%</b>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>
          )}

          {buckets.length > 0 && (
            <section className="pg-section" aria-label="อันดับหมวดที่ใช้จ่าย">
              <SectionHead title="อันดับการใช้จ่าย" icon="cat-misc-box" count={buckets.length} />
              <div className="pg-card pg-card--tight">
                {buckets.map((b) => (
                  <div className="pg-brow" key={b.id}>
                    <div className="pg-brow-top">
                      <CategoryIcon cat={b.cat} size={36} />
                      <span className="pg-brow-name">
                        <b>{b.cat?.name || 'ไม่ระบุหมวด'}</b>
                        <span>{b.count} รายการ · เฉลี่ย {money(b.total / Math.max(1, dayCount))}/วัน</span>
                      </span>
                      <span className="pg-brow-val">
                        {money(b.total)}
                        <small>{Math.round((b.total / totalExpense) * 100)}%</small>
                      </span>
                    </div>
                    <ProgressBar pct={totalExpense > 0 ? (b.total / totalExpense) * 100 : 0} color={b.cat?.color} label={`สัดส่วน ${b.cat?.name || 'หมวด'}`} />
                  </div>
                ))}
              </div>
            </section>
          )}
        </>
      )}

      <section className="pg-section" aria-label="แนวโน้ม 6 เดือน">
        <SectionHead title="แนวโน้ม 6 เดือนล่าสุด" icon="nav-overview-chart" />
        <div className="pg-card">
          <TrendChart series={months} height={200} />
          <ChartLegend />
          <p className="pg-caption" style={{ marginTop: 6 }}>แท่งเขียวคือรายรับ แท่งชมพูคือรายจ่าย เส้นทองคือกระแสเงินสดสุทธิของแต่ละเดือน</p>
        </div>
      </section>

      <p className="pg-disclaimer">ตัวเลขทั้งหมดคำนวณจากรายการที่ยังไม่ถูกลบ และแปลงเป็น {settings.baseCurrency || 'THB'} ตามสกุลเงินที่คุณตั้งไว้</p>
    </PageShell>
  );
}
