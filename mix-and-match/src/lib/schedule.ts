// ตารางงานของร้าน — งานตัดเย็บที่ร้านรับไว้ พร้อมวันเริ่มและวันส่ง
// วันที่เก็บเป็น "เลขวัน" (จำนวนวันนับจาก 1970-01-01 ตามเวลาในเครื่อง) จึงบวกลบได้ตรงๆ

import type { CustomPost } from "./board";

export type JobStage = "queued" | "making" | "checking" | "done";

export interface Job {
  id: string;
  shopId: string;
  title: string;
  customer: string;
  price: number;
  start: number;
  /** วันส่งมอบ (นับรวมวันนี้ด้วย) */
  due: number;
  stage: JobStage;
  /** มาจากกระทู้ออกแบบที่ลูกค้าเลือกร้านนี้ */
  postId?: string;
}

export const STAGES: { id: JobStage; label: string; icon: string }[] = [
  { id: "queued", label: "รอเริ่ม", icon: "clock" },
  { id: "making", label: "กำลังตัดเย็บ", icon: "scissors" },
  { id: "checking", label: "ตรวจงาน", icon: "seal-check" },
  { id: "done", label: "ส่งมอบแล้ว", icon: "truck" },
];

const DAY = 86_400_000;
/** จำนวนงานที่ร้านทำพร้อมกันได้ ถ้ายังไม่ได้ตั้งค่า */
export const DEFAULT_CAPACITY = 2;

export const toDay = (ts: number) => Math.floor((ts - new Date(ts).getTimezoneOffset() * 60_000) / DAY);
export const today = () => toDay(Date.now());
/** เลขวัน ↔ ค่าใน <input type="date"> */
export const dayToInput = (d: number) => new Date(d * DAY).toISOString().slice(0, 10);
export const inputToDay = (v: string) => Math.floor(Date.parse(v) / DAY);
export const formatDay = (d: number, opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" }) =>
  new Date(d * DAY).toLocaleDateString("th-TH", { ...opts, timeZone: "UTC" });
export const isWeekend = (d: number) => [0, 6].includes(new Date(d * DAY).getUTCDay());

export const isLate = (j: Job, now: number) => j.stage !== "done" && j.due < now;

export function dueText(j: Job, now: number) {
  if (j.stage === "done") return "ส่งมอบแล้ว";
  const left = j.due - now;
  if (left < 0) return `เลยกำหนด ${-left} วัน`;
  return left === 0 ? "ส่งวันนี้" : `เหลือ ${left} วัน`;
}

/** จำนวนงานที่ยังไม่เสร็จในวันนั้น — งานที่เลยกำหนดยังกินคิวถึงวันนี้ */
export const loadOn = (jobs: Job[], day: number, now: number) =>
  jobs.filter((j) => j.stage !== "done" && j.start <= day && Math.max(j.due, now) >= day).length;

/** วันแรก (ตั้งแต่ from) ที่คิวว่างติดกันครบ length วัน */
export function earliestStart(jobs: Job[], from: number, length: number, cap: number, now: number) {
  let start = from;
  // หลังงานสุดท้ายคิวว่างเสมอ จึงจบแน่นอน (cap ≥ 1)
  for (let d = from; d < start + length; d++) if (loadOn(jobs, d, now) >= cap) start = d + 1;
  return start;
}

/** งานทั้งหมดของร้าน: ที่บันทึกไว้ + ข้อเสนอที่ลูกค้าเลือกแต่ร้านยังไม่เคยแก้ตาราง */
export function jobsOfShop(shopId: string, jobs: Job[], posts: CustomPost[], cap: number, now: number): Job[] {
  const saved = new Set(jobs.map((j) => j.id));
  const result = jobs.filter((j) => j.shopId === shopId);
  for (const p of posts) {
    const o = p.offers.find((x) => x.accepted && x.shopId === shopId);
    const id = `post-${p.id}`;
    if (!o || saved.has(id)) continue;
    const accepted = toDay(p.acceptedAt ?? o.createdAt);
    const due = accepted + o.days;
    // รู้จำนวนวันที่ใช้ตัด → วางในคิวว่างแรก แต่ไม่ช้ากว่าวันสุดท้ายที่ยังส่งทัน
    const start = o.workDays ? Math.max(accepted, Math.min(earliestStart(result, accepted, o.workDays, cap, now), due - o.workDays + 1)) : accepted;
    const end = o.workDays ? Math.min(due, start + o.workDays - 1) : due;
    result.push({ id, shopId, title: p.title, customer: p.author, price: o.price, start, due: end, stage: "queued", postId: p.id });
  }
  return result.sort((a, b) => a.due - b.due || a.start - b.start);
}

/** งานตัวอย่างสำหรับสาธิต — สร้างครั้งเดียวในเบราว์เซอร์แล้วบันทึกลงเครื่อง */
export function seedJobs(): Job[] {
  const t = today();
  const job = (shopId: string, n: number, title: string, customer: string, price: number, from: number, to: number, stage: JobStage): Job => ({
    id: `j-seed-${shopId}-${n}`,
    shopId,
    title,
    customer,
    price,
    start: t + from,
    due: t + to,
    stage,
  });
  return [
    job("mint-closet", 1, "เชิ้ตลินินแขนยาวพิเศษ", "ปลา", 890, -9, -2, "done"),
    job("mint-closet", 2, "ปอนโชถักมือโทนครีม", "นุ่น", 1290, -8, -1, "checking"),
    job("mint-closet", 3, "ยูนิฟอร์มคาเฟ่ 12 ตัว", "ร้านกาแฟริมบึง", 5400, -3, 5, "making"),
    job("mint-closet", 4, "กระโปรงพลีทเอวสูง", "แพร", 690, 2, 8, "queued"),
    job("denim-day", 1, "แก้ทรงยีนส์กระบอก", "บอส", 590, -2, 2, "making"),
    job("denim-day", 2, "กระเป๋าโท้ทจากยีนส์เก่า", "มิ้น", 450, 1, 6, "queued"),
    job("rosy-dress", 1, "เดรสเพื่อนเจ้าสาว 4 ชุด", "เจน", 5160, -6, 6, "making"),
    job("rosy-dress", 2, "แม็กซี่เดรสชีฟอง", "ออม", 1890, -5, 1, "checking"),
    job("rosy-dress", 3, "เดรสลายดอกผ้าลูกค้า", "ส้ม", 990, 3, 11, "queued"),
    job("black-label", 1, "เสื้อทีมงานอีเวนต์ 30 ตัว", "ชมรมดนตรี", 7500, -4, 4, "making"),
    job("black-label", 2, "แจ็กเก็ตหนังปักชื่อ", "ต้น", 2490, 0, 9, "queued"),
  ];
}
