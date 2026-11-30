# PRD FINAL — DZAYU HIJAB STOREFRONT & HOWASKI ADMIN SYSTEM

**E-Commerce, Inventory, Financial Management & AI-Assisted Operations**

| Metadata | Detail |
| --- | --- |
| Produk | Dzayu Hijab (storefront publik) |
| Sistem internal | Howaski (admin & operasional) |
| Versi | **1.1 — Final Baseline** (menggantikan Draft 1.0) |
| Tanggal | 30 November 2026 |
| Target peluncuran | Desember 2026 (batch perdana) |
| Bahasa | Bahasa Indonesia |
| Mata uang | IDR (Rupiah) |
| Zona waktu | Asia/Jakarta (WIB); penyimpanan UTC |
| Stack | Next.js App Router, TypeScript, Tailwind, shadcn/ui, Prisma, Neon PostgreSQL, Vercel |
| Pembayaran | QRIS GoPay Bisnis + verifikasi manual via WhatsApp |
| Status | Final untuk implementasi; keputusan terbuka ada di Bagian 28 |

---

# 0. PERUBAHAN DARI DRAFT 1.0 (BACA DULU)

Draft 1.0 sudah kuat secara konsep. Versi final ini menutup celah yang akan menimbulkan bug, risiko bisnis, atau kegagalan jadwal. Keputusan di bawah **mengikat** dan menggantikan teks Draft 1.0 jika bertentangan.

| # | Isu di Draft 1.0 | Keputusan Final 1.1 | Alasan |
| --- | --- | --- | --- |
| C-01 | Scope 8 fase dikerjakan sekaligus; peluncuran Desember 2026 | Dipecah menjadi **Release 1 (Launch MVP)**, **Release 2**, **Release 3** (Bagian 3) | Mustahil mengirim seluruh scope sebelum batch perdana. Yang menghasilkan uang harus naik dulu |
| C-02 | Stok hanya dipotong saat PAID, tanpa reservasi → oversell pada batch terbatas | **Soft reservation** dengan TTL (default 6 jam, bisa diubah Owner). Kolom `reservedQty` pada `BatchInventory` | Motif eksklusif + stok terbatas + verifikasi manual yang lambat = oversell hampir pasti terjadi tanpa reservasi |
| C-03 | QRIS statis: nominal sama antar pembeli tidak bisa dibedakan saat rekonsiliasi | **Kode unik** 3 digit ditambahkan ke total pembayaran (Bagian 8.3) | Tanpa pembeda, mencocokkan mutasi GoPay ke order tidak deterministik |
| C-04 | Voice command boleh mengubah status pembayaran | Voice **dilarang** untuk: verifikasi pembayaran, refund, batch closing, manajemen user, perubahan harga massal | Aksi berdampak uang tinggi tidak boleh bergantung pada hasil speech-to-text |
| C-05 | FEFO disebut sebagai alokasi default | **FIFO per batch** saja | Hijab tidak punya kedaluwarsa; FEFO tidak relevan |
| C-06 | "Net Flow" dan "Cash Flow" dua metrik berarti sama | **Net Flow dihapus**; hanya Cash Flow | Draft sendiri melarang dua label untuk satu makna |
| C-07 | AI Voice masuk scope penuh sejak awal | AI Voice dipindah ke **Release 3** | Fitur paling mahal, paling berisiko, nilai bisnis paling rendah saat volume order masih kecil |
| C-08 | Vercel "Hobby" implisit sebagai target deploy | Produksi menggunakan **Vercel Pro** (atau host alternatif) | Paket Hobby hanya untuk penggunaan non-komersial. Toko online adalah komersial |
| C-09 | Nominal uang "decimal" tanpa presisi | `Decimal(15,0)` (Rupiah bulat); pembulatan biaya persentase ke Rupiah terdekat | Rupiah tidak punya sen praktis; hindari ambiguitas pembulatan |
| C-10 | Nomor order `DZY-XXXXXX` tanpa aturan; tracking hanya dengan nomor order | Nomor order **acak non-sekuensial** + **tracking token** terpisah | Mencegah enumerasi order dan kebocoran data pelanggan (UU PDP) |
| C-11 | Auth hanya "session-based aman" | Library ditetapkan: **Better Auth** (alternatif: Auth.js v5) dengan session di database | Spesifikasi harus bisa langsung dikerjakan |
| C-12 | Storage gambar "external CDN" | **Cloudinary** (free tier) untuk R1; opsi Cloudflare R2 jika membesar | Menutup keputusan terbuka |
| C-13 | Anti-bot checkout tidak ada | **Cloudflare Turnstile** + rate limit pada `/api/checkout` | Guest checkout tanpa login = target spam order dan penghabisan reservasi stok |

---

# 1. RINGKASAN EKSEKUTIF

## 1.1 Gambaran Produk

Dzayu Hijab adalah brand hijab bermotif rancangan sendiri (*Self-Designed Patterned Hijab*) berbasis di Sleman, Yogyakarta. Platform terdiri dari dua aplikasi dalam satu codebase:

- **Storefront Dzayu Hijab** — katalog, keranjang, guest checkout, instruksi QRIS, handoff WhatsApp.
- **Howaski** — pusat kendali operasional: order, verifikasi pembayaran, stok per batch, keuangan, pengiriman, analitik, audit.

Seluruh data bersumber dari satu database dan satu lapisan business service (*Single Source of Truth*).

## 1.2 Visi

Bisnis hijab yang sederhana bagi pembeli, efisien bagi pengelola, transparan dalam keuangan, akurat dalam stok, dan siap diotomatisasi seiring pertumbuhan.

## 1.3 Alur Bisnis Inti

```text
Browse → Pilih Motif → Cart → Guest Checkout
  → Order PENDING + Reservasi stok (TTL)
  → Bayar QRIS (total + kode unik)
  → Konfirmasi via WhatsApp
  → Admin cocokkan mutasi GoPay Bisnis
  → PAID → Stok onHand dipotong, reservasi dilepas
  → Packing → Kirim (resi) → Selesai
```

## 1.4 Prinsip yang Tidak Boleh Dilanggar

1. Pesanan PENDING bukan penjualan; belum masuk omzet atau kas.
2. Pembayaran hanya sah setelah dicocokkan dengan mutasi aktual, bukan screenshot.
3. Stok tidak pernah negatif; setiap perubahan stok = satu `StockMovement`.
4. Semua angka keuangan dihitung oleh satu `accounting.service` yang sama.
5. Data historis tidak dihapus atau diubah; koreksi lewat reversal.
6. AI hanya mengusulkan; manusia mengonfirmasi; service mengeksekusi.

---

# 2. IDENTITAS BRAND & PANDUAN VISUAL

Bagian ini baru. Diturunkan dari aset Instagram resmi (@hijab.bydzayu\_) dan banner peluncuran.

## 2.1 Fakta Brand

| Atribut | Nilai |
| --- | --- |
| Nama brand | Dzayu Hijab (monogram **DYH**, *DEC.2026*) |
| Tagline | Self-Designed Patterned Hijab |
| Value props | **Lembut \| Nyaman \| Motif Eksklusif** |
| Lokasi | Sleman, Yogyakarta |
| Instagram | @hijab.bydzayu\_ |
| Link hub | linktr.ee/dzayu.hijab2026 |
| Momen | Batch perdana Desember 2026 |

## 2.2 Arah Visual

Elegan, lembut, feminin-premium. Latar kain satin/sutra berombak dalam gradasi biru-ungu keabu-abuan, logo putih bergaya serif tinggi-kontras dengan ornamen kaligrafi (bintang empat sudut, garis dan hiasan simetris).

**Token warna (perkiraan dari aset; finalisasi dari file brand asli):**

| Token | Hex perkiraan | Penggunaan |
| --- | --- | --- |
| `brand-900` | `#2B3048` | Teks utama, footer |
| `brand-700` | `#3F4B6B` | Heading, tombol utama |
| `brand-500` | `#6F7BA3` | Aksen sekunder, border aktif |
| `brand-300` | `#B5B6DB` | Highlight lavender, badge |
| `brand-100` | `#ECEDF6` | Latar section, kartu |
| `white` | `#FFFFFF` | Latar utama, teks di atas gelap |
| `status-ok` / `warn` / `error` | hijau / amber / merah desaturated | Status order & stok (selalu disertai ikon dan teks) |

**Tipografi:** heading serif elegan (rekomendasi *Cormorant Garamond*), body sans-serif humanis (rekomendasi *Plus Jakarta Sans*), angka harga memakai *tabular-nums*.

**Gaya komponen:** sudut membulat sedang, bayangan lembut, foto produk besar sebagai pusat perhatian, ornamen garis ala banner hanya sebagai pemisah section (jangan berlebihan).

## 2.3 Tone of Voice

Sopan, hangat, ringkas. Sapaan "Kak". Tidak memakai bahasa promosi agresif ("BURUAN!!!"). Urgensi dikomunikasikan lewat fakta: "Sisa 4 pcs", "Batch Desember ditutup 20 Des".

## 2.4 Aturan Penerapan

- **Storefront:** tema terang sebagai default; logo putih hanya di atas hero berlatar satin; di latar terang gunakan versi `brand-700`.
- **Howaski:** terang/gelap; palet sama tetapi kepadatan informasi menang atas ornamen. Tanpa ornamen dekoratif.
- Kontras teks minimal WCAG AA. Teks putih di atas satin hanya dengan overlay gradien gelap.
- Foto produk wajib dengan rasio konsisten (4:5) agar grid rapi.

---

# 3. TUJUAN BISNIS, KPI, DAN RENCANA RELEASE

## 3.1 Tujuan

| ID | Tujuan | Deskripsi |
| --- | --- | --- |
| BO-01 | Storefront digital | Katalog dan pemesanan online |
| BO-02 | Akurasi stok | Stok per batch dan motif selalu benar |
| BO-03 | Transparansi keuangan | Penjualan, HPP, biaya, kas dapat ditelusuri |
| BO-04 | Efisiensi operasional | Kurangi pencatatan manual |
| BO-05 | Multi-channel | Website, WhatsApp, marketplace tercatat dalam satu sistem |
| BO-06 | Analitik | Motif terlaris, margin, estimasi stockout |
| BO-07 | Otomatisasi AI | Voice Note (Release 3) |

## 3.2 KPI

| KPI | Target |
| --- | --- |
| Akurasi stok pada transaksi tercatat | 100% |
| Oversell (order PAID tanpa stok) | 0 |
| Transaksi ganda akibat retry | 0 |
| Order PAID tanpa verifikasi | 0 |
| Mutasi stok tanpa audit | 0 |
| Selisih laporan keuangan (sumber & periode sama) | 0 |
| Waktu rata-rata verifikasi pembayaran | ≤ 2 jam pada jam operasional |
| Konversi checkout → PAID | Dipantau; target ditetapkan setelah 30 hari data |
| Uptime | 99,5%/bulan (sasaran produk, bukan jaminan infrastruktur) |

## 3.3 Rencana Release

### Release 1 — Launch MVP (target: siap sebelum batch Desember 2026)

**Tujuan:** bisa menerima order, uang, dan mengirim barang dengan stok yang benar.

- Storefront: homepage, katalog, detail produk, keranjang, guest checkout, halaman QRIS, handoff WhatsApp, link kanal resmi.
- Order: lifecycle, verifikasi pembayaran manual, pembatalan, expiry otomatis.
- Inventori: Product, Variant (motif), Batch, BatchInventory, StockMovement, penyesuaian stok, reservasi.
- Harga: harga dasar + tabel bundling sederhana (`PricingTier`).
- Keuangan minimum: pencatatan pengeluaran, dashboard Revenue / COGS / Gross Profit / Expenses / Net Profit / Cash In-Out.
- Pengiriman dasar: kurir, resi, status.
- Auth Owner + Admin, RBAC, AuditLog, IdempotencyKey, backup.

### Release 2 — Operasional Penuh (±4–8 minggu setelah launch)

- Penjualan eksternal (marketplace/manual) dengan pemotongan stok.
- Refund, Batch Closing dengan snapshot, drill-down keuangan, export CSV/Excel/PDF.
- Analitik motif (sell-through, estimasi stockout), analitik kanal.
- Viewer role, low-stock alert, laporan lanjutan.

### Release 3 — Otomasi

- AI Voice Note + Quick Edit.
- Insight AI, integrasi API marketplace (jika syarat platform terpenuhi), notifikasi WhatsApp otomatis (WhatsApp Business API).

## 3.4 Di Luar Scope (sampai dinyatakan lain)

Payment gateway otomatis, sinkronisasi stok marketplace real-time, akun pelanggan/loyalty, aplikasi native, multi-warehouse, payroll, akuntansi pajak penuh, rekonsiliasi bank otomatis, AI agent otonom, multi-company.

---

# 4. PERSONA & KONTROL AKSES

## 4.1 Persona

| Persona | Deskripsi | Batasan |
| --- | --- | --- |
| **Guest** | Pembeli publik tanpa login | Tidak melihat data pelanggan lain, tidak mengubah status, tidak mengakses Howaski |
| **Owner** | Pemilik; administrator utama | Akses penuh |
| **Admin** | Operasional harian | Sesuai permission yang diberikan Owner |
| **Viewer** | Baca saja (R2) | Tanpa perubahan |

## 4.2 Matriks Permission

| Modul | Owner | Admin | Viewer |
| --- | --- | --- | --- |
| Dashboard | Penuh | Ya | Baca |
| Produk & Varian | Penuh | Ya | Baca |
| Batch | Penuh | Ya (tanpa closing) | Baca |
| Inventori & Adjustment | Penuh | Ya | Baca |
| Order | Penuh | Ya | Baca |
| Verifikasi Pembayaran | Penuh | Konfigurable | Tidak |
| Keuangan | Penuh | Konfigurable | Baca |
| Refund | Penuh | Konfigurable (disarankan: Owner saja) | Tidak |
| Batch Closing | Penuh | Tidak | Tidak |
| Voice Note | Penuh | Ya | Tidak |
| Manajemen User | Penuh | Tidak | Tidak |
| Pengaturan (QRIS, harga dasar, kanal) | Penuh | Konfigurable | Tidak |
| Audit Log | Penuh | Baca jika diizinkan | Tidak |

Seluruh permission **diverifikasi di server** (default deny). Menyembunyikan tombol di frontend bukan kontrol akses.

---

# 5. ARSITEKTUR SISTEM

## 5.1 Pendekatan

**Modular monolith** dalam satu aplikasi Next.js. Batas modul dijaga oleh service layer, bukan oleh microservices.

## 5.2 Stack dan Keputusan Infrastruktur

| Layer | Teknologi | Catatan final |
| --- | --- | --- |
| Framework | Next.js App Router, TypeScript strict | Server Actions untuk form internal; Route Handlers untuk API publik |
| UI | Tailwind CSS, shadcn/ui, Lucide | Token warna dari Bagian 2 |
| Form & validasi | React Hook Form + Zod | Skema Zod dibagi dipakai client dan server |
| Database | Neon PostgreSQL | Runtime memakai **pooled connection**; migrasi memakai `DIRECT_URL` |
| ORM | Prisma | Transaksi interaktif untuk operasi stok/pembayaran |
| Auth | Better Auth (alt: Auth.js v5) | Cookie HttpOnly, session DB, dapat dicabut Owner |
| Charts | Recharts |  |
| Gambar | Cloudinary | Transformasi 4:5, lazy load, `next/image` |
| Anti-bot | Cloudflare Turnstile | Pada checkout |
| Rate limit | Upstash Redis (atau tabel `RateLimit` di Postgres untuk R1) | Pada checkout, login, voice |
| Monitoring | Sentry (error) + log terstruktur |  |
| Job terjadwal | Vercel Cron | Expiry order, pelepasan reservasi, alert |
| Deploy | Vercel **Pro** | Lihat C-08 |
| Repo | GitHub, CI untuk lint + typecheck + test + migrasi |  |

**Catatan operasional Neon:** pada paket gratis, compute dapat *scale-to-zero* sehingga request pertama setelah idle lebih lambat. Untuk produksi, pertimbangkan paket berbayar atau pengaturan *suspend* dinonaktifkan agar target performa di Bagian 20 realistis.

## 5.3 Arsitektur Logis

```text
          Guest                    Owner / Admin
            |                            |
       STOREFRONT                    HOWASKI
            |                            |
            +------------+---------------+
                         |
                   NEXT.JS APP
        (Route Handlers / Server Actions)
                         |
          AUTHN → AUTHZ (RBAC) → VALIDATION (Zod)
                         |
                  BUSINESS SERVICES
   inventory | order | payment | accounting | batch
   pricing | shipment | voice | audit | idempotency
                         |
                    PRISMA ORM
                         |
                  NEON POSTGRESQL
```

## 5.4 Service Layer

Seluruh aturan bisnis berada di service. Route handler, server action, dan eksekutor Voice hanya memanggil service. UI **tidak boleh** menghitung ulang uang atau memodifikasi stok.

| Service | Tanggung jawab |
| --- | --- |
| `inventory.service` | Stok, reservasi, mutasi, adjustment |
| `order.service` | Checkout, lifecycle, expiry |
| `payment.service` | Verifikasi, rekonsiliasi, kode unik |
| `accounting.service` | Seluruh perhitungan laporan |
| `batch.service` | Batch dan closing |
| `pricing.service` | Harga, tier bundling, diskon |
| `shipment.service` | Pengiriman |
| `voice.service` | Parsing & eksekusi Voice (R3) |
| `audit.service` | AuditLog |
| `idempotency.service` | Kunci idempotensi |

---

# 6. STOREFRONT

## 6.1 Homepage (FR-STORE-001/002)

Komponen: logo & navigasi, hero (satin + tagline), produk unggulan, info **batch aktif** (nama, tanggal tutup, sisa stok total), kategori/motif, info bundling, kanal resmi, kontak WhatsApp, footer. Mobile-first (target utama: pengguna smartphone dari Instagram/Linktree). Seluruh halaman dapat diakses tanpa login.

## 6.2 Katalog (FR-STORE-003)

- Kartu produk: foto 4:5, nama, motif, harga, badge stok (`Tersedia`, `Sisa N` jika ≤ ambang, `HABIS`), batch.
- Filter: kategori, motif, rentang harga, ketersediaan, batch. Sort: terbaru, harga naik/turun, unggulan.
- Stok yang ditampilkan = `onHand − reservedQty` (stok yang benar-benar dapat dipesan).

## 6.3 Detail Produk (FR-STORE-004)

Galeri foto, deskripsi (bahan, ukuran, perawatan), pilihan motif, harga + tier bundling, stok, qty, **Add to Cart**. Stok 0 → `HABIS`, tombol nonaktif, opsi "Hubungi via WhatsApp" untuk info restock.

## 6.4 Keranjang (FR-STORE-005)

Tambah/ubah/hapus item, subtotal, diskon bundling, total produk. Aturan: keranjang disimpan di client (localStorage) — **keranjang bukan jaminan stok**; harga dan stok selalu dihitung ulang server saat checkout; perubahan harga ditampilkan sebelum order dibuat; qty ≥ 1 dan ≤ batas per-order (default 20, dapat diubah).

## 6.5 Guest Checkout (FR-STORE-006/007)

| Field | Wajib | Validasi |
| --- | --- | --- |
| Nama | Ya | 2–80 karakter |
| WhatsApp | Ya | Dinormalisasi ke E.164 (`+62…`); tolak nomor tidak valid |
| Provinsi / Kota-Kab / Kecamatan | Ya (kota & kecamatan) | Dropdown dari dataset wilayah Indonesia |
| Alamat lengkap | Wajib kecuali COD-jemput | 10–300 karakter |
| Metode pengiriman | Ya | Ekspedisi / COD area / Koordinasi WhatsApp |
| Catatan | Tidak | ≤ 300 karakter |

**Proses `POST /api/checkout` (satu transaksi database):**

1. Verifikasi Turnstile + rate limit + `Idempotency-Key`.
2. Validasi Zod; normalisasi nomor WhatsApp.
3. Muat varian aktif; hitung harga server-side via `pricing.service`.
4. Alokasikan stok **FIFO per batch aktif** dan buat **reservasi** (`reservedQty += qty` dengan *conditional atomic update*: `WHERE onHand - reservedQty >= qty`). Gagal → `INSUFFICIENT_STOCK`.
5. Buat `Order` (`paymentStatus=PENDING`, `fulfillmentStatus=UNFULFILLED`), `OrderItem` dengan **snapshot harga dan HPP**, `StockReservation` per item.
6. Hasilkan `orderNumber` acak, `trackingToken`, `uniqueCode`, `expiresAt = now + TTL`.
7. Kembalikan halaman pembayaran. Stok `onHand` **belum** berkurang.

## 6.6 Halaman Pembayaran QRIS (FR-STORE-008)

Menampilkan: nomor order, ringkasan item, subtotal, diskon, **kode unik**, **total yang harus dibayar**, QRIS GoPay Bisnis (gambar dikelola Owner di Settings, bukan hard-coded), hitung mundur masa berlaku order, catatan ongkir terpisah, tombol WhatsApp, dan pernyataan jelas: *"Pesanan baru dianggap lunas setelah diverifikasi admin."* Sistem tidak boleh mengklaim pembayaran otomatis.

## 6.7 Handoff WhatsApp (FR-STORE-009)

Pesan dibuat otomatis (nomor order, nama, item, total + kode unik, alamat, metode kirim, catatan, pernyataan sudah bayar via QRIS). Fitur: *Copy message* dan *Buka WhatsApp* (`wa.me` dengan nomor bisnis dari konfigurasi). Membuka WhatsApp ≠ pesan terkirim; status order tidak berubah karena tombol ini. Pembeli diarahkan mengirim **bukti transfer** di chat; bukti hanya pendukung, bukan penentu.

## 6.8 Kanal Resmi (FR-STORE-010)

Kanal: Shopee, Tokopedia, Instagram (@hijab.bydzayu\_), TikTok, WhatsApp, Linktree. Atribut: platform, URL, nama tampil, aktif/nonaktif, urutan, deskripsi. Kanal nonaktif tidak dirender.

## 6.9 Pelacakan Order Publik

`GET /orders/[orderNumber]?t=[trackingToken]` — hanya menampilkan status, item, dan resi. Tanpa token valid → 404 generik. Alamat dan nomor telepon dimasking.

---

# 7. MANAJEMEN ORDER

## 7.1 Status (dipisah)

**Payment status**

```text
PENDING ──► PAID ──► PARTIALLY_REFUNDED ──► REFUNDED
   ├───► EXPIRED   (otomatis, reservasi dilepas)
   └───► CANCELLED (manual, reservasi dilepas)
```

**Fulfillment status**

```text
UNFULFILLED → PROCESSING → READY_TO_SHIP → SHIPPED → DELIVERED → COMPLETED
```

Aturan transisi ditegakkan di `order.service` (state machine eksplisit; transisi ilegal ditolak dan dicatat). Fulfillment hanya bisa maju dari `PROCESSING` jika `paymentStatus=PAID` (atau COD dengan aturan 7.4).

## 7.2 Dashboard Order (FR-ORDER-001)

Kolom: nomor order, pelanggan, tanggal, total, payment status, fulfillment status, status verifikasi, umur pending/sisa TTL, metode kirim, kanal. Filter: tanggal, status, kanal, batch, pelanggan, nomor order. Prioritas tampilan: order PENDING yang mendekati kedaluwarsa.

## 7.3 Detail Order (FR-ORDER-002)

Pelanggan, item, snapshot harga & HPP, total, riwayat pembayaran, referensi pembayaran, pengiriman, riwayat status, audit trail. Data pribadi hanya terlihat untuk role berizin.

## 7.4 COD

COD hanya untuk area yang ditetapkan Owner. Order COD menjadi `PAID` **saat uang diterima** (dikonfirmasi admin/kurir), bukan saat dibuat. Reservasi stok COD memakai TTL yang sama; stok `onHand` dipotong saat barang dinyatakan keluar (`READY_TO_SHIP`) agar barang yang gagal diserahkan tidak mengacaukan stok.

## 7.5 Pembatalan & Kedaluwarsa (FR-ORDER-004)

- **Expired otomatis:** cron per 15 menit menandai order PENDING yang melewati `expiresAt` dan melepas reservasi. Pembeli dapat membuat order baru.
- **Cancelled manual:** alasan wajib (pembeli batal, tidak ada pembayaran, stok tidak tersedia, duplikat, lain-lain).
- **Pembayaran datang setelah expired:** admin dapat "menghidupkan" order jika stok masih tersedia (cek ulang atomik); jika tidak, jalur refund.
- Order PAID tidak dapat "dibatalkan"; gunakan refund/reversal.

## 7.6 Riwayat

Setiap perubahan status menyimpan: status lama, baru, aktor, waktu, alasan, sumber (WEB/ADMIN/CRON/VOICE).

---

# 8. PEMBAYARAN & REKONSILIASI

## 8.1 Model

QRIS statis GoPay Bisnis, verifikasi manual terhadap mutasi aktual. Tanpa gateway otomatis di R1–R2.

## 8.2 PaymentRecord

Field: id, orderId, method, expectedAmount, receivedAmount, paymentReference, paidAt, verifiedAt, verifiedBy, verificationStatus, proofNote, notes.

`verificationStatus`: `UNVERIFIED` · `MATCHED` · `AMOUNT_MISMATCH` · `DUPLICATE` · `REJECTED`.

## 8.3 Kode Unik (keputusan C-03)

Setiap order mendapat `uniqueCode` 1–999 yang ditambahkan ke total (contoh: Rp115.000 + 237 = **Rp115.237**). Kode dipastikan unik di antara order PENDING aktif.

- Nominal yang diterima harus sama persis dengan `totalPayable` (produk + kode unik).
- Kode unik **bukan omzet produk**: dicatat terpisah sebagai `uniqueCodeAmount` dan dilaporkan sebagai *Other Income* (default; Owner dapat memilih untuk meniadakan fitur ini dan memakai pencocokan waktu + nama pengirim).
- Jika Owner menolak menarik selisih dari pembeli, alternatif: kode unik **dikurangkan** dan dicatat sebagai diskon — keputusan di Bagian 28.

## 8.4 Alur Verifikasi (FR-ORDER-003)

Admin membuka order PENDING → mencocokkan mutasi GoPay Bisnis → mengisi nominal diterima, referensi transaksi, waktu bayar, catatan → konfirmasi.

`payment.service.verify()` dalam **satu transaksi**:

1. Kunci baris order (`SELECT … FOR UPDATE` atau updateMany bersyarat `status=PENDING`).
2. Order masih PENDING (atau EXPIRED yang di-revive, lihat 7.5), belum pernah PAID.
3. Nominal = `totalPayable`; referensi belum dipakai order lain.
4. Permission admin valid.
5. Konversi reservasi → pengurangan `onHand` (conditional atomic) + `StockMovement` per item.
6. Buat `PaymentRecord=MATCHED`, `CashTransaction(INCOME)`.
7. Set `paymentStatus=PAID`, `paidAt`; tulis `AuditLog`.

Gagal di langkah mana pun → **rollback penuh**, tanpa perubahan parsial.

## 8.5 Aturan Rekonsiliasi

1. Kurang bayar tidak langsung disetujui (status `AMOUNT_MISMATCH`, minta pelunasan).
2. Lebih bayar ditangani manual (refund selisih atau kredit).
3. Referensi tidak boleh dipakai dua kali.
4. Screenshot bukan bukti final.
5. Semua keputusan verifikasi dicatat.
6. `PaymentRecord` = bukti & hasil rekonsiliasi; `CashTransaction` = pergerakan kas. Laporan tidak boleh menghitung keduanya sekaligus.
7. Biaya MDR (jika ada) dicatat sebagai `Payment Fee` terpisah; dana bersih = dibayar − MDR. Cek kebijakan MDR QRIS terbaru dari penyedia sebelum menetapkan default.

---

# 9. MANAJEMEN INVENTORI

## 9.1 Prinsip

- Stok tidak boleh negatif (constraint database + conditional update).
- Stok berubah hanya melalui transaksi tervalidasi; setiap perubahan = `StockMovement` dengan alasan dan referensi.
- Stok dilacak per **Batch × Varian (motif)**.
- Semua kanal penjualan memotong stok melalui Howaski.

## 9.2 Struktur

`Product → ProductVariant (motif) → BatchInventory (batch × varian)`.

BatchInventory: `onHand`, `reservedQty`, `unitCost` (HPP per unit batch tsb.), `initialQty`. **Available = onHand − reservedQty.** Stok total motif = jumlah Available seluruh batch ACTIVE.

## 9.3 Jenis Mutasi

| Tipe | Arah | Keterangan |
| --- | --- | --- |
| `PURCHASE_IN` / `PRODUCTION_IN` | + | Stok masuk batch |
| `SALE` | − | Order website PAID |
| `MARKETPLACE_SALE` | − | Penjualan Shopee/Tokopedia/TikTok |
| `MANUAL_SALE` | − | WhatsApp/offline |
| `ADJUSTMENT_IN` / `ADJUSTMENT_OUT` | ± | Koreksi, alasan wajib |
| `REJECT` | − | Cacat/tidak layak jual |
| `RETURN_IN` | + | Retur layak jual (sesuai kebijakan refund) |
| `RETURN_OUT` | − | Retur ke pemasok/penjahit |
| `TRANSFER_IN` / `TRANSFER_OUT` | ± | Pasangan terhubung (`transferGroupId`) antar batch |

Reservasi **tidak** menghasilkan `StockMovement` (bukan perubahan fisik); dicatat di `StockReservation` dengan statusnya sendiri (`ACTIVE`, `CONSUMED`, `RELEASED`).

## 9.4 Penguncian Otomatis

Available total = 0 → varian `OUT_OF_STOCK`, tombol beli nonaktif, checkout item tsb. ditolak. Status kembali normal saat stok masuk atau reservasi dilepas.

## 9.5 Alokasi (keputusan C-05)

**FIFO per batch** berdasarkan tanggal batch (`startDate`). Owner dapat menetapkan batch prioritas eksplisit. Alokasi satu item boleh melintasi beberapa batch; tiap bagian menjadi baris `OrderItemAllocation` agar HPP per bagian tepat.

## 9.6 Pengurangan Stok saat PAID

Di dalam transaksi pada 8.4, per alokasi: `UPDATE BatchInventory SET onHand = onHand - q, reservedQty = reservedQty - q WHERE id=? AND onHand >= q AND reservedQty >= q`; baris terpengaruh ≠ 1 → rollback. Satu `OrderItemAllocation` hanya boleh dikonsumsi sekali (unique constraint).

## 9.7 Kebijakan Stok Pending

Checkout PENDING **mereservasi** stok sampai TTL habis (default 6 jam; Owner dapat mengubah, 1–48 jam). Konsekuensi yang harus dipahami tim: pembeli iseng dapat menahan stok sampai TTL — dimitigasi Turnstile, rate limit per IP/nomor WhatsApp (maks. 3 order PENDING aktif per nomor, dapat diubah), dan expiry otomatis.

---

# 10. BATCH

## 10.1 Data

Nama, kode (mis. `BATCH-2026-12`), tanggal mulai, tanggal tutup, status, sumber/penjahit, catatan, total biaya pengadaan, total qty awal.

`DRAFT → ACTIVE → CLOSING → CLOSED → ARCHIVED`

## 10.2 Operasi

Buat/edit batch, tambah motif dan stok, atur HPP per unit, lihat stok & performa, tutup batch. Pengeluaran dapat ditautkan ke batch (`batchId` pada `CashTransaction`) untuk laba per batch.

## 10.3 Penutupan Batch (R2, hanya Owner)

Syarat: tidak ada order PENDING yang mereservasi batch tsb.; seluruh pengeluaran batch tercatat. Snapshot disimpan (`BatchClosing`): stok masuk, terjual, sisa, HPP terjual, omzet, laba kotor, biaya terkait batch, nilai persediaan sisa, sell-through, waktu & pelaku. Batch CLOSED tidak dapat diubah; koreksi hanya via adjustment beraudit yang tercatat sebagai pengecualian pada snapshot.

---

# 11. HARGA & BUNDLING

## 11.1 Harga Dasar

**Rp60.000 / pcs** (konfigurasi `StoreSetting.basePrice`, dapat diubah Owner; berlaku per varian dengan opsi override).

## 11.2 Aturan Harga

Didukung: harga reguler, harga promo (periode mulai–selesai), tier bundling (qty → harga paket), diskon persentase, diskon nominal, qty minimum, batas pemakaian. **R1** hanya: harga reguler + tier bundling + promo berperiode. Diskon kupon → R2.

## 11.3 Contoh Tier (ilustratif, Owner menetapkan angka final)

| Qty | Harga paket | Harga per pcs | Hemat |
| --- | --: | --: | --: |
| 1 | Rp60.000 | Rp60.000 | — |
| 2 | Rp115.000 | Rp57.500 | Rp5.000 |
| 3 | Rp165.000 | Rp55.000 | Rp15.000 |
| 5 | Rp270.000 | Rp54.000 | Rp30.000 |

**Aturan kombinasi motif:** tier berlaku atas **total qty lintas motif** dalam satu order (pembeli bebas mencampur motif). Qty di luar tier (mis. 4 pcs) dihitung dengan kombinasi tier terbaik (3 + 1) secara deterministik di `pricing.service`; algoritma dan contoh harus tercakup unit test.

## 11.4 Aturan

- Harga dihitung hanya di server; diskon disimpan sebagai snapshot per `OrderItem` (alokasi diskon proporsional agar HPP/laba per motif benar).
- HPP bundle = jumlah HPP item penyusun.
- Perubahan harga tidak pernah mengubah order historis.

---

# 12. PENGIRIMAN

## 12.1 Metode

COD area terdekat, kurir manual, ekspedisi pihak ketiga, checkout marketplace (dicatat sebagai penjualan eksternal).

## 12.2 Data Pengiriman

Order ID, penerima, telepon, provinsi, kota, kecamatan, alamat, kurir, nomor resi, biaya kirim, **ditanggung oleh** (BUYER/BRAND), status, shippedAt, deliveredAt, catatan.

`NOT_READY → READY → SHIPPED → IN_TRANSIT → DELIVERED` (+ `FAILED`, `RETURNED`).

## 12.3 Aturan

1. Ongkir **bukan omzet produk**. Jika ongkir ditagih pembeli, dicatat sebagai pass-through (kas masuk & kas keluar ke kurir; tidak masuk Revenue).
2. Default: ditanggung pembeli; subsidi brand = biaya `Shipping Subsidy`.
3. Biaya aktual boleh berbeda dari estimasi; selisih dicatat.
4. Resi diubah → audit log.
5. Order tidak otomatis `COMPLETED` karena resi ada; `COMPLETED` = diterima/tidak ada komplain setelah N hari (default 3 hari sejak DELIVERED) atau dikonfirmasi admin.
6. Info resi dapat dikirim ke pembeli via WhatsApp (template pesan disalin admin di R1; otomatis di R3).
7. Estimasi ongkir otomatis via API (mis. agregator ongkir) = peningkatan R2+, bukan syarat R1.

---

# 13. MULTI-CHANNEL

## 13.1 Kanal

`WEBSITE`, `WHATSAPP`, `SHOPEE`, `TOKOPEDIA`, `INSTAGRAM`, `TIKTOK`, `OFFLINE`. Setiap order/penjualan wajib punya `channel`.

## 13.2 Penjualan Eksternal (R2)

Admin mencatat transaksi marketplace/manual: kanal, referensi order, varian, batch, qty, harga jual, HPP, diskon, **fee platform**, tanggal, status pembayaran, catatan. Setiap penjualan memotong stok melalui `inventory.service` dengan `StockMovement` bertipe `MARKETPLACE_SALE`/`MANUAL_SALE`. Fee platform dicatat sebagai `Marketplace Fee`.

## 13.3 Sinkronisasi

R1–R2: **manual**. Tautan marketplace bukan integrasi stok. Risiko oversell lintas kanal diterima dan dimitigasi dengan disiplin pencatatan harian + *buffer stok* opsional (`channelBuffer`) agar website tidak menjual 100% stok yang juga dijual di marketplace. API marketplace = R3, bergantung syarat akses platform.

---

# 14. KEUANGAN

## 14.1 Prinsip

Single Source of Truth. Semua laporan dihitung `accounting.service` dari transaksi tervalidasi. Pembukuan bersifat **append-only**: koreksi lewat entri pembalik (reversal), tidak lewat edit/hapus.

## 14.2 Definisi Metrik

| Metrik | Definisi |
| --- | --- |
| Gross Revenue | Nilai penjualan produk (sebelum diskon) dari order PAID terverifikasi dan penjualan eksternal tercatat |
| Discounts | Total diskon/bundling pada order tsb. |
| Refunds (penjualan) | Pengembalian penjualan pada periode |
| **Net Sales** | Gross Revenue − Discounts − Refunds |
| COGS | Σ (qty terjual × snapshot HPP alokasi) |
| **Gross Profit** | Net Sales − COGS |
| Operating Expenses | Packaging, subsidi ongkir, transport, marketing, perlengkapan, fee marketplace, fee pembayaran, operasional, lainnya |
| **Net Profit** | Gross Profit − Operating Expenses − biaya lain periode tsb. (+ Other Income) |
| Cash In / Cash Out | Uang yang benar-benar masuk/keluar (`CashTransaction`) |
| **Cash Flow** | Cash In − Cash Out |
| AOV | Net Sales / jumlah order terverifikasi |

**Net Flow dihapus** (keputusan C-06).

**Pengakuan penjualan:** order website diakui saat `PAID`; order COD saat uang diterima; penjualan marketplace diakui saat tanggal transaksi yang dicatat admin (atau saat dana cair — Owner memilih satu kebijakan dan konsisten; default: tanggal transaksi).

**Pembelian stok vs HPP:** biaya pengadaan batch bersifat **persediaan (aset)**, bukan beban saat dibeli. Masuk Cash Out saat dibayar, tetapi baru menjadi COGS ketika barang terjual. Laporan **wajib** memisahkan *Cash Flow* dan *Net Profit* agar Owner tidak mengira batch yang baru dibayar = rugi (atau sebaliknya).

## 14.4 Aturan Akuntansi

1. Order PENDING tidak masuk omzet/kas.
2. HPP berasal dari snapshot transaksi, bukan HPP terkini.
3. Ongkir pembeli bukan omzet; subsidi brand = biaya.
4. MDR/fee pembayaran dicatat terpisah.
5. Refund: mengoreksi penjualan + kas keluar; transaksi awal tetap ada.
6. Pembatalan tidak menghapus histori.
7. Transfer internal antar rekening bukan pendapatan/biaya.
8. Modal Owner (setoran) dan pembelian persediaan diklasifikasikan benar; HPP tidak boleh dihitung dua kali.
9. Kode unik pembayaran = *Other Income*, bukan Revenue produk (Bagian 8.3).

## 14.5 CashTransaction

`id, type (INCOME|EXPENSE), category, amount, transactionDate, paymentMethod, referenceType, referenceId, batchId?, orderId?, description, createdBy, createdAt, reversedById?`. Tidak boleh di-UPDATE nominalnya setelah dibuat; koreksi = transaksi pembalik yang saling menunjuk.

## 14.6 Kategori Pengeluaran (dapat ditambah Owner)

Packaging, Shipping Subsidy, Transportation, Marketing, Equipment, Marketplace Fee, Payment Fee, Operational, Procurement (persediaan), Other.

## 14.7 Dashboard Keuangan & Drill-down

Widget: Gross Revenue, Net Sales, COGS, Gross Profit, Operating Expenses, Net Profit, Cash In, Cash Out, Cash Flow, AOV, Total Orders, Paid Orders, Refund. Filter: hari ini, kemarin, 7/30 hari, bulan ini, bulan lalu, rentang kustom, batch, kanal. **Setiap angka dapat diklik** ke daftar transaksi pembentuknya (Revenue → order PAID → detail; Expenses → `CashTransaction`; COGS → `OrderItemAllocation` → snapshot HPP).

---

# 15. AI VOICE NOTE & QUICK EDIT (RELEASE 3)

## 15.1 Tujuan & Input

Mengurangi beban administrasi dengan perintah bahasa Indonesia sehari-hari. Input: rekaman suara, unggah audio, teks. Endpoint: `POST /api/howaski/voice`.

## 15.2 Perintah yang Didukung

| Kategori | Contoh | Boleh dieksekusi? |
| --- | --- | --- |
| Stok masuk | "Masukkan stok motif bunga 20 pcs ke batch November" | Ya, setelah konfirmasi |
| Pengeluaran | "Catat pengeluaran packaging 75 ribu hari ini" | Ya, setelah konfirmasi |
| Penjualan manual | "Catat penjualan manual tiga hijab motif polos lewat WhatsApp" | Ya, setelah konfirmasi |
| Query order | "Periksa pesanan DZY-…" | Hanya baca |
| Analitik | "Berapa laba kotor bulan ini?", "Motif paling laris?", "Stok motif bunga?" | Hanya baca |
| Batch | "Tampilkan stok batch November" | Hanya baca |
| **Verifikasi pembayaran, refund, batch closing, user/permission, ubah harga massal** | — | **Dilarang via Voice (C-04)**; asisten mengarahkan ke halaman Howaski terkait |

## 15.3 Pipeline

```text
Input (audio/teks)
  → Speech-to-Text (ID)
  → Intent extraction (LLM, output JSON ketat)
  → Validasi Zod
  → Entity resolution (varian/batch dari database, bukan tebakan)
  → Quick Edit (admin menyunting)
  → Konfirmasi eksplisit
  → Business service (transaksi DB)
  → AuditLog
```

## 15.4 VoiceAction

actionId, sessionId, intent, entity, qty, amount, batch, variant, description, confidence, validationStatus, executionStatus, confirmationStatus, `idempotencyKey`. Status: `RECEIVED → TRANSCRIBED → PARSED → NEEDS_REVIEW → READY → CONFIRMED → EXECUTING → EXECUTED | FAILED | CANCELLED`. Perintah majemuk: tiap action berstatus sendiri.

## 15.5 Quick Edit

Menampilkan transkripsi, jenis action, produk/batch terdeteksi, qty, nominal, kategori, catatan, pesan validasi, dan **dampak estimasi** (mis. stok sebelum → sesudah). Admin dapat menyunting field, menghapus/menambah action, membatalkan semua, atau menyetujui.

## 15.6 Aturan Keselamatan

1. AI tidak punya akses database langsung dan tidak membuat SQL.
2. Seluruh keluaran divalidasi Zod; produk/batch harus ada di database.
3. Ambigu → minta klarifikasi, jangan menebak.
4. Semua perubahan butuh persetujuan eksplisit; action yang sama tidak dieksekusi dua kali (idempotency key).
5. AI tidak mengubah role/permission.
6. Data pelanggan (nama, telepon, alamat) tidak dikirim ke provider AI kecuali mutlak diperlukan; data dimasking.
7. Audio dihapus setelah transkripsi berhasil (retensi maks. 24 jam untuk debugging, dapat dimatikan); transkrip disimpan dalam `VoiceSession`.
8. Pemrosesan audio berjalan **asinkron** (job + polling) agar tidak terkena batas durasi fungsi serverless.
9. Provider diabstraksi (`SpeechProvider`, `LlmProvider`); batas biaya harian dan rate limit per user.

---

# 16. HOWASKI — UI/UX

## 16.1 Arah Desain

Bersih, profesional, padat informasi, mengikuti token brand (Bagian 2). Tema terang/gelap. Ornamen dekoratif brand **tidak dipakai** di Howaski.

## 16.2 Navigasi

```text
HOWASKI
├── Dashboard
├── Sales: Orders · Payment Verification · Shipments · External Sales (R2)
├── Products: Product List · Variants/Motifs · Pricing & Bundling
├── Inventory: Stock Overview · Movements · Adjustment · History
├── Batch: List · Active · Closing (R2)
├── Finance: Dashboard · Cash Transactions · Expenses · Reports (R2)
├── Analytics (R2): Sales · Product · Motif · Channel
├── AI Assistant (R3): Voice Note · Quick Edit · History
├── Audit Log
└── Settings: Store · QRIS · Channel Links · Users · System
```

## 16.3 Dashboard Utama

Widget: Total Revenue, Gross Profit, Net Profit, Cash Flow, Total/Pending/Paid Orders, Total Stock, Low Stock, Out of Stock. **Antrean tindakan** di bagian atas: order PENDING menunggu verifikasi (diurutkan menurut TTL), order PAID belum dikemas, stok menipis.

## 16.4 Keadaan UI Wajib

Loading, empty, error, sukses, validasi, dialog konfirmasi untuk aksi destruktif/uang, dan *permission denied*.

## 16.5 Responsif

Mobile: navigasi collapsible, kartu bertumpuk, tabel scroll horizontal, target sentuh besar, form ramah mobile (Owner kemungkinan memverifikasi pembayaran dari ponsel). Desktop: sidebar penuh, tabel data, filter lanjutan.

## 16.6 Aksesibilitas

Label form, navigasi keyboard, kontras AA, status tidak hanya dengan warna (ikon + teks), fokus terlihat, pesan error jelas.

---

# 17. DATABASE

## 17.1 Prinsip

PostgreSQL (Neon) + Prisma; foreign key; unique constraint; `Decimal(15,0)` untuk uang; timestamp UTC; indeks untuk pencarian; soft delete hanya untuk master data; data transaksi tidak dihapus lewat operasi normal; `CHECK` constraint untuk invarian kritis (via migrasi SQL mentah).

## 17.2 Entitas

- **Auth:** `User`, `Role`, `Permission`, `Session`
- **Produk:** `Product`, `ProductVariant`, `ProductImage`, `PricingRule`, `PricingTier`
- **Inventori:** `Batch`, `BatchInventory`, `StockMovement`, `StockReservation`, `InventoryAdjustment`, `BatchClosing`
- **Penjualan:** `Order`, `OrderItem`, `OrderItemAllocation`, `PaymentRecord`, `Shipment`, `Refund`, `ExternalSale`
- **Keuangan:** `CashTransaction`, `ExpenseCategory`, `AccountingSnapshot`
- **AI:** `VoiceSession`, `VoiceAction`
- **Sistem:** `ChannelLink`, `AuditLog`, `IdempotencyKey`, `StoreSetting`, `RateLimit` (jika tanpa Redis)

## 17.3 Constraint & Invarian

| # | Constraint |
| --- | --- |
| 1 | Uang tidak memakai float |
| 2 | `CHECK (onHand >= 0)` dan `CHECK (reservedQty >= 0 AND reservedQty <= onHand)` pada `BatchInventory` |
| 3 | `Order.orderNumber` unique; `trackingToken` unique, acak ≥ 128 bit |
| 4 | `PaymentRecord.paymentReference` unique (per metode) |
| 5 | `IdempotencyKey (scope, key)` unique |
| 6 | `OrderItemAllocation` unik per (orderItem, batchInventory) dan hanya sekali `CONSUMED` |
| 7 | `BatchInventory` unique (batchId, variantId) |
| 8 | Snapshot harga/HPP immutable setelah order PAID |
| 9 | Setiap `StockMovement` punya `reason`, `referenceType`, `referenceId`, `actorId` |
| 10 | FK historis tetap valid (tanpa hard delete) |
| 11 | `Order.uniqueCode` unik di antara order PENDING aktif |

## 17.4 Cuplikan Skema Prisma (inti)

```prisma
enum PaymentStatus { PENDING PAID EXPIRED CANCELLED PARTIALLY_REFUNDED REFUNDED }
enum FulfillmentStatus { UNFULFILLED PROCESSING READY_TO_SHIP SHIPPED DELIVERED COMPLETED }
enum Channel { WEBSITE WHATSAPP SHOPEE TOKOPEDIA INSTAGRAM TIKTOK OFFLINE }

model BatchInventory {
  id          String   @id @default(cuid())
  batchId     String
  variantId   String
  onHand      Int
  reservedQty Int      @default(0)
  initialQty  Int
  unitCost    Decimal  @db.Decimal(15, 0)
  version     Int      @default(0)
  batch       Batch    @relation(fields: [batchId], references: [id])
  variant     ProductVariant @relation(fields: [variantId], references: [id])
  @@unique([batchId, variantId])
  @@index([variantId])
}

model Order {
  id                String   @id @default(cuid())
  orderNumber       String   @unique
  trackingToken     String   @unique
  channel           Channel  @default(WEBSITE)
  paymentStatus     PaymentStatus     @default(PENDING)
  fulfillmentStatus FulfillmentStatus @default(UNFULFILLED)
  customerName      String
  customerPhone     String   // E.164
  subtotal          Decimal  @db.Decimal(15, 0)
  discount          Decimal  @db.Decimal(15, 0) @default(0)
  uniqueCode        Int
  totalPayable      Decimal  @db.Decimal(15, 0)
  expiresAt         DateTime
  paidAt            DateTime?
  createdAt         DateTime @default(now())
  items             OrderItem[]
  payments          PaymentRecord[]
  @@index([paymentStatus, expiresAt])
  @@index([customerPhone])
  @@index([createdAt])
}

model OrderItemAllocation {
  id               String   @id @default(cuid())
  orderItemId      String
  batchInventoryId String
  qty              Int
  unitCostSnapshot Decimal  @db.Decimal(15, 0)
  unitPriceSnapshot Decimal @db.Decimal(15, 0)
  status           String   // ACTIVE | CONSUMED | RELEASED
  @@unique([orderItemId, batchInventoryId])
}
```

Skema lengkap diturunkan dari entitas di 17.2 saat Phase 1; cuplikan di atas menetapkan pola (versi baris, snapshot, indeks) yang berlaku untuk semua tabel.

---

# 18. API

Semua endpoint sensitif wajib autentikasi + otorisasi. Endpoint publik hanya mengekspos data yang dibutuhkan pembeli.

## 18.1 Publik

| Method | Endpoint | Fungsi | Proteksi |
| --- | --- | --- | --- |
| GET | `/api/products` | Daftar produk (stok = available) | Cache + rate limit |
| GET | `/api/products/[slug]` | Detail produk | Cache |
| GET | `/api/channels` | Kanal resmi aktif | Cache |
| POST | `/api/checkout` | Buat order guest | Turnstile, rate limit, `Idempotency-Key`, Zod |
| GET | `/api/orders/[orderNumber]?t=` | Tracking terbatas | Token wajib, 404 generik |

## 18.2 Admin (Howaski)

| Method | Endpoint | Fungsi | Rilis |
| --- | --- | --- | --- |
| GET | `/api/howaski/dashboard` | Metrik dashboard | R1 |
| GET/POST | `/api/howaski/products` | Produk, varian, harga | R1 |
| GET/POST | `/api/howaski/batches` | Batch | R1 |
| GET/POST | `/api/howaski/inventory` | Stok, mutasi, adjustment | R1 |
| GET | `/api/howaski/orders` | Daftar order | R1 |
| POST | `/api/howaski/orders/[id]/verify-payment` | Verifikasi pembayaran | R1 |
| POST | `/api/howaski/orders/[id]/cancel` | Batalkan order PENDING | R1 |
| POST | `/api/howaski/orders/[id]/ship` | Input resi / status kirim | R1 |
| POST | `/api/howaski/orders/[id]/refund` | Refund | R2 |
| GET/POST | `/api/howaski/finance` | Kas, pengeluaran, laporan | R1/R2 |
| POST | `/api/howaski/external-sales` | Penjualan eksternal | R2 |
| POST | `/api/howaski/batches/[id]/close` | Batch closing (Owner) | R2 |
| POST | `/api/howaski/voice` · `/voice/confirm` | Voice (R3) | R3 |
| GET | `/api/howaski/audit` | Audit log | R1 |
| GET/POST | `/api/howaski/channels` · `/settings` | Konfigurasi | R1 |
| GET | `/api/cron/expire-orders` | Expiry & pelepasan reservasi (dilindungi secret Vercel Cron) | R1 |

## 18.3 Standar

Validasi input (Zod), autentikasi, otorisasi, penanganan error terstruktur, logging, idempotensi untuk semua mutasi penting, rate limiting, dan **versi respons konsisten**.

```json
{ "success": true, "message": "Order berhasil dibuat",
  "data": { "orderNumber": "DZY-7K3Q9M2X", "paymentStatus": "PENDING",
            "totalPayable": 115237, "expiresAt": "2026-12-01T06:00:00Z" } }
```

```json
{ "success": false,
  "error": { "code": "INSUFFICIENT_STOCK", "message": "Stok produk tidak mencukupi" } }
```

Kode error baku: `VALIDATION_ERROR`, `INSUFFICIENT_STOCK`, `ORDER_NOT_PENDING`, `ORDER_EXPIRED`, `AMOUNT_MISMATCH`, `DUPLICATE_REFERENCE`, `FORBIDDEN`, `UNAUTHENTICATED`, `RATE_LIMITED`, `IDEMPOTENCY_CONFLICT`, `INTERNAL_ERROR`.

---

# 19. KEAMANAN

## 19.1 Autentikasi

Password Argon2id (atau bcrypt cost ≥ 12); cookie `HttpOnly`, `Secure`, `SameSite=Lax`; session tersimpan di database, dapat dicabut Owner; logout menginvalidasi session; **2FA (TOTP) untuk Owner direkomendasikan sebelum produksi** karena akun Owner dapat mengubah QRIS dan uang; batas percobaan login + penguncian sementara.

## 19.2 Otorisasi

RBAC, *default deny*, pemeriksaan permission di server pada setiap route handler/server action melalui satu fungsi `requirePermission()`. Pengujian wajib untuk bypass role.

## 19.3 Input & Aplikasi

Zod di server, escaping output, proteksi XSS, CSRF (Origin check + token pada mutasi berbasis cookie), rate limiting, validasi upload gambar (tipe, ukuran, ekstensi), header keamanan (CSP, HSTS, X-Content-Type-Options).

## 19.4 Integritas QRIS

Gambar QRIS adalah target penipuan (penggantian rekening). Perubahan QRIS: hanya Owner, memerlukan re-autentikasi, dicatat di AuditLog, dan memicu notifikasi ke Owner.

## 19.5 Secret

```env
DATABASE_URL=            # pooled (runtime)
DIRECT_URL=              # non-pooled (migrasi)
AUTH_SECRET=
TURNSTILE_SECRET_KEY=
CLOUDINARY_URL=
CRON_SECRET=
AI_API_KEY=              # R3, server-side saja
WHATSAPP_BUSINESS_NUMBER=
NEXT_PUBLIC_APP_URL=
NEXT_PUBLIC_TURNSTILE_SITE_KEY=
```

Secret tidak memakai prefix `NEXT_PUBLIC_`; production secret di environment Vercel; preview memakai database terpisah.

## 19.6 Audit Keamanan

Login sukses/gagal, permission denied, verifikasi pembayaran, adjustment stok, perubahan keuangan, perubahan QRIS/harga dasar, batch closing, perubahan admin, eksekusi Voice. AuditLog bersifat append-only (tanpa endpoint update/delete).

## 19.7 Data Pribadi (UU No. 27/2022 tentang PDP)

Data pelanggan (nama, WhatsApp, alamat) hanya diakses role berwenang; tidak masuk log publik atau prompt AI; terenkripsi saat transit (HTTPS) dan dimasking di tampilan non-esensial. **Kebijakan retensi:** data pribadi order selesai dianonimkan setelah 24 bulan (default; Owner dapat menyesuaikan dengan kebutuhan pembukuan), mekanisme permintaan hapus/akses dari pelanggan disediakan lewat WhatsApp. Halaman **Kebijakan Privasi** dan **Syarat & Ketentuan (termasuk kebijakan retur)** wajib tayang sebelum peluncuran.

---

# 20. NON-FUNCTIONAL

## 20.1 Performa

| Komponen | Target |
| --- | --- |
| Homepage | LCP ≤ 2,5 dtk pada 4G (mobile) |
| API biasa | P95 ≤ 1 dtk |
| Checkout | P95 ≤ 2 dtk |
| Dashboard | Konten berguna ≤ 3 dtk |
| Query kritis | Terindeks, tanpa N+1 |
| Gambar | Dioptimalkan (Cloudinary + `next/image`, WebP/AVIF, lazy load) |

Target diukur di lingkungan produksi pada kondisi beban nyata; cold start database (Neon) diperhitungkan.

## 20.2 Keandalan

Transaksi database untuk operasi kritis; retry terbatas untuk kegagalan sementara; idempotensi; error monitoring; *graceful degradation* (storefront tetap menampilkan katalog jika Howaski bermasalah); backup & restore teruji.

## 20.3 Skalabilitas & Maintainability

Mendukung pertumbuhan produk, order, batch, admin, kanal. TypeScript strict, komponen reusable, service modular, skema Zod bersama, aturan bisnis terpusat, tes otomatis, migrasi database terversi.

## 20.4 Kompatibilitas

Chrome, Edge, Firefox, Safari; prioritas pengujian: Chrome Android & Safari iOS (in-app browser Instagram/TikTok wajib diuji karena trafik utama berasal dari sana).

---

# 21. LAPORAN & ANALITIK (R2)

- **Penjualan:** tren revenue/order, per kanal, unit terjual, AOV, top produk, top motif.
- **Inventori:** ketersediaan, perputaran, sell-through, low/out of stock, umur stok, nilai persediaan.
- **Motif:** unit terjual, sisa, revenue, COGS, gross profit, gross margin, sell-through, estimasi hari menuju stockout.

```text
Sell-through (%)      = Unit Terjual / Unit Tersedia untuk Dijual × 100
Rata-rata Harian      = Unit Terjual / Jumlah Hari Observasi
Hari Menuju Stockout  = Stok Tersedia Saat Ini / Rata-rata Harian
```

Data tidak cukup (mis. < 7 hari atau < 10 unit terjual) → tampilkan "data belum mencukupi", bukan estimasi menyesatkan.

**Export:** CSV, Excel, PDF; mengikuti filter dan permission pengguna.

---

# 22. BACKUP, MONITORING, OPERASI

**Backup:** backup terjadwal sesuai paket Neon + **ekspor logis berkala (pg\_dump) ke penyimpanan terpisah** minimal mingguan; uji restore tiap kuartal; tetapkan RPO (≤ 24 jam) dan RTO (≤ 4 jam); jangan menjadikan database utama sebagai satu-satunya salinan.

**Monitoring:** error API/database, kegagalan checkout, kegagalan verifikasi pembayaran, kegagalan pemotongan stok, error AI, kegagalan autentikasi, kegagalan deploy, kuota Neon/Vercel/Cloudinary.

**Alert operasional:** order PENDING mendekati kedaluwarsa, stok menipis (ambang per varian), varian habis, pembayaran mismatch, order gagal diproses, database tidak terjangkau, cron gagal. Kanal alert: email Owner (R1), WhatsApp (R3).

**Lingkungan:** Development (lokal + DB dev), Preview (DB terpisah), Production (Vercel Pro + Neon produksi). Migrasi produksi hanya lewat pipeline terkontrol (`prisma migrate deploy`), tidak pernah `migrate dev`/`db push` ke produksi.

---

# 23. STRATEGI PENGUJIAN

**Unit:** rumus akuntansi, kalkulasi stok, aturan harga & tier bundling (termasuk qty di luar tier), transisi status order, validasi pembayaran, alokasi FIFO, normalisasi nomor WhatsApp, skema Voice.

**Integrasi:** checkout → reservasi, verifikasi → pemotongan stok → kas, expiry, refund, batch closing, penjualan eksternal, konfirmasi Voice.

**Konkurensi (wajib lulus sebelum launch):**

1. Available 5 pcs; dua checkout bersamaan masing-masing 3 pcs → hanya satu berhasil, yang lain `INSUFFICIENT_STOCK`.
2. Dua admin memverifikasi order yang sama bersamaan → satu `PAID`, satu ditolak; stok terpotong sekali.
3. Request checkout yang sama dikirim dua kali (retry) dengan `Idempotency-Key` sama → satu order.
4. Cron expiry berjalan bersamaan dengan verifikasi → tidak ada reservasi ganda dilepas/dikonsumsi.
5. Stok akhir tidak pernah negatif; tidak ada `StockMovement` duplikat.

**Keamanan:** akses tanpa izin, bypass role, CSRF, XSS, SQL injection, rate limit, session expiry, kebocoran secret/data, enumerasi order number/token.

**UAT:** Owner dan Admin menjalankan alur penuh checkout → verifikasi → kirim → laporan dengan data nyata (batch uji), termasuk di in-app browser Instagram.

---

# 24. KRITERIA PENERIMAAN

| ID | Skenario | Hasil yang diharapkan |
| --- | --- | --- |
| AC-001 | Guest membuka homepage | Tampil dengan identitas brand, tanpa login |
| AC-002 | Guest membuka katalog | Hanya produk aktif tampil; stok = available |
| AC-003 | Guest menambah produk tersedia | Masuk keranjang |
| AC-004 | Guest checkout valid | Order PENDING + reservasi tersimpan, kode unik & TTL dibuat |
| AC-005 | Checkout PENDING | `onHand` tidak berkurang; `reservedQty` bertambah |
| AC-006 | Checkout stok habis/kurang | Ditolak `INSUFFICIENT_STOCK` |
| AC-007 | Pembayaran sesuai diverifikasi | Order PAID, `CashTransaction` dibuat |
| AC-008 | Order PAID | `onHand` berkurang tepat sekali; reservasi `CONSUMED` |
| AC-009 | Referensi pembayaran duplikat | Ditolak |
| AC-010 | Available total = 0 | Varian `OUT_OF_STOCK`, tombol beli nonaktif |
| AC-011 | Order PENDING melewati TTL | `EXPIRED`, reservasi dilepas otomatis |
| AC-012 | Nominal tidak sama dengan total + kode unik | `AMOUNT_MISMATCH`, tidak PAID |
| AC-013 | Admin menambah stok | `StockMovement` tercatat dengan alasan |
| AC-014 | Owner mencatat pengeluaran | `CashTransaction` tersimpan |
| AC-015 | Dashboard keuangan dibuka | Angka konsisten dengan drill-down |
| AC-016 | Order PAID bertipe tier bundling | Harga & diskon sesuai `pricing.service` |
| AC-017 | Admin tanpa izin membuka halaman Owner | Ditolak (server) |
| AC-018 | Tracking order tanpa token | 404 generik |
| AC-019 | Order dikirim | Resi & status tersimpan, audit tercatat |
| AC-020 | Order diterima | Fulfillment DELIVERED → COMPLETED sesuai aturan |
| AC-021 | Audit log dibuka | Riwayat lengkap, tidak dapat diubah |
| AC-022 | Kegagalan database di tengah verifikasi | Rollback penuh, tanpa perubahan parsial |
| AC-023 | Refund diproses (R2) | Reversal tercatat; transaksi awal utuh |
| AC-024 | Batch ditutup (R2) | Snapshot tersimpan, batch terkunci |
| AC-025 | Marketplace sale dicatat (R2) | Stok berkurang, fee tercatat |
| AC-026 | Perintah Voice (R3) belum dikonfirmasi | Database tidak berubah |
| AC-027 | Perintah Voice untuk verifikasi pembayaran/refund | Ditolak, diarahkan ke halaman Howaski |
| AC-028 | Action Voice dikirim ulang | Tidak dieksekusi ganda |
| AC-029 | Ubah QRIS oleh Admin | Ditolak; oleh Owner butuh re-autentikasi + audit |
| AC-030 | Bot mengirim checkout berulang | Diblokir Turnstile/rate limit |

---

# 25. ROADMAP IMPLEMENTASI

Urutan mengikuti release di Bagian 3.3. Estimasi bergantung kapasitas tim (diasumsikan satu developer utama); jadwal di bawah adalah urutan kerja, bukan janji tanggal.

| Fase | Rilis | Deliverable | Definition of Done |
| --- | --- | --- | --- |
| 1. Foundation | R1 | Proyek Next.js, TS strict, Tailwind, shadcn/ui, token brand, Neon + Prisma, skema inti, migrasi, seed, Better Auth, RBAC, AuditLog, CI | Berjalan lokal & preview; Owner login; permission berjalan |
| 2. Core Services | R1 | `inventory`, `order`, `payment`, `pricing`, `accounting` (dasar), `audit`, `idempotency` + tes | Tes unit/integrasi lulus; tes konkurensi 1–5 lulus |
| 3. Storefront | R1 | Homepage, katalog, detail, cart, checkout, halaman QRIS, handoff WhatsApp, kanal, tracking | Pembeli dapat membuat order; harga server-side; LCP target tercapai di mobile |
| 4. Order & Payment | R1 | Dashboard order, detail, verifikasi, cancel, expiry cron, pengiriman dasar | Verifikasi → PAID → stok terpotong sekali; expiry melepas reservasi |
| 5. Inventory & Batch | R1 | Produk, varian, batch, BatchInventory, movement, adjustment | Stok per batch dapat ditelusuri; tidak pernah negatif |
| 6. Finance Dasar | R1 | Pengeluaran, `CashTransaction`, dashboard keuangan dasar | Angka konsisten antar widget |
| 7. Hardening & Launch | R1 | Uji keamanan, performa, konkurensi, UAT, backup, monitoring, deploy Vercel Pro, halaman privasi & S&K | Seluruh AC R1 lulus; backup & restore teruji; DB produksi terisolasi |
| 8. Operasional Penuh | R2 | Penjualan eksternal, refund, batch closing, drill-down, analitik motif/kanal, export, Viewer | AC R2 lulus |
| 9. Otomasi | R3 | AI Voice + Quick Edit, notifikasi WhatsApp, integrasi marketplace (opsional) | AC R3 lulus; tidak ada eksekusi tanpa persetujuan |

---

# 26. DAFTAR ATURAN BISNIS (MASTER)

Developer wajib mengikuti seluruh aturan berikut. **Dicetak tebal = baru/berubah dari Draft 1.0.**

- **BR-001** Guest tidak wajib membuat akun.
- **BR-002** Checkout awal membuat order PENDING.
- **BR-003** **Order PENDING mereservasi stok (TTL) tetapi tidak memotong `onHand`.**
- **BR-004** Order PENDING tidak masuk omzet maupun kas.
- **BR-005** Pembayaran diverifikasi berdasarkan mutasi aktual GoPay Bisnis, **dengan nominal = total + kode unik**.
- **BR-006** Order hanya dapat menjadi PAID satu kali.
- **BR-007** Pemotongan stok dan perubahan status terjadi dalam satu database transaction.
- **BR-008** Stok tidak boleh negatif; `reservedQty ≤ onHand`.
- **BR-009** Setiap perubahan stok fisik menghasilkan `StockMovement`.
- **BR-010** Produk dengan available = 0 tidak dapat dibeli.
- **BR-011** Penjualan marketplace/manual wajib dicatat.
- **BR-012** Setiap order menyimpan snapshot harga dan HPP per alokasi batch.
- **BR-013** Refund tidak menghapus transaksi awal.
- **BR-014** Setiap transaksi keuangan mempunyai referensi.
- **BR-015** Cash Flow dan laba dibedakan; pembelian persediaan bukan beban sampai barang terjual.
- **BR-016** Ongkir pembeli bukan omzet produk; kode unik bukan omzet produk.
- **BR-017** Batch closing menghasilkan snapshot.
- **BR-018** Snapshot historis tidak berubah kecuali melalui adjustment beraudit.
- **BR-019** AI hanya mengusulkan tindakan.
- **BR-020** Perubahan database dari AI wajib disetujui eksplisit.
- **BR-021** Semua perubahan penting menghasilkan AuditLog append-only.
- **BR-022** Admin hanya melakukan tindakan sesuai permission (server-side).
- **BR-023** Data transaksi historis tidak dihapus fisik melalui operasi normal.
- **BR-024** **Uang memakai `Decimal(15,0)`; tanpa float.**
- **BR-025** Seluruh perhitungan dashboard memakai `accounting.service` yang sama.
- **BR-026** Operasi yang sama tidak boleh menghasilkan efek ganda (idempotensi).
- **BR-027** Stok dilacak per batch dan varian; alokasi FIFO.
- **BR-028** Perubahan harga tidak mengubah transaksi sebelumnya.
- **BR-029** Semua API divalidasi di server.
- **BR-030** Data pelanggan hanya dapat diakses pihak berwenang.
- **BR-031 (baru)** Voice tidak boleh memverifikasi pembayaran, refund, menutup batch, mengubah user/permission, atau mengubah harga massal.
- **BR-032 (baru)** Order PAID tidak dibatalkan; gunakan refund/reversal.
- **BR-033 (baru)** Tracking publik wajib memakai token acak.
- **BR-034 (baru)** Perubahan QRIS hanya oleh Owner dengan re-autentikasi dan audit.
- **BR-035 (baru)** Pembukuan append-only: koreksi lewat entri pembalik.

---

# 27. KONFIGURASI AWAL

| Konfigurasi | Default |
| --- | --- |
| Nama toko | Dzayu Hijab |
| Sistem admin | Howaski |
| Mata uang | IDR |
| Harga dasar | Rp60.000 |
| Metode bayar | QRIS GoPay Bisnis (statis) |
| Checkout | Guest |
| Verifikasi | Manual |
| Status awal order | PENDING / UNFULFILLED |
| Pemotongan stok | Saat PAID (reservasi saat checkout) |
| TTL reservasi / expiry order | 6 jam (1–48 jam) |
| Maks. order PENDING aktif per nomor | 3 |
| Maks. qty per order | 20 |
| Alokasi stok | FIFO per batch |
| Kanal default | WEBSITE |
| Bahasa | Indonesia |
| Zona waktu | Asia/Jakarta |
| Tema | Storefront terang; Howaski terang/gelap |
| Stok negatif | Tidak diizinkan |
| Auto-complete setelah DELIVERED | 3 hari |

Owner dapat mengubah konfigurasi relevan melalui Settings; setiap perubahan tercatat di AuditLog.

---

# 28. KEPUTUSAN TERBUKA (OWNER HARUS MEMUTUSKAN SEBELUM PRODUKSI)

Default di bawah dipakai jika tidak ada keputusan lain.

| # | Topik | Default | Dampak jika salah |
| --- | --- | --- | --- |
| D-01 | **Ready stock atau pre-order?** Batch Desember tampak seperti *drop* | Ready stock berbasis stok tercatat | Pre-order butuh model status & estimasi produksi tambahan |
| D-02 | Kode unik: ditambah ke total atau dikurangkan | Ditambah, dicatat Other Income | Pembeli bisa merasa nominal janggal; komunikasikan di halaman bayar |
| D-03 | Kebijakan refund & retur (kapan barang kembali ke stok) | Retur layak jual → `RETURN_IN`; cacat → `REJECT` | Salah klasifikasi → stok & HPP menyimpang |
| D-04 | Pengakuan penjualan marketplace | Tanggal transaksi | Selisih periode laporan |
| D-05 | Wilayah COD | Ditetapkan Owner | Pesanan COD di luar jangkauan |
| D-06 | TTL reservasi | 6 jam | Terlalu lama → stok tertahan; terlalu pendek → pembeli gagal bayar tepat waktu |
| D-07 | Jumlah admin awal | 1 Owner | — |
| D-08 | Penyedia AI (R3) | Abstraksi, bisa diganti | Biaya & akurasi bahasa Indonesia |
| D-09 | Hosting produksi (Vercel Pro vs alternatif) | Vercel Pro | Pelanggaran ketentuan jika memakai Hobby |
| D-10 | MDR/fee QRIS yang berlaku untuk akun GoPay Bisnis | Verifikasi ke penyedia | Laba bersih salah hitung |
| D-11 | Penomoran izin usaha/pajak di footer dan invoice | Opsional | Kepatuhan, tergantung status usaha |

---

# 29. RISIKO UTAMA

| Risiko | Kemungkinan | Dampak | Mitigasi |
| --- | --- | --- | --- |
| Oversell lintas kanal (website vs marketplace, pencatatan manual) | Tinggi | Tinggi | `channelBuffer`, disiplin pencatatan harian, alert stok rendah |
| Verifikasi pembayaran lambat → reservasi kedaluwarsa sebelum diverifikasi | Sedang | Sedang | Antrean tindakan berprioritas TTL; extend manual 1×; revive order |
| Spam/abuse guest checkout menahan stok | Sedang | Tinggi | Turnstile, rate limit, batas order PENDING per nomor |
| Penggantian QRIS oleh pihak tidak sah | Rendah | Sangat tinggi | Owner-only, re-auth, 2FA, audit, notifikasi |
| Jadwal Desember terlampaui karena scope | Tinggi | Tinggi | Disiplin R1; AI Voice, analitik, closing ditunda |
| Cold start / batas paket gratis Neon/Cloudinary | Sedang | Sedang | Paket berbayar saat launch; monitoring kuota |
| Kebocoran data pelanggan | Rendah | Tinggi | RBAC server-side, masking, token tracking, retensi |
| Kesalahan HPP historis | Sedang | Sedang | Snapshot immutable, alokasi per batch, tes akuntansi |
| Hasil speech-to-text salah (R3) | Sedang | Sedang | Quick Edit, konfirmasi wajib, aksi berisiko dilarang |

---

# 30. DEFINISI PRODUK FINAL

Dzayu Hijab & Howaski adalah sistem e-commerce dan manajemen bisnis terintegrasi dengan karakteristik:

1. Storefront publik bergaya elegan sesuai identitas brand, tanpa kewajiban registrasi pelanggan.
2. Guest checkout, QRIS GoPay Bisnis dengan kode unik, konfirmasi via WhatsApp.
3. Reservasi stok berbatas waktu; pemotongan stok hanya setelah pembayaran terverifikasi.
4. Inventori per batch dan varian (motif), alokasi FIFO, mutasi stok teraudit.
5. Order dengan status pembayaran dan fulfillment terpisah.
6. Keuangan berbasis Single Source of Truth, append-only, dengan drill-down.
7. Pricing & bundling, pengiriman, multi-channel tracking.
8. RBAC, AuditLog, idempotensi, keamanan data pelanggan.
9. Dirilis bertahap: **R1** (launch), **R2** (operasional penuh), **R3** (AI Voice & otomasi).

**Prinsip arsitektur final:** Storefront, Howaski, dan AI Voice memakai business service yang sama. Tidak ada perhitungan keuangan terpisah, tidak ada pemotongan stok langsung dari frontend, dan tidak ada perubahan transaksi tanpa audit trail.

**END OF DOCUMENT — PRD Final v1.1.** Perubahan berikutnya wajib dicatat sebagai revisi bernomor agar kebutuhan bisnis, desain database, dan implementasi tetap sinkron.
