"use client";

import { useState } from "react";
import { estimateBody, isBodyValid, type Body } from "@/lib/fit";
import { useApp } from "@/lib/store";
import { Icon } from "./Icon";
import styles from "./BodyForm.module.scss";

/** กรอกสัดส่วน (หรือให้ AI ประมาณจากส่วนสูง/น้ำหนัก) — เก็บในหน่วยความจำเท่านั้น */
export function BodyForm({ onDone, compact }: { onDone?: (b: Body) => void; compact?: boolean }) {
  const { body, setBody, showToast } = useApp();
  const [gender, setGender] = useState<"f" | "m">("f");
  const [height, setHeight] = useState("");
  const [weight, setWeight] = useState("");
  const [vals, setVals] = useState({
    bust: body?.bust?.toString() ?? "",
    waist: body?.waist?.toString() ?? "",
    hip: body?.hip?.toString() ?? "",
  });

  const parsed = { bust: Number(vals.bust), waist: Number(vals.waist), hip: Number(vals.hip) };
  const valid = isBodyValid(parsed);
  const anyFilled = vals.bust || vals.waist || vals.hip;

  const estimate = () => {
    const h = Number(height);
    const w = Number(weight);
    if (!(h >= 120 && h <= 220 && w >= 30 && w <= 200)) {
      showToast("กรอกส่วนสูง 120–220 ซม. และน้ำหนัก 30–200 กก.");
      return;
    }
    const b = estimateBody(h, w, gender);
    setVals({ bust: String(b.bust), waist: String(b.waist), hip: String(b.hip) });
  };

  return (
    <div className={styles.form}>
      {!compact && (
        <div className={styles.estimate}>
          <p className={styles.estimateTitle}>
            <Icon name="sparkle" weight="fill" size={16} /> ไม่รู้สัดส่วน? ให้ AI ประมาณให้
          </p>
          <div className={styles.row3}>
            <select className="input" value={gender} onChange={(e) => setGender(e.target.value as "f" | "m")} aria-label="รูปร่าง">
              <option value="f">หญิง</option>
              <option value="m">ชาย</option>
            </select>
            <input className="input" inputMode="numeric" placeholder="สูง (ซม.)" value={height} onChange={(e) => setHeight(e.target.value)} aria-label="ส่วนสูง" />
            <input className="input" inputMode="numeric" placeholder="หนัก (กก.)" value={weight} onChange={(e) => setWeight(e.target.value)} aria-label="น้ำหนัก" />
          </div>
          <button className="btn btn-ghost btn-sm" onClick={estimate}>
            ประมาณสัดส่วน
          </button>
        </div>
      )}

      <div className={styles.row3}>
        {(["bust", "waist", "hip"] as const).map((k) => (
          <label key={k} className="field">
            <span>{k === "bust" ? "รอบอก" : k === "waist" ? "รอบเอว" : "รอบสะโพก"} (ซม.)</span>
            <input
              className="input"
              inputMode="decimal"
              value={vals[k]}
              onChange={(e) => setVals((v) => ({ ...v, [k]: e.target.value }))}
              placeholder={k === "bust" ? "84" : k === "waist" ? "66" : "92"}
            />
          </label>
        ))}
      </div>
      {anyFilled && !valid && <p className={styles.error}>กรอกค่า 40–180 ซม. ให้ครบทั้ง 3 จุด</p>}

      <button
        className="btn btn-primary btn-block"
        disabled={!valid}
        onClick={() => {
          setBody(parsed);
          onDone?.(parsed);
          showToast("บันทึกสัดส่วนแล้ว (เฉพาะในแท็บนี้)");
        }}
      >
        <Icon name="ruler" size={18} /> เช็คไซส์ของฉัน
      </button>
      <p className={styles.privacy}>
        <Icon name="shield-check" size={14} /> สัดส่วนคำนวณในเครื่องคุณ ไม่ส่งและไม่เก็บไว้ ปิดแท็บแล้วหายไป
      </p>
    </div>
  );
}
