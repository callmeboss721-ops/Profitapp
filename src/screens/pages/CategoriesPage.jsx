import { useMemo, useState } from 'react';
import { useStore } from '../../lib/store';
import { Sheet, CategoryIcon, PngIcon, useUi } from '../../components/ui';
import { ICON_NAMES } from '../../lib/iconSet';
import { CATEGORY_COLORS } from '../../lib/categories';
import { EmptyBlock, PageShell, Seg, SectionHead, useLedger } from './PageKit';

const TYPE_OPTIONS = [
  { value: 'expense', label: 'รายจ่าย', tone: 'expense' },
  { value: 'income', label: 'รายรับ', tone: 'income' },
];

const BLANK = { type: 'expense', name: '', icon: 'circle', color: CATEGORY_COLORS[10] };

/** Picker grid for the 50+ lucide glyphs the ledger already supports. */
function IconPicker({ value, onChange }) {
  return (
    <div className="pg-icon-grid" role="radiogroup" aria-label="เลือกไอคอนหมวดหมู่">
      {ICON_NAMES.map((name) => (
        <button
          key={name}
          type="button"
          role="radio"
          aria-checked={value === name}
          aria-label={name}
          className={`pg-icon-cell ${value === name ? 'on' : ''}`}
          onClick={() => onChange(name)}
        >
          <PngIcon name={name} size={20} />
        </button>
      ))}
    </div>
  );
}

function CategorySheet({ initial, type, onClose }) {
  const { saveCategory, deleteCategory } = useStore();
  const { confirm, toast } = useUi();
  const [draft, setDraft] = useState(() => ({ ...(initial || BLANK), type: initial?.type || type }));
  const [saving, setSaving] = useState(false);

  const set = (patch) => setDraft((d) => ({ ...d, ...patch }));

  const save = async () => {
    const name = draft.name.trim();
    if (!name) {
      toast('กรุณาตั้งชื่อหมวดหมู่');
      return;
    }
    if (saving) return;
    setSaving(true);
    try {
      await saveCategory({
        ...(initial || {}),
        type: draft.type,
        name: name.slice(0, 40),
        icon: draft.icon,
        color: draft.color,
      });
      toast(initial ? 'บันทึกการแก้ไขหมวดหมู่แล้ว' : `เพิ่มหมวดหมู่ "${name}" แล้ว`);
      onClose();
    } catch (err) {
      toast(err?.message || 'บันทึกหมวดหมู่ไม่สำเร็จ');
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!initial?.id) return;
    const ok = await confirm({
      title: `ลบหมวดหมู่ "${initial.name}"?`,
      message: 'รายการที่เคยบันทึกไว้จะยังอยู่ แต่หมวดนี้จะไม่แสดงในตัวเลือกอีก (กู้คืนได้จากถังขยะ)',
      okText: 'ลบหมวดหมู่',
      danger: true,
    });
    if (!ok) return;
    await deleteCategory(initial.id);
    toast('ลบหมวดหมู่แล้ว');
    onClose();
  };

  return (
    <Sheet title={initial ? 'แก้ไขหมวดหมู่' : 'เพิ่มหมวดหมู่ใหม่'} onClose={onClose}>
      <div className="pg-form stack">
        <Seg options={TYPE_OPTIONS} value={draft.type} onChange={(v) => set({ type: v })} ariaLabel="ประเภทของหมวดหมู่" />

        <div className="field">
          <label className="label" htmlFor="cat-name">ชื่อหมวดหมู่</label>
          <input
            id="cat-name"
            value={draft.name}
            maxLength={40}
            placeholder="เช่น ค่าข้าว, ค่าเดินทาง, เงินเดือน"
            onChange={(e) => set({ name: e.target.value })}
          />
        </div>

        <div className="pg-between" style={{ gap: 12 }}>
          <div className="pg-row-flex">
            <span className="pg-tile-ic" style={{ width: 56, height: 56, aspectRatio: 'auto', background: `${draft.color}22`, borderColor: draft.color }}>
              <CategoryIcon cat={{ icon: draft.icon, color: draft.color }} size={40} />
            </span>
            <div className="pg-stack-sm" style={{ gap: 2 }}>
              <strong style={{ fontSize: 14 }}>ตัวอย่างที่แสดงในรายการ</strong>
              <span className="pg-caption">ไอคอนและสีจะใช้กับทุกรายการของหมวดนี้</span>
            </div>
          </div>
        </div>

        <div className="field">
          <span className="label">สีประจำหมวด</span>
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

        <div className="field">
          <span className="label">ไอคอน</span>
          <IconPicker value={draft.icon} onChange={(icon) => set({ icon })} />
        </div>

        <div className="pg-action-row" style={{ gridTemplateColumns: initial ? '1fr 1.4fr' : '1fr' }}>
          {initial && (
            <button type="button" className="pg-action" onClick={remove} style={{ color: 'var(--expense)' }}>
              ลบ
            </button>
          )}
          <button type="button" className="pg-action primary" onClick={save} disabled={saving}>
            {saving ? 'กำลังบันทึก…' : initial ? 'บันทึกการแก้ไข' : 'เพิ่มหมวดหมู่'}
          </button>
        </div>
      </div>
    </Sheet>
  );
}

export default function CategoriesPage({ onBack }) {
  const { saveCategory } = useStore();
  const { cats, txs } = useLedger();
  const [type, setType] = useState('expense');
  const [editing, setEditing] = useState(null);
  const [creating, setCreating] = useState(false);

  const usage = useMemo(() => {
    const map = new Map();
    for (const t of txs) {
      if (!t.categoryId || t.type === 'transfer') continue;
      map.set(t.categoryId, (map.get(t.categoryId) || 0) + 1);
    }
    return map;
  }, [txs]);

  const list = useMemo(
    () => cats.filter((c) => c.type === type).sort((a, b) => (a.order ?? 0) - (b.order ?? 0)),
    [cats, type],
  );

  const toggleIcon = async (cat) => {
    const next = cat.icon === 'circle' ? 'coins' : 'circle';
    await saveCategory({ ...cat, icon: next });
  };

  return (
    <PageShell
      onBack={onBack}
      eyebrow="Category Studio"
      title="การจัดการหมวดหมู่"
      subtitle="เปลี่ยนชื่อ ไอคอน และสีของทุกหมวดให้ตรงกับวิธีใช้เงินของคุณ"
      icon="cat-misc-box"
      tone="violet"
    >
      <div className="pg-between">
        <div className="pg-stack-sm" style={{ gap: 2 }}>
          <span className="pg-hero-label">หมวดทั้งหมด</span>
          <span className="pg-caption">รายจ่าย {cats.filter((c) => c.type === 'expense').length} · รายรับ {cats.filter((c) => c.type === 'income').length}</span>
        </div>
        <button type="button" className="pg-action primary" style={{ width: 'auto', padding: '0 16px', minHeight: 44 }} onClick={() => setCreating(true)}>
          <PngIcon name="plus" size={16} />
          เพิ่มหมวด
        </button>
      </div>

      <Seg options={TYPE_OPTIONS} value={type} onChange={setType} ariaLabel="เลือกประเภทหมวดหมู่" />

      <section className="pg-section" aria-label="รายการหมวดหมู่">
        <SectionHead title={type === 'expense' ? 'หมวดรายจ่าย' : 'หมวดรายรับ'} count={list.length} />
        {list.length === 0 ? (
          <EmptyBlock icon="cat-misc-box" title="ยังไม่มีหมวดในกลุ่มนี้" body="เพิ่มหมวดแรกของคุณเพื่อเริ่มจัดระเบียบรายการ">
            <div className="pg-empty-actions">
              <button type="button" className="pg-action primary" onClick={() => setCreating(true)}>
                เพิ่มหมวดหมู่
              </button>
            </div>
          </EmptyBlock>
        ) : (
          <div className="pg-card pg-card--tight">
            <div className="pg-list">
              {list.map((c) => {
                const n = usage.get(c.id) || 0;
                return (
                  <div className="pg-row" key={c.id}>
                    <span className="pg-tile-ic" style={{ width: 46, height: 46, aspectRatio: 'auto', borderRadius: 16, background: `${c.color || '#3fe0ff'}1f`, borderColor: `${c.color || '#3fe0ff'}55` }}>
                      <CategoryIcon cat={c} size={34} />
                    </span>
                    <span className="pg-row-main">
                      <span className="pg-row-title">{c.name}</span>
                      <span className="pg-row-sub">
                        {n > 0 ? `ใช้แล้ว ${n} รายการ` : 'ยังไม่ถูกใช้'}
                        {c.isDefault ? ' · ค่าเริ่มต้น' : ''}
                      </span>
                    </span>
                    <button type="button" className="icon-btn plain" style={{ width: 36, height: 36 }} aria-label={`สลับไอคอนของ ${c.name}`} title="สลับไอคอน" onClick={() => toggleIcon(c)}>
                      <PngIcon name="arrow-left-right" size={16} />
                    </button>
                    <button type="button" className="icon-btn plain" style={{ width: 36, height: 36 }} aria-label={`แก้ไข ${c.name}`} onClick={() => setEditing(c)}>
                      <PngIcon name="pencil" size={16} />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {creating && <CategorySheet type={type} onClose={() => setCreating(false)} />}
      {editing && <CategorySheet initial={editing} type={editing.type} onClose={() => setEditing(null)} />}
    </PageShell>
  );
}
