"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Icon } from "@/components/Icon";
import { TopBar } from "@/components/TopBar";
import { getProduct, getShop } from "@/lib/data";
import { baht } from "@/lib/format";
import { type Order, useApp } from "@/lib/store";
import styles from "./cart.module.scss";

const SHIPPING = 40;

export default function CartPage() {
  const { cart, updateQty, removeFromCart, checkout, ready } = useApp();
  const [step, setStep] = useState<"cart" | "pay">("cart");
  const [done, setDone] = useState<Order | null>(null);
  const [address, setAddress] = useState("");

  const rows = cart.map((c) => ({ ...c, product: getProduct(c.productId)! })).filter((r) => r.product);
  const shopIds = [...new Set(rows.map((r) => r.product.shopId))];
  const subtotal = rows.reduce((t, r) => t + r.product.price * r.qty, 0);
  const shipping = shopIds.length * SHIPPING;

  if (done) {
    return (
      <main>
        <TopBar title="สั่งซื้อสำเร็จ" back={false} actions={false} />
        <div className="empty">
          <span className={styles.success}>
            <Icon name="check-circle" weight="fill" size={72} />
          </span>
          <h3>ขอบคุณที่สั่งซื้อ!</h3>
          <p>
            หมายเลขคำสั่งซื้อ #{done.id} · ยอดชำระ {baht(done.total + shipping)}
          </p>
          <Link href="/" className="btn btn-primary">
            กลับหน้าแรก
          </Link>
        </div>
      </main>
    );
  }

  if (ready && rows.length === 0) {
    return (
      <main>
        <TopBar title="ตะกร้าสินค้า" actions={false} />
        <div className="empty">
          <Icon name="shopping-bag-open" weight="thin" size={72} />
          <h3>ตะกร้ายังว่างอยู่</h3>
          <p>ลองชุดด้วย AI แล้วเลือกไซส์ที่พอดีได้เลย</p>
          <Link href="/explore" className="btn btn-primary">
            ไปช้อปเลย
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className={styles.page}>
      <TopBar title={step === "cart" ? "ตะกร้าสินค้า" : "ชำระเงิน"} actions={false} />

      {step === "cart" ? (
        shopIds.map((sid) => (
          <section key={sid} className={styles.shop}>
            <Link href={`/shops/${sid}`} className={styles.shopName}>
              <Icon name="storefront" size={18} /> {getShop(sid)?.name} <Icon name="caret-right" size={14} />
            </Link>
            {rows
              .filter((r) => r.product.shopId === sid)
              .map((r) => (
                <div key={r.productId + r.size} className={styles.item}>
                  <Link href={`/products/${r.productId}`} className={styles.thumb}>
                    <Image src={r.product.image} alt="" fill sizes="80px" />
                  </Link>
                  <div className={styles.itemBody}>
                    <p className={styles.itemName}>{r.product.name}</p>
                    <small>ไซส์ {r.size}</small>
                    <div className={styles.itemFoot}>
                      <strong>{baht(r.product.price)}</strong>
                      <div className={styles.qty}>
                        <button onClick={() => updateQty(r.productId, r.size, r.qty - 1)} aria-label="ลดจำนวน">
                          <Icon name={r.qty === 1 ? "trash" : "minus"} size={16} />
                        </button>
                        <span>{r.qty}</span>
                        <button onClick={() => updateQty(r.productId, r.size, r.qty + 1)} aria-label="เพิ่มจำนวน">
                          <Icon name="plus" size={16} />
                        </button>
                      </div>
                    </div>
                  </div>
                  <button className={styles.remove} onClick={() => removeFromCart(r.productId, r.size)} aria-label="ลบออกจากตะกร้า">
                    <Icon name="x" size={16} />
                  </button>
                </div>
              ))}
          </section>
        ))
      ) : (
        <section className={styles.pay}>
          <label className="field">
            <span>ที่อยู่จัดส่ง</span>
            <textarea className="input" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="ชื่อ เบอร์โทร และที่อยู่" />
          </label>
          <div className="field">
            <span>วิธีชำระเงิน</span>
            <div className={styles.method}>
              <Icon name="qr-code" weight="duotone" size={32} />
              <div>
                <strong>พร้อมเพย์ (QR)</strong>
                <small>สแกนจ่ายผ่านแอปธนาคาร</small>
              </div>
              <Icon name="check-circle" weight="fill" size={22} className={styles.methodCheck} />
            </div>
          </div>
          <div className="notice">
            <Icon name="info" size={18} /> ต้นแบบ: ยังไม่ตัดเงินจริง กดยืนยันเพื่อจำลองการสั่งซื้อ
          </div>
        </section>
      )}

      <div className={styles.summary}>
        <div className={styles.lines}>
          <p>
            <span>ค่าสินค้า</span>
            <span>{baht(subtotal)}</span>
          </p>
          <p>
            <span>ค่าส่ง ({shopIds.length} ร้าน)</span>
            <span>{baht(shipping)}</span>
          </p>
          <p className={styles.total}>
            <span>รวมทั้งหมด</span>
            <span>{baht(subtotal + shipping)}</span>
          </p>
        </div>
        {step === "cart" ? (
          <button className="btn btn-primary btn-block" onClick={() => setStep("pay")} disabled={rows.length === 0}>
            ไปชำระเงิน
          </button>
        ) : (
          <button className="btn btn-accent btn-block" disabled={address.trim().length < 10} onClick={() => setDone(checkout())}>
            <Icon name="lock-simple" weight="fill" size={18} /> ยืนยันและชำระเงิน
          </button>
        )}
      </div>
    </main>
  );
}
