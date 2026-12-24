import { useMemo } from 'react';
import { CategoryIcon, Menu26Icon } from '../../components/ui';
import { txTHB } from '../../lib/calc';
import {
  BalanceArea,
  ChartLegend,
  EmptyBlock,
  Kpi,
  PageShell,
  ProgressBar,
  RingGauge,
  SectionHead,
  TrendChart,
  useLedger,
} from './PageKit';

const QUICK_LINKS = [
  { path: '/transactions', icon: 'nav-list-on', label: 'รายการ', tone: 'cyan' },
  { path: '/goals', icon: 'nav-goals-trophy', label: 'เป้าหมาย', tone: 'gold' },
  { path: '/analytics-reports', icon: 'stat-cashflow-bars', label: 'วิเคราะห์', tone: 'mint' },
  { path: '/accounts-manager', icon: 'menu-wallets', label: 'บัญชี', tone: 'violet' },
];

export default function SummaryPage({ onBack, go }) {
  const { txs, cats, months, balanceSeries, totalTHB, money, fxMap, settings, hide } = useLedger();

  const cur = months[months.length - 1] || { income: 0, expense: 0, net: 0 };
  const balNow = balanceSeries[balanceSeries.length - 1]?.value ?? totalTHB;
  const balPrev = balanceSeries[balanceSeries.length - 2]?.value ?? balNow;
  const growth = balPrev > 0 ? ((balNow - balPrev) / balPrev) * 100 : 0;
  const spentPct = cur.income > 0 ? Math.min(100, (cur.expense / cur.income) * 100) : 0;

  const topCats = useMemo(() => {
    const now = new Date();
    const map = new Map();
    let total = 0;
    for (const t of txs) {
      if (t.type !== 'expense') continue;
      const d = new Date(t.date);
      if (d.getFullYear() !== now.getFullYear() || d.getMonth() !== now.getMonth()) continue;
      const amount = txTHB(t, fxMap);
      total += amount;
      const row = map.get(t.categoryId) || { id: t.categoryId, total: 0, count: 0 };
      row.total += amount;
      row.count += 1;
      map.set(t.categoryId, row);
    }
    return [...map.values()]
      .map((r) => ({ ...r, pct: total > 0 ? (r.total / total) * 100 : 0, cat: cats.find((c) => c.id === r.id) || null }))
      .sort((a, b) => b.total - a.total)
      .slice(0, 4);
  }, [txs, cats, fxMap]);

  const hasTx = txs.length > 0;

  return (
    <PageShell
      onBack={onBack}
      eyebrow="Financial Overview"
      title="แดชบอร์ดสรุป"
      subtitle="ภาพรวมสถานะการเงินทั้งหมดของคุณในหน้าเดียว"
      icon="nav-overview-chart"
    >
      <section className="pg-hero" aria-label="ยอดเงินคงเหลือรวม">
        <div className="pg-hero-split">
          <div className="pg-hero-split-main">
            <span className="pg-hero-label">ยอดเงินคงเหลือรวม</span>
            <span className="pg-hero-num">{money(totalTHB)}</span>
            <span className="pg-hero-foot">
              <span className={`pg-delta ${Math.abs(growth) < 0.005 ? '' : growth > 0 ? 'up' : 'down'}`}>
                {Math.abs(growth) < 0.005 ? '•' : growth > 0 ? '▲' : '▼'} {Math.abs(growth).toFixed(2)}%
              </span>
              <span className="pg-hero-cap">เทียบกับสิ้นเดือนก่อน</span>
            </span>
          </div>
          <RingGauge pct={spentPct} size={108} stroke={10} label="สัดส่วนรายจ่ายต่อรายรับเดือนนี้">
            <strong>{cur.income > 0 ? `${Math.round(spentPct)}%` : '—'}</strong>
            <span>ใช้ไปของรายรับ</span>
          </RingGauge>
        </div>
      </section>

      {hasTx ? (
        <>
          <section className="pg-card" aria-label="แนวโน้มยอดคงเหลือ">
            <div className="pg-chart-head">
              <div className="pg-stack-sm" style={{ gap: 2 }}>
                <span className="pg-hero-label">แนวโน้มยอดคงเหลือ</span>
                <span className="pg-caption">ยอดปิดบัญชีทุกสิ้นเดือน ย้อนหลัง 6 เดือน</span>
              </div>
              <span className="pg-count">{months[0]?.label} – {months[months.length - 1]?.label}</span>
            </div>
            <BalanceArea points={balanceSeries} height={104} />
          </section>

          <section className="pg-kpis" aria-label="สรุปเดือนนี้">
            <Kpi label="รายรับเดือนนี้" value={money(cur.income)} tone="income" />
            <Kpi label="รายจ่ายเดือนนี้" value={money(cur.expense)} tone="expense" />
            <Kpi label="กระแสเงินสดสุทธิ" value={money(cur.net)} tone={cur.net >= 0 ? 'accent' : 'expense'} />
          </section>

          <section className="pg-section" aria-label="รายรับรายจ่าย 6 เดือน">
            <div className="pg-card">
              <div className="pg-chart-head">
                <div className="pg-stack-sm" style={{ gap: 2 }}>
                  <span className="pg-hero-label">รายรับ · รายจ่าย · สุทธิ</span>
                  <span className="pg-caption">เปรียบเทียบ 6 เดือนล่าสุด</span>
                </div>
              </div>
              <TrendChart series={months} height={206} />
              <ChartLegend />
            </div>
          </section>

          {topCats.length > 0 && (
            <section className="pg-section" aria-label="หมวดที่ใช้จ่ายมากสุด">
              <SectionHead
                title="หมวดที่ใช้จ่ายมากสุดเดือนนี้"
                icon="stat-budget-ring"
                action={
                  <button type="button" className="pg-link" onClick={() => go('/analytics-reports')}>
                    ดูทั้งหมด
                  </button>
                }
              />
              <div className="pg-card pg-card--tight">
                {topCats.map((c) => (
                  <div className="pg-brow" key={c.id}>
                    <div className="pg-brow-top">
                      <CategoryIcon cat={c.cat} size={38} />
                      <span className="pg-brow-name">
                        <b>{c.cat?.name || 'ไม่ระบุหมวด'}</b>
                        <span>{c.count} รายการ</span>
                      </span>
                      <span className="pg-brow-val">
                        {money(c.total)}
                        <small>{Math.round(c.pct)}%</small>
                      </span>
                    </div>
                    <ProgressBar pct={c.pct} color={c.cat?.color} label={`สัดส่วน ${c.cat?.name || 'หมวด'}`} />
                  </div>
                ))}
              </div>
            </section>
          )}
        </>
      ) : (
        <EmptyBlock
          icon="empty-transactions"
          title="ยังไม่มีรายการให้สรุป"
          body="เมื่อคุณบันทึกรายรับหรือรายจ่าย หน้านี้จะแสดงยอดคงเหลือ กราฟแนวโน้ม และหมวดที่ใช้จ่ายมากที่สุดให้อัตโนมัติ"
        >
          <div className="pg-empty-actions">
            <button type="button" className="pg-action primary" onClick={() => go('/transactions')}>
              ไปที่รายการธุรกรรม
            </button>
          </div>
        </EmptyBlock>
      )}

      <section className="pg-section" aria-label="ทางลัด">
        <SectionHead title="ไปยังหน้าที่เกี่ยวข้อง" icon="menu-ai" />
        <div className="pg-card pg-card--tight">
          <div className="pg-tiles">
            {QUICK_LINKS.map((l) => (
              <button key={l.path} type="button" className="pg-tile" onClick={() => go(l.path)}>
                <span className={`pg-tile-ic v-${l.tone}`}>
                  <Menu26Icon name={l.icon} size={44} />
                </span>
                <span>{l.label}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      <p className="pg-disclaimer">
        {settings?.baseCurrency && settings.baseCurrency !== 'THB'
          ? `แสดงผลเป็น ${settings.baseCurrency} ตามสกุลเงินหลักที่คุณเลือกในหน้าตั้งค่า`
          : 'ยอดเงินทั้งหมดคิดเป็นเงินบาท (THB)'}
        {hide ? ' · โหมดซ่อนยอดเปิดอยู่' : ''}
      </p>
    </PageShell>
  );
}
