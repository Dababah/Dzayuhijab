import Link from "next/link";
import { Icon } from "@/components/Icon";

export default function Checkout() {
  return (
    <div className="checkout page section-shell">
      <div>
        <p className="eyebrow">Guest Checkout</p>
        <h1>Data pengiriman</h1>
        <form className="checkout-form" action="#">
          <label>
            Nama lengkap
            <input placeholder="Nama penerima" />
          </label>
          <label>
            Nomor WhatsApp
            <input placeholder="08xx xxxx xxxx" />
          </label>
          <label className="full">
            Alamat lengkap
            <textarea placeholder="Nama jalan, nomor rumah, kelurahan, kecamatan" />
          </label>
          <label>
            Kota / Kabupaten
            <input placeholder="Sleman" />
          </label>
          <label>
            Kode pos
            <input placeholder="55581" />
          </label>
          <Link
            href="/payment"
            className="button button--primary"
          >
            Buat pesanan <Icon name="arrow" />
          </Link>
        </form>
      </div>
      <aside className="order-card">
        <h2>Ringkasan</h2>
        <div className="cart-item">
          <img src="/assets/seruni-hijab.png" alt="" />
          <div>
            <strong>Seruni Senja</strong>
            <span>1 × Rp189.000</span>
          </div>
        </div>
        <p>
          <span>Subtotal</span>
          <b>Rp189.000</b>
        </p>
        <p>
          <span>Pengiriman</span>
          <b>Rp18.000</b>
        </p>
        <p className="total">
          <span>Total</span>
          <b>Rp207.000</b>
        </p>
        <Link href="/payment" className="button button--primary">
          Buat pesanan <Icon name="arrow" />
        </Link>
        <small>Dengan melanjutkan, Kakak menyetujui kebijakan pesanan Dzayu.</small>
      </aside>
    </div>
  );
}
