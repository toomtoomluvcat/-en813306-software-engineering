"use client";

import { useEffect, useMemo, useState } from "react";
import { buildInsights } from "@/lib/insights";
import { useApp } from "@/lib/store";

/** คำนวณ insight หลัง hydrate เท่านั้น (ใช้เวลาปัจจุบัน — ห้ามคำนวณตอน prerender) */
export function useInsights(days: number) {
  const { adminShopId, live, pins, sales, ready } = useApp();
  const [now, setNow] = useState<number | null>(null);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- อ่านเวลาหลัง hydrate
  useEffect(() => setNow(Date.now()), []);
  return useMemo(
    () => (ready && now ? buildInsights(adminShopId, days, now, live, pins, sales) : null),
    [ready, now, adminShopId, days, live, pins, sales],
  );
}
