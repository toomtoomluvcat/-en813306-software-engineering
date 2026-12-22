"use client";

import { useState } from "react";
import ui from "@/components/admin/admin-ui.module.scss";
import { JobForm } from "@/components/admin/JobForm";
import { JobTimeline } from "@/components/admin/JobTimeline";
import { StatTile } from "@/components/admin/StatTile";
import { useSchedule } from "@/components/admin/useSchedule";
import { Icon } from "@/components/Icon";
import { earliestStart, formatDay, isLate } from "@/lib/schedule";
import { useApp } from "@/lib/store";
import styles from "./schedule.module.scss";

const RANGES = [14, 30];
const LEAD = 3; // จำนวนวันก่อนวันนี้ที่แสดงตอนเปิดหน้า

export default function AdminSchedule() {
  const { adminShopId, setCapacity } = useApp();
  const schedule = useSchedule();
  const [range, setRange] = useState(14);
  const [offset, setOffset] = useState(0);
  const [selected, setSelected] = useState<string | null>(null); // id ของงาน หรือ "new"

  const { now, cap, jobs: all } = schedule ?? { now: 0, cap: 1, jobs: [] };
  const free = earliestStart(all, now, 1, cap, now);
  const active = all.filter((j) => j.stage !== "done");
  const late = active.filter((j) => isLate(j, now));
  const soon = active.filter((j) => j.due >= now && j.due <= now + 7);
  const from = now - LEAD + offset;
  const job = all.find((j) => j.id === selected);

  return (
    <>
      <div className={ui.pageHead}>
        <div>
          <p>วางคิวงานตัดเย็บ รู้ก่อนรับงานว่าทำทันไหม</p>
          <h1>ตารางงาน</h1>
        </div>
        <button className="btn btn-primary btn-sm" onClick={() => setSelected("new")} disabled={!schedule}>
          <Icon name="plus" weight="bold" size={16} /> เพิ่มงาน
        </button>
      </div>

      {!schedule ? (
        <div className={ui.skeleton} style={{ height: 360 }} />
      ) : (
        <div className={ui.grid}>
          <div className={ui.kpis}>
            <StatTile label="งานที่ค้างอยู่" icon="scissors" value={`${active.length} งาน`} />
            <StatTile label="ส่งภายใน 7 วัน" icon="calendar-check" value={`${soon.length} งาน`} hint={soon[0] && `ถัดไป ${formatDay(soon[0].due)}`} />
            <StatTile label="เลยกำหนด" icon="warning" value={`${late.length} งาน`} />
            <StatTile label="คิวว่างเร็วสุด" icon="calendar-plus" value={free === now ? "วันนี้" : formatDay(free)} />
          </div>

          {(selected === "new" || job) && (
            <JobForm key={`${adminShopId}-${selected}`} job={job} schedule={schedule} onClose={() => setSelected(null)} />
          )}

          <section className={ui.card}>
            <div className={ui.cardHead}>
              <h2>
                {formatDay(from)} – {formatDay(from + range - 1, { day: "numeric", month: "short", year: "2-digit" })}
              </h2>
              <div className={ui.headTools}>
                <label className={styles.capacity}>
                  ทำพร้อมกันได้
                  <select value={cap} onChange={(e) => setCapacity(adminShopId, Number(e.target.value))}>
                    {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                      <option key={n} value={n}>
                        {n} งาน
                      </option>
                    ))}
                  </select>
                </label>
                <div className={styles.pager}>
                  <button onClick={() => setOffset(offset - 7)} aria-label="ย้อนกลับ 7 วัน">
                    <Icon name="caret-left" size={16} />
                  </button>
                  <button onClick={() => setOffset(0)} disabled={offset === 0}>
                    วันนี้
                  </button>
                  <button onClick={() => setOffset(offset + 7)} aria-label="ถัดไป 7 วัน">
                    <Icon name="caret-right" size={16} />
                  </button>
                </div>
                <div className={ui.segment} role="group" aria-label="ช่วงที่แสดง">
                  {RANGES.map((r) => (
                    <button key={r} className={range === r ? ui.segOn : undefined} onClick={() => setRange(r)} aria-pressed={range === r}>
                      {r} วัน
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <JobTimeline cap={cap} jobs={all} from={from} days={range} now={now} selected={selected} onSelect={setSelected} />
          </section>
        </div>
      )}
    </>
  );
}
