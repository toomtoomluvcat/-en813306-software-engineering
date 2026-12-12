"use client";

import { useState } from "react";
import ui from "@/components/admin/admin-ui.module.scss";
import { StatTile } from "@/components/admin/StatTile";
import { useInsights } from "@/components/admin/useInsights";
import { Icon } from "@/components/Icon";
import { baht } from "@/lib/format";
import { SERVICE_FEE } from "@/lib/insights";
import { useApp } from "@/lib/store";
import styles from "./sales.module.scss";

export default function AdminSales() {
  const { adminShopId, recordSale, removeSale, showToast } = useApp();
  const ins = useInsights(30);
  const [code, setCode] = useState("");
  const [amount, setAmount] = useState("");
  const [extra, setExtra] = useState<boolean | null>(null);
  const valid = Number(amount) > 0 && extra !== null;

  const submit = () => {
    if (!valid) return;
    recordSale({ shopId: adminShopId, lookCode: code.trim() || undefined, amount: Number(amount), extra: !!extra });
    showToast(code.trim() ? `บันทึกยอดขายชุด ${code.trim()} แล้ว` : "บันทึกยอดขายแล้ว (ไม่ผูกรหัสชุด)");
    setCode("");
    setAmount("");
    setExtra(null);
  };

  return (
    <>
      <div className={ui.pageHead}>
        <div>
          <p>ลูกค้าส่งรหัสชุดมาในแชต → กดบันทึกเมื่อขายได้ เพื่อดูว่าคุ้มค่าบริการไหม</p>
          <h1>บันทึกยอดขาย</h1>
        </div>
      </div>

      <div className={ui.grid}>
        <div className={ui.kpis}>
          <StatTile label="ยอดขาย 30 วัน" icon="coins" value={ins ? baht(ins.totals.revenue) : "–"} current={ins?.totals.revenue} previous={ins?.previous.revenue} />
          <StatTile label="ได้เพิ่มจากระบบ" icon="sparkle" value={ins ? baht(ins.totals.extraRevenue) : "–"} />
          <StatTile label="จำนวนออเดอร์" icon="receipt" value={ins ? String(ins.totals.sales) : "–"} />
          <StatTile
            label="คุ้มค่าบริการ"
            icon="scales"
            value={ins ? `${(ins.totals.extraRevenue / SERVICE_FEE).toFixed(1)} เท่า` : "–"}
            hint={`ค่าบริการ ${baht(SERVICE_FEE)} / 30 วัน`}
          />
        </div>

        <div className={ui.cols2}>
          <section className={ui.card}>
            <div className={ui.cardHead}>
              <h2>รายการล่าสุด</h2>
            </div>
            {!ins ? (
              <div className={ui.skeleton} />
            ) : (
              <div className={ui.tableWrap} style={{ maxHeight: 520 }}>
                <table className={ui.table}>
                  <thead>
                    <tr>
                      <th>วันที่</th>
                      <th>รหัสชุด</th>
                      <th>ได้เพิ่ม?</th>
                      <th className={ui.num}>ยอด</th>
                      <th />
                    </tr>
                  </thead>
                  <tbody>
                    {ins.sales.slice(0, 60).map((s) => (
                      <tr key={s.id}>
                        <td>{new Date(s.createdAt).toLocaleDateString("th-TH", { day: "numeric", month: "short" })}</td>
                        <td>{s.lookCode ?? <span className="muted">ไม่ผูกชุด</span>}</td>
                        <td>{s.extra ? <span className={styles.yes}>ใช่</span> : <span className="muted">ไม่</span>}</td>
                        <td className={ui.num}>{baht(s.amount)}</td>
                        <td className={ui.num}>
                          {!s.seeded && (
                            <button
                              className={styles.undo}
                              onClick={() => {
                                removeSale(s.id);
                                showToast("ยกเลิกรายการแล้ว");
                              }}
                            >
                              ยกเลิก
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section className={`${ui.card} ${styles.form}`}>
            <div className={ui.cardHead}>
              <h2>บันทึกการขาย</h2>
            </div>
            <label className="field">
              <span>รหัสชุดจากแชต (ถ้ามี)</span>
              <input className="input" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="เช่น MM-4821" />
            </label>
            <label className="field">
              <span>ยอดขาย (บาท)</span>
              <input className="input" inputMode="numeric" value={amount} onChange={(e) => setAmount(e.target.value.replace(/\D/g, ""))} placeholder="เช่น 980" />
            </label>
            <div className="field">
              <span>เป็นออเดอร์ที่ได้เพิ่มเพราะลูกค้าได้ลองชุดไหม?</span>
              <div className={styles.choice}>
                <button className={extra === true ? styles.on : undefined} onClick={() => setExtra(true)} aria-pressed={extra === true}>
                  ใช่ ได้เพิ่ม
                </button>
                <button className={extra === false ? styles.on : undefined} onClick={() => setExtra(false)} aria-pressed={extra === false}>
                  ไม่ใช่ / ไม่แน่ใจ
                </button>
              </div>
            </div>
            <button className="btn btn-primary btn-block" disabled={!valid} onClick={submit}>
              <Icon name="check" weight="bold" size={16} /> บันทึกว่าขายได้
            </button>
          </section>
        </div>
      </div>
    </>
  );
}
