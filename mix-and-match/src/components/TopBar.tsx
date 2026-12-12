"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useApp } from "@/lib/store";
import { Icon } from "./Icon";
import styles from "./TopBar.module.scss";

interface Props {
  title?: string;
  back?: boolean;
  /** แสดงปุ่มตะกร้าและแจ้งเตือนด้านขวา */
  actions?: boolean;
  transparent?: boolean;
  right?: React.ReactNode;
}

export function TopBar({ title, back = true, actions = true, transparent, right }: Props) {
  const router = useRouter();
  return (
    <header className={`${styles.bar} ${transparent ? styles.transparent : ""}`}>
      {back ? (
        <button
          className={styles.iconBtn}
          onClick={() => (history.length > 1 ? router.back() : router.push("/"))}
          aria-label="ย้อนกลับ"
        >
          <Icon name="caret-left" weight="bold" size={22} />
        </button>
      ) : (
        <span className={styles.spacer} />
      )}
      {title && <h1 className={styles.title}>{title}</h1>}
      <div className={styles.right}>
        {right}
        {actions && <HeaderActions />}
      </div>
    </header>
  );
}

export function HeaderActions() {
  const { cart, notifications, ready } = useApp();
  const cartCount = ready ? cart.reduce((n, c) => n + c.qty, 0) : 0;
  const unread = ready ? notifications.filter((n) => !n.read).length : 0;
  return (
    <>
      <Link href="/notifications" className={styles.iconBtn} aria-label={`แจ้งเตือน ${unread} รายการใหม่`}>
        <Icon name="bell" size={24} />
        {unread > 0 && <span className={styles.badge}>{unread > 9 ? "9+" : unread}</span>}
      </Link>
      <Link href="/cart" className={styles.iconBtn} aria-label={`ตะกร้า ${cartCount} ชิ้น`}>
        <Icon name="shopping-bag" size={24} />
        {cartCount > 0 && <span className={styles.badge}>{cartCount}</span>}
      </Link>
    </>
  );
}
