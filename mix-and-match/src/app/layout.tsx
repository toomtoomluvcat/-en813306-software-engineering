import type { Metadata, Viewport } from "next";
import { Kanit } from "next/font/google";
import { AppShell } from "@/components/AppShell";
import { AppProvider } from "@/lib/store";
import "./globals.scss";

const kanit = Kanit({
  variable: "--font-kanit",
  subsets: ["thai", "latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Mix & Match — ลองชุดด้วย AI ก่อนสั่ง",
  description: "ช้อปเสื้อผ้าจากร้านที่คุณชอบ ลองชุดบนตัวคุณด้วย AI เช็คไซส์ก่อนซื้อ และออกแบบชุดให้ร้านรับทำ",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
  themeColor: "#ffffff",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="th" className={kanit.variable}>
      <body>
        <AppProvider>
          <AppShell>{children}</AppShell>
        </AppProvider>
      </body>
    </html>
  );
}
