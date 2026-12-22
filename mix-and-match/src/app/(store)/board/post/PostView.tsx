"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Icon } from "@/components/Icon";
import { PortfolioViewer } from "@/components/PortfolioViewer";
import { TopBar } from "@/components/TopBar";
import { MODE_LABEL } from "@/lib/board";
import { getShop } from "@/lib/data";
import { baht, timeAgo } from "@/lib/format";
import { useApp } from "@/lib/store";
import styles from "./post.module.scss";

export function PostView() {
  const id = useSearchParams().get("id");
  const router = useRouter();
  const { posts, ready, acceptOffer, deletePost, showToast } = useApp();
  const post = posts.find((p) => p.id === id);
  const [viewer, setViewer] = useState<{ shopId: string; index: number } | null>(null);
  const viewerShop = viewer ? getShop(viewer.shopId) : null;

  if (!ready) return <TopBar title="กระทู้" />;
  if (!post) {
    return (
      <main>
        <TopBar title="กระทู้" />
        <div className="empty">
          <Icon name="ghost" weight="thin" size={64} />
          <h3>ไม่พบกระทู้นี้</h3>
          <Link href="/board" className="btn btn-primary">
            กลับไปหน้ากระทู้
          </Link>
        </div>
      </main>
    );
  }

  const offers = [...post.offers].sort((a, b) => (post.mode === "bid" ? a.price - b.price : a.createdAt - b.createdAt));
  const accepted = post.offers.find((o) => o.accepted);
  const target = post.targetShopId ? getShop(post.targetShopId) : null;

  return (
    <main className={styles.page}>
      <TopBar title={MODE_LABEL[post.mode]} />

      <div className={styles.media}>
        <Image src={post.image} alt={post.title} fill sizes="(max-width: 480px) 100vw, 480px" priority />
        <span className={styles.aiLabel}>
          <Icon name="sparkle" weight="fill" size={12} /> แบบที่สร้างด้วย AI
        </span>
      </div>

      <section className={styles.section}>
        <div className={styles.meta}>
          <span className={post.mode === "bid" ? styles.bid : styles.ask}>
            <Icon name={post.mode === "bid" ? "gavel" : "chats-circle"} weight="fill" size={12} /> {MODE_LABEL[post.mode]}
          </span>
          <span className="muted">
            โดย {post.author} · {timeAgo(post.createdAt)}
          </span>
        </div>
        <h1 className={styles.title}>{post.title}</h1>
        {target && (
          <p className={styles.direct}>
            <Icon name="paper-plane-tilt" weight="fill" size={14} /> ส่งตรงถึง {target.name}
          </p>
        )}
        <blockquote className={styles.prompt}>
          <Icon name="quotes" weight="fill" size={16} />
          {post.prompt}
        </blockquote>
        <dl className={styles.specs}>
          <div>
            <dt>ประเภท</dt>
            <dd>{post.category}</dd>
          </div>
          <div>
            <dt>สไตล์ / สี</dt>
            <dd>
              {post.style} · {post.color}
            </dd>
          </div>
          <div>
            <dt>ไซส์</dt>
            <dd>{post.size}</dd>
          </div>
          <div>
            <dt>งบ</dt>
            <dd>
              {baht(post.budgetMin)}–{baht(post.budgetMax)}
            </dd>
          </div>
          <div>
            <dt>ต้องการภายใน</dt>
            <dd>{post.deadlineDays} วัน</dd>
          </div>
        </dl>
      </section>

      {accepted && (
        <section className={styles.section}>
          <div className={styles.acceptedBox}>
            <Icon name="handshake" weight="fill" size={28} />
            <div>
              <strong>คุณเลือก {getShop(accepted.shopId)?.name} แล้ว</strong>
              <p>
                {baht(accepted.price)} · เสร็จใน {accepted.days} วัน — คุยรายละเอียดและชำระเงินในแชตร้าน
              </p>
            </div>
          </div>
          <a href={getShop(accepted.shopId)?.chatUrl} target="_blank" rel="noreferrer" className="btn btn-primary btn-block">
            <Icon name="chat-circle-dots" weight="fill" size={18} /> แชตกับร้าน
          </a>
        </section>
      )}

      <section className={styles.section}>
        <h2 className={styles.h2}>
          ร้านที่เสนอรับทำ <span>{offers.length}</span>
        </h2>
        {offers.length === 0 ? (
          <div className={styles.waiting}>
            <span className={styles.pulse} />
            <p>กำลังรอร้านค้าเสนอราคา... เราจะแจ้งเตือนเมื่อมีร้านทักมา</p>
          </div>
        ) : (
          <ul className={styles.offers}>
            {offers.map((o, i) => {
              const shop = getShop(o.shopId)!;
              return (
                <li key={o.id} className={`${styles.offer} ${o.accepted ? styles.offerOn : ""}`}>
                  <div className={styles.offerHead}>
                    <div className={styles.avatar}>
                      <Image src={shop.cover} alt="" fill sizes="40px" />
                    </div>
                    <div className={styles.offerShop}>
                      <Link href={`/shops/${shop.id}`}>{shop.name}</Link>
                      <small>
                        <Icon name="star" weight="fill" size={11} /> {shop.rating} · {timeAgo(o.createdAt)}
                      </small>
                    </div>
                    {post.mode === "bid" && i === 0 && !accepted && <span className={styles.best}>ราคาดีสุด</span>}
                  </div>
                  <p className={styles.offerMsg}>{o.message}</p>
                  {shop.portfolio.length > 0 && (
                    <div className={styles.portfolio}>
                      <p className={styles.portfolioTitle}>
                        <Icon name="images" size={14} /> ตัวอย่างงานของร้าน ({shop.portfolio.length})
                      </p>
                      <div className={styles.portfolioRail}>
                        {shop.portfolio.map((w, wi) => (
                          <button
                            key={w.image + wi}
                            className={styles.work}
                            onClick={() => setViewer({ shopId: shop.id, index: wi })}
                            aria-label={`ดูงาน ${w.title}`}
                          >
                            <Image src={w.image} alt="" fill sizes="88px" />
                            <span>{w.title}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                  <div className={styles.offerFoot}>
                    <div>
                      <strong>{baht(o.price)}</strong>
                      <small> · เสร็จใน {o.days} วัน</small>
                    </div>
                    {post.mine && post.status === "open" && (
                      <button
                        className="btn btn-accent btn-sm"
                        onClick={() => {
                          acceptOffer(post.id, o.id);
                          showToast(`เลือก ${shop.name} แล้ว`);
                        }}
                      >
                        เลือกร้านนี้
                      </button>
                    )}
                    {o.accepted && (
                      <span className={styles.chosen}>
                        <Icon name="check-circle" weight="fill" size={16} /> เลือกแล้ว
                      </span>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {viewer && viewerShop && (
        <PortfolioViewer
          shopName={viewerShop.name}
          items={viewerShop.portfolio}
          start={viewer.index}
          onClose={() => setViewer(null)}
        />
      )}

      {post.mine && (
        <section className={styles.section}>
          <button
            className="btn btn-ghost btn-block"
            onClick={() => {
              deletePost(post.id);
              showToast("ลบกระทู้แล้ว");
              router.replace("/board");
            }}
          >
            <Icon name="trash" size={18} /> ลบกระทู้
          </button>
        </section>
      )}
    </main>
  );
}
