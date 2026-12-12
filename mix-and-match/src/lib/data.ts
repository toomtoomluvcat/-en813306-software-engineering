// ข้อมูลจำลองสำหรับต้นแบบ — รูปจาก Unsplash (ดู public/images/CREDITS.md)

export type Category = "top" | "bottom" | "dress" | "outer";
export type Stretch = "none" | "low" | "high";

export interface SizeSpec {
  label: string;
  /** รอบอก/เอว/สะโพก (ซม.) วัดรอบตัว — ไม่ระบุได้ */
  bust?: number;
  waist?: number;
  hip?: number;
  length?: number;
  stock: number;
  /** จำนวนคนที่ปักหมุดรอไซส์นี้ (ร้านเห็นเป็นยอดรวม) */
  waiting: number;
}

export interface Product {
  id: string;
  shopId: string;
  name: string;
  category: Category;
  color: string;
  price: number;
  fullPrice?: number;
  image: string;
  description: string;
  material: string;
  stretch: Stretch;
  sizes: SizeSpec[];
  rating: number;
  sold: number;
  tags: string[];
}

export interface Shop {
  id: string;
  name: string;
  tagline: string;
  cover: string;
  location: string;
  rating: number;
  followers: number;
  responseTime: string;
  chatUrl: string;
  /** รับตัดชุดตามแบบที่ลูกค้าออกแบบเอง */
  acceptsCustom: boolean;
  /** ตัวอย่างผลงานที่ร้านเคยทำ (แสดงตอนเสนอรับทำชุด custom) */
  portfolio: PortfolioItem[];
}

export interface PortfolioItem {
  image: string;
  title: string;
  detail: string;
  material: string;
  price: number;
  days: number;
}

export const CATEGORY_LABEL: Record<Category, string> = {
  top: "เสื้อ",
  bottom: "กางเกง/กระโปรง",
  dress: "เดรส",
  outer: "แจ็กเก็ต",
};

export const CATEGORY_ICON: Record<Category, string> = {
  top: "t-shirt",
  bottom: "pants",
  dress: "dress",
  outer: "coat-hanger",
};

export const STRETCH_LABEL: Record<Stretch, string> = {
  none: "ผ้าไม่ยืด",
  low: "ยืดเล็กน้อย",
  high: "ผ้ายืดมาก",
};

export const shops: Shop[] = [
  {
    id: "mint-closet",
    name: "Mint Closet",
    tagline: "เสื้อผ้ามินิมอล ถ่ายรูปเองทุกชิ้น",
    cover: "/images/banners/store-1.jpg",
    location: "ขอนแก่น",
    rating: 4.9,
    followers: 12800,
    responseTime: "ตอบภายใน 10 นาที",
    chatUrl: "https://line.me/",
    acceptsCustom: true,
    portfolio: [
      { image: "/images/products/knit-poncho.jpg", title: "ปอนโชถักมือตามสั่ง", detail: "ลูกค้าส่งรูปแบบจาก IG มา ร้านเลือกไหมพรมโทนครีมและถักชายพู่ให้ยาวขึ้นตามที่ขอ", material: "Acrylic Knit", price: 690, days: 7 },
      { image: "/images/products/sage-shirt.jpg", title: "เชิ้ตลินินสีเสจ ทรงโอเวอร์ไซส์", detail: "ตัดตามสัดส่วนลูกค้า เพิ่มความยาวแขน 3 ซม. และเปลี่ยนกระดุมเป็นกะลา", material: "Linen 55% Cotton 45%", price: 650, days: 10 },
      { image: "/images/products/pleated-skirt.jpg", title: "กระโปรงพลีทเอวสูง", detail: "พลีทอัดถาวร ซักแล้วไม่หาย ขอบเอวยางยืดด้านหลังเพื่อให้ใส่สบาย", material: "Polyester", price: 520, days: 8 },
      { image: "/images/banners/rack.jpg", title: "ชุดยูนิฟอร์มร้านคาเฟ่ 12 ตัว", detail: "งานสั่งตัดจำนวนมาก โทนเอิร์ธโทน ปักโลโก้ร้านที่อก", material: "Cotton Twill", price: 4800, days: 21 },
    ],
  },
  {
    id: "denim-day",
    name: "Denim Day",
    tagline: "ยีนส์ทุกทรง วัดจริงทุกไซส์",
    cover: "/images/banners/denim.jpg",
    location: "กรุงเทพฯ",
    rating: 4.7,
    followers: 8400,
    responseTime: "ตอบภายใน 30 นาที",
    chatUrl: "https://line.me/",
    acceptsCustom: false,
    portfolio: [
      { image: "/images/products/dark-jeans.jpg", title: "ยีนส์ทรงกระบอกตามสัดส่วน", detail: "แก้เอวและความยาวขาให้พอดีตัว เย็บด้ายส้มแบบวินเทจ", material: "Denim 13oz", price: 990, days: 10 },
      { image: "/images/banners/denim.jpg", title: "รีเมคยีนส์เก่าเป็นกระเป๋า", detail: "นำยีนส์ 3 ตัวของลูกค้ามาต่อเป็นกระเป๋าโท้ท", material: "Denim", price: 450, days: 5 },
    ],
  },
  {
    id: "rosy-dress",
    name: "Rosy Dress",
    tagline: "เดรสออกงาน รับตัดตามแบบ",
    cover: "/images/banners/store-2.jpg",
    location: "เชียงใหม่",
    rating: 4.8,
    followers: 15200,
    responseTime: "ตอบภายใน 1 ชม.",
    chatUrl: "https://line.me/",
    acceptsCustom: true,
    portfolio: [
      { image: "/images/products/purple-dress.jpg", title: "เดรสเปิดไหล่ไปงานแต่ง", detail: "ลูกค้าออกแบบด้วย AI ในแอป ร้านปรับช่วงอกให้กระชับและเพิ่มซับใน", material: "Stretch Satin", price: 1590, days: 12 },
      { image: "/images/products/red-maxi.jpg", title: "แม็กซี่เดรสชีฟองถ่ายพรีเวดดิ้ง", detail: "กระโปรงบาน 4 ชั้น พลิ้วเวลาเดิน ส่งตัวอย่างผ้าให้ลูกค้าเลือกก่อนตัด", material: "Chiffon", price: 2190, days: 14 },
      { image: "/images/products/blue-wrap-dress.jpg", title: "เดรสป้ายทริปทะเล", detail: "ผ้าเรยอนแห้งเร็ว ผูกเอวปรับได้ ใส่ได้หลายไซส์", material: "Rayon", price: 990, days: 7 },
      { image: "/images/products/floral-dress.jpg", title: "เดรสลายดอกตามผ้าลูกค้า", detail: "ลูกค้าส่งผ้าลายดอกมาเอง ร้านตัดเป็นเดรสคอวีตามแบบที่ AI วาด", material: "ผ้าของลูกค้า", price: 750, days: 9 },
    ],
  },
  {
    id: "black-label",
    name: "Black Label",
    tagline: "สตรีทแวร์ขาว-ดำ",
    cover: "/images/banners/leather.jpg",
    location: "ขอนแก่น",
    rating: 4.6,
    followers: 5600,
    responseTime: "ตอบภายใน 15 นาที",
    chatUrl: "https://line.me/",
    acceptsCustom: true,
    portfolio: [
      { image: "/images/products/print-tee.jpg", title: "สกรีนเสื้อลายออกแบบเอง", detail: "พิมพ์ DTG ภาพสีเต็ม ขั้นต่ำ 1 ตัว ส่งไฟล์ภาพจาก AI มาได้เลย", material: "Cotton 100%", price: 390, days: 4 },
      { image: "/images/products/leather-jacket.jpg", title: "แจ็กเก็ตหนังปักชื่อ", detail: "ปักชื่อและโลโก้ด้านหลัง เปลี่ยนซิปเป็นสีเงินตามที่ลูกค้าขอ", material: "PU Leather", price: 2290, days: 14 },
      { image: "/images/banners/tees.jpg", title: "เสื้อทีมงานอีเวนต์ 30 ตัว", detail: "สกรีนหน้า-หลัง 6 สี คละไซส์ S–XL", material: "Cotton 100%", price: 7500, days: 10 },
    ],
  },
];

const S = (
  label: string,
  bust: number | undefined,
  waist: number | undefined,
  hip: number | undefined,
  stock: number,
  waiting = 0,
  length?: number,
): SizeSpec => ({ label, bust, waist, hip, stock, waiting, length });

export const products: Product[] = [
  {
    id: "p01",
    shopId: "mint-closet",
    name: "เสื้อยืดคอกลม Cotton 100% สีขาว",
    category: "top",
    color: "ขาว",
    price: 290,
    fullPrice: 390,
    image: "/images/products/white-tee.jpg",
    description: "เสื้อยืดเนื้อผ้าคอตตอนหนานุ่ม ใส่สบาย ไม่ย้วยง่าย เข้ากับทุกลุค",
    material: "Cotton 100%",
    stretch: "low",
    sizes: [S("S", 92, undefined, undefined, 4), S("M", 98, undefined, undefined, 0, 18), S("L", 104, undefined, undefined, 6), S("XL", 110, undefined, undefined, 2)],
    rating: 4.9,
    sold: 1240,
    tags: ["ขายดี", "เบสิก"],
  },
  {
    id: "p02",
    shopId: "mint-closet",
    name: "เสื้อไหมพรมถักทรงปอนโช สีครีม",
    category: "top",
    color: "ครีม",
    price: 590,
    image: "/images/products/knit-poncho.jpg",
    description: "ไหมพรมถักมือ ชายพู่ ใส่ทับเสื้อสายเดี่ยวหรือเสื้อยืดได้",
    material: "Acrylic Knit",
    stretch: "high",
    sizes: [S("Free size", 110, undefined, undefined, 3)],
    rating: 4.7,
    sold: 210,
    tags: ["ใหม่"],
  },
  {
    id: "p03",
    shopId: "mint-closet",
    name: "เสื้อเชิ้ตลินินสีเขียวเสจ",
    category: "top",
    color: "เขียว",
    price: 450,
    image: "/images/products/sage-shirt.jpg",
    description: "เชิ้ตลินินผสมคอตตอน ระบายอากาศดี ทรงโอเวอร์ไซส์เล็กน้อย",
    material: "Linen 55% Cotton 45%",
    stretch: "none",
    sizes: [S("S", 96, undefined, undefined, 0, 7), S("M", 102, undefined, undefined, 0, 22), S("L", 108, undefined, undefined, 3)],
    rating: 4.8,
    sold: 532,
    tags: ["ลินิน"],
  },
  {
    id: "p04",
    shopId: "mint-closet",
    name: "เสื้อเชิ้ตลายทาง ขาว-ดำ",
    category: "top",
    color: "ขาวดำ",
    price: 420,
    image: "/images/products/striped-shirt.jpg",
    description: "เชิ้ตลายทางทรงสลิม ใส่ทำงานหรือไปเที่ยวก็ได้",
    material: "Cotton Blend",
    stretch: "none",
    sizes: [S("S", 88, 74, undefined, 5), S("M", 94, 80, undefined, 2), S("L", 100, 86, undefined, 0, 9)],
    rating: 4.6,
    sold: 318,
    tags: ["ทำงาน"],
  },
  {
    id: "p05",
    shopId: "mint-closet",
    name: "กระโปรงพลีทสั้น สีขาว",
    category: "bottom",
    color: "ขาว",
    price: 390,
    image: "/images/products/pleated-skirt.jpg",
    description: "กระโปรงพลีททรงเอ ขอบเอวยางยืดด้านหลัง",
    material: "Polyester",
    stretch: "low",
    sizes: [S("S", undefined, 64, 90, 3), S("M", undefined, 70, 96, 1), S("L", undefined, 76, 102, 0, 11)],
    rating: 4.7,
    sold: 640,
    tags: ["ขายดี"],
  },
  {
    id: "p06",
    shopId: "denim-day",
    name: "ยีนส์ทรงกระบอกตรง สีเข้ม",
    category: "bottom",
    color: "น้ำเงินเข้ม",
    price: 690,
    fullPrice: 890,
    image: "/images/products/dark-jeans.jpg",
    description: "ยีนส์ผ้าหนา 13 oz ทรงกระบอกตรง วัดจริงทุกไซส์",
    material: "Denim 13oz",
    stretch: "none",
    sizes: [S("26", undefined, 66, 90, 2), S("28", undefined, 71, 95, 0, 26), S("30", undefined, 76, 100, 4), S("32", undefined, 81, 105, 3)],
    rating: 4.8,
    sold: 980,
    tags: ["ขายดี", "วัดจริง"],
  },
  {
    id: "p07",
    shopId: "denim-day",
    name: "ยีนส์ฟอกซีด สีฟ้าอ่อน",
    category: "bottom",
    color: "ฟ้า",
    price: 650,
    image: "/images/products/blue-jeans.jpg",
    description: "ยีนส์ฟอกสีอ่อน ทรงเดฟเล็กน้อย ผ้ายืดใส่สบาย",
    material: "Denim Stretch",
    stretch: "low",
    sizes: [S("26", undefined, 64, 88, 6), S("28", undefined, 69, 93, 5), S("30", undefined, 74, 98, 0, 8), S("32", undefined, 79, 103, 1)],
    rating: 4.6,
    sold: 420,
    tags: [],
  },
  {
    id: "p08",
    shopId: "denim-day",
    name: "ยีนส์ขาดทรงบอยเฟรนด์",
    category: "bottom",
    color: "ฟ้า",
    price: 720,
    image: "/images/products/ripped-jeans.jpg",
    description: "บอยเฟรนด์ยีนส์ ดีเทลขาดหน้าขา แต่งแพตช์",
    material: "Denim",
    stretch: "none",
    sizes: [S("S", undefined, 68, 96, 2), S("M", undefined, 74, 102, 2), S("L", undefined, 80, 108, 0, 4)],
    rating: 4.5,
    sold: 260,
    tags: ["สตรีท"],
  },
  {
    id: "p09",
    shopId: "denim-day",
    name: "เสื้อเชิ้ตเดนิมลายจุด",
    category: "top",
    color: "น้ำเงิน",
    price: 550,
    image: "/images/products/denim-shirt.jpg",
    description: "เชิ้ตเดนิมเนื้อบาง พิมพ์ลายจุดเล็ก ใส่เป็นเสื้อคลุมได้",
    material: "Chambray",
    stretch: "none",
    sizes: [S("M", 100, undefined, undefined, 3), S("L", 106, undefined, undefined, 2)],
    rating: 4.7,
    sold: 150,
    tags: [],
  },
  {
    id: "p10",
    shopId: "rosy-dress",
    name: "เดรสเปิดไหล่ สีม่วงพลัม",
    category: "dress",
    color: "ม่วง",
    price: 1290,
    image: "/images/products/purple-dress.jpg",
    description: "เดรสยาวเปิดไหล่ ผ้าซาตินยืด เข้ารูปช่วงเอว ใส่ออกงานได้",
    material: "Stretch Satin",
    stretch: "low",
    sizes: [S("S", 82, 66, 90, 1), S("M", 88, 72, 96, 0, 15), S("L", 94, 78, 102, 2)],
    rating: 4.9,
    sold: 188,
    tags: ["ออกงาน"],
  },
  {
    id: "p11",
    shopId: "rosy-dress",
    name: "เดรสแดงคาดเข็มขัด ทรงบาน",
    category: "dress",
    color: "แดง",
    price: 990,
    fullPrice: 1290,
    image: "/images/products/red-dress.jpg",
    description: "เดรสสีแดงสด คอวี กระโปรงบาน มาพร้อมเข็มขัด",
    material: "Cotton Poplin",
    stretch: "none",
    sizes: [S("S", 84, 66, undefined, 2), S("M", 90, 72, undefined, 2), S("L", 96, 78, undefined, 0, 6)],
    rating: 4.8,
    sold: 302,
    tags: ["ลดราคา"],
  },
  {
    id: "p12",
    shopId: "rosy-dress",
    name: "เดรสยาวแม็กซี่ สีแดงไวน์",
    category: "dress",
    color: "แดง",
    price: 1490,
    image: "/images/products/red-maxi.jpg",
    description: "แม็กซี่เดรสผ้าชีฟองพลิ้ว ถ่ายรูปสวยทุกมุม",
    material: "Chiffon",
    stretch: "none",
    sizes: [S("S", 84, 68, 94, 0, 12), S("M", 90, 74, 100, 1), S("L", 96, 80, 106, 1)],
    rating: 4.9,
    sold: 95,
    tags: ["ออกงาน"],
  },
  {
    id: "p13",
    shopId: "rosy-dress",
    name: "เดรสป้ายผ่าหน้า สีฟ้าพาสเทล",
    category: "dress",
    color: "ฟ้า",
    price: 890,
    image: "/images/products/blue-wrap-dress.jpg",
    description: "เดรสป้ายผูกเอว ผ่าหน้า เหมาะกับทะเล",
    material: "Rayon",
    stretch: "low",
    sizes: [S("S", 84, 68, 92, 3), S("M", 90, 74, 98, 4), S("L", 96, 80, 104, 2)],
    rating: 4.7,
    sold: 211,
    tags: ["ทะเล"],
  },
  {
    id: "p14",
    shopId: "rosy-dress",
    name: "เดรสลายดอกไม้ คอวี",
    category: "dress",
    color: "ขาว",
    price: 790,
    image: "/images/products/floral-dress.jpg",
    description: "เดรสลายดอกไม้โทนขาว ผูกเอว สดใสรับซัมเมอร์",
    material: "Rayon",
    stretch: "none",
    sizes: [S("S", 86, 68, 94, 2), S("M", 92, 74, 100, 0, 10), S("L", 98, 80, 106, 2)],
    rating: 4.8,
    sold: 433,
    tags: ["ซัมเมอร์"],
  },
  {
    id: "p15",
    shopId: "rosy-dress",
    name: "เดรสคอปกแขนยาว สีเบอร์กันดี",
    category: "dress",
    color: "แดง",
    price: 850,
    image: "/images/products/burgundy-dress.jpg",
    description: "เดรสผ้าลูกฟูก คอปก กระดุมหน้า ใส่ได้ทั้งวัน",
    material: "Corduroy",
    stretch: "none",
    sizes: [S("M", 94, 80, 100, 3), S("L", 100, 86, 106, 1)],
    rating: 4.6,
    sold: 120,
    tags: [],
  },
  {
    id: "p16",
    shopId: "rosy-dress",
    name: "เดรสสั้นเปิดไหล่ สีขาว",
    category: "dress",
    color: "ขาว",
    price: 690,
    image: "/images/products/white-offshoulder.jpg",
    description: "เดรสสั้นเปิดไหล่ ระบายชั้น ผ้าเครปเบาสบาย",
    material: "Crepe",
    stretch: "low",
    sizes: [S("S", 80, 64, 88, 2), S("M", 86, 70, 94, 2)],
    rating: 4.7,
    sold: 166,
    tags: ["ใหม่"],
  },
  {
    id: "p17",
    shopId: "black-label",
    name: "เสื้อยืดสกรีน TINMEN สีดำ",
    category: "top",
    color: "ดำ",
    price: 350,
    image: "/images/products/black-tee.jpg",
    description: "เสื้อยืดสีดำสกรีนอกเรียบๆ ผ้าคอตตอนหนา",
    material: "Cotton 100%",
    stretch: "low",
    sizes: [S("M", 100, undefined, undefined, 5), S("L", 106, undefined, undefined, 0, 14), S("XL", 112, undefined, undefined, 3)],
    rating: 4.7,
    sold: 870,
    tags: ["ขายดี"],
  },
  {
    id: "p18",
    shopId: "black-label",
    name: "เสื้อยืดโลโก้กลม สีดำ",
    category: "top",
    color: "ดำ",
    price: 320,
    image: "/images/products/black-logo-tee.jpg",
    description: "เสื้อยืดโลโก้กลมหน้าอก ทรงตรง",
    material: "Cotton 100%",
    stretch: "low",
    sizes: [S("S", 94, undefined, undefined, 3), S("M", 100, undefined, undefined, 4), S("L", 106, undefined, undefined, 2)],
    rating: 4.6,
    sold: 512,
    tags: [],
  },
  {
    id: "p19",
    shopId: "black-label",
    name: "เสื้อยืดพิมพ์ลาย ORIGINAL",
    category: "top",
    color: "ครีม",
    price: 390,
    image: "/images/products/print-tee.jpg",
    description: "เสื้อยืดลายแมวกวัก งานพิมพ์ DTG สีไม่ซีด",
    material: "Cotton 100%",
    stretch: "low",
    sizes: [S("M", 102, undefined, undefined, 2), S("L", 108, undefined, undefined, 2), S("XL", 114, undefined, undefined, 0, 5)],
    rating: 4.8,
    sold: 344,
    tags: ["ลายพิมพ์"],
  },
  {
    id: "p20",
    shopId: "black-label",
    name: "แจ็กเก็ตหนัง ไบค์เกอร์",
    category: "outer",
    color: "ดำ",
    price: 1890,
    fullPrice: 2490,
    image: "/images/products/leather-jacket.jpg",
    description: "แจ็กเก็ตหนัง PU ทรงไบค์เกอร์ ซิปเฉียง",
    material: "PU Leather",
    stretch: "none",
    sizes: [S("M", 100, undefined, undefined, 1), S("L", 106, undefined, undefined, 0, 9)],
    rating: 4.8,
    sold: 76,
    tags: ["ลดราคา"],
  },
  {
    id: "p21",
    shopId: "black-label",
    name: "แจ็กเก็ตบอมเบอร์ สีส้มอิฐ",
    category: "outer",
    color: "ส้ม",
    price: 1190,
    image: "/images/products/bomber-jacket.jpg",
    description: "บอมเบอร์ผ้าร่ม กันลมเบาๆ ซับในตาข่าย",
    material: "Nylon",
    stretch: "none",
    sizes: [S("M", 108, undefined, undefined, 2), S("L", 114, undefined, undefined, 2)],
    rating: 4.5,
    sold: 98,
    tags: [],
  },
  {
    id: "p22",
    shopId: "mint-closet",
    name: "กางเกงจ็อกเกอร์ สีชมพูนู้ด",
    category: "bottom",
    color: "ชมพู",
    price: 490,
    image: "/images/products/pink-jogger.jpg",
    description: "จ็อกเกอร์ขอบยาง ปลายขาจั๊ม ผ้าทวิลนุ่ม",
    material: "Cotton Twill",
    stretch: "high",
    sizes: [S("S", undefined, 62, 92, 2), S("M", undefined, 68, 98, 3)],
    rating: 4.6,
    sold: 205,
    tags: [],
  },
  {
    id: "p23",
    shopId: "black-label",
    name: "กางเกงขากว้างลายทาง",
    category: "bottom",
    color: "ขาวดำ",
    price: 590,
    image: "/images/products/striped-pants.jpg",
    description: "กางเกงขากว้างเอวสูง ลายทางขาวดำ ใส่แล้วดูขายาว",
    material: "Polyester",
    stretch: "low",
    sizes: [S("S", undefined, 64, 92, 2), S("M", undefined, 70, 98, 0, 7), S("L", undefined, 76, 104, 1)],
    rating: 4.7,
    sold: 188,
    tags: ["สตรีท"],
  },
];

export const banners = [
  {
    id: "b1",
    title: "ลองชุดด้วย AI",
    subtitle: "เห็นชุดบนตัวคุณก่อนสั่ง พร้อมเช็คไซส์",
    image: "/images/banners/summer.jpg",
    href: "/try-on",
  },
  {
    id: "b2",
    title: "ออกแบบชุดในฝัน",
    subtitle: "ให้ AI วาด แล้วให้ร้านเสนอราคา",
    image: "/images/banners/street.jpg",
    href: "/custom",
  },
  {
    id: "b3",
    title: "ยีนส์ลด 20%",
    subtitle: "เฉพาะร้าน Denim Day สัปดาห์นี้",
    image: "/images/banners/denim.jpg",
    href: "/shops/denim-day",
  },
];

export const tryOnModels = [
  { id: "m1", name: "หุ่นผู้หญิง (163 ซม.)", image: "/images/models/model-female.jpg", bust: 84, waist: 66, hip: 92 },
  { id: "m2", name: "หุ่นผู้ชาย (178 ซม.)", image: "/images/models/model-male.jpg", bust: 98, waist: 82, hip: 98 },
  { id: "m3", name: "หุ่นลำลอง (170 ซม.)", image: "/images/models/model-casual.jpg", bust: 92, waist: 76, hip: 96 },
];

export function getProduct(id: string) {
  return products.find((p) => p.id === id);
}

export function getShop(id: string) {
  return shops.find((s) => s.id === id);
}

export function productsOfShop(shopId: string) {
  return products.filter((p) => p.shopId === shopId);
}
