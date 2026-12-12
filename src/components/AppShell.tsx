"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { useApp } from "@/lib/store";
import { Icon } from "./Icon";
import styles from "./AppShell.module.scss";

const TABS = [
  { href: "/", label: "หน้าแรก", icon: "house" },
  { href: "/explore", label: "สำรวจ", icon: "squares-four" },
  { href: "/try-on", label: "ลองชุด AI", icon: "sparkle", center: true },
  { href: "/board", label: "ออกแบบเอง", icon: "magic-wand" },
  { href: "/profile", label: "ฉัน", icon: "user" },
];

const NAV_ROUTES = ["/", "/explore", "/try-on", "/board", "/profile", "/wishlist", "/notifications"];

export function AppShell({ children }: { children: React.ReactNode }) {
  const { toast } = useApp();

  return (
    <div className={styles.stage}>
      <aside className={styles.desktopNote} aria-hidden>
        <Icon name="device-mobile" weight="duotone" size={40} />
        <p>Mix &amp; Match ออกแบบมาสำหรับมือถือ</p>
        <small>เปิดบนโทรศัพท์เพื่อประสบการณ์ที่ดีที่สุด</small>
      </aside>

      <div className={styles.app}>
        {children}

        {/* usePathname เป็นค่าตอน runtime จึงต้องอยู่ใน Suspense (cacheComponents) */}
        <Suspense>
          <BottomNav />
        </Suspense>

        {toast && (
          <div className={styles.toast} role="status">
            <Icon name="check-circle" weight="fill" size={20} />
            {toast}
          </div>
        )}
      </div>
    </div>
  );
}

function BottomNav() {
  const pathname = usePathname();
  const showNav = NAV_ROUTES.includes(pathname) || pathname.startsWith("/shops/");
  if (!showNav) return null;

  return (
    <>
      <div className={styles.navSpacer} aria-hidden />
      <nav className={styles.nav} aria-label="เมนูหลัก">
        {TABS.map((t) => {
          const active = t.href === "/" ? pathname === "/" : pathname.startsWith(t.href);
          return (
            <Link
              key={t.href}
              href={t.href}
              className={`${styles.tab} ${t.center ? styles.center : ""} ${active ? styles.active : ""}`}
              aria-current={active ? "page" : undefined}
            >
              <span className={styles.tabIcon}>
                <Icon name={t.icon} weight={active || t.center ? "fill" : "regular"} size={t.center ? 26 : 24} />
              </span>
              <span className={styles.tabLabel}>{t.label}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
