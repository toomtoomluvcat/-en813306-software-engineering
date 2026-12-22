// กระทู้ออกแบบชุดเอง (Custom) — ลูกค้าโพสต์แบบจาก AI ให้ร้านเสนอรับทำ

export type PostMode = "ask" | "bid";

export interface Offer {
  id: string;
  shopId: string;
  price: number;
  days: number;
  message: string;
  createdAt: number;
  accepted?: boolean;
}

export interface CustomPost {
  id: string;
  author: string;
  mine: boolean;
  title: string;
  prompt: string;
  category: string;
  style: string;
  color: string;
  size: string;
  budgetMin: number;
  budgetMax: number;
  deadlineDays: number;
  mode: PostMode;
  image: string;
  /** ถ้าระบุ = ส่งตรงถึงร้านนี้ร้านเดียว */
  targetShopId?: string;
  offers: Offer[];
  status: "open" | "accepted";
  createdAt: number;
}

export const MODE_LABEL: Record<PostMode, string> = {
  ask: "สอบถามร้าน",
  bid: "เปิดประมูล",
};

/** ลิงก์หน้ากระทู้ — ใช้ query เพราะ id เกิดในเบราว์เซอร์ จึงสร้างหน้าแบบ static ล่วงหน้าไม่ได้ */
export const postHref = (id: string) => `/board/post?id=${encodeURIComponent(id)}`;

const H = 3600_000;
const now = () => Date.now();

export function seedPosts(): CustomPost[] {
  const t = now();
  return [
    {
      id: "c-seed-1",
      author: "ฝน",
      mine: false,
      title: "เดรสยาวสีม่วงลาเวนเดอร์ ไปงานแต่งเพื่อน",
      prompt: "เดรสยาวคลุมเข่า สีม่วงลาเวนเดอร์ แขนตุ๊กตา ผ้าชีฟองพลิ้ว ผูกโบว์ด้านหลัง",
      category: "เดรส",
      style: "หวาน",
      color: "ม่วง",
      size: "M (อก 88 เอว 70)",
      budgetMin: 900,
      budgetMax: 1500,
      deadlineDays: 14,
      mode: "bid",
      image: "/images/products/purple-dress.jpg",
      offers: [
        { id: "o1", shopId: "rosy-dress", price: 1290, days: 10, message: "ร้านมีผ้าชีฟองสีนี้พร้อม ตัดได้ภายใน 10 วันค่ะ", createdAt: t - 5 * H },
        { id: "o2", shopId: "mint-closet", price: 1450, days: 12, message: "รับทำค่ะ แถมซับในให้ไม่โป๊", createdAt: t - 3 * H },
      ],
      status: "open",
      createdAt: t - 8 * H,
    },
    {
      id: "c-seed-2",
      author: "เจ",
      mine: false,
      title: "เสื้อยืด oversize สกรีนลายแมว โทนขาวดำ",
      prompt: "เสื้อยืดโอเวอร์ไซส์สีขาว สกรีนลายแมวมินิมอลเส้นสีดำตรงอก",
      category: "เสื้อ",
      style: "สตรีท",
      color: "ขาว",
      size: "L",
      budgetMin: 250,
      budgetMax: 450,
      deadlineDays: 7,
      mode: "ask",
      image: "/images/products/white-tee.jpg",
      offers: [{ id: "o3", shopId: "black-label", price: 390, days: 5, message: "สกรีน DTG ได้ครับ ขั้นต่ำ 1 ตัว", createdAt: t - 20 * H }],
      status: "open",
      createdAt: t - 26 * H,
    },
    {
      id: "c-seed-3",
      author: "มายด์",
      mine: false,
      title: "กระโปรงพลีทยาวสีชมพูพาสเทล",
      prompt: "กระโปรงพลีทยาวกรอมเท้า สีชมพูพาสเทล เอวสูง ใส่ไปคาเฟ่",
      category: "กางเกง/กระโปรง",
      style: "มินิมอล",
      color: "ชมพู",
      size: "S (เอว 64)",
      budgetMin: 400,
      budgetMax: 700,
      deadlineDays: 10,
      mode: "bid",
      image: "/images/products/pleated-skirt.jpg",
      offers: [],
      status: "open",
      createdAt: t - 2 * H,
    },
  ];
}
