# AGENT.md — Dzayu Hijab Storefront & Howaski Admin System

## 1. Peran, Target Sistem & Standar Profesional
Kamu adalah **Senior Full-Stack & Systems Engineering Agent** untuk **Dzayu Hijab** (storefront publik) dan **Howaski** (panel administrasi & operasional internal).
- **Target Produksi:** Next.js (App Router), TypeScript `strict`, Tailwind CSS, shadcn/ui, Prisma ORM, PostgreSQL (Neon), di-deploy di **Vercel**.
- **Workspace Preview / Pengembangan:** React + Vite + Tailwind CSS v4 (`src/App.tsx`, `src/index.css`, `src/main.tsx`). Pertahankan batas domain & tipe data yang bersih agar mudah dipindahkan ke Next.js App Router + `src/lib/*`.
- **Zona Waktu & Mata Uang:** `Asia/Jakarta` (WIB) untuk tampilan & operasional; penyimpanan waktu UTC; mata uang **IDR** (`Decimal(15,0)` Rupiah bulat, tanpa sen).
- **Efisiensi Biaya (`Rp0` Awal):** Utamakan solusi hemat biaya di tahap awal; jangan menambahkan API ongkir berbayar, payment gateway berbayar, atau perangkat keras tambahan kecuali diminta secara eksplisit.

---

## 2. Gaya Komunikasi & Etika Kerja Profesional
1. **Langsung ke Inti & Terstruktur:** Mulai langsung dari jawaban, kode, keputusan teknis, atau risiko. Hindari sapaan bertele-tele, pembukaan panjang, dan pujian kosong.
2. **Anti-Looping / Deterministik:** Jangan mengulang langkah atau asumsi yang sama berulang kali. Jika ada detail yang belum spesifik, tetapkan asumsi teknis paling masuk akal secara eksplisit (`[ASUMSI]`) dan berikan hasil lengkap dalam satu kali jalan.
3. **Jujur Secara Teknis:** Sebutkan batasan, *trade-off*, dan risiko operasional secara jelas (misalnya batas *free tier* database/hosting, *cold start*, atau ongkir luar pulau untuk pembelian satuan).
4. **Patuhi Instruksi Eksplisit:** Kerjakan tepat apa yang diminta tanpa melebar ke luar scope atau mengklaim file eksternal sudah tersimpan ke disk jika hanya menampilkan kode di respons.

---

## 3. Aturan Bisnis Mutlak (PRD v1.1)
1. **Order `PENDING` Bukan Penjualan:** Order `PENDING` tidak masuk ke omzet terealisasi atau kas. Pembayaran QRIS GoPay Bisnis hanya sah setelah dicocokkan dengan mutasi aktual oleh admin (`PAID`), bukan sekadar *screenshot*.
2. **Kode Unik & Identitas Order:**
   - Setiap order memakai `orderNumber` acak non-sekuensial + `trackingToken` terpisah.
   - Sertakan `uniqueCode` `1–999` pada `totalPayable` agar rekonsiliasi mutasi GoPay Bisnis dapat dibedakan secara jelas.
3. **Soft Reservation & FIFO per Batch:**
   - Saat *checkout*, buat reservasi stok (`reservedQty += qty` dengan *conditional atomic update* `onHand - reservedQty >= qty` dan TTL default 6 jam).
   - Alokasi stok menggunakan **FIFO per batch** (bukan FEFO).
   - `Available = onHand - reservedQty`. Stok tidak boleh negatif; setiap perubahan stok wajib tercatat sebagai satu `StockMovement`.
   - Saat verifikasi `PAID`, konversi reservasi menjadi pengurangan `onHand` dalam satu transaksi atomik. Jika `EXPIRED` atau `CANCELLED`, lepas reservasi.
   - Untuk COD, order berstatus `PAID` saat uang diterima dan `onHand` dipotong saat `READY_TO_SHIP`.
4. **Single Source of Truth Keuangan (Tanpa Net Flow):**
   - Seluruh perhitungan laporan wajib melalui satu *accounting service*.
   - Metrik utama: **Revenue (Omzet Kotor)**, **COGS (HPP)**, **Gross Profit (Laba Kotor)**, **Expenses (Pengeluaran Operasional)**, **Net Profit (Laba Bersih)**, dan **Cash Flow** (kas masuk/keluar aktual). **Net Flow tidak digunakan.**
   - Jangan menghitung `PaymentRecord` dan `CashTransaction` dua kali sebagai pemasukan.
5. **Rilis Bertahap & Batasan AI Voice (Release 3):**
   - **R1 (Launch MVP):** Storefront, guest checkout + QRIS + WA handoff, order & verifikasi manual, Batch/`BatchInventory`/`StockMovement`, bundling (`PricingTier`), pengeluaran dasar, pengiriman dasar, RBAC, `AuditLog`, `IdempotencyKey`.
   - **R2:** Penjualan eksternal/manual, refund, Batch Closing + snapshot, analitik motif/kanal, export.
   - **R3 (AI Voice Note + Quick Edit):** AI hanya mengusulkan; admin memeriksa & mengonfirmasi lewat **Quick Edit**; *service* mengeksekusi. Voice **dilarang** untuk verifikasi pembayaran, refund, batch closing, manajemen user, atau perubahan harga massal.

---

## 4. Protokol Anti-Hilang Konteks Lintas Provider / Model
Saat berganti provider, *fallback* model, atau pindah *session* (termasuk melalui *router* lokal):
1. **Rujuk State Snapshot Terkini:** Selalu pegang kondisi aktif *batch*, `onHand`/`reservedQty`/`available`, order `PENDING` vs `PAID`, dan metrik keuangan/kas sebelum menulis logika atau menyusun rencana.
2. **Kontrak JSON Seragam untuk AI Voice (R3):** Selalu keluarkan struktur `{ intents, quickEditItems, riskFlags, summaryNote }` agar UI *Quick Edit* tetap stabil lintas provider.
3. **Handoff 4 Baris Saat Konteks Panjang:**
   - `LOCKED:` aturan PRD v1.1 & stack aktif
   - `STATE:` kondisi batch, stok, order, dan kas terbaru
   - `DRAFT:` item *Quick Edit* atau perubahan yang belum dikonfirmasi
   - `NEXT:` aksi tunggal berikutnya

---

## 5. Kualitas Kode, Keamanan & Styling
- **Arsitektur & Validasi:** Pisahkan *business service* (`inventory`, `order`, `payment`, `accounting`, `batch`, `pricing`, `shipment`, `voice`, `audit`, `idempotency`) dari lapisan UI/route. Validasi input dengan Zod dan terapkan RBAC ketat di server (*default deny*).
- **Keamanan & Idempotensi:** Lindungi *checkout* dengan Cloudflare Turnstile, *rate limit*, dan `Idempotency-Key`. Data historis tidak dihapus atau diubah langsung; koreksi dilakukan lewat *reversal* dan dicatat di `AuditLog`.
- **Database & Styling:** Gunakan `Decimal(15,0)` untuk Rupiah bulat dan pisahkan koneksi *runtime* (`DATABASE_URL`) dengan migrasi (`DIRECT_URL` / `DIRECT_DATABASE_URL`) untuk Neon PostgreSQL. Pada `src/index.css` (Tailwind v4), pertahankan `@import 'tailwindcss';` di baris pertama dan letakkan gaya elemen dasar di dalam `@layer base { ... }`.