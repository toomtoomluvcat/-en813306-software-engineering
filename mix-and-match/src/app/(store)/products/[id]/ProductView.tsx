"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { BodyForm } from "@/components/BodyForm";
import { FitPanel } from "@/components/FitPanel";
import { Icon } from "@/components/Icon";
import { ProductCard } from "@/components/ProductCard";
import { TopBar } from "@/components/TopBar";
import { getProduct, getShop, products, STRETCH_LABEL } from "@/lib/data";
import { baht, compact } from "@/lib/format";
import { useApp } from "@/lib/store";
import styles from "./product.module.scss";

export function ProductView({ id }: { id: string }) {
  const router = useRouter();
  const { addToCart, favorites, toggleFavorite, isPinned, togglePin, showToast, body, ready, live } = useApp();
  const product = live(getProduct(id)!);
  const shop = getShop(product.shopId)!;
  const firstInStock = product.sizes.find((s) => s.stock > 0)?.label ?? null;
  const [size, setSize] = useState<string | null>(firstInStock);
  const [showBody, setShowBody] = useState(false);
  const fav = ready && favorites.includes(product.id);
  const selected = product.sizes.find((s) => s.label === size);
  const similar = products.filter((p) => p.category === product.category && p.id !== product.id).slice(0, 6);
  const hasMeasure = product.sizes.some((s) => s.bust || s.waist || s.hip);

  const add = (buyNow: boolean) => {
    if (!selected || selected.stock === 0) {
      showToast("เลือกไซส์ที่มีของก่อนนะ");
      return;
    }
    addToCart(product.id, selected.label);
    if (buyNow) router.push("/cart");
    else showToast(`ใส่ตะกร้าแล้ว · ไซส์ ${selected.label}`);
  };

  return (
    <main className={styles.page}>
      <TopBar transparent />
      <div className={styles.hero}>
        <Image src={product.image} alt={product.name} fill priority sizes="(max-width: 480px) 100vw, 480px" />
      </div>

      <section className={styles.info}>
        <div className={styles.priceRow}>
          <span className={styles.price}>{baht(product.price)}</span>
          {product.fullPrice && <s>{baht(product.fullPrice)}</s>}
        </div>
        <h1 className={styles.name}>{product.name}</h1>
        <p className={styles.meta}>
          <Icon name="star" weight="fill" size={14} /> {product.rating} · ขายแล้ว {compact(product.sold)} ชิ้น · {STRETCH_LABEL[product.stretch]}
        </p>
      </section>

      <Link href={`/try-on?product=${product.id}`} className={styles.tryOn}>
        <span className={styles.tryOnIcon}>
          <Icon name="sparkle" weight="fill" size={24} />
        </span>
        <div>
          <strong>ลองชุดนี้บนตัวคุณด้วย AI</strong>
          <small>อัปรูปเต็มตัว · AI บอกไซส์ที่พอดีให้ด้วย</small>
        </div>
        <Icon name="caret-right" weight="bold" size={20} />
      </Link>

      <section className={styles.section}>
        <div className={styles.sectionHead}>
          <h2>เลือกไซส์</h2>
          {selected && <span className="muted">{selected.stock > 0 ? `เหลือ ${selected.stock} ชิ้น` : "ไซส์นี้หมด"}</span>}
        </div>
        <div className={styles.sizes}>
          {product.sizes.map((s) => {
            const out = s.stock === 0;
            const pinned = ready && isPinned(product.id, s.label);
            return (
              <button
                key={s.label}
                className={`${styles.size} ${size === s.label ? styles.sizeOn : ""} ${out ? styles.sizeOut : ""}`}
                onClick={() => setSize(s.label)}
              >
                {s.label}
                {out && <Icon name="push-pin" weight={pinned ? "fill" : "regular"} size={12} className={styles.pinIcon} />}
              </button>
            );
          })}
        </div>

        {selected && selected.stock === 0 && (
          <div className={styles.pinBox}>
            <div>
              <strong>ไซส์ {selected.label} หมดชั่วคราว</strong>
              <p>มีคนรอไซส์นี้อยู่ {selected.waiting + (isPinned(product.id, selected.label) ? 1 : 0)} คน · ร้านจะเห็นยอดรอ</p>
            </div>
            <button
              className={`btn btn-sm ${isPinned(product.id, selected.label) ? "btn-outline" : "btn-accent"}`}
              onClick={() =>
                showToast(
                  togglePin(product.id, selected.label)
                    ? `ปักหมุดแล้ว จะแจ้งเตือนเมื่อไซส์ ${selected.label} มีของ`
                    : "ยกเลิกปักหมุดแล้ว",
                )
              }
            >
              <Icon name="push-pin" weight="fill" size={16} />
              {isPinned(product.id, selected.label) ? "ปักหมุดแล้ว" : "ปักหมุดรอ"}
            </button>
          </div>
        )}
      </section>

      <section className={styles.section}>
        <div className={styles.sectionHead}>
          <h2>ไซส์นี้พอดีกับฉันไหม?</h2>
          {body && (
            <button className={styles.link} onClick={() => setShowBody((v) => !v)}>
              แก้สัดส่วน
            </button>
          )}
        </div>
        {!hasMeasure ? (
          <div className="notice">
            <Icon name="info" size={18} /> ร้านยังไม่ได้กรอกขนาด ลองถามร้านในแชต
          </div>
        ) : body && !showBody ? (
          <FitPanel product={product} body={body} onPick={setSize} />
        ) : (
          <BodyForm onDone={() => setShowBody(false)} />
        )}
      </section>

      {hasMeasure && (
        <section className={styles.section}>
          <h2 className={styles.h2}>ตารางขนาด (ซม. วัดรอบตัว)</h2>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>ไซส์</th>
                <th>อก</th>
                <th>เอว</th>
                <th>สะโพก</th>
              </tr>
            </thead>
            <tbody>
              {product.sizes.map((s) => (
                <tr key={s.label}>
                  <td>{s.label}</td>
                  <td>{s.bust ?? "–"}</td>
                  <td>{s.waist ?? "–"}</td>
                  <td>{s.hip ?? "–"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      <section className={styles.section}>
        <h2 className={styles.h2}>รายละเอียด</h2>
        <p className={styles.desc}>{product.description}</p>
        <dl className={styles.specs}>
          <dt>เนื้อผ้า</dt>
          <dd>{product.material}</dd>
          <dt>ความยืด</dt>
          <dd>{STRETCH_LABEL[product.stretch]}</dd>
          <dt>สี</dt>
          <dd>{product.color}</dd>
        </dl>
      </section>

      <Link href={`/shops/${shop.id}`} className={styles.shop}>
        <div className={styles.shopAvatar}>
          <Image src={shop.cover} alt="" fill sizes="48px" />
        </div>
        <div>
          <strong>{shop.name}</strong>
          <small>
            {shop.location} · {shop.responseTime}
          </small>
        </div>
        <span className="btn btn-outline btn-sm">ดูร้าน</span>
      </Link>

      {similar.length > 0 && (
        <section className={styles.section}>
          <h2 className={styles.h2}>สินค้าคล้ายกัน</h2>
          <div className={styles.rail}>
            {similar.map((p) => (
              <ProductCard key={p.id} product={p} wide />
            ))}
          </div>
        </section>
      )}

      <div className={styles.bar}>
        <a href={shop.chatUrl} target="_blank" rel="noreferrer" className={styles.barIcon} aria-label="แชตกับร้าน">
          <Icon name="chat-circle-dots" size={24} />
          <small>แชต</small>
        </a>
        <button
          className={`${styles.barIcon} ${fav ? styles.favOn : ""}`}
          aria-pressed={fav}
          onClick={() => showToast(toggleFavorite(product.id) ? "เพิ่มในรายการโปรดแล้ว" : "เอาออกจากรายการโปรดแล้ว")}
        >
          <Icon name="heart" weight={fav ? "fill" : "regular"} size={24} />
          <small>ถูกใจ</small>
        </button>
        <button className="btn btn-outline" onClick={() => add(false)}>
          ใส่ตะกร้า
        </button>
        <button className="btn btn-primary" onClick={() => add(true)}>
          ซื้อเลย
        </button>
      </div>
    </main>
  );
}
