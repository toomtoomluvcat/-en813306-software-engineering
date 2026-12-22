import { asset } from "./asset";

/** loader ของ next/image ตอน static export: ไม่มีเซิร์ฟเวอร์ย่อรูป จึงส่งไฟล์ต้นฉบับ */
export default function imageLoader({ src }: { src: string }) {
  return asset(src);
}
