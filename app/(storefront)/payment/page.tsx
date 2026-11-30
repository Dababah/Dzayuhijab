import { Icon } from "@/components/Icon";

export default function Payment() {
  return (
    <div className="payment narrow-page">
      <span className="status-pill pending">
        <Icon name="clock" />
        Menunggu pembayaran
      </span>
      <h1>Selesaikan pembayaran QRIS</h1>
      <p>
        Pesanan <strong>DZY-8K4P2M</strong> sudah dibuat. Stok Kakak kami simpan sementara.
      </p>
      <div className="countdown">
        <span>Selesaikan dalam</span>
        <strong>05 : 42 : 18</strong>
        <small>Pesanan otomatis dibatalkan saat waktu habis</small>
      </div>
      <div className="qris">
        <div className="fake-qr" aria-label="Placeholder kode QRIS" />
        <p>Total + kode unik</p>
        <strong>
          Rp207.<strong>314</strong>
        </strong>
        <small>Bayar tepat hingga 3 digit terakhir</small>
      </div>
      <div className="warning">
        <Icon name="alert" />
        <span>Pembayaran belum dianggap lunas sampai diverifikasi admin.</span>
      </div>
      <button className="button button--primary">
        Konfirmasi via WhatsApp <Icon name="arrow" />
      </button>
    </div>
  );
}
