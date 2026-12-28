import { useMemo, useState } from 'react';
import { useStore } from '../../lib/store';
import { Sheet, CategoryIcon, Menu26Icon, PngIcon, Switch, useUi } from '../../components/ui';
import { fullDate, round2 } from '../../lib/format';
import { EmptyBlock, Kpi, PageShell, SectionHead, Seg, SelectField, useLedger } from './PageKit';

const FREQ_LABELS = { daily: 'รายวัน', weekly: 'รายสัปดาห์', monthly: 'รายเดือน', yearly: 'รายปี' };
const FREQ_MULT = { daily: 30, weekly: 4.33, monthly: 1, yearly: 1 / 12 };

const TYPE_OPTIONS = [
  { value: 'expense', label: 'รายจ่าย', tone: 'expense' },
  { value: 'income', label: 'รายรับ', tone: 'income' },
];

const PRESETS = [
  { label: 'ค่าไฟ / เน็ต', type: 'expense', amount: 1500, categoryId: 'exp-utility', note: 'ค่าอินเทอร์เน็ต & สาธารณูปโภค' },
  { label: 'ค่าเช่าที่', type: 'expense', amount: 8000, categoryId: 'exp-goods', note: 'ค่าเช่าสถานที่' },
  { label: 'เงินเดือน', type: 'income', amount: 30000, categoryId: 'inc-salary', note: 'เงินเดือนประจำ' },
];

const todayStr = () => new Date().toISOString().slice(0, 10);

function RecurringSheet({ initial, preset, onClose }) {
  const { saveRecurring, categories, activeWallets } = useStore();
  const { toast } = useUi();
  const cats = categories.filter((c) => !c.deletedAt);
  const seed = initial || preset;
  const [draft, setDraft] = useState(() => ({
    type: seed?.type || 'expense',
    amount: seed?.amount ?? '',
    currency: seed?.currency || 'THB',
    categoryId: seed?.categoryId || '',
    walletId: seed?.walletId || activeWallets[0]?.id || '',
    frequency: seed?.frequency || 'monthly',
    nextRunDate: seed?.nextRunDate || todayStr(),
    note: seed?.note || '',
  }));
  const [saving, setSaving] = useState(false);
  const set = (patch) => setDraft((d) => ({ ...d, ...patch }));

  const typeCats = cats.filter((c) => c.type === draft.type);
  const catId = typeCats.some((c) => c.id === draft.categoryId) ? draft.categoryId : typeCats[0]?.id || '';

  const save = async () => {
    const amount = Number(draft.amount);
    if (!(amount > 0)) return toast('กรอกจำนวนเงินให้มากกว่า 0');
    if (!catId) return toast('เลือกหมวดหมู่ก่อนบันทึก');
    if (!draft.nextRunDate) return toast('เลือกวันที่ตัดรอบถัดไป');
    if (saving) return;
    setSaving(true);
    try {
      await saveRecurring({
        ...(initial || {}),
        type: draft.type,
        amount: round2(amount),
        currency: draft.currency,
        categoryId: catId,
        walletId: draft.walletId || activeWallets[0]?.id || '',
        frequency: draft.frequency,
        nextRunDate: draft.nextRunDate,
        note: draft.note.trim().slice(0, 80),
        active: initial ? initial.active !== false : true,
      });
      const runsOnSave = !initial && draft.nextRunDate <= todayStr();
      toast(
        initial
          ? 'บันทึกการแก้ไขรายการประจำแล้ว'
          : runsOnSave
            ? 'เพิ่มรายการประจำและบันทึกยอดงวดนี้แล้ว'
            : 'เพิ่มรายการประจำแล้ว',
      );
      onClose();
    } catch (err) {
      toast(err?.message || 'บันทึกรายการประจำไม่สำเร็จ');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Sheet title={initial ? 'แก้ไขรายการประจำ' : 'เพิ่มรายการประจำ'} onClose={onClose}>
      <div className="pg-form stack">
        <Seg options={TYPE_OPTIONS} value={draft.type} onChange={(v) => set({ type: v, categoryId: '' })} ariaLabel="ประเภทรายการประจำ" />

        <div className="pg-field-row">
          <div className="field">
            <label className="label" htmlFor="rec-amount">จำนวนเงิน ({draft.currency})</label>
            <input
              id="rec-amount"
              inputMode="decimal"
              className="num"
              placeholder="0.00"
              value={draft.amount}
              onChange={(e) => set({ amount: e.target.value.replace(/[^\d.,]/g, '') })}
            />
          </div>
          <div className="field">
            <label className="label" htmlFor="rec-cur">สกุลเงิน</label>
            <div className="pg-select-wrap">
              <select id="rec-cur" className="pg-select" value={draft.currency} onChange={(e) => set({ currency: e.target.value })}>
                <option value="THB">THB</option>
                <option value="USDT">USDT</option>
              </select>
              <span className="pg-select-ic" aria-hidden="true"><PngIcon name="chevron-down" size={15} /></span>
            </div>
          </div>
        </div>

        <SelectField id="rec-cat" label="หมวดหมู่" value={catId} onChange={(v) => set({ categoryId: v })}>
          {typeCats.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </SelectField>

        <SelectField id="rec-wallet" label="ตัดจากบัญชี" value={draft.walletId} onChange={(v) => set({ walletId: v })}>
          {activeWallets.length === 0 && <option value="">ยังไม่มีบัญชี</option>}
          {activeWallets.map((w) => (
            <option key={w.id} value={w.id}>{w.name} ({w.currency || 'THB'})</option>
          ))}
        </SelectField>

        <div className="pg-field-row">
          <SelectField id="rec-freq" label="ความถี่" value={draft.frequency} onChange={(v) => set({ frequency: v })}>
            {Object.entries(FREQ_LABELS).map(([k, v]) => (
              <option key={k} value={k}>{v}</option>
            ))}
          </SelectField>
          <div className="field">
            <label className="label" htmlFor="rec-next">ตัดรอบถัดไป</label>
            <input id="rec-next" type="date" value={draft.nextRunDate} onChange={(e) => set({ nextRunDate: e.target.value })} />
          </div>
        </div>

        <div className="field">
          <label className="label" htmlFor="rec-note">ชื่อรายการ / โน้ต</label>
          <input id="rec-note" maxLength={80} placeholder="เช่น ค่าไฟ PEA, Netflix, เงินเดือน" value={draft.note} onChange={(e) => set({ note: e.target.value })} />
        </div>

        <button type="button" className="pg-action primary" onClick={save} disabled={saving}>
          {saving ? 'กำลังบันทึก…' : initial ? 'บันทึกการแก้ไข' : 'เพิ่มรายการประจำ'}
        </button>
      </div>
    </Sheet>
  );
}

export default function RecurringPage({ onBack }) {
  const { activeRecurring, categories, activeWallets, saveRecurring, deleteRecurring, runRecurringNow } = useStore();
  const { confirm, toast } = useUi();
  const { money, fxMap, settings } = useLedger();
  const [editing, setEditing] = useState(null);
  const [creating, setCreating] = useState(false);
  const [preset, setPreset] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const cats = categories.filter((c) => !c.deletedAt);

  const rows = useMemo(
    () => [...(activeRecurring || [])].sort((a, b) => String(a.nextRunDate || '').localeCompare(String(b.nextRunDate || ''))),
    [activeRecurring],
  );

  const summary = useMemo(() => {
    let exp = 0;
    let inc = 0;
    for (const r of rows) {
      if (r.active === false) continue;
      const mult = FREQ_MULT[r.frequency] ?? 1;
      const fx = r.currency && r.currency !== 'THB' ? Number(r.fxRate || fxMap[r.currency] || 1) : 1;
      const thb = (Number(r.amount) || 0) * fx * mult;
      if (r.type === 'income') inc += thb;
      else exp += thb;
    }
    return { exp: round2(exp), inc: round2(inc), net: round2(inc - exp) };
  }, [rows, fxMap]);

  const todayKey = todayStr();
  const totalMonthly = summary.exp;

  const toggleActive = async (r) => {
    await saveRecurring({ ...r, active: r.active === false });
  };

  const runNow = async (r) => {
    if (busyId) return;
    setBusyId(r.id);
    try {
      await runRecurringNow(r.id);
      toast('บันทึกรายการประจำเข้าบัญชีแล้ว');
    } catch (err) {
      toast(err?.message || 'บันทึกรายการไม่สำเร็จ');
    } finally {
      setBusyId(null);
    }
  };

  const remove = async (r) => {
    const ok = await confirm({
      title: 'ลบรายการประจำนี้?',
      message: 'รายการจะไม่ถูกตัดรอบอัตโนมัติอีก และรายการที่เคยบันทึกไว้จะยังอยู่ในประวัติ',
      okText: 'ลบรายการ',
      danger: true,
    });
    if (!ok) return;
    await deleteRecurring(r.id);
    toast('ลบรายการประจำแล้ว');
  };

  const addPreset = (p) => {
    setPreset({
      type: p.type,
      amount: p.amount,
      currency: 'THB',
      categoryId: p.categoryId,
      walletId: activeWallets[0]?.id || '',
      frequency: 'monthly',
      nextRunDate: todayKey,
      note: p.note,
    });
  };

  return (
    <PageShell
      onBack={onBack}
      eyebrow="Recurring Bills"
      title="ปฏิทินกิจวัตร"
      subtitle="ติดตามค่าใช้จ่ายประจำที่ต้องจ่ายซ้ำทุกเดือน และวางแผนกระแสเงินสดล่วงหน้า"
      icon="menu-recurring"
      tone="mint"
    >
      <section className="pg-hero" aria-label="ภาระรายจ่ายประจำต่อเดือน">
        <div className="pg-hero-split">
          <div className="pg-hero-split-main">
            <span className="pg-hero-label">ภาระรายจ่ายประจำ / เดือน</span>
            <span className="pg-hero-num">{money(totalMonthly)}</span>
            <span className="pg-hero-cap">
              {rows.filter((r) => r.active !== false).length} รายการที่ทำงานอยู่ · รายรับประจำ {money(summary.inc)}/เดือน
            </span>
          </div>
          <span className="pg-medal v-mint" aria-hidden="true">
            <Menu26Icon name="act-calendar-bills" size={46} />
          </span>
        </div>
      </section>

      <section className="pg-kpis" aria-label="สรุปรายการประจำ">
        <Kpi label="จ่ายประจำ/เดือน" value={money(summary.exp)} tone="expense" />
        <Kpi label="รับประจำ/เดือน" value={money(summary.inc)} tone="income" />
        <Kpi label="คงเหลือ/เดือน" value={money(summary.net)} tone={summary.net >= 0 ? 'accent' : 'expense'} />
      </section>

      <div className="pg-between">
        <span className="pg-caption">
          {rows.length > 0 ? `รายการถัดไป: ${rows[0].note || cats.find((c) => c.id === rows[0].categoryId)?.name || 'รายการประจำ'}` : 'ยังไม่มีรายการประจำ'}
        </span>
        <button type="button" className="pg-action primary" style={{ width: 'auto', padding: '0 16px', minHeight: 44 }} onClick={() => setCreating(true)}>
          <PngIcon name="plus" size={16} />
          เพิ่มรายการ
        </button>
      </div>

      {rows.length === 0 ? (
        <EmptyBlock
          icon="menu-recurring"
          title="ยังไม่มีรายการจ่ายประจำ"
          body="เพิ่มค่าเช่า ค่าไฟ ค่าสมาชิกรายเดือน หรือเงินเดือน เพื่อให้ระบบตัดรอบและเตือนล่วงหน้าให้อัตโนมัติ"
        >
          <div className="pg-empty-actions">
            {PRESETS.map((p) => (
              <button key={p.label} type="button" className="pg-action" onClick={() => addPreset(p)}>
                + {p.label}
              </button>
            ))}
            <button type="button" className="pg-action primary" onClick={() => setCreating(true)}>
              เพิ่มรายการประจำเอง
            </button>
          </div>
        </EmptyBlock>
      ) : (
        <section className="pg-section" aria-label="รายการประจำทั้งหมด">
          <SectionHead title="รายการประจำ" count={rows.length} />
          <div className="pg-card pg-card--tight">
            {rows.map((r) => {
              const cat = cats.find((c) => c.id === r.categoryId) || null;
              const mult = FREQ_MULT[r.frequency] ?? 1;
              const fx = r.currency && r.currency !== 'THB' ? Number(r.fxRate || fxMap[r.currency] || 1) : 1;
              const monthly = (Number(r.amount) || 0) * fx * mult;
              const overdue = r.active !== false && String(r.nextRunDate || '') <= todayKey;
              return (
                <div className="pg-row" key={r.id} style={{ alignItems: 'flex-start', paddingTop: 14, paddingBottom: 14 }}>
                  <CategoryIcon cat={cat} size={42} />
                  <div className="pg-row-main" style={{ gap: 4 }}>
                    <span className="pg-row-title">{r.note || cat?.name || 'รายการประจำ'}</span>
                    <span className="pg-row-sub">
                      {FREQ_LABELS[r.frequency] || r.frequency} · ครั้งละ {money((Number(r.amount) || 0) * fx)}
                    </span>
                    <span className="pg-pill-row" style={{ marginTop: 4 }}>
                      <span className={`pg-pill ${overdue ? 'due' : 'ok'}`}>
                        {overdue ? 'ถึงกำหนดแล้ว' : 'ถัดไป'} {fullDate(r.nextRunDate, settings.yearFormat)}
                      </span>
                      {r.frequency !== 'monthly' && <span className="pg-pill">≈ {money(monthly)}/เดือน</span>}
                      {r.active === false && <span className="pg-pill warn">หยุดชั่วคราว</span>}
                    </span>
                    <div className="pg-row-flex" style={{ marginTop: 6, gap: 6 }}>
                      <button type="button" className="pg-chip pg-chip--sm" onClick={() => runNow(r)} disabled={busyId === r.id}>
                        {busyId === r.id ? 'กำลังบันทึก…' : 'บันทึกตอนนี้'}
                      </button>
                      <button type="button" className="pg-chip pg-chip--sm" onClick={() => setEditing(r)}>แก้ไข</button>
                      <button type="button" className="pg-chip pg-chip--sm" style={{ color: 'var(--expense)' }} onClick={() => remove(r)}>ลบ</button>
                    </div>
                  </div>
                  <div className="pg-stack-sm" style={{ alignItems: 'flex-end', gap: 6 }}>
                    <span className={`pg-row-val ${r.type === 'income' ? 'income' : 'expense'}`}>
                      {r.type === 'income' ? '+' : '−'}
                      {money((Number(r.amount) || 0) * fx)}
                    </span>
                    <Switch on={r.active !== false} onChange={() => toggleActive(r)} label={`เปิดปิดรายการ ${r.note || 'รายการประจำ'}`} />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {creating && <RecurringSheet onClose={() => setCreating(false)} />}
      {preset && <RecurringSheet preset={preset} onClose={() => setPreset(null)} />}
      {editing && <RecurringSheet initial={editing} onClose={() => setEditing(null)} />}
    </PageShell>
  );
}
