"use client";

import { useEffect, useRef, useState } from "react";
import type { DailyPoint } from "@/lib/insights";
import styles from "./admin-ui.module.scss";

type Metric = "views" | "tryOns" | "orderClicks";

const fmtDay = (ts: number) => new Date(ts).toLocaleDateString("th-TH", { day: "numeric", month: "short", timeZone: "Asia/Bangkok" });

/** ขั้นแกน Y เป็นเลขกลม (1, 2, 5 × 10ⁿ) ประมาณ 4–5 ช่อง */
function niceTicks(v: number) {
  const raw = Math.max(v, 1) / 5;
  const p = 10 ** Math.floor(Math.log10(raw));
  const n = raw / p;
  const step = (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * p;
  const count = Math.max(1, Math.ceil(v / step));
  return Array.from({ length: count + 1 }, (_, i) => i * step);
}

/** กราฟแท่งรายวัน 1 ชุดข้อมูล พร้อม tooltip เมื่อชี้/แตะ และมุมมองตาราง */
export function DailyChart({ data, metric, unit }: { data: DailyPoint[]; metric: Metric; unit: string }) {
  const wrap = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [hover, setHover] = useState<number | null>(null);
  const [table, setTable] = useState(false);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setWidth(e.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const H = 220;
  const m = { l: 36, r: 8, t: 12, b: 26 };
  const values = data.map((d) => d[metric]);
  const ticks = niceTicks(Math.max(...values));
  const max = ticks[ticks.length - 1];
  const plotW = Math.max(0, width - m.l - m.r);
  const plotH = H - m.t - m.b;
  const step = data.length ? plotW / data.length : 0;
  const barW = Math.max(1, step - 2); // ช่องว่าง 2px ระหว่างแท่ง
  const y = (v: number) => m.t + plotH - (v / max) * plotH;
  const labelEvery = Math.ceil(data.length / Math.max(2, Math.floor(plotW / 64)));
  const r = Math.min(4, barW / 2);

  const bar = (i: number, v: number) => {
    const x = m.l + i * step + 1;
    const top = y(v);
    const h = m.t + plotH - top;
    if (h <= 0) return "";
    const rr = Math.min(r, h);
    return `M${x},${top + h} V${top + rr} Q${x},${top} ${x + rr},${top} H${x + barW - rr} Q${x + barW},${top} ${x + barW},${top + rr} V${top + h} Z`;
  };

  const hovered = hover !== null ? data[hover] : null;

  return (
    <div className={styles.chart}>
      <div className={styles.chartTools}>
        <button className={styles.linkBtn} onClick={() => setTable((t) => !t)}>
          {table ? "ดูเป็นกราฟ" : "ดูเป็นตาราง"}
        </button>
      </div>

      {table ? (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>วันที่</th>
                <th className={styles.num}>{unit}</th>
              </tr>
            </thead>
            <tbody>
              {[...data].reverse().map((d) => (
                <tr key={d.ts}>
                  <td>{fmtDay(d.ts)}</td>
                  <td className={styles.num}>{d[metric].toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div ref={wrap} className={styles.plot}>
          {width > 0 && (
            <svg
              width={width}
              height={H}
              role="img"
              aria-label={`กราฟ${unit}รายวัน ${data.length} วัน`}
              onPointerMove={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const i = Math.floor((e.clientX - rect.left - m.l) / step);
                setHover(i >= 0 && i < data.length ? i : null);
              }}
              onPointerLeave={() => setHover(null)}
            >
              {ticks.map((t) => (
                <g key={t}>
                  <line x1={m.l} x2={width - m.r} y1={y(t)} y2={y(t)} className={t === 0 ? styles.baseline : styles.gridLine} />
                  <text x={m.l - 6} y={y(t)} className={styles.axisY}>
                    {t.toLocaleString()}
                  </text>
                </g>
              ))}
              {data.map((d, i) => (
                <path key={d.ts} d={bar(i, d[metric])} className={hover === i ? styles.barOn : styles.bar} />
              ))}
              {data.map((d, i) =>
                i % labelEvery === 0 ? (
                  <text key={d.ts} x={m.l + i * step + step / 2} y={H - 6} className={styles.axisX}>
                    {fmtDay(d.ts)}
                  </text>
                ) : null,
              )}
            </svg>
          )}
          {hovered && hover !== null && (
            <div
              className={styles.tooltip}
              style={{
                left: Math.min(Math.max(m.l + hover * step + step / 2, 60), width - 60),
                top: Math.max(0, y(hovered[metric]) - 52),
              }}
            >
              <small>{fmtDay(hovered.ts)}</small>
              <strong>
                {hovered[metric].toLocaleString()} {unit}
              </strong>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
