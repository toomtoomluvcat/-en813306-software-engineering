// คัดลอกไอคอน Phosphor (https://phosphoricons.com) จาก @phosphor-icons/core
// ไปไว้ที่ public/icons/<weight>/<name>.svg แยกตามระดับ weight
// ใช้: npm run icons
import { cpSync, mkdirSync, readdirSync, rmSync } from "node:fs";
import { join } from "node:path";

const SRC = "node_modules/@phosphor-icons/core/assets";
const OUT = "public/icons";
const WEIGHTS = ["thin", "light", "regular", "bold", "fill", "duotone"];

rmSync(OUT, { recursive: true, force: true });
for (const w of WEIGHTS) {
  const dir = join(OUT, w);
  mkdirSync(dir, { recursive: true });
  const files = readdirSync(join(SRC, w)).filter((f) => f.endsWith(".svg"));
  for (const f of files) {
    // heart-fill.svg -> heart.svg (regular ไม่มี suffix)
    const name = w === "regular" ? f : f.replace(new RegExp(`-${w}\\.svg$`), ".svg");
    cpSync(join(SRC, w, f), join(dir, name));
  }
  console.log(`${w}: ${files.length} icons`);
}
