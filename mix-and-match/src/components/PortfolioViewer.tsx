"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { PortfolioItem } from "@/lib/data";
import { baht } from "@/lib/format";
import { Icon } from "./Icon";
import styles from "./PortfolioViewer.module.scss";

interface Props {
  shopName: string;
  items: PortfolioItem[];
  start: number;
  onClose: () => void;
}

/** ดูตัวอย่างงานของร้านแบบเต็มจอ ปัดซ้าย-ขวาได้ พร้อมคำอธิบายงาน */
export function PortfolioViewer({ shopName, items, start, onClose }: Props) {
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(start);

  const go = (i: number) => {
    const el = track.current;
    if (!el) return;
    const n = Math.max(0, Math.min(items.length - 1, i));
    el.scrollTo({ left: n * el.clientWidth, behavior: "smooth" });
  };

  useEffect(() => {
    const el = track.current;
    if (el) el.scrollLeft = start * el.clientWidth;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [start]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") go(index + 1);
      if (e.key === "ArrowLeft") go(index - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <div className={styles.viewer} role="dialog" aria-modal="true" aria-label={`ตัวอย่างงานของ ${shopName}`}>
      <header className={styles.head}>
        <div>
          <strong>ตัวอย่างงานของ {shopName}</strong>
          <small>
            {index + 1} / {items.length}
          </small>
        </div>
        <button onClick={onClose} aria-label="ปิด">
          <Icon name="x" weight="bold" size={22} />
        </button>
      </header>

      <div
        ref={track}
        className={styles.track}
        onScroll={(e) => {
          const el = e.currentTarget;
          setIndex(Math.round(el.scrollLeft / el.clientWidth));
        }}
      >
        {items.map((it, i) => (
          <figure key={it.image + i} className={styles.slide}>
            <div className={styles.media}>
              <Image src={it.image} alt={it.title} fill sizes="(max-width: 480px) 100vw, 480px" />
            </div>
            <figcaption className={styles.caption}>
              <h3>{it.title}</h3>
              <p>{it.detail}</p>
              <dl>
                <div>
                  <dt>เนื้อผ้า</dt>
                  <dd>{it.material}</dd>
                </div>
                <div>
                  <dt>ราคาที่รับทำ</dt>
                  <dd>{baht(it.price)}</dd>
                </div>
                <div>
                  <dt>ใช้เวลา</dt>
                  <dd>{it.days} วัน</dd>
                </div>
              </dl>
            </figcaption>
          </figure>
        ))}
      </div>

      {items.length > 1 && (
        <>
          <button className={`${styles.nav} ${styles.prev}`} onClick={() => go(index - 1)} disabled={index === 0} aria-label="ก่อนหน้า">
            <Icon name="caret-left" weight="bold" size={20} />
          </button>
          <button className={`${styles.nav} ${styles.next}`} onClick={() => go(index + 1)} disabled={index === items.length - 1} aria-label="ถัดไป">
            <Icon name="caret-right" weight="bold" size={20} />
          </button>
          <div className={styles.dots}>
            {items.map((_, i) => (
              <button key={i} className={i === index ? styles.dotOn : ""} onClick={() => go(i)} aria-label={`งานที่ ${i + 1}`} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
