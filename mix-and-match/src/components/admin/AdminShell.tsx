"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { getShop, shops } from "@/lib/data";
import { useApp } from "@/lib/store";
import { Icon } from "../Icon";
import styles from "./AdminShell.module.scss";

const NAV = [
  { href: "/admin", label: "ภาพรวม", icon: "chart-line-up" },
  { href: "/admin/products", label: "สินค้า & สต็อก", short: "สินค้า", icon: "package" },
  { href: "/admin/requests", label: "คำขอออกแบบ", short: "คำขอ", icon: "magic-wand" },
  { href: "/admin/schedule", label: "ตารางงาน", short: "ตาราง", icon: "calendar-dots" },
  { href: "/admin/sales", label: "บันทึกยอดขาย", short: "ยอดขาย", icon: "receipt" },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const { adminShopId, setAdminShop, posts, ready } = useApp();
  const shop = getShop(adminShopId) ?? shops[0];
  const openRequests = ready
    ? posts.filter((p) => p.status === "open" && (!p.targetShopId || p.targetShopId === shop.id) && !p.offers.some((o) => o.shopId === shop.id)).length
    : 0;

  const switcher = (
    <label className={styles.switcher}>
      <span className={styles.avatar}>
        <Image src={shop.cover} alt="" fill sizes="36px" />
      </span>
      <select value={shop.id} onChange={(e) => setAdminShop(e.target.value)} aria-label="เลือกร้าน">
        {shops.map((s) => (
          <option key={s.id} value={s.id}>
            {s.name}
          </option>
        ))}
      </select>
      <Icon name="caret-up-down" size={16} />
    </label>
  );

  return (
    <div className={styles.shell}>
      <aside className={styles.sidebar}>
        <Link href="/admin" className={styles.brand}>
          Mix<span>&amp;</span>Match
          <small>สำหรับร้านค้า</small>
        </Link>
        {switcher}
        <Suspense>
          <NavLinks className={styles.sideNav} badge={openRequests} />
        </Suspense>
        <Link href={`/shops/${shop.id}`} className={styles.viewStore} target="_blank">
          <Icon name="storefront" size={18} /> ดูหน้าร้านของฉัน <Icon name="arrow-square-out" size={14} />
        </Link>
      </aside>

      <div className={styles.main}>
        <header className={styles.mobileHead}>
          <Link href="/admin" className={styles.brand}>
            Mix<span>&amp;</span>Match <small>ร้านค้า</small>
          </Link>
          {switcher}
        </header>
        <div className={styles.content}>{children}</div>
      </div>

      <Suspense>
        <NavLinks className={styles.bottomNav} badge={openRequests} short />
      </Suspense>
    </div>
  );
}

function NavLinks({ className, badge, short }: { className: string; badge: number; short?: boolean }) {
  const pathname = usePathname();
  return (
    <nav className={className} aria-label="เมนูหลังร้าน">
      {NAV.map((n) => {
        const active = n.href === "/admin" ? pathname === "/admin" : pathname.startsWith(n.href);
        return (
          <Link key={n.href} href={n.href} className={active ? styles.active : undefined} aria-current={active ? "page" : undefined}>
            <Icon name={n.icon} weight={active ? "fill" : "regular"} size={short ? 24 : 20} />
            <span>{short ? (n.short ?? n.label) : n.label}</span>
            {n.href === "/admin/requests" && badge > 0 && <b>{badge}</b>}
          </Link>
        );
      })}
    </nav>
  );
}
