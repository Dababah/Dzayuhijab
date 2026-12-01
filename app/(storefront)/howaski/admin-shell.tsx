"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { Icon } from "@/components/Icon";
import { useLanguage } from "@/components/LanguageProvider";
import { copy } from "@/lib/data";
import { formatPrice } from "@/lib/currency";

export function AdminShell() {
  const { t, lang } = useLanguage();
  const [dark, setDark] = useState(false);
  const [active, setActive] = useState<string>(t.navDashboard);
  const nav = [t.navDashboard, t.navOrders, t.navVerify, t.navInventory, t.navFinance];
  return (
    <div className={dark ? "admin dark" : "admin"}>
      <aside className="admin-side">
        <div className="howaski">
          <b>H</b>
          <span>
            <strong>{t.adminTitle}</strong>
            <small>{t.adminSub}</small>
          </span>
        </div>
        <nav>
          {nav.map((n, i) => (
            <button
              onClick={() => setActive(n)}
              className={active === n ? "active" : ""}
              key={n}
            >
              <Icon name={["grid", "orders", "check", "box", "wallet"][i]} />
              {n}
              {n === t.navVerify && <em>6</em>}
            </button>
          ))}
        </nav>
        <div className="admin-profile">
          <span>NA</span>
          <div>
            <strong>{t.profileName}</strong>
            <small>{t.profileRole}</small>
          </div>
        </div>
      </aside>
      <main className="admin-main">
        <header>
          <div>
            <p>{t.dateLabel}</p>
            <h1>{active}</h1>
          </div>
          <div>
            <button className="icon-button" onClick={() => setDark(!dark)} aria-label={t.themeToggle}>
              <Icon name={dark ? "sun" : "moon"} />
            </button>
            <button className="button button--primary">{t.adminManualOrder}</button>
          </div>
        </header>
        <section className="admin-banner">
          <div>
            <Icon name="alert" />
            <span>
              <strong>{t.verifyBanner}</strong>
              <small>{t.verifyBannerSub}</small>
            </span>
          </div>
          <button>
            {t.verifyButton} <Icon name="arrow" />
          </button>
        </section>
        <section className="kpis">
          {[
            [t.kpiRevenue, formatPrice(4872000), "+18,4%"],
            [t.kpiOrders, "24", "+6 hari ini"],
            [t.kpiPending, "6", "Terdekat 24m"],
            [t.kpiStock, "186", "12 hampir habis"],
          ].map((k, i) => (
            <motion.article
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06 }}
              key={k[0]}
            >
              <span>{k[0]}</span>
              <strong>{k[1]}</strong>
              <small>{k[2]}</small>
            </motion.article>
          ))}
        </section>
        <div className="admin-grid">
          <section className="panel payments">
            <div className="panel-head">
              <div>
                <h2>{t.panelPayments}</h2>
                <p>{t.panelPaymentsSub}</p>
              </div>
              <button>{t.viewAllOrders}</button>
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>{t.tableOrder}</th>
                    <th>{t.tableCustomer}</th>
                    <th>{t.tableTotal}</th>
                    <th>{t.tableTimeLeft}</th>
                    <th>{t.tableStatus}</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    ["DZY-8K4P2M", "Alya Putri", formatPrice(207314), "24m"],
                    ["DZY-3B7N9Q", "Citra Aulia", formatPrice(378082), "1j 12m"],
                    ["DZY-6R2L5A", "Rina Maharani", formatPrice(207629), "2j 08m"],
                    ["DZY-9M1X4K", "Dewi Lestari", formatPrice(537143), "3j 41m"],
                  ].map((r, i) => (
                    <tr key={r[0]}>
                      <td>
                        <strong>{r[0]}</strong>
                      </td>
                      <td>{r[1]}</td>
                      <td>{r[2]}</td>
                      <td className={i === 0 ? "urgent" : ""}>
                        <Icon name="clock" size={15} />
                        {r[3]}
                      </td>
                      <td>
                        <span className="status-pill pending">Pending</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
          <section className="panel chart">
            <div className="panel-head">
              <div>
                <h2>{t.panelSales}</h2>
                <p>{t.panelSalesSub}</p>
              </div>
              <strong>{formatPrice(18400000)}</strong>
            </div>
            <div className="bars">
              {[42, 58, 46, 75, 62, 88, 72].map((h, i) => (
                <div key={i}>
                  <motion.i
                    initial={{ height: 0 }}
                    animate={{ height: `${h}%` }}
                    transition={{ duration: 0.8, delay: i * 0.06 }}
                  />
                  <span>{["Kam", "Jum", "Sab", "Min", "Sen", "Sel", "Rab"][i]}</span>
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
