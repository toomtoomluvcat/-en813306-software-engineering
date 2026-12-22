import type { CSSProperties } from "react";
import { asset } from "@/lib/asset";
import styles from "./Icon.module.scss";

export type IconWeight = "thin" | "light" | "regular" | "bold" | "fill" | "duotone";

interface Props {
  /** ชื่อไอคอนจาก phosphoricons.com เช่น "heart", "shopping-bag" */
  name: string;
  weight?: IconWeight;
  size?: number;
  className?: string;
  style?: CSSProperties;
  /** ใส่เมื่อไอคอนสื่อความหมายเอง (ไม่มีข้อความประกอบ) */
  label?: string;
}

/**
 * แสดงไอคอน Phosphor จาก public/icons/<weight>/<name>.svg
 * ใช้ CSS mask จึงเปลี่ยนสีตาม `color` ของ parent ได้ (currentColor)
 */
export function Icon({ name, weight = "regular", size = 24, className, style, label }: Props) {
  const url = `url(${asset(`/icons/${weight}/${name}.svg`)})`;
  return (
    <span
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={className ? `${styles.icon} ${className}` : styles.icon}
      style={{ width: size, height: size, WebkitMaskImage: url, maskImage: url, ...style }}
    />
  );
}
