import Link from "next/link";
import { Brand } from "./Brand";

export function Footer() {
  return (
    <footer>
      <div>
        <Brand light />
        <p>
          Self-Designed Patterned Hijab
          <br />
          Lembut · Nyaman · Motif Eksklusif
        </p>
      </div>
      <div>
        <strong>Jelajahi</strong>
        <Link href="/catalog">Koleksi</Link>
        <Link href="/track">Lacak pesanan</Link>
        <Link href="/howaski">Howaski Admin</Link>
      </div>
      <div>
        <strong>Informasi</strong>
        <a href="#">Panduan belanja</a>
        <a href="#">Perawatan hijab</a>
        <a href="#">Kebijakan privasi</a>
      </div>
      <div>
        <strong>Dari Sleman, Yogyakarta</strong>
        <p>Senin–Sabtu, 09.00–17.00 WIB</p>
      </div>
      <small>© 2026 Dzayu Hijab. Hak cipta dilindungi.</small>
    </footer>
  );
}
