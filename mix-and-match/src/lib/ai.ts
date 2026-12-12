// ชั้นเชื่อมต่อ AI — ต้นแบบนี้ใช้ผลจำลองทั้งหมด (ไม่เรียกบริการภายนอก)
// เมื่อเชื่อมจริง: เปลี่ยน body ของฟังก์ชันเป็นการเรียก API route ฝั่งเซิร์ฟเวอร์
// เช่น /api/try-on (Virtual try-on) และ /api/design (text-to-image)

import { products, type Category } from "./data";

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export interface TryOnResult {
  personImage: string;
  garmentImage: string;
  createdAt: number;
}

/** สร้างภาพลองชุด: รูปคน + รูปสินค้า → ภาพจำลอง (ต้นแบบ: ซ้อนภาพในเบราว์เซอร์) */
export async function generateTryOn(personImage: string, garmentImage: string, onProgress?: (p: number) => void) {
  for (let p = 0; p <= 100; p += 5) {
    onProgress?.(p);
    await wait(90);
  }
  return { personImage, garmentImage, createdAt: Date.now() } satisfies TryOnResult;
}

export interface DesignBrief {
  prompt: string;
  category: string;
  style: string;
  color: string;
}

const CATEGORY_MAP: Record<string, Category[]> = {
  เสื้อ: ["top"],
  "กางเกง/กระโปรง": ["bottom"],
  เดรส: ["dress"],
  แจ็กเก็ต: ["outer"],
  ชุดเซ็ต: ["top", "bottom"],
};

/** สร้างภาพแบบชุดจากคำบรรยาย (ต้นแบบ: เลือกภาพใกล้เคียงจากคลังมาแทนผล AI) */
export async function generateDesigns(brief: DesignBrief, onProgress?: (p: number) => void): Promise<string[]> {
  for (let p = 0; p <= 100; p += 4) {
    onProgress?.(p);
    await wait(80);
  }
  const cats = CATEGORY_MAP[brief.category] ?? ["dress"];
  const text = `${brief.prompt} ${brief.color}`;
  const scored = products
    .map((p) => ({
      img: p.image,
      score: (cats.includes(p.category) ? 3 : 0) + (text.includes(p.color) ? 2 : 0) + Math.random(),
    }))
    .sort((a, b) => b.score - a.score);
  return scored.slice(0, 4).map((s) => s.img);
}
