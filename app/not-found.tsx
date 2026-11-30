import Link from "next/link";
import { Icon } from "@/components/Icon";

export default function NotFound() {
  return (
    <div className="narrow-page">
      <p className="eyebrow">404 · Halaman tidak ditemukan</p>
      <h1>Sepertinya Kakak tersesat di antara motif.</h1>
      <p>Halaman yang dicari mungkin sudah dipindahkan atau tidak tersedia.</p>
      <Link className="button button--primary" href="/">
        Kembali ke beranda <Icon name="arrow" />
      </Link>
    </div>
  );
}
