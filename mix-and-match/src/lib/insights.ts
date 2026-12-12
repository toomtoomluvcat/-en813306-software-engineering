// ข้อมูล insight หลังร้าน — ต้นแบบ: สร้างจากตัวเลขสุ่มแบบกำหนดค่าได้ (seeded) ให้คงที่ทุกครั้งที่เปิด
// รวมกับข้อมูลจริงในเครื่อง (ปักหมุดไซส์, ยอดขายที่ร้านบันทึก)
// ร้านเห็นเฉพาะยอดรวม ไม่เห็นรูปหรือข้อมูลรายคน (BR-12)

import { type Product, productsOfShop } from "./data";
import type { SaleRecord, SizePin } from "./store";

export const SERVICE_FEE = 1190; // บาท / 30 วัน (BR-13)
export const AI_QUOTA = 100; // ภาพ / รอบ (BR-05)
export const LOW_DATA = 30; // ต่ำกว่านี้ติดป้าย "ข้อมูลน้อย" (BR-11)
const DAY = 86_400_000;

function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

function rng(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const dayNumber = (ts: number) => Math.floor((ts + 7 * 3600_000) / DAY); // เวลาไทย

export interface DailyPoint {
  ts: number;
  views: number;
  tryOns: number;
  orderClicks: number;
}

function daily(shopId: string, fromDay: number, days: number, scale: number): DailyPoint[] {
  return Array.from({ length: days }, (_, i) => {
    const d = fromDay + i;
    const r = rng(hash(shopId) + d * 7919);
    const dow = new Date(d * DAY).getUTCDay();
    const weekend = dow === 0 || dow === 6 ? 1.35 : 1;
    const trend = 1 + (d % 90) / 300; // ค่อยๆ โตขึ้น
    const views = Math.round((40 + r() * 35) * weekend * trend * scale);
    const tryOns = Math.round(views * (0.28 + r() * 0.12));
    const orderClicks = Math.round(tryOns * (0.1 + r() * 0.08));
    return { ts: d * DAY, views, tryOns, orderClicks };
  });
}

const sum = (xs: DailyPoint[], k: keyof Omit<DailyPoint, "ts">) => xs.reduce((t, x) => t + x[k], 0);

export interface ProductStat {
  product: Product;
  views: number;
  tryOns: number;
  orderClicks: number;
  waiting: number;
  lowData: boolean;
}

export interface PairStat {
  top: Product;
  bottom: Product;
  count: number;
}

export interface SizeDemand {
  product: Product;
  size: string;
  stock: number;
  waiting: number;
}

export interface Insights {
  days: number;
  daily: DailyPoint[];
  totals: { views: number; tryOns: number; aiImages: number; orderClicks: number; revenue: number; extraRevenue: number; sales: number };
  previous: { views: number; tryOns: number; orderClicks: number; revenue: number };
  funnel: { label: string; value: number }[];
  products: ProductStat[];
  pairs: PairStat[];
  sizeDemand: SizeDemand[];
  aiUsed: number;
  serviceDaysLeft: number;
  sales: (SaleRecord & { seeded?: boolean })[];
}

/** ยอดขายตัวอย่างย้อนหลังที่ร้าน "เคยบันทึก" */
function seededSales(shopId: string, today: number): (SaleRecord & { seeded: boolean })[] {
  const out: (SaleRecord & { seeded: boolean })[] = [];
  for (let d = today - 89; d <= today; d++) {
    const r = rng(hash(shopId + "sale") + d * 104729);
    const n = r() < 0.55 ? (r() < 0.3 ? 2 : 1) : 0;
    for (let i = 0; i < n; i++) {
      out.push({
        id: `seed-${shopId}-${d}-${i}`,
        shopId,
        lookCode: `MM-${(hash(shopId + d + i) % 9000) + 1000}`,
        amount: Math.round((390 + r() * 1400) / 10) * 10,
        extra: r() < 0.6,
        createdAt: d * DAY + 10 * 3600_000 + i * 3600_000,
        seeded: true,
      });
    }
  }
  return out;
}

export function buildInsights(
  shopId: string,
  days: number,
  now: number,
  live: (p: Product) => Product,
  pins: SizePin[],
  recorded: SaleRecord[],
): Insights {
  const today = dayNumber(now);
  const items = productsOfShop(shopId).map(live);
  const scale = 0.6 + (hash(shopId) % 100) / 100;
  const cur = daily(shopId, today - days + 1, days, scale);
  const prev = daily(shopId, today - 2 * days + 1, days, scale);

  const allSales = [...recorded.filter((s) => s.shopId === shopId), ...seededSales(shopId, today)].sort(
    (a, b) => b.createdAt - a.createdAt,
  );
  const inRange = (s: SaleRecord, from: number, to: number) => {
    const d = dayNumber(s.createdAt);
    return d >= from && d <= to;
  };
  const curSales = allSales.filter((s) => inRange(s, today - days + 1, today));
  const prevSales = allSales.filter((s) => inRange(s, today - 2 * days + 1, today - days));
  const revenue = curSales.reduce((t, s) => t + s.amount, 0);

  const views = sum(cur, "views");
  const tryOns = sum(cur, "tryOns");
  const orderClicks = sum(cur, "orderClicks");

  // แบ่งยอดรวมลงรายชิ้นตามน้ำหนักสุ่มคงที่
  const r = rng(hash(shopId + "items") + days);
  const weights = items.map(() => 0.25 + r() * r() * 3);
  const wsum = weights.reduce((a, b) => a + b, 0);
  const userWaiting = (p: Product, size: string) =>
    pins.filter((x) => x.productId === p.id && x.size === size && !x.restocked).length;

  const products: ProductStat[] = items
    .map((p, i) => {
      const share = weights[i] / wsum;
      const v = Math.round(views * share * 1.6);
      const t = Math.round(tryOns * share);
      return {
        product: p,
        views: v,
        tryOns: t,
        orderClicks: Math.round(orderClicks * share),
        waiting: p.sizes.reduce((n, s) => n + (s.stock === 0 ? s.waiting + userWaiting(p, s.label) : 0), 0),
        lowData: v < LOW_DATA,
      };
    })
    .sort((a, b) => b.tryOns - a.tryOns);

  const tops = items.filter((p) => p.category === "top" || p.category === "outer");
  const bottoms = items.filter((p) => p.category === "bottom");
  const pairs: PairStat[] = tops
    .flatMap((t) => bottoms.map((b) => ({ top: t, bottom: b, count: Math.round(tryOns * 0.08 * (0.3 + rng(hash(t.id + b.id))())) })))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  const sizeDemand: SizeDemand[] = items
    .flatMap((p) => p.sizes.map((s) => ({ product: p, size: s.label, stock: s.stock, waiting: s.stock === 0 ? s.waiting + userWaiting(p, s.label) : 0 })))
    .filter((d) => d.waiting > 0)
    .sort((a, b) => b.waiting - a.waiting);

  const cycleDay = today % 30;
  return {
    days,
    daily: cur,
    totals: {
      views,
      tryOns,
      aiImages: Math.round(tryOns * 0.22),
      orderClicks,
      revenue,
      extraRevenue: curSales.filter((s) => s.extra).reduce((t, s) => t + s.amount, 0),
      sales: curSales.length,
    },
    previous: {
      views: sum(prev, "views"),
      tryOns: sum(prev, "tryOns"),
      orderClicks: sum(prev, "orderClicks"),
      revenue: prevSales.reduce((t, s) => t + s.amount, 0),
    },
    funnel: [
      { label: "เปิดหน้าร้าน", value: views },
      { label: "จับคู่ภาพปะติด", value: Math.round(tryOns * 0.78) + Math.round(views * 0.12) },
      { label: "ลองด้วย AI", value: Math.round(tryOns * 0.22) },
      { label: "กดสั่งในแชต", value: orderClicks },
      { label: "บันทึกว่าขายได้", value: curSales.length },
    ],
    products,
    pairs,
    sizeDemand,
    aiUsed: Math.min(AI_QUOTA, Math.round(((cycleDay + 1) / 30) * AI_QUOTA * (0.7 + (hash(shopId) % 30) / 100))),
    serviceDaysLeft: 30 - cycleDay,
    sales: allSales,
  };
}

export function toCsv(ins: Insights) {
  const rows = [
    ["สินค้า", "เข้าชม", "ลองชุด", "กดสั่ง", "รอไซส์", "ข้อมูลน้อย"],
    ...ins.products.map((p) => [p.product.name, p.views, p.tryOns, p.orderClicks, p.waiting, p.lowData ? "ใช่" : ""]),
  ];
  return "﻿" + rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
}
