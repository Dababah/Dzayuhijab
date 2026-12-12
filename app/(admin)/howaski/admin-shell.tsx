"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Icon } from "@/components/Icon";
import { useLanguage } from "@/components/LanguageProvider";
import { formatPrice } from "@/lib/currency";

type AdminIdentity = {
  id: string;
  email: string;
  name: string;
  role: "OWNER" | "ADMIN";
};

type DashboardData = {
  metrics: {
    revenue: number;
    ordersToday: number;
    pendingPayments: number;
    availableUnits: number;
  };
  pendingOrders: Array<{
    id: string;
    orderNumber: string;
    customerName: string;
    totalPayable: number;
    expectedAmount: number;
    expiresAt: string;
  }>;
  variants: Array<{
    id: string;
    productName: string;
    motif: string;
    available: number;
  }>;
};

type ApiError = { error?: string; code?: string; expectedAmount?: number };

export function AdminShell() {
  const { t } = useLanguage();
  const [identity, setIdentity] = useState<AdminIdentity | null>(null);
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [phase, setPhase] = useState<"checking" | "login" | "ready">("checking");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [working, setWorking] = useState(false);
  const [amounts, setAmounts] = useState<Record<string, string>>({});
  const [today, setToday] = useState("");
  const [inventory, setInventory] = useState({
    variantId: "",
    batchName: "",
    batchCode: "",
    quantity: "",
    unitCost: "",
  });

  async function loadDashboard() {
    const response = await fetch("/api/admin/summary", { cache: "no-store" });
    if (response.status === 401) {
      setIdentity(null);
      setDashboard(null);
      setPhase("login");
      return;
    }
    if (!response.ok) throw new Error("Dashboard data is unavailable.");
    setDashboard((await response.json()) as DashboardData);
    setPhase("ready");
  }

  useEffect(() => {
    setToday(
      new Date().toLocaleDateString("id-ID", {
        dateStyle: "full",
        timeZone: "Asia/Jakarta",
      }),
    );
    let active = true;
    fetch("/api/admin/session", { cache: "no-store" })
      .then(async (response) => {
        if (!active) return;
        if (!response.ok) {
          setPhase("login");
          return;
        }
        setIdentity((await response.json()) as AdminIdentity);
        await loadDashboard();
      })
      .catch(() => {
        if (active) {
          setMessage("Howaski sementara tidak dapat diakses.");
          setPhase("login");
        }
      });
    return () => {
      active = false;
    };
  }, []);

  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setWorking(true);
    setMessage("");
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const result = (await response.json()) as AdminIdentity & ApiError;
      if (!response.ok) {
        setMessage(
          response.status === 503
            ? "Atur HOWASKI_ADMIN_EMAIL dan HOWASKI_ADMIN_PASSWORD pada environment deployment."
            : result.error ?? "Login tidak berhasil.",
        );
        return;
      }
      setIdentity(result);
      setPassword("");
      await loadDashboard();
    } catch {
      setMessage("Login sementara tidak dapat diproses.");
    } finally {
      setWorking(false);
    }
  }

  async function logout() {
    setWorking(true);
    try {
      await fetch("/api/admin/logout", { method: "POST" });
      setIdentity(null);
      setDashboard(null);
      setPhase("login");
    } finally {
      setWorking(false);
    }
  }

  async function verifyPayment(event: FormEvent<HTMLFormElement>, orderId: string) {
    event.preventDefault();
    setWorking(true);
    setMessage("");
    try {
      const response = await fetch(`/api/admin/orders/${encodeURIComponent(orderId)}/verify`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ receivedAmount: Number(amounts[orderId]) }),
      });
      const result = (await response.json()) as ApiError & { verified?: boolean };
      if (!response.ok) {
        setMessage(
          result.code === "amount_mismatch" && result.expectedAmount
            ? `Nominal tidak cocok. Seharusnya ${formatPrice(result.expectedAmount)}. Pesanan tetap menunggu verifikasi.`
            : "Pembayaran belum dapat diverifikasi. Periksa status pesanan.",
        );
      } else {
        setMessage("Pembayaran cocok. Stok dan kas telah diperbarui.");
      }
      await loadDashboard();
    } catch {
      setMessage("Verifikasi pembayaran gagal diproses.");
    } finally {
      setWorking(false);
    }
  }

  async function receiveInventory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setWorking(true);
    setMessage("");
    try {
      const response = await fetch("/api/admin/inventory", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...inventory,
          quantity: Number(inventory.quantity),
          unitCost: Number(inventory.unitCost),
        }),
      });
      const result = (await response.json()) as ApiError;
      if (!response.ok) {
        setMessage(result.error ?? "Stok belum dapat dicatat.");
        return;
      }
      setMessage("Stok awal berhasil dicatat beserta HPP dan riwayat pergerakannya.");
      setInventory((current) => ({ ...current, batchCode: "", quantity: "", unitCost: "" }));
      await loadDashboard();
    } catch {
      setMessage("Stok belum dapat dicatat.");
    } finally {
      setWorking(false);
    }
  }

  if (phase === "checking") {
    return <div className="admin-loading" aria-busy="true">{t.adminTitle}</div>;
  }

  if (!identity || phase !== "ready" || !dashboard) {
    return (
      <main className="admin-login">
        <div className="admin-login__card">
          <div className="howaski">
            <b>H</b>
            <span>
              <strong>{t.adminTitle}</strong>
              <small>{t.adminSub}</small>
            </span>
          </div>
          <p className="eyebrow">Area operasional internal</p>
          <h1>Masuk ke Howaski</h1>
          <p>Gunakan akun owner yang dikonfigurasi untuk deployment ini.</p>
          <form onSubmit={login}>
            <label>
              Email owner
              <input
                autoComplete="username"
                id="admin-email"
                name="email"
                onChange={(event) => setEmail(event.target.value)}
                required
                type="email"
                value={email}
              />
            </label>
            <label>
              Kata sandi
              <input
                autoComplete="current-password"
                id="admin-password"
                name="password"
                onChange={(event) => setPassword(event.target.value)}
                required
                type="password"
                value={password}
              />
            </label>
            {message && <p className="admin-message" role="alert">{message}</p>}
            <button className="button button--primary" disabled={working} type="submit">
              {working ? "Memeriksa..." : "Masuk dengan aman"} <Icon name="arrow" />
            </button>
          </form>
        </div>
      </main>
    );
  }

  const metrics = [
    [t.kpiRevenue, formatPrice(dashboard.metrics.revenue), "Omzet dari pesanan PAID saja"],
    [t.kpiOrders, String(dashboard.metrics.ordersToday), "Dibuat hari ini · WIB"],
    [t.kpiPending, String(dashboard.metrics.pendingPayments), "Belum dianggap sebagai omzet"],
    [t.kpiStock, String(dashboard.metrics.availableUnits), "Stok aktif · setelah reservasi"],
  ];

  return (
    <div className="admin">
      <aside className="admin-side">
        <div className="howaski">
          <b>H</b>
          <span>
            <strong>{t.adminTitle}</strong>
            <small>{t.adminSub}</small>
          </span>
        </div>
        <nav aria-label="Navigasi Howaski">
          <a href="#overview"><Icon name="grid" />Dashboard</a>
          <a href="#payments"><Icon name="orders" />Verifikasi QRIS</a>
          <a href="#inventory"><Icon name="box" />Inventori</a>
        </nav>
        <div className="admin-profile">
          <span>{identity.name.slice(0, 2).toUpperCase()}</span>
          <div>
            <strong>{identity.name}</strong>
            <small>{identity.role}</small>
          </div>
        </div>
      </aside>
      <main className="admin-main">
        <header>
          <div>
            <p>{today}</p>
            <h1 id="overview">Operasional Dzayu</h1>
          </div>
          <button className="button button--primary" disabled={working} onClick={logout} type="button">
            Keluar
          </button>
        </header>
        <section className="admin-banner">
          <div>
            <Icon name="alert" />
            <span>
              <strong>Verifikasi hanya dari mutasi QRIS aktual</strong>
              <small>Jangan menandai pembayaran lunas hanya berdasarkan tangkapan layar pelanggan.</small>
            </span>
          </div>
        </section>
        {message && <p className="admin-message" role="status">{message}</p>}
        <section className="kpis">
          {metrics.map((metric) => (
            <article key={metric[0]}>
              <span>{metric[0]}</span>
              <strong>{metric[1]}</strong>
              <small>{metric[2]}</small>
            </article>
          ))}
        </section>
        <section className="panel payments" id="payments">
          <div className="panel-head">
            <div>
              <h2>Antrian pembayaran</h2>
              <p>Pastikan dana masuk pada mutasi GoPay Bisnis sebelum verifikasi.</p>
            </div>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Pesanan</th>
                  <th>Pelanggan</th>
                  <th>Total persis</th>
                  <th>Kedaluwarsa</th>
                  <th>Nominal diterima</th>
                </tr>
              </thead>
              <tbody>
                {dashboard.pendingOrders.map((order) => (
                  <tr key={order.id}>
                    <td><strong>{order.orderNumber}</strong></td>
                    <td>{order.customerName}</td>
                    <td>{formatPrice(order.expectedAmount)}</td>
                    <td>{new Date(order.expiresAt).toLocaleString("id-ID", { timeZone: "Asia/Jakarta" })}</td>
                    <td>
                      <form className="admin-verify-form" onSubmit={(event) => verifyPayment(event, order.id)}>
                        <input
                          aria-label={`Nominal yang diterima untuk ${order.orderNumber}`}
                          id={`verify-amount-${order.id}`}
                          inputMode="numeric"
                          min={1}
                          name={`amount-${order.id}`}
                          onChange={(event) =>
                            setAmounts((current) => ({ ...current, [order.id]: event.target.value }))
                          }
                          placeholder="Input dari mutasi"
                          required
                          type="number"
                          value={amounts[order.id] ?? ""}
                        />
                        <button className="button button--primary" disabled={working} type="submit">
                          Verifikasi
                        </button>
                      </form>
                    </td>
                  </tr>
                ))}
                {dashboard.pendingOrders.length === 0 && (
                  <tr><td colSpan={5}>Tidak ada pembayaran yang menunggu verifikasi.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
        <section className="admin-grid" id="inventory">
          <div className="panel">
            <div className="panel-head">
              <div>
                <h2>Stok tersedia</h2>
                <p>Dihitung dari batch aktif dikurangi reservasi checkout.</p>
              </div>
            </div>
            <ul className="admin-stock-list">
              {dashboard.variants.map((variant) => (
                <li key={variant.id}>
                  <span>{variant.motif}<small>{variant.productName}</small></span>
                  <strong>{variant.available} pcs</strong>
                </li>
              ))}
            </ul>
          </div>
          <div className="panel">
            <div className="panel-head">
              <div>
                <h2>Catat batch stok</h2>
                <p>Masukkan jumlah dan HPP aktual. Setiap batch bersifat FIFO dan tercatat.</p>
              </div>
            </div>
            <form className="admin-inventory-form" onSubmit={receiveInventory}>
              <label>
                Motif
                <select
                  id="inventory-variant"
                  name="variantId"
                  onChange={(event) =>
                    setInventory((current) => ({ ...current, variantId: event.target.value }))
                  }
                  required
                  value={inventory.variantId}
                >
                  <option value="">Pilih motif</option>
                  {dashboard.variants.map((variant) => (
                    <option key={variant.id} value={variant.id}>{variant.motif}</option>
                  ))}
                </select>
              </label>
              <label>
                Nama batch
                <input
                  id="inventory-batch-name"
                  maxLength={100}
                  name="batchName"
                  onChange={(event) =>
                    setInventory((current) => ({ ...current, batchName: event.target.value }))
                  }
                  required
                  value={inventory.batchName}
                />
              </label>
              <label>
                Kode batch unik
                <input
                  id="inventory-batch-code"
                  maxLength={32}
                  name="batchCode"
                  onChange={(event) =>
                    setInventory((current) => ({ ...current, batchCode: event.target.value.toUpperCase() }))
                  }
                  required
                  value={inventory.batchCode}
                />
              </label>
              <label>
                Jumlah masuk
                <input
                  id="inventory-quantity"
                  min={1}
                  name="quantity"
                  onChange={(event) =>
                    setInventory((current) => ({ ...current, quantity: event.target.value }))
                  }
                  required
                  type="number"
                  value={inventory.quantity}
                />
              </label>
              <label>
                HPP per helai (Rp)
                <input
                  id="inventory-unit-cost"
                  min={1}
                  name="unitCost"
                  onChange={(event) =>
                    setInventory((current) => ({ ...current, unitCost: event.target.value }))
                  }
                  required
                  type="number"
                  value={inventory.unitCost}
                />
              </label>
              <button className="button button--primary" disabled={working} type="submit">
                Simpan stok dan HPP
              </button>
            </form>
          </div>
        </section>
      </main>
    </div>
  );
}
