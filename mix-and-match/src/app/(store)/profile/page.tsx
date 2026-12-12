"use client";

import Link from "next/link";
import { Icon } from "@/components/Icon";
import { HeaderActions } from "@/components/TopBar";
import { baht } from "@/lib/format";
import { useApp } from "@/lib/store";
import styles from "./profile.module.scss";

export default function ProfilePage() {
  const { pins, favorites, posts, orders, consent, personPhoto, body, deleteMyData, showToast, ready } = useApp();
  const activePins = ready ? pins.filter((p) => !p.restocked).length : 0;
  const myPosts = ready ? posts.filter((p) => p.mine).length : 0;
  const hasData = !!(consent || personPhoto || body);

  const menu = [
    { href: "/wishlist", icon: "push-pin", label: "ไซส์ที่ปักหมุดรอ", count: activePins },
    { href: "/wishlist", icon: "heart", label: "รายการถูกใจ", count: ready ? favorites.length : 0 },
    { href: "/board", icon: "magic-wand", label: "กระทู้ออกแบบของฉัน", count: myPosts },
    { href: "/notifications", icon: "bell", label: "แจ้งเตือน" },
    { href: "/try-on#size", icon: "ruler", label: "สัดส่วนของฉัน" },
    { href: "/admin", icon: "storefront", label: "สำหรับร้านค้า: เข้าหลังร้าน" },
  ];

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <h1>ฉัน</h1>
        <HeaderActions />
      </header>

      <section className={styles.user}>
        <span className={styles.avatar}>พ</span>
        <div>
          <strong>แพรวา</strong>
          <small>
            <Icon name="chat-circle" weight="fill" size={12} /> เข้าสู่ระบบด้วย LINE
          </small>
        </div>
      </section>

      <section className={styles.stats}>
        <div>
          <strong>{ready ? orders.length : 0}</strong>
          <small>คำสั่งซื้อ</small>
        </div>
        <div>
          <strong>{activePins}</strong>
          <small>ปักหมุดไซส์</small>
        </div>
        <div>
          <strong>{myPosts}</strong>
          <small>กระทู้</small>
        </div>
      </section>

      <ul className={styles.menu}>
        {menu.map((m) => (
          <li key={m.label}>
            <Link href={m.href}>
              <Icon name={m.icon} size={22} />
              <span>{m.label}</span>
              {!!m.count && <b>{m.count}</b>}
              <Icon name="caret-right" size={16} className={styles.caret} />
            </Link>
          </li>
        ))}
      </ul>

      {ready && orders.length > 0 && (
        <section className={styles.block}>
          <h2>คำสั่งซื้อล่าสุด</h2>
          {orders.slice(0, 3).map((o) => (
            <div key={o.id} className={styles.order}>
              <Icon name="package" weight="duotone" size={28} />
              <div>
                <strong>#{o.id}</strong>
                <small>
                  {o.items.reduce((n, i) => n + i.qty, 0)} ชิ้น · {new Date(o.createdAt).toLocaleDateString("th-TH")}
                </small>
              </div>
              <span>{baht(o.total)}</span>
            </div>
          ))}
        </section>
      )}

      <section className={styles.block}>
        <h2>ข้อมูลของฉัน (PDPA)</h2>
        <div className={styles.data}>
          <p>
            <Icon name="image" size={18} /> รูปตัวเองสำหรับลองชุด: <b>{personPhoto ? "มี (ในแท็บนี้)" : "ไม่มี"}</b>
          </p>
          <p>
            <Icon name="ruler" size={18} /> สัดส่วนร่างกาย: <b>{body ? "มี (ไม่บันทึกถาวร)" : "ไม่มี"}</b>
          </p>
          <p>
            <Icon name="file-text" size={18} /> ความยินยอม:{" "}
            <b>{consent ? `ให้ไว้ ${new Date(consent.grantedAt).toLocaleDateString("th-TH")}` : "ยังไม่ได้ให้"}</b>
          </p>
          <button
            className="btn btn-outline btn-block"
            disabled={!hasData}
            onClick={() => {
              if (confirm("ลบรูป สัดส่วน และถอนความยินยอมทั้งหมด?")) {
                deleteMyData();
                showToast("ลบข้อมูลและถอนความยินยอมแล้ว");
              }
            }}
          >
            <Icon name="trash" size={18} /> ลบข้อมูลและถอนความยินยอม
          </button>
        </div>
      </section>
    </main>
  );
}
