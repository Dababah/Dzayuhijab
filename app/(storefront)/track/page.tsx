import { Icon } from "@/components/Icon";

export default function Track() {
  return (
    <div className="narrow-page">
      <p className="eyebrow">Lacak Pesanan</p>
      <h1>Pesanan Kakak sudah sampai mana?</h1>
      <p>Masukkan nomor pesanan dan token pelacakan yang dikirim setelah checkout.</p>
      <form className="track-form" action="#">
        <label>
          Nomor pesanan
          <input placeholder="Contoh: DZY-8K4P2M" />
        </label>
        <label>
          Token pelacakan
          <input placeholder="6 karakter" />
        </label>
        <button className="button button--primary">
          Lacak pesanan <Icon name="arrow" />
        </button>
      </form>
      <div className="privacy-note">
        <Icon name="check" />
        <span>Data pesanan dilindungi dan hanya dapat dibuka dengan token unik.</span>
      </div>
    </div>
  );
}
