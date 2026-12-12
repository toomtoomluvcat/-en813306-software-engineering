import Image from "next/image";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Icon } from "@/components/Icon";
import { ProductCard } from "@/components/ProductCard";
import { TopBar } from "@/components/TopBar";
import { getShop, productsOfShop, shops } from "@/lib/data";
import { compact } from "@/lib/format";
import styles from "./shop.module.scss";

export function generateStaticParams() {
  return shops.map((s) => ({ id: s.id }));
}

export default function ShopPage({ params }: PageProps<"/shops/[id]">) {
  return (
    <Suspense>
      <ShopView params={params} />
    </Suspense>
  );
}

async function ShopView({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const shop = getShop(id);
  if (!shop) notFound();
  const items = productsOfShop(shop.id);
  const waiting = items.reduce((n, p) => n + p.sizes.reduce((m, s) => m + s.waiting, 0), 0);

  return (
    <main>
      <TopBar transparent />
      <div className={styles.cover}>
        <Image src={shop.cover} alt="" fill priority sizes="(max-width: 480px) 100vw, 480px" />
      </div>
      <section className={styles.head}>
        <h1>{shop.name}</h1>
        <p className="muted">{shop.tagline}</p>
        <div className={styles.stats}>
          <span>
            <Icon name="star" weight="fill" size={14} /> {shop.rating}
          </span>
          <span>{compact(shop.followers)} ผู้ติดตาม</span>
          <span>
            <Icon name="map-pin" size={14} /> {shop.location}
          </span>
        </div>
        <p className={styles.resp}>
          <Icon name="clock" size={14} /> {shop.responseTime}
          {shop.acceptsCustom && (
            <b>
              <Icon name="scissors" size={14} /> รับตัดตามแบบ
            </b>
          )}
        </p>
        <div className={styles.actions}>
          <a href={shop.chatUrl} target="_blank" rel="noreferrer" className="btn btn-primary">
            <Icon name="chat-circle-dots" weight="fill" size={18} /> แชตกับร้าน
          </a>
          <button className="btn btn-outline">
            <Icon name="plus" weight="bold" size={16} /> ติดตาม
          </button>
        </div>
        {waiting > 0 && (
          <p className={styles.waiting}>
            <Icon name="push-pin" weight="fill" size={14} /> ลูกค้า {waiting} คนกำลังปักหมุดรอไซส์ที่หมดของร้านนี้
          </p>
        )}
      </section>
      <h2 className={styles.h2}>สินค้าทั้งหมด ({items.length})</h2>
      <div className={styles.grid}>
        {items.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </main>
  );
}
