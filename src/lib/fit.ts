// เทียบไซส์ตามกฎ BR-10 ในเอกสารความต้องการ
// E = ขนาดเสื้อ − ขนาดตัว (ซม.)
//   E < 0                → คับ
//   0 ≤ E < ขอบเขต       → อาจคับ
//   E ≥ ขอบเขต           → น่าจะใส่ได้   (อก 6.4 · เอว 2.5 · สะโพก 5.1)
//   E ≥ ขอบเขตหลวม       → อาจหลวม      (ส่วนเสริมของต้นแบบ)
//   ผ้ายืดมาก            → ประเมินจากตัวเลขไม่ได้
//   ไม่มีขนาด            → ไม่มีข้อมูลขนาด
// คำนวณในเบราว์เซอร์เท่านั้น ไม่ส่งสัดส่วนออกไป (BR-19)

import type { Product, SizeSpec } from "./data";

export interface Body {
  bust: number;
  waist: number;
  hip: number;
}

export type FitStatus = "tight" | "maybe-tight" | "good" | "loose" | "stretch" | "no-data";
export type Point = "bust" | "waist" | "hip";

export const POINT_LABEL: Record<Point, string> = { bust: "อก", waist: "เอว", hip: "สะโพก" };

export const FIT_LABEL: Record<FitStatus, string> = {
  tight: "คับ",
  "maybe-tight": "อาจคับ",
  good: "น่าจะใส่ได้",
  loose: "อาจหลวม",
  stretch: "ประเมินจากตัวเลขไม่ได้",
  "no-data": "ไม่มีข้อมูลขนาด",
};

const EASE: Record<Point, number> = { bust: 6.4, waist: 2.5, hip: 5.1 };
const LOOSE: Record<Point, number> = { bust: 18, waist: 14, hip: 16 };
const RANK: Record<FitStatus, number> = { tight: 0, "maybe-tight": 1, loose: 2, good: 3, stretch: 4, "no-data": 5 };

export interface PointResult {
  point: Point;
  ease: number;
  status: FitStatus;
}

export interface SizeResult {
  size: SizeSpec;
  points: PointResult[];
  status: FitStatus;
}

export function isBodyValid(b: Partial<Body>) {
  return (["bust", "waist", "hip"] as Point[]).every((k) => {
    const v = b[k];
    return typeof v === "number" && v >= 40 && v <= 180;
  });
}

function pointStatus(point: Point, ease: number): FitStatus {
  if (ease < 0) return "tight";
  if (ease < EASE[point]) return "maybe-tight";
  if (ease >= LOOSE[point]) return "loose";
  return "good";
}

export function evaluateSize(product: Product, size: SizeSpec, body: Body): SizeResult {
  if (product.stretch === "high") return { size, points: [], status: "stretch" };
  const points: PointResult[] = [];
  for (const p of ["bust", "waist", "hip"] as Point[]) {
    const g = size[p];
    if (typeof g !== "number") continue;
    const ease = Math.round((g - body[p]) * 10) / 10;
    points.push({ point: p, ease, status: pointStatus(p, ease) });
  }
  if (points.length === 0) return { size, points, status: "no-data" };
  // สถานะรวมของไซส์ = จุดที่แย่ที่สุด
  const status = points.reduce<FitStatus>((w, r) => (RANK[r.status] < RANK[w] ? r.status : w), "good");
  return { size, points, status };
}

export interface FitSummary {
  results: SizeResult[];
  /** ไซส์ที่ AI แนะนำ (ทุกจุด "น่าจะใส่ได้") */
  best?: SizeResult;
  /** มีไซส์ที่พอดีแต่ของหมด → ให้ปักหมุดรอ */
  bestOutOfStock: boolean;
  canEvaluate: boolean;
}

export function summarizeFit(product: Product, body: Body): FitSummary {
  const results = product.sizes.map((s) => evaluateSize(product, s, body));
  const canEvaluate = results.some((r) => r.status !== "stretch" && r.status !== "no-data");
  const good = results.filter((r) => r.status === "good");
  // เลือกไซส์ที่ส่วนเผื่อรวมน้อยที่สุดในกลุ่มที่ใส่ได้ = พอดีที่สุด
  const best = good.sort(
    (a, b) => a.points.reduce((s, p) => s + p.ease, 0) - b.points.reduce((s, p) => s + p.ease, 0),
  )[0];
  return { results, best, bestOutOfStock: !!best && best.size.stock === 0, canEvaluate };
}

/** AI ประเมินสัดส่วนจากส่วนสูง/น้ำหนัก (ต้นแบบ: สูตรประมาณการ ผู้ใช้แก้ได้) */
export function estimateBody(heightCm: number, weightKg: number, gender: "f" | "m"): Body {
  const bmi = weightKg / (heightCm / 100) ** 2;
  const base = gender === "f" ? { bust: 84, waist: 66, hip: 92 } : { bust: 94, waist: 80, hip: 96 };
  const k = bmi - 21; // BMI อ้างอิง 21
  const r = (n: number) => Math.round(n);
  return {
    bust: r(base.bust + k * 2.6 + (heightCm - 163) * 0.15),
    waist: r(base.waist + k * 3.0 + (heightCm - 163) * 0.1),
    hip: r(base.hip + k * 2.4 + (heightCm - 163) * 0.15),
  };
}
