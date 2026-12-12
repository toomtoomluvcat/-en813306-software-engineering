import type { Metadata } from "next";
import { AdminShell } from "@/components/admin/AdminShell";

export const metadata: Metadata = {
  title: "หลังร้าน — Mix & Match",
};

/** ฝั่งร้านค้า: responsive ใช้ได้ทั้งคอมพิวเตอร์และมือถือ */
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <AdminShell>{children}</AdminShell>;
}
