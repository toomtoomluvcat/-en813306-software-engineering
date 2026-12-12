# EN813306 Software Engineering

รวมงานและโค้ดของวิชา EN813306 — แต่ละงานแยกเป็นโฟลเดอร์ของตัวเอง

| โฟลเดอร์ | งาน |
|---|---|
| [`mix-and-match/`](mix-and-match/) | Mix & Match — เว็บ e-commerce เสื้อผ้าบนมือถือ ลองชุดด้วย AI เช็คไซส์ ปักหมุดรอไซส์ และออกแบบชุดให้ร้านรับทำ (Next.js + SCSS) |

## การทำงาน

- commit message: `KAN-{ลำดับ}: <สิ่งที่ทำ>`
- push ทุกครั้งที่ทำฟีเจอร์เสร็จ

## สำหรับ AI agent (อ่านก่อนแก้โค้ดทุกครั้ง)

> **ห้าม commit หรือ push ลง `main` โดยเด็ดขาด** ไม่ว่าการแก้จะเล็กแค่ไหน

ทุกครั้งที่จะแก้โค้ดหรือไฟล์ใดๆ ใน repo นี้:

1. หาเลข KAN ล่าสุดจาก commit ทั้งหมด (ทุก branch)
   ```bash
   git fetch origin
   git log --all --format=%s | grep -oE '^KAN-[0-9]+' | sort -t- -k2 -n | tail -1
   ```
2. แตก branch ใหม่จาก `main` ล่าสุด ชื่อ `KAN-{เลขล่าสุด + 1}` เช่น ล่าสุดคือ `KAN-8` ให้ใช้ `KAN-9`
   ```bash
   git checkout main && git pull
   git checkout -b KAN-9
   ```
3. commit บน branch นั้น โดยขึ้นต้นข้อความด้วยชื่อ branch: `KAN-9: <สิ่งที่ทำ>`
4. push branch (`git push -u origin KAN-9`) แล้วเปิด Pull Request เข้า `main`
5. ห้าม merge เอง ให้เจ้าของ repo เป็นคน review และ merge
