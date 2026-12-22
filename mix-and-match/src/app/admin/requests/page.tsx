"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import ui from "@/components/admin/admin-ui.module.scss";
import { useSchedule } from "@/components/admin/useSchedule";
import { Icon } from "@/components/Icon";
import { type CustomPost, MODE_LABEL } from "@/lib/board";
import { getShop } from "@/lib/data";
import { baht, timeAgo } from "@/lib/format";
import { earliestStart, formatDay } from "@/lib/schedule";
import { useApp } from "@/lib/store";
import styles from "./requests.module.scss";

type Tab = "new" | "direct" | "offered";

export default function AdminRequests() {
  const { adminShopId, posts, ready } = useApp();
  const [tab, setTab] = useState<Tab>("new");
  const shop = getShop(adminShopId)!;

  const visible = ready ? posts.filter((p) => !p.targetShopId || p.targetShopId === adminShopId) : [];
  const mineOffer = (p: CustomPost) => p.offers.find((o) => o.shopId === adminShopId);
  const list = visible.filter((p) =>
    tab === "offered" ? !!mineOffer(p) : tab === "direct" ? p.targetShopId === adminShopId && !mineOffer(p) : p.status === "open" && !mineOffer(p),
  );

  return (
    <>
      <div className={ui.pageHead}>
        <div>
          <p>ลูกค้าออกแบบชุดด้วย AI แล้วโพสต์หาร้านรับทำ</p>
          <h1>คำขอออกแบบ</h1>
        </div>
        <div className={ui.segment} role="group" aria-label="ตัวกรอง">
          {(
            [
              ["new", "รอเสนอราคา"],
              ["direct", "ส่งตรงถึงร้าน"],
              ["offered", "เสนอแล้ว"],
            ] as const
          ).map(([id, label]) => (
            <button key={id} className={tab === id ? ui.segOn : undefined} onClick={() => setTab(id)} aria-pressed={tab === id}>
              {label}
            </button>
          ))}
        </div>
      </div>

      {!shop.acceptsCustom && (
        <div className="notice" style={{ marginBottom: 16 }}>
          <Icon name="info" size={18} /> ร้านนี้ยังไม่ได้เปิดรับงานตัดตามแบบ แต่ยังเสนอราคาได้
        </div>
      )}

      {ready && list.length === 0 ? (
        <div className={ui.card}>
          <p className={ui.empty}>ยังไม่มีคำขอในหมวดนี้</p>
        </div>
      ) : (
        <div className={styles.list}>
          {list.map((p) => (
            <RequestCard key={p.id} post={p} />
          ))}
        </div>
      )}
    </>
  );
}

function RequestCard({ post }: { post: CustomPost }) {
  const { adminShopId, addOffer, showToast } = useApp();
  const mine = post.offers.find((o) => o.shopId === adminShopId);
  const [open, setOpen] = useState(false);
  const [price, setPrice] = useState(String(Math.round((post.budgetMin + post.budgetMax) / 20) * 10));
  const [days, setDays] = useState(String(post.deadlineDays));
  const [work, setWork] = useState(String(Math.min(5, post.deadlineDays)));
  const [message, setMessage] = useState("");
  const schedule = useSchedule();
  const lowest = post.offers.length ? Math.min(...post.offers.map((o) => o.price)) : null;
  // เทียบกับคิวงาน: ต้องใช้อย่างน้อยกี่วันนับจากวันนี้ถึงจะตัดเสร็จ
  const workDays = Number(work);
  const slot = schedule && workDays > 0 ? earliestStart(schedule.jobs, schedule.now, workDays, schedule.cap, schedule.now) : null;
  const needDays = schedule && slot !== null ? slot + workDays - 1 - schedule.now : 0;
  const tooFast = Number(days) < needDays;
  const valid = Number(price) > 0 && Number(days) > 0 && workDays > 0 && message.trim().length >= 5;

  return (
    <article className={`${ui.card} ${styles.card}`}>
      <div className={styles.img}>
        <Image src={post.image} alt={post.title} fill sizes="(max-width: 900px) 100vw, 260px" />
        <span className={`ai-tag ${styles.aiTag}`}>
          <Icon name="sparkle" weight="fill" size={10} /> แบบจาก AI
        </span>
      </div>
      <div className={styles.body}>
        <div className={styles.tags}>
          <span className={post.mode === "bid" ? styles.bid : styles.ask}>
            <Icon name={post.mode === "bid" ? "gavel" : "chats-circle"} weight="fill" size={12} /> {MODE_LABEL[post.mode]}
          </span>
          {post.targetShopId && <span className={styles.direct}>ส่งตรงถึงร้านคุณ</span>}
          <small>
            {post.author} · {timeAgo(post.createdAt)}
          </small>
        </div>
        <h3>{post.title}</h3>
        <p className={styles.prompt}>&ldquo;{post.prompt}&rdquo;</p>
        <dl className={styles.specs}>
          <div>
            <dt>งบ</dt>
            <dd>
              {baht(post.budgetMin)}–{baht(post.budgetMax)}
            </dd>
          </div>
          <div>
            <dt>ไซส์</dt>
            <dd>{post.size}</dd>
          </div>
          <div>
            <dt>ภายใน</dt>
            <dd>{post.deadlineDays} วัน</dd>
          </div>
          <div>
            <dt>ร้านเสนอแล้ว</dt>
            <dd>
              {post.offers.length} ร้าน{lowest !== null && post.mode === "bid" ? ` · ต่ำสุด ${baht(lowest)}` : ""}
            </dd>
          </div>
        </dl>

        {mine ? (
          <div className={mine.accepted ? styles.won : styles.sent}>
            <Icon name={mine.accepted ? "confetti" : "paper-plane-tilt"} weight="fill" size={18} />
            {mine.accepted
              ? `ลูกค้าเลือกร้านคุณแล้ว! ${baht(mine.price)} · ${mine.days} วัน — รอลูกค้าทักแชต`
              : post.status === "accepted"
                ? "ลูกค้าเลือกร้านอื่นแล้ว"
                : `เสนอไปแล้ว ${baht(mine.price)} · ${mine.days} วัน`}
            {mine.accepted && (
              <Link href="/admin/schedule" className={ui.linkBtn}>
                ดูตารางงาน
              </Link>
            )}
          </div>
        ) : open ? (
          <div className={styles.form}>
            <div className={styles.row2}>
              <label className="field">
                <span>ราคาที่เสนอ (บาท)</span>
                <input className="input" inputMode="numeric" value={price} onChange={(e) => setPrice(e.target.value.replace(/\D/g, ""))} />
              </label>
              <label className="field">
                <span>ใช้เวลาตัดจริง (วัน)</span>
                <input className="input" inputMode="numeric" value={work} onChange={(e) => setWork(e.target.value.replace(/\D/g, "").slice(0, 3))} />
              </label>
              <label className="field">
                <span>สัญญาส่งภายใน (วัน)</span>
                <input className="input" inputMode="numeric" value={days} onChange={(e) => setDays(e.target.value.replace(/\D/g, ""))} />
              </label>
            </div>
            {schedule && slot !== null && (
              <div className={`${styles.queue} ${tooFast ? styles.queueWarn : ""}`} role="status">
                <strong>{tooFast ? "เสี่ยงตัดไม่ทัน" : "คิวว่างพอ ทำทัน"}</strong>
                <span>
                  เริ่มได้ {slot === schedule.now ? "วันนี้" : formatDay(slot)} เสร็จเร็วสุด {formatDay(slot + workDays - 1)}
                  {needDays > post.deadlineDays && ` · เกินที่ลูกค้าต้องการ (${post.deadlineDays} วัน) ควรคุยกับลูกค้าก่อน`}
                </span>
                {tooFast && (
                  <button type="button" onClick={() => setDays(String(needDays))}>
                    เปลี่ยนเป็นส่งภายใน {needDays} วัน
                  </button>
                )}
              </div>
            )}
            <label className="field">
              <span>ข้อความถึงลูกค้า</span>
              <textarea
                className="input"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="เช่น ร้านมีผ้าสีนี้พร้อม ส่งตัวอย่างผ้าให้ดูก่อนได้"
                style={{ minHeight: 80 }}
              />
            </label>
            <div className={styles.actions}>
              <button className="btn btn-ghost btn-sm" onClick={() => setOpen(false)}>
                ยกเลิก
              </button>
              <button
                className="btn btn-accent btn-sm"
                disabled={!valid}
                onClick={() => {
                  addOffer(post.id, { shopId: adminShopId, price: Number(price), days: Number(days), workDays, message: message.trim() });
                  showToast("ส่งข้อเสนอให้ลูกค้าแล้ว");
                }}
              >
                <Icon name="paper-plane-tilt" weight="fill" size={16} /> ส่งข้อเสนอ
              </button>
            </div>
            <p className={ui.privacy}>ลูกค้าจะเห็นตัวอย่างงานของร้านคุณคู่กับข้อเสนอ</p>
          </div>
        ) : (
          <div className={styles.actions}>
            <Link href={`/board/${post.id}`} target="_blank" className="btn btn-ghost btn-sm">
              ดูกระทู้
            </Link>
            <button className="btn btn-primary btn-sm" onClick={() => setOpen(true)} disabled={post.status !== "open"}>
              <Icon name="hand-coins" size={16} /> เสนอราคารับทำ
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
