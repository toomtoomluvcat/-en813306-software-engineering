"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Icon } from "@/components/Icon";
import { HeaderActions } from "@/components/TopBar";
import { MODE_LABEL, postHref } from "@/lib/board";
import { getShop } from "@/lib/data";
import { baht, timeAgo } from "@/lib/format";
import { useApp } from "@/lib/store";
import styles from "./board.module.scss";

export default function BoardPage() {
  const { posts, ready } = useApp();
  const [tab, setTab] = useState<"all" | "mine">("all");
  const list = posts.filter((p) => (tab === "mine" ? p.mine : !p.targetShopId || p.mine));

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <h1>กระทู้ออกแบบเอง</h1>
        <HeaderActions />
      </header>

      <Link href="/custom" className={styles.hero}>
        <div>
          <span className="ai-tag">
            <Icon name="sparkle" weight="fill" size={12} /> AI Custom
          </span>
          <h2>ออกแบบชุดที่ไม่มีขายที่ไหน</h2>
          <p>บรรยายให้ AI วาด → โพสต์ → ร้านที่ทำได้ทักมาเสนอราคา</p>
        </div>
        <span className={styles.heroBtn}>
          <Icon name="plus" weight="bold" size={22} />
        </span>
      </Link>

      <div className={styles.tabs} role="tablist">
        <button role="tab" aria-selected={tab === "all"} className={tab === "all" ? styles.tabOn : ""} onClick={() => setTab("all")}>
          ทั้งหมด
        </button>
        <button role="tab" aria-selected={tab === "mine"} className={tab === "mine" ? styles.tabOn : ""} onClick={() => setTab("mine")}>
          ของฉัน
        </button>
      </div>

      {ready && list.length === 0 ? (
        <div className="empty">
          <Icon name="magic-wand" weight="thin" size={64} />
          <h3>ยังไม่มีกระทู้ของคุณ</h3>
          <p>ลองให้ AI ออกแบบชุดแรกดูสิ</p>
          <Link href="/custom" className="btn btn-accent">
            ออกแบบเลย
          </Link>
        </div>
      ) : (
        <ul className={styles.list}>
          {list.map((p) => {
            const lowest = p.offers.length ? Math.min(...p.offers.map((o) => o.price)) : null;
            return (
              <li key={p.id}>
                <Link href={postHref(p.id)} className={styles.post}>
                  <div className={styles.thumb}>
                    <Image src={p.image} alt="" fill sizes="96px" />
                    <span className={`ai-tag ${styles.thumbTag}`}>AI</span>
                  </div>
                  <div className={styles.postBody}>
                    <div className={styles.tags}>
                      <span className={p.mode === "bid" ? styles.bid : styles.ask}>
                        <Icon name={p.mode === "bid" ? "gavel" : "chats-circle"} weight="fill" size={12} />
                        {MODE_LABEL[p.mode]}
                      </span>
                      {p.status === "accepted" && <span className={styles.done}>ได้ร้านแล้ว</span>}
                      {p.targetShopId && <span className={styles.direct}>ส่งตรง {getShop(p.targetShopId)?.name}</span>}
                    </div>
                    <h3>{p.title}</h3>
                    <p className={styles.budget}>
                      งบ {baht(p.budgetMin)}–{baht(p.budgetMax)} · {p.deadlineDays} วัน
                    </p>
                    <p className={styles.foot}>
                      <span>
                        <Icon name="storefront" size={14} /> {p.offers.length} ร้านเสนอ
                        {lowest !== null && p.mode === "bid" && <b> · ต่ำสุด {baht(lowest)}</b>}
                      </span>
                      <span>
                        {p.author} · {timeAgo(p.createdAt)}
                      </span>
                    </p>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}

      <Link href="/custom" className={styles.fab} aria-label="ออกแบบชุดใหม่">
        <Icon name="magic-wand" weight="fill" size={24} />
      </Link>
    </main>
  );
}
