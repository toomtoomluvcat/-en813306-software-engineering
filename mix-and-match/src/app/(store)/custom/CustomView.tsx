"use client";

import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Icon } from "@/components/Icon";
import { TopBar } from "@/components/TopBar";
import { generateDesigns } from "@/lib/ai";
import { type PostMode, postHref } from "@/lib/board";
import { shops } from "@/lib/data";
import { useApp } from "@/lib/store";
import styles from "./custom.module.scss";

const CATEGORIES = ["เสื้อ", "กางเกง/กระโปรง", "เดรส", "แจ็กเก็ต", "ชุดเซ็ต"];
const STYLES = ["มินิมอล", "หวาน", "สตรีท", "ออกงาน", "วินเทจ", "ทำงาน"];
const COLORS = [
  { name: "ขาว", hex: "#ffffff" },
  { name: "ดำ", hex: "#141414" },
  { name: "ชมพู", hex: "#ff9fc0" },
  { name: "แดง", hex: "#d7263d" },
  { name: "ม่วง", hex: "#8e6bbf" },
  { name: "ฟ้า", hex: "#8ec5ff" },
  { name: "เขียว", hex: "#9bb89a" },
  { name: "ครีม", hex: "#efe6d2" },
];
const IDEAS = ["เดรสผ้าซาตินสีชมพูนู้ด สายเดี่ยว ใส่ไปงานแต่ง", "เสื้อครอปถักไหมพรมสีครีม แขนพอง", "ชุดเซ็ตสูทผ้าลินินสีขาว กางเกงขากว้าง"];

export function CustomView() {
  const params = useSearchParams();
  const router = useRouter();
  const { createPost, body, showToast } = useApp();
  const [prompt, setPrompt] = useState(params.get("prompt") ?? "");
  const [category, setCategory] = useState("เดรส");
  const [style, setStyle] = useState("มินิมอล");
  const [color, setColor] = useState("ชมพู");
  const [progress, setProgress] = useState<number | null>(null);
  const [designs, setDesigns] = useState<string[]>([]);
  const [chosen, setChosen] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [size, setSize] = useState(body ? `อก ${body.bust} เอว ${body.waist} สะโพก ${body.hip}` : "");
  const [budgetMin, setBudgetMin] = useState("500");
  const [budgetMax, setBudgetMax] = useState("1200");
  const [days, setDays] = useState("14");
  const [mode, setMode] = useState<PostMode>("bid");
  const [target, setTarget] = useState<string>("all");

  const generate = async () => {
    if (prompt.trim().length < 8) {
      showToast("บรรยายแบบชุดอีกนิด (อย่างน้อย 8 ตัวอักษร)");
      return;
    }
    setDesigns([]);
    setChosen(null);
    setProgress(0);
    const imgs = await generateDesigns({ prompt, category, style, color }, setProgress);
    setProgress(null);
    setDesigns(imgs);
    setChosen(imgs[0]);
    if (!title) setTitle(prompt.slice(0, 60));
  };

  const valid = chosen && title.trim() && Number(budgetMin) > 0 && Number(budgetMax) >= Number(budgetMin) && Number(days) > 0;

  const submit = () => {
    if (!valid || !chosen) return;
    const post = createPost({
      title: title.trim(),
      prompt,
      category,
      style,
      color,
      size: size.trim() || "ไม่ระบุ",
      budgetMin: Number(budgetMin),
      budgetMax: Number(budgetMax),
      deadlineDays: Number(days),
      mode,
      image: chosen,
      targetShopId: target === "all" ? undefined : target,
    });
    showToast(target === "all" ? "โพสต์แล้ว รอร้านค้าเสนอราคา" : "ส่งแบบให้ร้านแล้ว");
    router.push(postHref(post.id));
  };

  return (
    <main className={styles.page}>
      <TopBar title="ออกแบบชุดด้วย AI" />

      <section className={styles.section}>
        <label className="field">
          <span>อยากได้ชุดแบบไหน? บรรยายให้ AI ฟัง</span>
          <textarea
            className="input"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="เช่น เดรสยาวสีชมพูพาสเทล แขนพอง ผ้าชีฟอง ผูกโบว์ด้านหลัง"
            maxLength={300}
          />
        </label>
        <div className={styles.ideas}>
          {IDEAS.map((i) => (
            <button key={i} className={styles.idea} onClick={() => setPrompt(i)}>
              <Icon name="lightbulb" size={14} /> {i}
            </button>
          ))}
        </div>
      </section>

      <section className={styles.section}>
        <h3 className={styles.label}>ประเภท</h3>
        <div className={styles.chips}>
          {CATEGORIES.map((c) => (
            <button key={c} className={`chip ${category === c ? "is-active" : ""}`} onClick={() => setCategory(c)}>
              {c}
            </button>
          ))}
        </div>
        <h3 className={styles.label}>สไตล์</h3>
        <div className={styles.chips}>
          {STYLES.map((s) => (
            <button key={s} className={`chip ${style === s ? "is-active" : ""}`} onClick={() => setStyle(s)}>
              {s}
            </button>
          ))}
        </div>
        <h3 className={styles.label}>โทนสี: {color}</h3>
        <div className={styles.swatches}>
          {COLORS.map((c) => (
            <button
              key={c.name}
              className={`${styles.swatch} ${color === c.name ? styles.swatchOn : ""}`}
              style={{ background: c.hex }}
              onClick={() => setColor(c.name)}
              aria-label={c.name}
              aria-pressed={color === c.name}
            />
          ))}
        </div>
      </section>

      <section className={styles.section}>
        <button className="btn btn-accent btn-block" onClick={generate} disabled={progress !== null}>
          <Icon name="magic-wand" weight="fill" size={20} />
          {progress !== null ? `AI กำลังวาดแบบ... ${progress}%` : designs.length ? "สร้างแบบใหม่" : "ให้ AI วาดแบบชุด"}
        </button>
        {progress !== null && (
          <div className={styles.loadingGrid}>
            {[0, 1, 2, 3].map((i) => (
              <span key={i} />
            ))}
          </div>
        )}
        {designs.length > 0 && (
          <>
            <p className={styles.pickHint}>เลือกแบบที่ชอบที่สุด 1 แบบ</p>
            <div className={styles.designs}>
              {designs.map((d) => (
                <button key={d} className={`${styles.design} ${chosen === d ? styles.designOn : ""}`} onClick={() => setChosen(d)}>
                  <Image src={d} alt="แบบชุดจาก AI" fill sizes="200px" />
                  <span className={`ai-tag ${styles.aiTag}`}>
                    <Icon name="sparkle" weight="fill" size={10} /> AI
                  </span>
                  {chosen === d && (
                    <span className={styles.check}>
                      <Icon name="check" weight="bold" size={14} />
                    </span>
                  )}
                </button>
              ))}
            </div>
            <p className={styles.note}>ต้นแบบนี้แสดงภาพตัวอย่างแทนผลจาก AI จริง</p>
          </>
        )}
      </section>

      {chosen && (
        <section className={`${styles.section} ${styles.form}`}>
          <h2 className={styles.h2}>รายละเอียดสำหรับร้านค้า</h2>
          <label className="field">
            <span>หัวข้อกระทู้</span>
            <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={80} />
          </label>
          <label className="field">
            <span>ไซส์ / สัดส่วน</span>
            <input className="input" value={size} onChange={(e) => setSize(e.target.value)} placeholder="เช่น M หรือ อก 86 เอว 68 สะโพก 94" />
          </label>
          <div className={styles.row2}>
            <label className="field">
              <span>งบต่ำสุด (บาท)</span>
              <input className="input" inputMode="numeric" value={budgetMin} onChange={(e) => setBudgetMin(e.target.value)} />
            </label>
            <label className="field">
              <span>งบสูงสุด (บาท)</span>
              <input className="input" inputMode="numeric" value={budgetMax} onChange={(e) => setBudgetMax(e.target.value)} />
            </label>
          </div>
          <label className="field">
            <span>อยากได้ภายใน (วัน)</span>
            <input className="input" inputMode="numeric" value={days} onChange={(e) => setDays(e.target.value)} />
          </label>

          <div className="field">
            <span>รูปแบบโพสต์</span>
            <div className={styles.modes}>
              <button className={`${styles.mode} ${mode === "bid" ? styles.modeOn : ""}`} onClick={() => setMode("bid")}>
                <Icon name="gavel" weight={mode === "bid" ? "fill" : "regular"} size={22} />
                <strong>เปิดประมูล</strong>
                <small>ร้านแข่งกันเสนอราคา</small>
              </button>
              <button className={`${styles.mode} ${mode === "ask" ? styles.modeOn : ""}`} onClick={() => setMode("ask")}>
                <Icon name="chats-circle" weight={mode === "ask" ? "fill" : "regular"} size={22} />
                <strong>สอบถามร้าน</strong>
                <small>ถามว่าร้านไหนทำได้บ้าง</small>
              </button>
            </div>
          </div>

          <label className="field">
            <span>ส่งถึง</span>
            <select className="input" value={target} onChange={(e) => setTarget(e.target.value)}>
              <option value="all">ทุกร้านที่รับตัด (โพสต์ลงกระทู้)</option>
              {shops
                .filter((s) => s.acceptsCustom)
                .map((s) => (
                  <option key={s.id} value={s.id}>
                    ส่งตรงถึง {s.name}
                  </option>
                ))}
            </select>
          </label>

          <button className="btn btn-primary btn-block" disabled={!valid} onClick={submit}>
            <Icon name="paper-plane-tilt" weight="fill" size={18} />
            {target === "all" ? "โพสต์ให้ร้านค้าเสนอ" : "ส่งแบบให้ร้าน"}
          </button>
        </section>
      )}
    </main>
  );
}
