import type { CSSProperties } from "react";
import { dueText, formatDay, isLate, isWeekend, type Job, loadOn, STAGES } from "@/lib/schedule";
import { Icon } from "../Icon";
import ui from "./admin-ui.module.scss";
import styles from "./JobTimeline.module.scss";

interface Props {
  jobs: Job[];
  /** จำนวนงานที่ทำพร้อมกันได้ */
  cap: number;
  /** วันแรกที่แสดง */
  from: number;
  days: number;
  now: number;
  selected: string | null;
  onSelect: (id: string) => void;
}

/** ไทม์ไลน์งาน: หนึ่งแถวต่อหนึ่งงาน แท่งยาวจากวันเริ่มถึงวันส่ง งานที่เลยกำหนดมีหางลายแดงถึงวันนี้ */
export function JobTimeline({ jobs, cap, from, days, now, selected, onSelect }: Props) {
  const to = from + days - 1;
  const lastDay = (j: Job) => (isLate(j, now) ? now : j.due);
  const visible = jobs.filter((j) => j.start <= to && lastDay(j) >= from);
  const hidden = jobs.length - visible.length;
  const columns = Array.from({ length: days }, (_, i) => from + i);

  // ตำแหน่งแท่งเป็น % ของช่วงที่แสดง ตัดส่วนที่ล้นออก
  const span = (a: number, b: number): CSSProperties => {
    const start = Math.max(a, from);
    return { left: `${((start - from) / days) * 100}%`, width: `${((Math.min(b, to) - start + 1) / days) * 100}%` };
  };
  const dayClass = (d: number) => [styles.day, isWeekend(d) && styles.weekend, d === now && styles.today].filter(Boolean).join(" ");

  return (
    <>
      <div className={styles.scroll} tabIndex={0} role="region" aria-label="ไทม์ไลน์งาน เลื่อนซ้ายขวาได้">
        <div className={styles.inner} style={{ "--days": days } as CSSProperties}>
          <div className={styles.head} aria-hidden>
            <span className={styles.corner}>งาน</span>
            <div className={styles.track}>
              {columns.map((d) => (
                <span key={d} className={dayClass(d)}>
                  <small>{formatDay(d, { weekday: "narrow" })}</small>
                  {formatDay(d, { day: "numeric" })}
                </span>
              ))}
            </div>
          </div>

          <div className={styles.load}>
            <span className={styles.label}>งานต่อวัน (รับได้ {cap})</span>
            <div className={styles.track}>
              {columns.map((d) => {
                const n = d < now ? 0 : loadOn(jobs, d, now);
                const level = n > cap ? styles.over : n === cap ? styles.full : "";
                return (
                  <span key={d} className={`${dayClass(d)} ${level}`} title={d < now ? undefined : `${formatDay(d)}: ${n} งาน${n > cap ? " เกินกำลัง" : n === cap ? " คิวเต็ม" : ""}`}>
                    {d < now ? "" : n}
                  </span>
                );
              })}
            </div>
          </div>

          {visible.map((j) => {
            const late = isLate(j, now);
            const stage = STAGES.find((s) => s.id === j.stage)!;
            return (
              <button
                key={j.id}
                className={`${styles.row} ${selected === j.id ? styles.selected : ""}`}
                onClick={() => onSelect(j.id)}
                aria-pressed={selected === j.id}
                aria-label={`${j.title} ลูกค้า ${j.customer || "ไม่ระบุ"} ${stage.label} ${formatDay(j.start)} ถึง ${formatDay(j.due)} ${dueText(j, now)}`}
              >
                <span className={styles.label}>
                  <strong>{j.title}</strong>
                  <small className={late ? styles.lateText : undefined}>{dueText(j, now)}</small>
                </span>
                <span className={styles.track}>
                  {columns.map((d) => (
                    <span key={d} className={dayClass(d)} />
                  ))}
                  {j.due >= from && (
                    <span className={`${styles.bar} ${styles[j.stage]}`} style={span(j.start, j.due)}>
                      <Icon name={stage.icon} weight="fill" size={14} />
                      <span>{stage.label}</span>
                    </span>
                  )}
                  {late && <span className={styles.tail} style={span(j.due + 1, now)} />}
                </span>
              </button>
            );
          })}
        </div>
      </div>
      <p className={styles.legend}>แถวงานต่อวัน: ขีดดำ = คิวเต็ม · ตัวเลขแดง = เกินกำลัง เสี่ยงทำไม่ทัน</p>
      {visible.length === 0 && <p className={ui.empty}>ไม่มีงานในช่วงนี้</p>}
      {hidden > 0 && <p className={styles.hidden}>อีก {hidden} งานอยู่นอกช่วงที่แสดง</p>}
    </>
  );
}
