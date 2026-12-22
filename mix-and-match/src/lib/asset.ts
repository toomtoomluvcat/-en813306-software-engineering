const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/** เติม basePath หน้าไฟล์ใน public/ (Next เติมให้เฉพาะ Link/router) — blob: และ data: คืนค่าเดิม */
export const asset = (src: string) => (src.startsWith("/") ? BASE_PATH + src : src);
