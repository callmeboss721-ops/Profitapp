import { useEffect, useMemo, useState } from 'react';
import { useStore } from '../../lib/store';
import { Menu26Icon, Switch, useUi } from '../../components/ui';
import { CURRENCY_OPTIONS, PageShell, SectionHead, Seg, useLedger } from './PageKit';

const THEMES = [
  { id: 'slate', name: 'Slate Night', hint: 'โทนกรมท่า–ทอง เหมาะกับใช้กลางคืน' },
  { id: 'daylight', name: 'Daylight', hint: 'พื้นสว่าง อ่านชัดในที่แดดจ้า' },
];

const YEAR_OPTIONS = [
  { value: 'BE', label: 'พ.ศ.' },
  { value: 'CE', label: 'ค.ศ.' },
];

const RELATED = [
  { path: '/categories', icon: 'cat-misc-box', label: 'หมวดหมู่', tone: 'violet' },
  { path: '/accounts-manager', icon: 'menu-wallets', label: 'บัญชี', tone: 'cyan' },
  { path: '/recurring-transactions', icon: 'menu-recurring', label: 'รายการประจำ', tone: 'mint' },
  { path: '/assets-portfolio', icon: 'menu-budget-target', label: 'สินทรัพย์', tone: 'gold' },
];

export default function SettingsPage({ onBack, go }) {
  const { settings, updateSettings, serverUser, refreshRate, usdtRate } = useStore();
  const { toast } = useUi();
  const { code, money, rate } = useLedger();

  const profile = settings?.profile || {};
  const [form, setForm] = useState({
    displayName: profile.displayName || '',
    roleTitle: profile.roleTitle || '',
    bioMantra: profile.bioMantra || '',
  });
  const [spendTarget, setSpendTarget] = useState(String(settings?.monthlySpendTarget || ''));
  const [savingProfile, setSavingProfile] = useState(false);
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    setForm({
      displayName: profile.displayName || '',
      roleTitle: profile.roleTitle || '',
      bioMantra: profile.bioMantra || '',
    });
  }, [profile.displayName, profile.roleTitle, profile.bioMantra]);

  const dirty = useMemo(
    () =>
      form.displayName !== (profile.displayName || '') ||
      form.roleTitle !== (profile.roleTitle || '') ||
      form.bioMantra !== (profile.bioMantra || ''),
    [form, profile],
  );

  const patch = async (data, message) => {
    try {
      await updateSettings(data);
      if (message) toast(message);
    } catch (err) {
      toast(err?.message || 'บันทึกการตั้งค่าไม่สำเร็จ');
    }
  };

  const saveProfile = async () => {
    if (savingProfile) return;
    setSavingProfile(true);
    try {
      await updateSettings({
        profile: {
          ...profile,
          displayName: form.displayName.trim().slice(0, 60),
          roleTitle: form.roleTitle.trim().slice(0, 80),
          bioMantra: form.bioMantra.trim().slice(0, 140),
        },
      });
      toast('บันทึกข้อมูลส่วนตัวแล้ว');
    } catch (err) {
      toast(err?.message || 'บันทึกข้อมูลส่วนตัวไม่สำเร็จ');
    } finally {
      setSavingProfile(false);
    }
  };

  const saveSpendTarget = async () => {
    const value = Number(spendTarget);
    if (!(value >= 0)) return toast('กรอกจำนวนเงินเป็นตัวเลข');
    await patch({ monthlySpendTarget: Math.round(value) }, value > 0 ? 'บันทึกเป้ารายจ่ายรายเดือนแล้ว' : 'ปิดเป้ารายจ่ายรายเดือนแล้ว');
  };

  const sync = async () => {
    if (syncing) return;
    setSyncing(true);
    try {
      const res = await refreshRate();
      toast(`อัปเดตอัตราแลกเปลี่ยนแล้ว · 1 USDT ≈ ${Number(res?.rate || usdtRate).toFixed(2)} บาท`);
    } catch (err) {
      toast(err?.message || 'อัปเดตอัตราแลกเปลี่ยนไม่สำเร็จ');
    } finally {
      setSyncing(false);
    }
  };

  return (
    <PageShell
      onBack={onBack}
      eyebrow="Account Settings"
      title="การตั้งค่าบัญชี"
      subtitle="เลือกสกุลเงินหลัก ปรับธีมแอป และจัดการข้อมูลส่วนตัวของคุณ"
      icon="menu-display"
      tone="mint"
    >
      <SectionHead title="สกุลเงินเริ่มต้น" icon="stat-budget-ring" />
      <div className="pg-currency-grid" role="radiogroup" aria-label="เลือกสกุลเงินเริ่มต้น">
        {CURRENCY_OPTIONS.map((c) => (
          <button
            key={c.code}
            type="button"
            role="radio"
            aria-checked={code === c.code}
            className={`pg-currency ${code === c.code ? 'on' : ''}`}
            onClick={() => patch({ baseCurrency: c.code }, `เปลี่ยนสกุลเงินแสดงผลเป็น ${c.code} แล้ว`)}
          >
            <b>{c.symbol} {c.code}</b>
            <span>{c.label}</span>
          </button>
        ))}
      </div>
      <p className="pg-caption" style={{ margin: '-8px 2px 0' }}>
        ทุกหน้าในแอปจะแปลงยอดเงินจากเงินบาทเป็นสกุลนี้ (1 {code} ≈ {code === 'THB' ? '1.00' : rate.toFixed(2)} บาท) · ตัวอย่าง ฿1,000 ≈ {money(1000)}
      </p>

      <SectionHead title="ธีมของแอป" icon="menu-display" />
      <div className="pg-theme-grid" role="radiogroup" aria-label="เลือกธีม">
        {THEMES.map((t) => (
          <button
            key={t.id}
            type="button"
            role="radio"
            aria-checked={settings.theme === t.id}
            className={`pg-theme ${settings.theme === t.id ? 'on' : ''}`}
            onClick={() => patch({ theme: t.id }, `เปลี่ยนธีมเป็น ${t.name} แล้ว`)}
          >
            <span className={`pg-theme-prev pg-theme-prev--${t.id}`} aria-hidden="true">
              <i /><i /><i />
            </span>
            <span className="pg-theme-name">
              {t.name}
              {settings.theme === t.id && <span className="pg-pill ok">ใช้งานอยู่</span>}
            </span>
            <small>{t.hint}</small>
          </button>
        ))}
      </div>

      <SectionHead title="การแสดงผลและรูปแบบปี" icon="act-settings" />
      <div className="pg-card pg-card--tight">
        <div className="pg-toggle-row">
          <div>
            <strong>โหมดซ่อนยอดเงิน</strong>
            <span>แสดงตัวเลขเป็น •••••• ทุกหน้า เหมาะเวลาอยู่ในที่สาธารณะ</span>
          </div>
          <Switch on={Boolean(settings.hideBalance)} onChange={(v) => patch({ hideBalance: v }, v ? 'เปิดโหมดซ่อนยอดแล้ว' : 'ปิดโหมดซ่อนยอดแล้ว')} label="ซ่อนยอดเงิน" />
        </div>
        <div className="pg-toggle-row" style={{ alignItems: 'flex-start', flexDirection: 'column', gap: 10 }}>
          <div>
            <strong>รูปแบบปีที่แสดง</strong>
            <span>ใช้กับวันที่และรายงานทั้งหมดในแอป</span>
          </div>
          <Seg options={YEAR_OPTIONS} value={settings.yearFormat === 'CE' ? 'CE' : 'BE'} onChange={(v) => patch({ yearFormat: v })} ariaLabel="เลือกรูปแบบปี" />
        </div>
      </div>

      <SectionHead title="เป้ารายจ่ายรายเดือน" icon="stat-budget-ring" />
      <div className="pg-card pg-stack-sm">
        <div className="field" style={{ margin: 0 }}>
          <label className="label" htmlFor="spend-target">เป้ารายจ่ายต่อเดือน (บาท)</label>
          <input
            id="spend-target"
            inputMode="decimal"
            className="num"
            placeholder="0 = ไม่ตั้งเป้า"
            value={spendTarget}
            onChange={(e) => setSpendTarget(e.target.value.replace(/[^\d]/g, ''))}
          />
        </div>
        <p className="pg-form-note">ใช้เป็นเส้นอ้างอิงเวลาดูรายงานรายเดือน ยอดนี้ไม่ใช่การตัดเงินจริง</p>
        <button type="button" className="pg-action primary" onClick={saveSpendTarget}>
          บันทึกเป้ารายจ่าย
        </button>
      </div>

      <SectionHead title="ข้อมูลส่วนตัวในระบบ" icon="menu-profile" />
      <div className="pg-card pg-stack-sm">
        <div className="field" style={{ margin: 0 }}>
          <label className="label" htmlFor="p-name">ชื่อที่แสดง</label>
          <input id="p-name" maxLength={60} placeholder="เช่น คุณบอส" value={form.displayName} onChange={(e) => setForm((f) => ({ ...f, displayName: e.target.value }))} />
        </div>
        <div className="field" style={{ margin: 0 }}>
          <label className="label" htmlFor="p-role">ตำแหน่ง / คำโปรยสั้น</label>
          <input id="p-role" maxLength={80} placeholder="เช่น เจ้าของร้าน, นักลงทุน" value={form.roleTitle} onChange={(e) => setForm((f) => ({ ...f, roleTitle: e.target.value }))} />
        </div>
        <div className="field" style={{ margin: 0 }}>
          <label className="label" htmlFor="p-mantra">คติประจำใจ</label>
          <input id="p-mantra" maxLength={140} placeholder="ข้อความสั้นที่คุณอยากเห็นบนโปรไฟล์" value={form.bioMantra} onChange={(e) => setForm((f) => ({ ...f, bioMantra: e.target.value }))} />
        </div>
        {serverUser?.id && (
          <p className="pg-form-note">บัญชีที่ผูกอยู่: {serverUser.username ? `@${serverUser.username}` : 'บัญชี Telegram'} · ข้อมูลถูกเก็บแยกตามบัญชีของคุณ</p>
        )}
        <button type="button" className="pg-action primary" onClick={saveProfile} disabled={!dirty || savingProfile}>
          {savingProfile ? 'กำลังบันทึก…' : dirty ? 'บันทึกข้อมูลส่วนตัว' : 'ข้อมูลเป็นปัจจุบันแล้ว'}
        </button>
      </div>

      <SectionHead title="อัตราแลกเปลี่ยน" icon="act-cloud-sync" />
      <div className="pg-card pg-between">
        <div className="pg-stack-sm" style={{ gap: 2 }}>
          <strong style={{ fontSize: 14 }}>1 USDT ≈ {Number(usdtRate || 0).toFixed(2)} บาท</strong>
          <span className="pg-caption">อัตรานี้ใช้แปลงยอดเงินในทุกหน้าและรายงาน</span>
        </div>
        <button type="button" className="pg-action" style={{ width: 'auto', padding: '0 14px', minHeight: 42 }} onClick={sync} disabled={syncing}>
          {syncing ? 'กำลังอัปเดต…' : 'อัปเดตอัตรา'}
        </button>
      </div>

      <SectionHead title="ไปยังการตั้งค่าอื่น" icon="menu-ai" />
      <div className="pg-tiles">
        {RELATED.map((r) => (
          <button key={r.path} type="button" className="pg-tile" onClick={() => go(r.path)}>
            <span className={`pg-tile-ic v-${r.tone}`}>
              <Menu26Icon name={r.icon} size={44} />
            </span>
            <span>{r.label}</span>
          </button>
        ))}
      </div>

      <p className="pg-disclaimer">การตั้งค่าจะบันทึกทันทีและซิงก์กับบัญชีของคุณ</p>
    </PageShell>
  );
}
