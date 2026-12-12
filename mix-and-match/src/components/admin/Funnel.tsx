import styles from "./admin-ui.module.scss";

/** กรวยการใช้งาน: แท่งแนวนอนสีเดียว + อัตราเทียบขั้นก่อนหน้า */
export function Funnel({ steps }: { steps: { label: string; value: number }[] }) {
  const first = steps[0]?.value || 1;
  return (
    <ol className={styles.funnel}>
      {steps.map((s, i) => {
        const prev = i > 0 ? steps[i - 1].value : null;
        return (
          <li key={s.label}>
            <div className={styles.funnelLabel}>
              <span>{s.label}</span>
              <span>
                <strong>{s.value.toLocaleString()}</strong>
                {prev !== null && prev > 0 && <small> · {((s.value / prev) * 100).toFixed(1)}%</small>}
              </span>
            </div>
            <div className={styles.funnelTrack}>
              <span style={{ width: `${Math.max(1.5, (s.value / first) * 100)}%` }} />
            </div>
          </li>
        );
      })}
    </ol>
  );
}
