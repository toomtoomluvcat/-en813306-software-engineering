"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { type CustomPost, type Offer, seedPosts } from "./board";
import { getProduct, type Product, shops } from "./data";
import type { Body } from "./fit";
import { type Job, seedJobs } from "./schedule";

export interface CartItem {
  productId: string;
  size: string;
  qty: number;
}

export interface SizePin {
  id: string;
  productId: string;
  size: string;
  createdAt: number;
  restocked: boolean;
}

export interface AppNotification {
  id: string;
  kind: "restock" | "offer" | "order" | "system";
  title: string;
  body: string;
  href?: string;
  image?: string;
  createdAt: number;
  read: boolean;
}

export interface Order {
  id: string;
  items: (CartItem & { price: number })[];
  total: number;
  createdAt: number;
}

export interface Consent {
  birthDate: string;
  photo: boolean;
  overseas: boolean;
  grantedAt: number;
}

export interface SaleRecord {
  id: string;
  shopId: string;
  /** รหัสชุดที่ลูกค้าส่งมาในแชต (ไม่บังคับ) */
  lookCode?: string;
  amount: number;
  /** ร้านตอบว่าเป็นออเดอร์ที่ได้เพิ่มเพราะระบบลองชุด */
  extra: boolean;
  createdAt: number;
}

interface Persisted {
  /** ร้านที่กำลังดูในหลังร้าน (ต้นแบบ: สลับร้านได้เพื่อสาธิต) */
  adminShopId: string;
  /** สต็อกที่ร้านเติมเพิ่ม key = `${productId}|${size}` */
  restocks: Record<string, number>;
  sales: SaleRecord[];
  /** ตารางงานตัดเย็บของร้าน */
  jobs: Job[];
  /** จำนวนงานที่แต่ละร้านทำพร้อมกันได้ key = shopId */
  capacity: Record<string, number>;
  cart: CartItem[];
  favorites: string[];
  pins: SizePin[];
  notifications: AppNotification[];
  posts: CustomPost[];
  orders: Order[];
  consent: Consent | null;
}

const KEY = "mixmatch:v1";
const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);

// ค่าว่างสำหรับ render แรก (ทั้งฝั่งเซิร์ฟเวอร์) — ห้ามมีค่าที่เปลี่ยนตามเวลา
const empty = (): Persisted => ({
  adminShopId: "mint-closet",
  restocks: {},
  sales: [],
  jobs: [],
  capacity: {},
  cart: [],
  favorites: [],
  pins: [],
  notifications: [],
  posts: [],
  orders: [],
  consent: null,
});

// ข้อมูลตั้งต้นสำหรับผู้ใช้ใหม่ — สร้างในเบราว์เซอร์หลัง hydrate เท่านั้น
const seeded = (): Persisted => ({
  ...empty(),
  notifications: [
    {
      id: "welcome",
      kind: "system",
      title: "ยินดีต้อนรับสู่ Mix & Match",
      body: "ลองชุดด้วย AI ก่อนสั่ง และเช็คไซส์ได้ทันที — ไม่ต้องสมัครสมาชิก",
      href: "/try-on",
      createdAt: Date.now(),
      read: false,
    },
  ],
  posts: seedPosts(),
  jobs: seedJobs(),
});

interface Store extends Persisted {
  ready: boolean;
  /** สัดส่วนร่างกาย เก็บในหน่วยความจำเท่านั้น ไม่บันทึกลงเครื่อง/ส่งออก (BR-19) */
  body: Body | null;
  setBody: (b: Body | null) => void;
  /** รูปตัวเองสำหรับลองชุด (data URL อยู่ในเบราว์เซอร์เท่านั้น) */
  personPhoto: string | null;
  setPersonPhoto: (p: string | null) => void;

  addToCart: (productId: string, size: string, qty?: number) => void;
  updateQty: (productId: string, size: string, qty: number) => void;
  removeFromCart: (productId: string, size: string) => void;
  checkout: () => Order | null;

  toggleFavorite: (productId: string) => boolean;
  isPinned: (productId: string, size: string) => boolean;
  togglePin: (productId: string, size: string) => boolean;
  simulateRestock: (pinId: string) => void;

  markAllRead: () => void;
  markRead: (id: string) => void;

  createPost: (p: Omit<CustomPost, "id" | "offers" | "status" | "createdAt" | "mine" | "author">) => CustomPost;
  acceptOffer: (postId: string, offerId: string) => void;
  deletePost: (postId: string) => void;

  grantConsent: (c: Omit<Consent, "grantedAt">) => void;
  deleteMyData: () => void;

  toast: string | null;
  showToast: (msg: string) => void;

  // ---- หลังร้าน ----
  setAdminShop: (shopId: string) => void;
  /** สินค้าพร้อมสต็อกล่าสุด (รวมที่ร้านเติม) */
  live: (p: Product) => Product;
  /** ร้านเติมสต็อก → แจ้งเตือนลูกค้าที่ปักหมุดไซส์นี้ไว้ คืนจำนวนคนที่ได้รับแจ้ง */
  restockSize: (productId: string, size: string, qty: number) => number;
  addOffer: (postId: string, offer: Omit<Offer, "id" | "createdAt">) => void;
  recordSale: (s: Omit<SaleRecord, "id" | "createdAt">) => void;
  removeSale: (id: string) => void;
  /** เพิ่มงาน (ไม่มี id) หรือบันทึกทับงานเดิม */
  saveJob: (j: Omit<Job, "id"> & { id?: string }) => void;
  removeJob: (id: string) => void;
  setCapacity: (shopId: string, n: number) => void;
}

const Ctx = createContext<Store | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<Persisted>(empty);
  const [ready, setReady] = useState(false);
  const [body, setBody] = useState<Body | null>(null);
  const [personPhoto, setPersonPhoto] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- โหลดค่าจาก localStorage หลัง hydrate
      setState(raw ? { ...empty(), jobs: seedJobs(), ...JSON.parse(raw) } : seeded());
    } catch {
      /* ข้อมูลเสีย ใช้ค่าเริ่มต้น */
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem(KEY, JSON.stringify(state));
  }, [state, ready]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2400);
  }, []);

  const notify = useCallback((n: Omit<AppNotification, "id" | "createdAt" | "read">) => {
    setState((s) => ({
      ...s,
      notifications: [{ ...n, id: uid(), createdAt: Date.now(), read: false }, ...s.notifications],
    }));
  }, []);

  const addToCart = useCallback((productId: string, size: string, qty = 1) => {
    setState((s) => {
      const hit = s.cart.find((c) => c.productId === productId && c.size === size);
      const cart = hit
        ? s.cart.map((c) => (c === hit ? { ...c, qty: c.qty + qty } : c))
        : [...s.cart, { productId, size, qty }];
      return { ...s, cart };
    });
  }, []);

  const updateQty = useCallback((productId: string, size: string, qty: number) => {
    setState((s) => ({
      ...s,
      cart: s.cart
        .map((c) => (c.productId === productId && c.size === size ? { ...c, qty } : c))
        .filter((c) => c.qty > 0),
    }));
  }, []);

  const removeFromCart = useCallback((productId: string, size: string) => {
    setState((s) => ({ ...s, cart: s.cart.filter((c) => !(c.productId === productId && c.size === size)) }));
  }, []);

  const checkout = useCallback(() => {
    if (state.cart.length === 0) return null;
    const items = state.cart.map((c) => ({ ...c, price: getProduct(c.productId)?.price ?? 0 }));
    const order: Order = {
      id: "MM" + Date.now().toString().slice(-6),
      items,
      total: items.reduce((t, i) => t + i.price * i.qty, 0),
      createdAt: Date.now(),
    };
    const n: AppNotification = {
      id: uid(),
      kind: "order",
      title: `สั่งซื้อสำเร็จ #${order.id}`,
      body: "ร้านได้รับออเดอร์แล้ว จะแจ้งเลขพัสดุทางแชต",
      href: "/profile",
      createdAt: Date.now(),
      read: false,
    };
    setState((s) => ({ ...s, cart: [], orders: [order, ...s.orders], notifications: [n, ...s.notifications] }));
    return order;
  }, [state.cart]);

  const toggleFavorite = useCallback(
    (productId: string) => {
      const added = !state.favorites.includes(productId);
      setState((s) => ({
        ...s,
        favorites: added ? [productId, ...s.favorites.filter((f) => f !== productId)] : s.favorites.filter((f) => f !== productId),
      }));
      return added;
    },
    [state.favorites],
  );

  const isPinned = useCallback(
    (productId: string, size: string) =>
      state.pins.some((p) => p.productId === productId && p.size === size && !p.restocked),
    [state.pins],
  );

  const togglePin = useCallback(
    (productId: string, size: string) => {
      const added = !state.pins.some((p) => p.productId === productId && p.size === size && !p.restocked);
      setState((s) => {
        const rest = s.pins.filter((p) => !(p.productId === productId && p.size === size && !p.restocked));
        return {
          ...s,
          pins: added ? [{ id: uid(), productId, size, createdAt: Date.now(), restocked: false }, ...rest] : rest,
        };
      });
      return added;
    },
    [state.pins],
  );

  const restockSize = useCallback(
    (productId: string, size: string, qty: number) => {
      const product = getProduct(productId);
      const waiting = state.pins.filter((p) => p.productId === productId && p.size === size && !p.restocked);
      setState((s) => ({
        ...s,
        restocks: { ...s.restocks, [`${productId}|${size}`]: (s.restocks[`${productId}|${size}`] ?? 0) + qty },
        pins: s.pins.map((p) => (p.productId === productId && p.size === size && !p.restocked ? { ...p, restocked: true } : p)),
      }));
      if (waiting.length > 0) {
        notify({
          kind: "restock",
          title: `ไซส์ ${size} กลับมาแล้ว!`,
          body: `${product?.name ?? "สินค้า"} ที่คุณปักหมุดไว้ มีของแล้ว รีบสั่งก่อนหมด`,
          href: `/products/${productId}`,
          image: product?.image,
        });
      }
      return waiting.length;
    },
    [state.pins, notify],
  );

  const simulateRestock = useCallback(
    (pinId: string) => {
      const pin = state.pins.find((p) => p.id === pinId);
      if (pin) restockSize(pin.productId, pin.size, 3);
    },
    [state.pins, restockSize],
  );

  const live = useCallback(
    (p: Product): Product => {
      const r = state.restocks;
      if (!p.sizes.some((sz) => r[`${p.id}|${sz.label}`])) return p;
      return { ...p, sizes: p.sizes.map((sz) => ({ ...sz, stock: sz.stock + (r[`${p.id}|${sz.label}`] ?? 0) })) };
    },
    [state.restocks],
  );

  const setAdminShop = useCallback((shopId: string) => setState((s) => ({ ...s, adminShopId: shopId })), []);

  const addOffer = useCallback(
    (postId: string, o: Omit<Offer, "id" | "createdAt">) => {
      const post = state.posts.find((p) => p.id === postId);
      const offer: Offer = { ...o, id: uid(), createdAt: Date.now() };
      setState((s) => ({
        ...s,
        posts: s.posts.map((x) => (x.id === postId ? { ...x, offers: [...x.offers, offer] } : x)),
      }));
      const shop = shops.find((sh) => sh.id === o.shopId);
      if (post?.mine) {
        notify({
          kind: "offer",
          title: `${shop?.name ?? "ร้านค้า"} เสนอรับทำชุดของคุณ`,
          body: `฿${o.price.toLocaleString()} · เสร็จใน ${o.days} วัน — "${post.title}"`,
          href: `/board/${postId}`,
          image: post.image,
        });
      }
    },
    [state.posts, notify],
  );

  const recordSale = useCallback((r: Omit<SaleRecord, "id" | "createdAt">) => {
    setState((s) => ({ ...s, sales: [{ ...r, id: uid(), createdAt: Date.now() }, ...s.sales] }));
  }, []);

  const removeSale = useCallback((id: string) => {
    setState((s) => ({ ...s, sales: s.sales.filter((x) => x.id !== id) }));
  }, []);

  const saveJob = useCallback((j: Omit<Job, "id"> & { id?: string }) => {
    const job: Job = { ...j, id: j.id ?? "j-" + uid() };
    setState((s) => ({ ...s, jobs: [...s.jobs.filter((x) => x.id !== job.id), job] }));
  }, []);

  const removeJob = useCallback((id: string) => {
    setState((s) => ({ ...s, jobs: s.jobs.filter((x) => x.id !== id) }));
  }, []);

  const setCapacity = useCallback((shopId: string, n: number) => {
    setState((s) => ({ ...s, capacity: { ...s.capacity, [shopId]: n } }));
  }, []);

  const markAllRead = useCallback(() => {
    setState((s) => ({ ...s, notifications: s.notifications.map((n) => ({ ...n, read: true })) }));
  }, []);

  const markRead = useCallback((id: string) => {
    setState((s) => ({ ...s, notifications: s.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)) }));
  }, []);

  const createPost: Store["createPost"] = useCallback(
    (p) => {
      const post: CustomPost = {
        ...p,
        id: "c-" + uid(),
        author: "ฉัน",
        mine: true,
        offers: [],
        status: "open",
        createdAt: Date.now(),
      };
      setState((s) => ({ ...s, posts: [post, ...s.posts] }));

      // จำลอง: ร้านที่รับงาน custom ทยอยเข้ามาเสนอราคา
      const candidates = shops.filter((sh) => sh.acceptsCustom && (!p.targetShopId || sh.id === p.targetShopId));
      const messages = [
        "ร้านทำได้ค่ะ มีผ้าใกล้เคียงในรูปพร้อม ส่งตัวอย่างผ้าให้ดูก่อนได้",
        "รับทำครับ วัดตัวผ่านวิดีโอคอลได้ แก้ไขฟรี 1 ครั้ง",
        "สนใจรับงานนี้ค่ะ เคยทำทรงนี้แล้ว มีรูปผลงานให้ดูในแชต",
      ];
      candidates.slice(0, 3).forEach((shop, i) => {
        setTimeout(
          () => {
            const mid = (p.budgetMin + p.budgetMax) / 2;
            const offer: Offer = {
              id: uid(),
              shopId: shop.id,
              price: Math.round((mid * (0.85 + i * 0.12)) / 10) * 10,
              days: p.deadlineDays - 2 + i * 2,
              message: messages[i % messages.length],
              createdAt: Date.now(),
            };
            setState((s) => ({
              ...s,
              posts: s.posts.map((x) => (x.id === post.id ? { ...x, offers: [...x.offers, offer] } : x)),
            }));
            notify({
              kind: "offer",
              title: `${shop.name} เสนอรับทำชุดของคุณ`,
              body: `฿${offer.price.toLocaleString()} · เสร็จใน ${offer.days} วัน — "${post.title}"`,
              href: `/board/${post.id}`,
              image: post.image,
            });
          },
          4000 + i * 5000,
        );
      });
      return post;
    },
    [notify],
  );

  const acceptOffer = useCallback((postId: string, offerId: string) => {
    setState((s) => ({
      ...s,
      posts: s.posts.map((x) =>
        x.id === postId
          ? { ...x, status: "accepted", acceptedAt: Date.now(), offers: x.offers.map((o) => ({ ...o, accepted: o.id === offerId })) }
          : x,
      ),
    }));
  }, []);

  const deletePost = useCallback((postId: string) => {
    setState((s) => ({ ...s, posts: s.posts.filter((p) => p.id !== postId) }));
  }, []);

  const grantConsent = useCallback((c: Omit<Consent, "grantedAt">) => {
    setState((s) => ({ ...s, consent: { ...c, grantedAt: Date.now() } }));
  }, []);

  const deleteMyData = useCallback(() => {
    setBody(null);
    setPersonPhoto(null);
    setState((s) => ({ ...s, consent: null }));
  }, []);

  const value = useMemo<Store>(
    () => ({
      ...state,
      ready,
      body,
      setBody,
      personPhoto,
      setPersonPhoto,
      addToCart,
      updateQty,
      removeFromCart,
      checkout,
      toggleFavorite,
      isPinned,
      togglePin,
      simulateRestock,
      markAllRead,
      markRead,
      createPost,
      acceptOffer,
      deletePost,
      grantConsent,
      deleteMyData,
      toast,
      showToast,
      setAdminShop,
      live,
      restockSize,
      addOffer,
      recordSale,
      removeSale,
      saveJob,
      removeJob,
      setCapacity,
    }),
    [state, ready, body, personPhoto, addToCart, updateQty, removeFromCart, checkout, toggleFavorite, isPinned, togglePin, simulateRestock, markAllRead, markRead, createPost, acceptOffer, deletePost, grantConsent, deleteMyData, toast, showToast, setAdminShop, live, restockSize, addOffer, recordSale, removeSale, saveJob, removeJob, setCapacity],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useApp ต้องอยู่ใน <AppProvider>");
  return v;
}
