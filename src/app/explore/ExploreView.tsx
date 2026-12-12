"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { Icon } from "@/components/Icon";
import { ProductCard } from "@/components/ProductCard";
import { HeaderActions } from "@/components/TopBar";
import { CATEGORY_LABEL, type Category, getShop, products } from "@/lib/data";
import { summarizeFit } from "@/lib/fit";
import { useApp } from "@/lib/store";
import styles from "./explore.module.scss";

const SORTS = [
  { id: "pop", label: "แนะนำ" },
  { id: "sold", label: "ขายดี" },
  { id: "low", label: "ราคาต่ำ-สูง" },
  { id: "high", label: "ราคาสูง-ต่ำ" },
];

export function ExploreView() {
  const params = useSearchParams();
  const router = useRouter();
  const { body } = useApp();
  const [q, setQ] = useState(params.get("q") ?? "");
  const [onlyMyFit, setOnlyMyFit] = useState(false);
  const cat = (params.get("cat") as Category | null) ?? null;
  const sort = params.get("sort") ?? "pop";

  const setParam = (k: string, v: string | null) => {
    const sp = new URLSearchParams(params.toString());
    if (v) sp.set(k, v);
    else sp.delete(k);
    router.replace(`/explore?${sp.toString()}`, { scroll: false });
  };

  const list = useMemo(() => {
    const term = q.trim().toLowerCase();
    let r = products.filter((p) => {
      if (cat && p.category !== cat) return false;
      if (!term) return true;
      const hay = `${p.name} ${p.color} ${p.tags.join(" ")} ${getShop(p.shopId)?.name ?? ""}`.toLowerCase();
      return hay.includes(term);
    });
    if (onlyMyFit && body) {
      r = r.filter((p) => {
        const f = summarizeFit(p, body);
        return f.best && !f.bestOutOfStock;
      });
    }
    const sorted = [...r];
    if (sort === "sold") sorted.sort((a, b) => b.sold - a.sold);
    if (sort === "low") sorted.sort((a, b) => a.price - b.price);
    if (sort === "high") sorted.sort((a, b) => b.price - a.price);
    if (sort === "pop") sorted.sort((a, b) => b.rating * 1000 + b.sold / 10 - (a.rating * 1000 + a.sold / 10));
    return sorted;
  }, [q, cat, sort, onlyMyFit, body]);

  return (
    <main>
      <header className={styles.header}>
        <label className={styles.search}>
          <Icon name="magnifying-glass" size={20} />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="ค้นหาสินค้า สี หรือร้าน"
            enterKeyHint="search"
            aria-label="ค้นหาสินค้า"
          />
          {q && (
            <button onClick={() => setQ("")} aria-label="ล้างคำค้น">
              <Icon name="x-circle" weight="fill" size={18} />
            </button>
          )}
        </label>
        <HeaderActions />
      </header>

      <div className={styles.chips}>
        <button className={`chip ${!cat ? "is-active" : ""}`} onClick={() => setParam("cat", null)}>
          ทั้งหมด
        </button>
        {(Object.keys(CATEGORY_LABEL) as Category[]).map((c) => (
          <button key={c} className={`chip ${cat === c ? "is-active" : ""}`} onClick={() => setParam("cat", c)}>
            {CATEGORY_LABEL[c]}
          </button>
        ))}
      </div>

      <div className={styles.toolbar}>
        <select value={sort} onChange={(e) => setParam("sort", e.target.value)} aria-label="เรียงลำดับ">
          {SORTS.map((s) => (
            <option key={s.id} value={s.id}>
              {s.label}
            </option>
          ))}
        </select>
        <button
          className={`chip ${onlyMyFit ? "is-active" : ""}`}
          onClick={() => (body ? setOnlyMyFit((v) => !v) : router.push("/try-on#size"))}
        >
          <Icon name="ruler" size={16} />
          {body ? "เฉพาะไซส์ที่ใส่ได้" : "กรอกสัดส่วนเพื่อกรองไซส์"}
        </button>
      </div>

      <p className={styles.count}>พบ {list.length} รายการ</p>

      {list.length === 0 ? (
        <div className="empty">
          <Icon name="magnifying-glass" weight="thin" size={64} />
          <h3>ไม่พบสินค้าที่ตรงกับคำค้น</h3>
          <p>อยากได้แบบนี้จริงๆ? ให้ AI ออกแบบแล้วให้ร้านรับทำ</p>
          <a className="btn btn-accent" href={`/custom?prompt=${encodeURIComponent(q)}`}>
            <Icon name="magic-wand" weight="fill" size={18} /> ออกแบบชุดนี้ด้วย AI
          </a>
        </div>
      ) : (
        <div className={styles.grid}>
          {list.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </main>
  );
}
