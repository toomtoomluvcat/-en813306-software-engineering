"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { DailyChart } from "@/components/admin/DailyChart";
import { Funnel } from "@/components/admin/Funnel";
import { StatTile } from "@/components/admin/StatTile";
import ui from "@/components/admin/admin-ui.module.scss";
import { useInsights } from "@/components/admin/useInsights";
import { Icon } from "@/components/Icon";
import { getShop } from "@/lib/data";
import { baht } from "@/lib/format";
import { AI_QUOTA, LOW_DATA, SERVICE_FEE, toCsv } from "@/lib/insights";
import { useApp } from "@/lib/store";
import styles from "./dashboard.module.scss";

const RANGES = [7, 30, 90];
const METRICS = [
  { id: "views", label: "เข้าชม", unit: "ครั้ง" },
  { id: "tryOns", label: "ลองชุด", unit: "ครั้ง" },
  { id: "orderClicks", label: "กดสั่ง", unit: "ครั้ง" },
] as const;

export default function AdminDashboard() {
  const { adminShopId, restockSize, showToast } = useApp();
  const [days, setDays] = useState(30);
  const [metric, setMetric] = useState<(typeof METRICS)[number]["id"]>("tryOns");
  const ins = useInsights(days);
  const shop = getShop(adminShopId);

  const download = () => {
    if (!ins) return;
    const url = URL.createObjectURL(new Blob([toCsv(ins)], { type: "text/csv;charset=utf-8" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: `${adminShopId}-insight-${days}d.csv` });
    a.click();
    URL.revokeObjectURL(url);
  };

  const m = METRICS.find((x) => x.id === metric)!;
  const roi = ins ? ins.totals.extraRevenue / ((SERVICE_FEE * days) / 30) : 0;

  return (
    <>
      <div className={ui.pageHead}>
        <div>
          <p>สวัสดี {shop?.name} 👋</p>
          <h1>ภาพรวมร้าน</h1>
        </div>
        <div className={ui.headTools}>
          <div className={ui.segment} role="group" aria-label="ช่วงเวลา">
            {RANGES.map((r) => (
              <button key={r} className={days === r ? ui.segOn : undefined} onClick={() => setDays(r)} aria-pressed={days === r}>
                {r} วัน
              </button>
            ))}
          </div>
          <button className="btn btn-outline btn-sm" onClick={download} disabled={!ins}>
            <Icon name="download-simple" size={16} /> CSV
          </button>
        </div>
      </div>

      {!ins ? (
        <div className={ui.grid}>
          <div className={ui.kpis}>
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className={ui.skeleton} />
            ))}
          </div>
          <div className={ui.skeleton} style={{ height: 300 }} />
        </div>
      ) : (
        <div className={ui.grid}>
          <div className={ui.kpis}>
            <StatTile label="ผู้เข้าชมหน้าร้าน" icon="eye" value={ins.totals.views.toLocaleString()} current={ins.totals.views} previous={ins.previous.views} />
            <StatTile label="ลองชุด (ปะติด + AI)" icon="sparkle" value={ins.totals.tryOns.toLocaleString()} current={ins.totals.tryOns} previous={ins.previous.tryOns} />
            <StatTile label="กดสั่งในแชต" icon="chat-circle-dots" value={ins.totals.orderClicks.toLocaleString()} current={ins.totals.orderClicks} previous={ins.previous.orderClicks} />
            <StatTile label="ยอดขายที่บันทึก" icon="coins" value={baht(ins.totals.revenue)} current={ins.totals.revenue} previous={ins.previous.revenue} hint={`${ins.totals.sales} ออเดอร์`} />
          </div>

          <div className={ui.cols2}>
            <section className={ui.card}>
              <div className={ui.cardHead}>
                <h2>{m.label}รายวัน</h2>
                <div className={ui.segment} role="group" aria-label="ตัวชี้วัด">
                  {METRICS.map((x) => (
                    <button key={x.id} className={metric === x.id ? ui.segOn : undefined} onClick={() => setMetric(x.id)} aria-pressed={metric === x.id}>
                      {x.label}
                    </button>
                  ))}
                </div>
              </div>
              <div style={{ paddingTop: 28 }}>
                <DailyChart data={ins.daily} metric={metric} unit={m.unit} />
              </div>
            </section>

            <div className={ui.grid}>
              <section className={`${ui.card} ${styles.roi}`}>
                <p className={styles.roiLabel}>ความคุ้มค่าค่าบริการ ({days} วัน)</p>
                <strong className={styles.roiValue}>{roi.toFixed(1)} เท่า</strong>
                <p className={styles.roiText}>
                  ยอดขายที่ได้เพิ่มจากระบบ {baht(ins.totals.extraRevenue)} เทียบค่าบริการ {baht(Math.round((SERVICE_FEE * days) / 30))}
                </p>
              </section>

              <section className={ui.card}>
                <div className={ui.cardHead}>
                  <h2>โควตาภาพ AI รอบนี้</h2>
                </div>
                <strong className={styles.quota}>
                  {ins.aiUsed} <small>/ {AI_QUOTA} ภาพ</small>
                </strong>
                <div className={ui.meter}>
                  <span style={{ width: `${(ins.aiUsed / AI_QUOTA) * 100}%` }} />
                </div>
                <p className={ui.privacy}>
                  <Icon name="calendar-blank" size={14} /> ต่ออายุใน {ins.serviceDaysLeft} วัน · หมดโควตาแล้วลูกค้ายังจับคู่ภาพปะติดได้
                </p>
              </section>
            </div>
          </div>

          <div className={ui.cols2even}>
            <section className={ui.card}>
              <div className={ui.cardHead}>
                <h2>เส้นทางลูกค้า</h2>
                <p>จากเปิดหน้าร้านจนถึงขายได้ · % เทียบขั้นก่อนหน้า</p>
              </div>
              <Funnel steps={ins.funnel} />
            </section>

            <section className={ui.card}>
              <div className={ui.cardHead}>
                <h2>ลูกค้ารอไซส์ (ปักหมุด)</h2>
                <p>ไซส์ที่หมดแต่มีคนรอ — เติมแล้วระบบแจ้งเตือนลูกค้าให้อัตโนมัติ</p>
              </div>
              {ins.sizeDemand.length === 0 ? (
                <p className={ui.empty}>ยังไม่มีลูกค้ารอไซส์</p>
              ) : (
                <ul className={styles.demand}>
                  {ins.sizeDemand.slice(0, 5).map((d) => (
                    <li key={d.product.id + d.size}>
                      <div className={ui.thumb}>
                        <Image src={d.product.image} alt="" fill sizes="40px" />
                      </div>
                      <div className={styles.demandBody}>
                        <span>{d.product.name}</span>
                        <small>
                          ไซส์ <b>{d.size}</b> · รอ <b className="accent">{d.waiting} คน</b>
                        </small>
                      </div>
                      <button
                        className="btn btn-primary btn-sm"
                        onClick={() => {
                          const n = restockSize(d.product.id, d.size, 5);
                          showToast(`เติมไซส์ ${d.size} +5 ชิ้น${n ? ` · แจ้งเตือนลูกค้า ${n} คนในเครื่องนี้` : ""}`);
                        }}
                      >
                        เติม +5
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              <Link href="/admin/products" className={ui.linkBtn}>
                จัดการสต็อกทั้งหมด →
              </Link>
            </section>
          </div>

          <div className={ui.cols2}>
            <section className={ui.card}>
              <div className={ui.cardHead}>
                <h2>สินค้าที่ถูกลองมากที่สุด</h2>
                <p>ป้าย &quot;ข้อมูลน้อย&quot; = เข้าชมต่ำกว่า {LOW_DATA} ครั้ง ตัวเลขอาจยังไม่นิ่ง</p>
              </div>
              <div className={ui.tableWrap} style={{ maxHeight: "none" }}>
                <table className={ui.table}>
                  <thead>
                    <tr>
                      <th>สินค้า</th>
                      <th className={ui.num}>เข้าชม</th>
                      <th className={ui.num}>ลอง</th>
                      <th className={ui.num}>กดสั่ง</th>
                      <th className={ui.num}>อัตราสั่ง</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ins.products.map((p) => (
                      <tr key={p.product.id}>
                        <td>
                          <div className={ui.prodCell}>
                            <div className={ui.thumb}>
                              <Image src={p.product.image} alt="" fill sizes="40px" />
                            </div>
                            <span>
                              {p.product.name}
                              {p.lowData && <em className={ui.badgeLow}>ข้อมูลน้อย</em>}
                            </span>
                          </div>
                        </td>
                        <td className={ui.num}>{p.views.toLocaleString()}</td>
                        <td className={ui.num}>{p.tryOns.toLocaleString()}</td>
                        <td className={ui.num}>{p.orderClicks.toLocaleString()}</td>
                        <td className={ui.num}>{p.tryOns ? ((p.orderClicks / p.tryOns) * 100).toFixed(0) : 0}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className={ui.card}>
              <div className={ui.cardHead}>
                <h2>คู่ที่ลูกค้าจับบ่อย</h2>
                <p>ใช้วางคู่ในโพสต์หรือจัดโปรเซ็ต</p>
              </div>
              {ins.pairs.length === 0 ? (
                <p className={ui.empty}>ร้านต้องมีทั้งเสื้อและกางเกงจึงจะเห็นคู่</p>
              ) : (
                <ol className={styles.pairs}>
                  {ins.pairs.map((p, i) => (
                    <li key={p.top.id + p.bottom.id}>
                      <span className={styles.rank}>{i + 1}</span>
                      <div className={styles.pairImgs}>
                        <div className={ui.thumb}>
                          <Image src={p.top.image} alt="" fill sizes="40px" />
                        </div>
                        <div className={ui.thumb}>
                          <Image src={p.bottom.image} alt="" fill sizes="40px" />
                        </div>
                      </div>
                      <div className={styles.pairText}>
                        <span>
                          {p.top.name} + {p.bottom.name}
                        </span>
                        <small>{p.count} ครั้ง</small>
                      </div>
                    </li>
                  ))}
                </ol>
              )}
            </section>
          </div>

          <p className={ui.privacy}>
            <Icon name="shield-check" size={14} /> ร้านเห็นเฉพาะยอดรวม ไม่เห็นรูปหรือข้อมูลรายคนของลูกค้า · ตัวเลขในต้นแบบเป็นข้อมูลจำลอง
          </p>
        </div>
      )}
    </>
  );
}
