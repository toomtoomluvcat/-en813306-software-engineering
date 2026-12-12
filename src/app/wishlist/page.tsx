"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Icon } from "@/components/Icon";
import { ProductCard } from "@/components/ProductCard";
import { TopBar } from "@/components/TopBar";
import { getProduct, getShop } from "@/lib/data";
import { timeAgo } from "@/lib/format";
import { useApp } from "@/lib/store";
import styles from "./wishlist.module.scss";

export default function WishlistPage() {
  const { favorites, pins, togglePin, simulateRestock, showToast, ready } = useApp();
  const [tab, setTab] = useState<"pins" | "fav">("pins");
  const activePins = pins.filter((p) => !p.restocked);
  const favProducts = favorites.map(getProduct).filter((p) => !!p);

  return (
    <main>
      <TopBar title="รายการที่รอ & ถูกใจ" />
      <div className={styles.tabs} role="tablist">
        <button role="tab" aria-selected={tab === "pins"} className={tab === "pins" ? styles.on : ""} onClick={() => setTab("pins")}>
          <Icon name="push-pin" weight={tab === "pins" ? "fill" : "regular"} size={18} /> ปักหมุดไซส์ ({ready ? activePins.length : 0})
        </button>
        <button role="tab" aria-selected={tab === "fav"} className={tab === "fav" ? styles.on : ""} onClick={() => setTab("fav")}>
          <Icon name="heart" weight={tab === "fav" ? "fill" : "regular"} size={18} /> ถูกใจ ({ready ? favProducts.length : 0})
        </button>
      </div>

      {tab === "pins" &&
        (ready && activePins.length === 0 ? (
          <div className="empty">
            <Icon name="push-pin" weight="thin" size={64} />
            <h3>ยังไม่ได้ปักหมุดไซส์ไหน</h3>
            <p>เจอชุดที่ชอบแต่ไซส์หมด? กดปักหมุดไว้ ร้านจะรู้ว่ามีคนรอ และเราจะแจ้งเตือนเมื่อมีของ</p>
          </div>
        ) : (
          <>
            <p className={styles.info}>
              <Icon name="info" size={16} /> ร้านเห็นจำนวนคนที่รอแต่ละไซส์ (ไม่เห็นข้อมูลส่วนตัวของคุณ)
            </p>
            <ul className={styles.pins}>
              {activePins.map((pin) => {
                const p = getProduct(pin.productId);
                if (!p) return null;
                const size = p.sizes.find((s) => s.label === pin.size);
                return (
                  <li key={pin.id} className={styles.pin}>
                    <Link href={`/products/${p.id}`} className={styles.thumb}>
                      <Image src={p.image} alt="" fill sizes="72px" />
                    </Link>
                    <div className={styles.pinBody}>
                      <small>{getShop(p.shopId)?.name}</small>
                      <p>{p.name}</p>
                      <span className={styles.sizeTag}>
                        <Icon name="push-pin" weight="fill" size={12} /> รอไซส์ {pin.size} · {(size?.waiting ?? 0) + 1} คนรอ
                      </span>
                      <small>ปักหมุด {timeAgo(pin.createdAt)}</small>
                      <div className={styles.pinActions}>
                        <button
                          className="btn btn-ghost btn-sm"
                          onClick={() => {
                            togglePin(p.id, pin.size);
                            showToast("ยกเลิกปักหมุดแล้ว");
                          }}
                        >
                          ยกเลิก
                        </button>
                        <button
                          className="btn btn-outline btn-sm"
                          title="สำหรับสาธิต: จำลองว่าร้านเติมสต็อกแล้ว"
                          onClick={() => {
                            simulateRestock(pin.id);
                            showToast("จำลอง: ร้านเติมสต็อกแล้ว ดูแจ้งเตือน");
                          }}
                        >
                          <Icon name="flask" size={14} /> จำลองร้านเติมของ
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </>
        ))}

      {tab === "fav" &&
        (ready && favProducts.length === 0 ? (
          <div className="empty">
            <Icon name="heart" weight="thin" size={64} />
            <h3>ยังไม่มีรายการถูกใจ</h3>
            <Link href="/explore" className="btn btn-primary">
              ไปสำรวจ
            </Link>
          </div>
        ) : (
          <div className={styles.grid}>
            {favProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        ))}
    </main>
  );
}
