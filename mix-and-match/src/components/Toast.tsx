"use client";

import { useApp } from "@/lib/store";
import { Icon } from "./Icon";
import styles from "./Toast.module.scss";

export function Toast() {
  const { toast } = useApp();
  if (!toast) return null;
  return (
    <div className={styles.toast} role="status">
      <Icon name="check-circle" weight="fill" size={20} />
      {toast}
    </div>
  );
}
