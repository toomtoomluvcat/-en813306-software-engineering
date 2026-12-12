"use client";

import Image from "next/image";
import Link from "next/link";
import { Icon } from "@/components/Icon";
import { TopBar } from "@/components/TopBar";
import { timeAgo } from "@/lib/format";
import { useApp } from "@/lib/store";
import styles from "./notifications.module.scss";

const KIND_ICON = { restock: "push-pin", offer: "storefront", order: "package", system: "bell-ringing" } as const;

export default function NotificationsPage() {
  const { notifications, markAllRead, markRead, ready } = useApp();
  const unread = notifications.filter((n) => !n.read).length;

  return (
    <main>
      <TopBar
        title="แจ้งเตือน"
        actions={false}
        right={
          unread > 0 && (
            <button className={styles.readAll} onClick={markAllRead}>
              อ่านทั้งหมด
            </button>
          )
        }
      />
      {ready && notifications.length === 0 ? (
        <div className="empty">
          <Icon name="bell-slash" weight="thin" size={64} />
          <h3>ยังไม่มีแจ้งเตือน</h3>
        </div>
      ) : (
        <ul className={styles.list}>
          {notifications.map((n) => (
            <li key={n.id}>
              <Link href={n.href ?? "#"} className={`${styles.item} ${n.read ? "" : styles.unread}`} onClick={() => markRead(n.id)}>
                <span className={`${styles.icon} ${styles[n.kind]}`}>
                  <Icon name={KIND_ICON[n.kind]} weight="fill" size={20} />
                </span>
                <div className={styles.body}>
                  <strong>{n.title}</strong>
                  <p>{n.body}</p>
                  <small>{timeAgo(n.createdAt)}</small>
                </div>
                {n.image && (
                  <div className={styles.thumb}>
                    <Image src={n.image} alt="" fill sizes="56px" />
                  </div>
                )}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
