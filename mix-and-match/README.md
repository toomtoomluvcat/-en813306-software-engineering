# Mix & Match — ลองชุดด้วย AI ก่อนสั่ง

เว็บ e-commerce เสื้อผ้า **แสดงผลระดับมือถือเท่านั้น** ภาษาไทยเป็นหลัก (วิชา EN813306 Software Engineering)
เอกสารความต้องการและ persona อยู่ใน [`docs/`](docs/)

## ฟีเจอร์หลัก

| # | ฟีเจอร์ | หน้า |
|---|---|---|
| 1 | **E-commerce หลายร้าน** — หน้าแรก ค้นหา/กรอง หน้าสินค้า หน้าร้าน ตะกร้า ชำระเงิน (จำลอง PromptPay) | `/` `/explore` `/products/[id]` `/shops/[id]` `/cart` |
| 2 | **ลองชุดด้วย AI + เช็คไซส์** — อัปรูปตัวเอง (ยืนยันอายุ 20+ และยินยอมแยกข้อ) หรือใช้หุ่นตัวอย่าง จับคู่เสื้อ+กางเกง/เดรส สร้างภาพพร้อมป้าย AI จำกัด 3 ภาพ/วัน AI ประเมินสัดส่วนแล้วบอกไซส์ที่พอดีรายจุด (กฎ BR-10) ถ้าไซส์ที่พอดีหมด → **ปักหมุดรอไซส์** ร้านเห็นยอดคนรอ และลูกค้าได้รับแจ้งเตือนเมื่อมีของ | `/try-on` `/wishlist` `/notifications` |
| 3 | **ออกแบบชุดเองด้วย AI** — บรรยายแบบ เลือกประเภท/สไตล์/สี ให้ AI วาด แล้วโพสต์เป็นกระทู้ (สอบถาม / เปิดประมูล) หรือส่งตรงถึงร้าน ร้านที่ทำได้เสนอราคาและระยะเวลา ลูกค้าเลือกร้านแล้วไปคุยต่อในแชต | `/custom` `/board` `/board/post?id=` |

| 4 | **หลังร้าน (ฝั่งร้านค้า)** — responsive ใช้ได้ทั้งคอมและมือถือ: ภาพรวม insight (ผู้เข้าชม ลองชุด กดสั่ง ยอดขาย เทียบช่วงก่อน, กราฟรายวัน, เส้นทางลูกค้า, ความคุ้มค่าค่าบริการ, โควตาภาพ AI, สินค้าที่ถูกลองมากสุด, คู่ที่ลูกค้าจับบ่อย, ลูกค้ารอไซส์, ดาวน์โหลด CSV) · เติมสต็อกแล้วแจ้งเตือนลูกค้าที่ปักหมุด · เสนอราคากระทู้ออกแบบ · บันทึกยอดขาย | `/admin` `/admin/products` `/admin/requests` `/admin/sales` |

> **ต้นแบบ:** ส่วน AI ใน `src/lib/ai.ts` เป็นผลจำลอง (ซ้อนภาพในเบราว์เซอร์ / เลือกภาพใกล้เคียงจากคลัง) ยังไม่เรียกบริการภายนอก
> ข้อมูลผู้ใช้เก็บใน `localStorage` ส่วนรูปตัวเองและสัดส่วนร่างกายอยู่ในหน่วยความจำของแท็บเท่านั้น (BR-19)
> ตัวเลข insight หลังร้านเป็นข้อมูลจำลองแบบคงที่ (seeded) รวมกับข้อมูลจริงในเครื่อง เช่น ปักหมุดไซส์และยอดขายที่บันทึก · สลับร้านได้จากเมนูมุมบนเพื่อสาธิต
> ในหน้า "รายการที่รอ" มีปุ่ม **จำลองร้านเติมของ** ไว้สาธิตการแจ้งเตือน และหลังโพสต์กระทู้ ร้านจำลองจะทยอยเสนอราคาภายในไม่กี่วินาที

## เริ่มต้นใช้งาน

```bash
npm install
npm run dev              # เปิด http://localhost:4040 (แนะนำ DevTools โหมดมือถือ)
npm run build
npm run icons            # คัดลอกไอคอน Phosphor ใหม่จาก node_modules
```

## Deploy (GitHub Pages)

push/merge เข้า `main` แล้ว `.github/workflows/deploy-pages.yml` จะ build แบบ static และ deploy ให้อัตโนมัติ
→ https://toomtoomluvcat.github.io/-en813306-software-engineering/

- ไฟล์ใน `public/` ที่ใช้นอก `next/image` ต้องครอบด้วย `asset()` จาก `src/lib/asset.ts` (เติม sub-path ให้)
- route แบบ `[id]` ต้องมี `generateStaticParams` ถ้า id เกิดในเบราว์เซอร์ให้ใช้ query แทน

## โครงสร้าง

```
docs/                     เอกสารความต้องการ + persona
public/icons/<weight>/    ไอคอน Phosphor แยกตาม weight: thin light regular bold fill duotone
public/images/            รูปสินค้า แบนเนอร์ หุ่นตัวอย่าง (Unsplash, ดู CREDITS.md)
scripts/sync-icons.mjs    สคริปต์คัดลอกไอคอน
src/styles/_tokens.scss   สี ขนาด mixin (ขาว 60 · ดำ 30 · ชมพู 10)
src/lib/                  data.ts (ข้อมูลจำลอง) fit.ts (เทียบไซส์) store.tsx (state) ai.ts board.ts
src/components/           Icon AppShell TopBar ProductCard FitPanel BodyForm ConsentSheet
src/components/admin/     AdminShell StatTile DailyChart Funnel useInsights
src/lib/insights.ts       คำนวณ insight หลังร้าน
src/app/(store)/          ฝั่งลูกค้า (กรอบมือถือ 480px)
src/app/admin/            ฝั่งร้านค้า (responsive)
```

## ดีไซน์

- ฟอนต์ **Kanit** (Google Fonts ผ่าน `next/font`)
- สี: ขาว `#FFFFFF` 60% (พื้นหลัง) · ดำ `#141414` 30% (ตัวอักษร ปุ่มหลัก แถบ) · ชมพู `#FF3D81` 10% (AI, แจ้งเตือน, CTA เด่น)
- ฝั่งลูกค้า: ความกว้างสูงสุด 480px บนจอใหญ่แสดงเป็นกรอบมือถือกลางจอ พื้นหลังเทาเข้ม grey-900
- ฝั่งร้านค้า `/admin`: responsive — มือถือใช้แถบเมนูล่าง จอ ≥ 900px ใช้ sidebar
- ไอคอน: `<Icon name="heart" weight="fill" />` ใช้ CSS mask จึงเปลี่ยนสีตาม `color` ได้

## ใช้งานด้วย

Next.js 16 (App Router, Cache Components) · React 19 · TypeScript · Sass (CSS Modules)
