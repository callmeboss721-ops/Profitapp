import { useMemo, useState } from 'react';
import { useStore } from '../../lib/store';
import { Sheet, PngIcon, useUi } from '../../components/ui';
import { CATEGORY_COLORS } from '../../lib/categories';
import { fullDate, round2 } from '../../lib/format';
import { EmptyBlock, PageShell, ProgressBar, RingGauge, SectionHead, useLedger } from './PageKit';

const TEMPLATES = [
  { title: 'เงินสำรองฉุกเฉิน', targetValue: 100000, color: '#19B5FF' },
  { title: 'ดาวน์บ้าน', targetValue: 500000, color: '#F5C542' },
  { title: 'กองทุนเกษียณ', targetValue: 1000000, color: '#9B6BFF' },
];

const QUICK_ADDS = [500, 1000, 2500, 5000];

function monthsUntil(deadline) {
  if (!deadline) return null;
  const end = new Date(deadline);
  if (Number.isNaN(end.getTime())) return null;
  const now = new Date();
  const months = (end.getFullYear() - now.getFullYear()) * 12 + (end.getMonth() - now.getMonth());
  return months;
}

function GoalSheet({ initial, onClose }) {
  const { saveLifeGoal } = useStore();
  const { toast } = useUi();
  const [draft, setDraft] = useState(() => ({
    title: initial?.title || '',
    targetValue: initial?.targetValue ?? '',
    currentValue: initial?.currentValue ?? 0,
    deadline: initial?.deadline ? String(initial.deadline).slice(0, 10) : '',
    color: initial?.color || '#F5C542',
    note: initial?.note || '',
  }));
  const [saving, setSaving] = useState(false);
  const set = (patch) => setDraft((d) => ({ ...d, ...patch }));

  const save = async () => {
    const title = draft.title.trim();
    const target = Number(draft.targetValue);
    const current = Number(draft.currentValue);
    if (!title) return toast('กรุณาตั้งชื่อเป้าหมาย');
    if (!(target > 0)) return toast('เป้าหมายต้องมากกว่า 0 บาท');
    if (current < 0) return toast('ยอดสะสมต้องไม่ติดลบ');
    if (saving) return;
    setSaving(true);
    try {
      await saveLifeGoal({
        ...(initial || {}),
        title: title.slice(0, 60),
        area: 'finance',
        unit: 'บาท',
        targetValue: round2(target),
        currentValue: round2(current),
        deadline: draft.deadline || null,
        color: draft.color,
        note: draft.note.trim().slice(0, 120),
      });
      toast(initial ? 'บันทึกการแก้ไขเป้าหมายแล้ว' : `สร้างเป้าหมาย "${title}" แล้ว`);
      onClose();
    } catch (err) {
      toast(err?.message || 'บันทึกเป้าหมายไม่สำเร็จ');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Sheet title={initial ? 'แก้ไขเป้าหมายการออม' : 'เพิ่มเป้าหมายการออม'} onClose={onClose}>
      <div className="pg-form stack">
        <div className="field">
          <label className="label" htmlFor="goal-title">ชื่อเป้าหมาย</label>
          <input id="goal-title" value={draft.title} maxLength={60} placeholder="เช่น เงินสำรองฉุกเฉิน, ดาวน์รถ" onChange={(e) => set({ title: e.target.value })} />
        </div>

        <div className="pg-field-row">
          <div className="field">
            <label className="label" htmlFor="goal-target">เป้าหมาย (บาท)</label>
            <input id="goal-target" inputMode="decimal" className="num" placeholder="0" value={draft.targetValue} onChange={(e) => set({ targetValue: e.target.value.replace(/[^\d.]/g, '') })} />
          </div>
          <div className="field">
            <label className="label" htmlFor="goal-current">สะสมแล้ว (บาท)</label>
            <input id="goal-current" inputMode="decimal" className="num" placeholder="0" value={draft.currentValue} onChange={(e) => set({ currentValue: e.target.value.replace(/[^\d.]/g, '') })} />
          </div>
        </div>

        <div className="field">
          <label className="label" htmlFor="goal-deadline">วันที่ต้องการไปถึง (ไม่บังคับ)</label>
          <input id="goal-deadline" type="date" value={draft.deadline} onChange={(e) => set({ deadline: e.target.value })} />
        </div>

        <div className="field">
          <span className="label">สีของเป้าหมาย</span>
          <div className="pg-color-row">
            {CATEGORY_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                aria-label={`เลือกสี ${c}`}
                aria-pressed={draft.color === c}
                className={`pg-color-dot ${draft.color === c ? 'on' : ''}`}
                style={{ background: c }}
                onClick={() => set({ color: c })}
              />
            ))}
          </div>
        </div>

        <button type="button" className="pg-action primary" onClick={save} disabled={saving}>
          {saving ? 'กำลังบันทึก…' : initial ? 'บันทึกการแก้ไข' : 'สร้างเป้าหมาย'}
        </button>
      </div>
    </Sheet>
  );
}

export default function GoalsPage({ onBack }) {
  const { activeLifeGoals, saveLifeGoal, deleteLifeGoal } = useStore();
  const { confirm, toast } = useUi();
  const { money, hide } = useLedger();
  const [editing, setEditing] = useState(null);
  const [creating, setCreating] = useState(false);
  const [deposit, setDeposit] = useState(null);
  const [depositAmt, setDepositAmt] = useState('');
  const [busy, setBusy] = useState(false);

  const goals = useMemo(
    () =>
      (activeLifeGoals || [])
        .filter((g) => g.area === 'finance' || g.unit === 'บาท')
        .sort((a, b) => (a.deadline || '9999').localeCompare(b.deadline || '9999')),
    [activeLifeGoals],
  );

  const totals = useMemo(() => {
    const target = goals.reduce((s, g) => s + (Number(g.targetValue) || 0), 0);
    const saved = goals.reduce((s, g) => s + (Number(g.currentValue) || 0), 0);
    return { target, saved, pct: target > 0 ? (saved / target) * 100 : 0 };
  }, [goals]);

  const addTemplate = async (tpl) => {
    await saveLifeGoal({
      title: tpl.title,
      area: 'finance',
      unit: 'บาท',
      targetValue: tpl.targetValue,
      currentValue: 0,
      deadline: new Date(Date.now() + 180 * 86400000).toISOString().slice(0, 10),
      color: tpl.color,
    });
    toast(`สร้างเป้าหมาย "${tpl.title}" แล้ว`);
  };

  const submitDeposit = async () => {
    const amount = Number(depositAmt);
    if (!(amount > 0)) return toast('กรอกจำนวนเงินที่ต้องการเติม');
    if (busy) return;
    setBusy(true);
    try {
      await saveLifeGoal({ ...deposit, currentValue: round2((Number(deposit.currentValue) || 0) + amount) });
      toast(`เติมเงินเข้า "${deposit.title}" +${money(amount)} แล้ว`);
      setDeposit(null);
      setDepositAmt('');
    } catch (err) {
      toast(err?.message || 'เติมเงินไม่สำเร็จ');
    } finally {
      setBusy(false);
    }
  };

  const remove = async (goal) => {
    const ok = await confirm({
      title: `ลบเป้าหมาย "${goal.title}"?`,
      message: 'ยอดสะสมของเป้าหมายนี้จะถูกลบออกจากหน้านี้ (กู้คืนได้จากถังขยะ)',
      okText: 'ลบเป้าหมาย',
      danger: true,
    });
    if (!ok) return;
    await deleteLifeGoal(goal.id);
    toast('ลบเป้าหมายแล้ว');
  };

  return (
    <PageShell
      onBack={onBack}
      eyebrow="Savings Goals"
      title="เป้าหมายการออม"
      subtitle="ตั้งเป้า ติดตามความคืบหน้า และดูว่าเหลืออีกเท่าไหร่ถึงจะถึงเป้า"
      icon="nav-goals-trophy"
    >
      <section className="pg-hero" aria-label="ภาพรวมเป้าหมายการออม">
        <div className="pg-hero-split">
          <div className="pg-hero-split-main">
            <span className="pg-hero-label">สะสมแล้วทั้งหมด</span>
            <span className="pg-hero-num">{money(totals.saved)}</span>
            <span className="pg-hero-cap">จากเป้าหมายรวม {money(totals.target)} · {goals.length} เป้าหมาย</span>
          </div>
          <RingGauge pct={totals.pct} size={108} stroke={10} label="ความคืบหน้ารวมของทุกเป้าหมาย">
            <strong>{goals.length ? `${Math.round(totals.pct)}%` : '—'}</strong>
            <span>ความคืบหน้ารวม</span>
          </RingGauge>
        </div>
      </section>

      {goals.length === 0 ? (
        <EmptyBlock
          icon="badge-goal-diamond"
          title="ยังไม่มีเป้าหมายการออม"
          body="เริ่มจากเป้าหมายยอดนิยมด้านล่าง หรือสร้างเป้าหมายของคุณเอง แล้วระบบจะคำนวณเงินที่ต้องออมต่อเดือนให้"
        >
          <div className="pg-empty-actions">
            {TEMPLATES.map((tpl) => (
              <button key={tpl.title} type="button" className="pg-action" onClick={() => addTemplate(tpl)}>
                + {tpl.title} ({money(tpl.targetValue)})
              </button>
            ))}
            <button type="button" className="pg-action primary" onClick={() => setCreating(true)}>
              สร้างเป้าหมายของฉันเอง
            </button>
          </div>
        </EmptyBlock>
      ) : (
        <>
          <SectionHead
            title="เป้าหมายของคุณ"
            count={goals.length}
            action={
              <button type="button" className="pg-link" onClick={() => setCreating(true)}>
                + เพิ่มเป้าหมาย
              </button>
            }
          />
          {goals.map((g) => {
            const target = Number(g.targetValue) || 0;
            const saved = Number(g.currentValue) || 0;
            const pct = target > 0 ? Math.min(100, (saved / target) * 100) : 0;
            const remain = Math.max(0, target - saved);
            const left = monthsUntil(g.deadline);
            const perMonth = left && left > 0 ? remain / left : null;
            const done = pct >= 100;
            return (
              <article className="pg-goal" key={g.id} aria-label={g.title}>
                <div className="pg-goal-top">
                  <span className="pg-goal-ic" style={{ background: `${g.color || '#F5C542'}22`, borderColor: `${g.color || '#F5C542'}55` }}>
                    <PngIcon name={done ? 'check-circle' : 'target'} size={22} />
                  </span>
                  <div className="pg-grow">
                    <div className="pg-between">
                      <strong style={{ fontSize: 15.5, fontWeight: 700 }}>{g.title}</strong>
                      <span className="pg-goal-pct">{Math.round(pct)}%</span>
                    </div>
                    <span className="pg-caption">
                      {g.deadline ? `เป้าหมายวันที่ ${fullDate(g.deadline)}` : 'ไม่มีกำหนดเส้นตาย'}
                    </span>
                  </div>
                </div>

                <div className="pg-goal-nums">
                  <span className="pg-goal-saved">
                    {money(saved)} <small>/ {money(target)}</small>
                  </span>
                  <span className="pg-caption">{done ? 'ถึงเป้าหมายแล้ว' : `เหลือ ${money(remain)}`}</span>
                </div>

                <ProgressBar pct={pct} color={g.color} label={`ความคืบหน้าของ ${g.title}`} />

                <div className="pg-goal-meta">
                  <span>
                    {done
                      ? 'ยินดีด้วย! คุณออมครบตามเป้าแล้ว'
                      : perMonth
                        ? `ต้องออมประมาณ ${money(perMonth)} ต่อเดือน`
                        : 'ยังไม่ระบุเส้นตาย'}
                  </span>
                </div>

                <div className="pg-goal-actions">
                  <button type="button" className="pg-action primary" style={{ minHeight: 42, flex: 1 }} onClick={() => { setDeposit(g); setDepositAmt(''); }}>
                    เติมเงินออม
                  </button>
                  <button type="button" className="pg-action" style={{ minHeight: 42, flex: 1 }} onClick={() => setEditing(g)}>
                    แก้ไข
                  </button>
                  <button type="button" className="pg-action" style={{ minHeight: 42, width: 54, flex: 'none', color: 'var(--expense)' }} aria-label={`ลบ ${g.title}`} onClick={() => remove(g)}>
                    <PngIcon name="trash" size={18} />
                  </button>
                </div>
              </article>
            );
          })}
        </>
      )}

      {hide && <p className="pg-disclaimer">โหมดซ่อนยอดเปิดอยู่ — ตัวเลขจะแสดงเป็น •••••• ในหน้าจอสาธารณะ</p>}

      {creating && <GoalSheet onClose={() => setCreating(false)} />}
      {editing && <GoalSheet initial={editing} onClose={() => setEditing(null)} />}

      {deposit && (
        <Sheet title={`เติมเงินเข้า "${deposit.title}"`} onClose={() => setDeposit(null)}>
          <div className="pg-form stack">
            <div className="field">
              <label className="label" htmlFor="goal-deposit">จำนวนเงิน (บาท)</label>
              <input
                id="goal-deposit"
                inputMode="decimal"
                className="num"
                placeholder="0"
                value={depositAmt}
                onChange={(e) => setDepositAmt(e.target.value.replace(/[^\d.]/g, ''))}
              />
            </div>
            <div className="pg-draft-chips">
              {QUICK_ADDS.map((v) => (
                <button key={v} type="button" className="pg-chip pg-chip--sm" onClick={() => setDepositAmt(String(v))}>
                  +{money(v)}
                </button>
              ))}
            </div>
            <p className="pg-form-note">การเติมเงินออมจะอัปเดตยอดสะสมของเป้าหมายนี้ทันที โดยไม่สร้างรายการรับ-จ่ายในบัญชี</p>
            <button type="button" className="pg-action primary" onClick={submitDeposit} disabled={busy}>
              {busy ? 'กำลังบันทึก…' : 'ยืนยันเติมเงิน'}
            </button>
          </div>
        </Sheet>
      )}
    </PageShell>
  );
}
