import Link from "next/link";
import { Icon } from "@/components/Icon";

export default function NotFound() {
  return (
    <main
      className="empty"
      style={{ minHeight: "100dvh", justifyContent: "center", maxWidth: 480, margin: "0 auto", background: "#fff" }}
    >
      <Icon name="coat-hanger" weight="thin" size={72} />
      <h3>ไม่พบหน้านี้</h3>
      <p>ลิงก์อาจผิดหรือหน้านี้ถูกลบไปแล้ว</p>
      <Link href="/" className="btn btn-primary">
        กลับหน้าแรก
      </Link>
    </main>
  );
}
