import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  devIndicators: false,
  sassOptions: {
    // ให้ไฟล์ .module.scss ทุกไฟล์ใช้ `@use "tokens" as *;` ได้โดยไม่ต้องเขียน path ยาว
    loadPaths: [path.join(process.cwd(), "src/styles")],
    includePaths: [path.join(process.cwd(), "src/styles")],
  },
};

export default nextConfig;
