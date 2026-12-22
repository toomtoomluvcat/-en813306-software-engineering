"use client";

import { useState } from "react";
import { dayToInput, dueText, earliestStart, formatDay, inputToDay, type Job, STAGES } from "@/lib/schedule";
import { useApp } from "@/lib/store";
import { Icon } from "../Icon";
import ui from "./admin-ui.module.scss";
import styles from "./JobForm.module.scss";

/** เพิ่มงานใหม่ (ไม่ส่ง job) หรือแก้งานเดิม */
export function JobForm({ job, schedule, onClose }: { job?: Job; schedule: { now: number; cap: number; jobs: Job[] }; onClose: () => void }) {
  const { now, cap, jobs } = schedule;
  const { adminShopId, saveJob, removeJob, showToast } = useApp();
  const [title, setTitle] = useState(job?.title ?? "");
  const [customer, setCustomer] = useState(job?.customer ?? "");
  const [price, setPrice] = useState(job ? String(job.price) : "");
  const [start, setStart] = useState(dayToInput(job?.start ?? now));
  const [due, setDue] = useState(dayToInput(job?.due ?? now + 7));
  const [stage, setStage] = useState(job?.stage ?? "queued");

  const badDates = !!start && !!due && due < start;
  // คิวชน: ถ้าช่วงที่เลือก (นับจากวันนี้) มีวันที่งานอื่นเต็มอยู่แล้ว เสนอช่วงว่างถัดไป
  const from = Math.max(inputToDay(start), now);
  const length = inputToDay(due) - from + 1;
  const others = jobs.filter((j) => j.id !== job?.id);
  const slot = stage !== "done" && start && due && length > 0 ? earliestStart(others, from, length, cap, now) : from;
  const valid = title.trim() !== "" && !!start && !!due && !badDates;

  return (
    <section className={ui.card} aria-label={job ? "แก้ไขงาน" : "เพิ่มงาน"}>
      <div className={ui.cardHead}>
        <h2>{job ? job.title : "เพิ่มงานใหม่"}</h2>
        <button className={styles.close} onClick={onClose} aria-label="ปิด">
          <Icon name="x" size={18} />
        </button>
        {job && (
          <p>
            {dueText(job, now)}
            {job.postId && " · มาจากคำขอออกแบบที่ลูกค้าเลือกร้านคุณ"}
          </p>
        )}
      </div>

      <form
        className={styles.form}
        onSubmit={(e) => {
          e.preventDefault();
          if (!valid) return;
          saveJob({
            ...job,
            shopId: job?.shopId ?? adminShopId,
            title: title.trim(),
            customer: customer.trim(),
            price: Number(price),
            start: inputToDay(start),
            due: inputToDay(due),
            stage,
          });
          showToast(job ? "บันทึกตารางงานแล้ว" : "เพิ่มงานลงตารางแล้ว");
          onClose();
        }}
      >
        <div className={styles.stages} role="group" aria-label="สถานะงาน">
          {STAGES.map((s) => (
            <button key={s.id} type="button" className={stage === s.id ? styles.on : undefined} onClick={() => setStage(s.id)} aria-pressed={stage === s.id}>
              <Icon name={s.icon} weight={stage === s.id ? "fill" : "regular"} size={16} /> {s.label}
            </button>
          ))}
        </div>
        <div className={styles.fields}>
          <label className={`field ${styles.wide}`}>
            <span>ชื่องาน</span>
            <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="เช่น เดรสออกงานสีม่วง" />
          </label>
          <label className="field">
            <span>ลูกค้า</span>
            <input className="input" value={customer} onChange={(e) => setCustomer(e.target.value)} placeholder="ชื่อในแชต" />
          </label>
          <label className="field">
            <span>ราคา (บาท)</span>
            <input className="input" inputMode="numeric" value={price} onChange={(e) => setPrice(e.target.value.replace(/\D/g, ""))} />
          </label>
          <label className="field">
            <span>วันเริ่ม</span>
            <input className="input" type="date" value={start} onChange={(e) => setStart(e.target.value)} />
          </label>
          <label className="field">
            <span>วันส่งมอบ</span>
            <input className="input" type="date" value={due} min={start} onChange={(e) => setDue(e.target.value)} aria-invalid={badDates} />
          </label>
        </div>
        {badDates && (
          <p className={styles.error} role="alert">
            วันส่งมอบต้องไม่ก่อนวันเริ่ม
          </p>
        )}
        {slot > from && (
          <p className={styles.clash} role="status">
            <Icon name="warning" weight="fill" size={16} /> ช่วงนี้มีงานเต็ม {cap} งานแล้ว อาจทำไม่ทัน
            <button
              type="button"
              onClick={() => {
                setStart(dayToInput(slot));
                setDue(dayToInput(slot + length - 1));
              }}
            >
              เลื่อนไปคิวว่าง {formatDay(slot)} – {formatDay(slot + length - 1)}
            </button>
          </p>
        )}
        <div className={styles.actions}>
          {job && !job.postId && (
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => {
                removeJob(job.id);
                showToast("ลบงานแล้ว");
                onClose();
              }}
            >
              <Icon name="trash" size={16} /> ลบงาน
            </button>
          )}
          <button className="btn btn-primary btn-sm" disabled={!valid}>
            <Icon name="check" weight="bold" size={16} /> บันทึก
          </button>
        </div>
      </form>
    </section>
  );
}
