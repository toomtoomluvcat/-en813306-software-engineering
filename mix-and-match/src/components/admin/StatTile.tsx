import { Icon } from "../Icon";
import styles from "./admin-ui.module.scss";

interface Props {
  label: string;
  value: string;
  icon: string;
  /** ค่าช่วงก่อนหน้า (ตัวเลขดิบ) เพื่อคำนวณ % เปลี่ยนแปลง */
  current?: number;
  previous?: number;
  hint?: string;
}

export function StatTile({ label, value, icon, current, previous, hint }: Props) {
  const delta = current !== undefined && previous ? ((current - previous) / previous) * 100 : null;
  const up = delta !== null && delta >= 0;
  return (
    <div className={styles.tile}>
      <div className={styles.tileHead}>
        <span className={styles.tileIcon}>
          <Icon name={icon} weight="duotone" size={20} />
        </span>
        <span>{label}</span>
      </div>
      <strong className={styles.tileValue}>{value}</strong>
      {delta !== null && (
        <span className={`${styles.delta} ${up ? styles.up : styles.down}`}>
          <Icon name={up ? "trend-up" : "trend-down"} weight="bold" size={14} />
          {up ? "เพิ่มขึ้น" : "ลดลง"} {Math.abs(delta).toFixed(0)}%
          <small> จากช่วงก่อน</small>
        </span>
      )}
      {hint && <small className={styles.tileHint}>{hint}</small>}
    </div>
  );
}
