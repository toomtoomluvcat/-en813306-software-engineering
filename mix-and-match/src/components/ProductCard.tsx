"use client";

import Image from "next/image";
import Link from "next/link";
import { getShop, type Product } from "@/lib/data";
import { baht, compact } from "@/lib/format";
import { useApp } from "@/lib/store";
import { Icon } from "./Icon";
import styles from "./ProductCard.module.scss";

export function ProductCard({ product: base, wide }: { product: Product; wide?: boolean }) {
  const { favorites, toggleFavorite, showToast, ready, live } = useApp();
  const product = live(base);
  const fav = ready && favorites.includes(product.id);
  const shop = getShop(product.shopId);
  const soldOutSizes = product.sizes.filter((s) => s.stock === 0).length;
  const discount = product.fullPrice ? Math.round((1 - product.price / product.fullPrice) * 100) : 0;

  return (
    <Link href={`/products/${product.id}`} className={`${styles.card} ${wide ? styles.wide : ""}`}>
      <div className={styles.media}>
        <Image src={product.image} alt={product.name} fill sizes="(max-width: 480px) 50vw, 240px" />
        {discount > 0 && <span className={styles.discount}>-{discount}%</span>}
        <button
          className={`${styles.fav} ${fav ? styles.favOn : ""}`}
          aria-label={fav ? "เอาออกจากรายการโปรด" : "เพิ่มในรายการโปรด"}
          aria-pressed={fav}
          onClick={(e) => {
            e.preventDefault();
            showToast(toggleFavorite(product.id) ? "เพิ่มในรายการโปรดแล้ว" : "เอาออกจากรายการโปรดแล้ว");
          }}
        >
          <Icon name="heart" weight={fav ? "fill" : "bold"} size={18} />
        </button>
        <span className={styles.tryTag}>
          <Icon name="sparkle" weight="fill" size={12} /> ลองได้
        </span>
      </div>
      <div className={styles.body}>
        <p className={styles.shop}>{shop?.name}</p>
        <h3 className={styles.name}>{product.name}</h3>
        <div className={styles.priceRow}>
          <span className="price">{baht(product.price)}</span>
          {product.fullPrice && <s className={styles.full}>{baht(product.fullPrice)}</s>}
        </div>
        <div className={styles.meta}>
          <span>
            <Icon name="star" weight="fill" size={12} className={styles.star} /> {product.rating}
          </span>
          <span>ขายแล้ว {compact(product.sold)}</span>
          {soldOutSizes > 0 && <span className={styles.pinHint}>บางไซส์หมด</span>}
        </div>
      </div>
    </Link>
  );
}
