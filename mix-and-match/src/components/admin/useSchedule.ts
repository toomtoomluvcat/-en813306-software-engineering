"use client";

import { DEFAULT_CAPACITY, jobsOfShop, today } from "@/lib/schedule";
import { useApp } from "@/lib/store";

/** ตารางงานและกำลังรับงานของร้านที่กำลังดู — null จนกว่าจะโหลดข้อมูลในเครื่องเสร็จ */
export function useSchedule() {
  const { adminShopId, jobs, posts, capacity, ready } = useApp();
  if (!ready) return null;
  const now = today();
  const cap = capacity[adminShopId] ?? DEFAULT_CAPACITY;
  return { now, cap, jobs: jobsOfShop(adminShopId, jobs, posts, cap, now) };
}
