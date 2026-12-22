"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { BodyForm } from "@/components/BodyForm";
import { ConsentSheet } from "@/components/ConsentSheet";
import { FitPanel } from "@/components/FitPanel";
import { Icon } from "@/components/Icon";
import { TopBar } from "@/components/TopBar";
import { generateTryOn } from "@/lib/ai";
import { asset } from "@/lib/asset";
import { getProduct, type Product, products, tryOnModels } from "@/lib/data";
import { baht } from "@/lib/format";
import { summarizeFit } from "@/lib/fit";
import { useApp } from "@/lib/store";
import styles from "./tryon.module.scss";

type Slot = "upper" | "lower" | "full";
const slotOf = (p: Product): Slot => (p.category === "dress" ? "full" : p.category === "bottom" ? "lower" : "upper");

const DAILY_LIMIT = 3; // BR-06: 3 ภาพ/วัน
const QUOTA_KEY = "mixmatch:tryon-quota";

function readQuota() {
  try {
    const q = JSON.parse(localStorage.getItem(QUOTA_KEY) ?? "{}");
    const today = new Date().toDateString();
    return q.day === today ? (q.keys as string[]) : [];
  } catch {
    return [];
  }
}

export function TryOnView() {
  const params = useSearchParams();
  const { personPhoto, setPersonPhoto, consent, body, setBody, addToCart, showToast, live } = useApp();
  const [modelId, setModelId] = useState<string | null>(null);
  const [picked, setPicked] = useState<Product[]>(() => {
    const p = getProduct(params.get("product") ?? "");
    return p ? [p] : [];
  });
  const [pickerOpen, setPickerOpen] = useState(false);
  const [consentOpen, setConsentOpen] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);
  const [result, setResult] = useState<{ person: string; items: Product[] } | null>(null);
  const [used, setUsed] = useState<string[]>([]);
  const [editBody, setEditBody] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- อ่านโควตาจาก localStorage หลัง hydrate
  useEffect(() => setUsed(readQuota()), []);

  const model = tryOnModels.find((m) => m.id === modelId);
  const person = model?.image ?? personPhoto;
  const comboKey = `${model ? model.id : "me"}|${picked.map((p) => p.id).sort().join(",")}`;
  const cached = used.includes(comboKey); // BR-07: รูปเดิม+ชิ้นเดิม ไม่ตัดโควตา
  const left = Math.max(0, DAILY_LIMIT - used.length);

  const pick = (p: Product) => {
    setPicked((cur) => {
      if (cur.some((c) => c.id === p.id)) return cur.filter((c) => c.id !== p.id);
      const s = slotOf(p);
      // เดรสแทนทั้งตัว / เสื้อ+กางเกงใส่คู่กันได้
      const rest = cur.filter((c) => (s === "full" ? false : slotOf(c) !== s && slotOf(c) !== "full"));
      return [...rest, p];
    });
    setResult(null);
  };

  const onFile = (f: File | undefined) => {
    if (!f) return;
    if (!/^image\/(jpeg|png|webp)$/.test(f.type) || f.size > 10 * 1024 * 1024) {
      showToast("ใช้ไฟล์ jpg/png/webp ไม่เกิน 10 MB");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setPersonPhoto(reader.result as string);
      setModelId(null);
      setResult(null);
    };
    reader.readAsDataURL(f);
  };

  const chooseOwnPhoto = () => {
    if (!consent) setConsentOpen(true);
    else fileRef.current?.click();
  };

  const run = async () => {
    if (!person || picked.length === 0) return;
    if (!cached && left === 0) {
      showToast("ครบ 3 ภาพสำหรับวันนี้แล้ว ลองใหม่พรุ่งนี้นะ");
      return;
    }
    setResult(null);
    setProgress(0);
    await generateTryOn(person, picked[0].image, setProgress);
    setProgress(null);
    setResult({ person, items: picked });
    if (!cached) {
      const keys = [...used, comboKey];
      setUsed(keys);
      localStorage.setItem(QUOTA_KEY, JSON.stringify({ day: new Date().toDateString(), keys }));
    }
    setTimeout(() => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
  };

  const fitBody = body ?? (model ? { bust: model.bust, waist: model.waist, hip: model.hip } : null);
  const suggestions = fitBody ? picked.map(live).map((p) => ({ p, fit: summarizeFit(p, fitBody) })) : [];

  return (
    <main className={styles.page}>
      <TopBar title="ลองชุดด้วย AI" back={false} />

      {/* 1) รูปคน */}
      <section className={styles.section}>
        <h2 className={styles.step}>
          <span>1</span> รูปของคุณ
        </h2>
        <div className={styles.people}>
          <button className={`${styles.person} ${personPhoto && !model ? styles.on : ""}`} onClick={chooseOwnPhoto}>
            {personPhoto ? (
              // eslint-disable-next-line @next/next/no-img-element -- data URL ของผู้ใช้ อยู่ในเบราว์เซอร์เท่านั้น
              <img src={asset(personPhoto)} alt="รูปของฉัน" />
            ) : (
              <span className={styles.upload}>
                <Icon name="camera-plus" weight="light" size={30} />
                อัปรูปตัวเอง
              </span>
            )}
          </button>
          {tryOnModels.map((m) => (
            <button
              key={m.id}
              className={`${styles.person} ${modelId === m.id ? styles.on : ""}`}
              onClick={() => {
                setModelId(m.id);
                setResult(null);
              }}
            >
              <Image src={m.image} alt={m.name} fill sizes="100px" />
              <small>{m.name}</small>
            </button>
          ))}
        </div>
        <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(e) => onFile(e.target.files?.[0])} />
        <p className={styles.hint}>
          <Icon name="lightbulb" size={14} /> รูปเต็มตัว ยืนตรง แสงสว่าง พื้นหลังเรียบ จะได้ผลดีที่สุด · ไม่มีรูป? ใช้หุ่นตัวอย่างได้
        </p>
      </section>

      {/* 2) เลือกชุด */}
      <section className={styles.section}>
        <div className={styles.stepRow}>
          <h2 className={styles.step}>
            <span>2</span> เลือกชุดที่จะลอง
          </h2>
          <button className="btn btn-ghost btn-sm" onClick={() => setPickerOpen(true)}>
            <Icon name="plus" weight="bold" size={14} /> เพิ่มชิ้น
          </button>
        </div>
        {picked.length === 0 ? (
          <button className={styles.emptyPick} onClick={() => setPickerOpen(true)}>
            <Icon name="coat-hanger" weight="light" size={36} />
            เลือกเสื้อ + กางเกง หรือเดรส 1 ชุด
          </button>
        ) : (
          <div className={styles.pickedList}>
            {picked.map((p) => (
              <div key={p.id} className={styles.pickedItem}>
                <div className={styles.pickedThumb}>
                  <Image src={p.image} alt="" fill sizes="64px" />
                </div>
                <div>
                  <p>{p.name}</p>
                  <small>{baht(p.price)}</small>
                </div>
                <button onClick={() => pick(p)} aria-label={`เอา ${p.name} ออก`}>
                  <Icon name="x" size={18} />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 3) สร้างภาพ */}
      <section className={styles.section}>
        <button className="btn btn-accent btn-block" disabled={!person || picked.length === 0 || progress !== null} onClick={run}>
          <Icon name="sparkle" weight="fill" size={20} />
          {progress !== null ? `AI กำลังสร้างภาพ... ${progress}%` : cached && result ? "สร้างอีกครั้ง (ไม่เสียสิทธิ์)" : "สร้างภาพลองชุด"}
        </button>
        <p className={styles.quota}>
          {cached ? "ชุดนี้เคยสร้างแล้ว ใช้ภาพเดิม ไม่เสียสิทธิ์" : `เหลือสิทธิ์สร้างภาพวันนี้ ${left}/${DAILY_LIMIT} ภาพ`}
        </p>
        {progress !== null && (
          <div className={styles.progress}>
            <span style={{ width: `${progress}%` }} />
          </div>
        )}
      </section>

      {result && (
        <section className={styles.section} ref={resultRef}>
          <div className={styles.result}>
            {/* eslint-disable-next-line @next/next/no-img-element -- รูปคนอาจเป็น data URL */}
            <img src={asset(result.person)} alt="ภาพลองชุด" className={styles.resultPerson} />
            {result.items.map((p) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={p.id} src={asset(p.image)} alt="" className={`${styles.garment} ${styles[slotOf(p)]}`} />
            ))}
            <span className={styles.aiLabel}>
              <Icon name="sparkle" weight="fill" size={12} /> ภาพจำลองโดยใช้ปัญญาประดิษฐ์ (AI)
            </span>
          </div>
          <p className={styles.disclaimer}>ภาพนี้ไม่ยืนยันความพอดี สี หรือเนื้อผ้า · เห็นได้เฉพาะคุณ · ลบอัตโนมัติใน 30 วัน</p>
          <div className={styles.resultActions}>
            <button className="btn btn-ghost btn-sm" onClick={() => showToast("บันทึกภาพแล้ว (พร้อมป้าย AI)")}>
              <Icon name="download-simple" size={16} /> บันทึก
            </button>
            <button className="btn btn-ghost btn-sm" onClick={() => showToast("คัดลอกลิงก์แชร์แล้ว")}>
              <Icon name="share-network" size={16} /> แชร์
            </button>
            <button className="btn btn-ghost btn-sm" onClick={() => showToast("ส่งรายงานให้ผู้ดูแลแล้ว ขอบคุณค่ะ")}>
              <Icon name="flag" size={16} /> รายงาน
            </button>
          </div>
        </section>
      )}

      {/* 4) เช็คไซส์ */}
      <section className={styles.section} id="size">
        <div className={styles.stepRow}>
          <h2 className={styles.step}>
            <span>3</span> AI เช็คไซส์ให้
          </h2>
          {fitBody && !editBody && (
            <button className={styles.link} onClick={() => setEditBody(true)}>
              {body ? "แก้สัดส่วน" : "ใช้สัดส่วนของฉัน"}
            </button>
          )}
        </div>
        {fitBody && !editBody ? (
          <>
            <p className={styles.bodyLine}>
              {body ? "สัดส่วนของคุณ" : `สัดส่วนของ${model?.name}`}: อก {fitBody.bust} · เอว {fitBody.waist} · สะโพก {fitBody.hip} ซม.
            </p>
            {picked.length === 0 && <p className="muted">เลือกชุดก่อน แล้ว AI จะบอกไซส์ที่พอดี</p>}
            {suggestions.map(({ p, fit }) => (
              <div key={p.id} className={styles.fitCard}>
                <div className={styles.fitHead}>
                  <div className={styles.pickedThumb}>
                    <Image src={p.image} alt="" fill sizes="48px" />
                  </div>
                  <p>{p.name}</p>
                </div>
                <FitPanel product={p} body={fitBody} />
                {fit.best && !fit.bestOutOfStock && (
                  <button
                    className="btn btn-primary btn-block"
                    onClick={() => {
                      addToCart(p.id, fit.best!.size.label);
                      showToast(`ใส่ตะกร้าแล้ว · ไซส์ ${fit.best!.size.label}`);
                    }}
                  >
                    <Icon name="shopping-bag" size={18} /> ใส่ตะกร้าไซส์ {fit.best.size.label}
                  </button>
                )}
                {!fit.best && fit.canEvaluate && (
                  <Link href={`/custom?prompt=${encodeURIComponent(p.name)}`} className="btn btn-outline btn-block">
                    <Icon name="magic-wand" size={18} /> ให้ร้านตัดตามสัดส่วนฉัน
                  </Link>
                )}
              </div>
            ))}
          </>
        ) : (
          <BodyForm
            onDone={(b) => {
              setBody(b);
              setEditBody(false);
            }}
          />
        )}
      </section>

      {pickerOpen && (
        <div className={styles.sheetBackdrop} onClick={() => setPickerOpen(false)}>
          <div className={styles.sheet} onClick={(e) => e.stopPropagation()} role="dialog" aria-label="เลือกชุด">
            <div className={styles.sheetHead}>
              <h3>เลือกชุด (เสื้อ + กางเกง หรือ เดรส)</h3>
              <button onClick={() => setPickerOpen(false)} aria-label="ปิด">
                <Icon name="x" size={22} />
              </button>
            </div>
            <div className={styles.pickerGrid}>
              {products.map((p) => {
                const on = picked.some((c) => c.id === p.id);
                return (
                  <button key={p.id} className={`${styles.pickerItem} ${on ? styles.on : ""}`} onClick={() => pick(p)}>
                    <Image src={p.image} alt={p.name} fill sizes="120px" />
                    {on && (
                      <span className={styles.check}>
                        <Icon name="check" weight="bold" size={14} />
                      </span>
                    )}
                    <small>{baht(p.price)}</small>
                  </button>
                );
              })}
            </div>
            <button className="btn btn-primary btn-block" onClick={() => setPickerOpen(false)}>
              เลือกแล้ว {picked.length} ชิ้น
            </button>
          </div>
        </div>
      )}

      {consentOpen && (
        <ConsentSheet
          onClose={() => setConsentOpen(false)}
          onGranted={() => {
            setConsentOpen(false);
            setTimeout(() => fileRef.current?.click(), 50);
          }}
          onUseModel={() => {
            setConsentOpen(false);
            setModelId(tryOnModels[0].id);
          }}
        />
      )}
    </main>
  );
}
