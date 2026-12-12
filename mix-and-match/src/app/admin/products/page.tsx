"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import ui from "@/components/admin/admin-ui.module.scss";
import { Icon } from "@/components/Icon";
import { CATEGORY_LABEL, productsOfShop, STRETCH_LABEL } from "@/lib/data";
import { baht } from "@/lib/format";
import { useApp } from "@/lib/store";
import styles from "./products.module.scss";

type Filter = "all" | "out" | "waiting";

export default function AdminProducts() {
  const { adminShopId, live, pins, restockSize, showToast, ready } = useApp();
  const [filter, setFilter] = useState<Filter>("all");
  const [qty, setQty] = useState<Record<string, string>>({});

  const userWaiting = (pid: string, size: string) =>
    ready ? pins.filter((p) => p.productId === pid && p.size === size && !p.restocked).length : 0;

  const items = productsOfShop(adminShopId)
    .map(live)
    .map((p) => ({
      p,
      sizes: p.sizes.map((s) => ({ ...s, totalWaiting: s.stock === 0 ? s.waiting + userWaiting(p.id, s.label) : 0 })),
    }))
    .filter(({ sizes }) =>
      filter === "all" ? true : filter === "out" ? sizes.some((s) => s.stock === 0) : sizes.some((s) => s.totalWaiting > 0),
    );

  const restock = (pid: string, size: string) => {
    const key = `${pid}|${size}`;
    const n = Number(qty[key] || 5);
    if (!(n > 0 && n <= 999)) {
      showToast("ใส่จำนวน 1–999");
      return;
    }
    const notified = restockSize(pid, size, n);
    setQty((q) => ({ ...q, [key]: "" }));
    showToast(`เติมไซส์ ${size} +${n} ชิ้นแล้ว${notified ? ` · แจ้งเตือนลูกค้า ${notified} คนในเครื่องนี้` : ""}`);
  };

  return (
    <>
      <div className={ui.pageHead}>
        <div>
          <p>เติมสต็อกไซส์ที่หมด ระบบจะแจ้งเตือนลูกค้าที่ปักหมุดรอให้ทันที</p>
          <h1>สินค้า & สต็อก</h1>
        </div>
        <div className={ui.segment} role="group" aria-label="ตัวกรอง">
          {(
            [
              ["all", "ทั้งหมด"],
              ["out", "มีไซส์หมด"],
              ["waiting", "มีคนรอ"],
            ] as const
          ).map(([id, label]) => (
            <button key={id} className={filter === id ? ui.segOn : undefined} onClick={() => setFilter(id)} aria-pressed={filter === id}>
              {label}
            </button>
          ))}
        </div>
      </div>

      {items.length === 0 ? (
        <div className={ui.card}>
          <p className={ui.empty}>ไม่มีสินค้าตามตัวกรองนี้</p>
        </div>
      ) : (
        <div className={styles.list}>
          {items.map(({ p, sizes }) => (
            <article key={p.id} className={`${ui.card} ${styles.item}`}>
              <div className={styles.head}>
                <div className={styles.img}>
                  <Image src={p.image} alt="" fill sizes="72px" />
                </div>
                <div className={styles.info}>
                  <Link href={`/products/${p.id}`} target="_blank" className={styles.name}>
                    {p.name}
                  </Link>
                  <small>
                    {CATEGORY_LABEL[p.category]} · {STRETCH_LABEL[p.stretch]} · {baht(p.price)}
                  </small>
                  {!p.sizes.some((s) => s.bust || s.waist || s.hip) && (
                    <span className={styles.warn}>
                      <Icon name="warning" size={12} /> ยังไม่ได้กรอกขนาด ลูกค้าจะเทียบไซส์ไม่ได้
                    </span>
                  )}
                </div>
              </div>
              <table className={ui.table}>
                <thead>
                  <tr>
                    <th>ไซส์</th>
                    <th className={ui.num}>คงเหลือ</th>
                    <th className={ui.num}>คนรอ</th>
                    <th className={ui.num}>เติมสต็อก</th>
                  </tr>
                </thead>
                <tbody>
                  {sizes.map((s) => {
                    const key = `${p.id}|${s.label}`;
                    return (
                      <tr key={s.label}>
                        <td>
                          <b>{s.label}</b>
                        </td>
                        <td className={ui.num}>{s.stock === 0 ? <span className={styles.out}>หมด</span> : s.stock}</td>
                        <td className={ui.num}>
                          {s.totalWaiting > 0 ? (
                            <span className={styles.waiting}>
                              <Icon name="push-pin" weight="fill" size={12} /> {s.totalWaiting}
                            </span>
                          ) : (
                            "–"
                          )}
                        </td>
                        <td className={ui.num}>
                          <div className={styles.restock}>
                            <input
                              inputMode="numeric"
                              placeholder="5"
                              value={qty[key] ?? ""}
                              onChange={(e) => setQty((q) => ({ ...q, [key]: e.target.value.replace(/\D/g, "") }))}
                              aria-label={`จำนวนที่เติม ไซส์ ${s.label}`}
                            />
                            <button className={s.totalWaiting > 0 ? styles.btnHot : undefined} onClick={() => restock(p.id, s.label)}>
                              เติม
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </article>
          ))}
        </div>
      )}
    </>
  );
}
