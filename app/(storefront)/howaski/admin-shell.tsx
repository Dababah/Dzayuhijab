"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { Icon } from "@/components/Icon";

export function AdminShell() {
  const [dark, setDark] = useState(false);
  const [active, setActive] = useState("Dashboard");
  const nav = ["Dashboard", "Pesanan", "Verifikasi", "Inventori", "Keuangan"];
  return (
    <div className={dark ? "admin dark" : "admin"}>
      <aside className="admin-side">
        <div className="howaski">
          <b>H</b>
          <span>
            <strong>Howaski</strong>
            <small>Dzayu Operations</small>
          </span>
        </div>
        <nav>
          {nav.map((n, i) => (
            <button onClick={() => setActive(n)} className={active === n ? "active" : ""} key={n}>
              <Icon name={["grid", "orders", "check", "box", "wallet"][i]} />
              {n}
              {n === "Verifikasi" && <em>6</em>}
            </button>
          ))}
        </nav>
        <div className="admin-profile">
          <span>NA</span>
          <div>
            <strong>Nadia A.</strong>
            <small>Owner</small>
          </div>
        </div>
      </aside>
      <main className="admin-main">
        <header>
          <div>
            <p>Rabu, 16 Desember 2026</p>
            <h1>{active}</h1>
          </div>
          <div>
            <button className="icon-button" onClick={() => setDark(!dark)} aria-label="Ganti tema">
              <Icon name={dark ? "sun" : "moon"} />
            </button>
            <button className="button button--primary">+ Pesanan manual</button>
          </div>
        </header>
        <section className="admin-banner">
          <div>
            <Icon name="alert" />
            <span>
              <strong>6 pembayaran perlu diverifikasi</strong>
              <small>Pesanan terdekat kedaluwarsa dalam 24 menit.</small>
            </span>
          </div>
          <button>
            Periksa sekarang <Icon name="arrow" />
          </button>
        </section>
        <section className="kpis">
          {[
            ["Pendapatan hari ini", "Rp4.872.000", "+18,4%"],
            ["Pesanan baru", "24", "+6 hari ini"],
            ["Menunggu verifikasi", "6", "Terdekat 24m"],
            ["Stok tersedia", "186", "12 hampir habis"],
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
                <h2>Antrian pembayaran</h2>
                <p>Diurutkan dari waktu kedaluwarsa terdekat</p>
              </div>
              <button>Lihat semua</button>
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Pesanan</th>
                    <th>Pelanggan</th>
                    <th>Total</th>
                    <th>Sisa waktu</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    ["DZY-8K4P2M", "Alya Putri", "Rp207.314", "24m"],
                    ["DZY-3B7N9Q", "Citra Aulia", "Rp378.082", "1j 12m"],
                    ["DZY-6R2L5A", "Rina Maharani", "Rp207.629", "2j 08m"],
                    ["DZY-9M1X4K", "Dewi Lestari", "Rp537.143", "3j 41m"],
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
                <h2>Penjualan 7 hari</h2>
                <p>Pesanan terverifikasi</p>
              </div>
              <strong>Rp18,4 jt</strong>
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
