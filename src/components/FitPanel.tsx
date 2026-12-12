"use client";

import type { Product } from "@/lib/data";
import { FIT_LABEL, type FitStatus, POINT_LABEL, summarizeFit, type Body } from "@/lib/fit";
import { useApp } from "@/lib/store";
import { Icon } from "./Icon";
import styles from "./FitPanel.module.scss";

const TONE: Record<FitStatus, string> = {
  good: styles.good,
  "maybe-tight": styles.warn,
  loose: styles.warn,
  tight: styles.bad,
  stretch: styles.neutral,
  "no-data": styles.neutral,
};

/** ผลเทียบไซส์รายไซส์ รายจุด + ปุ่มปักหมุดเมื่อไซส์ที่เหมาะหมด */
export function FitPanel({ product, body, onPick }: { product: Product; body: Body; onPick?: (size: string) => void }) {
  const { isPinned, togglePin, showToast } = useApp();
  const fit = summarizeFit(product, body);

  if (!fit.canEvaluate) {
    return (
      <div className="notice">
        <Icon name="info" size={18} />
        <span>
          {product.stretch === "high"
            ? "ผ้ายืดมาก ประเมินจากตัวเลขไม่ได้ — ลองถามร้านในแชตได้เลย"
            : "ไม่มีข้อมูลขนาด ลองถามร้าน"}
        </span>
      </div>
    );
  }

  const best = fit.best;
  const pinned = best ? isPinned(product.id, best.size.label) : false;

  return (
    <div className={styles.panel}>
      <div className={`${styles.verdict} ${best ? (fit.bestOutOfStock ? styles.vWarn : styles.vGood) : styles.vBad}`}>
        <Icon name={best ? (fit.bestOutOfStock ? "push-pin" : "check-circle") : "warning-circle"} weight="fill" size={28} />
        <div>
          {best && !fit.bestOutOfStock && (
            <>
              <strong>ไซส์ {best.size.label} น่าจะพอดีกับคุณ</strong>
              <p>มีของพร้อมส่ง {best.size.stock} ชิ้น</p>
            </>
          )}
          {best && fit.bestOutOfStock && (
            <>
              <strong>ไซส์ที่พอดีคือ {best.size.label} แต่ตอนนี้หมด</strong>
              <p>ปักหมุดไว้ ร้านจะรู้ว่ามีคนรอ และเราจะแจ้งเตือนเมื่อมีของ</p>
            </>
          )}
          {!best && (
            <>
              <strong>ยังไม่มีไซส์ที่พอดีกับคุณ</strong>
              <p>ดูรายละเอียดรายจุดด้านล่าง หรือออกแบบให้ร้านตัดตามสัดส่วน</p>
            </>
          )}
        </div>
      </div>

      {best && fit.bestOutOfStock && (
        <button
          className={`btn btn-block ${pinned ? "btn-outline" : "btn-accent"}`}
          onClick={() =>
            showToast(
              togglePin(product.id, best.size.label)
                ? `ปักหมุดไซส์ ${best.size.label} แล้ว จะแจ้งเตือนเมื่อมีของ`
                : "ยกเลิกปักหมุดแล้ว",
            )
          }
        >
          <Icon name="push-pin" weight={pinned ? "fill" : "bold"} size={18} />
          {pinned ? `ปักหมุดไซส์ ${best.size.label} แล้ว` : `ปักหมุดรอไซส์ ${best.size.label}`}
          <span className={styles.waiting}>รออยู่ {best.size.waiting + (pinned ? 1 : 0)} คน</span>
        </button>
      )}

      <ul className={styles.list}>
        {fit.results.map((r) => (
          <li key={r.size.label} className={best?.size.label === r.size.label ? styles.isBest : undefined}>
            <button className={styles.row} onClick={() => onPick?.(r.size.label)} disabled={!onPick}>
              <span className={styles.sizeLabel}>{r.size.label}</span>
              <span className={styles.points}>
                {r.points.map((p) => (
                  <span key={p.point} className={TONE[p.status]}>
                    {POINT_LABEL[p.point]} {p.ease > 0 ? "+" : ""}
                    {p.ease}
                  </span>
                ))}
              </span>
              <span className={`${styles.status} ${TONE[r.status]}`}>{FIT_LABEL[r.status]}</span>
              {r.size.stock === 0 && <span className={styles.out}>หมด</span>}
            </button>
          </li>
        ))}
      </ul>
      <p className={styles.foot}>
        ตัวเลข = ส่วนเผื่อ (ซม.) ของชุดเทียบกับตัวคุณ · คำนวณในเครื่องคุณ ไม่ส่งและไม่เก็บสัดส่วน
      </p>
    </div>
  );
}
