"use client";

import { useState } from "react";
import { useApp } from "@/lib/store";
import { Icon } from "./Icon";
import styles from "./ConsentSheet.module.scss";

function ageOn(birth: string, at = new Date()) {
  const b = new Date(birth);
  let age = at.getFullYear() - b.getFullYear();
  const m = at.getMonth() - b.getMonth();
  if (m < 0 || (m === 0 && at.getDate() < b.getDate())) age--;
  return age;
}

/** ยืนยันอายุ 20+ และยินยอมแยกข้อ ไม่ติ๊กล่วงหน้า (BR-01, BR-02) */
export function ConsentSheet({ onClose, onGranted, onUseModel }: { onClose: () => void; onGranted: () => void; onUseModel: () => void }) {
  const { grantConsent } = useApp();
  const [birth, setBirth] = useState("");
  const [photo, setPhoto] = useState(false);
  const [overseas, setOverseas] = useState(false);
  const age = birth ? ageOn(birth) : null;
  const underAge = age !== null && age < 20;
  const ok = age !== null && !underAge && photo && overseas;

  return (
    <div className={styles.backdrop} onClick={onClose}>
      <div className={styles.sheet} role="dialog" aria-label="ยินยอมใช้รูปตัวเอง" onClick={(e) => e.stopPropagation()}>
        <div className={styles.head}>
          <span className={styles.badge}>
            <Icon name="shield-check" weight="fill" size={26} />
          </span>
          <h3>ก่อนอัปรูปตัวเอง</h3>
          <p>รูปของคุณใช้สร้างภาพลองชุดเท่านั้น เห็นได้เฉพาะคุณ และลบได้ทุกเมื่อจากหน้า &quot;ฉัน&quot;</p>
        </div>

        <label className="field">
          <span>วันเกิด (ต้องอายุครบ 20 ปี)</span>
          <input className="input" type="date" value={birth} onChange={(e) => setBirth(e.target.value)} max={new Date().toISOString().slice(0, 10)} />
        </label>
        {underAge && (
          <p className={styles.error}>
            <Icon name="warning-circle" weight="fill" size={16} /> ขออภัย ต้องอายุ 20 ปีขึ้นไปจึงจะอัปรูปตัวเองได้ ใช้หุ่นตัวอย่างแทนได้นะ
          </p>
        )}

        <label className={styles.check}>
          <input type="checkbox" checked={photo} onChange={(e) => setPhoto(e.target.checked)} />
          <span>ยินยอมให้ใช้รูปของฉันเพื่อสร้างภาพลองชุด และยืนยันว่าเป็นรูปของฉันเอง</span>
        </label>
        <label className={styles.check}>
          <input type="checkbox" checked={overseas} onChange={(e) => setOverseas(e.target.checked)} />
          <span>ยินยอมให้ส่งรูปไปประมวลผลกับผู้ให้บริการ AI ในต่างประเทศ (ลบหลังสร้างภาพเสร็จ)</span>
        </label>

        <button
          className="btn btn-primary btn-block"
          disabled={!ok}
          onClick={() => {
            grantConsent({ birthDate: birth, photo, overseas });
            onGranted();
          }}
        >
          ยินยอมและเลือกรูป
        </button>
        <button className="btn btn-ghost btn-block" onClick={onUseModel}>
          ใช้หุ่นตัวอย่างแทน
        </button>
      </div>
    </div>
  );
}
