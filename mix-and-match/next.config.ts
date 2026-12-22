import path from "node:path";
import type { NextConfig } from "next";

// STATIC_EXPORT=1 = build เป็นไฟล์ static ลง out/ สำหรับ GitHub Pages (ดู .github/workflows/deploy-pages.yml)
const staticExport = process.env.STATIC_EXPORT === "1";

const nextConfig: NextConfig = {
  // static export ยังไม่รองรับ Cache Components / Partial Prefetching
  cacheComponents: !staticExport,
  partialPrefetching: !staticExport,
  ...(staticExport && {
    output: "export",
    trailingSlash: true,
    basePath: process.env.NEXT_PUBLIC_BASE_PATH || undefined,
    images: { loader: "custom", loaderFile: "./src/lib/image-loader.ts" },
  }),
  devIndicators: false,
  sassOptions: {
    // ให้ไฟล์ .module.scss ทุกไฟล์ใช้ `@use "tokens" as *;` ได้โดยไม่ต้องเขียน path ยาว
    loadPaths: [path.join(process.cwd(), "src/styles")],
    includePaths: [path.join(process.cwd(), "src/styles")],
  },
};

export default nextConfig;
