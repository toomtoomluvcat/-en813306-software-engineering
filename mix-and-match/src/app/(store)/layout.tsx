import { AppShell } from "@/components/AppShell";

/** ฝั่งลูกค้า: แสดงผลระดับมือถือเท่านั้น (กรอบกว้างสูงสุด 480px) */
export default function StoreLayout({ children }: { children: React.ReactNode }) {
  return <AppShell>{children}</AppShell>;
}
