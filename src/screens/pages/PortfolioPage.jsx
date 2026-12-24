import { useMemo, useState } from 'react';
import { useStore } from '../../lib/store';
import { Sheet, PngIcon, useUi } from '../../components/ui';
import { round2 } from '../../lib/format';
import { EmptyBlock, Kpi, PageShell, RingGauge, SectionHead, SelectField, useLedger } from './PageKit';

const KINDS = {
  stock: { label: 'หุ้น', color: '#3FE0FF' },
  crypto: { label: 'คริปโต', color: '#9B6BFF' },
  gold: { label: 'ทองคำ', color: '#F0D77B' },
  fund: { label: 'กองทุน', color: '#44D895' },
  other: { label: 'อื่นๆ', color: '#6B7E9E' },
};

const uid = () => `asset_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

function AssetSheet({ initial, onClose, onSave }) {
  const { toast } = useUi();
  const [draft, setDraft] = useState(() => ({
    symbol: initial?.symbol || '',
    name: initial?.name || '',
    kind: initial?.kind || 'stock',
    qty: initial?.qty ?? '',
    avgCost: initial?.avgCost ?? '',
    price: initial?.price ?? '',
  }));
  const set = (patch) => setDraft((d) => ({ ...d, ...patch }));

  const submit = () => {
    const symbol = draft.symbol.trim().toUpperCase();
    const qty = Number(draft.qty);
    const avgCost = Number(draft.avgCost);
    const price = Number(draft.price || draft.avgCost);
    if (!symbol) return toast('ใส่ชื่อย่อสินทรัพย์ เช่น AAPL, BTC, GOLD');
    if (!(qty > 0)) return toast('จำนวนหน่วยต้องมากกว่า 0');
    if (!(avgCost > 0)) return toast('ราคาทุนต่อหน่วยต้องมากกว่า 0');
    if (!(price > 0)) return toast('ราคาปัจจุบันต้องมากกว่า 0');
    onSave({
      id: initial?.id || uid(),
      symbol: symbol.slice(0, 12),
      name: (draft.name.trim() || symbol).slice(0, 60),
      kind: draft.kind,
      qty,
      avgCost: round2(avgCost),
      price: round2(price),
    });
    onClose();
  };

  return (
    <Sheet title={initial ? 'แก้ไขสินทรัพย์' : 'เพิ่มสินทรัพย์การลงทุน'} onClose={onClose}>
      <div className="pg-form stack">
        <div className="pg-field-row">
          <div className="field">
            <label className="label" htmlFor="ast-symbol">ชื่อย่อ</label>
            <input id="ast-symbol" maxLength={12} placeholder="AAPL / BTC / GOLD" value={draft.symbol} onChange={(e) => set({ symbol: e.target.value })} />
          </div>
          <SelectField id="ast-kind" label="ประเภท" value={draft.kind} onChange={(v) => set({ kind: v })}>
            {Object.entries(KINDS).map(([k, v]) => (
              <option key={k} value={k}>{v.label}</option>
            ))}
          </SelectField>
        </div>

        <div className="field">
          <label className="label" htmlFor="ast-name">ชื่อเต็ม (ไม่บังคับ)</label>
          <input id="ast-name" maxLength={60} placeholder="เช่น Apple Inc., Bitcoin" value={draft.name} onChange={(e) => set({ name: e.target.value })} />
        </div>

        <div className="pg-field-row">
          <div className="field">
            <label className="label" htmlFor="ast-qty">จำนวนหน่วย</label>
            <input id="ast-qty" inputMode="decimal" className="num" placeholder="0" value={draft.qty} onChange={(e) => set({ qty: e.target.value.replace(/[^\d.]/g, '') })} />
          </div>
          <div className="field">
            <label className="label" htmlFor="ast-cost">ราคาทุน/หน่วย (บาท)</label>
            <input id="ast-cost" inputMode="decimal" className="num" placeholder="0" value={draft.avgCost} onChange={(e) => set({ avgCost: e.target.value.replace(/[^\d.]/g, '') })} />
          </div>
        </div>

        <div className="field">
          <label className="label" htmlFor="ast-price">ราคาปัจจุบัน/หน่วย (บาท)</label>
          <input id="ast-price" inputMode="decimal" className="num" placeholder="เว้นว่าง = ใช้ราคาทุน" value={draft.price} onChange={(e) => set({ price: e.target.value.replace(/[^\d.]/g, '') })} />
        </div>

        <p className="pg-form-note">ระบบเก็บเป็นตัวเลขที่คุณกรอกเอง (ไม่ดึงราคาตลาดอัตโนมัติ) — อัปเดตราคาได้ทุกเมื่อโดยแตะที่รายการ</p>

        <button type="button" className="pg-action primary" onClick={submit}>
          {initial ? 'บันทึกการแก้ไข' : 'เพิ่มเข้าพอร์ต'}
        </button>
      </div>
    </Sheet>
  );
}

export default function PortfolioPage({ onBack }) {
  const { settings, updateSettings } = useStore();
  const { confirm, toast } = useUi();
  const { money, hide } = useLedger();
  const [form, setForm] = useState(null);

  const assets = useMemo(() => {
    const raw = Array.isArray(settings?.portfolioAssets) ? settings.portfolioAssets : [];
    return raw.map((a) => {
      const qty = Number(a.qty) || 0;
      const cost = qty * (Number(a.avgCost) || 0);
      const value = qty * (Number(a.price) || Number(a.avgCost) || 0);
      return { ...a, qty, cost, value, gain: value - cost, gainPct: cost > 0 ? ((value - cost) / cost) * 100 : 0 };
    });
  }, [settings?.portfolioAssets]);

  const totals = useMemo(() => {
    const value = assets.reduce((s, a) => s + a.value, 0);
    const cost = assets.reduce((s, a) => s + a.cost, 0);
    return { value, cost, gain: value - cost, gainPct: cost > 0 ? ((value - cost) / cost) * 100 : 0 };
  }, [assets]);

  const allocation = useMemo(() => {
    const map = new Map();
    for (const a of assets) {
      const kind = KINDS[a.kind] ? a.kind : 'other';
      map.set(kind, (map.get(kind) || 0) + a.value);
    }
    const total = totals.value || 1;
    let acc = 0;
    return [...map.entries()]
      .sort((a, b) => b[1] - a[1])
      .map(([kind, val]) => {
        const from = (acc / total) * 100;
        acc += val;
        return { kind, val, pct: (val / total) * 100, from, to: (acc / total) * 100 };
      });
  }, [assets, totals.value]);

  const gradient = allocation.map((s) => `${KINDS[s.kind].color} ${s.from}% ${s.to}%`).join(', ');
  const best = [...assets].sort((a, b) => b.gainPct - a.gainPct)[0];

  const persist = async (next) => {
    try {
      await updateSettings({ portfolioAssets: next });
      return true;
    } catch (err) {
      toast(err?.message || 'บันทึกพอร์ตไม่สำเร็จ');
      return false;
    }
  };

  const upsert = async (asset) => {
    const exists = assets.some((a) => a.id === asset.id);
    const next = exists ? assets.map((a) => (a.id === asset.id ? asset : a)) : [...assets, asset];
    if (await persist(next)) toast(exists ? `อัปเดต ${asset.symbol} แล้ว` : `เพิ่ม ${asset.symbol} เข้าพอร์ตแล้ว`);
  };

  const remove = async (asset) => {
    const ok = await confirm({
      title: `ลบ ${asset.symbol} ออกจากพอร์ต?`,
      message: 'ข้อมูลจำนวนหน่วย ราคาทุน และราคาปัจจุบันของสินทรัพย์นี้จะถูกลบ',
      okText: 'ลบออก',
      danger: true,
    });
    if (!ok) return;
    if (await persist(assets.filter((a) => a.id !== asset.id))) toast(`ลบ ${asset.symbol} แล้ว`);
  };

  return (
    <PageShell
      onBack={onBack}
      eyebrow="Assets Portfolio"
      title="คลังสินทรัพย์"
      subtitle="ภาพรวมการลงทุนในหุ้น คริปโต ทองคำ และกองทุน พร้อมมูลค่าปัจจุบันและกำไรขาดทุน"
      icon="menu-budget-target"
    >
      <section className="pg-hero" aria-label="มูลค่าพอร์ตปัจจุบัน">
        <div className="pg-hero-split">
          <div className="pg-hero-split-main">
            <span className="pg-hero-label">มูลค่าพอร์ตปัจจุบัน</span>
            <span className="pg-hero-num">{money(totals.value)}</span>
            <span className="pg-hero-foot">
              <span className={`pg-delta ${totals.gain >= 0 ? 'up' : 'down'}`}>
                {totals.gain >= 0 ? '▲' : '▼'} {Math.abs(totals.gainPct).toFixed(2)}%
              </span>
              <span className="pg-hero-cap">
                {totals.gain >= 0 ? 'กำไร' : 'ขาดทุน'} {money(Math.abs(totals.gain))} จากต้นทุน {money(totals.cost)}
              </span>
            </span>
          </div>
          <RingGauge
            pct={totals.cost > 0 ? Math.min(100, (totals.value / totals.cost) * 100) : 0}
            size={108}
            stroke={11}
            tone={totals.gain >= 0 ? 'gold' : 'expense'}
            label="มูลค่าพอร์ตเทียบกับต้นทุน"
          >
            <strong>{assets.length}</strong>
            <span>รายการลงทุน</span>
          </RingGauge>
        </div>
      </section>

      <section className="pg-kpis" aria-label="สรุปพอร์ต">
        <Kpi label="มูลค่าปัจจุบัน" value={money(totals.value)} tone="accent" />
        <Kpi label="ต้นทุนรวม" value={money(totals.cost)} />
        <Kpi label={totals.gain >= 0 ? 'กำไรสุทธิ' : 'ขาดทุนสุทธิ'} value={money(totals.gain)} tone={totals.gain >= 0 ? 'income' : 'expense'} />
      </section>

      <div className="pg-between">
        <span className="pg-caption">
          {best ? `ตัวที่ทำผลตอบแทนดีที่สุด: ${best.symbol} (${best.gainPct >= 0 ? '+' : ''}${best.gainPct.toFixed(2)}%)` : 'ยังไม่มีสินทรัพย์ในพอร์ต'}
        </span>
        <button type="button" className="pg-action primary" style={{ width: 'auto', padding: '0 16px', minHeight: 44 }} onClick={() => setForm({})}>
          <PngIcon name="plus" size={16} />
          เพิ่มสินทรัพย์
        </button>
      </div>

      {assets.length === 0 ? (
        <EmptyBlock
          icon="menu-budget-target"
          title="ยังไม่มีสินทรัพย์ในพอร์ต"
          body="เพิ่มหุ้น คริปโต ทองคำ หรือกองทุนที่คุณถืออยู่ ระบบจะคำนวณมูลค่าปัจจุบัน สัดส่วนพอร์ต และกำไรขาดทุนให้ทันที"
        >
          <div className="pg-empty-actions">
            <button type="button" className="pg-action primary" onClick={() => setForm({})}>
              เพิ่มสินทรัพย์แรก
            </button>
          </div>
        </EmptyBlock>
      ) : (
        <>
          <section className="pg-section" aria-label="สัดส่วนสินทรัพย์">
            <SectionHead title="สัดส่วนตามประเภทสินทรัพย์" count={`${allocation.length} ประเภท`} />
            <div className="pg-card">
              <div className="pg-donut-wrap">
                <div className="pg-donut" style={{ background: `conic-gradient(${gradient})` }} role="img" aria-label="สัดส่วนการลงทุนตามประเภท">
                  <div className="pg-donut-center">
                    <strong>{Math.round(allocation[0]?.pct || 0)}%</strong>
                    <span>{KINDS[allocation[0]?.kind]?.label || 'พอร์ต'}</span>
                  </div>
                </div>
                <ul className="pg-donut-legend" style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                  {allocation.map((s) => (
                    <li key={s.kind}>
                      <i style={{ background: KINDS[s.kind].color }} />
                      <span className="truncate">{KINDS[s.kind].label}</span>
                      <b>{Math.round(s.pct)}%</b>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          <section className="pg-section" aria-label="รายการสินทรัพย์">
            <SectionHead title="สินทรัพย์ทั้งหมด" count={assets.length} />
            <div className="pg-card pg-card--tight">
              {assets.map((a) => (
                <div className="pg-asset" key={a.id}>
                  <span className="pg-asset-ic" style={{ color: KINDS[a.kind]?.color, borderColor: `${KINDS[a.kind]?.color || '#6B7E9E'}55`, background: `${KINDS[a.kind]?.color || '#6B7E9E'}1f` }}>
                    {String(a.symbol || '?').slice(0, 4)}
                  </span>
                  <div className="pg-asset-main">
                    <b>{a.name || a.symbol}</b>
                    <span>
                      {a.qty} หน่วย · {KINDS[a.kind]?.label || 'อื่นๆ'}
                    </span>
                    <span>
                      ทุน {money(a.avgCost)} · ล่าสุด {money(a.price)}
                    </span>
                  </div>
                  <div className="pg-asset-val">
                    <b>{hide ? '••••' : money(a.value)}</b>
                    <span className={a.gain >= 0 ? 'up' : 'down'}>
                      {a.gain >= 0 ? '+' : '−'}{Math.abs(a.gainPct).toFixed(1)}%
                    </span>
                  </div>
                  <button type="button" className="icon-btn plain" style={{ width: 34, height: 34 }} aria-label={`แก้ไข ${a.symbol}`} onClick={() => setForm({ initial: a })}>
                    <PngIcon name="pencil" size={16} />
                  </button>
                  <button type="button" className="icon-btn plain" style={{ width: 34, height: 34 }} aria-label={`ลบ ${a.symbol}`} onClick={() => remove(a)}>
                    <PngIcon name="trash" size={16} />
                  </button>
                </div>
              ))}
            </div>
          </section>
        </>
      )}

      <p className="pg-disclaimer">ตัวเลขในพอร์ตเป็นข้อมูลที่คุณบันทึกเอง ไม่ใช่คำแนะนำการลงทุน และไม่รวมอยู่ในยอดเงินสดของบัญชี</p>

      {form && <AssetSheet initial={form.initial} onClose={() => setForm(null)} onSave={upsert} />}
    </PageShell>
  );
}
