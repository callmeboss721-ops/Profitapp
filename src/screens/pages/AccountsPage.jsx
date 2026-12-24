import { useMemo, useState } from 'react';
import { PngIcon, WalletLogo } from '../../components/ui';
import { WalletForm } from '../../components/forms';
import { fmtCurrency } from '../../lib/format';
import { walletBalance, walletBalanceTHB } from '../../lib/calc';
import { EmptyBlock, Kpi, PageShell, ProgressBar, RingGauge, SectionHead, useLedger } from './PageKit';

const TYPE_LABEL = { bank: 'บัญชีธนาคาร', cash: 'เงินสด', ewallet: 'กระเป๋าเงินดิจิทัล', card: 'บัตรเครดิต', crypto: 'คริปโต', other: 'อื่นๆ' };

export default function AccountsPage({ onBack }) {
  const { wallets, txs, fxMap, money, hide, totalTHB, settings } = useLedger();
  const [form, setForm] = useState(null);

  const rows = useMemo(
    () =>
      wallets
        .map((w) => ({
          wallet: w,
          native: walletBalance(w, txs, null, fxMap),
          thb: walletBalanceTHB(w, txs, fxMap, null),
          isFiat: (w.currency || 'THB') === 'THB',
        }))
        .sort((a, b) => b.thb - a.thb),
    [wallets, txs, fxMap],
  );

  const positiveTotal = rows.reduce((s, r) => s + Math.max(0, r.thb), 0);
  const liabilities = rows.reduce((s, r) => s + Math.min(0, r.thb), 0);
  const topShare = positiveTotal > 0 ? (Math.max(0, rows[0]?.thb || 0) / positiveTotal) * 100 : 0;

  return (
    <PageShell
      onBack={onBack}
      eyebrow="Accounts & Wallets"
      title="สมุดบัญชีธนาคาร"
      subtitle="รวมทุกบัญชีธนาคาร เงินสด กระเป๋าเงินดิจิทัล และวอลเล็ทคริปโตไว้ในที่เดียว"
      icon="menu-wallets"
      tone="cyan"
    >
      <section className="pg-hero" aria-label="ยอดคงเหลือรวมทุกบัญชี">
        <div className="pg-hero-split">
          <div className="pg-hero-split-main">
            <span className="pg-hero-label">ยอดคงเหลือรวม</span>
            <span className="pg-hero-num">{money(totalTHB)}</span>
            <span className="pg-hero-cap">
              {rows.length} บัญชี · บัญชีที่มียอดมากที่สุดคิดเป็น {Math.round(topShare)}% ของยอดรวม
            </span>
          </div>
          <RingGauge pct={topShare} size={108} stroke={10} label="สัดส่วนบัญชีที่มียอดมากที่สุด">
            <strong>{rows.length ? `${Math.round(topShare)}%` : '—'}</strong>
            <span>บัญชีหลัก</span>
          </RingGauge>
        </div>
      </section>

      <section className="pg-kpis" aria-label="สรุปบัญชี">
        <Kpi label="ยอดบวกทั้งหมด" value={money(positiveTotal)} tone="income" />
        <Kpi label="ยอดติดลบ/หนี้" value={money(liabilities)} tone="expense" />
        <Kpi label="จำนวนบัญชี" value={`${rows.length}`} hint={`${new Set(rows.map((r) => r.wallet.currency || 'THB')).size} สกุลเงิน`} />
      </section>

      <div className="pg-between">
        <span className="pg-caption">แตะที่บัญชีเพื่อแก้ไขชื่อ ยอดตั้งต้น หรือลบบัญชี</span>
        <button type="button" className="pg-action primary" style={{ width: 'auto', padding: '0 16px', minHeight: 44 }} onClick={() => setForm({})}>
          <PngIcon name="plus" size={16} />
          เพิ่มบัญชี
        </button>
      </div>

      {rows.length === 0 ? (
        <EmptyBlock
          icon="empty-wallets"
          title="ยังไม่มีบัญชีในระบบ"
          body="เพิ่มบัญชีธนาคาร เงินสด หรือกระเป๋าเงินดิจิทัล เพื่อให้ระบบคำนวณยอดคงเหลือรวมและสัดส่วนแต่ละบัญชีให้อัตโนมัติ"
        >
          <div className="pg-empty-actions">
            <button type="button" className="pg-action primary" onClick={() => setForm({})}>
              เพิ่มบัญชีแรก
            </button>
          </div>
        </EmptyBlock>
      ) : (
        <>
          <section className="pg-section" aria-label="สัดส่วนยอดเงินแต่ละบัญชี">
            <SectionHead title="สัดส่วนยอดเงิน" count={`${rows.length} บัญชี`} />
            <div className="pg-card pg-card--tight">
              {rows.slice(0, 6).map((r) => {
                const pct = positiveTotal > 0 ? (Math.max(0, r.thb) / positiveTotal) * 100 : 0;
                return (
                  <div className="pg-brow" key={r.wallet.id}>
                    <div className="pg-brow-top">
                      <WalletLogo code={r.wallet.providerCode || r.wallet.currency} size={36} />
                      <span className="pg-brow-name">
                        <b>{r.wallet.name}</b>
                        <span>{r.wallet.providerName || TYPE_LABEL[r.wallet.type] || 'บัญชี'} · {r.wallet.currency || 'THB'}</span>
                      </span>
                      <span className="pg-brow-val">
                        {money(r.thb)}
                        <small>{Math.round(pct)}%</small>
                      </span>
                    </div>
                    <ProgressBar pct={pct} label={`สัดส่วน ${r.wallet.name}`} />
                  </div>
                );
              })}
            </div>
          </section>

          <section className="pg-section" aria-label="รายการบัญชีทั้งหมด">
            <SectionHead title="บัญชีทั้งหมด" count={rows.length} />
            <div className="pg-card pg-card--tight">
              {rows.map((r) => (
                <button
                  type="button"
                  className="pg-row"
                  key={r.wallet.id}
                  onClick={() => setForm({ initial: r.wallet })}
                  aria-label={`แก้ไขบัญชี ${r.wallet.name}`}
                >
                  <WalletLogo code={r.wallet.providerCode || r.wallet.currency} size={42} />
                  <span className="pg-row-main">
                    <span className="pg-row-title">{r.wallet.name}</span>
                    <span className="pg-row-sub">
                      {TYPE_LABEL[r.wallet.type] || r.wallet.providerName || 'บัญชี'}
                      {r.wallet.last4 ? ` · •••• ${r.wallet.last4}` : ''}
                    </span>
                  </span>
                  <span className="pg-row-val" style={{ color: r.thb < 0 ? 'var(--expense)' : undefined }}>
                    {hide ? '••••' : money(r.thb)}
                    <small>{r.isFiat ? 'THB' : `${fmtCurrency(r.native, r.wallet.currency)}`}</small>
                  </span>
                  <PngIcon name="chevron-right" size={15} />
                </button>
              ))}
            </div>
          </section>
        </>
      )}

      <p className="pg-disclaimer">
        ยอดคงเหลือคำนวณจากยอดตั้งต้นของแต่ละบัญชี บวก/ลบทุกธุรกรรมที่บันทึกไว้
        {settings?.baseCurrency && settings.baseCurrency !== 'THB' ? ` และแปลงเป็น ${settings.baseCurrency} ด้วยอัตราปัจจุบัน` : ''}
      </p>

      {form && <WalletForm initial={form.initial} onClose={() => setForm(null)} />}
    </PageShell>
  );
}
