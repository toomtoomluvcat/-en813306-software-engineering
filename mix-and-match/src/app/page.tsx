import Image from "next/image";
import Link from "next/link";
import { Icon } from "@/components/Icon";
import { ProductCard } from "@/components/ProductCard";
import { HeaderActions } from "@/components/TopBar";
import { banners, CATEGORY_ICON, CATEGORY_LABEL, type Category, products, shops } from "@/lib/data";
import { compact } from "@/lib/format";
import styles from "./home.module.scss";

const FEATURES = [
  { href: "/try-on", icon: "sparkle", title: "ลองชุดด้วย AI", desc: "เห็นชุดบนตัวคุณก่อนสั่ง" },
  { href: "/try-on#size", icon: "ruler", title: "เช็คไซส์ + ปักหมุด", desc: "ไซส์หมด? รอรับแจ้งเตือน" },
  { href: "/custom", icon: "magic-wand", title: "ออกแบบเอง", desc: "AI วาด ร้านเสนอรับทำ" },
];

export default function Home() {
  const best = [...products].sort((a, b) => b.sold - a.sold).slice(0, 8);
  const fresh = products.filter((p) => p.tags.includes("ใหม่") || p.fullPrice);

  return (
    <main>
      <header className={styles.header}>
        <Link href="/" className={styles.logo}>
          Mix<span>&amp;</span>Match
        </Link>
        <div className={styles.actions}>
          <HeaderActions />
        </div>
      </header>

      <div className={styles.hello}>
        <p>สวัสดี แพรวา 👋</p>
        <h1>วันนี้อยากลองชุดไหนดี?</h1>
      </div>

      <Link href="/explore" className={styles.search}>
        <Icon name="magnifying-glass" size={20} />
        <span>ค้นหาเสื้อ เดรส ยีนส์ ร้านค้า...</span>
        <Icon name="sliders-horizontal" size={20} className={styles.searchEnd} />
      </Link>

      <section className={styles.banners} aria-label="โปรโมชัน">
        {banners.map((b) => (
          <Link key={b.id} href={b.href} className={styles.banner}>
            <Image src={b.image} alt="" fill sizes="(max-width: 480px) 86vw, 410px" priority={b.id === "b1"} />
            <div className={styles.bannerText}>
              <h2>{b.title}</h2>
              <p>{b.subtitle}</p>
              <span className={styles.bannerCta}>
                ดูเลย <Icon name="arrow-right" weight="bold" size={14} />
              </span>
            </div>
          </Link>
        ))}
      </section>

      <section className={styles.features}>
        {FEATURES.map((f) => (
          <Link key={f.href} href={f.href} className={styles.feature}>
            <span className={styles.featureIcon}>
              <Icon name={f.icon} weight="duotone" size={26} />
            </span>
            <strong>{f.title}</strong>
            <small>{f.desc}</small>
          </Link>
        ))}
      </section>

      <section className={styles.cats}>
        {(Object.keys(CATEGORY_LABEL) as Category[]).map((c) => (
          <Link key={c} href={`/explore?cat=${c}`} className={styles.cat}>
            <span>
              <Icon name={CATEGORY_ICON[c]} weight="light" size={28} />
            </span>
            {CATEGORY_LABEL[c]}
          </Link>
        ))}
      </section>

      <section className={styles.block}>
        <div className="section-title">
          <h2>ขายดีประจำสัปดาห์</h2>
          <Link href="/explore?sort=sold">
            ดูทั้งหมด <Icon name="caret-right" size={14} />
          </Link>
        </div>
        <div className={styles.rail}>
          {best.map((p) => (
            <ProductCard key={p.id} product={p} wide />
          ))}
        </div>
      </section>

      <Link href="/board" className={styles.customCta}>
        <div>
          <span className="ai-tag">
            <Icon name="sparkle" weight="fill" size={12} /> AI Custom
          </span>
          <h2>หาชุดที่ใช่ไม่เจอ?</h2>
          <p>พิมพ์บอก AI ให้วาดแบบ แล้วโพสต์ให้ร้านค้าเสนอราคารับทำ</p>
        </div>
        <Icon name="arrow-circle-right" weight="fill" size={40} />
      </Link>

      <section className={styles.block}>
        <div className="section-title">
          <h2>ร้านแนะนำ</h2>
        </div>
        <div className={styles.rail}>
          {shops.map((s) => (
            <Link key={s.id} href={`/shops/${s.id}`} className={styles.shop}>
              <div className={styles.shopCover}>
                <Image src={s.cover} alt="" fill sizes="200px" />
              </div>
              <strong>{s.name}</strong>
              <small>
                <Icon name="star" weight="fill" size={11} /> {s.rating} · {compact(s.followers)} ผู้ติดตาม
              </small>
            </Link>
          ))}
        </div>
      </section>

      <section className={styles.block}>
        <div className="section-title">
          <h2>มาใหม่ & ลดราคา</h2>
        </div>
        <div className={styles.grid}>
          {fresh.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      <section className={styles.block}>
        <div className="section-title">
          <h2>สินค้าทั้งหมด</h2>
          <Link href="/explore">
            สำรวจ <Icon name="caret-right" size={14} />
          </Link>
        </div>
        <div className={styles.grid}>
          {products.slice(0, 12).map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>
    </main>
  );
}
